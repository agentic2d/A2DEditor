import type { useSession } from './useSession';
import { sampleAnimationComposite, type ExpressionLayer, } from '../../../packages/eval/src/expression-timeline';
import type { MotionLayer } from '../../../packages/eval/src/motion';
import type { EditorDocument } from '../../../packages/model/src/document';
import { standardExpressions } from '../../../packages/edit/src/expression-presets';
import type { Expression } from '../../../packages/model/src/expression';
import { tr } from './i18n';
import { useEffect, useRef, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { executeExpressionTool } from '../../../packages/edit/src/expression-tool';
export function ExpressionControls({ kernel, interaction, }: {
    kernel: EditorKernel;
    interaction?: ReturnType<typeof useSession>;
}) {
    const [snapshot, setSnapshot] = useState(() => kernel.inspect());
    useEffect(() => kernel.subscribe(() => setSnapshot(kernel.inspect())), [kernel]);
    const [id, setId] = useState('expression');
    const [name, setName] = useState('Expression');
    const [json, setJson] = useState('');
    const [error, setError] = useState('');
    const [playing, setPlaying] = useState(false);
    const clock = useRef(0);
    const manualStop = useRef<number | null>(null);
    const frame = useRef(0);
    const [sampleTime, setSampleTime] = useState(0);
    const [stopTime, setStopTime] = useState(1);
    const [previewMotion, setPreviewMotion] = useState('');
    const [sampleValues, setSampleValues] = useState<Record<string, number> | null>(null);
    const [editing, setEditing] = useState<Expression | null>(null);
    const composite = (document: EditorDocument, time: number, expressions: readonly ExpressionLayer[], motions: readonly MotionLayer[]): Record<string, number> => sampleAnimationComposite(document, time, expressions.map((layer) => {
        const expression = document.authoring?.expressions?.find((e) => e.id === layer.expressionId);
        return layer.stop !== undefined && time > layer.stop + (expression?.fadeOut ?? 0)
            ? { ...layer, stop: time }
            : layer;
    }), motions);
    const run = (request: Record<string, unknown>) => {
        try {
            const result = executeExpressionTool(kernel, {
                request: {
                    ...request,
                    ...(!['list', 'get', 'export', 'sample', 'presets'].includes(String(request.mode))
                        ? { state: snapshot.head }
                        : {}),
                },
            });
            setError('');
            return result;
        }
        catch (e) {
            setError(String(e));
            return undefined;
        }
    };
    const current = useRef({ snapshot, id, stopTime, previewMotion, interaction });
    current.current = { snapshot, id, stopTime, previewMotion, interaction };
    useEffect(() => {
        if (!playing)
            return;
        clock.current = performance.now();
        manualStop.current = null;
        const tick = (now: number) => {
            const { snapshot, id, stopTime, previewMotion, interaction } = current.current;
            const time = (now - clock.current) / 1000;
            try {
                setSampleTime(time);
                const parameters = composite(snapshot.document, time, [{ expressionId: id, start: 0, stop: manualStop.current ?? stopTime }], previewMotion ? [{ motionId: previewMotion, time, weight: 1, mode: 'override' }] : []);
                setSampleValues(parameters);
                const session = interaction?.session;
                if (session)
                    session.updatePreviewParameters(parameters, time);
                const expression = snapshot.document.authoring?.expressions?.find((e) => e.id === id);
                if (time >= (manualStop.current ?? stopTime) + (expression?.fadeOut ?? 0)) {
                    setPlaying(false);
                    return;
                }
                frame.current = requestAnimationFrame(tick);
            }
            catch (e) {
                setError(String(e));
                setPlaying(false);
            }
        };
        frame.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame.current);
    }, [playing]);
    return (<section aria-label={tr('Expressions')}>
      <h3>{tr('Expressions')}</h3>
      {standardExpressions(snapshot.document.parameters.map((p) => p.id)).map((expression) => (<button key={expression.id} onClick={() => run({ mode: 'put', expression })}>
          添加预设 {expression.name}
        </button>))}
      <button aria-label="持续播放表情" onClick={() => {
            if (playing)
                manualStop.current = (performance.now() - clock.current) / 1000;
            else
                setPlaying(true);
        }}>
        {playing ? '停止表情播放' : '播放表情到模型预览'}
      </button>
      <output aria-label="表情播放状态">{playing ? 'playing' : 'stopped'}</output>
      <fieldset aria-label="表情动画组合采样">
        <label>
          采样秒
          <input aria-label="表情采样时间" type="number" min="0" value={sampleTime} onChange={(e) => setSampleTime(Number(e.target.value))}/>
        </label>
        <label>
          停止秒
          <input aria-label="表情停止时间" type="number" min="0" value={stopTime} onChange={(e) => setStopTime(Number(e.target.value))}/>
        </label>
        <select aria-label="表情底层动画" value={previewMotion} onChange={(e) => setPreviewMotion(e.target.value)}>
          <option value="">默认姿态</option>
          {snapshot.document.authoring?.motions?.map((m) => (<option key={m.id} value={m.id}>
              {m.name}
            </option>))}
        </select>
        <button onClick={() => {
            try {
                const parameters = composite(snapshot.document, sampleTime, [{ expressionId: id, start: 0, stop: manualStop.current ?? stopTime }], previewMotion
                    ? [{ motionId: previewMotion, time: sampleTime, weight: 1, mode: 'override' }]
                    : []);
                setSampleValues(parameters);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
          采样表情动画组合
        </button>
        {sampleValues && (<output aria-label="表情组合采样结果">{JSON.stringify(sampleValues)}</output>)}
      </fieldset>
      {editing && (<fieldset aria-label="表情结构化编辑">
          <label>
            名称
            <input aria-label="编辑表情名称" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })}/>
          </label>
          <label>
            淡入
            <input aria-label="表情淡入" type="number" value={editing.fadeIn} onChange={(e) => setEditing({ ...editing, fadeIn: Number(e.target.value) })}/>
          </label>
          <label>
            淡出
            <input aria-label="表情淡出" type="number" value={editing.fadeOut} onChange={(e) => setEditing({ ...editing, fadeOut: Number(e.target.value) })}/>
          </label>
          {editing.parameters.map((parameter, index) => (<div key={parameter.parameterId}>
              <span>{parameter.parameterId}</span>
              <select aria-label={`表情混合 ${parameter.parameterId}`} value={parameter.blend} onChange={(e) => setEditing({
                    ...editing,
                    parameters: editing.parameters.map((p, i) => i === index
                        ? { ...p, blend: e.target.value as 'Add' | 'Multiply' | 'Overwrite' }
                        : p),
                })}>
                {['Add', 'Multiply', 'Overwrite'].map((b) => (<option key={b}>{b}</option>))}
              </select>
              <input aria-label={`表情值 ${parameter.parameterId}`} type="number" value={parameter.value} onChange={(e) => setEditing({
                    ...editing,
                    parameters: editing.parameters.map((p, i) => i === index ? { ...p, value: Number(e.target.value) } : p),
                })}/>
              <button onClick={() => setEditing({
                    ...editing,
                    parameters: editing.parameters.filter((_, i) => i !== index),
                })}>
                移除 {parameter.parameterId}
              </button>
            </div>))}
          <select aria-label="添加表情参数" value="" onChange={(e) => {
                const p = snapshot.document.parameters.find((p) => p.id === e.target.value);
                if (p)
                    setEditing({
                        ...editing,
                        parameters: [
                            ...editing.parameters,
                            { parameterId: p.id, blend: 'Overwrite', value: p.defaultValue },
                        ],
                    });
            }}>
            <option value="">选择参数</option>
            {snapshot.document.parameters
                .filter((p) => !editing.parameters.some((v) => v.parameterId === p.id))
                .map((p) => (<option key={p.id}>{p.id}</option>))}
          </select>
          <button onClick={() => {
                if (run({ mode: 'put', expression: editing }))
                    setEditing(null);
            }}>
            保存表情编辑
          </button>
          <button onClick={() => setEditing(null)}>取消表情编辑</button>
        </fieldset>)}
      <label>
        {tr('Expression ID')}
        <input value={id} onChange={(e) => setId(e.target.value)}/>
      </label>
      <label>
        {tr('Expression name')}
        <input value={name} onChange={(e) => setName(e.target.value)}/>
      </label>
      <button onClick={() => run({ mode: 'capture', id, name })}>{tr('Capture expression')}</button>
      <label>
        {tr('Expression exp3 JSON')}
        <textarea value={json} onChange={(e) => setJson(e.target.value)}/>
      </label>
      <label>
        {tr('Import exp3 file')}
        <input type="file" accept=".json" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f)
                return;
            if (f.size > 256000) {
                setError('Expression JSON budget');
                return;
            }
            try {
                setJson(await f.text());
            }
            catch (error) {
                setError(String(error));
            }
        }}/>
      </label>
      <button onClick={() => run({ mode: 'import', id, name, json })}>
        {tr('Import / replace expression')}
      </button>
      {(snapshot.document.authoring?.expressions ?? []).map((expression) => (<div key={expression.id}>
          <span>
            {expression.name} ({expression.id})
          </span>
          <button aria-label={`Apply expression ${expression.id}`} onClick={() => run({ mode: 'apply', id: expression.id, weight: 1 })}>
            {tr('Apply')}
          </button>
          <button aria-label={`Edit expression ${expression.id}`} onClick={() => {
                const result = run({ mode: 'export', id: expression.id }) as {
                    json: string;
                } | undefined;
                if (result) {
                    setId(expression.id);
                    setName(expression.name);
                    setJson(result.json);
                }
            }}>
            {tr('Edit JSON')}
          </button>
          <button aria-label={`Export expression ${expression.id}`} onClick={() => {
                const result = run({ mode: 'export', id: expression.id }) as {
                    json: string;
                } | undefined;
                if (!result)
                    return;
                const url = URL.createObjectURL(new Blob([result.json], { type: 'application/json' }));
                const a = document.createElement('a');
                a.href = url;
                a.download = 'expression.exp3.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 0);
            }}>
            {tr('Export exp3')}
          </button>
          <button aria-label={`Delete expression ${expression.id}`} onClick={() => run({ mode: 'remove', id: expression.id })}>
            {tr('Delete')}
          </button>
        </div>))}
      <p>
        Apply commits a blended pose over current defaults; repeated Add/Multiply applications
        accumulate. Undo restores the prior pose. Fade times are exported metadata, not a playback
        timer.
      </p>
      {(snapshot.document.authoring?.expressions ?? []).map((e) => (<button key={e.id} aria-label={`结构化编辑表情 ${e.id}`} onClick={() => setEditing(structuredClone(e))}>
          编辑 {e.name} 参数
        </button>))}
      {error && <p role="alert">{error}</p>}
    </section>);
}
