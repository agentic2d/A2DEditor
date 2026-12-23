import { useEffect, useMemo, useRef, type PointerEvent } from 'react';
import type { DeformerWorld } from '../../../packages/eval/src/deformer-cascade';
import type { EvaluatedMesh } from '../../../packages/eval/src/document';
import { boxPoint, placementHandles, placementDrag, type PlacementHandle, type Point, type PlacementGeometry, } from '../../../packages/edit/src/deformer-placement';
import { rotationGuideFrame, rotationTip } from '../../../packages/edit/src/rotation-guide-frame';
import { hitTriangles } from '../../../packages/edit/src/pick';
import { useCanvasCancel, useCanvasPointerCapture, useCanvasPointerOwner, } from './useCanvasCancelScope';
import { tr } from './i18n';
import { trianglePath } from './canvas-mesh-path';
type Drag = {
    id: number;
    move: ReturnType<typeof placementDrag>;
    initial: PlacementGeometry;
};
export function PlacementSurface({ disabled, parent, view, geometry, columns, rows, meshes, rotationMeshIds, onPick, onChange, onCancel, onError, onDrag, }: {
    disabled: boolean;
    parent?: DeformerWorld;
    view: {
        pan: Point;
        zoom: number;
    };
    geometry?: PlacementGeometry;
    columns: number;
    rows: number;
    meshes: readonly EvaluatedMesh[];
    rotationMeshIds?: ReadonlySet<string>;
    onPick: (id: string) => void;
    onChange: (geometry: PlacementGeometry) => void;
    onCancel: () => void;
    onError: (error: unknown) => void;
    onDrag: (active: boolean) => void;
}) {
    const drag = useRef<Drag | null>(null);
    const surface = useRef<SVGSVGElement>(null);
    const capture = useCanvasPointerCapture();
    const owner = useCanvasPointerOwner();
    const { pan: [px, py], zoom, } = view;
    const box = geometry && 'bounds' in geometry ? geometry : undefined;
    const rotation = geometry && 'origin' in geometry ? geometry : undefined;
    const bounds = box?.bounds;
    const affected = useMemo(() => rotationMeshIds?.size
        ? meshes
            .filter((m) => rotationMeshIds.has(m.id))
            .map((m) => <path key={m.id} data-rotation-mesh={m.id} d={trianglePath(m)}/>)
        : null, [meshes, rotationMeshIds]);
    const guide = rotation
        ? rotationGuideFrame(rotation.origin, parent, (x, y) => [
            (x * zoom + px + 1) * 256,
            (1 - y * zoom - py) * 256,
        ])
        : undefined;
    const tip = rotation &&
        guide?.toScreen(rotationTip(rotation.origin, rotation.direction, rotation.handleLength));
    function screen(point: Point): Point {
        const [x, y] = parent?.apply(...point) ?? point;
        return [(x * zoom + px + 1) * 256, (y * zoom - py + 1) * 256];
    }
    function world(e: PointerEvent): Point {
        const matrix = surface.current!.getScreenCTM();
        if (!matrix)
            throw new RangeError('Invalid warp placement');
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
        return [(p.x / 256 - 1 - px) / zoom, (p.y / 256 - 1 + py) / zoom];
    }
    function abort() {
        const gesture = drag.current;
        if (!gesture)
            return false;
        drag.current = null;
        owner?.release();
        onDrag(false);
        onChange(gesture.initial);
        return true;
    }
    useCanvasCancel(() => {
        if (!abort())
            onCancel();
        return true;
    });
    useEffect(() => {
        const blur = () => abort();
        window.addEventListener('blur', blur);
        return () => window.removeEventListener('blur', blur);
    });
    useEffect(() => {
        abort();
    }, [disabled, zoom, px, py]);
    useEffect(() => () => {
        if (drag.current)
            owner?.release();
    }, [owner]);
    function down(e: PointerEvent, handle?: PlacementHandle) {
        if (disabled || e.button !== 0 || drag.current || owner?.active)
            return;
        e.preventDefault();
        e.stopPropagation();
        surface.current!.focus({ preventScroll: true });
        try {
            const [x, y] = world(e);
            if (!geometry) {
                const hit = [...meshes]
                    .reverse()
                    .find((m) => hitTriangles(m.positions, m.indices, [x, -y]));
                if (hit)
                    onPick(hit.id);
                return;
            }
            if (!handle)
                return;
            const move = placementDrag(geometry, parent, handle, [x, y]);
            capture(surface.current!, e.pointerId);
            drag.current = { id: e.pointerId, move, initial: geometry };
            onDrag(true);
        }
        catch (error) {
            onError(error);
        }
    }
    function move(e: PointerEvent, final = false) {
        const active = drag.current;
        if (!active || active.id !== e.pointerId || disabled)
            return;
        try {
            onChange(active.move(world(e), e.shiftKey, e.altKey));
            if (final) {
                drag.current = null;
                onDrag(false);
                owner?.release();
            }
        }
        catch (error) {
            abort();
            onError(error);
        }
    }
    function lost(e: PointerEvent) {
        if (drag.current?.id === e.pointerId)
            abort();
    }
    const grid = bounds
        ? Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: columns + 1 }, (_, c) => screen([bounds.x + (bounds.width * c) / columns, bounds.y + (bounds.height * r) / rows])))
        : [];
    const outline = grid.length
        ? [
            ...grid[0]!,
            ...grid.slice(1).map((row) => row[columns]!),
            ...grid[rows]!.slice(0, -1).reverse(),
            ...grid
                .slice(1, -1)
                .reverse()
                .map((row) => row[0]!),
        ]
        : [];
    const anchor = box && screen(box.anchor);
    return (<svg ref={surface} tabIndex={-1} viewBox="0 0 512 512" className="placement-surface" aria-label={tr('Placement preview')} aria-disabled={disabled} onPointerMove={move} onPointerUp={(e) => move(e, true)} onLostPointerCapture={lost} onPointerCancel={lost}>
      {!geometry && (<rect className="placement-pick" x="-2048" y="-2048" width="4608" height="4608" onPointerDown={(e) => down(e)}/>)}
      {affected && (<g className="placement-scope" aria-hidden="true" transform={`translate(${(1 - zoom + px) * 256} ${(1 - zoom - py) * 256}) scale(${zoom})`}>
          {affected}
        </g>)}
      {guide && tip && (<>
          <line className="placement-needle" x1={guide.pivot[0]} y1={guide.pivot[1]} x2={tip[0]} y2={tip[1]}/>
          <circle className="placement-handle placement-pivot" aria-label={tr('Placement rotation pivot')} cx={guide.pivot[0]} cy={guide.pivot[1]} r={9} onPointerDown={(e) => down(e, 'pivot')}/>
          <circle className="placement-handle placement-tip" aria-label={tr('Placement rotation tip')} cx={tip[0]} cy={tip[1]} r={8} onPointerDown={(e) => down(e, 'tip')}/>
        </>)}
      {box && (<>
          <polygon className="placement-body" aria-label={tr('Placement box body')} points={outline.join(' ')} onPointerDown={(e) => down(e, 'body')}/>
          <path className="placement-lattice" d={[
                ...grid.slice(1, -1),
                ...Array.from({ length: columns - 1 }, (_, i) => grid.map((row) => row[i + 1]!)),
            ]
                .map((line) => 'M' + line.join(' L'))
                .join(' ')}/>
          {placementHandles.map((handle) => {
                const [x, y] = screen(boxPoint(box.bounds, handle));
                return (<rect key={handle} width={11} height={11} x={x - 5.5} y={y - 5.5} rx={2} aria-label={tr('Placement box handle', { direction: handle.toUpperCase() })} className="placement-handle" data-handle={handle} style={{ cursor: handle + '-resize' }} onPointerDown={(e) => down(e, handle)}/>);
            })}
          {anchor && (<g transform={`translate(${anchor.join(' ')})`} className="placement-anchor" aria-label={tr('Placement box anchor')} onPointerDown={(e) => down(e, 'anchor')}>
              <circle r={7}/>
              <path d="M-11 0H11 M0 -11V11"/>
            </g>)}
        </>)}
    </svg>);
}
