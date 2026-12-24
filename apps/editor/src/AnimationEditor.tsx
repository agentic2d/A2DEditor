import { useTimelineWidth, keyGlyph, interpolationLabels } from './timeline-display';
import { TimelineKeyInspector } from './TimelineKeyInspector';
import { tr } from './i18n';
import './animation-workspace.css';
import { recordPoseCommand } from '../../../packages/edit/src/record-pose';
import { resolveTimelineShortcut } from '../../../packages/edit/src/shortcut-registry';
import { useShortcuts } from './ShortcutSettings';
import { MotionCurveEditor } from './MotionCurveEditor';
import { copyMotionKeys, motionKeyTimes } from '../../../packages/edit/src/motion-key-edits';
import { MotionDopesheet } from './MotionDopesheet';
import { fitTimeline, zoomTimeline, panTimeline, timelineX, } from '../../../packages/edit/src/timeline-viewport';
import { useEffect, useRef, useState, useMemo } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { MotionKeyEdit } from '../../../packages/edit/src/motion-key-edits';
import type { MotionKey, MotionClip } from '../../../packages/model/src/motion';
import { sampleMotion } from '../../../packages/eval/src/motion';
import { EditDraft } from '../../../packages/edit/src/draft';
import type { useSession } from './useSession';
export function AnimationEditor({ kernel, document: doc, interaction, onMotionChange, }: {
    kernel: EditorWorkspace;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    onMotionChange?: (id: string) => void;
}) {
    const [id, setId] = useState(''), [track, setTrack] = useState(''), [time, setTime] = useState(0), [manualValue, setValue] = useState<number>(), [selected, setSelected] = useState<number | null>(null), [error, setError] = useState('');
    const { width: stripWidth, measure: measureStrip } = useTimelineWidth();
    const [viewport, setViewport] = useState(() => fitTimeline(2, 600));
    const [multi, setMulti] = useState<number[]>([]);
    const [cross, setCross] = useState<{
        parameterId: string;
        time: number;
    }[]>([]);
    const [query, setQuery] = useState('');
    const [offset, setOffset] = useState(0);
    const [timeScale, setTimeScale] = useState(1);
    const [valueScale, setValueScale] = useState(1);
    const [tolerance, setTolerance] = useState(0.01);
    const { map: keymap } = useShortcuts();
    const [curveView, setCurveView] = useState(false);
    const [playing, setPlaying] = useState(false);
    const playClock = useRef<{
        wall: number;
        time: number;
    } | null>(null);
    const [autoKey, setAutoKey] = useState(false);
    const [duration, setDuration] = useState(2);
    const [snapToFrames, setSnapToFrames] = useState(false);
    const [snap, setSnap] = useState(1 / 30);
    const [clipboard, setClipboard] = useState<ReturnType<typeof copyMotionKeys>>([]);
    const hasMotions = Boolean(doc.authoring?.motions?.length);
    const motion = doc.authoring?.motions?.find((m) => m.id === id);
    useEffect(() => {
        if (motion?.id)
            onMotionChange?.(motion.id);
    }, [motion?.id, onMotionChange]);
    useEffect(() => {
        interaction.session?.configureAutoKey(autoKey && motion ? { motionId: motion.id, time } : null);
        return () => interaction.session?.configureAutoKey(null);
    }, [interaction.session, autoKey, motion, time]);
    useEffect(() => setDuration(motion?.duration ?? 2), [id, motion?.duration]);
    const activeKey = cross.length === 1 ? cross[0] : undefined;
    const activeCurve = motion?.curves.find((c) => c.parameterId === activeKey?.parameterId);
    const activeFrame = activeKey && activeCurve?.keys.find((key) => Math.abs(key.time - activeKey.time) < 1e-4);
    const curve = motion?.curves.find((c) => c.parameterId === track);
    const parameter = doc.parameters.find((p) => p.id === track);
    const selectedFrames = useMemo(() => {
        const byId = motionKeyTimes(cross);
        return (motion?.curves.flatMap((c) => c.keys.filter((k) => byId.get(c.parameterId)?.has(k.time))) ??
            []);
    }, [motion, cross]);
    const modes = new Set(selectedFrames.map((k) => k.interpolation));
    const canReset = selectedFrames.some((k) => [k.inHandle, k.outHandle].some(([x, y]) => Math.abs(x - 1 / 3) > 1e-6 || y !== 0));
    const commitClip = (clip: MotionClip) => {
        kernel.commitPrepared(documentRevision, {
            ...doc,
            authoring: {
                ...doc.authoring!,
                motions: doc.authoring!.motions!.map((m) => (m.id === id ? clip : m)),
            },
        }, 'motion.keys');
    };
    const resetHandles = () => {
        if (!motion)
            return;
        setPlaying(false);
        try {
            const keys = new Set(selectedFrames);
            const clip = {
                ...motion,
                curves: motion.curves.map((c) => ({
                    ...c,
                    keys: c.keys.map((k): MotionKey => keys.has(k) ? { ...k, inHandle: [1 / 3, 0], outHandle: [1 / 3, 0] } : k),
                })),
            };
            commitClip(clip);
            setError('');
        }
        catch (cause) {
            setError(String(cause));
        }
    };
    const selectionActions = (<>
      {(modes.has('bezier') || canReset) && (<button type="button" disabled={!canReset} onClick={resetHandles}>
          重置手柄
        </button>)}
      <button type="button" onClick={() => {
            run([
                { type: 'motion.keys', motionId: id, edit: { action: 'delete', selection: cross } },
            ]);
        }}>
        删除所选帧
      </button>
    </>);
    const poseValue = interaction.state.parameters[track] ?? parameter?.defaultValue ?? 0;
    const value = manualValue ?? poseValue;
    const [written, setWritten] = useState<{
        revision: number;
        message: string;
    }>();
    useEffect(() => {
        setValue(undefined);
        setWritten(undefined);
    }, [id, track, poseValue]);
    useEffect(() => setWritten(undefined), [time, manualValue]);
    const drag = useRef<{
        draft: EditDraft;
        x: number;
        time: number;
        width: number;
        scale: number;
        selection: number[];
    } | null>(null);
    const [preview, setPreview] = useState<number | null>(null);
    const documentRevision = interaction.state.documentRevision;
    const previousDocumentRevision = useRef(documentRevision);
    useEffect(() => {
        if (previousDocumentRevision.current !== documentRevision) {
            drag.current?.draft.cancel();
            drag.current = null;
            setPreview(null);
            setPlaying(false);
            playClock.current = null;
            previousDocumentRevision.current = documentRevision;
        }
    }, [documentRevision]);
    const cancel = () => {
        drag.current?.draft.cancel();
        drag.current = null;
        setPreview(null);
    };
    useEffect(() => {
        cancel();
    }, [doc, id, track]);
    useEffect(() => {
        setMulti([]);
    }, [id, track]);
    useEffect(() => {
        setCross([]);
        if (motion)
            setViewport(fitTimeline(motion.duration, 600));
    }, [motion?.id]);
    useEffect(() => () => drag.current?.draft.cancel(), []);
    const run = (commands: unknown[]) => {
        setPlaying(false);
        try {
            kernel.executeInput(kernel.inspect().revision, commands);
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    useEffect(() => {
        setSelected((value) => (curve?.keys.some((key) => key.time === value) ? value : null));
        setCross((refs) => {
            if (!refs.length || !motion)
                return [];
            const times = motionKeyTimes(refs);
            const curves = new Map(motion.curves.map((c) => [c.parameterId, c.keys]));
            const exact = new Map(motion.curves
                .filter((c) => times.has(c.parameterId))
                .map((c) => [c.parameterId, new Set(c.keys.map((k) => k.time))]));
            return refs.flatMap((ref) => {
                if (exact.get(ref.parameterId)?.has(ref.time))
                    return [ref];
                const match = curves.get(ref.parameterId)?.find((k) => Math.abs(k.time - ref.time) < 1e-4);
                return match ? [{ parameterId: ref.parameterId, time: match.time }] : [];
            });
        });
        setMulti((times) => times.filter((at) => motion?.curves
            .find((c) => c.parameterId === track)
            ?.keys.some((k) => Math.abs(k.time - at) < 1e-4)));
        if (motion && time > motion.duration)
            setTime(motion.duration);
    }, [motion, track]);
    const writePose = (scope: 'selected' | 'existing') => {
        if (!motion || (scope === 'selected' && !parameter))
            return;
        setPlaying(false);
        try {
            const all = scope === 'existing';
            const ids = all ? motion.curves.map((c) => c.parameterId) : [track];
            const targets = new Set(ids);
            const values = all
                ? Object.fromEntries(doc.parameters
                    .filter((p) => targets.has(p.id))
                    .map((p) => [p.id, interaction.state.parameters[p.id] ?? p.defaultValue]))
                : { [track]: value };
            const previous = curve?.keys.find((k) => Math.abs(k.time - time) < 1e-4);
            if (all || previous?.value !== value) {
                if (!Number.isFinite(time) || time < 0 || time > motion.duration)
                    throw new RangeError('Invalid pose recording target');
                kernel.executeInput(kernel.inspect().revision, [
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: { action: 'pose', time, values },
                    },
                ]);
            }
            if (all) {
                setCross(ids.map((parameterId) => ({ parameterId, time })));
                setMulti([]);
            }
            setError('');
            setWritten({
                revision: kernel.inspect().revision,
                message: all
                    ? tr('Pose recorded on existing tracks', { count: ids.length })
                    : tr(!previous
                        ? 'Keyframe added'
                        : previous.value === value
                            ? 'Keyframe unchanged'
                            : 'Keyframe updated', { name: parameter?.name ?? track, value }),
            });
        }
        catch (cause) {
            setWritten(undefined);
            setError(String(cause));
        }
    };
    const selectPastedKeys = () => {
        const clip = kernel.inspect().document.authoring?.motions?.find((m) => m.id === id);
        if (!clip)
            return;
        const refs = clipboard.flatMap((item) => {
            const at = Math.max(0, Math.min(clip.duration, item.key.time + time));
            const key = clip.curves
                .find((c) => c.parameterId === item.parameterId)
                ?.keys.find((k) => Math.abs(k.time - at) < 1e-4);
            return key ? [{ parameterId: item.parameterId, time: key.time }] : [];
        });
        setCross(refs.filter((r, i) => refs.findIndex((v) => v.parameterId === r.parameterId && Math.abs(v.time - r.time) < 1e-4) === i));
        setMulti([]);
    };
    const seek = (at: number) => {
        setValue(undefined);
        setTime(at);
        if (motion && interaction.session) {
            interaction.session.configureAutoKey(null);
            interaction.session.update(interaction.session.inspect().revision, {
                time: at,
                parameters: sampleMotion(doc, motion.id, at),
            });
            interaction.session.configureAutoKey(autoKey ? { motionId: motion.id, time: at } : null);
        }
    };
    const seekRef = useRef(seek);
    seekRef.current = seek;
    useEffect(() => {
        if (!playing || !motion) {
            playClock.current = null;
            return;
        }
        playClock.current = { wall: performance.now(), time };
        let takingOver = interaction.session?.isPreviewingPose();
        let frame = 0;
        const tick = (now: number) => {
            const clock = playClock.current;
            if (!clock)
                return;
            if (!takingOver && interaction.session?.isPreviewingPose()) {
                setPlaying(false);
                return;
            }
            takingOver = false;
            const elapsed = Math.max(0, clock.time + (now - clock.wall) / 1000);
            const at = motion.loop ? elapsed % motion.duration : Math.min(motion.duration, elapsed);
            seekRef.current(at);
            if (!motion.loop && elapsed >= motion.duration) {
                setPlaying(false);
                return;
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            playClock.current = null;
        };
    }, [playing, motion?.id, motion?.duration, motion?.loop, interaction.session]);
    const viewControls = (<>
      <div className="animation-views" role="group" aria-label="动画视图">
        <button aria-pressed={!curveView} onClick={() => setCurveView(false)}>
          关键帧表
        </button>
        <button aria-pressed={curveView} onClick={() => {
            if (!curveView && !cross.length && track && curve) {
                const picked = multi.length ? multi : selected !== null ? [selected] : [];
                setCross(picked
                    .filter((t) => curve.keys.some((k) => k.time === t))
                    .map((time) => ({ parameterId: track, time })));
            }
            setCurveView(true);
        }}>
          曲线编辑
        </button>
      </div>
      <select aria-label={tr('Animation parameter track')} value={track} onChange={(e) => {
            setTrack(e.target.value);
            setSelected(null);
        }}>
        <option value="">选择参数</option>
        {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
            {p.name ?? p.id}
          </option>))}
      </select>
    </>);
    return (<section className="animation-editor" aria-label={tr('Animation editor')} tabIndex={0} onKeyDown={(event) => {
            if ((event.target as HTMLElement).matches('input,textarea,select'))
                return;
            if (!motion)
                return;
            if ((event.target as Element).closest('svg:not(.animation-key-grid):not(.animation-ruler):not(.animation-curve-grid)'))
                return;
            const action = resolveTimelineShortcut(keymap, event);
            const selection = curveView || cross.length ? cross : multi.map((time) => ({ parameterId: track, time }));
            if (action === 'selectAll') {
                event.preventDefault();
                setCross(motion.curves.flatMap((c) => c.keys.map((k) => ({ parameterId: c.parameterId, time: k.time }))));
            }
            else if (action === 'copy') {
                event.preventDefault();
                setClipboard(copyMotionKeys(motion, selection));
            }
            else if (action === 'paste') {
                event.preventDefault();
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: { action: 'paste', keys: clipboard, at: time, valueOffset: 0 },
                    },
                ]);
                selectPastedKeys();
            }
            else if (action === 'delete') {
                event.preventDefault();
                if (selection.length)
                    run([{ type: 'motion.keys', motionId: id, edit: { action: 'delete', selection } }]);
                setCross([]);
                setMulti([]);
            }
            else if (action === 'start' ||
                action === 'end' ||
                action === 'previous' ||
                action === 'next') {
                event.preventDefault();
                seek(action === 'start'
                    ? 0
                    : action === 'end'
                        ? motion.duration
                        : Math.max(0, Math.min(motion.duration, time + (action === 'previous' ? -1 : 1) / (motion.fps ?? 30))));
            }
            else if (action === 'fit') {
                event.preventDefault();
                cancel();
                setViewport(fitTimeline(motion.duration, 600));
            }
            else if (action === 'pose' || action === 'autoKey') {
                event.preventDefault();
                if (action === 'autoKey')
                    setAutoKey((v) => !v);
                else
                    run([
                        {
                            type: 'motion.keys',
                            motionId: id,
                            edit: {
                                action: 'pose',
                                values: Object.fromEntries(doc.parameters.map((p) => [
                                    p.id,
                                    interaction.state.parameters[p.id] ?? p.defaultValue,
                                ])),
                                time,
                            },
                        },
                    ]);
            }
            else if (action === 'play') {
                event.preventDefault();
                setPlaying((v) => !v);
            }
            else if (action === 'cancel') {
                cancel();
                setCross([]);
                setMulti([]);
            }
        }}>
      <div className="animation-toolbar" role="group" aria-label="动画工具栏">
        <input aria-label={tr('New animation ID')} value={id} onChange={(e) => {
            setId(e.target.value);
            setSelected(null);
        }}/>
        <button onClick={() => run([
            {
                type: 'motion.put',
                motion: { id, name: id, duration: 2, loop: false, curves: [] },
            },
        ])} disabled={!id.trim() || !!motion}>
          {tr('Create animation')}
        </button>
        {hasMotions ? (<select aria-label="编辑动画" value={motion?.id ?? ''} onChange={(e) => {
                setId(e.target.value);
                setSelected(null);
                setTime(0);
            }}>
            <option value="">选择动画</option>
            {doc.authoring?.motions?.map((m) => (<option key={m.id} value={m.id}>
                {m.name}
              </option>))}
          </select>) : (<span className="animation-empty-actions">
            <span>{tr('No animation clips')}</span>
            <button type="button" onClick={() => window.dispatchEvent(new Event('editor-expand-timeline'))}>
              {tr('Expand timeline')}
            </button>
          </span>)}
        {motion && (<>
            <button aria-label="动画播放暂停" title={playing ? '暂停动画' : '播放动画'} onClick={() => setPlaying((v) => !v)}>
              {playing ? 'Ⅱ' : '▶'}
            </button>
            <button aria-label="停止动画" title="停止动画" onClick={() => {
                setPlaying(false);
                seek(0);
            }}>
              ■
            </button>
            <output aria-label="动画播放状态" className="animation-clock">
              {playing ? '播放中' : '已暂停'}
            </output>
            <span className="animation-clock">
              {Number.isFinite(time) ? time.toFixed(2) : '—'} s
            </span>
            <label>
              时长 (s)
              <input step="0.1" aria-label="动画时长" type="number" min="0.001" max="3600" value={duration} onChange={(e) => setDuration(Number(e.target.value))}/>
            </label>
            <button onClick={() => {
                run([
                    { type: 'motion.keys', motionId: id, edit: { action: 'duration', duration } },
                ]);
                setTime(Math.min(time, duration));
                setMulti([]);
                setCross([]);
            }}>
              应用时长
            </button>
            <label>
              FPS
              <input className="animation-fps" aria-label="动画 FPS" type="number" min={1} max={120} defaultValue={motion.fps ?? 30} key={`${id}:${motion.fps}`} onKeyDown={(e) => {
                if (e.key === 'Enter')
                    e.currentTarget.blur();
            }} onBlur={(e) => {
                const fps = Number(e.target.value);
                if (fps === (motion.fps ?? 30))
                    return;
                run([{ type: 'motion.put', motion: { ...motion, fps } }]);
            }}/>
            </label>
            <label>
              <input aria-label="动画循环播放" type="checkbox" checked={motion.loop} onChange={(event) => run([{ type: 'motion.put', motion: { ...motion, loop: event.target.checked } }])}/>
              循环播放
            </label>
            <label>
              <input aria-label="自动打帧模式" type="checkbox" checked={autoKey} onChange={(e) => setAutoKey(e.target.checked)}/>
              自动打帧
            </label>
            <label>
              <input aria-label="拖动按帧吸附" type="checkbox" checked={snapToFrames} onChange={(e) => setSnapToFrames(e.target.checked)}/>
              按帧吸附
            </label>
          </>)}
      </div>

      {motion && (<div className="animation-toolbar animation-record" role="group" aria-label="关键帧录制">
          {!curveView && viewControls}
          <button disabled={!parameter} title={parameter
                ? tr('Write selected track', { name: parameter.name ?? track, value })
                : tr('Select a parameter to write')} onClick={() => writePose('selected')}>
            {tr('Write keyframe')}
          </button>
          <button onClick={() => writePose('existing')} disabled={!motion.curves.length}>
            录制当前姿态到全部已有轨道
          </button>
          <span role="status" aria-label={tr('Keyframe write status')}>
            {written?.revision === documentRevision
                ? written.message
                : !parameter
                    ? tr('Select a parameter to write')
                    : ''}
          </span>
        </div>)}
      {error && <p role="alert">{error}</p>}
      {motion ? (<>
          {curveView ? (<MotionCurveEditor viewControls={viewControls} key={id} onAuthoringStart={() => setPlaying(false)} onViewportChange={setViewport} onCommit={commitClip} document={doc} motion={motion} revision={documentRevision} parameterId={track} viewport={viewport} selection={cross} onSelection={setCross} playhead={time} onSeek={seek} fps={snapToFrames ? (motion.fps ?? 30) : undefined}/>) : (<MotionDopesheet playhead={time} onSeek={(at) => {
                    setPlaying(false);
                    seek(at);
                }} activeTrack={track} onTrack={(id) => {
                    setTrack(id);
                    setSelected(null);
                }} trackName={(id) => doc.parameters.find((parameter) => parameter.id === id)?.name ?? id} fps={snapToFrames ? (motion.fps ?? 30) : undefined} onAuthoringStart={() => setPlaying(false)} kernel={kernel} motion={motion} viewport={viewport} selection={cross} onSelection={setCross}/>)}
          {activeKey && activeFrame && (<TimelineKeyInspector key={JSON.stringify([id, activeKey.parameterId, activeFrame])} name={doc.parameters.find((p) => p.id === activeKey.parameterId)?.name ??
                    activeKey.parameterId} actions={selectionActions} frame={activeFrame} duration={motion.duration} onApply={(frame) => {
                    if (activeCurve?.keys.some((key) => key !== activeFrame && Math.abs(key.time - frame.time) < 1e-4)) {
                        setError(tr('Selected key time occupied'));
                        return;
                    }
                    setPlaying(false);
                    try {
                        const set = {
                            type: 'motion.keys',
                            motionId: id,
                            edit: { action: 'set', parameterId: activeKey.parameterId, key: frame },
                        };
                        kernel.executeInput(documentRevision, frame.time === activeFrame.time
                            ? [set]
                            : [
                                {
                                    type: 'motion.keys',
                                    motionId: id,
                                    edit: { action: 'delete', selection: [activeKey] },
                                },
                                set,
                            ]);
                        setCross([{ parameterId: activeKey.parameterId, time: frame.time }]);
                        setError('');
                    }
                    catch (cause) {
                        setError(String(cause));
                    }
                }}/>)}
          {cross.length > 1 && (<div className="animation-key-inspector">
              <output>{tr('Timeline keys selected', { count: cross.length })}</output>
              <label>
                插值
                <select aria-label="所选帧插值" value={modes.size === 1 ? selectedFrames[0]!.interpolation : ''} onChange={(e) => run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: {
                            action: 'interpolation',
                            selection: cross,
                            interpolation: e.target.value,
                        },
                    },
                ])}>
                  <option disabled value="">
                    混合
                  </option>
                  {Object.entries(interpolationLabels).map(([id, label]) => (<option key={id} value={id}>
                      {label}
                    </option>))}
                </select>
              </label>
              {selectionActions}
            </div>)}
          <details className="animation-details">
            <summary>{tr('Clip settings and precise editing')}</summary>
            <div className="animation-precision">
              <fieldset>
                <legend>当前轨道</legend>
                <div className="animation-settings-row">
                  <label>
                    时间 (s)
                    <input aria-label={tr('Keyframe time')} type="number" min={0} max={motion.duration} step={1 / (motion.fps ?? 30)} value={time} onChange={(e) => setTime(e.target.valueAsNumber)}/>
                  </label>
                  <label>
                    数值
                    <input aria-label={tr('Keyframe value')} type="number" step="any" value={value} onChange={(e) => setValue(e.target.valueAsNumber)}/>
                  </label>
                  <label>
                    插值
                    <select aria-label="关键帧插值" disabled={selected === null} value={curve?.keys.find((k) => k.time === selected)?.interpolation ?? 'linear'} onChange={(e) => run([
                {
                    type: 'motion.keys',
                    motionId: id,
                    edit: {
                        action: 'interpolation',
                        selection: [{ parameterId: track, time: selected }],
                        interpolation: e.target.value,
                    },
                },
            ])}>
                      {(['linear', 'stepped', 'inverse-stepped', 'bezier'] as const).map((v) => (<option key={v} value={v}>
                          {interpolationLabels[v]}
                        </option>))}
                    </select>
                  </label>
                  <button disabled={selected === null || !track} onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: {
                            action: 'delete',
                            selection: [{ parameterId: track, time: selected }],
                        },
                    },
                ]);
                setSelected(null);
            }}>
                    删除选中关键帧
                  </button>
                </div>
                <div className="animation-settings-row">
                  <button onClick={() => run([
                {
                    type: 'motion.keys',
                    motionId: id,
                    edit: {
                        action: 'autoKey',
                        values: { [track]: value },
                        initialValues: {
                            [track]: doc.parameters.find((p) => p.id === track)?.defaultValue ?? 0,
                        },
                        time,
                    },
                },
            ])}>
                    自动记录当前参数
                  </button>
                  <button disabled={!track} onClick={() => {
                try {
                    const values = Object.fromEntries(doc.parameters.map((p) => [
                        p.id,
                        interaction.state.parameters[p.id] ?? p.defaultValue,
                    ]));
                    run([recordPoseCommand(doc, id, time, values, {}, [track])]);
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
                    录制当前预览到所选轨道
                  </button>
                </div>
                <label>
                  游标
                  <input aria-label="动画时间游标" step={1 / (motion.fps ?? 30)} type="range" min="0" max={motion.duration} value={time} onChange={(e) => seek(Number(e.target.value))}/>
                </label>
                <svg aria-label="动画关键帧时间轴" ref={measureStrip} style={{ width: '100%', height: 64, touchAction: 'none' }} tabIndex={0} onKeyDown={(e) => {
                if (e.key === 'Escape')
                    cancel();
            }} onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerMove={(e) => {
                const d = drag.current;
                if (!d)
                    return;
                const raw = d.time + (((e.clientX - d.x) / d.width) * 600) / d.scale;
                const at = Math.max(0, Math.min(motion.duration, snapToFrames
                    ? Math.round(raw * (motion.fps ?? 30)) / (motion.fps ?? 30)
                    : raw));
                try {
                    d.draft.update([
                        {
                            type: 'motion.keys',
                            motionId: id,
                            edit: {
                                action: 'move',
                                selection: d.selection.map((time) => ({ parameterId: track, time })),
                                deltaTime: at - d.time,
                                deltaValue: 0,
                                snap: 0,
                            },
                        },
                    ]);
                    setPreview(at);
                }
                catch (e) {
                    cancel();
                    setError(String(e));
                }
            }} onPointerUp={() => {
                const d = drag.current;
                if (!d)
                    return;
                drag.current = null;
                try {
                    if (preview !== null && preview !== d.time) {
                        d.draft.commit();
                        const min = Math.min(...d.selection), max = Math.max(...d.selection);
                        const shift = Math.max(-min, Math.min(motion.duration - max, preview - d.time));
                        setMulti(d.selection.map((t) => t + shift));
                        setSelected(d.time + shift);
                        setTime(preview);
                    }
                    else
                        d.draft.cancel();
                }
                catch (e) {
                    setError(String(e));
                }
                setPreview(null);
            }}>
                  <line x1="0" y1="32" x2={stripWidth} y2="32" stroke="gray"/>
                  {curve?.keys.map((k: MotionKey) => (<path key={k.time} aria-label={`关键帧 ${track} ${k.time}`} role="button" tabIndex={0} {...keyGlyph(k.interpolation, (stripWidth / 600) *
                timelineX(viewport, preview !== null && drag.current?.selection.includes(k.time)
                    ? k.time +
                        Math.max(-Math.min(...drag.current.selection), Math.min(motion.duration - Math.max(...drag.current.selection), preview - drag.current.time))
                    : k.time), 32, multi.includes(k.time) || selected === k.time)} onPointerDown={(e) => {
                    setPlaying(false);
                    e.preventDefault();
                    const isSelected = multi.includes(k.time);
                    const selection = e.ctrlKey || e.metaKey
                        ? isSelected
                            ? multi.filter((t) => t !== k.time)
                            : [...multi, k.time]
                        : e.shiftKey
                            ? [...new Set([...multi, k.time])]
                            : isSelected
                                ? multi
                                : [k.time];
                    setMulti(selection);
                    if (e.ctrlKey || e.metaKey || e.shiftKey) {
                        setSelected(selection.includes(k.time) ? k.time : null);
                        setTime(k.time);
                        setValue(k.value);
                        return;
                    }
                    const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
                    setSelected(k.time);
                    setTime(k.time);
                    setValue(k.value);
                    drag.current = {
                        draft: new EditDraft(kernel),
                        x: e.clientX,
                        time: k.time,
                        width: rect.width,
                        scale: viewport.pxPerSecond,
                        selection,
                    };
                    e.currentTarget.ownerSVGElement!.focus();
                    e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId);
                }}/>))}
                </svg>
              </fieldset>
              <fieldset>
                <legend>时间轴视图</legend>
                <div className="animation-settings-row">
                  <button onClick={() => {
                cancel();
                setViewport(fitTimeline(motion.duration, 600));
            }}>
                    适配动画时间轴
                  </button>
                  <button onClick={() => {
                cancel();
                setViewport((v) => panTimeline(v, -100));
            }}>
                    时间轴向前平移
                  </button>
                  <button onClick={() => {
                cancel();
                setViewport((v) => panTimeline(v, 100));
            }}>
                    时间轴向后平移
                  </button>
                </div>
                <div className="animation-settings-row">
                  <button onClick={() => {
                cancel();
                setViewport((v) => zoomTimeline(v, 1.5, 300));
            }}>
                    放大动画时间轴
                  </button>
                  <button onClick={() => {
                cancel();
                setViewport((v) => zoomTimeline(v, 1 / 1.5, 300));
            }}>
                    缩小动画时间轴
                  </button>
                </div>
                <output aria-label="时间轴范围">
                  可见范围 {viewport.startTime.toFixed(2)} –{' '}
                  {(viewport.startTime + 600 / viewport.pxPerSecond).toFixed(2)} s
                </output>
              </fieldset>
              <fieldset>
                <legend>缩放与简化</legend>
                <div className="animation-settings-row">
                  <label>
                    时间缩放
                    <input aria-label="关键帧时间缩放" type="number" value={timeScale} onChange={(e) => setTimeScale(Number(e.target.value))}/>
                  </label>
                  <label>
                    值缩放
                    <input aria-label="关键帧值缩放" type="number" value={valueScale} onChange={(e) => setValueScale(Number(e.target.value))}/>
                  </label>
                  <button onClick={() => {
                const selection = cross.length
                    ? cross
                    : multi.map((time) => ({ parameterId: track, time }));
                const edit: MotionKeyEdit = {
                    action: 'scale',
                    selection,
                    anchorTime: time,
                    anchorValue: value,
                    timeScale,
                    valueScale,
                };
                run([{ type: 'motion.keys', motionId: id, edit }]);
                setMulti([]);
                setCross([]);
            }}>
                    缩放选中关键帧
                  </button>
                </div>
                <div className="animation-settings-row">
                  <label>
                    简化容差
                    <input aria-label="曲线简化容差" type="number" min="0" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))}/>
                  </label>
                  <button onClick={() => run([
                {
                    type: 'motion.keys',
                    motionId: id,
                    edit: { action: 'simplify', parameterIds: [track], tolerance },
                },
            ])}>
                    简化当前曲线
                  </button>
                </div>
              </fieldset>
              <fieldset>
                <legend>时间量化</legend>
                <div className="animation-settings-row">
                  <label>
                    时间量化间隔
                    <input aria-label="时间量化间隔" type="number" min="0.0001" value={snap} onChange={(e) => setSnap(Number(e.target.value))}/>
                  </label>
                  <button onClick={() => setSnap(1 / (motion.fps ?? 30))}>
                    按动画 FPS 设置吸附
                  </button>
                </div>
                <div className="animation-settings-row">
                  <button onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: {
                            action: 'move',
                            selection: cross.length
                                ? cross
                                : multi.map((time) => ({ parameterId: track, time })),
                            deltaTime: 0,
                            deltaValue: 0,
                            snap,
                        },
                    },
                ]);
                setMulti([]);
                setCross([]);
            }}>
                    量化选中关键帧
                  </button>
                </div>
              </fieldset>
              <fieldset aria-label="关键帧多选">
                <legend>当前轨道关键帧多选</legend>
                <div className="animation-settings-row">
                  <button onClick={() => setMulti(curve?.keys.map((k) => k.time) ?? [])}>
                    全选轨道关键帧
                  </button>
                  <button onClick={() => setMulti([])}>清空关键帧多选</button>
                </div>
                <div className="animation-settings-row">
                  {curve?.keys.map((k) => (<label key={k.time}>
                      <input type="checkbox" aria-label={`多选关键帧 ${track} ${k.time}`} checked={multi.includes(k.time)} onChange={(e) => setMulti((v) => e.target.checked ? [...v, k.time] : v.filter((t) => t !== k.time))}/>
                      {k.time}
                    </label>))}
                </div>
                <div className="animation-settings-row">
                  <button disabled={!multi.length} onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: {
                            action: 'delete',
                            selection: multi.map((time) => ({ parameterId: track, time })),
                        },
                    },
                ]);
                setMulti([]);
                setSelected(null);
            }}>
                    删除多选关键帧
                  </button>
                  <button disabled={!multi.length} onClick={() => run([
                {
                    type: 'motion.keys',
                    motionId: id,
                    edit: {
                        action: 'interpolation',
                        selection: multi.map((time) => ({ parameterId: track, time })),
                        interpolation: 'linear',
                    },
                },
            ])}>
                    多选设为线性
                  </button>
                </div>
              </fieldset>
              <fieldset aria-label="动画轨道列表">
                <legend>轨道与跨轨道选择</legend>
                <label>
                  筛选
                  <input aria-label="筛选动画轨道" value={query} onChange={(e) => setQuery(e.target.value)}/>
                </label>
                <div className="animation-track-picker">
                  {motion.curves
                .filter((c) => (doc.parameters.find((p) => p.id === c.parameterId)?.name ?? c.parameterId)
                .toLowerCase()
                .includes(query.toLowerCase()))
                .map((c) => (<fieldset key={c.parameterId} aria-label={`轨道 ${c.parameterId}`}>
                        <button onClick={() => {
                    cancel();
                    setTrack(c.parameterId);
                    setSelected(null);
                }}>
                          {doc.parameters.find((p) => p.id === c.parameterId)?.name ??
                    c.parameterId}
                        </button>
                        {c.keys.map((k) => (<label key={k.time}>
                            <input type="checkbox" aria-label={`跨轨道关键帧 ${c.parameterId} ${k.time}`} checked={cross.some((r) => r.parameterId === c.parameterId && r.time === k.time)} onChange={(e) => setCross((refs) => e.target.checked
                        ? [...refs, { parameterId: c.parameterId, time: k.time }]
                        : refs.filter((r) => r.parameterId !== c.parameterId || r.time !== k.time))}/>
                            {k.time}
                          </label>))}
                      </fieldset>))}
                </div>
                <div className="animation-settings-row">
                  <label>
                    偏移 (s)
                    <input type="number" step="any" aria-label="跨轨道时间偏移" value={offset} onChange={(e) => setOffset(e.target.valueAsNumber)}/>
                  </label>
                  <button disabled={!cross.length} onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: {
                            action: 'move',
                            selection: cross,
                            deltaTime: offset,
                            deltaValue: 0,
                            snap: 0,
                        },
                    },
                ]);
                setCross([]);
            }}>
                    移动跨轨道关键帧
                  </button>
                  <button disabled={!cross.length} onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: { action: 'delete', selection: cross },
                    },
                ]);
                setCross([]);
            }}>
                    删除跨轨道关键帧
                  </button>
                  <button onClick={() => setCross([])}>清空跨轨道选择</button>
                </div>
                <div className="animation-settings-row">
                  <button disabled={!cross.length && !multi.length} onClick={() => setClipboard(copyMotionKeys(motion, cross.length
                ? cross
                : multi.map((time) => ({ parameterId: track, time }))))}>
                    复制关键帧
                  </button>
                  <button disabled={!clipboard.length} onClick={() => {
                try {
                    kernel.executeInput(kernel.inspect().revision, [
                        {
                            type: 'motion.keys',
                            motionId: id,
                            edit: { action: 'paste', keys: clipboard, at: time, valueOffset: 0 },
                        },
                    ]);
                    setError('');
                    selectPastedKeys();
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
                    粘贴关键帧到游标
                  </button>
                </div>
              </fieldset>
            </div>
          </details>
        </>) : hasMotions ? (<div className="animation-empty">
          <strong>轨道</strong>
          <span>选择或创建动画后开始编辑时间轴</span>
        </div>) : null}
    </section>);
}
