import type { CascadeBlendShape } from '../../../packages/model/src/cascade-blend';
import type { EditorDocument } from '../../../packages/model/src/document';
type Limits = NonNullable<CascadeBlendShape['limits']>;
export function BlendLimitFields({ document: doc, shape, onChange, }: {
    document: EditorDocument;
    shape: CascadeBlendShape;
    onChange: (limits: Limits) => void;
}) {
    const raw = shape.limits ?? [];
    if (!Array.isArray(raw) ||
        raw.some((limit) => !limit ||
            typeof limit.parameterId !== 'string' ||
            !Array.isArray(limit.points) ||
            limit.points.some((point: {
                value: number;
                weight: number;
            }) => !point || typeof point.value !== 'number' || typeof point.weight !== 'number')))
        return <p role="status">请先修复限制条件 JSON 的结构。</p>;
    const limits: Limits = raw as Limits;
    const change = (index: number, limit: Limits[number]) => onChange(limits.map((old, i) => (i === index ? limit : old)));
    return (<fieldset aria-label={`${shape.id} 结构化限制条件`}>
      <legend>权重限制（多条件取最小值）</legend>
      {limits.map((limit, index) => (<fieldset key={index} aria-label={`${shape.id} 限制 ${index}`}>
          <label>
            约束参数
            <select aria-label={`${shape.id} 限制 ${index} 参数`} value={limit.parameterId} onChange={(e) => change(index, { ...limit, parameterId: e.target.value })}>
              {doc.parameters
                .filter((p) => p.id !== shape.parameterId)
                .map((p) => (<option key={p.id} value={p.id}>
                    {p.id}
                  </option>))}
            </select>
          </label>
          {limit.points.map((point, slot) => (<div key={slot}>
              <input aria-label={`${shape.id} 限制 ${index} 点 ${slot} 参数值`} type="number" step="any" value={point.value} onChange={(e) => change(index, {
                    ...limit,
                    points: limit.points.map((p, j) => j === slot ? { ...p, value: Number(e.target.value) } : p),
                })}/>
              <input aria-label={`${shape.id} 限制 ${index} 点 ${slot} 权重`} type="number" step="any" min={0} max={1} value={point.weight} onChange={(e) => change(index, {
                    ...limit,
                    points: limit.points.map((p, j) => j === slot ? { ...p, weight: Number(e.target.value) } : p),
                })}/>
              <button disabled={limit.points.length <= 1} onClick={() => change(index, { ...limit, points: limit.points.filter((_, j) => j !== slot) })}>
                删除 {shape.id} 限制 {index} 点 {slot}
              </button>
            </div>))}
          <button onClick={() => {
                const last = limit.points.at(-1);
                change(index, {
                    ...limit,
                    points: [
                        ...limit.points,
                        { value: (last?.value ?? 0) + 1, weight: last?.weight ?? 1 },
                    ],
                });
            }}>
            添加 {shape.id} 限制 {index} 点
          </button>
          <button onClick={() => onChange(limits.filter((_, i) => i !== index))}>
            删除 {shape.id} 限制 {index}
          </button>
        </fieldset>))}
      <button disabled={!doc.parameters.some((p) => p.id !== shape.parameterId && !limits.some((l) => l.parameterId === p.id))} onClick={() => {
            const p = doc.parameters.find((p) => p.id !== shape.parameterId && !limits.some((l) => l.parameterId === p.id));
            if (p)
                onChange([
                    ...limits,
                    {
                        parameterId: p.id,
                        points: [
                            { value: p.min, weight: 0 },
                            { value: p.max, weight: 1 },
                        ],
                    },
                ]);
        }}>
        添加 {shape.id} 限制条件
      </button>
    </fieldset>);
}
