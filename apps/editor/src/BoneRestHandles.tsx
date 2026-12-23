import { useCanvasCancel, useCanvasPointerCapture } from './useCanvasCancelScope';
import { useEffect, useRef, useState } from 'react';
import { validateDocument, type EditorDocument } from '../../../packages/model/src/document';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { useSession } from './useSession';
import { moveBoneJoints } from '../../../packages/edit/src/bone-joints';
import { screenToCanvas } from '../../../packages/edit/src/pick';
export function BoneRestHandles({ workspace, doc, interaction, onDraft, }: {
    workspace: EditorWorkspace;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    onDraft: (doc: EditorDocument | null) => void;
}) {
    const { state } = interaction;
    const bone = state.selection.length === 1
        ? doc.authoring?.bones.find((b) => b.id === state.selection[0])
        : undefined;
    const active = useRef<{
        base: EditorDocument;
        revision: number;
        next?: EditorDocument;
        endpoint: 'head' | 'tail';
    } | null>(null), [error, setError] = useState('');
    const cancel = () => {
        active.current = null;
        onDraft(null);
    };
    const capturePointer = useCanvasPointerCapture();
    useCanvasCancel(() => {
        if (!active.current)
            return false;
        cancel();
        return true;
    });
    useEffect(() => {
        cancel();
    }, [
        state.documentRevision,
        state.tool,
        state.locked,
        JSON.stringify(state.selection),
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
    ]);
    if (!bone || (state.tool !== 'select' && state.tool !== 'bone-edit'))
        return null;
    const atRest = doc.authoring!.bones.every((b) => Math.abs(state.parameters[b.parameterId] ??
        doc.parameters.find((p) => p.id === b.parameterId)!.defaultValue) < 1e-7);
    return (<>
      {!atRest && (<p style={{ position: 'absolute', top: 30, left: 0 }}>
          端点编辑需要零姿态；请先重置姿态及参数预览。
        </p>)}
      <svg aria-label="骨骼静止端点" viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
        }}>
        {(['head', 'tail'] as const).map((endpoint) => {
            const p = bone[endpoint];
            return (<circle key={endpoint} aria-label={`骨骼 ${endpoint}`} tabIndex={0} cx={(p[0] * state.view.zoom + state.view.pan[0] + 1) * 256} cy={(1 - p[1] * state.view.zoom - state.view.pan[1]) * 256} r={7} fill={endpoint === 'head' ? '#88ff88' : '#ffcc88'} style={{
                    pointerEvents: atRest && !state.locked ? 'all' : 'none',
                    cursor: 'move',
                    touchAction: 'none',
                }} onPointerDown={(e) => {
                    if (e.button !== 0 || !atRest || state.locked)
                        return;
                    e.stopPropagation();
                    setError('');
                    cancel();
                    active.current = {
                        base: doc,
                        revision: state.documentRevision,
                        endpoint,
                    };
                    capturePointer(e.currentTarget, e.pointerId);
                    e.currentTarget.focus();
                }} onPointerMove={(e) => {
                    const a = active.current;
                    if (!a || !e.currentTarget.hasPointerCapture(e.pointerId))
                        return;
                    try {
                        const p = screenToCanvas(e.currentTarget.ownerSVGElement!.getBoundingClientRect(), e.clientX, e.clientY);
                        const next = moveBoneJoints(a.base, [
                            {
                                id: bone.id,
                                end: a.endpoint,
                                point: [
                                    (p[0] - state.view.pan[0]) / state.view.zoom,
                                    (p[1] - state.view.pan[1]) / state.view.zoom,
                                ],
                            },
                        ]);
                        validateDocument(next);
                        a.next = next;
                        onDraft(next);
                    }
                    catch (e) {
                        cancel();
                        setError(String(e));
                    }
                }} onPointerUp={(e) => {
                    const a = active.current;
                    active.current = null;
                    try {
                        if (a?.next)
                            workspace.commitPrepared(a.revision, a.next, 'Move bone joint');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                    onDraft(null);
                    if (e.currentTarget.hasPointerCapture(e.pointerId))
                        e.currentTarget.releasePointerCapture(e.pointerId);
                }} onPointerCancel={cancel} onLostPointerCapture={cancel}/>);
        })}
      </svg>
      {error && <p role="alert">{error}</p>}
    </>);
}
