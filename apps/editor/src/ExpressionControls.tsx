import { useEffect, useMemo, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorSession } from '../../../packages/edit/src/session';
import type { WorkspaceSnapshot } from '../../../packages/edit/src/workspace';
import { executeExpressionTool } from '../../../packages/edit/src/expression-tool';
import { standardExpressions } from '../../../packages/edit/src/expression-presets';
import { captureExpression, type Expression } from '../../../packages/model/src/expression';
import { EditorDialog } from './EditorDialog';
import { ExpressionEditor, type ExpressionDraft } from './ExpressionEditor';
import { ExpressionPlayer } from './ExpressionPlayer';
import { InfoTip } from './InfoTip';
import { tr } from './i18n';
import './expression.css';
type Props = {
    kernel: EditorKernel;
    snapshot: WorkspaceSnapshot;
    session: EditorSession | null;
};
type Write = {
    mode: 'put';
    expression: Expression;
} | {
    mode: 'import';
    id: string;
    name: string;
    json: string;
} | {
    mode: 'remove';
    id: string;
} | {
    mode: 'apply';
    id: string;
    weight: number;
};
function newId(list: readonly Expression[], base = 'expression') {
    let id = base;
    for (let i = 2; list.some((e) => e.id === id); i++)
        id = base.slice(0, 250) + '-' + i;
    return id;
}
function downloadExpression(id: string, json: string) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = (id.replace(/[\\/:*?"<>|]/g, '_').slice(0, 80) || 'expression') + '.exp3.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 0);
}
export function ExpressionControls(props: Props) {
    const [generation, setGeneration] = useState(0);
    useEffect(() => props.kernel.subscribeChanges(({ kind }) => {
        if (kind === 'replace')
            setGeneration((n) => n + 1);
    }), [props.kernel]);
    return <ExpressionPanel key={generation} {...props}/>;
}
function ExpressionPanel({ kernel, snapshot, session }: Props) {
    const doc = snapshot.document;
    const list = doc.authoring?.expressions ?? [];
    const presets = useMemo(() => standardExpressions(doc.parameters.map((p) => p.id)), [doc]);
    const [presetId, setPresetId] = useState('');
    const preset = presets.find((e) => e.id === presetId) ?? presets[0];
    const [selection, setSelection] = useState('');
    const [query, setQuery] = useState('');
    const matches = list.filter((e) => (e.name + ' ' + e.id).toLowerCase().includes(query.trim().toLowerCase()));
    const current = matches.find((e) => e.id === selection) ?? matches[0];
    const [draft, setDraft] = useState<ExpressionDraft>();
    const [confirm, setConfirm] = useState<{
        request: Write;
        target: Expression;
        revision: number;
    }>();
    const [error, setError] = useState('');
    const [message, setMessage] = useState<{
        revision: number;
        text: string;
    }>();
    const clear = () => {
        setError('');
        setMessage(undefined);
    };
    const commit = (request: Write) => {
        clear();
        setConfirm(undefined);
        try {
            executeExpressionTool(kernel, { request: { ...request, state: snapshot.head } });
            setDraft(undefined);
            const id = request.mode === 'put' ? request.expression.id : request.id;
            if (request.mode === 'apply' && session && current) {
                const { parameters, time } = session.inspect();
                const remaining = { ...parameters };
                for (const p of current.parameters)
                    delete remaining[p.parameterId];
                if (Object.keys(remaining).length !== Object.keys(parameters).length)
                    session.updatePreviewParameters(remaining, time);
                setMessage({ revision: snapshot.revision + 1, text: tr('Expression applied to defaults') });
            }
            else if (request.mode === 'remove') {
                const index = matches.findIndex((e) => e.id === id);
                setSelection((matches[index + 1] ?? matches[index - 1])?.id ?? '');
                if (matches.length <= 1)
                    setQuery('');
            }
            else {
                setSelection(id);
                setQuery('');
            }
        }
        catch (e) {
            setError(tr('Expression operation failed: {error}', { error: String(e) }));
        }
    };
    const save = (expression: Expression, json?: string) => {
        const { id, name } = expression;
        const request: Write = json === undefined ? { mode: 'put', expression } : { mode: 'import', id, name, json };
        const target = list.find((item) => item.id === id);
        if (target && draft?.kind !== 'edit')
            setConfirm({ request, target, revision: snapshot.revision });
        else
            commit(request);
    };
    const action = (value: string) => {
        clear();
        const revision = snapshot.revision;
        const id = newId(list);
        const name = tr('Untitled expression');
        const blank = { id, name, fadeIn: 0.5, fadeOut: 0.5, parameters: [] };
        if (value === 'blank')
            setDraft({ kind: 'new', initial: blank, revision });
        if (value === 'current' || value === 'defaults') {
            const pose = value === 'current' ? session?.inspect().parameters : undefined;
            setDraft({ kind: 'new', initial: captureExpression(doc, id, name, pose), revision });
        }
        if (value === 'import')
            setDraft({ kind: 'json', initial: blank, json: '', revision });
        if (!current)
            return;
        if (value === 'copy') {
            setDraft({
                kind: 'new',
                initial: {
                    ...current,
                    id: newId(list, current.id.slice(0, 250) + '-copy'),
                    name: tr('Copy of {name}', { name: current.name }).slice(0, 256),
                },
                revision,
            });
        }
        if (value === 'edit')
            setDraft({ kind: 'edit', initial: current, revision });
        if (value === 'delete')
            setConfirm({ request: { mode: 'remove', id: current.id }, target: current, revision });
        if (value === 'json' || value === 'export') {
            try {
                const { json } = executeExpressionTool(kernel, {
                    request: { mode: 'export', id: current.id },
                }) as {
                    json: string;
                };
                if (value === 'export')
                    downloadExpression(current.id, json);
                else
                    setDraft({ kind: 'json', initial: current, json, revision });
            }
            catch (e) {
                setError(tr('Expression operation failed: {error}', { error: String(e) }));
            }
        }
    };
    const removing = confirm?.request.mode === 'remove';
    return (<section className="expression-panel" aria-label={tr('Expressions')}>
      {draft ? (<ExpressionEditor draft={draft} snapshot={snapshot} session={session} onCancel={() => {
                clear();
                setDraft(undefined);
            }} onSave={save}/>) : (<>
          <div className="expr-bar">
            <h3>
              {tr('Project expressions')} <span>{list.length}</span>
            </h3>
            <select aria-label={tr('New / import')} value="" onChange={(e) => action(e.target.value)}>
              <option value="" disabled>
                {tr('New / import')}
              </option>
              <option value="current" disabled={!session || doc.parameters.length > 256}>
                {tr('Capture current pose')}
              </option>
              <option value="defaults" disabled={doc.parameters.length > 256}>
                {tr('Capture default pose')}
              </option>
              <option value="blank">{tr('Blank expression')}</option>
              <option value="import">{tr('Import exp3')}</option>
            </select>
            <InfoTip text={tr('Expression panel help')}/>
          </div>
          {preset && (<div className="expr-bar expr-presets">
              <label>
                {tr('Standard presets')}
                <select aria-label={tr('Standard presets')} value={preset.id} onChange={(e) => setPresetId(e.target.value)}>
                  {presets.map((e) => (<option key={e.id} value={e.id}>
                      {e.name}
                    </option>))}
                </select>
              </label>
              <button type="button" aria-label={tr('Add preset')} onClick={() => save(preset)}>
                {tr('Add preset to list')}
              </button>
            </div>)}
          {(list.length > 8 || query) && (<input type="search" aria-label={tr('Search expressions')} placeholder={tr('Search expressions')} value={query} onChange={(e) => setQuery(e.target.value)}/>)}
          {current ? (<>
              <select className="expr-list" size={Math.max(3, Math.min(6, matches.length))} aria-label={tr('Expression list')} value={current.id} onChange={(e) => {
                    clear();
                    setSelection(e.target.value);
                }}>
                {matches.map((e) => (<option key={e.id} value={e.id} title={e.name + ' · ' + e.id}>
                    {e.name}
                    {e.name !== e.id && '  ·  ' + e.id}
                  </option>))}
              </select>
              <div className="expr-bar">
                <button type="button" onClick={() => action('edit')}>
                  {tr('Edit expression parameters')}
                </button>
                <select aria-label={tr('Expression actions')} value="" onChange={(e) => action(e.target.value)}>
                  <option value="" disabled>
                    {tr('More actions')}
                  </option>
                  <option value="copy">{tr('Duplicate expression')}</option>
                  <option value="json">{tr('Edit JSON')}</option>
                  <option value="export">{tr('Export exp3')}</option>
                  <option value="delete">{tr('Delete expression')}</option>
                </select>
              </div>
              <div className="expr-meta">
                {tr('Expression summary', {
                    count: current.parameters.length,
                    in: current.fadeIn,
                    out: current.fadeOut,
                })}
              </div>
              <ExpressionPlayer key={current.id} session={session} doc={doc} expression={current} onApply={(weight) => commit({ mode: 'apply', id: current.id, weight })}/>
            </>) : (<div className="expr-empty">
              {list.length ? tr('No matching expressions') : tr('No project expressions')}
            </div>)}
        </>)}
      {error && <div role="alert">{error}</div>}
      {message?.revision === snapshot.revision && <div role="status">{message.text}</div>}
      {confirm && (<EditorDialog title={removing ? tr('Delete expression') : tr('Replace expression')} cancelLabel={tr('Cancel')} onCancel={() => setConfirm(undefined)} confirm={{
                label: removing ? tr('Delete') : tr('Replace'),
                action: () => commit(confirm.request),
                disabled: confirm.revision !== snapshot.revision,
            }}>
          <p>
            {tr(removing ? 'Delete expression prompt' : 'Replace expression prompt', {
                id: confirm.target.id,
                name: confirm.target.name,
            })}
          </p>
          {confirm.revision !== snapshot.revision && (<div role="alert">{tr('Expression draft outdated')}</div>)}
        </EditorDialog>)}
    </section>);
}
