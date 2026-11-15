import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { evaluateDocument } from '../../../packages/eval/src/document';
export function SkeletonUtilities({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const { state } = interaction;
    const [name, setName] = useState(''), [pose, setPose] = useState(''), [source, setSource] = useState(''), [transfer, setTransfer] = useState('index'), [mirror, setMirror] = useState(false), [tolerance, setTolerance] = useState(0.1), [cutoff, setCutoff] = useState(0.01), [budget, setBudget] = useState(4), [mapping, setMapping] = useState<Record<string, string>>({}), [error, setError] = useState('');
    const mesh = doc.meshes.find((m) => state.selection.includes(m.id)), skin = doc.authoring?.skins?.find((s) => s.meshId === mesh?.id);
    const run = (commands: unknown[]) => {
        try {
            kernel.executeInput(state.documentRevision, commands);
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    return (<section aria-label="骨骼姿态与权重工具">
      <fieldset disabled={state.locked}>
        <legend>保存姿态</legend>
        <input aria-label="姿态名称" value={name} onChange={(e) => setName(e.target.value)}/>
        <button disabled={!name} onClick={() => run([
            {
                type: 'pose.put',
                pose: {
                    id: name,
                    name,
                    values: Object.fromEntries((doc.authoring?.bones ?? []).map((b) => [
                        b.id,
                        state.parameters[b.parameterId] ??
                            doc.parameters.find((p) => p.id === b.parameterId)!.defaultValue,
                    ])),
                },
            },
        ])}>
          保存骨骼姿态
        </button>
        <select aria-label="保存的骨骼姿态" value={pose} onChange={(e) => setPose(e.target.value)}>
          <option value="">请选择姿态</option>
          {doc.authoring?.poses?.map((p) => (<option key={p.id} value={p.id}>
              {p.name}
            </option>))}
        </select>
        <button disabled={!pose} onClick={() => run([{ type: 'pose.apply', poseId: pose }])}>
          应用保存姿态
        </button>
        <button disabled={!pose} onClick={() => run([{ type: 'pose.remove', poseId: pose }])}>
          删除保存姿态
        </button>
        <button onClick={() => run([{ type: 'pose.reset' }])}>重置骨骼姿态</button>
        <button disabled={!mesh} onClick={() => run([{ type: 'pose.bake', meshIds: [mesh!.id], parameters: state.parameters }])}>
          烘焙选中网格姿态
        </button>
      </fieldset>
      {skin && mesh && (<fieldset disabled={state.locked}>
          <legend>权重清理与复制</legend>
          <label>
            影响预算
            <input aria-label="清理影响预算" type="number" min={1} max={4} value={budget} onChange={(e) => setBudget(Number(e.target.value))}/>
          </label>
          <label>
            阈值
            <input aria-label="清理权重阈值" type="number" min={0} max={1} step="any" value={cutoff} onChange={(e) => setCutoff(Number(e.target.value))}/>
          </label>
          <button onClick={() => {
                try {
                    if (!Number.isInteger(budget) ||
                        budget < 1 ||
                        budget > 4 ||
                        !Number.isFinite(cutoff) ||
                        cutoff < 0 ||
                        cutoff > 1)
                        throw new Error('无效清理设置');
                    const edits = skin.vertices.map((row, vertex) => {
                        let weights = [...row]
                            .sort((a, b) => b.weight - a.weight)
                            .filter((w) => w.weight >= cutoff)
                            .slice(0, budget);
                        if (!weights.length)
                            weights = [...row].sort((a, b) => b.weight - a.weight).slice(0, 1);
                        const sum = weights.reduce((n, w) => n + w.weight, 0);
                        if (skin.mode !== 'linear' &&
                            weights.length === 2 &&
                            doc.authoring!.bones.find((b) => b.id === weights[0]!.boneId)?.parentId ===
                                weights[1]!.boneId)
                            weights.reverse();
                        return {
                            vertex,
                            weights: weights.map((w) => ({ ...w, weight: w.weight / sum })),
                        };
                    });
                    run([{ type: 'skin.weights', meshId: mesh.id, edits }]);
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
            清理并归一化权重
          </button>
          <select aria-label="权重来源网格" value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">请选择来源</option>
            {doc.authoring?.skins
                ?.filter((s) => s.meshId !== mesh.id)
                .map((s) => (<option key={s.meshId} value={s.meshId}>
                  {s.meshId}
                </option>))}
          </select>
          <select aria-label="权重复制模式" value={transfer} onChange={(e) => setTransfer(e.target.value)}>
            <option value="index">索引对应</option>
            <option value="nearest">最近顶点</option>
          </select>
          <label>
            <input aria-label="镜像复制权重" type="checkbox" checked={mirror} onChange={(e) => setMirror(e.target.checked)}/>
            镜像 X
          </label>
          <input aria-label="复制匹配容差" type="number" min={0} step="any" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))}/>
          {doc.authoring?.bones.map((b) => (<label key={b.id}>
              {b.name}
              <select aria-label={`复制骨骼映射 ${b.id}`} value={mapping[b.id] ?? b.id} onChange={(e) => setMapping({ ...mapping, [b.id]: e.target.value })}>
                {doc.authoring!.bones.map((v) => (<option key={v.id} value={v.id}>
                    {v.name}
                  </option>))}
              </select>
            </label>))}
          <button disabled={!source} onClick={() => {
                try {
                    const from = doc.authoring!.skins!.find((s) => s.meshId === source)!;
                    const evaluated = evaluateDocument(doc, state.parameters), src = evaluated.find((m) => m.id === source)!, dst = evaluated.find((m) => m.id === mesh.id)!;
                    if (!Number.isFinite(tolerance) || tolerance < 0)
                        throw new Error('无效容差');
                    if (transfer === 'index' && from.vertices.length !== skin.vertices.length)
                        throw new Error('索引复制需要相同顶点数');
                    const edits = skin.vertices.flatMap((_, vertex) => {
                        let index = vertex;
                        if (transfer === 'nearest') {
                            let best = tolerance;
                            index = -1;
                            for (let i = 0; i < from.vertices.length; i++) {
                                const d = Math.hypot((mirror ? -src.positions[i * 2]! : src.positions[i * 2]!) -
                                    dst.positions[vertex * 2]!, src.positions[i * 2 + 1]! - dst.positions[vertex * 2 + 1]!);
                                if (d <= best) {
                                    best = d;
                                    index = i;
                                }
                            }
                        }
                        if (index < 0)
                            return [];
                        return [
                            {
                                vertex,
                                weights: from.vertices[index]!.map((w) => ({
                                    boneId: mapping[w.boneId] ?? w.boneId,
                                    weight: w.weight,
                                })),
                            },
                        ];
                    });
                    if (!edits.length)
                        throw new Error('没有匹配顶点');
                    run([{ type: 'skin.weights', meshId: mesh.id, edits }]);
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
            复制匹配顶点权重
          </button>
        </fieldset>)}
      {error && <p role="alert">{error}</p>}
    </section>);
}
