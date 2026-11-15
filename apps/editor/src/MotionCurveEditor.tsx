import { useShortcuts } from './ShortcutSettings';
import { pointerBinding, resolveShortcut } from '../../../packages/edit/src/shortcut-registry';
import { defaultValueViewport, valueY, valueNormalized, zoomValues, fitValues, panValues, } from '../../../packages/edit/src/value-viewport';
import { timelineX, timelineTime, panTimeline, zoomTimeline, type TimelineViewport, } from '../../../packages/edit/src/timeline-viewport';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { MotionClip } from '../../../packages/model/src/motion';
import { EditDraft } from '../../../packages/edit/src/draft';
import { sampleCurve } from '../../../packages/eval/src/motion';
export function MotionCurveEditor({ onAuthoringStart, kernel, document: doc, motion, parameterId, viewport, onViewportChange, }: {
    onAuthoringStart?: () => void;
    kernel: EditorWorkspace;
    document: EditorDocument;
    motion: MotionClip;
    parameterId: string;
    viewport: TimelineViewport;
    onViewportChange: (viewport: TimelineViewport) => void;
}) {
    const { map: shortcuts } = useShortcuts();
    const [preview, setPreview] = useState<EditorDocument | null>(null), [error, setError] = useState('');
    const [values, setValues] = useState(defaultValueViewport);
    const active = useRef<{
        draft: EditDraft;
        index: number;
        outgoing: boolean;
    } | null>(null);
    const cancel = () => {
        active.current?.draft.cancel();
        active.current = null;
        setPreview(null);
    };
    useEffect(() => {
        cancel();
    }, [doc, motion.id, parameterId, viewport, values]);
    useEffect(() => () => active.current?.draft.cancel(), []);
    const curve = motion.curves.find((c) => c.parameterId === parameterId), p = doc.parameters.find((p) => p.id === parameterId);
    if (!curve || !p)
        return null;
    const normalize = (v: number) => (v - p.min) / Math.max(1e-6, p.max - p.min);
    const y = (v: number) => valueY(values, normalize(v), 20, 160);
    const x = (t: number) => timelineX(viewport, t);
    const displayedCurve = (preview?.authoring?.motions?.find((m) => m.id === motion.id) ?? motion).curves.find((c) => c.parameterId === parameterId)!;
    const path = Array.from({ length: 121 }, (_, i) => {
        const t = Math.max(0, Math.min(motion.duration, timelineTime(viewport, (600 * i) / 120)));
        return `${i ? 'L' : 'M'}${x(t)},${y(sampleCurve(displayedCurve.keys, t))}`;
    }).join(' ');
    return (<fieldset aria-label="动画曲线编辑">
      <legend>Bézier 曲线与手柄</legend>
      <button onClick={() => {
            cancel();
            setValues((v) => zoomValues(v, 1.5, (v.low + v.high) / 2));
        }}>
        放大曲线数值
      </button>
      <button onClick={() => {
            cancel();
            setValues((v) => zoomValues(v, 1 / 1.5, (v.low + v.high) / 2));
        }}>
        缩小曲线数值
      </button>
      <button onClick={() => {
            cancel();
            setValues(fitValues(curve.keys.flatMap((k) => [
                normalize(k.value),
                normalize(k.value + k.outHandle[1]),
                normalize(k.value + k.inHandle[1]),
            ])));
        }}>
        适配曲线数值
      </button>
      <button onClick={() => {
            cancel();
            setValues(defaultValueViewport());
        }}>
        重置曲线数值
      </button>
      <button onClick={() => {
            cancel();
            setValues(panValues(values, -40, 160));
        }}>
        值轴向下
      </button>
      <button onClick={() => {
            cancel();
            setValues(panValues(values, 40, 160));
        }}>
        值轴向上
      </button>
      <svg onWheel={(event) => {
            event.preventDefault();
            cancel();
            const rect = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - rect.left) * 600) / rect.width;
            const y = ((event.clientY - rect.top) * 200) / rect.height;
            const action = resolveShortcut(shortcuts, 'TIMELINE', pointerBinding(event, event.deltaX !== 0
                ? event.deltaX < 0
                    ? 'WheelLeft'
                    : 'WheelRight'
                : event.deltaY < 0
                    ? 'WheelUp'
                    : 'WheelDown'));
            if (action === 'timeline.zoom' || action === 'timeline.valueZoom') {
                const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
                if (action === 'timeline.valueZoom')
                    setValues(zoomValues(values, factor, valueNormalized(values, y, 20, 160)));
                else
                    onViewportChange(zoomTimeline(viewport, factor, x));
            }
            else if (action === 'timeline.pan') {
                onViewportChange(panTimeline(viewport, (event.deltaX || event.deltaY) * 40));
            }
            else if (action === 'timeline.valuePan')
                setValues(panValues(values, -event.deltaY * 24, 160));
        }} aria-label="Bézier 曲线画布" viewBox="0 0 600 200" style={{ width: '100%', height: 200, touchAction: 'none' }} tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }} onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerMove={(e) => {
            const a = active.current;
            if (!a)
                return;
            const r = e.currentTarget.getBoundingClientRect();
            const time = timelineTime(viewport, ((e.clientX - r.x) * 600) / r.width);
            const value = p.min +
                valueNormalized(values, ((e.clientY - r.y) * 200) / r.height, 20, 160) *
                    (p.max - p.min);
            const key = curve.keys[a.index]!, other = curve.keys[a.index + (a.outgoing ? 1 : -1)]!;
            const span = Math.max(1e-4, Math.abs(other.time - key.time));
            const hx = Math.max(0, Math.min(1, (a.outgoing ? time - key.time : key.time - time) / span));
            try {
                setPreview(a.draft.update([
                    {
                        type: 'motion.keys',
                        motionId: motion.id,
                        edit: {
                            action: 'set',
                            parameterId,
                            key: {
                                ...key,
                                [a.outgoing ? 'outHandle' : 'inHandle']: [hx, value - key.value],
                            },
                        },
                    },
                ]));
            }
            catch (e) {
                cancel();
                setError(String(e));
            }
        }} onPointerUp={() => {
            const a = active.current;
            if (!a)
                return;
            active.current = null;
            try {
                if (preview)
                    a.draft.commit();
                else
                    a.draft.cancel();
            }
            catch (e) {
                setError(String(e));
            }
            setPreview(null);
        }}>
        <path d={path} fill="none" stroke="#69f"/>
        {curve.keys.flatMap((k, i) => [true, false].flatMap((outgoing) => {
            const other = curve.keys[i + (outgoing ? 1 : -1)];
            if (!other || (outgoing ? k.interpolation : other.interpolation) !== 'bezier')
                return [];
            const key = preview?.authoring?.motions
                ?.find((m) => m.id === motion.id)
                ?.curves.find((c) => c.parameterId === parameterId)?.keys[i] ?? k;
            const handle = outgoing ? key.outHandle : key.inHandle;
            const at = k.time + (outgoing ? 1 : -1) * handle[0] * Math.abs(other.time - k.time), value = k.value + handle[1];
            return [
                <g key={`${i}:${outgoing}`}>
                <line x1={x(k.time)} y1={y(k.value)} x2={x(at)} y2={y(value)} stroke="orange"/>
                <circle role="button" aria-label={`曲线手柄 ${parameterId} ${k.time} ${outgoing ? 'out' : 'in'}`} cx={x(at)} cy={y(value)} r="6" fill="orange" onPointerDown={(e) => {
                        onAuthoringStart?.();
                        e.preventDefault();
                        active.current = { draft: new EditDraft(kernel), index: i, outgoing };
                        e.currentTarget.ownerSVGElement!.focus();
                        e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId);
                    }}/>
              </g>,
            ];
        }))}
      </svg>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
