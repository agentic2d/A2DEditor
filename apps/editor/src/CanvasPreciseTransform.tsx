import { createPortal } from 'react-dom';
import { MeshAnchorHandle, type AnchorView } from './MeshAnchorHandle';
import { useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { coveredVertexIndices } from '../../../packages/edit/src/mesh-selection-topology';
import { expandWeldTargets } from '../../../packages/edit/src/weld-targets';
import type { MeshVertexTarget } from '../../../packages/edit/src/multi-vertex';
import type { EditorSession, SessionSnapshot } from '../../../packages/edit/src/session';
import { tr } from './i18n';
type Mesh = {
    id: string;
    positions: Float32Array;
    indices: Uint16Array;
};
export function CanvasPreciseTransform({ meshes, workspace, session, state, revision, disabled, anchorOverlay, }: {
    meshes: readonly Mesh[];
    workspace: EditorWorkspace;
    session: EditorSession | null;
    state: Pick<SessionSnapshot, 'tool' | 'selection' | 'vertex' | 'topology' | 'parameters' | 'locked' | 'revision'>;
    revision: number;
    disabled: boolean;
    anchorOverlay: {
        element: SVGGElement;
        view: AnchorView;
    } | null;
}) {
    const topology = state.tool.startsWith('topology-') ? state.topology : null;
    if (!topology && state.tool !== 'select' && state.tool !== 'lasso-select')
        return null;
    const targets = meshes.flatMap((mesh): MeshVertexTarget[] => {
        if (!state.selection.includes(mesh.id))
            return [];
        const indices = topology
            ? topology.meshId === mesh.id
                ? [...coveredVertexIndices(topology.elements, mesh.indices)]
                : []
            : state.tool === 'select' && state.vertex?.meshId === mesh.id
                ? [state.vertex.index]
                : Array.from({ length: mesh.positions.length / 2 }, (_, i) => i);
        return indices.map((vertex) => ({
            meshId: mesh.id,
            vertex,
            target: [mesh.positions[vertex * 2]!, mesh.positions[vertex * 2 + 1]!],
        }));
    });
    if (!targets.length)
        return null;
    return (<TransformFields key={JSON.stringify([state.tool, state.selection, state.vertex, topology, state.parameters])} disabled={disabled || state.locked} targets={targets} allowAnchor anchorOverlay={anchorOverlay} onApply={(vertices) => {
            const snapshot = workspace.inspect();
            if (snapshot.revision !== revision || session?.inspect().revision !== state.revision)
                throw new Error('Stale transform');
            workspace.execute(revision, [
                {
                    type: 'vertex.move_across',
                    parameters: state.parameters,
                    vertices: expandWeldTargets(snapshot.document, vertices),
                    inverseMode: 'uncapped',
                },
            ]);
            if (topology)
                session.update(session.inspect().revision, { topology });
        }}/>);
}
export function TransformFields<T extends {
    target: readonly [
        number,
        number
    ];
}>({ targets, disabled, onApply, pivot, allowAnchor = false, anchorOverlay, }: {
    targets: readonly T[];
    disabled: boolean;
    onApply: (vertices: T[], transform: (point: readonly [
        number,
        number
    ]) => readonly [
        number,
        number
    ]) => void;
    pivot?: readonly [
        number,
        number
    ];
    allowAnchor?: boolean;
    anchorOverlay?: {
        element: SVGGElement;
        view: AnchorView;
    } | null;
}) {
    const [x, setX] = useState('0');
    const [y, setY] = useState('0');
    const [scale, setScale] = useState('100');
    const [angle, setAngle] = useState('0');
    const [anchorX, setAnchorX] = useState('');
    const [anchorY, setAnchorY] = useState('');
    const [failed, setFailed] = useState(false);
    const spans = targets.some(({ target }) => target[0] !== targets[0]!.target[0] || target[1] !== targets[0]!.target[1]);
    const valid = (value: string, min: number, max: number) => value !== '' && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max;
    const customAnchor = allowAnchor && (anchorX !== '' || anchorY !== '');
    const anchorValid = !customAnchor || (valid(anchorX, -10000, 10000) && valid(anchorY, -10000, 10000));
    const centroid = (axis: 0 | 1) => targets.reduce((sum, item) => sum + item.target[axis], 0) / targets.length;
    const transformPivot = customAnchor && anchorValid ? ([Number(anchorX), Number(anchorY)] as const) : pivot;
    const anchorPoint = transformPivot ?? ([centroid(0), centroid(1)] as const);
    const apply = (dx: number, dy: number, factor: number, degrees: number) => {
        const [cx, cy] = anchorPoint;
        const radians = (-degrees * Math.PI) / 180;
        const cos = Math.cos(radians) * factor;
        const sin = Math.sin(radians) * factor;
        try {
            const transform = ([x, y]: readonly [
                number,
                number
            ]) => {
                const px = x - cx;
                const py = y - cy;
                return [cx + px * cos - py * sin + dx, cy + px * sin + py * cos - dy] as const;
            };
            onApply(targets.map((item) => ({ ...item, target: transform(item.target) })), transform);
            setFailed(false);
        }
        catch {
            setFailed(true);
        }
    };
    const field = (label: string, value: string, update: (v: string) => void, min: number, max: number) => (<label>
      {label}
      <input type="number" step="any" min={min} max={max} value={value} onChange={(e) => update(e.target.value)}/>
    </label>);
    return (<fieldset className="canvas-precise-transform" disabled={disabled}>
      <legend>{tr('Precise canvas transform')}</legend>
      <div>
        {field(tr('Canvas move X'), x, setX, -10000, 10000)}
        {field(tr('Canvas move Y'), y, setY, -10000, 10000)}
        <button type="button" disabled={!valid(x, -10000, 10000) || !valid(y, -10000, 10000) || (!Number(x) && !Number(y))} onClick={() => apply(Number(x), Number(y), 1, 0)}>
          {tr('Apply canvas move')}
        </button>
      </div>
      {spans && (<>
          {allowAnchor && (<div>
              {field(tr('Canvas anchor X'), anchorX, setAnchorX, -10000, 10000)}
              {field(tr('Canvas anchor Y'), anchorY, setAnchorY, -10000, 10000)}
              <button type="button" disabled={!customAnchor} onClick={() => {
                    setAnchorX('');
                    setAnchorY('');
                }}>
                {tr('Reset canvas anchor')}
              </button>
            </div>)}
          <div>
            {field(tr('Canvas scale percent'), scale, setScale, 0.1, 10000)}
            <button type="button" disabled={!anchorValid || !valid(scale, 0.1, 10000) || Number(scale) === 100} onClick={() => apply(0, 0, Number(scale) / 100, 0)}>
              {tr('Apply canvas scale')}
            </button>
          </div>
          <div>
            {field(tr('Canvas clockwise degrees'), angle, setAngle, -360, 360)}
            <button type="button" disabled={!anchorValid || !valid(angle, -360, 360) || Number(angle) % 360 === 0} onClick={() => apply(0, 0, 1, Number(angle))}>
              {tr('Apply canvas rotation')}
            </button>
          </div>
        </>)}
      {allowAnchor &&
            spans &&
            !disabled &&
            anchorOverlay &&
            createPortal(<MeshAnchorHandle key={JSON.stringify(anchorOverlay.view)} point={anchorPoint} view={anchorOverlay.view} onPlace={([x, y]) => {
                    setAnchorX(String(x));
                    setAnchorY(String(y));
                }}/>, anchorOverlay.element)}
      {failed && <p role="alert">{tr('Canvas transform rejected')}</p>}
    </fieldset>);
}
