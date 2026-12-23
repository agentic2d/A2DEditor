import { useMemo, useRef, useState } from 'react';
import type { EditorSession } from '../../../packages/edit/src/session';
import type { WorkspaceSnapshot } from '../../../packages/edit/src/workspace';
import { importExpression3 } from '../../../packages/formats/src/expression3';
import type { EditorDocument, Parameter } from '../../../packages/model/src/document';
import { validateExpression, type Expression } from '../../../packages/model/src/expression';
import { ExpressionPlayer } from './ExpressionPlayer';
import { InfoTip } from './InfoTip';
import { tr } from './i18n';
export type ExpressionDraft = {
    initial: Expression;
    revision: number;
} & ({
    kind: 'edit' | 'new';
} | {
    kind: 'json';
    json: string;
});
const blendLabels = {
    Add: tr('Expression add'),
    Multiply: tr('Expression multiply'),
    Overwrite: tr('Expression overwrite'),
};
const label = (p: Parameter) => (p.name && p.name !== p.id ? p.name + ' · ' + p.id : p.id);
const numeric = (value: number) => (Number.isFinite(value) ? value : '');
function ParameterEntries({ doc, expression, change, }: {
    doc: EditorDocument;
    expression: Expression;
    change: (parameters: Expression['parameters']) => void;
}) {
    const [id, setId] = useState('');
    const [query, setQuery] = useState('');
    const entries = expression.parameters;
    const names = new Map(doc.parameters.map((p) => [p.id, label(p)]));
    const included = new Set(entries.map((p) => p.parameterId));
    const needle = query.trim().toLowerCase();
    const available = doc.parameters.filter((p) => !included.has(p.id) && label(p).toLowerCase().includes(needle));
    const filtered = entries.filter((p) => (names.get(p.parameterId) ?? p.parameterId).toLowerCase().includes(needle));
    const entry = filtered.find((p) => p.parameterId === id) ?? filtered[0];
    const update = (patch: Partial<Expression['parameters'][number]>) => change(entries.map((p) => (p === entry ? { ...p, ...patch } : p)));
    return (<div className="expr-group">
      <div className="expr-bar">
        <b>
          {tr('Parameters')} · {entries.length}
        </b>
        <select aria-label={tr('Add expression parameter')} value="" disabled={!available.length || entries.length >= 256} onChange={(e) => {
            const p = available.find((p) => p.id === e.target.value);
            if (!p)
                return;
            change([...entries, { parameterId: p.id, blend: 'Overwrite', value: p.defaultValue }]);
            setId(p.id);
        }}>
          <option value="" disabled>
            {tr('Add expression parameter')}
          </option>
          {available.map((p) => (<option value={p.id} key={p.id}>
              {label(p)}
            </option>))}
        </select>
        <InfoTip text={tr('Expression blend help')}/>
      </div>
      {doc.parameters.length > 8 && (<input type="search" aria-label={tr('Search parameters')} placeholder={tr('Search parameters')} value={query} onChange={(e) => setQuery(e.target.value)}/>)}
      {entry ? (<>
          <select className="expr-list" aria-label={tr('Expression parameters')} value={entry.parameterId} size={Math.max(3, Math.min(5, filtered.length))} onChange={(e) => setId(e.target.value)}>
            {filtered.map((p) => {
                const text = names.get(p.parameterId) + ' · ' + blendLabels[p.blend] + ' ' + numeric(p.value);
                return (<option value={p.parameterId} key={p.parameterId} title={text}>
                  {text}
                </option>);
            })}
          </select>
          <div className="expr-bar expr-entry">
            <label>
              {tr('Blend mode')}
              <select aria-label={tr('Expression blend {id}', { id: entry.parameterId })} value={entry.blend} onChange={(e) => update({ blend: e.target.value as keyof typeof blendLabels })}>
                {Object.entries(blendLabels).map(([v, text]) => (<option key={v} value={v}>
                    {text}
                  </option>))}
              </select>
            </label>
            <label>
              {tr('Operand')}
              <input key={entry.parameterId} aria-label={tr('Expression value {id}', { id: entry.parameterId })} type="number" step="any" required value={numeric(entry.value)} onChange={(e) => update({ value: e.target.valueAsNumber })}/>
            </label>
            <button type="button" aria-label={tr('Remove expression parameter {id}', { id: entry.parameterId })} onClick={() => {
                const index = filtered.indexOf(entry);
                change(entries.filter((p) => p !== entry));
                setId((filtered[index + 1] ?? filtered[index - 1])?.parameterId ?? '');
            }}>
              {tr('Remove entry')}
            </button>
          </div>
        </>) : (<div className="expr-empty">
          {tr(needle ? 'No matching parameters' : 'Add parameters to expression')}
        </div>)}
    </div>);
}
export function ExpressionEditor({ draft, snapshot, session, onCancel, onSave, }: {
    draft: ExpressionDraft;
    snapshot: WorkspaceSnapshot;
    session: EditorSession | null;
    onCancel: () => void;
    onSave: (expression: Expression, json?: string) => void;
}) {
    const [value, setValue] = useState(draft.initial);
    const [json, setJson] = useState(draft.kind === 'json' ? draft.json : '');
    const [reading, setReading] = useState(false);
    const [fileError, setFileError] = useState('');
    const fileRevision = useRef(0);
    const [fileName, setFileName] = useState('');
    const edited = useRef({ id: false, name: false });
    const doc = snapshot.document;
    const stale = draft.revision !== snapshot.revision;
    const parsed = useMemo(() => {
        if (stale)
            return { error: tr('Expression draft outdated') };
        if (!value.id.trim() || !value.name.trim())
            return { error: tr('Expression identity required') };
        if (draft.kind === 'json' && !json.trim())
            return {};
        try {
            const expression = draft.kind === 'json' ? importExpression3(json, value.id, value.name, doc) : value;
            validateExpression(expression, doc);
            return { expression };
        }
        catch (e) {
            return {
                error: tr(draft.kind !== 'json'
                    ? 'Invalid expression numbers'
                    : e instanceof SyntaxError
                        ? 'Expression JSON syntax error'
                        : 'Invalid expression data'),
            };
        }
    }, [doc, draft.kind, json, value, stale]);
    const loadFile = async (file: File) => {
        const revision = ++fileRevision.current;
        setReading(true);
        setFileError('');
        setFileName(file.name);
        try {
            if (file.size > 256000) {
                setFileError(tr('Expression file too large'));
                return;
            }
            const text = await file.text();
            if (revision !== fileRevision.current)
                return;
            setJson(text);
            const name = file.name
                .replace(/(?:\.exp3)?\.json$/i, '')
                .trim()
                .slice(0, 256);
            if (name && draft.kind === 'json' && !draft.json) {
                const { id: keepId, name: keepName } = edited.current;
                setValue((old) => ({
                    ...old,
                    id: keepId ? old.id : name,
                    name: keepName ? old.name : name,
                }));
            }
        }
        catch {
            if (revision === fileRevision.current)
                setFileError(tr('Expression file read failed'));
        }
        finally {
            if (revision === fileRevision.current)
                setReading(false);
        }
    };
    const valid = !reading && !fileError && parsed.expression;
    return (<form className="expr-editor" aria-label={tr('Expression editor')} onSubmit={(event) => {
            event.preventDefault();
            if (valid)
                onSave(valid, draft.kind === 'json' ? json : undefined);
        }}>
      <div className="expr-bar">
        <h3>
          {tr(draft.kind === 'edit'
            ? 'Edit expression'
            : draft.kind === 'new'
                ? 'New expression'
                : 'Expression JSON')}
        </h3>
        <button type="button" aria-label={tr('Cancel expression edit')} onClick={onCancel}>
          {tr('Cancel')}
        </button>
        <button type="submit" className="expr-primary" disabled={!valid} aria-label={tr(draft.kind === 'json' ? 'Import / replace expression' : 'Save expression edit')}>
          {tr(draft.kind === 'json' ? 'Import expression' : 'Save expression')}
        </button>
      </div>
      <div className="expr-fields">
        <label>
          {tr('Expression name')}
          <input required maxLength={256} value={value.name} onChange={(e) => {
            edited.current.name = true;
            setValue({ ...value, name: e.target.value });
        }}/>
        </label>
        <label>
          {tr('Expression ID')}
          <input required maxLength={256} value={value.id} readOnly={draft.kind === 'edit'} onChange={(e) => {
            edited.current.id = true;
            setValue({ ...value, id: e.target.value });
        }}/>
        </label>
      </div>
      {draft.kind === 'json' ? (<>
          <div className="expr-bar expr-file">
            <label className="file-picker">
              {tr('Import exp3 file')}
              <input type="file" accept=".json,application/json" onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file)
                    void loadFile(file);
            }}/>
            </label>
            <span title={fileName}>{fileName}</span>
          </div>
          <label>
            {tr('Expression exp3 JSON')}
            <textarea rows={10} required spellCheck={false} value={json} disabled={reading} onChange={(e) => {
                setJson(e.target.value);
                setFileError('');
                setFileName('');
            }}/>
          </label>
        </>) : (<>
          <div className="expr-fields">
            {(['fadeIn', 'fadeOut'] as const).map((key) => (<label key={key}>
                {tr(key === 'fadeIn' ? 'Fade in seconds' : 'Fade out seconds')}
                <input aria-label={tr(key === 'fadeIn' ? 'Expression fade in' : 'Expression fade out')} type="number" step="any" min={0} required value={numeric(value[key])} onChange={(e) => setValue({ ...value, [key]: e.target.valueAsNumber })}/>
              </label>))}
          </div>
          <ParameterEntries doc={doc} expression={value} change={(parameters) => setValue({ ...value, parameters })}/>
        </>)}
      {(fileError || parsed.error) && <div role="alert">{fileError || parsed.error}</div>}
      {valid && <ExpressionPlayer session={session} doc={doc} expression={valid}/>}
    </form>);
}
