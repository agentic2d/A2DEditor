import { canvasBrushPose } from '../../../packages/edit/src/canvas-brush-pose';
import { CanvasBoneTransform } from './CanvasBoneTransform';
import { CurrentTool, KeyformSection } from './CurrentTool';
import { toolSelection, type SelectionAction } from '../../../packages/edit/src/tool-selection';
import { createPortal } from 'react-dom';
import { CanvasCancelProvider, useCanvasCancelScope } from './useCanvasCancelScope';
import './editing-panels.css';
import { collapseCanvasBrushRelease, resetCanvasBrushSamples, } from '../../../packages/edit/src/canvas-brush-samples';
import { BrushQueue } from './brush-queue';
import { worldWarpHover } from '../../../packages/edit/src/world-warp-brush';
import { adjustGeometryBrush, type BrushAdjustAxis } from '../../../packages/edit/src/brush-adjust';
import { InfoTip } from './InfoTip';
import { canvasBrushSelection } from '../../../packages/edit/src/canvas-brush-selection';
import './canvas-brush.css';
import { CanvasBrushOptions, defaultCanvasBrush, stepBrush } from './CanvasBrushOptions';
import { worldBrushHoverWeights } from '../../../packages/edit/src/world-pull-brush';
import { sampleMotion } from '../../../packages/eval/src/motion';
import { useShortcuts } from './ShortcutSettings';
import { shortcutBinding, pointerBinding, resolveShortcut, } from '../../../packages/edit/src/shortcut-registry';
import { insidePolygon, mergeLassoSelection } from '../../../packages/edit/src/lasso-selection';
import { CanvasNativeTransform } from './CanvasNativeTransform';
import { CanvasPreciseTransform } from './CanvasPreciseTransform';
import { CanvasToolSelector } from './CanvasToolSelector';
import { canvasShortcutTools, canvasVariants, selectCanvasTool } from './canvas-tools';
import { SkeletonEditTools } from './SkeletonEditTools';
import { BoneRestHandles } from './BoneRestHandles';
import { SkeletonCanvas } from './SkeletonCanvas';
import { pickMeshElement } from '../../../packages/edit/src/topology-ui';
import { WorkspaceHistory } from './WorkspaceHistory';
import { TopologyPanel } from './TopologyPanel';
import { NativeHandles } from './NativeHandles';
import type { WarpEditLevels } from '../../../packages/edit/src/warp-controls';
import { DeformerGuides } from './DeformerGuides';
import { CanvasPickMenu, type PickMenuState } from './CanvasPickMenu';
import { pickCandidatesAt } from '../../../packages/edit/src/canvas-pick';
import { useCanvasFraming, type FrameTarget } from './useCanvasFraming';
import { zoomAbout } from '../../../packages/edit/src/frame-view';
import { DeformerPlacement } from './DeformerPlacement';
import { layerAppearance } from '../../../packages/model/src/authoring';
import { evaluateAppearance } from '../../../packages/eval/src/appearance';
import { tr } from './i18n';
import { CanvasRenderLoop } from '../../../packages/render-webgl/src/canvas-render-wake';
import { CanvasPointer } from './canvas-pointer';
import { type useSession } from './useSession';
import { drawDocument } from '../../../packages/render-webgl/src/document';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, } from 'react';
import { DockPanelVisible } from './DockWorkspace';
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
export function MeshEditor({ finishing, setFinishing, workspace, interactionSession, formPreview, keyformTools, toolHost, historyHost, statusHost, }: {
    workspace: EditorWorkspace;
    finishing: boolean;
    setFinishing: (value: boolean) => void;
    formPreview?: EditorDocument | null;
    keyformTools: ReactNode;
    toolHost: HTMLElement;
    historyHost: HTMLElement;
    statusHost: HTMLElement | null;
    interactionSession: ReturnType<typeof useSession>;
}) {
    const [anchorLayer, setAnchorLayer] = useState<SVGGElement | null>(null);
    const [blendTarget, setBlendTarget] = useState('');
    const [warpLevels, setWarpLevels] = useState<WarpEditLevels>();
    const [previewMode, setPreviewMode] = useState(false);
    useEffect(() => {
        if (interactionSession.placement)
            setPreviewMode(false);
    }, [interactionSession.placement]);
    const [background, setBackground] = useState('dark');
    const [compactView, setCompactView] = useState(() => matchMedia('(max-width: 959px)').matches);
    useEffect(() => {
        const query = matchMedia('(max-width: 959px)');
        const update = () => setCompactView(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    const brushOutline = useRef<SVGGElement>(null);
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
    const [snapBrush, setSnapBrush] = useState(true);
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
        pose: Readonly<Record<string, number>>;
        samples: number[][];
        modifiers: boolean[];
        preserve: boolean[];
        queue: BrushQueue;
    } | null>(null);
    const stopBrush = () => {
        brushGesture.current?.queue.reset();
        brushGesture.current = null;
        setFinishing(false);
    };
    useEffect(() => () => {
        brushGesture.current?.queue.reset();
        setFinishing(false);
        brushGesture.current = null;
    }, []);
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
        pointer.current.cancel();
        lasso.current = null;
        setLassoPath([]);
        if (!brushGesture.current)
            setDraft(null);
    }, [snapshot.revision, interaction.locked, interaction.tool, poseKey, viewKey]);
    useEffect(() => {
        const cancelOnBlur = () => {
            cancelBrushAdjust();
            stopBrush();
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
        : interaction.parameters;
    const drawPoseKey = parameters === interaction.parameters ? poseKey : JSON.stringify(parameters);
    const worldMeshes = useMemo(() => evaluateDocument(doc, parameters).filter((m) => layerAppearance(doc, m.id).visible && evaluateAppearance(doc, m.id, parameters).visible), [doc, drawPoseKey]), meshes = useMemo(() => worldMeshes.map((m) => ({
        ...m,
        positions: Float32Array.from(m.positions, (v, i) => v * interaction.view.zoom + interaction.view.pan[i % 2]!),
    })), [worldMeshes, viewKey]), mesh = meshes.find((m) => m.id === interaction.vertex?.meshId);
    const topologyTool = interaction.tool === 'select' || interaction.tool.startsWith('topology-');
    const selectedDeformer = interaction.selection.length === 1
        ? doc.authoring?.nativeCascade?.deformers.find((n) => n.id === interaction.selection[0])
        : undefined;
    const rotationSelected = selectedDeformer?.type === 'rotation';
    const warpTool = selectedDeformer?.type === 'warp' && interaction.tool === 'native-edit';
    const transformTool = topologyTool ||
        interaction.tool === 'bone-edit' ||
        interaction.tool === 'native-edit' ||
        interaction.tool === 'lasso-select';
    const hasKeyforms = doc.meshes.some((m) => interaction.selection.includes(m.id)) ||
        doc.authoring?.nativeCascade?.deformers.some((n) => interaction.selection.includes(n.id));
    const changeSelection = (action: SelectionAction) => {
        if (!session || interaction.locked || draft || finishing)
            return;
        try {
            session.update(interaction.revision, toolSelection(doc, interaction, meshes.map((m) => m.id), action));
        }
        catch (error) {
            setStatus(String(error));
        }
    };
    const visible = useContext(DockPanelVisible);
    const latestDraw = useRef({ doc, parameters, view: interaction.view, background, visible });
    latestDraw.current = { doc, parameters, view: interaction.view, background, visible };
    const renderLoop = useRef<CanvasRenderLoop | null>(null);
    const [generation, setGeneration] = useState(0);
    useEffect(() => {
        const element = canvas.current!;
        const loop = new CanvasRenderLoop(() => {
            const active = renderer.current;
            if (!active)
                return;
            const latest = latestDraw.current;
            if (!latest.visible)
                return;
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
            stopBrush();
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
        if (visible)
            renderLoop.current?.request();
    }, [doc, drawPoseKey, viewKey, generation, background, visible]);
    useEffect(() => {
        if (brushGesture.current &&
            (brushGesture.current.revision !== snapshot.revision ||
                brushGesture.current.sessionRevision !== interaction.revision)) {
            stopBrush();
            setDraft(null);
        }
    }, [snapshot.revision, interaction.revision]);
    const brushPose = useMemo(() => interaction.tool.startsWith('brush-')
        ? canvasBrushPose(snapshot.document, interaction.selection, interaction.parameters, interaction.parameterLocks, snapBrush)
        : null, [snapshot, interaction, snapBrush]);
    const brushHint = () => {
        if (!brushPose)
            return '';
        switch (brushPose.kind) {
            case 'selection':
                return tr(rotationSelected ? 'Use handles for a rotation' : 'Select meshes or a warp to brush');
            case 'locked':
                return tr('Unlock brush parameter', { id: brushPose.parameterId });
            case 'off-key':
                return tr('Brush needs a key', { id: brushPose.parameterId });
            case 'no-common-key':
                return tr('Brush has no shared key', { id: brushPose.parameterId });
            case 'ready': {
                const keys = Object.entries(brushPose.changes).map(([id, value]) => id + ' → ' + Number(value.toFixed(6)));
                return keys.length ? tr('Brush will snap on press', { keys: keys.join('、') }) : '';
            }
        }
    };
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
            }, doc === history.present ? worldMeshes : undefined);
        }
        catch {
            return {};
        }
    }, [brushCursor, brushSettings, interaction, snapshot, worldMeshes]);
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
    const brushTransform = ([x, y]: readonly number[]) => {
        const { zoom, pan } = interaction.view;
        return `translate(${(x! * zoom + pan[0] + 1) * 256} ${(1 - y! * zoom - pan[1]) * 256}) rotate(${-brushSettings.angleDegrees})`;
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
        if (!gesture || gesture.queue.released)
            return;
        try {
            if (snapshot.revision !== gesture.revision ||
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
                gesture.queue.reset();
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
                const pose = gesture.pose;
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
                gesture.queue.submit({
                    warp: true,
                    request: {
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
                            ? [gesture.samples[0]!, next]
                            : gesture.samples,
                    },
                });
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
            if (gesture.samples.length < 2 || (final && next[0] === last[0] && next[1] === last[1]))
                return;
            const brushAction = action === 'PULL' && event.shiftKey ? 'SMOOTH' : action;
            gesture.queue.submit({
                warp: false,
                request: {
                    ...selection,
                    parameters: gesture.pose,
                    tip: { ...tip, radius },
                    strength,
                    connected,
                    brushAction,
                    ...(action === 'INFLATE' ? { shrink } : {}),
                    samples: [brushAction === 'PULL' ? gesture.samples[0]! : last, next],
                },
            });
        }
        catch (error) {
            stopBrush();
            setDraft(null);
            setStatus(String(error));
        }
    };
    const cancel = () => {
        cancelBrushAdjust();
        stopBrush();
        drag.current?.transaction.cancel();
        drag.current = null;
        pointer.current.cancel();
        lasso.current = null;
        setLassoPath([]);
        setDraft(null);
    };
    const [keyformHost, setKeyformHost] = useState<HTMLDivElement | null>(null);
    const [settingsHost] = useState(() => document.createElement('div'));
    const autoKey = session?.inspectAutoKey();
    const canvasCancelScope = useCanvasCancelScope();
    const frameView = useCanvasFraming(workspace, canvas, doc, worldMeshes, interactionSession, shortcuts, () => !!draft || finishing || canvasCancelScope.pointer.active || activePointerId() !== undefined, setStatus);
    const [sliderMax, setSliderMax] = useState(4);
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
    const hold = useRef<string | null>(null);
    const viewport = useRef<HTMLDivElement>(null);
    const overlay = useRef<HTMLDivElement>(null);
    const [pickMenu, setPickMenu] = useState<PickMenuState | null>(null);
    const canPick = !previewMode &&
        (interaction.tool === 'select' || interaction.tool === 'native-edit') &&
        !interaction.locked &&
        !draft &&
        !finishing &&
        visible;
    const altPick = !resolveShortcut(shortcuts, 'CANVAS', 'Alt+Mouse1') &&
        !resolveShortcut(shortcuts, 'CANVAS', 'Alt+DragMouse1');
    useLayoutEffect(() => {
        setPickMenu(null);
    }, [
        canPick,
        snapshot.revision,
        interaction.tool,
        JSON.stringify(interaction.selection),
        drawPoseKey,
        viewKey,
    ]);
    const dismissPickMenu = (restoreFocus: boolean) => {
        setPickMenu(null);
        if (restoreFocus)
            canvas.current?.focus({ preventScroll: true });
    };
    const openPickMenuAt = (x: number, y: number, target: EventTarget) => {
        const canvasElement = canvas.current;
        if (!canvasElement ||
            !canPick ||
            canvasCancelScope.pointer.active ||
            activePointerId() !== undefined)
            return;
        const guideId = target instanceof Element
            ? target.closest('[data-guide-id]')?.getAttribute('data-guide-id')
            : undefined;
        const point = screenToCanvas(modelViewport(canvasElement), x, y);
        const candidates = pickCandidatesAt(meshes, doc.authoring?.nativeCascade, point, guideId ?? undefined);
        setPickMenu(candidates.length ? { x, y, candidates } : null);
    };
    useEffect(() => {
        const element = viewport.current!;
        const keyDown = (event: KeyboardEvent) => {
            if (event.defaultPrevented ||
                event.isComposing ||
                event.repeat ||
                !(element.matches(':hover') || element.contains(document.activeElement)) ||
                document.activeElement?.matches('input:not([type=range]), textarea, select, [contenteditable=true]'))
                return;
            const binding = shortcutBinding(event);
            if (binding && resolveShortcut(shortcuts, 'CANVAS', binding) === 'canvas.panHold') {
                event.preventDefault();
                hold.current = event.code;
            }
        };
        const clear = () => {
            hold.current = null;
        };
        const keyUp = (event: KeyboardEvent) => {
            if (event.code === hold.current)
                clear();
        };
        window.addEventListener('keydown', keyDown);
        window.addEventListener('keyup', keyUp);
        window.addEventListener('blur', clear);
        return () => {
            window.removeEventListener('keydown', keyDown);
            window.removeEventListener('keyup', keyUp);
            window.removeEventListener('blur', clear);
            clear();
        };
    }, [shortcuts]);
    useEffect(() => {
        const element = viewport.current!;
        const wheel = (e: WheelEvent) => {
            if (!session || !canvas.current || (!e.deltaY && !e.deltaX))
                return;
            const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
            const direction = horizontal
                ? e.deltaX < 0
                    ? 'WheelLeft'
                    : 'WheelRight'
                : e.deltaY < 0
                    ? 'WheelUp'
                    : 'WheelDown';
            const action = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, direction));
            if (action !== 'canvas.zoomIn' && action !== 'canvas.zoomOut')
                return;
            e.preventDefault();
            if (activePointerId() !== undefined || canvasCancelScope.pointer.active)
                return;
            canvas.current.focus({ preventScroll: true });
            const { view, revision } = session.inspect();
            const delta = Math.abs(horizontal ? e.deltaX : e.deltaY);
            const steps = e.deltaMode === 0 ? Math.min(2, delta / 100) : 1;
            const point = screenToCanvas(modelViewport(canvas.current), e.clientX, e.clientY);
            const next = zoomAbout(view, view.zoom * 1.2 ** (action === 'canvas.zoomIn' ? steps : -steps), point);
            if (next.zoom !== view.zoom)
                session.update(revision, { view: next });
        };
        element.addEventListener('wheel', wheel, { passive: false });
        return () => element.removeEventListener('wheel', wheel);
    }, [session, shortcuts, canvasCancelScope]);
    const shortcutText = (action: string) => shortcuts['canvas.' + action]
        ?.map((binding) => binding
        .replace('DragMouse1', '左键拖动')
        .replace('DragMouse2', '中键拖动')
        .replace('DragMouse3', '右键拖动')
        .replace('WheelUp', '滚轮向上')
        .replace('WheelDown', '滚轮向下')
        .replace('WheelLeft', '滚轮向左')
        .replace('WheelRight', '滚轮向右')
        .replace('Space', '空格'))
        .join(' / ') || tr('No canvas binding');
    const navigationHelp = tr('Canvas navigation help', {
        pan: [
            shortcuts['canvas.panDrag']?.length && shortcutText('panDrag'),
            shortcuts['canvas.panHold']?.length && tr('Hold to pan', { hold: shortcutText('panHold') }),
        ]
            .filter(Boolean)
            .join(' / ') || tr('No canvas binding'),
        zoomIn: shortcutText('zoomIn'),
        zoomOut: shortcutText('zoomOut'),
        reset: shortcutText('resetView'),
        frame: shortcutText('frameView'),
    });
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
        <input aria-label={tr('View zoom')} type="range" min="0.05" max={Math.max(sliderMax, Math.ceil(interaction.view.zoom))} step="0.01" aria-valuetext={tr('View with zoom', { zoom: Math.round(interaction.view.zoom * 100) })} onPointerDown={(e) => setSliderMax(Number(e.currentTarget.max))} onLostPointerCapture={() => setSliderMax(4)} onKeyDown={(event) => {
            const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
            if (!direction || !session)
                return;
            event.preventDefault();
            const { view, revision } = session.inspect();
            session.update(revision, {
                view: zoomAbout(view, view.zoom + direction * 0.25),
            });
        }} value={interaction.view.zoom} onChange={(e) => session?.update(session.inspect().revision, {
            view: zoomAbout(interaction.view, Number(e.target.value)),
        })}/>
      </label>
      <select aria-label={tr('Canvas framing')} className="canvas-framing" value="" onChange={(e) => frameView(e.target.value as FrameTarget)} disabled={!session || !!draft || finishing}>
        <option disabled value="">
          {Math.round(interaction.view.zoom * 100)}%
        </option>
        <option value="selection" disabled={!interaction.selection.length}>
          {tr('Frame canvas selection')}
        </option>
        <option value="model">{tr('Fit entire model')}</option>
        <option value="reset">{tr('Reset canvas view')}</option>
      </select>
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
                : interaction.tool === 'create-warp'
                    ? 'Canvas guide create-warp'
                    : interaction.tool === 'create-rotation'
                        ? 'Canvas guide create-rotation'
                        : interaction.tool === 'native-edit'
                            ? 'Drag a visible deformer handle at an editable key.'
                            : interaction.tool === 'lasso-select'
                                ? 'Draw a loop around the objects to select.'
                                : interaction.tool === 'select'
                                    ? 'Click to select a mesh or drag a vertex.'
                                    : 'Use the skeleton handles and tool controls for the active bone operation.') +
            ' ' +
            navigationHelp +
            (canPick && rotationSelected ? ' ' + tr('Rotation handle gestures') : '') +
            (canPick && warpTool ? ' ' + tr('Warp handle gestures') : '') +
            (canPick
                ? ' ' + tr(altPick ? 'Overlap pick help' : 'Keyboard overlap pick help')
                : '')}/>
        </span>
        {compactView ? (<details className="mesh-canvas-view-picker">
            <summary>
              {tr('View with zoom', { zoom: Math.round(interaction.view.zoom * 100) })}
            </summary>
            {viewControls}
          </details>) : (viewControls)}
        <div className="canvas-keyform-controls" ref={setKeyformHost}/>
      </header>
      <div className="mesh-work-area">
        {pickMenu && canPick && overlay.current && (<CanvasPickMenu menu={pickMenu} overlay={overlay.current} doc={doc} meshes={meshes} state={interaction} onDismiss={dismissPickMenu} onSelect={(id) => {
                if (session)
                    session.update(session.inspect().revision, {
                        selection: [id],
                        vertex: null,
                        topology: null,
                    });
                dismissPickMenu(true);
            }}/>)}
        <div className="mesh-edit-viewport" data-background={background} ref={viewport} onPointerDownCapture={(e) => {
            gatePointer(e, true);
            const target = canvas.current;
            if (e.isPropagationStopped() || !target || !session || activePointerId() !== undefined)
                return;
            if (canPick &&
                altPick &&
                !hold.current &&
                e.button === 0 &&
                pointerBinding(e, 'Mouse1') === 'Alt+Mouse1' &&
                !(e.target instanceof Element && e.target.closest('[data-alt-drag]'))) {
                e.preventDefault();
                e.stopPropagation();
                openPickMenuAt(e.clientX, e.clientY, e.target);
                return;
            }
            const drag = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, 'DragMouse' + (e.button + 1)));
            const click = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, 'Mouse' + (e.button + 1)));
            if ((click === 'canvas.resetView' || click === 'canvas.frameView') && !hold.current) {
                frameView(click === 'canvas.frameView' ? 'selection' : 'reset');
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            if (!(hold.current && e.button === 0) && (drag !== 'canvas.panDrag' || click))
                return;
            target.focus({ preventScroll: true });
            panGesture.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                pan: interaction.view.pan,
            };
            canvasCancelScope.pointer.take(target, e.pointerId);
            e.preventDefault();
            e.stopPropagation();
        }} onContextMenuCapture={(e) => {
            if (resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, 'DragMouse3')) ===
                'canvas.panDrag' ||
                ['canvas.resetView', 'canvas.frameView'].includes(resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, 'Mouse3')) ?? ''))
                e.preventDefault();
        }} onPointerMoveCapture={gatePointer} onPointerUpCapture={gatePointer} onPointerCancelCapture={gatePointer} onLostPointerCaptureCapture={gatePointer} onKeyDownCapture={(event) => {
            if (warpTool &&
                canPick &&
                !formPreview &&
                !canvasCancelScope.pointer.active &&
                (event.key === '1' || event.key === '2') &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey &&
                !event.shiftKey &&
                !event.defaultPrevented &&
                !event.nativeEvent.isComposing &&
                !event.repeat &&
                event.target instanceof Element &&
                event.currentTarget.contains(event.target) &&
                !resolveShortcut(shortcuts, 'CANVAS', event.key)) {
                event.preventDefault();
                event.stopPropagation();
                setWarpLevels(event.key === '1' ? 'points' : 'bezier');
                canvas.current?.focus({ preventScroll: true });
                return;
            }
            if (canPick &&
                event.shiftKey &&
                event.key === 'F10' &&
                event.target instanceof Element) {
                event.preventDefault();
                event.stopPropagation();
                const rect = event.target.getBoundingClientRect();
                openPickMenuAt(rect.left + rect.width / 2, rect.top + rect.height / 2, event.target);
                return;
            }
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
          <canvas ref={canvas} aria-busy={finishing} data-revision={snapshot.revision} width={512} height={512} aria-label={tr(previewMode ? 'Canvas preview' : 'Editable mesh canvas')} style={{ touchAction: 'none' }} tabIndex={0} onPointerDown={(e) => {
            if (previewMode || activePointerId() !== undefined)
                return;
            const gesture = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, 'DragMouse' + (e.button + 1)));
            if (interaction.tool.startsWith('brush-') &&
                (gesture === 'canvas.brushAdjustDrag' || gesture === 'canvas.brushAngleDrag') &&
                !brushGesture.current) {
                e.currentTarget.focus();
                e.preventDefault();
                brushAdjust.current = {
                    id: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                    axis: gesture === 'canvas.brushAngleDrag' && brushSettings.shape !== 'CIRCLE'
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
                if (!session || !brushPose || brushPose.kind !== 'ready') {
                    setStatus(brushHint());
                    return;
                }
                if (session.inspect().revision !== interaction.revision) {
                    setStatus(tr('Document changed; preview again before confirming.'));
                    return;
                }
                const active = Object.keys(brushPose.changes).length
                    ? session.updatePreviewParameters({ ...interaction.parameters, ...brushPose.changes }, interaction.time)
                    : interaction;
                const pose = {
                    ...Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, p.defaultValue])),
                    ...active.parameters,
                };
                setBrushCursor(brushPoint(e));
                const queue: BrushQueue = new BrushQueue(snapshot.document, setDraft, (result) => {
                    const stroke = brushGesture.current;
                    if (stroke?.queue !== queue)
                        return;
                    stopBrush();
                    setDraft(null);
                    try {
                        if (result && 'error' in result) {
                            setStatus(result.error);
                            return;
                        }
                        if (result &&
                            'document' in result &&
                            session?.inspect().revision === stroke.sessionRevision)
                            workspace.commitPrepared(stroke.revision, result.document, result.label);
                    }
                    catch (error) {
                        setStatus(String(error));
                    }
                });
                brushGesture.current = {
                    id: e.pointerId,
                    revision: snapshot.revision,
                    sessionRevision: active.revision,
                    pose,
                    samples: [brushPoint(e)],
                    modifiers: [e.shiftKey],
                    preserve: [e.ctrlKey],
                    queue,
                };
                canvasCancelScope.pointer.take(e.currentTarget, e.pointerId);
                e.preventDefault();
                return;
            }
            const bound = resolveShortcut(shortcuts, 'CANVAS', pointerBinding(e, `Mouse${e.button + 1}`));
            const nextTool = canvasShortcutTools[bound ?? ''];
            if (nextTool && session) {
                e.preventDefault();
                selectCanvasTool(interactionSession, nextTool);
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
            if (interaction.tool === 'native-edit' &&
                e.button === 0 &&
                session &&
                !interaction.locked &&
                !draft &&
                !finishing) {
                const point = screenToCanvas(modelViewport(e.currentTarget), e.clientX, e.clientY);
                const hit = [...meshes]
                    .reverse()
                    .find((m) => hitTriangles(m.positions, m.indices, point));
                session.update(session.inspect().revision, {
                    selection: hit ? [hit.id] : [],
                    vertex: null,
                    topology: null,
                });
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
            const pan = panGesture.current;
            if (pan?.id === e.pointerId && session) {
                const rect = modelViewport(e.currentTarget);
                session.update(session.inspect().revision, {
                    view: {
                        ...interaction.view,
                        pan: [
                            pan.pan[0] + ((e.clientX - pan.x) * 2) / rect.width,
                            pan.pan[1] - ((e.clientY - pan.y) * 2) / rect.height,
                        ],
                    },
                });
                return;
            }
            if (previewMode)
                return;
            const owner = activePointerId();
            if (owner !== undefined && owner !== e.pointerId)
                return;
            if (brushAdjust.current) {
                updateBrushAdjustment(e);
                return;
            }
            if (brushGesture.current?.id === e.pointerId) {
                brushOutline.current?.setAttribute('transform', brushTransform(brushPoint(e)));
                brushMove(e);
                return;
            }
            if (interaction.tool.startsWith('brush-'))
                setBrushCursor(brushPoint(e));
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
                setBrushCursor(brushPoint(e));
                brushMove(e, true);
                if (brushGesture.current) {
                    setFinishing(true);
                    brushGesture.current.queue.release();
                }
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
            if (brushGesture.current?.queue.released)
                return;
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
            const tool = canvasShortcutTools[action ?? ''];
            if (action === 'canvas.resetView' && session) {
                e.preventDefault();
                frameView('reset');
                return;
            }
            if (previewMode)
                return;
            const canAdjust = !interaction.locked &&
                !draft &&
                !formPreview &&
                !finishing &&
                activePointerId() === undefined &&
                !canvasCancelScope.pointer.active;
            if (canAdjust && action && interaction.tool.startsWith('brush-')) {
                const next = stepBrush(brushSettings, action, (modelViewport(e.currentTarget).width / 2) * interaction.view.zoom);
                if (next) {
                    e.preventDefault();
                    setBrushSettings(next);
                    return;
                }
            }
            if (canAdjust &&
                !action &&
                /^[1-5]$/.test(e.key) &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !e.shiftKey &&
                !e.repeat) {
                const variant = canvasVariants(interaction.tool)[Number(e.key) - 1];
                if (variant) {
                    e.preventDefault();
                    if (interaction.tool.startsWith('brush-'))
                        setBrushSettings({ ...brushSettings, shape: variant });
                    else if (variant !== interaction.tool)
                        selectCanvasTool(interactionSession, variant);
                    return;
                }
            }
            if ((action === 'canvas.selectAll' || action === 'canvas.clearSelection') &&
                session) {
                e.preventDefault();
                changeSelection(action === 'canvas.selectAll' ? 'all' : 'none');
                return;
            }
            if (tool && session) {
                e.preventDefault();
                selectCanvasTool(interactionSession, tool);
                return;
            }
        }}/>
          {!previewMode && (<div className="mesh-model-overlay" ref={overlay}>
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
                    const radius = brushSettings.radius * interaction.view.zoom * 256;
                    return (<g data-testid="brush-cursor" ref={brushOutline} transform={brushTransform(brushCursor)} fill="none" stroke="#ffffff" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 1px #000)' }}>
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
                .filter((m) => interaction.tool !== 'create-rotation' &&
                interaction.selection.includes(m.id))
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
                <SkeletonCanvas settingsHost={settingsHost} previewParameters={parameters} workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                <SkeletonEditTools settingsHost={settingsHost} previewParameters={parameters} workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                
                <BoneRestHandles workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                {interaction.tool === 'native-edit' && (<DeformerGuides doc={doc} pose={parameters} interaction={interactionSession} settingsHost={settingsHost} busy={!!draft || finishing} focusCanvas={() => canvas.current?.focus({ preventScroll: true })}/>)}
                <NativeHandles onAltClick={altPick ? openPickMenuAt : undefined} blendTarget={blendTarget} setBlendTarget={setBlendTarget} settingsHost={settingsHost} levels={warpLevels} setLevels={setWarpLevels} controlsHost={keyformHost} workspace={workspace} doc={doc} interaction={interactionSession} onDraft={setDraft}/>
                {(interaction.tool === 'create-warp' || interaction.tool === 'create-rotation') && (<DeformerPlacement key={interaction.tool} workspace={workspace} revision={snapshot.revision} doc={snapshot.document} interaction={interactionSession} controlsHost={keyformHost} settingsHost={settingsHost} meshes={worldMeshes} visible={visible} busy={!!draft || !!formPreview || finishing || !!autoKey}/>)}
              </CanvasCancelProvider>
            </div>)}
        </div>
      </div>
      {createPortal(<aside className="mesh-work-tools" aria-label={tr('Mesh workspace tools')}>
          <CurrentTool interaction={interactionSession} doc={snapshot.document} preview={previewMode} onSelect={changeSelection} busy={!!draft || finishing}/>
          {!previewMode && interaction.tool.startsWith('brush-') && (<CanvasBrushOptions snap={snapBrush} onSnap={setSnapBrush} poseHint={brushHint()} keys={tr('Brush adjustment keys', {
                    radius: shortcutText('tipRadiusDown') + ' / ' + shortcutText('tipRadiusUp'),
                    hardness: shortcutText('tipHardnessDown') + ' / ' + shortcutText('tipHardnessUp'),
                    angle: shortcutText('tipAngleDown') + ' / ' + shortcutText('tipAngleUp'),
                })} inflate={interaction.tool === 'brush-inflate'} value={brushSettings} onChange={(value) => {
                    cancel();
                    setBrushSettings(value);
                }}/>)}
          <div ref={(node) => node?.append(settingsHost)}/>
          {!previewMode && topologyTool && (<div id="editor-topology">
              <TopologyPanel workspace={workspace} document={snapshot.document} interaction={interactionSession} onPreview={setDraft}/>
            </div>)}
          {!previewMode && (<details hidden={!transformTool}>
              <summary>{tr('Precise canvas transform')}</summary>
              <CanvasBoneTransform key={JSON.stringify(interaction.selection)} doc={history.present} workspace={workspace} interaction={interactionSession} revision={snapshot.revision} disabled={draft !== null || !!formPreview || !!autoKey}/>
              {!previewMode && (<CanvasCancelProvider value={canvasCancelScope}>
                  <CanvasPreciseTransform anchorOverlay={anchorLayer && { element: anchorLayer, view: interaction.view }} meshes={worldMeshes} workspace={workspace} session={session} state={interaction} revision={snapshot.revision} disabled={draft !== null || !!formPreview || !!autoKey}/>
                </CanvasCancelProvider>)}
              {!previewMode && (<CanvasNativeTransform blendTarget={blendTarget} doc={history.present} workspace={workspace} interaction={interactionSession} revision={snapshot.revision} disabled={draft !== null || !!formPreview || !!autoKey}/>)}
            </details>)}
          {!previewMode && transformTool && hasKeyforms && (<KeyformSection>{keyformTools}</KeyformSection>)}
        </aside>, toolHost)}
      {statusHost &&
            createPortal(<>
            
            {(previewMode || autoKey || draft || finishing) && (<output aria-label={tr('Canvas mode')} role="status">
                {finishing
                        ? tr('Finishing brush stroke')
                        : previewMode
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
