import { useEffect, useRef, useState } from 'react';
import type { MotionClip } from '../../../packages/model/src/motion';
import type { MotionKeyRef } from '../../../packages/edit/src/motion-key-edits';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { EditDraft } from '../../../packages/edit/src/draft';
import { timelineX, type TimelineViewport } from '../../../packages/edit/src/timeline-viewport';
export function MotionDopesheet({ onAuthoringStart, fps, kernel, motion, viewport, selection, onSelection, }: {
    fps?: number;
    onAuthoringStart?: () => void;
    kernel: EditorWorkspace;
    motion: MotionClip;
    viewport: TimelineViewport;
    selection: MotionKeyRef[];
    onSelection: (refs: MotionKeyRef[]) => void;
}) {
    const height = Math.max(48, motion.curves.length * 36);
    const points = motion.curves.flatMap((c, row) => c.keys.map((k) => ({
        parameterId: c.parameterId,
        time: k.time,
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
    }, [motion, viewport]);
    useEffect(() => () => active.current?.draft?.cancel(), []);
    return (<div>
      <svg aria-label="多轨道关键帧时间轴" viewBox={`0 0 600 ${height}`} style={{ width: '100%', height, touchAction: 'none' }} tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }} onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerDown={(e) => {
            onAuthoringStart?.();
            if (e.button !== 0)
                return;
            const rect = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - rect.x) * 600) / rect.width, y = ((e.clientY - rect.y) * height) / rect.height;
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
            a.last = [((e.clientX - r.x) * 600) / r.width, ((e.clientY - r.y) * height) / r.height];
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
            <line x1="0" x2="600" y1={i * 36 + 18} y2={i * 36 + 18} stroke="gray"/>
            <text x="2" y={i * 36 + 12} fill="currentColor" fontSize="10">
              {c.parameterId}
            </text>
          </g>))}
        {points.map((p) => (<circle key={`${p.parameterId}:${p.time}`} role="button" aria-label={`多轨关键帧 ${p.parameterId} ${p.time}`} aria-pressed={selection.some((r) => same(r, p))} cx={p.x +
                (active.current?.draft && active.current.refs.some((r) => same(r, p))
                    ? delta * viewport.pxPerSecond
                    : 0)} cy={p.y} r="6" fill={selection.some((r) => same(r, p)) ? 'orange' : '#69f'}/>))}
        {box && (<rect x={Math.min(box[0]!, box[2]!)} y={Math.min(box[1]!, box[3]!)} width={Math.abs(box[2]! - box[0]!)} height={Math.abs(box[3]! - box[1]!)} stroke="#69f" fill="rgba(80,150,255,0.15)"/>)}
      </svg>
      {error && <p role="alert">{error}</p>}
    </div>);
}
