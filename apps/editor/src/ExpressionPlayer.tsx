import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DockPanelVisible } from './DockWorkspace';
import type { EditorSession } from '../../../packages/edit/src/session';
import type { EditorDocument } from '../../../packages/model/src/document';
import { expressionValues, type Expression } from '../../../packages/model/src/expression';
import { sampleAnimationComposite, type ExpressionLayer, } from '../../../packages/eval/src/expression-timeline';
import type { MotionLayer } from '../../../packages/eval/src/motion';
import { InfoTip } from './InfoTip';
import { tr } from './i18n';
type Interval = Required<ExpressionLayer>;
function stoppedAt(layers: Interval[], at: number) {
    return layers.filter((l) => l.start <= at).map((l) => ({ ...l, stop: Math.min(at, l.stop) }));
}
type PlayerProps = {
    doc: EditorDocument;
    session: EditorSession | null;
    expression: Expression;
    onApply?: (weight: number) => void;
};
const precise = (value: number) => Number(value.toFixed(6));
function ExpressionLayers({ list, layers, change, }: {
    list: readonly Expression[];
    layers: Interval[];
    change: (layers: Interval[]) => void;
}) {
    const [index, setIndex] = useState(0);
    const layer = layers[index] ?? layers[0];
    return (<>
      <select aria-label={tr('Add expression layer')} value="" disabled={layers.length >= 63} onChange={(e) => {
            setIndex(layers.length);
            change([...layers, { expressionId: e.target.value, start: 0, stop: 1 }]);
        }}>
        <option disabled value="">
          {tr('Add expression layer')}
        </option>
        {list.map((e) => (<option key={e.id} value={e.id}>
            {e.name} · {e.id}
          </option>))}
      </select>
      {layer && (<>
          <select aria-label={tr('Expression layers')} value={index} onChange={(e) => setIndex(Number(e.target.value))}>
            {layers.map((item, i) => (<option key={i} value={i}>
                {i + 1} · {item.expressionId} · {item.start} – {item.stop} s
              </option>))}
          </select>
          <div className="expr-bar expr-entry">
            {(['start', 'stop'] as const).map((field) => (<label key={field}>
                {tr(field === 'start' ? 'Layer start time' : 'Layer stop time')}
                <input type="number" min={0} step="any" value={layer[field]} onChange={(e) => change(layers.map((item) => item === layer ? { ...item, [field]: Number(e.target.value) } : item))}/>
              </label>))}
            <button type="button" aria-label={tr('Remove expression layer')} onClick={() => {
                setIndex(Math.max(0, index - 1));
                change(layers.filter((item) => item !== layer));
            }}>
              {tr('Remove entry')}
            </button>
          </div>
        </>)}
    </>);
}
export function ExpressionPlayer({ doc, session, expression, onApply }: PlayerProps) {
    const [weight, setWeight] = useState(1);
    const [mode, setMode] = useState<'idle' | 'preview' | 'playing' | 'fading'>('idle');
    const [error, setError] = useState('');
    const [time, setTime] = useState(0);
    const [stop, setStop] = useState(1);
    const [stopped, setStopped] = useState<number>();
    const [layers, setLayers] = useState<Interval[]>([]);
    const [motion, setMotion] = useState<Omit<MotionLayer, 'time'>>({
        motionId: '',
        mode: 'override',
        weight: 1,
    });
    const [result, setResult] = useState<Record<string, number>>();
    const pose = useRef<ReturnType<EditorSession['previewPose']> | undefined>(undefined);
    const base = useRef<Readonly<Record<string, number>> | undefined>(undefined);
    const frame = useRef(0);
    const manualStop = useRef<(() => void) | undefined>(undefined);
    const visible = useContext(DockPanelVisible);
    const playing = mode === 'playing' || mode === 'fading';
    const list = doc.authoring?.expressions ?? [];
    const motions = doc.authoring?.motions ?? [];
    const invalid = !Number.isFinite(stop) || stop < 0 || layers.some((l) => l.start < 0 || l.stop < l.start);
    const invalidWeight = motion.motionId !== '' && (motion.weight < 0 || motion.weight > 1);
    const release = useCallback(() => {
        cancelAnimationFrame(frame.current);
        const active = pose.current;
        pose.current = undefined;
        base.current = undefined;
        manualStop.current = undefined;
        active?.close();
        setMode('idle');
    }, []);
    useEffect(() => {
        const off = session?.subscribe(() => {
            if (pose.current && !pose.current.active())
                release();
        });
        return () => {
            off?.();
            release();
        };
    }, [session, release]);
    useEffect(() => {
        if (!visible)
            release();
    }, [visible, release]);
    useEffect(() => {
        setResult(undefined);
        setError('');
        setLayers((old) => old.filter((l) => doc.authoring?.expressions?.some((e) => e.id === l.expressionId)));
        setMotion((old) => doc.authoring?.motions?.some((m) => m.id === old.motionId) ? old : { ...old, motionId: '' });
    }, [doc]);
    useEffect(() => {
        setStopped(undefined);
        setResult(undefined);
    }, [layers, stop, motion]);
    useEffect(() => {
        if (mode !== 'preview' || !session)
            return;
        try {
            const { parameters, time } = session.inspect();
            const values = expressionValues(doc, expression, {}, weight);
            base.current ??= parameters;
            const next = { ...base.current };
            for (const p of expression.parameters)
                next[p.parameterId] = values[p.parameterId]!;
            if (pose.current)
                pose.current.update({ parameters: next, time });
            else
                pose.current = session.previewPose({ parameters: next, time });
        }
        catch {
            release();
            setError(tr('Expression preview failed'));
        }
    }, [doc, expression, weight, mode, session, release]);
    const intervals = (): Interval[] => [{ expressionId: expression.id, start: 0, stop }, ...layers];
    const evaluate = (at: number, active: Interval[]) => sampleAnimationComposite(doc, at, active, motion.motionId ? [{ ...motion, time: at }] : []);
    const sample = () => {
        try {
            setResult(evaluate(time, stopped === undefined ? intervals() : stoppedAt(intervals(), stopped)));
            setError('');
        }
        catch {
            setResult(undefined);
            setError(tr('Expression preview failed'));
        }
    };
    const play = () => {
        if (!session || invalid || invalidWeight)
            return;
        release();
        setError('');
        setMode('playing');
        setStopped(undefined);
        const started = performance.now();
        let active = intervals();
        const finishTime = () => Math.max(0, ...active.map((l) => l.stop + (list.find((e) => e.id === l.expressionId)?.fadeOut ?? 0)));
        let end = finishTime();
        manualStop.current = () => {
            const at = Math.max(0, (performance.now() - started) / 1000);
            active = stoppedAt(active, at);
            setStopped(at);
            end = finishTime();
            setMode('fading');
        };
        const tick = (now: number) => {
            try {
                const at = Math.min(end, Math.max(0, (now - started) / 1000));
                const parameters = evaluate(at, active);
                setTime(precise(at));
                setResult(parameters);
                if (at >= end) {
                    release();
                    return;
                }
                if (pose.current)
                    pose.current.update({ parameters, time: at });
                else
                    pose.current = session.previewPose({ parameters, time: at });
                frame.current = requestAnimationFrame(tick);
            }
            catch {
                release();
                setError(tr('Expression preview failed'));
            }
        };
        tick(started);
    };
    return (<div className="expr-group">
      <div className="expr-bar">
        <label className="expr-strength">
          {tr('Expression strength')}
          <input type="range" min={0} max={1} step={0.01} disabled={playing} value={weight} onChange={(e) => setWeight(e.target.valueAsNumber)}/>
          <span>{Math.round(weight * 100)}%</span>
        </label>
        <InfoTip text={tr('Expression apply help')}/>
      </div>
      <div className="expr-bar">
        <button type="button" disabled={playing || !session} aria-pressed={mode === 'preview'} aria-label={tr('Preview expression')} onClick={() => {
            setError('');
            if (mode === 'preview')
                release();
            else
                setMode('preview');
        }}>
          {tr(mode === 'preview' ? 'End preview' : 'Preview expression')}
        </button>
        {onApply && (<button type="button" className="expr-primary" disabled={playing || !weight || !expression.parameters.length} onClick={() => onApply(weight)}>
            {tr('Apply to defaults')}
          </button>)}
      </div>
      {onApply && (<>
          <div className="expr-bar expr-play">
            <button type="button" aria-label={tr('Continuous expression playback')} disabled={!session || invalid || invalidWeight || mode === 'fading'} onClick={() => (playing ? manualStop.current?.() : play())}>
              {tr(mode === 'fading' ? 'Fading out' : playing ? 'Stop' : 'Play')}
            </button>
            <label>
              {tr('Expression stop seconds')}
              <input aria-label={tr('Expression stop time')} type="number" min={0} step="any" disabled={playing} value={stop} onChange={(e) => {
                setResult(undefined);
                setStop(Number(e.target.value));
            }}/>
            </label>
            <output aria-label={tr('Expression playback state')}>
              {playing ? time.toFixed(2) + ' s' : tr('Stopped playback')}
            </output>
          </div>
          <details>
            <summary>{tr('Composite sampling')}</summary>
            {stopped !== undefined && (<p className="expr-meta">{tr('Sampling manual stop', { time: precise(stopped) })}</p>)}
            <fieldset disabled={playing} className="expr-sampling" onChange={() => setResult(undefined)}>
              <label>
                {tr('Base motion')}
                <select aria-label={tr('Expression base motion')} value={motion.motionId} onChange={(e) => setMotion({ ...motion, motionId: e.target.value })}>
                  <option value="">{tr('Default pose')}</option>
                  {motions.map((m) => (<option key={m.id} value={m.id}>
                      {m.name}
                    </option>))}
                </select>
              </label>
              {motion.motionId && (<div className="expr-fields">
                  <label>
                    {tr('Motion mixing')}
                    <select value={motion.mode} onChange={(e) => setMotion({ ...motion, mode: e.target.value as MotionLayer['mode'] })}>
                      <option value="override">{tr('Expression overwrite')}</option>
                      <option value="additive">{tr('Expression add')}</option>
                    </select>
                  </label>
                  <label>
                    {tr('Motion weight')}
                    <input type="number" min={0} max={1} step="any" value={motion.weight} onChange={(e) => setMotion({ ...motion, weight: Number(e.target.value) })}/>
                  </label>
                </div>)}
              <ExpressionLayers list={list} layers={layers} change={setLayers}/>
              <div className="expr-bar">
                <label>
                  {tr('Sample seconds')}
                  <input aria-label={tr('Expression sample time')} type="number" min={0} step="any" value={time} onChange={(e) => setTime(Number(e.target.value))}/>
                </label>
                <button type="button" disabled={invalid || invalidWeight || time < 0} onClick={sample}>
                  {tr('Sample expression composite')}
                </button>
              </div>
            </fieldset>
            {result && (<div className="expr-result" role="table" aria-label={tr('Expression sample result')}>
                {Object.entries(result).map(([id, value]) => (<div key={id} role="row">
                    <span role="rowheader">{id}</span>
                    <span role="cell">{precise(value)}</span>
                  </div>))}
              </div>)}
          </details>
        </>)}
      {invalidWeight && <div role="alert">{tr('Invalid expression motion weight')}</div>}
      {(error || invalid) && (<div role="alert">{invalid ? tr('Invalid expression interval') : error}</div>)}
    </div>);
}
