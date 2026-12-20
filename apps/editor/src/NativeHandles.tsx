import { useCanvasCancel, useCanvasPointerCapture } from './useCanvasCancelScope';
import { tr } from './i18n';
import { bezierBlendFrame } from '../../../packages/edit/src/bezier-blend-frame';
import { bezierBasis, moveBezierAnchor, moveBezierHandle, type BezierWarpState, } from '../../../packages/edit/src/bezier-warp';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { EditDraft } from '../../../packages/edit/src/draft';
import { nativeGestureCommand, nativeGestureFrame, } from '../../../packages/edit/src/native-gesture';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { screenToCanvas } from '../../../packages/edit/src/pick';
export function NativeHandles({ workspace, doc, interaction, onDraft, }: {
    workspace: EditorWorkspace;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    onDraft: (doc: EditorDocument | null) => void;
}) {
    const { state, session } = interaction;
    const id = state.selection.length === 1 ? state.selection[0] : undefined;
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    const [blendTarget, setBlendTarget] = useState('');
    const [cell, setCell] = useState(0), [error, setError] = useState('');
    const active = useRef<{
        draft: EditDraft;
        base: EditorDocument;
        kind: 'point' | 'origin' | 'angle' | 'bezier-anchor' | 'bezier-handle';
        bezier?: BezierWarpState;
        handle?: string;
        index: number;
        moved: boolean;
    } | null>(null);
    const cancel = () => {
        active.current?.draft.cancel();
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
        setCell(0);
        setError('');
        setBlendTarget('');
    }, [id]);
    useEffect(() => {
        cancel();
    }, [
        state.documentRevision,
        state.tool,
        state.locked,
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
    ]);
    useEffect(() => () => {
        active.current?.draft.cancel();
    }, []);
    if (!node || (state.tool !== 'select' && state.tool !== 'native-edit'))
        return null;
    const poseCell = node.grid.cells.findIndex((c) => node.grid.axes.every((axis, i) => Math.abs((state.parameters[axis.parameterId] ??
        doc.parameters.find((p) => p.id === axis.parameterId)!.defaultValue) -
        axis.keys[c.coordinate[i]!]!) < 1e-6));
    const selectedCell = poseCell >= 0 ? poseCell : Math.min(cell, node.grid.cells.length - 1);
    const binding = blendTarget
        ? node.blendShapes?.find((b) => b.id === blendTarget.split(':')[0])
        : undefined;
    const blendCell = blendTarget ? Number(blendTarget.split(':')[1]) : 0;
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const desired = binding
        ? { ...defaults, [binding.parameterId]: binding.keys[blendCell]! }
        : undefined;
    const frame = nativeGestureFrame(doc, node.id, selectedCell, state.parameters, binding ? 'evaluated' : 'keyform');
    let blendFrame: ReturnType<typeof bezierBlendFrame> | undefined;
    try {
        blendFrame = bezierBlendFrame(doc, node.id, state.parameters, binding?.id, blendCell);
    }
    catch {
    }
    const editableBlend = !binding || !!blendFrame;
    const atKey = !!binding ||
        node.grid.axes.every((axis, i) => Math.abs((state.parameters[axis.parameterId] ??
            doc.parameters.find((p) => p.id === axis.parameterId)!.defaultValue) -
            axis.keys[node.grid.cells[selectedCell]!.coordinate[i]!]!) < 1e-6);
    const points: {
        kind: 'point' | 'origin' | 'angle' | 'bezier-anchor' | 'bezier-handle';
        bezier?: BezierWarpState;
        handle?: string;
        index: number;
        p: readonly number[];
    }[] = node.type === 'warp'
        ? Array.from({ length: (frame.form.controlPoints?.length ?? 0) / 2 }, (_, i) => ({
            kind: 'point',
            index: i,
            p: frame.form.controlPoints!.slice(i * 2, i * 2 + 2),
        }))
        : [
            { kind: 'origin', index: 0, p: frame.form.origin ?? [0, 0] },
            {
                kind: 'angle',
                index: 0,
                p: [
                    (frame.form.origin?.[0] ?? 0) +
                        0.25 *
                            Math.cos((((frame.form.angleDegrees ?? 0) + (node.baseAngle ?? 0)) * Math.PI) / 180),
                    (frame.form.origin?.[1] ?? 0) +
                        0.25 *
                            Math.sin((((frame.form.angleDegrees ?? 0) + (node.baseAngle ?? 0)) * Math.PI) / 180),
                ],
            },
        ];
    const bezier = doc.authoring?.bezierWarps?.find((r) => r.id === node.id &&
        r.cell === (binding ? blendCell : selectedCell) &&
        r.blendId === binding?.id &&
        r.basis ===
            bezierBasis((binding ? binding.forms[blendCell] : node.grid.cells[selectedCell]!.form)
                ?.controlPoints ?? []))?.state;
    if (bezier) {
        points.length = 0;
        points.push(...bezier.anchors.map((p, index) => ({ kind: 'bezier-anchor' as const, index, p })), ...Object.entries(bezier.handles).map(([handle, p], index) => ({
            kind: 'bezier-handle' as const,
            index,
            p,
            handle,
        })));
    }
    return (<>
      <output aria-label={tr('Current shape edit target')} style={{
            position: 'absolute',
            top: 0,
            left: 0,
            pointerEvents: 'none',
            background: '#222d',
            color: 'white',
        }}>
        {binding
            ? tr('Additive form: {id} · slot {slot}', { id: binding.id, slot: blendCell })
            : atKey
                ? tr('Base keyform: {id} · slot {slot}', { id: node.id, slot: cell })
                : tr('Interpolated preview: {id} (not writable)', { id: node.id })}
      </output>
      {binding && !editableBlend && (<p>
          {tr('Additive shape has no valid contribution; locate it or adjust preview parameters')}
        </p>)}
      {!atKey && (<p style={{ position: 'absolute', bottom: 0 }}>
          {tr('Select a keyform before editing handles (interpolated poses are not written)')}
        </p>)}
      <select aria-label={tr('Main canvas Bézier additive shape')} value={blendTarget} style={{ position: 'absolute', left: 170, top: 0 }} onChange={(e) => {
            cancel();
            setBlendTarget(e.target.value);
        }}>
        <option value="">{tr('Base keyform')}</option>
        {node.blendShapes?.flatMap((b) => b.forms.map((f, i) => f && i !== b.neutralIndex ? (<option key={`${b.id}:${i}`} value={`${b.id}:${i}`}>
                {b.id} / {i}
              </option>) : null))}
      </select>
      <label style={{ position: 'absolute', left: 0, top: 0 }}>
        {tr('Native keyform')}
        <select aria-label={tr('Native keyform')} value={selectedCell} onChange={(e) => {
            cancel();
            const next = Number(e.target.value);
            setCell(next);
            const parameters = { ...state.parameters };
            node.grid.axes.forEach((axis, i) => {
                parameters[axis.parameterId] = axis.keys[node.grid.cells[next]!.coordinate[i]!]!;
            });
            session?.updatePreviewParameters(parameters, state.time);
        }}>
          {node.grid.cells.map((c, i) => (<option key={i} value={i}>
              {c.coordinate.join(',') || tr('Default')}
            </option>))}
        </select>
      </label>
      <button style={{ position: 'absolute', top: 24, left: 0 }} onClick={() => {
            cancel();
            session?.updatePreviewParameters(desired ?? frame.values, state.time);
        }}>
        {tr('Locate selected keyform')}
      </button>
      <svg aria-label={tr('Native deformer handles')} viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
        }}>
        {points.map((handle) => {
            const uv = handle.kind === 'bezier-anchor'
                ? [
                    (handle.index % (bezier!.columns + 1)) / bezier!.columns,
                    Math.floor(handle.index / (bezier!.columns + 1)) / bezier!.rows,
                ]
                : handle.handle
                    ? (() => {
                        const [r, c] = handle.handle!.split(':').map(Number);
                        return [c! / bezier!.columns, r! / bezier!.rows];
                    })()
                    : [0, 0];
            const local = bezier && blendFrame
                ? blendFrame.toVisible(handle.p as readonly [
                    number,
                    number
                ], uv[0]!, uv[1]!)
                : handle.p;
            const w = frame.toWorld(local), x = (w[0] * state.view.zoom + state.view.pan[0] + 1) * 256, y = (1 - w[1] * state.view.zoom - state.view.pan[1]) * 256;
            return (<circle key={`${handle.kind}:${handle.index}`} aria-label={`${handle.kind} ${handle.index}`} tabIndex={0} cx={x} cy={y} r={7} fill={handle.kind === 'angle' ? '#ff8844' : '#55ddff'} style={{
                    pointerEvents: state.locked || !atKey || !editableBlend || (binding && !bezier) ? 'none' : 'all',
                    cursor: 'move',
                    touchAction: 'none',
                }} onPointerDown={(e) => {
                    if (e.button !== 0 ||
                        state.locked ||
                        !atKey ||
                        !editableBlend ||
                        (binding && !bezier))
                        return;
                    e.stopPropagation();
                    cancel();
                    active.current = {
                        draft: new EditDraft(workspace),
                        base: workspace.inspect().document,
                        kind: handle.kind,
                        index: handle.index,
                        bezier: bezier ? structuredClone(bezier) : undefined,
                        handle: handle.handle,
                        moved: false,
                    };
                    capturePointer(e.currentTarget, e.pointerId);
                    e.currentTarget.focus();
                }} onPointerMove={(e) => {
                    const a = active.current;
                    if (!a || !e.currentTarget.hasPointerCapture(e.pointerId))
                        return;
                    try {
                        const p = screenToCanvas(e.currentTarget.ownerSVGElement!.getBoundingClientRect(), e.clientX, e.clientY);
                        const target: readonly [
                            number,
                            number
                        ] = [
                            (p[0] - state.view.pan[0]) / state.view.zoom,
                            (p[1] - state.view.pan[1]) / state.view.zoom,
                        ];
                        onDraft(a.draft.update([
                            a.bezier
                                ? (() => {
                                    const f = nativeGestureFrame(a.base, node.id, selectedCell, state.parameters, binding ? 'evaluated' : 'keyform'), seed = a.kind === 'bezier-anchor'
                                        ? a.bezier!.anchors[a.index]!
                                        : a.bezier!.handles[a.handle!]!;
                                    const bf = bezierBlendFrame(a.base, node.id, state.parameters, binding?.id, blendCell);
                                    const visibleSeed = bf.toVisible(seed, uv[0]!, uv[1]!);
                                    const local = f.toLocal(target, visibleSeed);
                                    const point = bf.toAuthored(local, uv[0]!, uv[1]!);
                                    const next = a.kind === 'bezier-anchor'
                                        ? moveBezierAnchor(a.bezier!, a.index, point)
                                        : moveBezierHandle(a.bezier!, a.handle!, point, !e.altKey);
                                    return {
                                        type: 'native_cascade.bezier' as const,
                                        id: node.id,
                                        cell: binding ? blendCell : selectedCell,
                                        ...(binding ? { blendId: binding.id } : {}),
                                        state: next,
                                    };
                                })()
                                : nativeGestureCommand(a.base, node.id, selectedCell, a.kind as 'point' | 'origin' | 'angle', a.index, target, state.parameters),
                        ]));
                        a.moved = true;
                    }
                    catch (error) {
                        cancel();
                        setError(String(error));
                    }
                }} onPointerUp={(e) => {
                    const a = active.current;
                    active.current = null;
                    try {
                        if (a?.moved)
                            a.draft.commit();
                        else
                            a?.draft.cancel();
                    }
                    catch (error) {
                        setError(String(error));
                    }
                    onDraft(null);
                    if (e.currentTarget.hasPointerCapture(e.pointerId))
                        e.currentTarget.releasePointerCapture(e.pointerId);
                }} onPointerCancel={cancel} onLostPointerCapture={cancel}/>);
        })}
      </svg>
      {error && (<p role="alert" style={{ position: 'absolute', bottom: 0 }}>
          {error}
        </p>)}
    </>);
}
