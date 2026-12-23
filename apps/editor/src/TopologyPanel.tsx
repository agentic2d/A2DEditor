import { SourceMapFields } from './SourceMapFields';
import { selectCanvasTool } from './canvas-tools';
import { SourceMapInitializer } from './SourceMapInitializer';
import { VertexOrderList } from './VertexOrderList';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { EditDraft } from '../../../packages/edit/src/draft';
import { parseCommand } from '../../../packages/edit/src/commands/registry';
import { topologyImpact } from '../../../packages/edit/src/topology-ui';
import { coveredVertexIndices } from '../../../packages/edit/src/mesh-selection-topology';
export function TopologyPanel({ workspace, document: doc, interaction, onPreview, }: {
    workspace: EditorWorkspace;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    onPreview: (doc: EditorDocument | null) => void;
}) {
    const { state, session } = interaction;
    const meshes = doc.meshes.filter((m) => state.selection.includes(m.id)), mesh = meshes[0];
    const [newId, setNewId] = useState('');
    const [chosenMode, setMode] = useState<string | null>(null), [order, setOrder] = useState(''), [sources, setSources] = useState(''), [indices, setIndices] = useState('');
    const [seam, setSeam] = useState('reject'), [glue, setGlue] = useState('reject'), [skin, setSkin] = useState('identical'), [error, setError] = useState(''), [preview, setPreview] = useState<EditorDocument | null>(null);
    const draft = useRef<EditDraft | null>(null);
    const cancel = () => {
        draft.current?.cancel();
        draft.current = null;
        setPreview(null);
        onPreview(null);
    };
    useEffect(() => {
        cancel();
    }, [
        state.documentRevision,
        JSON.stringify(state.selection),
        state.locked,
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
        JSON.stringify(state.topology),
    ]);
    useEffect(() => () => {
        draft.current?.cancel();
    }, []);
    useEffect(() => {
        setOrder('');
    }, [mesh?.id, state.documentRevision]);
    const effectiveOrder = order ||
        JSON.stringify(Array.from({ length: mesh?.forms[0]?.length ? mesh.forms[0].length / 2 : 0 }, (_, i) => i));
    const selected = state.topology && mesh && state.topology.meshId === mesh.id ? state.topology!.elements : [];
    useEffect(() => setMode(null), [state.tool]);
    const mode = chosenMode ??
        (state.tool === 'topology-edge' ? 'split' : state.tool === 'select' ? '' : 'delete');
    const vertices = mesh ? Array.from(coveredVertexIndices(selected, mesh.indices)) : [];
    const enabled = !!mesh &&
        (mode === 'object-merge'
            ? meshes.length > 1 && !!newId
            : mode === 'object-split'
                ? selected.some((e) => e.kind === 'Face') && !!newId
                : mode === 'merge'
                    ? vertices.length >= 2
                    : mode === 'delete' || mode === 'duplicate'
                        ? vertices.length > 0
                        : mode === 'split'
                            ? selected.filter((e) => e.kind === 'Edge').length === 1
                            : mode === 'reindex'
                                ? meshes.length === 1
                                : !!sources && !!indices);
    function build() {
        if (!mesh)
            throw new Error('请选择网格');
        if (mode === 'object-merge')
            return { type: 'mesh.object.merge', meshIds: meshes.map((m) => m.id), newMeshId: newId };
        if (mode === 'object-split')
            return {
                type: 'mesh.object.split',
                meshId: mesh.id,
                newMeshId: newId,
                triangles: selected.flatMap((e) => (e.kind === 'Face' ? [e.triangleIndex] : [])),
            };
        const common = {
            ...(seam === 'drop-pairs' ? { seamPolicy: seam } : {}),
            emptyGluePolicy: glue,
        };
        if (mode === 'delete')
            return { type: 'mesh.vertices.delete', meshId: mesh.id, vertices, ...common };
        if (mode === 'split') {
            const edge = selected.find((e) => e.kind === 'Edge');
            if (!edge || edge.kind !== 'Edge')
                throw new Error('请选择一条边');
            return {
                type: 'mesh.edge.split',
                meshId: mesh.id,
                a: edge.endpointLow,
                b: edge.endpointHigh,
                seamPolicy: 'preserve',
            };
        }
        if (mode === 'merge')
            return {
                type: 'mesh.vertices.merge',
                meshId: mesh.id,
                vertices,
                target: 'center',
                skinPolicy: skin,
                ...(seam === 'remap' ? { seamPolicy: 'remap' } : {}),
            };
        if (mode === 'reindex')
            return { type: 'mesh.reindex', meshId: mesh.id, order: JSON.parse(effectiveOrder) };
        if (mode === 'duplicate')
            return {
                type: 'mesh.vertices.duplicate',
                meshId: mesh.id,
                vertices,
                ...(seam === 'keep-original' || seam === 'keep-welded' ? { seamPolicy: seam } : {}),
            };
        return {
            type: 'mesh.sources',
            meshId: mesh.id,
            sources: JSON.parse(sources),
            indices: JSON.parse(indices),
        };
    }
    return (<section aria-label="Mesh 拓扑编辑" onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }}>
      <label className="tool-row">
        选择模式
        <select aria-label="拓扑选择模式" value={state.tool.startsWith('topology-') ? state.tool : 'select'} disabled={state.locked || !!preview} onChange={(e) => {
            cancel();
            selectCanvasTool(interaction, e.target.value);
        }}>
          <option value="select">对象／拖动顶点</option>
          <option value="topology-vertex">顶点</option>
          <option value="topology-edge">边</option>
          <option value="topology-face">面</option>
        </select>
      </label>
      {state.tool.startsWith('topology-') && (<p>
          Ctrl／Cmd／Shift 切换多选
          <br />
          所选元素：{selected.length}，关联顶点：
          {vertices.length > 12 ? vertices.length + ' 个' : vertices.join(', ') || '无'}
        </p>)}
      <fieldset className="topology-fields" disabled={state.locked || !!preview || !mesh}>
        <legend>网格拓扑</legend>
        <select aria-label="拓扑操作" value={mode} onChange={(e) => {
            cancel();
            setMode(e.target.value);
        }}>
          <option disabled value="">
            选择拓扑操作…
          </option>
          <option value="object-split">选中面拆分为新对象</option>
          
          <option value="delete">删除所选顶点（含相邻面）</option>
          <option value="split">细分所选边</option>
          <option value="merge">焊接所选顶点</option>
          <option value="duplicate">复制所选顶点</option>
          <option value="reindex">重排顶点</option>
          <option value="remap">来源映射</option>
        </select>
        {mode.startsWith('object-') && (<label>
            新对象 ID
            <input aria-label="拓扑新对象 ID" value={newId} onChange={(e) => setNewId(e.target.value)}/>
          </label>)}
        {mode === 'reindex' && mesh && (<>
            {meshes.length !== 1 && <p role="alert">顶点重排需要单选一个网格。</p>}
            <VertexOrderList key={`${mesh.id}:${state.documentRevision}`} count={mesh.forms[0]!.length / 2} value={order} onChange={setOrder}/>
            <details hidden={!mode}>
              <summary>高级：直接编辑索引 JSON</summary>
              <label>
                来源索引 JSON
                <input aria-label="顶点来源索引" placeholder="完整排列，例如 [0,1,2,3]" value={effectiveOrder} onChange={(e) => setOrder(e.target.value)}/>
              </label>
            </details>
          </>)}
        {mode === 'remap' && (<>
            {mesh && (<SourceMapInitializer mesh={mesh} onInitialize={(nextSources, nextIndices) => {
                    setSources(nextSources);
                    setIndices(nextIndices);
                }}/>)}
            <SourceMapFields vertexCount={mesh?.forms[0]!.length ? mesh.forms[0]!.length / 2 : 0} sources={sources} indices={indices} onSources={setSources} onIndices={setIndices}/>
            <label>
              来源记录
              <textarea aria-label="来源映射 JSON" value={sources} onChange={(e) => setSources(e.target.value)} placeholder='[{"kind":"FromOld","index":0}]'/>
            </label>
            <label>
              三角形索引
              <input aria-label="映射三角形 JSON" value={indices} onChange={(e) => setIndices(e.target.value)}/>
            </label>
            <p>
              支持
              FromOld、AverageOf、LerpOf、BarycentricOf、WeightedOf；局部创作映射不保证世界外观无损。
            </p>
          </>)}
        <details hidden={!mode}>
          <summary>保护策略</summary>
          <label>
            接缝
            <select aria-label="接缝策略" value={seam} onChange={(e) => setSeam(e.target.value)}>
              <option value="reject">拒绝破坏</option>
              <option value="drop-pairs">删除：丢弃受影响接缝</option>
              <option value="remap">焊接：重映射接缝</option>
              <option value="keep-original">复制：接缝保留原顶点</option>
              <option value="keep-welded">复制：保持焊接</option>
            </select>
          </label>
          <label>
            空 Glue
            <select aria-label="空 Glue 策略" value={glue} onChange={(e) => setGlue(e.target.value)}>
              <option value="reject">拒绝空 Glue</option>
              <option value="remove">显式删除空 Glue</option>
              <option value="cascade">显式级联空 Glue 依赖</option>
            </select>
          </label>
          <label>
            蒙皮
            <select aria-label="蒙皮策略" value={skin} onChange={(e) => setSkin(e.target.value)}>
              <option value="identical">仅相同权重</option>
              <option value="average_linear">平均线性权重</option>
              <option value="average_joint_pair">平均关节配对权重</option>
            </select>
          </label>
        </details>
      </fieldset>
      {(!mesh || (mode && !enabled) || state.locked) && (<p role="note">
          {state.locked
                ? '当前交互已锁定。'
                : !mesh
                    ? '请先选择网格对象。'
                    : mode === 'merge'
                        ? '焊接至少需要两个顶点。'
                        : mode === 'split'
                            ? '边细分需要恰好一条边。'
                            : mode === 'reindex'
                                ? '重排需要单选网格。'
                                : mode === 'delete' || mode === 'duplicate'
                                    ? '切换到顶点、边或面模式并选择要操作的元素。'
                                    : '请提供适用选区或完整输入。'}
        </p>)}
      {mesh && (<details hidden={!mode}>
          <summary>查看修改影响</summary>
          <ul>
            {topologyImpact(doc, meshes.map((m) => m.id)).map((s) => (<li key={s}>{s}</li>))}
          </ul>
        </details>)}
      <button hidden={!mode} disabled={!enabled || state.locked || !!preview} onClick={() => {
            try {
                cancel();
                const d = new EditDraft(workspace);
                const next = d.update([parseCommand(build())]);
                draft.current = d;
                setPreview(next);
                onPreview(next);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        预览拓扑修改
      </button>
      {preview && (<>
          <p role="status">
            预览：网格 {doc.meshes.length} → {preview.meshes.length}；顶点{' '}
            {doc.meshes.reduce((n, m) => n + m.forms[0]!.length / 2, 0)} →{' '}
            {preview.meshes.reduce((n, m) => n + m.forms[0]!.length / 2, 0)}。尚未写入历史。
          </p>
          <button onClick={() => {
                try {
                    const oldCount = mesh!.forms[0]!.length / 2;
                    let mapped: number[] = [];
                    if (mode === 'reindex') {
                        const permutation = JSON.parse(effectiveOrder) as number[];
                        mapped = vertices.map((v) => permutation.indexOf(v)).filter((v) => v >= 0);
                    }
                    if (mode === 'duplicate')
                        mapped = vertices.map((_, i) => oldCount + i);
                    if (mode === 'split')
                        mapped = [oldCount];
                    if (mode === 'remap') {
                        const records = JSON.parse(sources) as {
                            kind: string;
                            index?: number;
                        }[];
                        mapped = records.flatMap((r, i) => r.kind === 'FromOld' && vertices.includes(r.index!) ? [i] : []);
                    }
                    draft.current!.commit();
                    draft.current = null;
                    const nextIds = mode.startsWith('object-') ? [newId] : mesh ? [mesh.id] : [];
                    session?.update(session.inspect().revision, {
                        selection: nextIds,
                        topology: mapped.length
                            ? {
                                meshId: mesh!.id,
                                elements: mapped.map((index) => ({ kind: 'Vertex' as const, index })),
                            }
                            : null,
                        vertex: null,
                    });
                    cancel();
                    setError('');
                }
                catch (e) {
                    cancel();
                    setError(String(e));
                }
            }}>
            确认拓扑修改
          </button>
        </>)}
      {preview && <button onClick={cancel}>取消拓扑预览</button>}
      {error && <p role="alert">{error}</p>}
    </section>);
}
