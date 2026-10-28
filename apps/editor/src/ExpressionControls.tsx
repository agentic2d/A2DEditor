import { tr } from './i18n';
import { useEffect, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { executeExpressionTool } from '../../../packages/edit/src/expression-tool';
export function ExpressionControls({ kernel }: {
    kernel: EditorKernel;
}) {
    const [snapshot, setSnapshot] = useState(() => kernel.inspect());
    useEffect(() => kernel.subscribe(() => setSnapshot(kernel.inspect())), [kernel]);
    const [id, setId] = useState('expression');
    const [name, setName] = useState('Expression');
    const [json, setJson] = useState('');
    const [error, setError] = useState('');
    const run = (request: Record<string, unknown>) => {
        try {
            const result = executeExpressionTool(kernel, {
                request: {
                    ...request,
                    ...(!['list', 'get', 'export'].includes(String(request.mode))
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
    return (<section aria-label={tr('Expressions')}>
      <h3>{tr('Expressions')}</h3>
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
      {error && <p role="alert">{error}</p>}
    </section>);
}
