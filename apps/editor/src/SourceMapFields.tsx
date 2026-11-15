import { SourceErrorSummary } from './SourceErrorSummary';
import { SourceValueInput } from './SourceValueInput';
import type { VertexSource } from '../../../packages/edit/src/mesh-sources';
const defaults: Record<VertexSource['kind'], VertexSource> = {
    FromOld: { kind: 'FromOld', index: 0 },
    AverageOf: { kind: 'AverageOf', indices: [0, 1] },
    LerpOf: { kind: 'LerpOf', a: 0, b: 1, t: 0.5 },
    BarycentricOf: { kind: 'BarycentricOf', a: 0, b: 1, c: 2, wa: 1, wb: 0, wc: 0 },
    WeightedOf: { kind: 'WeightedOf', indices: [0, 1], weights: [0.5, 0.5] },
};
export function SourceMapFields({ sources, indices, onSources, onIndices, vertexCount, }: {
    vertexCount?: number;
    sources: string;
    indices: string;
    onSources: (v: string) => void;
    onIndices: (v: string) => void;
}) {
    let records: VertexSource[] | null = null, faces: number[] | null = null;
    try {
        const v = JSON.parse(sources || '[]');
        if (Array.isArray(v) &&
            v.every((r) => r &&
                typeof r === 'object' &&
                Object.hasOwn(defaults, r.kind) &&
                Object.keys(defaults[r.kind as VertexSource['kind']]).every((k) => k in r)))
            records = v;
    }
    catch {
    }
    try {
        const v = JSON.parse(indices || '[]');
        if (Array.isArray(v) && v.every(Number.isFinite) && v.length % 3 === 0)
            faces = v;
    }
    catch {
    }
    const save = (v: VertexSource[]) => onSources(JSON.stringify(v));
    return (<SourceErrorSummary>
      <details open>
        <summary>结构化来源记录</summary>
        {records ? (<>
            {records.map((r, i) => (<fieldset key={i}>
                <legend>新顶点 {i}</legend>
                <select aria-label={`来源类型 ${i}`} value={r.kind} onChange={(e) => save(records!.map((v, j) => j === i
                    ? structuredClone(defaults[e.target.value as VertexSource['kind']])
                    : v))}>
                  {Object.keys(defaults).map((k) => (<option key={k}>{k}</option>))}
                </select>
                {Object.entries(r)
                    .filter(([k]) => k !== 'kind')
                    .map(([key, value]) => (<label key={`${r.kind}:${key}`}>
                      {key}
                      <SourceValueInput key={JSON.stringify(value)} field={key} vertexCount={vertexCount} label={`来源 ${i} ${key}`} value={value as number | number[]} array={Array.isArray(value)} onCommit={(next) => save(records!.map((v, j) => j === i ? ({ ...v, [key]: next } as VertexSource) : v))}/>
                    </label>))}
                {r.kind === 'WeightedOf' && r.indices.length !== r.weights.length && (<p role="alert">来源 {i}：顶点列表与权重列表长度必须一致。</p>)}
                {r.kind === 'WeightedOf' &&
                    Math.abs(r.weights.reduce((n, v) => n + v, 0) - 1) > 1e-6 && (<p role="alert">来源 {i}：权重总和需要为 1。</p>)}
                {r.kind === 'BarycentricOf' && Math.abs(r.wa + r.wb + r.wc - 1) > 1e-6 && (<p role="alert">来源 {i}：重心权重总和需要为 1。</p>)}
                <button type="button" onClick={() => save(records!.filter((_, j) => j !== i))}>
                  删除来源 {i}
                </button>
              </fieldset>))}
            <button type="button" onClick={() => save([...records!, { kind: 'FromOld', index: 0 }])}>
              添加来源记录
            </button>
          </>) : (<p role="alert">来源 JSON 无法转为表单，请先修正高级输入。</p>)}
      </details>
      <details open>
        <summary>三角形索引列表</summary>
        <p>面索引引用上方新顶点编号，删除记录后请检查所有面；越界由内核拒绝。</p>
        {faces ? (<>
            {Array.from({ length: faces.length / 3 }, (_, i) => (<div key={i}>
                面 {i}
                {[0, 1, 2].map((k) => (<SourceValueInput key={`${k}:${faces![i * 3 + k]}`} field="face" vertexCount={records?.length} label={`面 ${i} 顶点 ${k}`} value={faces![i * 3 + k]!} array={false} onCommit={(next) => onIndices(JSON.stringify(faces!.map((v, j) => (j === i * 3 + k ? next : v))))}/>))}
                <button type="button" onClick={() => onIndices(JSON.stringify(faces!.filter((_, j) => Math.floor(j / 3) !== i)))}>
                  删除面 {i}
                </button>
              </div>))}
            <button type="button" onClick={() => onIndices(JSON.stringify([...faces!, 0, 1, 2]))}>
              添加三角形
            </button>
          </>) : (<p role="alert">三角形 JSON 需要完整三元组。</p>)}
      </details>
    </SourceErrorSummary>);
}
