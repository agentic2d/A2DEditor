import { useState } from 'react';
export function VertexOrderList({ count, value, onChange, }: {
    count: number;
    value: string;
    onChange: (value: string) => void;
}) {
    const [selected, setSelected] = useState(0);
    let order: number[] | null = null;
    try {
        const parsed: unknown = value ? JSON.parse(value) : Array.from({ length: count }, (_, i) => i);
        if (Array.isArray(parsed) &&
            parsed.length === count &&
            new Set(parsed).size === count &&
            parsed.every((v) => Number.isInteger(v) && v >= 0 && v < count))
            order = parsed as number[];
    }
    catch {
    }
    const move = (delta: number) => {
        if (!order)
            return;
        const next = selected + delta;
        if (selected < 0 || selected >= count || next < 0 || next >= count)
            return;
        const result = [...order];
        [result[selected], result[next]] = [result[next]!, result[selected]!];
        onChange(JSON.stringify(result));
        setSelected(next);
    };
    return (<section aria-label="顶点重排列表">
      <p>新编号 → 原顶点编号。只修改编号顺序，几何与依赖由内核同步重映射；确认前不写入历史。</p>
      {order ? (<select aria-label="顶点重排条目" size={Math.max(2, Math.min(10, count))} value={Math.min(selected, Math.max(0, count - 1))} onChange={(e) => setSelected(Number(e.target.value))} style={{ maxWidth: '100%', minWidth: '12em' }}>
          {order.map((old, index) => (<option key={index} value={index}>
              新 {index} ← 原 {old}
            </option>))}
        </select>) : (<p role="alert">高级索引不是有效排列；请修正 JSON 或恢复原序。</p>)}
      <div>
        <button type="button" disabled={!order || selected <= 0 || selected >= count} onClick={() => move(-1)}>
          顶点上移
        </button>
        <button type="button" disabled={!order || selected < 0 || selected >= count - 1} onClick={() => move(1)}>
          顶点下移
        </button>
        <button type="button" disabled={!order || count < 2} onClick={() => {
            onChange(JSON.stringify([...order!].reverse()));
            setSelected(count - 1 - selected);
        }}>
          反转顶点顺序
        </button>
        <button type="button" onClick={() => {
            onChange(JSON.stringify(Array.from({ length: count }, (_, i) => i)));
            setSelected(0);
        }}>
          恢复顶点原序
        </button>
      </div>
    </section>);
}
