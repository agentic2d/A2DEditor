import { createPortal } from 'react-dom';
import { CanvasCancelProvider, useCanvasCancelScope } from './useCanvasCancelScope';
import './editing-panels.css';
import { collapseCanvasBrushRelease, popCanvasBrushSample, resetCanvasBrushSamples, } from '../../../packages/edit/src/canvas-brush-samples';
import { previewWorldWarpBrush, worldWarpHover } from '../../../packages/edit/src/world-warp-brush';
import { adjustGeometryBrush, type BrushAdjustAxis } from '../../../packages/edit/src/brush-adjust';
import { InfoTip } from './InfoTip';
import { canvasBrushSelection } from '../../../packages/edit/src/canvas-brush-selection';
import './canvas-brush.css';
import { CanvasBrushOptions, defaultCanvasBrush } from './CanvasBrushOptions';
import { previewWorldPullBrush, worldBrushHoverWeights, EmptyWorldBrushStep, } from '../../../packages/edit/src/world-pull-brush';
import { sampleMotion } from '../../../packages/eval/src/motion';
import { useShortcuts } from './ShortcutSettings';
import { shortcutBinding, pointerBinding, resolveShortcut, } from '../../../packages/edit/src/shortcut-registry';
import { insidePolygon, mergeLassoSelection } from '../../../packages/edit/src/lasso-selection';
import { CanvasNativeTransform } from './CanvasNativeTransform';
import { CanvasPreciseTransform } from './CanvasPreciseTransform';
import { CanvasToolSelector } from './CanvasToolSelector';
import { SkeletonEditTools } from './SkeletonEditTools';
import { BoneRestHandles } from './BoneRestHandles';
import { SkeletonCanvas } from './SkeletonCanvas';
import { pickMeshElement } from '../../../packages/edit/src/topology-ui';
import { WorkspaceHistory } from './WorkspaceHistory';
import { TopologyPanel } from './TopologyPanel';
import { NativeHandles } from './NativeHandles';
import { layerAppearance } from '../../../packages/model/src/authoring';
import { evaluateAppearance } from '../../../packages/eval/src/appearance';
import { tr } from './i18n';
import { CanvasRenderLoop } from '../../../packages/render-webgl/src/canvas-render-wake';
import { CanvasPointer } from './canvas-pointer';
import { type useSession } from './useSession';
import { drawDocument } from '../../../packages/render-webgl/src/document';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { type EditorDocument } from '../../../packages/model/src/document';
import { evaluateDocument } from '../../../packages/eval/src/document';
import { MeshRenderer } from '../../../packages/render-webgl/src/mesh';
import { EditorWorkspace, EditDraft } from '../../../packages/edit/src/index';
import { hitTriangles, pickVertex, screenToCanvas } from '../../../packages/edit/src/pick';
function modelViewport(element: HTMLElement) {
    const { left, top, width, height } = element.getBoundingClientRect();
    const side = Math.min(width, height);
    return {
        left: left + (width - side) / 2,
        top: top + (height - side) / 2,
        width: side,
        height: side,
    };
}
export function MeshEditor({ workspace, interactionSession, formPreview, keyformTools, toolHost, historyHost, statusHost, }: {
    workspace: EditorWorkspace;
    formPreview?: EditorDocument | null;
    keyformTools: ReactNode;
    toolHost: HTMLElement;
    historyHost: HTMLElement;
    statusHost: HTMLElement | null;
    interactionSession: ReturnType<typeof useSession>;
}) {
    const [anchorLayer, setAnchorLayer] = useState<SVGGElement | null>(null);
    const [previewMode, setPreviewMode] = useState(false);
    const [background, setBackground] = useState('dark');
    const [compactView, setCompactView] = useState(() => matchMedia('(max-width: 959px)').matches);
    useEffect(() => {
        const query = matchMedia('(max-width: 959px)');
        const update = () => setCompactView(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    const [brushCursor, setBrushCursor] = useState<readonly [
        number,
        number
    ] | null>(null);
    const brushAdjust = useRef<{
        id: number;
        x: number;
        y: number;
        axis: BrushAdjustAxis;
        start: typeof defaultCanvasBrush;
        pixelsPerWorld: number;
    } | null>(null);
    const [brushSettings, setBrushSettings] = useState(defaultCanvasBrush);
    const cancelBrushAdjust = () => {
        const adjust = brushAdjust.current;
        if (!adjust)
            return;
        brushAdjust.current = null;
        setBrushSettings(adjust.start);
        const element = canvas.current;
        if (element?.hasPointerCapture(adjust.id))
            element.releasePointerCapture(adjust.id);
    };
    const brushGesture = useRef<{
        id: number;
        revision: number;
        sessionRevision: number;
        samples: number[][];
        modifiers: boolean[];
        preserve: boolean[];
        pending: {
            commands: (ReturnType<typeof previewWorldPullBrush>['command'] | ReturnType<typeof previewWorldWarpBrush>['commands'][number])[];
        } | null;
    } | null>(null);
    const [snapshot, setSnapshot] = useState(() => workspace.inspect());
    useEffect(() => workspace.subscribe(() => setSnapshot(workspace.inspect())), [workspace]);
    const history = useMemo(() => workspace.linearHistory(), [workspace, snapshot]);
    const { map: shortcuts } = useShortcuts();
    const { session, state: interaction } = interactionSession;
    const [draft, setDraft] = useState<EditorDocument | null>(null), [status, setStatus] = useState(tr('Initializing'));
    const selected = interaction.vertex?.index ?? null;
    const setSelected = (meshId: string, index: number | null) => session?.update(session.inspect().revision, {
        selection: [meshId],
        vertex: index === null ? null : { meshId, index },
    });
    const panGesture = useRef<{
        id: number;
        x: number;
        y: number;
        pan: readonly [
            number,
            number
        ];
    } | null>(null);
    const pointer = useRef(new CanvasPointer());
    const lasso = useRef<{
        pointerId: number;
        points: number[][];
        additive: boolean;
        subtractive: boolean;
    } | null>(null);
    const [lassoPath, setLassoPath] = useState<number[][]>([]);
    const poseKey = JSON.stringify(interaction.parameters), viewKey = JSON.stringify(interaction.view);
    useEffect(() => {
        cancelBrushAdjust();
        drag.current?.transaction.cancel();
        drag.current = null;
        brushGesture.current = null;
        pointer.current.cancel();
        lasso.current = null;
        setLassoPath([]);
        setDraft(null);
    }, [snapshot.revision, interaction.locked, interaction.tool, poseKey, viewKey]);
    useEffect(() => {
        const cancelOnBlur = () => {
            cancelBrushAdjust();
            brushGesture.current = null;
            drag.current?.transaction.cancel();
            drag.current = null;
            pointer.current.cancel();
            setDraft(null);
            setBrushCursor(null);
        };
        const hidden = () => {
            if (document.hidden)
                cancelOnBlur();
        };
        window.addEventListener('blur', cancelOnBlur);
        document.addEventListener('visibilitychange', hidden);
        return () => {
            window.removeEventListener('blur', cancelOnBlur);
            document.removeEventListener('visibilitychange', hidden);
        };
    }, []);
    const canvas = useRef<HTMLCanvasElement>(null), renderer = useRef<MeshRenderer | null>(null);
    const drag = useRef<{
        pointerId: number;
        transaction: EditDraft;
        rect: {
            left: number;
            top: number;
            width: number;
            height: number;
        };
        meshId: string;
        vertex: number;
        target: readonly [
            number,
            number
        ] | null;
        next: EditorDocument | null;
    } | null>(null);
    const doc = previewMode ? history.present : (draft ?? formPreview ?? history.present), parameters = draft && session?.inspectAutoKey()
        ? {
            ...interaction.parameters,
            ...sampleMotion(draft, session.inspectAutoKey()!.motionId, session.inspectAutoKey()!.time),
        }
        : interaction.parameters, worldMeshes = evaluateDocument(doc, parameters).filter((m) => layerAppearance(doc, m.id).visible && evaluateAppearance(doc, m.id, parameters).visible), meshes = worldMeshes.map((m) => ({
        ...m,
        positions: Float32Array.from(m.positions, (v, i) => v * interaction.view.zoom + interaction.view.pan[i % 2]!),
    })), mesh = meshes.find((m) => m.id === interaction.vertex?.meshId);
    const latestDraw = useRef({ doc, parameters, view: interaction.view, background });
    latestDraw.current = { doc, parameters, view: interaction.view, background };
    const renderLoop = useRef<CanvasRenderLoop | null>(null);
    const [generation, setGeneration] = useState(0);
    useEffect(() => {
        const element = canvas.current!;
        const loop = new CanvasRenderLoop(() => {
            const active = renderer.current;
            if (!active)
                return;
            const latest = latestDraw.current;
            try {
                active.setBackground(latest.background === 'light'
                    ? [0.86, 0.88, 0.91, 1]
                    : latest.background === 'dark'
                        ? [0.04, 0.06, 0.1, 1]
                        : [0, 0, 0, 0]);
                const { width, height } = element.getBoundingClientRect();
                if (width < 1 || height < 1)
                    return;
                const ratio = Math.min(window.devicePixelRatio, 2048 / Math.max(width, height));
                const w = Math.max(1, Math.round(width * ratio));
                const h = Math.max(1, Math.round(height * ratio));
                if (element.width !== w)
                    element.width = w;
                if (element.height !== h)
                    element.height = h;
                const side = Math.min(width, height);
                const scale = [side / width, side / height] as const;
                const mask = latest.doc.p1Effects?.maskRect;
                active.setMask(mask
                    ? [mask[0] * scale[0], mask[1] * scale[1], mask[2] * scale[0], mask[3] * scale[1]]
                    : null);
                drawDocument(active, latest.doc, latest.parameters, latest.view, undefined, undefined, undefined, scale);
                setStatus(tr('Editable mesh ready'));
            }
            catch (e) {
                setStatus(String(e));
            }
        });
        renderLoop.current = loop;
        const observer = new ResizeObserver(() => loop.request());
        observer.observe(element);
        const create = () => {
            renderer.current = new MeshRenderer(element);
            setGeneration((v) => v + 1);
        };
        const lost = (e: Event) => {
            e.preventDefault();
            cancelBrushAdjust();
            brushGesture.current = null;
            drag.current?.transaction.cancel();
            drag.current = null;
            setDraft(null);
            renderer.current?.dispose();
            renderer.current = null;
            setStatus(tr('Canvas context lost'));
        };
        const restored = () => {
            try {
                create();
            }
            catch (e) {
                setStatus(String(e));
            }
        };
        try {
            create();
        }
        catch (e) {
            setStatus(String(e));
        }
        element.addEventListener('webglcontextlost', lost);
        element.addEventListener('webglcontextrestored', restored);
        return () => {
            observer.disconnect();
            loop.dispose();
            renderLoop.current = null;
            drag.current?.transaction.cancel();
            renderer.current?.dispose();
            renderer.current = null;
            element.removeEventListener('webglcontextlost', lost);
            element.removeEventListener('webglcontextrestored', restored);
        };
    }, []);
    useEffect(() => {
        renderLoop.current?.request();
    }, [doc, parameters, interaction.view, generation, background]);
    useEffect(() => {
        if (brushGesture.current &&
            (brushGesture.current.revision !== snapshot.revision ||
                brushGesture.current.sessionRevision !== interaction.revision)) {
            brushGesture.current = null;
            setDraft(null);
        }
    }, [snapshot.revision, interaction.revision]);
    const warpHover = useMemo(() => {
        if (!brushCursor ||
            !interaction.tool.startsWith('brush-') ||
            brushGesture.current ||
            brushAdjust.current)
            return null;
        const node = interaction.selection.length === 1
            ? snapshot.document.authoring?.nativeCascade?.deformers.find((item) => item.id === interaction.selection[0] && item.type === 'warp')
            : undefined;
        if (!node)
            return null;
        try {
            const pose = {
                ...Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, p.defaultValue])),
                ...interaction.parameters,
            };
            const { radius, hardness, angleDegrees, aspect, shape, falloff, strength, connected } = brushSettings;
            return worldWarpHover(snapshot.document, {
                targetId: node.id,
                coordinate: node.grid.axes.map((axis) => axis.keys.indexOf(pose[axis.parameterId]!)),
                parameters: pose,
                tip: { radius, hardness, angleDegrees, aspect, shape, falloff },
                strength,
                connected,
                samples: [brushCursor, brushCursor],
            });
        }
        catch {
            return null;
        }
    }, [brushCursor, brushSettings, interaction, snapshot]);
    const hoverWeights = useMemo(() => {
        if (!brushCursor ||
            !interaction.tool.startsWith('brush-') ||
            brushGesture.current ||
            interaction.locked)
            return {};
        try {
            const { radius, strength, connected, shape, falloff, hardness, angleDegrees, aspect } = brushSettings;
            const tip = { shape, falloff, hardness, angleDegrees, aspect };
            return worldBrushHoverWeights(snapshot.document, {
                ...canvasBrushSelection(snapshot.document, interaction),
                parameters: {
                    ...Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, p.defaultValue])),
                    ...interaction.parameters,
                },
                tip: { ...tip, radius },
                strength,
                connected,
                samples: [brushCursor, brushCursor],
            });
        }
        catch {
            return {};
        }
    }, [brushCursor, brushSettings, interaction, snapshot]);
    const brushPoint = (event: React.PointerEvent<HTMLCanvasElement>): [
        number,
        number
    ] => {
        const point = screenToCanvas(modelViewport(event.currentTarget), event.clientX, event.clientY);
        return [
            (point[0]! - interaction.view.pan[0]) / interaction.view.zoom,
            (point[1]! - interaction.view.pan[1]) / interaction.view.zoom,
        ];
    };
    const activePointerId = () => brushAdjust.current?.id ??
        brushGesture.current?.id ??
        panGesture.current?.id ??
        lasso.current?.pointerId ??
        drag.current?.pointerId;
    const updateBrushAdjustment = (event: React.PointerEvent<HTMLCanvasElement>) => {
        if (brushAdjust.current?.id !== event.pointerId)
            return;
        const adjust = brushAdjust.current;
        const next = adjustGeometryBrush(adjust.start, adjust.axis, event.clientX - adjust.x, event.clientY - adjust.y, adjust.pixelsPerWorld);
        adjust.axis = next.axis;
        if (next.resetAnchor) {
            adjust.x = event.clientX;
            adjust.y = event.clientY;
        }
        setBrushSettings({
            ...adjust.start,
            radius: next.radius,
            hardness: next.hardness,
            angleDegrees: next.angleDegrees,
        });
    };
    const brushMove = (event: React.PointerEvent<HTMLCanvasElement>, final = false) => {
        const gesture = brushGesture.current;
        if (!gesture)
            return;
        try {
            if (workspace.inspect().revision !== gesture.revision ||
                session?.inspect().revision !== gesture.sessionRevision)
                throw new Error(tr('Document changed; preview again before confirming.'));
            const next = brushPoint(event), last = gesture.samples.at(-1)!;
            if (next[0] === last[0] &&
                next[1] === last[1] &&
                event.shiftKey === gesture.modifiers.at(-1) &&
                event.ctrlKey === gesture.preserve.at(-1))
                return;
            if (interaction.tool === 'brush-pull' &&
                !event.shiftKey &&
                !gesture.modifiers.some(Boolean) &&
                next[0] === gesture.samples[0]![0] &&
                next[1] === gesture.samples[0]![1]) {
                resetCanvasBrushSamples(gesture, next, event.shiftKey, event.ctrlKey);
                gesture.pending = null;
                setDraft(null);
                return;
            }
            gesture.samples.push(next);
            gesture.modifiers.push(event.shiftKey);
            gesture.preserve.push(event.ctrlKey);
            if ((final || interaction.tool !== 'brush-pull') &&
                next[0] === last[0] &&
                next[1] === last[1]) {
                collapseCanvasBrushRelease(gesture, interaction.tool === 'brush-pull' ? 'PULL' : 'DAB');
            }
            const warp = interaction.selection.length === 1
                ? snapshot.document.authoring?.nativeCascade?.deformers.find((node) => node.id === interaction.selection[0] && node.type === 'warp')
                : undefined;
            if (warp) {
                const pose = {
                    ...Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, p.defaultValue])),
                    ...interaction.parameters,
                };
                const coordinate = warp.grid.axes.map((axis) => {
                    const index = axis.keys.indexOf(pose[axis.parameterId]!);
                    if (index < 0)
                        throw new RangeError('Exact native key required');
                    return index;
                });
                const { radius, strength, connected, shrink, ...tip } = brushSettings;
                const action = interaction.tool === 'brush-smooth'
                    ? 'SMOOTH'
                    : interaction.tool === 'brush-inflate'
                        ? 'INFLATE'
                        : 'PULL';
                const result = previewWorldWarpBrush(snapshot.document, {
                    targetId: warp.id,
                    coordinate,
                    parameters: pose,
                    samplePreserveChildren: action === 'PULL' && !gesture.modifiers.some(Boolean)
                        ? [gesture.preserve[0], event.ctrlKey]
                        : gesture.preserve,
                    tip: { ...tip, radius },
                    strength,
                    connected,
                    brushAction: action,
                    ...(action === 'INFLATE' ? { shrink } : {}),
                    ...(action === 'PULL' && gesture.modifiers.some(Boolean)
                        ? { sampleSmooth: gesture.modifiers }
                        : {}),
                    samples: action === 'PULL' && !gesture.modifiers.some(Boolean)
                        ? [gesture.samples[0], next]
                        : gesture.samples,
                });
                gesture.pending = { commands: result.commands };
                setDraft(result.document);
                return;
            }
            if (!interaction.selection.length ||
                interaction.selection.some((id) => !snapshot.document.meshes.some((mesh) => mesh.id === id)))
                throw new Error(tr('Select mesh objects before using the brush.'));
            const selection = canvasBrushSelection(snapshot.document, interaction);
            const { radius, strength, connected, shrink, ...tip } = brushSettings;
            const action = interaction.tool === 'brush-smooth'
                ? 'SMOOTH'
                : interaction.tool === 'brush-inflate'
                    ? 'INFLATE'
                    : 'PULL';
            const result = previewWorldPullBrush(snapshot.document, {
                ...selection,
                parameters: {
                    ...Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, p.defaultValue])),
                    ...interaction.parameters,
                },
                tip: { ...tip, radius },
                strength,
                connected,
                brushAction: action,
                ...(action === 'INFLATE' ? { shrink } : {}),
                ...(action === 'PULL' && gesture.modifiers.some(Boolean)
                    ? { sampleSmooth: gesture.modifiers }
                    : {}),
                samples: action === 'PULL' && !gesture.modifiers.some(Boolean)
                    ? [gesture.samples[0], next]
                    : gesture.samples,
            });
            gesture.pending = result;
            setDraft(result.document);
            setStatus(tr('Brush draft; release to commit.'));
        }
        catch (error) {
            if (error instanceof EmptyWorldBrushStep && gesture.pending) {
                popCanvasBrushSample(gesture);
                return;
            }
            brushGesture.current = null;
            setDraft(null);
            setStatus(String(error));
        }
    };
    const cancel = () => {
        cancelBrushAdjust();
        brushGesture.current = null;
        drag.current?.transaction.cancel();
        drag.current = null;
        pointer.current.cancel();
        lasso.current = null;
        setLassoPath([]);
        setDraft(null);
    };
    const [boneSettingsHost] = useState(() => document.createElement('div'));
    const autoKey = session?.inspectAutoKey();
    const canvasCancelScope = useCanvasCancelScope();
    useLayoutEffect(() => {
        canvasCancelScope.pointer.release();
    }, [canvasCancelScope, interaction.tool]);
    const gatePointer = (event: React.PointerEvent, starting = false) => {
        if (!canvasCancelScope.pointer.blocks(event.target, event.pointerId, starting))
            return;
        event.stopPropagation();
        if (starting)
            event.preventDefault();
    };
    const viewControls = (<div className="mesh-canvas-view">
      <label>
        {tr('Canvas background')}
        <select aria-label={tr('Canvas background')} value={background} onChange={(e) => setBackground(e.target.value)}>
          <option value="dark">{tr('Dark canvas background')}</option>
          <option value="light">{tr('Light canvas background')}</option>
          <option value="checker">{tr('Checkerboard canvas background')}</option>
        </select>
      </label>
      <label>
        {tr('View zoom')}
        <input aria-label={tr('View zoom')} type="range" min="0.25" max="4" step="0.25" value={interaction.view.zoom} onChange={(e) => session?.update(session.inspect().revision, {
            view: { ...interaction.view, zoom: Number(e.target.value) },
        })}/>
      </label>
      <label className={compactView ? undefined : 'canvas-icon-toggle'}>
        <input type="checkbox" aria-label={tr('Lock dragging')} checked={interaction.locked} onChange={(e) => session?.update(session.inspect().revision, { locked: e.target.checked })}/>
        {compactView ? (tr('Lock dragging')) : (<>
            <span className="canvas-toggle-icon" aria-hidden="true">
              {interaction.locked ? '🔒' : '🔓'}
            </span>
            <span className="canvas-toggle-tooltip" aria-hidden="true">
              {tr('Lock dragging')}
            </span>
          </>)}
      </label>
    </div>);
    return (<section>
      <header className="mesh-canvas-toolbar">
        
        <span className="canvas-icon-toggle">
          <button type="button" aria-label={tr('Canvas preview')} aria-pressed={previewMode} onClick={() => {
            cancel();
            panGesture.current = null;
            canvasCancelScope.pointer.release();
            setBrushCursor(null);
            setPreviewMode(!previewMode);
        }}>
            <span className="canvas-toggle-icon" aria-hidden="true">
              {previewMode ? '◉' : '◎'}
            </span>
          </button>
          <span className="canvas-toggle-tooltip" aria-hidden="true">
            {tr('Canvas preview')}
          </span>
        </span>
        {!previewMode && <CanvasToolSelector interaction={interactionSession}/>}
        <span aria-label={tr('Canvas tool details')}>
          <InfoTip text={tr(previewMode || interaction.tool.startsWith('brush-')
            ? 'Mesh editing help'
            : interaction.tool.startsWith('topology-')
                ? 'Pick mesh elements on the canvas and apply changes in Mesh operations.'
                : interaction.tool === 'native-edit'
                    ? 'Drag a visible deformer handle at an editable key.'
                    : interaction.tool === 'lasso-select'
                        ? 'Draw a loop around the objects to select.'
                        : interaction.tool === 'select'
                            ? 'Click to select a mesh or drag a vertex.'
                            : 'Use the skeleton handles and tool controls for the active bone operation.')}/>
        </span>
        {compactView ? (<details className="mesh-canvas-view-picker">
            <summary>
              {tr('View with zoom', { zoom: Math.round(interaction.view.zoom * 100) })}
            </summary>
            {viewControls}
          </details>) : (viewControls)}
      </header>
      <div className="mesh-work-area">
        <div className="mesh-edit-viewport" data-background={background} onPointerDownCapture={(event) => gatePointer(event, true)} onPointerMoveCapture={gatePointer} onPointerUpCapture={gatePointer} onPointerCancelCapture={gatePointer} onLostPointerCaptureCapture={gatePointer} onKeyDownCapture={(event) => {
            if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing)
                return;
            const id = activePointerId();
            const cancelled = [...canvasCancelScope.cancellers].some((cancelOverlay) => cancelOverlay());
            if (id === undefined && !cancelled)
                return;
            if (id !== undefined) {
                const pan = panGesture.current;
                panGesture.current = null;
                if (pan && session)
                    session.update(session.inspect().revision, {
                        view: { ...interaction.view, pan: pan.pan },
                    });
                cancel();
                if (canvas.current?.hasPointerCapture(id))
                    canvas.current.releasePointerCapture(id);
            }
            canvasCancelScope.pointer.release();
            event.preventDefault();
            event.stopPropagation();
        }}>
          <canvas ref={canvas} data-revision={snapshot.revision} width={512} height={512} aria-label={tr(previewMode ? 'Canvas preview' : 'Editable mesh canvas')} style={{ touchAction: 'none' }} tabIndex={0} onPointerDown={(e) => {
            if (previewMode || activePointerId() !== undefined)
                return;
            const brushAdjustAction = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e.nativeEvent, `DragMouse${e.button + 1}`));
            if (interaction.tool.startsWith('brush-') &&
                (brushAdjustAction === 'canvas.brushAdjustDrag' ||
                    brushAdjustAction === 'canvas.brushAngleDrag') &&
                !brushGesture.current) {
                e.currentTarget.focus();
                e.preventDefault();
                brushAdjust.current = {
                    id: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                    axis: brushAdjustAction === 'canvas.brushAngleDrag' &&
                        brushSettings.shape !== 'CIRCLE'
                        ? 'angle'
                        : 'none',
                    start: { ...brushSettings },
                    pixelsPerWorld: (modelViewport(e.currentTarget).width / 2) * interaction.view.zoom,
                };
                canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
                return;
            }
            if (interaction.tool.startsWith('brush-') && e.button === 0 && !interaction.locked) {
                e.currentTarget.focus();
                if (session?.inspectAutoKey()) {
                    setStatus(tr('Disable animation recording before geometry brushing.'));
                    return;
                }
                brushGesture.current = {
                    id: e.pointerId,
                    revision: workspace.inspect().revision,
                    sessionRevision: session?.inspect().revision ?? -1,
                    samples: [brushPoint(e)],
                    modifiers: [e.shiftKey],
                    preserve: [e.ctrlKey],
                    pending: null,
                };
                canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
                e.preventDefault();
                return;
            }
            const gesture = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, `DragMouse${e.button + 1}`));
            const clickAction = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, `Mouse${e.button + 1}`));
            if (gesture === 'canvas.panDrag' && !clickAction && session) {
                panGesture.current = {
                    id: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                    pan: interaction.view.pan,
                };
                canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
                e.preventDefault();
                return;
            }
            const bound = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, `Mouse${e.button + 1}`));
            const nextTool = ({
                'canvas.select': 'select',
                'canvas.lasso': 'lasso-select',
                'canvas.boneEdit': 'bone-edit',
                'canvas.bonePose': 'bone-fk',
                'canvas.brush': 'skin-brush',
            } as Record<string, string>)[bound ?? ''];
            if (nextTool && session) {
                e.preventDefault();
                session.update(session.inspect().revision, {
                    tool: nextTool,
                    vertex: null,
                    topology: null,
                });
                return;
            }
            if (interaction.tool === 'lasso-select' && !interaction.locked && e.button === 0) {
                const rect = modelViewport(e.currentTarget);
                const point = screenToCanvas(rect, e.clientX, e.clientY);
                lasso.current = {
                    pointerId: e.pointerId,
                    points: [[...point]],
                    additive: e.ctrlKey || e.metaKey || e.shiftKey,
                    subtractive: e.altKey,
                };
                setLassoPath([[...point]]);
                canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
                return;
            }
            if ((gesture !== 'canvas.moveDrag' &&
                !(e.button === 0 && (e.ctrlKey || e.metaKey || e.shiftKey))) ||
                interaction.locked ||
                !session ||
                (!interaction.tool.startsWith('topology-') && interaction.tool !== 'select'))
                return;
            if (pointer.current.owns(e.pointerId))
                return;
            if (interaction.tool.startsWith('topology-')) {
                const rect = modelViewport(e.currentTarget);
                for (const candidate of [...meshes].reverse()) {
                    const element = pickMeshElement(candidate.positions, candidate.indices, interaction.tool, rect, e.clientX, e.clientY);
                    if (!element)
                        continue;
                    const previous = interaction.topology?.meshId === candidate.id
                        ? interaction.topology.elements
                        : [];
                    const additive = e.ctrlKey || e.metaKey || e.shiftKey;
                    const elements = additive
                        ? previous.some((v) => JSON.stringify(v) === JSON.stringify(element))
                            ? previous.filter((v) => JSON.stringify(v) !== JSON.stringify(element))
                            : [...previous, element]
                        : [element];
                    session.update(session.inspect().revision, {
                        selection: [candidate.id],
                        topology: { meshId: candidate.id, elements },
                        vertex: null,
                    });
                    if (element.kind === 'Edge' && elements.length) {
                        window.dispatchEvent(new Event('editor-reveal-current-tool'));
                    }
                    return;
                }
                session.update(session.inspect().revision, { topology: null, vertex: null });
                return;
            }
            const rect = modelViewport(e.currentTarget), point = screenToCanvas(rect, e.clientX, e.clientY), hit = [...meshes]
                .reverse()
                .sort((a, b) => Number(interaction.selection.includes(b.id)) -
                Number(interaction.selection.includes(a.id)))
                .map((candidate) => ({
                mesh: candidate,
                vertex: pickVertex(candidate.positions, rect, e.clientX, e.clientY),
            }))
                .find((candidate) => candidate.vertex !== null ||
                hitTriangles(candidate.mesh.positions, doc.meshes.find((m) => m.id === candidate.mesh.id)!.indices, point));
            if (!hit) {
                if (e.ctrlKey || e.metaKey || e.shiftKey)
                    return;
                session.update(session.inspect().revision, { selection: [], vertex: null });
                return;
            }
            const { mesh, vertex } = hit;
            if (e.ctrlKey || e.metaKey || e.shiftKey) {
                const selection = interaction.selection.includes(mesh.id)
                    ? interaction.selection.filter((id) => id !== mesh.id)
                    : [...interaction.selection, mesh.id];
                session.update(session.inspect().revision, { selection, vertex: null });
                return;
            }
            setSelected(mesh.id, vertex);
            if (vertex === null || !pointer.current.begin(e.pointerId, e.button))
                return;
            canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
            drag.current = {
                pointerId: e.pointerId,
                meshId: mesh.id,
                rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
                transaction: new EditDraft(workspace),
                vertex,
                target: null,
                next: null,
            };
        }} onPointerLeave={(e) => {
            const owner = activePointerId();
            if (owner === undefined || owner === e.pointerId)
                setBrushCursor(null);
        }} onPointerMove={(e) => {
            if (previewMode)
                return;
            const owner = activePointerId();
            if (owner !== undefined && owner !== e.pointerId)
                return;
            if (brushAdjust.current) {
                updateBrushAdjustment(e);
                return;
            }
            if (interaction.tool.startsWith('brush-'))
                setBrushCursor(brushPoint(e));
            if (brushGesture.current?.id === e.pointerId) {
                brushMove(e);
                return;
            }
            const pan = panGesture.current;
            if (pan?.id === e.pointerId && session) {
                session.update(session.inspect().revision, {
                    view: {
                        ...interaction.view,
                        pan: [
                            pan.pan[0] +
                                ((e.clientX - pan.x) * 512) / modelViewport(e.currentTarget).width,
                            pan.pan[1] +
                                ((e.clientY - pan.y) * 512) / modelViewport(e.currentTarget).height,
                        ],
                    },
                });
                return;
            }
            if (lasso.current?.pointerId === e.pointerId) {
                const point = screenToCanvas(modelViewport(e.currentTarget), e.clientX, e.clientY);
                lasso.current.points.push([...point]);
                setLassoPath([...lasso.current.points]);
                return;
            }
            if (!pointer.current.owns(e.pointerId))
                return;
            const d = drag.current;
            if (!d)
                return;
            try {
                const point = screenToCanvas(d.rect, e.clientX, e.clientY), target: readonly [
                    number,
                    number
                ] = [
                    (point[0] - interaction.view.pan[0]) / interaction.view.zoom,
                    (point[1] - interaction.view.pan[1]) / interaction.view.zoom,
                ];
                d.target = target;
                d.next = d.transaction.update([
                    { type: 'vertex.move', meshId: d.meshId, vertex: d.vertex, parameters, target },
                ]);
                setDraft(d.next);
            }
            catch (error) {
                cancel();
                setStatus(String(error));
            }
        }} onContextMenu={(e) => {
            if (interaction.tool.startsWith('brush-'))
                e.preventDefault();
        }} onPointerUp={(e) => {
            if (activePointerId() !== e.pointerId)
                return;
            if (brushAdjust.current?.id === e.pointerId) {
                updateBrushAdjustment(e);
                brushAdjust.current = null;
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                    e.currentTarget.releasePointerCapture(e.pointerId);
                return;
            }
            if (brushGesture.current?.id === e.pointerId) {
                brushMove(e, true);
                const gesture = brushGesture.current;
                brushGesture.current = null;
                try {
                    if (gesture?.pending)
                        workspace.execute(gesture.revision, gesture.pending.commands);
                }
                catch (error) {
                    setStatus(String(error));
                }
                setDraft(null);
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                    e.currentTarget.releasePointerCapture(e.pointerId);
                return;
            }
            if (panGesture.current?.id === e.pointerId) {
                panGesture.current = null;
                e.currentTarget.releasePointerCapture(e.pointerId);
                return;
            }
            if (lasso.current?.pointerId === e.pointerId) {
                const gesture = lasso.current;
                lasso.current = null;
                setLassoPath([]);
                const found = meshes
                    .filter((mesh) => {
                    for (let i = 0; i < mesh.positions.length; i += 2)
                        if (insidePolygon([mesh.positions[i]!, mesh.positions[i + 1]!], gesture.points))
                            return true;
                    return false;
                })
                    .map((mesh) => mesh.id);
                session?.update(session.inspect().revision, {
                    selection: mergeLassoSelection(interaction.selection, found, gesture.additive, gesture.subtractive),
                    vertex: null,
                    topology: null,
                });
                return;
            }
            if (!pointer.current.owns(e.pointerId))
                return;
            const d = drag.current;
            pointer.current.cancel();
            drag.current = null;
            try {
                if (d?.next && d.target)
                    d.transaction.commit();
            }
            catch (error) {
                setStatus(String(error));
            }
            setDraft(null);
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={(e) => {
            if (activePointerId() !== e.pointerId)
                return;
            if (brushGesture.current || brushAdjust.current) {
                cancel();
                return;
            }
            if (panGesture.current?.id === e.pointerId) {
                const pan = panGesture.current;
                panGesture.current = null;
                session?.update(session.inspect().revision, {
                    view: { ...interaction.view, pan: pan.pan },
                });
            }
            if (lasso.current?.pointerId === e.pointerId)
                cancel();
            if (pointer.current.owns(e.pointerId))
                cancel();
        }} onLostPointerCapture={(e) => {
            if (activePointerId() !== e.pointerId)
                return;
            if (brushGesture.current || brushAdjust.current)
                cancel();
            if (panGesture.current?.id === e.pointerId) {
                const pan = panGesture.current;
                panGesture.current = null;
                session?.update(session.inspect().revision, {
                    view: { ...interaction.view, pan: pan.pan },
                });
            }
            if (lasso.current?.pointerId === e.pointerId)
                cancel();
            if (pointer.current.owns(e.pointerId))
                cancel();
        }} onKeyDown={(e) => {
            const binding = shortcutBinding(e);
            const action = binding && resolveShortcut(shortcuts, 'CANVAS', binding);
            const tool = ({
                'canvas.select': 'select',
                'canvas.lasso': 'lasso-select',
                'canvas.boneEdit': 'bone-edit',
                'canvas.bonePose': 'bone-fk',
                'canvas.brush': 'skin-brush',
            } as Record<string, string>)[action ?? ''];
            if (action === 'canvas.resetView' && session) {
                e.preventDefault();
                session.update(session.inspect().revision, { view: { zoom: 1, pan: [0, 0] } });
                return;
            }
            if (previewMode)
                return;
            if ((action === 'canvas.selectAll' || action === 'canvas.clearSelection') &&
                session) {
                e.preventDefault();
                session.update(session.inspect().revision, {
                    selection: action === 'canvas.selectAll' ? meshes.map((m) => m.id) : [],
                });
                return;
            }
            if (tool && session) {
                e.preventDefault();
                session.update(session.inspect().revision, {
                    tool,
                    vertex: null,
                    topology: null,
                });
                return;
            }
        }}/>
          {!previewMode && (<div className="mesh-model-overlay">
              <svg aria-hidden="true" viewBox="0 0 512 512" style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
            }}>
                {interaction.tool.startsWith('brush-') &&
                brushCursor &&
                (() => {
                    const cx = (brushCursor[0] * interaction.view.zoom + interaction.view.pan[0] + 1) * 256;
                    const cy = (1 - brushCursor[1] * interaction.view.zoom - interaction.view.pan[1]) * 256;
                    const radius = brushSettings.radius * interaction.view.zoom * 256;
                    const angle = -brushSettings.angleDegrees;
                    return (<g data-testid="brush-cursor" transform={`translate(${cx} ${cy}) rotate(${angle})`} fill="none" stroke="#ffffff" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 1px #000)' }}>
                        {brushSettings.shape === 'CIRCLE' ? (<circle r={radius}/>) : brushSettings.shape === 'LINE' ? (<line x1={-radius * brushSettings.aspect} x2={radius * brushSettings.aspect}/>) : (<rect x={-radius * brushSettings.aspect} y={-radius} width={radius * brushSettings.aspect * 2} height={radius * 2}/>)}
                        {brushSettings.shape === 'CIRCLE' && brushSettings.hardness > 0 && (<circle r={radius * brushSettings.hardness} strokeDasharray="3 3"/>)}
                      </g>);
                })()}
                {!brushGesture.current &&
                warpHover?.weights.map((weight, index) => weight > 0.0001 ? (<circle key={`warp-reach:${index}`} data-testid="warp-hover-weight" cx={(warpHover.points[2 * index]! * interaction.view.zoom +
                        interaction.view.pan[0] +
                        1) *
                        256} cy={(1 -
                        warpHover.points[2 * index + 1]! * interaction.view.zoom -
                        interaction.view.pan[1]) *
                        256} r={4 + Math.min(1, weight / Math.max(0.001, brushSettings.strength)) * 4} fill="#ffb640" stroke="#ffe7a6"/>) : null)}
                {!brushGesture.current &&
                meshes.flatMap((item) => Array.from({ length: item.positions.length / 2 }, (_, index) => {
                    const weight = hoverWeights[item.id]?.[index] ?? 0;
                    const reach = weight <= 0.0001
                        ? 0
                        : brushSettings.strength > 0.001
                            ? Math.min(1, weight / brushSettings.strength)
                            : weight;
                    if (!reach)
                        return null;
                    return (<circle key={`reach:${item.id}:${index}`} data-testid="brush-hover-weight" data-weight={weight} cx={(item.positions[2 * index]! + 1) * 256} cy={(1 - item.positions[2 * index + 1]!) * 256} r={4 + reach * 4} fill="#ffb640" fillOpacity={0.2 + reach * 0.6} stroke="#ffe7a6"/>);
                }))}
                {meshes
                .filter((m) => interaction.selection.includes(m.id))
                .map((m) => (<g key={m.id}>
                      {Array.from({ length: m.indices.length / 3 }, (_, i) => (<polygon key={i} points={Array.from(m.indices.slice(i * 3, i * 3 + 3), (v) => `${(m.positions[v * 2]! + 1) * 256},${(1 - m.positions[v * 2 + 1]!) * 256}`).join(' ')} fill="none" stroke="#ffd84d" strokeWidth="2"/>))}
                    </g>))}
                {interaction.topology &&
                (() => {
                    const m = meshes.find((v) => v.id === interaction.topology!.meshId);
                    if (!m)
                        return null;
                    const xy = (v: number) => `${(m.positions[v * 2]! + 1) * 256},${(1 - m.positions[v * 2 + 1]!) * 256}`;
                    return interaction.topology.elements.map((e, i) => e.kind === 'Vertex' ? (<circle key={i} cx={(m.positions[e.index * 2]! + 1) * 256} cy={(1 - m.positions[e.index * 2 + 1]!) * 256} r={6} fill="#ff66dd"/>) : (<polyline key={i} points={(e.kind === 'Edge'
                            ? [e.endpointLow, e.endpointHigh]
                            : [
                                ...m.indices.slice(e.triangleIndex * 3, e.triangleIndex * 3 + 3),
                                m.indices[e.triangleIndex * 3]!,
                            ])
                            .map(xy)
                            .join(' ')} fill={e.kind === 'Face' ? '#ff66dd55' : 'none'} stroke="#ff66dd" strokeWidth={3}/>));
                })()}
                {Array.from({ length: (mesh?.positions.length ?? 0) / 2 }, (_, i) => (<circle key={i} cx={(mesh!.positions[i * 2]! + 1) * 256} cy={(1 - mesh!.positions[i * 2 + 1]!) * 256} r={i === selected ? 6 : 4} fill={i === selected ? '#ffcc66' : 'white'}/>))}
                <g ref={setAnchorLayer}/>
              </svg>
              {lassoPath.length > 1 && (<svg aria-label="套索选区预览" viewBox="0 0 512 512" style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                }}>
                  <polygon points={lassoPath
                    .map((p) => `${(p[0]! + 1) * 256},${(1 - p[1]!) * 256}`)
                    .join(' ')} fill="rgba(80,150,255,0.1)" stroke="#69f"/>
                </svg>)}
              <CanvasCancelProvider value={canvasCancelScope}>
                <SkeletonCanvas previewParameters={parameters} workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                <BoneRestHandles workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                <SkeletonEditTools settingsHost={boneSettingsHost} previewParameters={parameters} workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                <NativeHandles workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
              </CanvasCancelProvider>
            </div>)}
        </div>
      </div>
      {createPortal(<aside className="mesh-work-tools" aria-label={tr('Mesh workspace tools')}>
          {!previewMode && interaction.tool.startsWith('brush-') && (<CanvasBrushOptions inflate={interaction.tool === 'brush-inflate'} value={brushSettings} onChange={(value) => {
                    cancel();
                    setBrushSettings(value);
                }}/>)}
          <div ref={(node) => node?.append(boneSettingsHost)}/>
          <div id="editor-topology">
            <TopologyPanel workspace={workspace} interaction={interactionSession} onPreview={setDraft}/>
          </div>
          {!previewMode && (<details>
              <summary>{tr('Precise canvas transform')}</summary>
              {!previewMode && (<CanvasCancelProvider value={canvasCancelScope}>
                  <CanvasPreciseTransform anchorOverlay={anchorLayer && { element: anchorLayer, view: interaction.view }} meshes={worldMeshes} workspace={workspace} session={session} state={interaction} revision={snapshot.revision} disabled={draft !== null || !!formPreview || !!autoKey}/>
                </CanvasCancelProvider>)}
              {!previewMode && (<CanvasNativeTransform doc={history.present} workspace={workspace} interaction={interactionSession} revision={snapshot.revision} disabled={draft !== null || !!formPreview || !!autoKey}/>)}
            </details>)}
          <div id="editor-keyforms">{keyformTools}</div>
        </aside>, toolHost)}
      {statusHost &&
            createPortal(<>
            
            {(previewMode || autoKey || draft) && (<output aria-label={tr('Canvas mode')} role="status">
                {previewMode
                        ? tr('Canvas preview')
                        : autoKey
                            ? tr('Canvas recording', { motion: autoKey.motionId, time: autoKey.time })
                            : tr('Canvas draft')}
              </output>)}
            <p className={status === tr('Editable mesh ready') ? 'canvas-ready-status' : undefined} role="status" aria-label={tr('Edit status')}>
              {status}
            </p>
            <span data-testid="selection">
              {selected !== null
                    ? tr('Selected vertex', { index: selected })
                    : interaction.topology?.elements.length
                        ? tr('Selected mesh elements', { count: interaction.topology.elements.length })
                        : interaction.selection.length
                            ? tr('Selected objects summary', { count: interaction.selection.length })
                            : tr('Nothing selected')}
            </span>
          </>, statusHost)}
      {createPortal(<div className="workspace-history-panel">
          <WorkspaceHistory workspace={workspace} snapshot={snapshot} disabled={draft !== null} onRestore={cancel}/>
          <p>{tr('History save help')}</p>
        </div>, historyHost)}
      
      <span hidden data-testid="editor-vertices">
        {JSON.stringify(Array.from((mesh ?? meshes.find((m) => interaction.selection.includes(m.id)) ?? meshes[0])
            ?.positions ?? []))}
      </span>
      <span hidden data-testid="history-count">
        {history.past.length}
      </span>
    </section>);
}
