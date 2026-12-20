import { TimelineKeyInspector } from './TimelineKeyInspector';
import { tr } from './i18n';
import './animation-workspace.css';
import { recordPoseCommand } from '../../../packages/edit/src/record-pose';
import { resolveTimelineShortcut } from '../../../packages/edit/src/shortcut-registry';
import { useShortcuts } from './ShortcutSettings';
import { MotionCurveEditor } from './MotionCurveEditor';
import { copyMotionKeys } from '../../../packages/edit/src/motion-key-edits';
import { MotionDopesheet } from './MotionDopesheet';
import { fitTimeline, zoomTimeline, panTimeline, timelineX, } from '../../../packages/edit/src/timeline-viewport';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { MotionKeyEdit } from '../../../packages/edit/src/motion-key-edits';
import type { MotionKey } from '../../../packages/model/src/motion';
import { sampleMotion } from '../../../packages/eval/src/motion';
import { EditDraft } from '../../../packages/edit/src/draft';
import type { useSession } from './useSession';
export function AnimationEditor({ kernel, document: doc, interaction, }: {
    kernel: EditorWorkspace;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const [id, setId] = useState(''), [track, setTrack] = useState(''), [time, setTime] = useState(0), [value, setValue] = useState(0), [selected, setSelected] = useState<number | null>(null), [error, setError] = useState('');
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
        interaction.session?.configureAutoKey(autoKey && motion ? { motionId: motion.id, time } : null);
        return () => interaction.session?.configureAutoKey(null);
    }, [interaction.session, autoKey, motion, time]);
    const activeKey = cross.length === 1 ? cross[0] : undefined;
    const activeCurve = motion?.curves.find((c) => c.parameterId === activeKey?.parameterId);
    const activeFrame = activeKey && activeCurve?.keys.find((key) => Math.abs(key.time - activeKey.time) < 1e-4);
    const curve = motion?.curves.find((c) => c.parameterId === track);
    const drag = useRef<{
        draft: EditDraft;
        x: number;
        time: number;
        width: number;
        scale: number;
        selection: number[];
    } | null>(null);
    const [preview, setPreview] = useState<number | null>(null);
    const documentRevision = kernel.inspect().revision;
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
    }, [id]);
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
        setCross((refs) => refs.filter((ref) => motion?.curves.some((c) => c.parameterId === ref.parameterId &&
            c.keys.some((k) => Math.abs(k.time - ref.time) < 1e-4))));
        setMulti((times) => times.filter((at) => motion?.curves
            .find((c) => c.parameterId === track)
            ?.keys.some((k) => Math.abs(k.time - at) < 1e-4)));
        if (motion && time > motion.duration)
            setTime(motion.duration);
    }, [motion, track]);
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
        let frame = 0;
        const tick = (now: number) => {
            const clock = playClock.current;
            if (!clock)
                return;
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
    }, [playing, motion?.id, motion?.duration, motion?.loop]);
    return (<section aria-label={tr('Animation editor')} tabIndex={0} onKeyDown={(event) => {
            if ((event.target as HTMLElement).matches('input,textarea,select'))
                return;
            if (!motion)
                return;
            if ((event.target as Element).closest('svg:not(.animation-key-grid):not(.animation-ruler)'))
                return;
            const action = resolveTimelineShortcut(keymap, event);
            const selection = cross.length
                ? cross
                : multi.map((time) => ({ parameterId: track, time }));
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
            <select aria-label={tr('Animation parameter track')} value={track} onChange={(e) => {
                setTrack(e.target.value);
                setSelected(null);
            }}>
              <option value="">选择参数</option>
              {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
                  {p.name ?? p.id}
                </option>))}
            </select>
            <button disabled={!track} onClick={() => run([
                {
                    type: 'motion.keys',
                    motionId: id,
                    edit: {
                        action: 'set',
                        parameterId: track,
                        key: {
                            time,
                            value,
                            interpolation: 'linear',
                            outHandle: [1 / 3, 0],
                            inHandle: [1 / 3, 0],
                        },
                    },
                },
            ])}>
              {tr('Write keyframe')}
            </button>
            <output aria-label="动画播放状态" className="animation-clock">
              {playing ? 'playing' : 'paused'}
            </output>
            <span className="animation-clock">
              {Number.isFinite(time) ? time.toFixed(2) : '—'} s
            </span>
          </>)}
      </div>
      {motion ? (<>
          <MotionDopesheet playhead={time} onSeek={(at) => {
                setPlaying(false);
                seek(at);
            }} activeTrack={track} onTrack={(id) => {
                setTrack(id);
                setSelected(null);
            }} trackName={(id) => doc.parameters.find((parameter) => parameter.id === id)?.name ?? id} fps={snapToFrames ? (motion.fps ?? 30) : undefined} onAuthoringStart={() => setPlaying(false)} kernel={kernel} motion={motion} viewport={viewport} selection={cross} onSelection={setCross}/>
          {activeKey && activeFrame && (<TimelineKeyInspector key={JSON.stringify([id, activeKey.parameterId, activeFrame])} name={doc.parameters.find((p) => p.id === activeKey.parameterId)?.name ??
                    activeKey.parameterId} frame={activeFrame} duration={motion.duration} onApply={(frame) => {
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
          {cross.length > 1 && (<output>{tr('Timeline keys selected', { count: cross.length })}</output>)}
          <details className="animation-details">
            <summary>曲线编辑</summary>
            <MotionCurveEditor onAuthoringStart={() => setPlaying(false)} onViewportChange={setViewport} kernel={kernel} document={doc} motion={motion} parameterId={track} viewport={viewport}/>
          </details>
          <details className="animation-details">
            <summary>{tr('Clip settings and precise editing')}</summary>
            <button onClick={() => {
                try {
                    const ids = motion.curves.map((curve) => curve.parameterId);
                    const values = Object.fromEntries(doc.parameters.map((p) => [
                        p.id,
                        interaction.state.parameters[p.id] ?? p.defaultValue,
                    ]));
                    const command = recordPoseCommand(doc, id, time, values, {}, ids);
                    if (command.type !== 'motion.keys')
                        return;
                    kernel.executeInput(kernel.inspect().revision, [
                        {
                            ...command,
                            edit: {
                                action: 'pose',
                                values: Object.fromEntries(ids.map((id) => [id, values[id]!])),
                                time,
                            },
                        },
                    ]);
                    setPlaying(false);
                    setError('');
                    setCross(ids.map((parameterId) => ({ parameterId, time })));
                    setMulti([]);
                }
                catch (e) {
                    setError(String(e));
                }
            }} disabled={!motion.curves.length}>
              录制当前姿态到全部已有轨道
            </button>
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
              拖动按帧吸附
            </label>
            <button onClick={() => setSnap(1 / (motion.fps ?? 30))}>按动画 FPS 设置吸附</button>
            <label>
              动画 FPS
              <input aria-label="动画 FPS" type="number" min={1} max={120} defaultValue={motion.fps ?? 30} key={`${id}:${motion.fps}`} onBlur={(e) => {
                const fps = Number(e.target.value);
                if (fps === (motion.fps ?? 30))
                    return;
                run([{ type: 'motion.put', motion: { ...motion, fps } }]);
            }}/>
            </label>
            <label>
              动画时长
              <input aria-label="动画时长" type="number" min="0.001" max="3600" value={duration} onChange={(e) => setDuration(Number(e.target.value))}/>
            </label>
            <button onClick={() => {
                run([
                    { type: 'motion.keys', motionId: id, edit: { action: 'duration', duration } },
                ]);
                setTime(Math.min(time, duration));
                setMulti([]);
                setCross([]);
            }}>
              设置动画时长
            </button>
            <fieldset aria-label="动画轨道列表">
              <legend>轨道与跨轨道选择</legend>
              <input aria-label="筛选动画轨道" value={query} onChange={(e) => setQuery(e.target.value)}/>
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
                      {doc.parameters.find((p) => p.id === c.parameterId)?.name ?? c.parameterId}
                    </button>
                    {c.keys.map((k) => (<label key={k.time}>
                        <input type="checkbox" aria-label={`跨轨道关键帧 ${c.parameterId} ${k.time}`} checked={cross.some((r) => r.parameterId === c.parameterId && r.time === k.time)} onChange={(e) => setCross((refs) => e.target.checked
                        ? [...refs, { parameterId: c.parameterId, time: k.time }]
                        : refs.filter((r) => r.parameterId !== c.parameterId || r.time !== k.time))}/>
                        {k.time}
                      </label>))}
                  </fieldset>))}
              <input type="number" step="any" aria-label="跨轨道时间偏移" value={offset} onChange={(e) => setOffset(e.target.valueAsNumber)}/>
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
              <button disabled={!cross.length && !multi.length} onClick={() => setClipboard(copyMotionKeys(motion, cross.length ? cross : multi.map((time) => ({ parameterId: track, time }))))}>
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
            </fieldset>
            <input aria-label="动画时间游标" step={1 / (motion.fps ?? 30)} type="range" min="0" max={motion.duration} value={time} onChange={(e) => seek(Number(e.target.value))}/>
            <input aria-label={tr('Keyframe time')} type="number" min={0} max={motion.duration} step={1 / (motion.fps ?? 30)} value={time} onChange={(e) => setTime(e.target.valueAsNumber)}/>
            <input aria-label={tr('Keyframe value')} type="number" step="any" value={value} onChange={(e) => setValue(e.target.valueAsNumber)}/>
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
            <label>
              时间量化间隔
              <input aria-label="时间量化间隔" type="number" min="0.0001" value={snap} onChange={(e) => setSnap(Number(e.target.value))}/>
            </label>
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

            <button disabled={selected === null || !track} onClick={() => {
                run([
                    {
                        type: 'motion.keys',
                        motionId: id,
                        edit: { action: 'delete', selection: [{ parameterId: track, time: selected }] },
                    },
                ]);
                setSelected(null);
            }}>
              删除选中关键帧
            </button>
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
              {['linear', 'stepped', 'inverse-stepped', 'bezier'].map((v) => (<option key={v}>{v}</option>))}
            </select>
            <div>
              <button onClick={() => {
                cancel();
                setViewport(fitTimeline(motion.duration, 600));
            }}>
                适配动画时间轴
              </button>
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
              <output aria-label="时间轴范围">
                {viewport.startTime.toFixed(3)} / {viewport.pxPerSecond.toFixed(3)}
              </output>
            </div>
            <fieldset aria-label="关键帧多选">
              <legend>当前轨道关键帧多选</legend>
              <button onClick={() => setMulti(curve?.keys.map((k) => k.time) ?? [])}>
                全选轨道关键帧
              </button>
              <button onClick={() => setMulti([])}>清空关键帧多选</button>
              {curve?.keys.map((k) => (<label key={k.time}>
                  <input type="checkbox" aria-label={`多选关键帧 ${track} ${k.time}`} checked={multi.includes(k.time)} onChange={(e) => setMulti((v) => e.target.checked ? [...v, k.time] : v.filter((t) => t !== k.time))}/>
                  {k.time}
                </label>))}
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
            </fieldset>
            <svg aria-label="动画关键帧时间轴" viewBox="0 0 600 64" style={{ width: '100%', height: 64, touchAction: 'none' }} tabIndex={0} onKeyDown={(e) => {
                if (e.key === 'Escape')
                    cancel();
            }} onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerMove={(e) => {
                const d = drag.current;
                if (!d)
                    return;
                const raw = d.time + (((e.clientX - d.x) / d.width) * 600) / d.scale;
                const at = Math.max(0, Math.min(motion.duration, snapToFrames ? Math.round(raw * (motion.fps ?? 30)) / (motion.fps ?? 30) : raw));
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
              <line x1="0" y1="32" x2="600" y2="32" stroke="gray"/>
              {curve?.keys.map((k: MotionKey) => (<circle key={k.time} aria-label={`关键帧 ${track} ${k.time}`} role="button" tabIndex={0} cx={timelineX(viewport, preview !== null && drag.current?.selection.includes(k.time)
                    ? k.time +
                        Math.max(-Math.min(...drag.current.selection), Math.min(motion.duration - Math.max(...drag.current.selection), preview - drag.current.time))
                    : k.time)} cy="32" r="7" fill={multi.includes(k.time) || selected === k.time ? 'orange' : '#69f'} onPointerDown={(e) => {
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
          </details>
        </>) : hasMotions ? (<div className="animation-empty">
          <strong>轨道</strong>
          <span>选择或创建动画后开始编辑时间轴</span>
        </div>) : null}
      {error && <p role="alert">{error}</p>}
    </section>);
}
