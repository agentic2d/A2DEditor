import { useEffect, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { NativeCascade } from '../../../packages/model/src/native-cascade';
type Axis = {
    parameterId: string;
    keys: number[];
};
export function NativeGridEditor({ kernel, document: doc, node, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    node: NativeCascade['deformers'][number];
}) {
    const [draft, setDraft] = useState<{
        revision: number;
        axes: Axis[];
    } | null>(null);
    const [error, setError] = useState('');
    useEffect(() => {
        setDraft(null);
        setError('');
    }, [node.id]);
    useEffect(() => {
        if (draft && draft.revision !== kernel.inspect().revision) {
            setDraft(null);
            setError('文档已变化，已取消过期参数网格草稿，请重新检查。');
        }
    }, [doc]);
    const axes = draft?.axes ?? node.grid.axes;
    const edit = (axes: Axis[]) => setDraft({ revision: draft?.revision ?? kernel.inspect().revision, axes });
    return (<fieldset aria-label="原生参数网格编辑" onKeyDown={(e) => {
            if (e.key === 'Escape' && draft) {
                e.preventDefault();
                e.stopPropagation();
                setDraft(null);
                setError('');
            }
        }}>
      <legend>参数轴与关键值</legend>
      {axes.map((axis, i) => (<fieldset key={i} aria-label={`参数轴 ${i + 1}`}>
          <select aria-label={`网格参数 ${i + 1}`} value={axis.parameterId} onChange={(e) => {
                const parameter = doc.parameters.find((p) => p.id === e.target.value)!;
                edit(axes.map((a, j) => j === i
                    ? { parameterId: parameter.id, keys: [parameter.defaultValue] }
                    : { ...a, keys: [...a.keys] }));
            }}>
            {doc.parameters
                .filter((p) => p.kind !== 'blend_shape')
                .map((p) => (<option key={p.id} value={p.id}>
                  {p.name ?? p.id}
                </option>))}
          </select>
          {axis.keys.map((value, k) => (<span key={k}>
              <input type="number" step="any" aria-label={`轴 ${i + 1} 关键值 ${k + 1}`} value={value} onChange={(e) => {
                    if (!e.target.value.trim() || !Number.isFinite(e.target.valueAsNumber)) {
                        setError('关键值必须为有限数值');
                        return;
                    }
                    edit(axes.map((a, j) => ({
                        ...a,
                        keys: a.keys.map((v, n) => (i === j && k === n ? e.target.valueAsNumber : v)),
                    })));
                }}/>
              <button disabled={axis.keys.length === 1} onClick={() => edit(axes.map((a, j) => ({
                    ...a,
                    keys: j === i ? a.keys.filter((_, n) => n !== k) : [...a.keys],
                })))}>
                删除轴 {i + 1} 关键值 {k + 1}
              </button>
            </span>))}
          <button onClick={() => {
                const p = doc.parameters.find((p) => p.id === axis.parameterId)!;
                const value = [p.min, p.defaultValue, p.max].find((v) => !axis.keys.includes(v));
                if (value === undefined) {
                    setError('默认关键值均已存在；可直接修改数值');
                    return;
                }
                edit(axes.map((a, j) => ({
                    ...a,
                    keys: j === i ? [...a.keys, value].sort((x, y) => x - y) : [...a.keys],
                })));
            }}>
            添加轴 {i + 1} 关键值
          </button>
          <button onClick={() => edit(axes.filter((_, j) => j !== i).map((a) => ({ ...a, keys: [...a.keys] })))}>
            删除参数轴 {i + 1}
          </button>
        </fieldset>))}
      <button disabled={axes.length >= 4} onClick={() => {
            const parameter = doc.parameters.find((p) => p.kind !== 'blend_shape' && !axes.some((a) => a.parameterId === p.id));
            if (!parameter) {
                setError('没有可添加的普通参数');
                return;
            }
            edit([
                ...axes.map((a) => ({ ...a, keys: [...a.keys] })),
                { parameterId: parameter.id, keys: [parameter.defaultValue] },
            ]);
        }}>
        添加参数轴
      </button>
      <p>
        目标关键形数：{axes.reduce((count, axis) => count * axis.keys.length, 1)}
        。确认将重采样已有局部关键形，不烘焙世界姿态。
      </p>
      <button disabled={!draft} onClick={() => {
            try {
                kernel.executeInput(draft!.revision, [
                    { type: 'native_cascade.grid', targetId: node.id, axes: draft!.axes },
                ]);
                setDraft(null);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        确认参数网格
      </button>
      <button disabled={!draft} onClick={() => {
            setDraft(null);
            setError('');
        }}>
        取消参数网格
      </button>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
