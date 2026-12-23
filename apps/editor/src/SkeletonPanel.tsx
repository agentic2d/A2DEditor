import { useBoneBinding } from './useBoneBinding';
import { openBoneDialog } from './BoneCreationDialog';
import { inspectSkinWeights } from '../../../packages/edit/src/skin-diagnostics';
import { cleanupWeights, transferWeights } from '../../../packages/edit/src/skin-workflows';
import type { SkinWeight } from '../../../packages/model/src/skeleton';
import { normalizeSkinWeights } from '../../../packages/edit/src/skin-weight-tools';
import { OperationHint } from './OperationHint';
import { tr } from './i18n';
import { SkinBindingControls } from './SkinBindingControls';
import { HumanoidSkeleton } from './HumanoidSkeleton';
import { RememberedGroup } from './RememberedGroup';
import { useEffect, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { coveredVertexIndices } from '../../../packages/edit/src/mesh-selection-topology';
export function SkeletonPanel({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const [selectedWeightScope, setSelectedWeightScope] = useState(true);
    const [cleanupBudget, setCleanupBudget] = useState(2), [cleanupCutoff, setCleanupCutoff] = useState(0.001);
    const [sourceMesh, setSourceMesh] = useState(''), [transferMode, setTransferMode] = useState<'index' | 'nearest' | 'interpolate'>('nearest'), [mirror, setMirror] = useState(false), [transferTolerance, setTransferTolerance] = useState(0.1);
    const [boneMapping, setBoneMapping] = useState('{}');
    const [calibrationText, setCalibrationText] = useState('');
    const { session, state } = interaction, bones = doc.authoring?.bones ?? [];
    const binding = useBoneBinding(kernel, state.documentRevision, state.locked);
    const [rows, setRows] = useState<{
        boneId: string;
        weight: number;
    }[]>([
        { boneId: '', weight: 1 },
    ]), [error, setError] = useState('');
    const bone = state.selection.length === 1 ? bones.find((b) => b.id === state.selection[0]) : undefined;
    const mesh = state.selection.length === 1 ? doc.meshes.find((m) => m.id === state.selection[0]) : undefined;
    const skin = doc.authoring?.skins?.find((s) => s.meshId === mesh?.id);
    const vertices = mesh && state.topology?.meshId === mesh.id
        ? [...coveredVertexIndices(state.topology.elements, mesh.indices)]
        : mesh && state.vertex?.meshId === mesh.id
            ? [state.vertex.index]
            : [];
    useEffect(() => {
        setRows([{ boneId: '', weight: 1 }]);
    }, [mesh?.id, JSON.stringify(vertices), state.documentRevision]);
    const mixedWeights = !!skin &&
        vertices.length > 1 &&
        vertices.some((v) => JSON.stringify(skin.vertices[v]) !== JSON.stringify(skin.vertices[vertices[0]!]));
    const [weightClipboard, setWeightClipboard] = useState<readonly SkinWeight[] | null>(null);
    const run = (commands: unknown[]) => {
        try {
            kernel.executeInput(state.documentRevision, commands);
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    const boneOptions = bones.map((b) => (<option key={b.id} value={b.id}>
      {b.name && b.name !== b.id ? `${b.name} (${b.id})` : b.id}
    </option>));
    return (<section aria-label={tr('Skeleton and skinning editor')}>
      <OperationHint reason={state.locked ? '交互已锁定' : null}/>
      <button type="button" disabled={state.locked} onClick={() => openBoneDialog()}>
        {tr('New bone')}
      </button>
      <RememberedGroup id="humanoid" title={tr('Humanoid and attachments')} defaultOpen={false}>
        <HumanoidSkeleton doc={doc} kernel={kernel} interaction={interaction}/>
        <details>
          <summary>外部校准覆盖（画布像素 Y-down）</summary>
          <p>
            anchors=[left,top,right,bottom,shoulderY,hipY]；head=[pivotX,pivotY,crownX,crownY]。
          </p>
          <textarea aria-label="骨架校准 JSON" value={calibrationText} onChange={(e) => setCalibrationText(e.target.value)}/>
          <button disabled={state.locked} onClick={() => {
            try {
                run([{ type: 'skeleton.calibration', calibration: JSON.parse(calibrationText) }]);
            }
            catch (e) {
                setError(String(e));
            }
        }}>
            应用骨架校准
          </button>
          <button disabled={state.locked || !doc.authoring?.skeletonCalibration} onClick={() => run([{ type: 'skeleton.calibration', calibration: null }])}>
            清除骨架校准
          </button>
          <pre>{JSON.stringify(doc.authoring?.skeletonCalibration ?? null)}</pre>
        </details>
      </RememberedGroup>
      <label>
        <input aria-label="启用骨架" type="checkbox" checked={doc.authoring?.skeletonEnabled !== false} disabled={state.locked || !doc.authoring} onChange={(e) => run([{ type: 'skeleton.enabled', enabled: e.target.checked }])}/>
        启用骨架变形（保留绑定与权重）
      </label>
      {binding.dialog}
      {bone && (<fieldset disabled={state.locked}>
          <legend>{bone.name} 骨骼绑定</legend>
          <label className="inspector-row">
            <span>驱动参数</span>
            <select aria-label="修改骨骼驱动参数" value={bone.parameterId} onChange={(e) => run([{ type: 'bone.put', bone: { ...bone, parameterId: e.target.value } }])}>
              {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
                  {p.name ?? p.id}
                </option>))}
            </select>
          </label>
          <label>
            刚性绑定对象
            <select aria-label="骨骼刚性绑定对象" multiple value={[...bone.drawableIds]} onChange={(e) => binding.apply({
                boneId: bone.id,
                meshIds: [...e.target.selectedOptions].map((o) => o.value),
                replaceList: true,
            })}>
              {doc.meshes.map((m) => (<option key={m.id} value={m.id}>
                  {m.id}
                </option>))}
            </select>
          </label>
        </fieldset>)}
      {mesh && bones.length > 0 && (<fieldset className="skin-editor" disabled={state.locked}>
          <legend>{mesh.id} 蒙皮</legend>
          <SkinBindingControls key={state.documentRevision} mesh={mesh} bones={bones} skin={skin} locked={state.locked} run={run}/>
          {skin && (<>
              <p>{tr('Skinning guidance')}</p>
              <button onClick={() => session?.update(session.inspect().revision, {
                    selection: [mesh.id],
                    vertex: null,
                    topology: {
                        meshId: mesh.id,
                        elements: Array.from({ length: mesh.forms[0]!.length / 2 }, (_, index) => ({
                            kind: 'Vertex' as const,
                            index,
                        })),
                    },
                })}>
                {tr('Select all weight vertices of current mesh')}
              </button>

              <label>
                {tr('Locate skin vertex')}
                <select aria-label={tr('Locate skin vertex')} value={state.vertex?.meshId === mesh.id ? state.vertex.index : ''} onChange={(e) => {
                    if (e.target.value !== '')
                        session?.update(session.inspect().revision, {
                            selection: [mesh.id],
                            topology: null,
                            vertex: { meshId: mesh.id, index: Number(e.target.value) },
                        });
                }}>
                  <option value="">选择顶点</option>
                  {Array.from({ length: mesh.forms[0]!.length / 2 }, (_, i) => (<option key={i} value={i}>
                      {i}
                    </option>))}
                </select>
              </label>
              <p>
                选中顶点：
                {vertices.length > 8
                    ? tr('Selected vertex count', { count: vertices.length })
                    : vertices.join(', ') || '无（请在画布选点、边或面）'}
              </p>
              {mixedWeights && <p role="note">多选权重为混合值；读取首点后应用会覆盖全部选点。</p>}
              <div className="weight-draft-tools">
                <select aria-label={tr('Weight draft actions')} value="" onChange={(e) => {
                    try {
                        switch (e.target.value) {
                            case 'load':
                                setRows(skin.vertices[vertices[0]!]!.map((w) => ({ ...w })));
                                break;
                            case 'equal':
                                setRows(rows.map((r) => ({ ...r, weight: 1 / rows.length })));
                                break;
                            case 'normalize':
                                setRows(normalizeSkinWeights(rows));
                                break;
                            case 'prune':
                                setRows(rows.filter((r) => r.weight !== 0));
                                break;
                            case 'clear':
                                setRows([]);
                                break;
                            case 'copy':
                                setWeightClipboard(structuredClone(rows));
                                break;
                            case 'paste':
                                if (weightClipboard)
                                    setRows(structuredClone([...weightClipboard]));
                                break;
                        }
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                  <option value="" disabled>
                    {tr('Weight draft actions')}
                  </option>
                  <option value="load" disabled={!vertices.length}>
                    {tr('Read first selected vertex weights')}
                  </option>
                  <option value="equal" disabled={!rows.length}>
                    等分草稿权重
                  </option>
                  <option value="normalize" disabled={!rows.length}>
                    {tr('Normalize weight draft')}
                  </option>
                  <option value="prune">移除零权重影响</option>
                  <option value="clear">清空权重草稿</option>
                  <option value="copy">复制权重草稿</option>
                  <option value="paste" disabled={!weightClipboard}>
                    粘贴权重草稿
                  </option>
                </select>
                <button disabled={rows.length >= 4} aria-label={tr('Add influence')} title={tr('Add influence')} onClick={() => setRows([...rows, { boneId: '', weight: 0 }])}>
                  ＋
                </button>
              </div>
              {rows.map((r, i) => (<div key={i} className="weight-influence">
                  <select aria-label={tr('Influence bone', { index: i })} value={r.boneId} onChange={(e) => setRows(rows.map((v, j) => (j === i ? { ...v, boneId: e.target.value } : v)))}>
                    <option value="">{tr('Choose a bone')}</option>
                    {boneOptions}
                  </select>
                  <input aria-label={tr('Influence weight', { index: i })} type="number" min={0} max={1} step="any" value={r.weight} onChange={(e) => setRows(rows.map((v, j) => j === i ? { ...v, weight: Number(e.target.value) } : v))}/>
                  <button aria-label={`移除影响 ${i}`} title={`移除影响 ${i}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                    −
                  </button>
                </div>))}
              <p>草稿总权重：{rows.reduce((n, w) => n + w.weight, 0)}</p>
              <div className="chain-tools">
                <button disabled={!vertices.length} onClick={() => {
                    setRows(skin.vertices[vertices[0]!]!.map((w) => ({ ...w })));
                    setError('');
                }}>
                  {tr('Cancel weight draft')}
                </button>
                <button disabled={!vertices.length} onClick={() => run([
                    {
                        type: 'skin.weights',
                        meshId: mesh.id,
                        edits: vertices.map((vertex) => ({ vertex, weights: rows })),
                    },
                ])}>
                  {tr('Apply selected vertex weights')}
                </button>
                <button disabled={!vertices.length} onClick={() => run([
                    {
                        type: 'skin.smooth',
                        meshId: mesh.id,
                        vertices,
                        iterations: 1,
                        strength: 0.5,
                    },
                ])}>
                  平滑选点权重
                </button>
              </div>
              <RememberedGroup id="skin-stats" title={tr('Weight details')} defaultOpen={false}>
                <div className="weight-details">
                  <table>
                    <thead>
                      <tr>
                        <th>顶点</th>
                        <th>影响骨骼／权重</th>
                        <th>总和</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vertices.map((v) => (<tr key={v}>
                          <td>{v}</td>
                          <td>
                            {skin.vertices[v]!.map((w) => `${w.boneId}: ${w.weight}`).join(', ')}
                          </td>
                          <td>{skin.vertices[v]!.reduce((n, w) => n + w.weight, 0)}</td>
                        </tr>))}
                    </tbody>
                  </table>
                  <table aria-label="选中顶点骨骼影响">
                    <thead>
                      <tr>
                        <th>骨骼</th>
                        <th>最小权重</th>
                        <th>最大权重</th>
                        <th>影响点数</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bones.map((b) => {
                    const values = vertices.map((v) => skin.vertices[v]?.find((w) => w.boneId === b.id)?.weight ?? 0);
                    return (<tr key={b.id}>
                            <th>{b.name}</th>
                            <td>{values.length ? Math.min(...values) : 0}</td>
                            <td>{values.length ? Math.max(...values) : 0}</td>
                            <td>{values.filter((v) => v > 0).length}</td>
                          </tr>);
                })}
                    </tbody>
                  </table>
                </div>
              </RememberedGroup>
              <RememberedGroup id="skin-cleanup" title={tr('Skin cleanup and transfer')} defaultOpen={false}>
                {(() => {
                    const diagnosis = inspectSkinWeights(skin, new Set(bones.map((b) => b.id)));
                    return (<fieldset aria-label="蒙皮权重诊断">
                      <legend>权重检查</legend>
                      <output aria-label="异常权重顶点数">{diagnosis.issues.length}</output>
                      <button disabled={!diagnosis.issues.length} onClick={() => session?.update(session.inspect().revision, {
                            selection: [mesh.id],
                            vertex: null,
                            topology: {
                                meshId: mesh.id,
                                elements: diagnosis.issues.map((issue) => ({
                                    kind: 'Vertex' as const,
                                    index: issue.index,
                                })),
                            },
                        })}>
                        选择全部异常权重顶点
                      </button>
                      <ul>
                        {diagnosis.issues.slice(0, 64).map((issue) => (<li key={issue.index}>
                            <button onClick={() => session?.update(session.inspect().revision, {
                                selection: [mesh.id],
                                topology: null,
                                vertex: { meshId: mesh.id, index: issue.index },
                            })}>
                              定位权重顶点 {issue.index}
                            </button>
                            ：{issue.reasons.join(', ')}（总和 {issue.sum}）
                          </li>))}
                      </ul>
                    </fieldset>);
                })()}

                <fieldset aria-label="蒙皮清理与传递">
                  <p>传递坐标：默认参数静止画布（忽略预览姿态与 glue）</p>
                  <label>
                    <input aria-label="仅处理选中顶点权重" type="checkbox" checked={selectedWeightScope} onChange={(e) => setSelectedWeightScope(e.target.checked)}/>
                    仅处理选中顶点（未选点时拒绝）
                  </label>
                  <output aria-label="权重目标顶点数">
                    {selectedWeightScope ? vertices.length : skin.vertices.length}
                  </output>
                  <label>
                    最大影响数
                    <input aria-label="清理最大影响数" type="number" min="1" max="4" value={cleanupBudget} onChange={(e) => setCleanupBudget(Number(e.target.value))}/>
                  </label>
                  <label>
                    截断阈值
                    <input aria-label="清理权重阈值" type="number" min="0" max="1" value={cleanupCutoff} onChange={(e) => setCleanupCutoff(Number(e.target.value))}/>
                  </label>
                  <button disabled={state.locked} onClick={() => {
                    try {
                        kernel.execute(state.documentRevision, [
                            cleanupWeights(doc, mesh.id, cleanupBudget, cleanupCutoff, selectedWeightScope ? vertices : undefined),
                        ]);
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                    清理当前网格权重
                  </button>
                  <select aria-label="权重来源网格" value={sourceMesh} onChange={(e) => setSourceMesh(e.target.value)}>
                    <option value="">选择来源</option>
                    {doc.authoring?.skins?.map((s) => (<option key={s.meshId} value={s.meshId}>
                        {s.meshId}
                      </option>))}
                  </select>
                  <select aria-label="权重传递模式" value={transferMode} onChange={(e) => setTransferMode(e.target.value as 'index' | 'nearest' | 'interpolate')}>
                    <option value="index">同拓扑</option>
                    <option value="nearest">最近点</option>
                    <option value="interpolate">三角形插值</option>
                  </select>
                  <label>
                    <input aria-label="镜像传递权重" type="checkbox" checked={mirror} onChange={(e) => setMirror(e.target.checked)}/>
                    镜像 X=0
                  </label>
                  <input aria-label="权重传递容差" type="number" min="0" value={transferTolerance} onChange={(e) => setTransferTolerance(Number(e.target.value))}/>
                  <textarea aria-label="权重骨骼映射" value={boneMapping} onChange={(e) => setBoneMapping(e.target.value)}/>
                  <button disabled={state.locked || !sourceMesh} onClick={() => {
                    try {
                        const mapping = JSON.parse(boneMapping) as Record<string, string>;
                        if (!mapping ||
                            typeof mapping !== 'object' ||
                            Array.isArray(mapping) ||
                            Object.values(mapping).some((v) => typeof v !== 'string'))
                            throw new RangeError('Invalid bone mapping');
                        kernel.execute(state.documentRevision, [
                            transferWeights(doc, sourceMesh, mesh.id, transferMode, mirror, transferTolerance, mapping, state.parameters, selectedWeightScope ? vertices : undefined),
                        ]);
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                    传递权重到当前网格
                  </button>
                </fieldset>
              </RememberedGroup>
            </>)}
        </fieldset>)}
      {error && <p role="alert">{error}</p>}
    </section>);
}
