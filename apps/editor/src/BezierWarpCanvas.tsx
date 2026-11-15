import { useEffect, useRef, useState } from 'react';
import { EditDraft } from '../../../packages/edit/src/draft';
import { moveBezierAnchor, moveBezierHandle, type BezierWarpState, type Point, } from '../../../packages/edit/src/bezier-warp';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
export function BezierWarpCanvas({ kernel, id, cell, blendId, state, disabled, }: {
    kernel: EditorKernel;
    id: string;
    cell: number;
    blendId?: string;
    state: BezierWarpState;
    disabled: boolean;
}) {
    const [preview, setPreview] = useState(state), [error, setError] = useState('');
    const active = useRef<{
        draft: EditDraft;
        state: BezierWarpState;
        index?: number;
        handle?: string;
        moved: boolean;
    } | null>(null);
    const cancel = () => {
        active.current?.draft.cancel();
        active.current = null;
        setPreview(state);
    };
    useEffect(() => {
        cancel();
    }, [state, id, cell, disabled]);
    useEffect(() => () => active.current?.draft.cancel(), []);
    const points = [
        ...preview.anchors.map((p, index) => ({ p, index, handle: undefined as string | undefined })),
        ...Object.entries(preview.handles).map(([handle, p]) => ({
            p,
            index: undefined as number | undefined,
            handle,
        })),
    ];
    return (<>
      <svg role="img" aria-label="Bézier 局部控制画布" viewBox="-0.2 -0.2 1.4 1.4" width="100%" height="280" tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }} onPointerMove={(e) => {
            const a = active.current;
            if (!a)
                return;
            try {
                const matrix = e.currentTarget.getScreenCTM();
                if (!matrix)
                    throw new Error('Missing canvas transform');
                const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()), p: Point = [point.x, point.y];
                const next = a.index !== undefined
                    ? moveBezierAnchor(a.state, a.index, p)
                    : moveBezierHandle(a.state, a.handle!, p, !e.altKey);
                a.moved = true;
                a.draft.update([
                    {
                        type: 'native_cascade.bezier',
                        id,
                        cell,
                        ...(blendId ? { blendId } : {}),
                        state: next,
                    },
                ]);
                setPreview(next);
            }
            catch (error) {
                setError(String(error));
                cancel();
            }
        }} onPointerUp={(e) => {
            const a = active.current;
            if (!a)
                return;
            active.current = null;
            try {
                if (a.moved)
                    a.draft.commit();
                else
                    a.draft.cancel();
                setError('');
            }
            catch (error) {
                setError(String(error));
                setPreview(state);
            }
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={cancel} onLostPointerCapture={() => {
            if (active.current)
                cancel();
        }}>
        {Object.entries(preview.handles).map(([key, p]) => {
            const [r, c] = key.split(':').map(Number), anchor = preview.anchors[r! * (preview.columns + 1) + c!]!;
            return (<line key={key} x1={anchor[0]} y1={anchor[1]} x2={p[0]} y2={p[1]} stroke="gray" strokeWidth=".003"/>);
        })}
        {points.map(({ p, index, handle }) => (<circle key={handle ?? index} aria-label={handle ? `拖动 Bézier 手柄 ${handle}` : `拖动 Bézier 锚点 ${index}`} cx={p[0]} cy={p[1]} r={handle ? '.009' : '.016'} fill={handle ? 'orange' : 'cyan'} onPointerDown={(e) => {
                if (disabled || e.currentTarget.closest('fieldset:disabled') || e.button !== 0)
                    return;
                e.preventDefault();
                e.stopPropagation();
                active.current = {
                    draft: new EditDraft(kernel),
                    state: structuredClone(state),
                    moved: false,
                    index,
                    handle,
                };
                e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId);
            }}/>))}
      </svg>
      {error && <p role="alert">{error}</p>}
    </>);
}
