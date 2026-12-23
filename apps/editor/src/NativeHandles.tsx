import { resolveCascadePose } from '../../../packages/model/src/cascade-pose';
import { rotationBlendFrame } from '../../../packages/edit/src/rotation-blend-frame';
import { rotationTip, rotationGuideFrame, defaultHandleLength, } from '../../../packages/edit/src/rotation-guide-frame';
import { canvasBlendTarget, hasActiveShape } from './canvas-blend-target';
import { createPortal } from 'react-dom';
import { useCanvasCancel, useCanvasPointerCapture } from './useCanvasCancelScope';
import { tr } from './i18n';
import { bezierBlendFrame } from '../../../packages/edit/src/bezier-blend-frame';
import { warpControls, type WarpEditLevels } from '../../../packages/edit/src/warp-controls';
import { bezierOverlay } from './bezier-overlay';
import { moveBezierAnchor, moveBezierHandle, type BezierWarpState, type Point, } from '../../../packages/edit/src/bezier-warp';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { EditDraft } from '../../../packages/edit/src/draft';
import { nativeGestureCommand, additivePointCommand, nativeGestureFrame, } from '../../../packages/edit/src/native-gesture';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { screenToCanvas } from '../../../packages/edit/src/pick';
export function NativeHandles({ blendTarget, setBlendTarget, levels, setLevels, settingsHost, controlsHost, workspace, doc, interaction, onAltClick, onDraft, }: {
    blendTarget: string;
    setBlendTarget: (value: string) => void;
    levels?: WarpEditLevels;
    setLevels: (value: WarpEditLevels) => void;
    settingsHost: HTMLElement;
    controlsHost: HTMLDivElement | null;
    workspace: EditorWorkspace;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    onAltClick?: (x: number, y: number, target: EventTarget) => void;
    onDraft: (doc: EditorDocument | null) => void;
}) {
    const { state, session } = interaction;
    const id = state.selection.length === 1 ? state.selection[0] : undefined;
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    const [cell, setCell] = useState(0), [error, setError] = useState('');
    const [focusedAnchor, setFocusedAnchor] = useState<number>();
    useEffect(() => setFocusedAnchor(undefined), [id, cell, blendTarget, levels === 'points', state.tool]);
    const active = useRef<{
        draft: EditDraft;
        base: EditorDocument;
        kind: 'point' | 'origin' | 'angle' | 'bezier-anchor' | 'bezier-handle';
        bezier?: BezierWarpState;
        handle?: string;
        index: number;
        start: readonly [
            number,
            number
        ];
        pivot?: readonly [
            number,
            number
        ];
        altClick: boolean;
        moved: boolean;
    } | null>(null);
    const cancel = () => {
        active.current?.draft.cancel();
        active.current = null;
        onDraft(null);
    };
    const capturePointer = useCanvasPointerCapture();
    useCanvasCancel(() => {
        if (!active.current && focusedAnchor !== undefined) {
            setFocusedAnchor(undefined);
            return true;
        }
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
        levels,
        state.tool,
        state.locked,
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
    ]);
    useEffect(() => () => {
        active.current?.draft.cancel();
    }, []);
    useEffect(() => {
        if (blendTarget && (!node || !canvasBlendTarget(node, blendTarget).binding))
            setBlendTarget('');
    }, [node, blendTarget, setBlendTarget]);
    const poseCell = node?.grid.cells.findIndex((c) => node.grid.axes.every((axis, i) => Math.abs((state.parameters[axis.parameterId] ??
        doc.parameters.find((p) => p.id === axis.parameterId)!.defaultValue) -
        axis.keys[c.coordinate[i]!]!) < 1e-6)) ?? -1;
    useEffect(() => {
        if (poseCell >= 0)
            setCell(poseCell);
    }, [id, poseCell]);
    if (!node || node.visible === false || (state.tool !== 'select' && state.tool !== 'native-edit'))
        return null;
    const selectedCell = poseCell >= 0 ? poseCell : Math.min(cell, node.grid.cells.length - 1);
    const keyParameters = (index: number) => {
        const values = { ...state.parameters };
        node.grid.axes.forEach((axis, i) => {
            values[axis.parameterId] = axis.keys[node.grid.cells[index]!.coordinate[i]!]!;
        });
        return values;
    };
    const { binding, blendCell } = canvasBlendTarget(node, blendTarget);
    const activeBase = !binding && hasActiveShape(node, doc, state.parameters);
    const interpolated = !binding && poseCell < 0;
    const frame = nativeGestureFrame(doc, node.id, selectedCell, state.parameters, binding || node.geometryOverrides || interpolated ? 'evaluated' : 'keyform');
    let blendFrame: ReturnType<typeof bezierBlendFrame> | undefined;
    let rotation: ReturnType<typeof rotationBlendFrame> | undefined;
    try {
        if (binding && node.type === 'rotation')
            rotation = rotationBlendFrame(doc, node.id, state.parameters, binding.id, blendCell);
        else if (node.type === 'warp')
            blendFrame = bezierBlendFrame(doc, node.id, state.parameters, binding?.id, blendCell);
    }
    catch {
    }
    const editableBlend = !binding || !!blendFrame || !!rotation;
    const dense = binding && !node.geometryOverrides ? blendFrame?.visiblePoints : undefined;
    const overlay = node.geometryOverrides || interpolated
        ? (() => {
            const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
            return resolveCascadePose(node, { ...defaults, ...state.parameters }, defaults).grid
                .cells[0]!.form;
        })()
        : undefined;
    const axis = overlay ?? rotation?.visible ?? frame.form;
    const pivot = [axis.origin?.[0] ?? 0, axis.origin?.[1] ?? 0] as const;
    const project = (x: number, y: number) => [
        (x * state.view.zoom + state.view.pan[0] + 1) * 256,
        (1 - y * state.view.zoom - state.view.pan[1]) * 256,
    ] as const;
    const guide = node.type === 'rotation' ? rotationGuideFrame(pivot, frame.parent, project) : undefined;
    const tip = rotationTip(pivot, (axis.angleDegrees ?? 0) + (node.baseAngle ?? 0), (node.handleLength ?? defaultHandleLength) * (axis.scale ?? 1));
    const end = guide?.toScreen(tip);
    const cp = overlay?.controlPoints ?? dense ?? frame.form.controlPoints;
    const atKey = !!binding || poseCell >= 0;
    const points: {
        kind: 'point' | 'origin' | 'angle' | 'bezier-anchor' | 'bezier-handle';
        screen?: Point;
        uv?: Point;
        handle?: string;
        index: number;
        p: readonly number[];
    }[] = node.type === 'warp'
        ? Array.from({ length: (cp?.length ?? 0) / 2 }, (_, i) => ({
            kind: 'point',
            index: i,
            p: cp!.slice(i * 2, i * 2 + 2),
        }))
        : [
            { kind: 'origin', index: 0, p: pivot },
            { kind: 'angle', index: 0, p: tip },
        ];
    const controls = overlay
        ? undefined
        : warpControls(doc.authoring?.bezierWarps, node, binding ? blendCell : selectedCell, binding?.id, levels);
    const bezier = controls?.bezier;
    const interactive = !state.locked &&
        !overlay &&
        atKey &&
        editableBlend &&
        (!binding || !!bezier || !!dense || !!rotation);
    const curves = bezier &&
        bezierOverlay(bezier, focusedAnchor, (point, uv) => {
            const local = blendFrame ? blendFrame.toVisible(point, ...uv) : point;
            return project(...frame.toWorld(local));
        });
    if (curves) {
        if (controls?.levels === 'bezier')
            points.length = 0;
        points.push(...curves.tangents, ...curves.anchors);
    }
    return (<>
      {controls &&
            createPortal(<label className="tool-row">
            {tr('Warp control mode')}
            <select aria-label={tr('Warp edit levels')} value={controls.levels} onChange={(e) => {
                    cancel();
                    setLevels(e.currentTarget.value as WarpEditLevels);
                }}>
              <option value="points">{tr('Warp lattice points')}</option>
              <option value="bezier">{tr('Warp Bezier handles')}</option>
              <option value="both">{tr('Show both warp levels')}</option>
            </select>
          </label>, settingsHost)}
      {controlsHost &&
            createPortal(<>
            {node.blendShapes?.length ? (<select aria-label={tr('Main canvas additive shape')} value={blendTarget} onChange={(e) => {
                        cancel();
                        setBlendTarget(e.target.value);
                    }}>
                <option value="">{tr('Base keyform')}</option>
                {node.blendShapes?.flatMap((b) => b.forms.map((f, i) => f && i !== b.neutralIndex ? (<option key={`${b.id}:${i}`} value={`${b.id}:${i}`}>
                        {b.id} / {i}
                      </option>) : null))}
              </select>) : null}
            <label>
              {tr('Native keyform')}
              <select aria-label={tr('Native keyform')} value={selectedCell} onChange={(e) => {
                    cancel();
                    const next = Number(e.target.value);
                    setCell(next);
                    session?.updatePreviewParameters(keyParameters(next), state.time);
                }}>
                {node.grid.cells.map((c, i) => (<option key={i} value={i}>
                    {c.coordinate.join(',') || tr('Default')}
                  </option>))}
              </select>
            </label>
            {(!atKey || binding || activeBase) && (<button type="button" onClick={() => {
                        cancel();
                        const desired = binding ? { ...state.parameters } : keyParameters(selectedCell);
                        if (binding)
                            desired[binding.parameterId] = binding.keys[blendCell]!;
                        else
                            for (const shape of node.blendShapes ?? []) {
                                const p = doc.parameters.find((param) => param.id === shape.parameterId);
                                if (p &&
                                    p.min <= 0 &&
                                    p.max >= 0 &&
                                    !node.grid.axes.some((a) => a.parameterId === p.id))
                                    desired[p.id] = shape.keys[shape.neutralIndex]!;
                            }
                        setError(!binding && hasActiveShape(node, doc, desired)
                            ? tr('Base shares active shape driver')
                            : '');
                        session?.updatePreviewParameters(desired, state.time);
                    }}>
                {tr('Locate selected keyform')}
              </button>)}

            <output aria-label={tr('Current shape edit target')}>
              {binding
                    ? tr('Additive form: {id} · slot {slot}', { id: binding.id, slot: blendCell })
                    : atKey
                        ? tr('Base keyform: {id} · slot {slot}', { id: node.id, slot: selectedCell })
                        : tr('Interpolated preview: {id} (not writable)', { id: node.id })}
            </output>
            {node.geometryOverrides && <span>{tr('Geometry override is active')}</span>}
            {!overlay && binding && !editableBlend && (<span>
                {tr('Additive shape has no valid contribution; locate it or adjust preview parameters')}
              </span>)}
            {error && <span role="alert">{error}</span>}
          </>, controlsHost)}
      <svg data-guide-id={node.id} data-warp-levels={controls?.levels} aria-label={tr('Native deformer handles')} viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
        }}>
        {guide && end && (<line x1={guide.pivot[0]} y1={guide.pivot[1]} x2={end[0]} y2={end[1]} stroke="#ffae63" strokeWidth={2} vectorEffect="non-scaling-stroke"/>)}
        {curves && (<g aria-hidden="true" fill="none" strokeLinecap="round">
            <path d={curves.path} stroke="#151d27" opacity=".48" strokeWidth={3} vectorEffect="non-scaling-stroke"/>
            <path d={curves.path} stroke="#55ddff" strokeWidth={1.25} vectorEffect="non-scaling-stroke"/>
            {curves.stems && (<path d={curves.stems} stroke="#ffc175" vectorEffect="non-scaling-stroke"/>)}
            {curves.tangents.map(({ index, screen: [x, y] }) => (<path key={index} d={`M${x},${y - 4.5}l4.5,4.5 -4.5,4.5 -4.5,-4.5Z`} fill="#2a2e36" stroke="#ffc175" strokeWidth={1.5} vectorEffect="non-scaling-stroke"/>))}
          </g>)}
        {points.map((handle) => {
            const curve = handle.kind === 'point' ? undefined : bezier;
            const uv = handle.uv ?? ([0, 0] as const);
            const [x, y] = handle.screen ??
                (guide
                    ? handle.kind === 'angle'
                        ? end!
                        : guide.pivot
                    : project(...frame.toWorld(handle.p)));
            const anchor = handle.kind === 'bezier-anchor';
            const focus = () => {
                if (anchor && !active.current)
                    setFocusedAnchor(handle.index);
            };
            const fill = handle.kind === 'bezier-handle'
                ? 'transparent'
                : anchor && focusedAnchor !== handle.index
                    ? '#232a31'
                    : handle.kind === 'angle'
                        ? '#ff8844'
                        : '#55ddff';
            return (<circle key={`${handle.kind}:${handle.index}`} data-alt-drag={handle.kind === 'bezier-handle' || handle.kind === 'angle' || undefined} aria-label={`${handle.kind} ${handle.index}`} tabIndex={0} cx={x} cy={y} r={anchor ? 5 : curves && handle.kind === 'point' ? 3 : 7} fill={fill} stroke={anchor ? '#7feaff' : undefined} strokeWidth={1.6} vectorEffect="non-scaling-stroke" onPointerEnter={focus} onFocus={focus} style={{
                    pointerEvents: interactive ? 'all' : 'none',
                    cursor: interactive ? 'move' : 'default',
                    touchAction: 'none',
                }} onPointerDown={(e) => {
                    if (e.button !== 0 || !interactive)
                        return;
                    e.stopPropagation();
                    cancel();
                    focus();
                    active.current = {
                        draft: new EditDraft(workspace),
                        base: workspace.inspect().document,
                        kind: handle.kind,
                        index: handle.index,
                        start: [e.clientX, e.clientY],
                        pivot: node.type === 'rotation' ? frame.toWorld(pivot) : undefined,
                        altClick: e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey,
                        bezier: curve ? structuredClone(curve) : undefined,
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
                        const dx = e.clientX - a.start[0], dy = e.clientY - a.start[1];
                        if (a.altClick && !a.moved && Math.hypot(dx, dy) < 3)
                            return;
                        const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
                        const p = screenToCanvas(rect, e.clientX, e.clientY);
                        const target: readonly [
                            number,
                            number
                        ] = a.kind === 'origin' && a.pivot
                            ? [
                                a.pivot[0] + (2 * dx) / rect.width / state.view.zoom,
                                a.pivot[1] - (2 * dy) / rect.height / state.view.zoom,
                            ]
                            : [
                                (p[0] - state.view.pan[0]) / state.view.zoom,
                                (p[1] - state.view.pan[1]) / state.view.zoom,
                            ];
                        const mode = e.altKey ? 'scale' : e.shiftKey ? 'snap' : 'rotate';
                        if (a.kind === 'angle' &&
                            a.pivot &&
                            mode !== 'scale' &&
                            Math.hypot(target[0] - a.pivot[0], target[1] - a.pivot[1]) < 1e-5)
                            return;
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
                                : binding
                                    ? node.type === 'rotation'
                                        ? rotationBlendFrame(a.base, node.id, state.parameters, binding.id, blendCell).drag(a.kind, target, mode)
                                        : additivePointCommand(a.base, node.id, binding.id, blendCell, a.index, target, state.parameters)
                                    : nativeGestureCommand(a.base, node.id, selectedCell, a.kind as 'point' | 'origin' | 'angle', a.index, target, state.parameters, mode),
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
                    if (a?.altClick && !a.moved)
                        onAltClick?.(e.clientX, e.clientY, e.currentTarget);
                }} onPointerCancel={cancel} onLostPointerCapture={cancel}/>);
        })}
      </svg>
    </>);
}
