import { BlendLimitFields } from './BlendLimitFields';
import { applyNativeGridCommand } from '../../../packages/edit/src/native-grid-tool';
import { useEffect, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { NativeCascade } from '../../../packages/model/src/native-cascade';
import type { CascadeBlendShape } from '../../../packages/model/src/cascade-blend';
export function NativeBlendEditor({ kernel, document: doc, node, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    node: NativeCascade['deformers'][number];
}) {
    const [id, setId] = useState('blend');
    const [parameter, setParameter] = useState('');
    const [draft, setDraft] = useState<{
        revision: number;
        shapes: CascadeBlendShape[];
    } | null>(null);
    const [error, setError] = useState('');
    const [limitText, setLimitText] = useState<Record<string, string>>({});
    useEffect(() => {
        setDraft(null);
        setLimitText({});
        setError('');
    }, [node.id]);
    useEffect(() => {
        if (draft && draft.revision !== kernel.inspect().revision) {
            setDraft(null);
            setLimitText({});
            setError('文档已变化，已取消附加形草稿。');
        }
    }, [doc]);
    const shapes = draft?.shapes ?? node.blendShapes ?? [];
    const edit = (shapes: CascadeBlendShape[]) => setDraft({ revision: draft?.revision ?? kernel.inspect().revision, shapes });
    return (<fieldset aria-label="原生附加形编辑" onKeyDown={(e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                setDraft(null);
                setLimitText({});
                setError('');
            }
        }}>
      <legend>附加形</legend>
      <label>
        附加形 ID
        <input aria-label="附加形 ID" value={id} onChange={(e) => setId(e.target.value)}/>
      </label>
      <label>
        附加形参数
        <select aria-label="附加形参数" value={parameter} onChange={(e) => setParameter(e.target.value)}>
          <option value="">请选择</option>
          {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
              {p.id}
            </option>))}
        </select>
      </label>
      <button onClick={() => {
            try {
                const p = doc.parameters.find((p) => p.id === parameter);
                if (!p || !id.trim() || shapes.some((b) => b.id === id))
                    throw new Error('请选择参数并使用唯一 ID');
                const keys = [...new Set([p.min, 0, p.max])].sort((a, b) => a - b);
                edit([
                    ...shapes,
                    {
                        id,
                        parameterId: p.id,
                        keys,
                        neutralIndex: keys.indexOf(0),
                        forms: keys.map(() => null),
                    },
                ]);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        添加附加形草稿
      </button>
      {shapes.map((b, index) => (<fieldset key={b.id} aria-label={`附加形 ${b.id}`}>
          <legend>
            {b.id} · {b.parameterId}
          </legend>
          {b.keys.map((key, slot) => (<div key={slot}>
              <input aria-label={`${b.id} 关键值 ${slot}`} type="number" step="any" value={key} disabled={slot === b.neutralIndex} onChange={(e) => edit(shapes.map((shape, i) => i === index
                    ? {
                        ...shape,
                        keys: shape.keys.map((value, j) => j === slot ? Number(e.target.value) : value),
                    }
                    : shape))}/>
              <span>
                {key}
                {slot === b.neutralIndex ? '（中性，不贡献）' : ''}
              </span>
              <button disabled={slot === b.neutralIndex} onClick={() => {
                    try {
                        edit(shapes.map((shape, i) => i !== index
                            ? shape
                            : {
                                ...shape,
                                forms: shape.forms.map((form, j) => j !== slot
                                    ? form
                                    : applyNativeGridCommand(doc, {
                                        type: 'native_cascade.grid',
                                        targetId: node.id,
                                        axes: [],
                                    }).authoring!.nativeCascade!.deformers.find((n) => n.id === node.id)!.grid.cells[0]!.form),
                            }));
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                建立 {b.id} 槽位 {slot}
              </button>
              <button disabled={slot === b.neutralIndex || b.forms[slot] === null} onClick={() => edit(shapes.map((shape, i) => i !== index
                    ? shape
                    : {
                        ...shape,
                        forms: shape.forms.map((form, j) => (j === slot ? null : form)),
                    }))}>
                清除 {b.id} 槽位 {slot}
              </button>
            </div>))}
          <BlendLimitFields document={doc} shape={b} onChange={(limits) => {
                setLimitText((previous) => ({ ...previous, [b.id]: JSON.stringify(limits) }));
                edit(shapes.map((shape, i) => (i === index ? { ...shape, limits } : shape)));
                setError('');
            }}/>
          <label>
            限制条件 JSON
            <textarea aria-label={`${b.id} 限制条件 JSON`} value={limitText[b.id] ?? JSON.stringify(b.limits ?? [])} onChange={(e) => {
                setLimitText((previous) => ({ ...previous, [b.id]: e.target.value }));
                edit([...shapes]);
                try {
                    const limits = JSON.parse(e.target.value);
                    if (!Array.isArray(limits))
                        throw new Error('Expected array');
                    edit(shapes.map((shape, i) => (i === index ? { ...shape, limits } : shape)));
                    setError('');
                }
                catch {
                    setError('限制条件必须为 JSON 数组');
                }
            }}/>
          </label>
          <button onClick={() => edit(shapes.filter((_, i) => i !== index))}>
            删除附加形 {b.id}
          </button>
        </fieldset>))}
      <button disabled={!draft} onClick={() => {
            try {
                const current = kernel.inspect();
                if (current.revision !== draft!.revision)
                    throw new Error('文档已变化，请重新检查');
                const parsed = draft!.shapes.map((shape) => ({
                    ...shape,
                    limits: JSON.parse(limitText[shape.id] ?? JSON.stringify(shape.limits ?? [])),
                }));
                const cascade = structuredClone(current.document.authoring!.nativeCascade!);
                cascade.deformers = cascade.deformers.map((n) => n.id === node.id ? { ...n, blendShapes: structuredClone(parsed) } : n);
                kernel.execute(draft!.revision, [{ type: 'native_cascade.put', cascade }]);
                setDraft(null);
                setLimitText({});
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        应用附加形
      </button>
      <button disabled={!draft} onClick={() => {
            setDraft(null);
            setLimitText({});
            setError('');
        }}>
        取消附加形
      </button>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
