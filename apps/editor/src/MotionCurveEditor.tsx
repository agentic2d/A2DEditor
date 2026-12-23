import { InfoTip } from './InfoTip';
import { useLayoutEffect, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointer, } from 'react';
import { useTimelineWidth, interpolationLabels } from './timeline-display';
import { useShortcuts } from './ShortcutSettings';
import { pointerBinding, resolveShortcut, resolveTimelineShortcut, } from '../../../packages/edit/src/shortcut-registry';
import { defaultValueViewport, valueY, valueNormalized, zoomValues, fitValues, panValues, } from '../../../packages/edit/src/value-viewport';
import { timelineX, timelineTime, panTimeline, zoomTimeline, fitTimeline, type TimelineViewport, } from '../../../packages/edit/src/timeline-viewport';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { MotionClip, MotionKey } from '../../../packages/model/src/motion';
import { curveKeyDrag, motionKeyTimes, editMotionKeys, type MotionKeyRef, } from '../../../packages/edit/src/motion-key-edits';
import { parameterKeyMarks } from './ParameterControls';
import { sampleCurve } from '../../../packages/eval/src/motion';
import { curvePath, ticks } from './curve-display';
const top = 24, left = 48;
const colors = ['#75bdff', '#86dba7', '#e897ec', '#ffaf82', '#76e0dc', '#e6d56a'];
const same = (a: MotionKeyRef, b: MotionKeyRef) => a.parameterId === b.parameterId && Math.abs(a.time - b.time) < 1e-4;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
type Point = {
    x: number;
    y: number;
};
type Preview = {
    clip: MotionClip;
    selection: MotionKeyRef[];
};
type Target = {
    kind: 'key';
    key: MotionKeyRef;
    move: ReturnType<typeof curveKeyDrag>;
} | {
    kind: 'handle';
    parameterId: string;
    key: MotionKey;
    span: number;
    out: boolean;
} | {
    kind: 'box';
    add: boolean;
} | {
    kind: 'ruler';
};
type Gesture = {
    id: number;
    start: Point;
    target: Target;
    dragged: boolean;
    result?: Preview;
    end: Point;
};
type Props = {
    viewControls: React.ReactNode;
    onCommit: (clip: MotionClip) => void;
    document: EditorDocument;
    revision: number;
    motion: MotionClip;
    parameterId: string;
    viewport: TimelineViewport;
    onViewportChange: (v: TimelineViewport) => void;
    onAuthoringStart: () => void;
    selection: MotionKeyRef[];
    onSelection: (refs: MotionKeyRef[]) => void;
    playhead: number;
    onSeek: (time: number) => void;
    fps?: number;
};
export function MotionCurveEditor({ viewControls, onCommit, document: doc, revision, motion, parameterId, viewport, onViewportChange, onAuthoringStart, selection, onSelection, playhead, onSeek, fps, }: Props) {
    const { width, measure } = useTimelineWidth();
    const { map: shortcuts } = useShortcuts();
    const [values, setValues] = useState(defaultValueViewport);
    const [overlay, setOverlay] = useState(false);
    const [preview, setPreview] = useState<Preview | null>(null);
    const [box, setBox] = useState<{
        start: Point;
        end: Point;
    } | null>(null);
    const [error, setError] = useState('');
    const active = useRef<Gesture | null>(null);
    const [svg, setSvg] = useState<SVGSVGElement | null>(null);
    const ref = useMemo(() => (el: SVGSVGElement | null) => {
        measure(el);
        setSvg(el);
    }, [measure]);
    const [height, setHeight] = useState(145);
    useLayoutEffect(() => {
        const panel = svg?.closest('.animation-editor')?.parentElement;
        if (!panel || !svg)
            return;
        const resize = () => {
            if (panel.clientHeight)
                setHeight(clamp(panel.clientHeight - 100, 120, 440));
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(panel);
        svg.parentElement?.scrollIntoView({ block: 'start' });
        return () => observer.disconnect();
    }, [svg]);
    const marks = useMemo(() => parameterKeyMarks(doc), [doc]);
    const parameters = useMemo(() => new Map(doc.parameters.map((p) => [p.id, p])), [doc]);
    const focus = overlay || !parameters.has(parameterId) ? '' : parameterId;
    const plotWidth = Math.max(1, width - left);
    const x = (t: number) => left + (timelineX(viewport, t) * plotWidth) / 600;
    const seconds = (px: number) => timelineTime(viewport, ((px - left) * 600) / plotWidth);
    const snap = (t: number) => clamp(fps ? Math.round(t * fps) / fps : t, 0, motion.duration);
    const y = (n: number) => valueY(values, n, top, height);
    const normalized = (py: number) => valueNormalized(values, py, top, height);
    const clip = preview?.clip ?? motion;
    const refs = preview?.selection ?? selection;
    const selected = motionKeyTimes(refs);
    const curves = clip.curves.flatMap((c, i) => {
        const id = c.parameterId;
        if (focus && focus !== id)
            return [];
        const p = parameters.get(id)!;
        const norm = (v: number) => (v - p.min) / Math.max(1e-6, p.max - p.min);
        const py = (v: number) => y(norm(v));
        return [
            {
                ...c,
                id,
                p,
                norm,
                py,
                color: colors[i % colors.length]!,
                points: c.keys.map((k) => ({
                    parameterId: id,
                    time: k.time,
                    x: x(k.time),
                    y: py(k.value),
                    key: k,
                    chosen: selected.get(id)?.has(k.time) ?? false,
                })),
            },
        ];
    });
    const axis = parameters.get(focus || (curves.length === 1 ? curves[0]!.id : ''));
    const fit = () => {
        const chosen = clip.curves.flatMap((c) => {
            const times = selected.get(c.parameterId);
            if (!times)
                return [];
            const p = parameters.get(c.parameterId)!;
            return c.keys
                .filter((k) => times.has(k.time))
                .map((k) => (k.value - p.min) / Math.max(1e-6, p.max - p.min));
        });
        setValues(fitValues(chosen.length
            ? chosen
            : curves.flatMap((c) => [
                ...c.keys.map((k) => c.norm(k.value)),
                ...Array.from({ length: 41 }, (_, i) => c.norm(sampleCurve(c.keys, (clip.duration * i) / 40))),
            ])));
    };
    const cancel = () => {
        active.current = null;
        setPreview(null);
        setBox(null);
    };
    useEffect(() => {
        cancel();
        setError('');
        window.addEventListener('blur', cancel);
        return () => window.removeEventListener('blur', cancel);
    }, [revision, focus, viewport, values, width, height, fps]);
    useEffect(() => setOverlay(false), [parameterId]);
    useEffect(() => {
        if (!svg)
            return;
        const wheel = (event: WheelEvent) => {
            const action = resolveShortcut(shortcuts, 'TIMELINE', pointerBinding(event, event.deltaX !== 0
                ? event.deltaX < 0
                    ? 'WheelLeft'
                    : 'WheelRight'
                : event.deltaY < 0
                    ? 'WheelUp'
                    : 'WheelDown'));
            if (!action)
                return;
            event.preventDefault();
            if (active.current)
                return;
            const rect = svg.getBoundingClientRect();
            const delta = event.deltaX || event.deltaY;
            const steps = event.deltaMode === 0 ? clamp(delta / 100, -1, 1) : Math.sign(delta);
            const factor = delta < 0 ? 1.15 : 1 / 1.15;
            if (action === 'timeline.valueZoom')
                setValues((v) => zoomValues(v, factor, valueNormalized(v, event.clientY - rect.top, top, height)));
            else if (action === 'timeline.zoom')
                onViewportChange(zoomTimeline(viewport, factor, ((event.clientX - rect.left - left) * 600) / plotWidth));
            else if (action === 'timeline.pan')
                onViewportChange(panTimeline(viewport, steps * 40));
            else if (action === 'timeline.valuePan')
                setValues((v) => panValues(v, -steps * 24, height));
        };
        svg.addEventListener('wheel', wheel, { passive: false });
        return () => svg.removeEventListener('wheel', wheel);
    }, [svg, shortcuts, viewport, onViewportChange, plotWidth, height]);
    const point = (event: {
        clientX: number;
        clientY: number;
    }) => {
        const rect = svg!.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const publish = (result: Preview) => {
        if (result.clip !== motion)
            onCommit(result.clip);
        onSelection(result.selection);
    };
    const begin = (e: ReactPointer, hit?: MotionKeyRef | Extract<Target, {
        kind: 'handle';
    }>) => {
        e.stopPropagation();
        if (e.button !== 0 || active.current || !svg)
            return;
        e.preventDefault();
        svg.focus({ preventScroll: true });
        onAuthoringStart();
        setError('');
        const start = point(e), toggle = e.ctrlKey || e.metaKey;
        let target: Target;
        if (hit && 'kind' in hit)
            target = hit;
        else if (hit) {
            const already = selection.some((r) => same(r, hit));
            if (toggle) {
                onSelection(already ? selection.filter((r) => !same(r, hit)) : [...selection, hit]);
                return;
            }
            const picked = already ? selection : e.shiftKey ? [...selection, hit] : [hit];
            onSelection(picked);
            try {
                target = { kind: 'key', key: hit, move: curveKeyDrag(motion, picked, doc.parameters) };
            }
            catch (cause) {
                setError(String(cause));
                return;
            }
        }
        else if (start.y < top) {
            target = { kind: 'ruler' };
            onSeek(snap(seconds(start.x)));
        }
        else
            target = { kind: 'box', add: toggle || e.shiftKey };
        active.current = { id: e.pointerId, start, end: start, target, dragged: false };
        svg.setPointerCapture(e.pointerId);
    };
    const move = (e: ReactPointer) => {
        const a = active.current;
        if (!a || a.id !== e.pointerId)
            return;
        const end = point(e), { target, start } = a;
        if (target.kind === 'ruler') {
            onSeek(snap(seconds(end.x)));
            return;
        }
        const dx = end.x - start.x, dy = end.y - start.y;
        if (!a.dragged && Math.hypot(dx, dy) < 3)
            return;
        a.dragged = true;
        a.end = end;
        if (target.kind === 'box') {
            setBox({ start, end });
            return;
        }
        if (target.kind === 'key') {
            const dt = snap(target.key.time + (dx * 600) / plotWidth / viewport.pxPerSecond) - target.key.time;
            a.result = target.move(dt, (-dy * (values.high - values.low)) / height);
        }
        else {
            const { parameterId: id, key, span, out } = target, p = parameters.get(id)!;
            const hx = clamp(((seconds(end.x) - key.time) * (out ? 1 : -1)) / span, 0, 1);
            const hy = p.min + normalized(end.y) * (p.max - p.min) - key.value;
            const prop = out ? 'outHandle' : 'inHandle';
            const changed = Math.abs(key[prop][0] - hx) > 1e-8 || Math.abs(key[prop][1] - hy) > 1e-8;
            a.result = {
                selection,
                clip: changed
                    ? editMotionKeys(motion, {
                        action: 'set',
                        parameterId: id,
                        key: { ...key, [prop]: [hx, hy] },
                    })
                    : motion,
            };
        }
        setPreview(a.result);
    };
    const finish = (e: ReactPointer) => {
        const a = active.current;
        if (!a || a.id !== e.pointerId)
            return;
        try {
            const { target, start, end } = a;
            if (a.result)
                publish(a.result);
            else if (target.kind === 'key' && !e.shiftKey)
                onSelection([target.key]);
            else if (target.kind === 'box') {
                const picked = target.add ? [...selection] : [];
                if (a.dragged)
                    for (const c of curves)
                        for (const p of c.points) {
                            if ((p.x - start.x) * (p.x - end.x) <= 0 &&
                                (p.y - start.y) * (p.y - end.y) <= 0 &&
                                (!target.add || !selected.get(c.id)?.has(p.time)))
                                picked.push({ parameterId: c.id, time: p.time });
                        }
                onSelection(picked);
            }
        }
        catch (err) {
            setError(String(err));
        }
        finally {
            cancel();
        }
    };
    const binding = (action: string) => shortcuts['timeline.' + action]?.join(' / ') || '未绑定';
    const timeTicks = ticks(seconds(left), seconds(width), plotWidth / 80).filter((t) => t >= 0 && t <= motion.duration);
    const min = axis?.min ?? 0, span = axis ? axis.max - axis.min : 1;
    const valueTicks = ticks(min + values.low * span, min + values.high * span, 5);
    const guide = preview?.selection[0];
    const current = guide &&
        curves.find((c) => c.id === guide.parameterId)?.keys.find((k) => k.time === guide.time);
    return (<div role="group" aria-label="动画曲线编辑" className="motion-curves">
      <div className="curve-options">
        {viewControls}
        <InfoTip text={`单击选中，Shift 追加，Ctrl 切换，拖空白处框选。双击写入关键帧，拖动修改时间和数值，Esc 取消。适配视图 ${binding('fit')}。平移数值 ${binding('valuePan')}，缩放时间 ${binding('zoom')}，缩放数值 ${binding('valueZoom')}。`}/>
        <label>
          <input type="checkbox" checked={!focus} disabled={!parameterId} onChange={(e) => setOverlay(e.target.checked)}/>
          全部曲线
        </label>
        <div className="curve-legend">
          {current ? (<span>
              {guide!.parameterId} · {current.time.toFixed(3)} s ·{' '}
              {Number(current.value.toFixed(5))}
            </span>) : (curves.map((c) => (<span key={c.id} style={{ color: c.color }} title={c.id}>
                ● {c.p.name ?? c.id}
              </span>)))}
        </div>
        <button aria-label="缩小曲线数值" title="缩小数值轴" onClick={() => setValues((v) => zoomValues(v, 1 / 1.5, (v.low + v.high) / 2))}>
          −
        </button>
        <button aria-label="放大曲线数值" title="放大数值轴" onClick={() => setValues((v) => zoomValues(v, 1.5, (v.low + v.high) / 2))}>
          ＋
        </button>
        <button aria-label="适配曲线数值" onClick={fit}>
          适配数值
        </button>
        <button aria-label="重置曲线数值" onClick={() => setValues(defaultValueViewport())}>
          重置
        </button>
      </div>
      <svg className="animation-curve-grid" aria-label="Bézier 曲线画布" role="img" tabIndex={0} ref={ref} height={height + top} onKeyDown={(e) => {
            const action = resolveTimelineShortcut(shortcuts, e);
            if (active.current) {
                e.stopPropagation();
                if (action === 'cancel' || e.key === 'Escape') {
                    e.preventDefault();
                    cancel();
                }
                return;
            }
            if (action === 'fit') {
                e.preventDefault();
                e.stopPropagation();
                fit();
                onViewportChange(fitTimeline(motion.duration, 600));
            }
        }} onPointerDown={(e) => begin(e)} onPointerMove={move} onPointerUp={finish} onLostPointerCapture={(e) => {
            if (active.current?.id === e.pointerId)
                cancel();
        }} onPointerCancel={(e) => {
            if (active.current?.id === e.pointerId)
                cancel();
        }} onDoubleClick={(e) => {
            const click = point(e);
            if (click.y < top ||
                click.x < left ||
                !axis ||
                curves.some((c) => c.points.some((p) => Math.hypot(p.x - click.x, p.y - click.y) < 8)))
                return;
            const at = snap(seconds(click.x));
            const value = clamp(min + normalized(click.y) * span, axis.min, axis.max);
            const previous = curves
                .find((c) => c.id === axis.id)
                ?.keys.find((k) => Math.abs(k.time - at) < 1e-4);
            const time = previous?.time ?? at;
            try {
                publish({
                    clip: previous?.value === value
                        ? motion
                        : editMotionKeys(motion, { action: 'pose', time, values: { [axis.id]: value } }),
                    selection: [{ parameterId: axis.id, time }],
                });
            }
            catch (err) {
                setError(String(err));
            }
        }}>
        <rect width={width} height={top} fill="#343c46" cursor="ew-resize"/>
        {timeTicks.map((t) => (<g key={t} pointerEvents="none">
            <line x1={x(t)} x2={x(t)} y1={top - 5} y2={top + height} stroke="#363f49"/>
            <text x={x(t)} y={16} textAnchor={x(t) > width - 23 ? 'end' : 'middle'}>
              {t}s
            </text>
          </g>))}
        {valueTicks.map((v) => {
            const py = y((v - min) / span);
            return (<g key={v} pointerEvents="none">
              <line x1={left} x2={width} y1={py} y2={py} stroke={v === 0 ? '#526170' : '#333a41'}/>
              <text x={left - 6} y={clamp(py + 4, top + 10, top + height - 2)} textAnchor="end">
                {axis ? v : Math.round(v * 100) + '%'}
              </text>
            </g>);
        })}
        <svg x={left} y={top} width={plotWidth} height={height} overflow="hidden">
          <g transform={`translate(-${left} -${top})`}>
            {curves.map((c) => (<g key={c.id} pointerEvents="none">
                {axis &&
                Array.from(marks.get(c.id)?.keys() ?? []).map((v) => (<line key={v} x1={left} x2={width} y1={c.py(v)} y2={c.py(v)} stroke={c.color} opacity=".4" strokeDasharray="4 5"/>))}
                <path fill="none" stroke={c.color} strokeWidth="1.8" d={curvePath(c.keys, motion.duration, x, c.py)}/>
              </g>))}
            <line x1={x(playhead)} x2={x(playhead)} y1={top} y2={height + top} stroke="#ff786e" pointerEvents="none"/>
            {curves.map((c) => (<g key={c.id}>
                {c.points.map(({ key: k, x: px, y: py, chosen }, index) => {
                if (px < left - 8 || px > width + 8 || py < top - 8 || py > height + top + 8)
                    return null;
                const label = `曲线关键帧 ${c.id} ${k.time}`;
                return (<g key={index} transform={`translate(${px} ${py})`} role="button" aria-label={label} aria-pressed={chosen} className="animation-key" onPointerDown={(e) => begin(e, { parameterId: c.id, time: k.time })}>
                      <title>
                        {c.p.name ?? c.id} · {Number(k.time.toFixed(4))} s ·{' '}
                        {Number(k.value.toFixed(5))} · {interpolationLabels[k.interpolation]}
                      </title>
                      <circle r="8" fill="transparent"/>
                      <g fill={chosen ? '#ffbd55' : c.color} stroke="#151a20" strokeWidth="1.4">
                        {k.interpolation === 'bezier' ? (<circle r={5.5}/>) : (<rect x="-4.5" y="-4.5" width="9" height="9" transform={k.interpolation === 'linear' ? 'rotate(45)' : undefined} {...(k.interpolation === 'inverse-stepped'
                        ? { fill: '#191e24', stroke: chosen ? '#ffbd55' : c.color }
                        : {})}/>)}
                      </g>
                    </g>);
            })}
                {c.points.flatMap(({ key: k, x: px, y: py, chosen }, i) => !chosen
                ? []
                : [true, false].map((out) => {
                    const other = c.keys[i + (out ? 1 : -1)];
                    if (!other || (out ? k : other).interpolation !== 'bezier')
                        return null;
                    const handle = out ? k.outHandle : k.inHandle, span = Math.abs(other.time - k.time);
                    const hx = x(k.time + (out ? 1 : -1) * span * handle[0]), hy = c.py(k.value + handle[1]);
                    return (<g key={i + String(out)}>
                            <line x1={px} y1={py} x2={hx} y2={hy} stroke="#ffbf65" pointerEvents="none"/>
                            <circle role="button" aria-label={`曲线手柄 ${c.id} ${k.time} ${out ? 'out' : 'in'}`} className="animation-key" cx={hx} cy={hy} r={5} stroke="#ffbf65" strokeWidth={2} fill="#232931" onPointerDown={(e) => begin(e, { kind: 'handle', parameterId: c.id, key: k, span, out })}/>
                          </g>);
                }))}
              </g>))}
            {box && (<rect x={Math.min(box.start.x, box.end.x)} y={Math.min(box.start.y, box.end.y)} width={Math.abs(box.end.x - box.start.x)} height={Math.abs(box.end.y - box.start.y)} stroke="#9aceff" fill="#70adff33" pointerEvents="none"/>)}
          </g>
        </svg>
        <polygon fill="#ff786e" points="-4,0 4,0 0,5" transform={`translate(${x(playhead)} ${top - 5})`} pointerEvents="none"/>
      </svg>
      {!selection.length && (<div className="curve-help">
          {axis
                ? '双击写入关键帧，拖动修改时间和数值，拖空白处框选。'
                : '选择一条参数轨道可双击添加关键帧。拖空白处框选多轨关键帧。'}
        </div>)}
      {error && <p role="alert">{error}</p>}
    </div>);
}
