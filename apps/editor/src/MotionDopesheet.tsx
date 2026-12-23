import { keyGlyph, useTimelineWidth } from './timeline-display';
import { tr } from './i18n';
import { useEffect, useRef, useState } from 'react';
import type { MotionClip } from '../../../packages/model/src/motion';
import type { MotionKeyRef } from '../../../packages/edit/src/motion-key-edits';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { EditDraft } from '../../../packages/edit/src/draft';
import { timelineTime, timelineX, type TimelineViewport, } from '../../../packages/edit/src/timeline-viewport';
export function MotionDopesheet({ onAuthoringStart, playhead, onSeek, activeTrack, onTrack, trackName, fps, kernel, motion, viewport: range, selection, onSelection, }: {
    playhead: number;
    onSeek: (time: number) => void;
    activeTrack: string;
    onTrack: (id: string) => void;
    trackName: (id: string) => string;
    fps?: number;
    onAuthoringStart?: () => void;
    kernel: EditorWorkspace;
    motion: MotionClip;
    viewport: TimelineViewport;
    selection: MotionKeyRef[];
    onSelection: (refs: MotionKeyRef[]) => void;
}) {
    const [trackWidth, setTrackWidth] = useState(200);
    const { width, measure } = useTimelineWidth(trackWidth);
    const viewport = { ...range, pxPerSecond: (range.pxPerSecond * width) / 600 };
    const height = Math.max(48, motion.curves.length * 36);
    const points = motion.curves.flatMap((c, row) => c.keys.map((k) => ({
        parameterId: c.parameterId,
        time: k.time,
        interpolation: k.interpolation,
        x: timelineX(viewport, k.time),
        y: row * 36 + 18,
    })));
    const same = (a: MotionKeyRef, b: MotionKeyRef) => a.parameterId === b.parameterId && Math.abs(a.time - b.time) < 1e-4;
    const active = useRef<{
        start: [
            number,
            number
        ];
        last: [
            number,
            number
        ];
        refs: MotionKeyRef[];
        draft: EditDraft | null;
        add: boolean;
        toggle: boolean;
        shift: number;
    } | null>(null);
    const [box, setBox] = useState<number[] | null>(null), [delta, setDelta] = useState(0), [error, setError] = useState('');
    const cancel = () => {
        active.current?.draft?.cancel();
        active.current = null;
        setBox(null);
        setDelta(0);
    };
    useEffect(() => {
        cancel();
    }, [motion, range, width]);
    useEffect(() => () => active.current?.draft?.cancel(), []);
    const playheadX = timelineX(viewport, playhead);
    const rawStep = 70 / viewport.pxPerSecond;
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const step = ([1, 2, 5, 10].find((n) => n * magnitude >= rawStep) ?? 10) * magnitude;
    const firstTick = Math.max(0, Math.ceil(viewport.startTime / step));
    const lastTick = Math.floor(Math.min(motion.duration, timelineTime(viewport, width)) / step);
    const ticks = Array.from({ length: Math.max(0, lastTick - firstTick + 1) }, (_, i) => (firstTick + i) * step);
    const clampTime = (time: number) => Math.max(0, Math.min(motion.duration, time));
    const scrub = (element: SVGSVGElement, clientX: number) => {
        const rect = element.getBoundingClientRect();
        const time = timelineTime(viewport, clientX - rect.x);
        onSeek(clampTime(fps ? Math.round(time * fps) / fps : time));
    };
    return (<div className="animation-sheet" style={{ gridTemplateColumns: `min(${trackWidth}px, 45%) minmax(0, 1fr)` }}>
      <label className="animation-track-header">
        {tr('Timeline tracks')}
        <input type="range" aria-label={tr('Track column width')} min={120} max={420} value={trackWidth} onChange={(e) => setTrackWidth(e.target.valueAsNumber)}/>
      </label>
      <svg className="animation-ruler" ref={measure} role="slider" tabIndex={0} aria-label="动画时间标尺" aria-valuemin={0} aria-valuemax={motion.duration} aria-valuenow={clampTime(Number.isFinite(playhead) ? playhead : 0)} onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary)
                return;
            e.currentTarget.focus();
            e.currentTarget.setPointerCapture(e.pointerId);
            scrub(e.currentTarget, e.clientX);
        }} onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                scrub(e.currentTarget, e.clientX);
        }} onKeyDown={(e) => {
            const delta = 1 / (fps ?? motion.fps ?? 30);
            const at = e.key === 'Home'
                ? 0
                : e.key === 'End'
                    ? motion.duration
                    : e.key === 'ArrowRight'
                        ? playhead + delta
                        : e.key === 'ArrowLeft'
                            ? playhead - delta
                            : null;
            if (at === null)
                return;
            e.preventDefault();
            e.stopPropagation();
            onSeek(clampTime(at));
        }}>
        {ticks.map((time) => (<g key={time} transform={`translate(${timelineX(viewport, time)},0)`}>
            <text x="3" y="12" fill="currentColor" fontSize="11">
              {Number(time.toFixed(3))}s
            </text>
            <path d="M0 17V24" stroke="currentColor"/>
          </g>))}
        {Number.isFinite(playheadX) && <path d={`M${playheadX - 4} 16h8l-4 8z`} fill="#ffb454"/>}
      </svg>
      <div className="animation-track-labels">
        {motion.curves.length === 0 && <span>暂无关键帧</span>}
        {motion.curves.map((curve) => (<button key={curve.parameterId} type="button" title={trackName(curve.parameterId)} aria-pressed={activeTrack === curve.parameterId} onClick={() => onTrack(curve.parameterId)}>
            {trackName(curve.parameterId)}
          </button>))}
      </div>
      <svg className="animation-key-grid" aria-label="多轨道关键帧时间轴" style={{ width: '100%', height, touchAction: 'none' }} tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'Escape' && active.current) {
                cancel();
                e.stopPropagation();
            }
        }} onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerDown={(e) => {
            onAuthoringStart?.();
            if (e.button !== 0)
                return;
            const rect = e.currentTarget.getBoundingClientRect(), x = e.clientX - rect.x, y = e.clientY - rect.y;
            const hit = points.find((p) => Math.hypot(p.x - x, p.y - y) <= 9);
            let refs = selection;
            if (hit) {
                const exists = refs.some((r) => same(r, hit));
                refs =
                    e.ctrlKey || e.metaKey
                        ? exists
                            ? refs.filter((r) => !same(r, hit))
                            : [...refs, { parameterId: hit.parameterId, time: hit.time }]
                        : e.shiftKey
                            ? exists
                                ? refs
                                : [...refs, { parameterId: hit.parameterId, time: hit.time }]
                            : exists
                                ? refs
                                : [{ parameterId: hit.parameterId, time: hit.time }];
                onSelection(refs);
            }
            active.current = {
                start: [x, y],
                last: [x, y],
                refs: [...refs],
                draft: hit && !e.ctrlKey && !e.metaKey ? new EditDraft(kernel) : null,
                add: e.shiftKey,
                toggle: e.ctrlKey || e.metaKey,
                shift: 0,
            };
            if (hit && (e.ctrlKey || e.metaKey)) {
                active.current = null;
                return;
            }
            e.currentTarget.focus();
            e.currentTarget.setPointerCapture(e.pointerId);
        }} onPointerMove={(e) => {
            const a = active.current;
            if (!a)
                return;
            const r = e.currentTarget.getBoundingClientRect();
            a.last = [e.clientX - r.x, e.clientY - r.y];
            if (a.draft) {
                const shift = Math.max(-Math.min(...a.refs.map((r) => r.time)), Math.min(motion.duration - Math.max(...a.refs.map((r) => r.time)), fps
                    ? Math.round((a.refs[0]!.time + (a.last[0] - a.start[0]) / viewport.pxPerSecond) * fps) /
                        fps -
                        a.refs[0]!.time
                    : (a.last[0] - a.start[0]) / viewport.pxPerSecond));
                try {
                    a.draft.update([
                        {
                            type: 'motion.keys',
                            motionId: motion.id,
                            edit: {
                                action: 'move',
                                selection: a.refs,
                                deltaTime: shift,
                                deltaValue: 0,
                                snap: 0,
                            },
                        },
                    ]);
                    a.shift = shift;
                    setDelta(shift);
                }
                catch (e) {
                    cancel();
                    setError(String(e));
                }
            }
            else
                setBox([...a.start, ...a.last]);
        }} onPointerUp={() => {
            const a = active.current;
            if (!a)
                return;
            active.current = null;
            try {
                if (a.draft) {
                    if (a.shift) {
                        a.draft.commit();
                        onSelection(a.refs.map((r) => ({ ...r, time: r.time + a.shift })));
                    }
                    else
                        a.draft.cancel();
                }
                else {
                    const found = points
                        .filter((p) => p.x >= Math.min(a.start[0], a.last[0]) &&
                        p.x <= Math.max(a.start[0], a.last[0]) &&
                        p.y >= Math.min(a.start[1], a.last[1]) &&
                        p.y <= Math.max(a.start[1], a.last[1]))
                        .map((p) => ({ parameterId: p.parameterId, time: p.time }));
                    onSelection(a.add || a.toggle
                        ? [...a.refs, ...found.filter((f) => !a.refs.some((r) => same(f, r)))]
                        : found);
                }
            }
            catch (e) {
                setError(String(e));
            }
            setBox(null);
            setDelta(0);
        }}>
        {motion.curves.map((c, i) => (<g key={c.parameterId}>
            <line x1="0" x2={width} y1={i * 36 + 18} y2={i * 36 + 18} stroke="gray"/>
          </g>))}
        {Number.isFinite(playheadX) && (<line data-testid="animation-playhead" x1={playheadX} x2={playheadX} y1="0" y2={height} stroke="#ffb454" pointerEvents="none"/>)}
        {points.map((p) => (<path key={`${p.parameterId}:${p.time}`} role="button" aria-label={`多轨关键帧 ${p.parameterId} ${p.time}`} aria-pressed={selection.some((r) => same(r, p))} {...keyGlyph(p.interpolation, p.x +
            (active.current?.draft && active.current.refs.some((r) => same(r, p))
                ? delta * viewport.pxPerSecond
                : 0), p.y, selection.some((r) => same(r, p)))}/>))}
        {box && (<rect x={Math.min(box[0]!, box[2]!)} y={Math.min(box[1]!, box[3]!)} width={Math.abs(box[2]! - box[0]!)} height={Math.abs(box[3]! - box[1]!)} stroke="#69f" fill="rgba(80,150,255,0.15)"/>)}
      </svg>
      {error && (<p className="animation-sheet-error" role="alert">
          {error}
        </p>)}
    </div>);
}
