import { inspectSkinWeights } from '../../../packages/edit/src/skin-diagnostics';
import { cleanupWeights, transferWeights } from '../../../packages/edit/src/skin-workflows';
import type { SkinWeight } from '../../../packages/model/src/skeleton';
import { normalizeSkinWeights } from '../../../packages/edit/src/skin-weight-tools';
import { OperationHint } from './OperationHint';
import { tr } from './i18n';
import { SkeletonFitPreview } from './SkeletonFitPreview';
import { optionalSkeletonCommands } from '../../../packages/edit/src/skeleton-optional';
import { humanoidTemplate } from '../../../packages/edit/src/skeleton-template';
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
    const [chainName, setChainName] = useState(''), [bend, setBend] = useState<1 | -1>(1), [chainRow, setChainRow] = useState(0);
    const [calibrationText, setCalibrationText] = useState('');
    const [templatePrefix, setTemplatePrefix] = useState('human.'), [withTail, setWithTail] = useState(false), [withWings, setWithWings] = useState(false);
    const { session, state } = interaction, bones = doc.authoring?.bones ?? [];
    const [id, setId] = useState(''), [parent, setParent] = useState(''), [parameter, setParameter] = useState(''), [chainId, setChainId] = useState(''), [chainBones, setChainBones] = useState<string[]>([]), [chain, setChain] = useState(''), [blend, setBlend] = useState(0.2), [mode, setMode] = useState<'linear' | 'joint-angle'>('linear'), [rows, setRows] = useState<{
        boneId: string;
        weight: number;
    }[]>([{ boneId: '', weight: 1 }]), [error, setError] = useState('');
    const bone = state.selection.length === 1 ? bones.find((b) => b.id === state.selection[0]) : undefined;
    const [targetDraft, setTargetDraft] = useState({ x: 0, y: 0, enabled: true });
    useEffect(() => {
        setTargetDraft(bone?.ikTarget ?? { x: bone?.tail[0] ?? 0, y: bone?.tail[1] ?? 0, enabled: true });
    }, [bone]);
    const [ikDraft, setIkDraft] = useState({
        chainLength: 3,
        iterations: 32,
        tolerance: 0.001,
        bendDirection: 0,
    });
    useEffect(() => {
        setIkDraft(bone?.ik ?? { chainLength: 3, iterations: 32, tolerance: 0.001, bendDirection: 0 });
    }, [bone]);
    const mesh = doc.meshes.find((m) => state.selection.includes(m.id));
    const skin = doc.authoring?.skins?.find((s) => s.meshId === mesh?.id);
    const vertices = mesh && state.topology?.meshId === mesh.id
        ? [...coveredVertexIndices(state.topology.elements, mesh.indices)]
        : mesh && state.vertex?.meshId === mesh.id
            ? [state.vertex.index]
            : [];
    useEffect(() => {
        const current = doc.authoring?.chains?.find((c) => c.id === chain);
        if (current) {
            setChainId(current.id);
            setChainName(current.name);
            setChainBones([...current.boneIds]);
            setBend(current.bend);
        }
        else {
            setChain('');
            setChainId('');
            setChainName('');
            setChainBones([]);
        }
        setChainRow(0);
    }, [state.documentRevision]);
    useEffect(() => {
        setRows([{ boneId: '', weight: 1 }]);
    }, [mesh?.id, JSON.stringify(vertices), state.documentRevision]);
    const mixedWeights = !!skin &&
        vertices.length > 1 &&
        vertices.some((v) => JSON.stringify(skin.vertices[v]) !== JSON.stringify(skin.vertices[vertices[0]!]));
    const storedChain = doc.authoring?.chains?.find((c) => c.id === chain);
    const chainDirty = !!chainId &&
        (!storedChain ||
            chainId !== storedChain.id ||
            (chainName || chainId) !== storedChain.name ||
            bend !== storedChain.bend ||
            JSON.stringify(chainBones) !== JSON.stringify(storedChain.boneIds));
    const [weightClipboard, setWeightClipboard] = useState<readonly SkinWeight[] | null>(null);
    const run = (commands: unknown[], select?: string) => {
        try {
            if (select &&
                [...bones, ...doc.meshes, ...doc.rotations, ...(doc.authoring?.parts ?? [])].some((n) => n.id === select))
                throw new Error('对象 ID 已存在');
            kernel.executeInput(state.documentRevision, commands);
            setError('');
            if (select)
                session?.update(session.inspect().revision, {
                    selection: [select],
                    vertex: null,
                    topology: null,
                });
        }
        catch (e) {
            setError(String(e));
        }
    };
    const boneOptions = (<>
      <option value="">请选择骨骼</option>
      {bones.map((b) => (<option key={b.id} value={b.id}>
          {b.name} ({b.id})
        </option>))}
    </>);
    return (<section aria-label={tr('Skeleton and skinning editor')}>
      <h3>骨骼与蒙皮</h3>
      <OperationHint reason={state.locked
            ? '交互已锁定'
            : doc.authoring?.nativeCascade
                ? 'Native 变形链与 legacy 骨骼几何修改不兼容'
                : mesh && !chain
                    ? '自动绑定需要选择骨骼链'
                    : !bone && !mesh
                        ? '请选择骨骼或网格'
                        : null}/>
      <details>
        <summary>外部校准覆盖（画布像素 Y-down）</summary>
        <p>anchors=[left,top,right,bottom,shoulderY,hipY]；head=[pivotX,pivotY,crownX,crownY]。</p>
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
      <fieldset disabled={state.locked}>
        <legend>人形比例骨架（不自动拟合素材）</legend>
        <SkeletonFitPreview kernel={kernel} interaction={interaction} prefix={templatePrefix}/>
        <input aria-label="骨架预设前缀" value={templatePrefix} onChange={(e) => setTemplatePrefix(e.target.value)}/>
        <label>
          <input aria-label="预设尾巴" type="checkbox" checked={withTail} onChange={(e) => setWithTail(e.target.checked)}/>
          尾巴
        </label>
        <label>
          <input aria-label="预设翅膀" type="checkbox" checked={withWings} onChange={(e) => setWithWings(e.target.checked)}/>
          翅膀
        </label>
        <button onClick={() => {
            const commands = humanoidTemplate(templatePrefix, withTail, withWings);
            if (commands.some((c) => c.type === 'bone.put' && bones.some((b) => b.id === c.bone.id))) {
                setError('预设 ID 冲突，请更换前缀');
                return;
            }
            run(commands);
        }}>
          创建人形比例骨架
        </button>
      </fieldset>
      <fieldset disabled={state.locked}>
        <legend>已有角色链</legend>
        <p>使用上方骨架前缀定位角色；移除前需显式解除依赖。</p>
        {(['tail', 'wing'] as const).map((role) => (<label key={role}>
            <input aria-label={`已有角色链 ${role}`} type="checkbox" checked={bones.some((b) => role === 'tail'
                ? b.id.startsWith(`${templatePrefix}tail_`)
                : b.id.startsWith(`${templatePrefix}left_wing_`))} onChange={(e) => {
                try {
                    const commands = optionalSkeletonCommands(doc, templatePrefix, role, e.target.checked);
                    if (commands.length)
                        run(commands);
                }
                catch (error) {
                    setError(String(error));
                }
            }}/>
            {role === 'tail' ? '尾巴' : '翅膀'}
          </label>))}
      </fieldset>
      <label>
        <input aria-label="启用骨架" type="checkbox" checked={doc.authoring?.skeletonEnabled !== false} disabled={state.locked || !doc.authoring} onChange={(e) => run([{ type: 'skeleton.enabled', enabled: e.target.checked }])}/>
        启用骨架变形（保留绑定与权重）
      </label>
      <p>
        局部创作绑定不保证世界空间无损。权重总和、影响预算和 joint-angle 父子配对由内核校验；Native
        与 legacy 几何不兼容时拒绝修改。
      </p>
      <fieldset disabled={state.locked}>
        <legend>{tr('Create bone')}</legend>
        <label>
          ID
          <input aria-label={tr('Bone ID')} value={id} onChange={(e) => setId(e.target.value)}/>
        </label>
        <label>
          父骨骼
          <select aria-label="新骨骼父节点" value={parent} onChange={(e) => setParent(e.target.value)}>
            {boneOptions}
          </select>
        </label>
        <label>
          参数
          <select aria-label={tr('Bone driver parameter')} value={parameter} onChange={(e) => setParameter(e.target.value)}>
            <option value="">请选择参数</option>
            {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
                {p.name ?? p.id}
              </option>))}
          </select>
        </label>
        <button disabled={!id || !parameter} onClick={() => {
            const p = bones.find((b) => b.id === parent), head = p?.tail ?? [0, 0];
            run([
                {
                    type: 'bone.put',
                    bone: {
                        id,
                        name: id,
                        parentId: parent || null,
                        head,
                        tail: [head[0]! + 0.25, head[1]],
                        direction: 1,
                        minAngle: -90,
                        maxAngle: 90,
                        parameterId: parameter,
                        drawableIds: [],
                    },
                },
            ], id);
        }}>
          {tr('Create bone')}
        </button>
      </fieldset>
      {bone && (<fieldset disabled={state.locked}>
          <legend>{bone.name} 骨骼关系</legend>
          <fieldset>
            <legend>固定 IK 目标</legend>
            {(['x', 'y'] as const).map((axis) => (<label key={axis}>
                目标 {axis.toUpperCase()}
                <input aria-label={`固定 IK 目标 ${axis.toUpperCase()}`} type="number" step="any" value={targetDraft[axis]} onChange={(e) => setTargetDraft({ ...targetDraft, [axis]: Number(e.target.value) })}/>
              </label>))}
            <label>
              <input type="checkbox" aria-label="启用固定 IK 目标" checked={targetDraft.enabled} onChange={(e) => setTargetDraft({ ...targetDraft, enabled: e.target.checked })}/>
              启用
            </label>
            <button onClick={() => run([{ type: 'bone.put', bone: { ...bone, ikTarget: targetDraft } }])}>
              保存固定 IK 目标
            </button>
            <button onClick={() => setTargetDraft(bone.ikTarget ?? { x: bone.tail[0], y: bone.tail[1], enabled: true })}>
              取消固定 IK 目标草稿
            </button>
            <button disabled={!bone.ikTarget} onClick={() => {
                const next = { ...bone };
                delete next.ikTarget;
                run([{ type: 'bone.put', bone: next }]);
            }}>
              移除固定 IK 目标
            </button>
            <button onClick={() => run([{ type: 'skeleton.targets.solve' }])}>
              求解全部固定 IK 目标
            </button>
          </fieldset>

          <fieldset>
            <legend>每骨 IK 配置</legend>
            {(['chainLength', 'iterations', 'tolerance'] as const).map((key) => (<label key={key}>
                {{
                    chainLength: 'IK 链长度',
                    iterations: 'IK 迭代次数',
                    tolerance: 'IK 容差（模型坐标）',
                }[key]}
                <input aria-label={{
                    chainLength: 'IK 链长度',
                    iterations: 'IK 迭代次数',
                    tolerance: 'IK 容差（模型坐标）',
                }[key]} type="number" step={key === 'tolerance' ? 'any' : 1} value={ikDraft[key]} onChange={(e) => setIkDraft({ ...ikDraft, [key]: Number(e.target.value) })}/>
              </label>))}
            <select aria-label="IK 弯曲方向" value={ikDraft.bendDirection} onChange={(e) => setIkDraft({ ...ikDraft, bendDirection: Number(e.target.value) })}>
              <option value={0}>沿用骨骼链</option>
              <option value={1}>正向</option>
              <option value={-1}>反向</option>
            </select>
            <button onClick={() => run([{ type: 'bone.put', bone: { ...bone, ik: ikDraft } }])}>
              应用 IK 配置
            </button>
            <button onClick={() => setIkDraft(bone.ik ?? { chainLength: 3, iterations: 32, tolerance: 0.001, bendDirection: 0 })}>
              取消 IK 配置草稿
            </button>
          </fieldset>

          <label>
            父骨骼
            <select aria-label="骨骼父节点" value={bone.parentId ?? ''} onChange={(e) => run([{ type: 'bone.put', bone: { ...bone, parentId: e.target.value || null } }])}>
              {boneOptions}
            </select>
          </label>
          <label>
            驱动参数
            <select aria-label="修改骨骼驱动参数" value={bone.parameterId} onChange={(e) => run([{ type: 'bone.put', bone: { ...bone, parameterId: e.target.value } }])}>
              {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
                  {p.name ?? p.id}
                </option>))}
            </select>
          </label>
          <label>
            刚性绑定对象
            <select aria-label="骨骼刚性绑定对象" multiple value={[...bone.drawableIds]} onChange={(e) => run([
                {
                    type: 'bone.put',
                    bone: {
                        ...bone,
                        drawableIds: [...e.target.selectedOptions].map((o) => o.value),
                    },
                },
            ])}>
              {doc.meshes.map((m) => (<option key={m.id} value={m.id}>
                  {m.id}
                </option>))}
            </select>
          </label>
          <button onClick={() => run([{ type: 'bone.remove', boneId: bone.id }])}>删除骨骼</button>
        </fieldset>)}
      <fieldset disabled={state.locked}>
        <legend>骨骼链（按父到子顺序选择）</legend>
        <input aria-label="骨骼链 ID" value={chainId} onChange={(e) => setChainId(e.target.value)}/>
        <div>
          {bones.map((b) => (<label key={b.id}>
              <input type="checkbox" aria-label={`链骨骼 ${b.id}`} checked={chainBones.includes(b.id)} onChange={(e) => setChainBones(e.target.checked
                ? [...chainBones, b.id]
                : chainBones.filter((id) => id !== b.id))}/>
              {b.name}
            </label>))}
        </div>
        {chainBones.some((id, i) => i > 0 && bones.find((b) => b.id === id)?.parentId !== chainBones[i - 1]) && <p role="alert">链顺序必须为相邻父到子；保存时由内核拒绝非法顺序。</p>}
        {chainDirty && <p role="status">骨骼链有未保存更改；加载其他链会替换当前草稿。</p>}
        <button disabled={!chainBones.length || state.locked} onClick={() => session?.update(session.inspect().revision, {
            selection: chainBones,
            vertex: null,
            topology: null,
        })}>
          选择链中骨骼
        </button>
        <button disabled={state.locked} onClick={() => {
            setChain('');
            setChainId('');
            setChainName('');
            setChainBones([]);
            setChainRow(0);
            setBend(1);
        }}>
          清空链编辑草稿
        </button>
        <p>{chainBones.join(' → ')}</p>
        <label>
          链名称
          <input aria-label="骨骼链名称" value={chainName} onChange={(e) => setChainName(e.target.value)}/>
        </label>
        <select aria-label="链骨骼顺序" size={Math.max(2, Math.min(6, chainBones.length))} value={chainRow} onChange={(e) => setChainRow(Number(e.target.value))}>
          {chainBones.map((id, i) => (<option key={i} value={i}>
              {id}
            </option>))}
        </select>
        {([-1, 1] as const).map((delta) => (<button key={delta} disabled={chainRow + delta < 0 || chainRow + delta >= chainBones.length} onClick={() => {
                const next = [...chainBones];
                [next[chainRow], next[chainRow + delta]] = [next[chainRow + delta]!, next[chainRow]!];
                setChainBones(next);
                setChainRow(chainRow + delta);
            }}>
            {delta < 0 ? '链骨骼上移' : '链骨骼下移'}
          </button>))}
        <select aria-label="链弯曲方向" value={bend} onChange={(e) => setBend(Number(e.target.value) as 1 | -1)}>
          <option value={1}>正向</option>
          <option value={-1}>反向</option>
        </select>
        {(!chainId || chainBones.length < 2) && <p>保存链需要 ID 和至少两个按父到子排列的骨骼。</p>}
        <button disabled={!chainId || chainBones.length < 2} onClick={() => run([
            {
                type: 'chain.put',
                chain: { id: chainId, name: chainName || chainId, boneIds: chainBones, bend },
            },
        ])}>
          保存骨骼链
        </button>
        <select aria-label="绑定骨骼链" value={chain} onChange={(e) => {
            setChain(e.target.value);
            const c = doc.authoring?.chains?.find((c) => c.id === e.target.value);
            if (!c) {
                setChainId('');
                setChainName('');
                setChainBones([]);
                setChainRow(0);
            }
            if (c) {
                setChainId(c.id);
                setChainName(c.name);
                setChainBones([...c.boneIds]);
                setBend(c.bend);
                setChainRow(0);
            }
        }}>
          <option value="">请选择链</option>
          {doc.authoring?.chains?.map((c) => (<option key={c.id} value={c.id}>
              {c.name}
            </option>))}
        </select>
        <button disabled={!chain} onClick={() => run([{ type: 'chain.remove', chainId: chain }])}>
          删除骨骼链
        </button>
      </fieldset>
      {mesh && (<fieldset disabled={state.locked}>
          <legend>{mesh.id} 蒙皮</legend>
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
          {skin &&
                (() => {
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

          <label>
            过渡宽度
            <input aria-label="自动绑定过渡宽度" type="number" min={0} step="any" value={blend} onChange={(e) => setBlend(Number(e.target.value))}/>
          </label>
          <button disabled={!chain} onClick={() => run([{ type: 'skin.auto', meshId: mesh.id, chainId: chain, blendWidth: blend }])}>
            自动绑定／重新绑定
          </button>
          <select aria-label="蒙皮模式" value={skin?.mode ?? mode} onChange={(e) => {
                const value = e.target.value as 'linear' | 'joint-angle';
                setMode(value);
                if (skin)
                    run([{ type: 'skin.put', skin: { ...skin, mode: value } }]);
            }}>
            <option value="linear">linear（最多四影响）</option>
            <option value="joint-angle">joint-angle（父子配对）</option>
          </select>
          <button disabled={!bones.length} onClick={() => run([
                {
                    type: 'skin.put',
                    skin: {
                        meshId: mesh.id,
                        mode,
                        vertices: Array.from({ length: mesh.forms[0]!.length / 2 }, () => [
                            { boneId: rows[0]?.boneId || bones[0]!.id, weight: 1 },
                        ]),
                    },
                },
            ])}>
            {tr('Initialize whole-mesh single-bone weights')}
          </button>
          <button disabled={!skin} onClick={() => run([{ type: 'skin.remove', meshId: mesh.id }])}>
            解除蒙皮
          </button>
          <p>选中顶点：{vertices.join(', ') || '无（请在画布选点、边或面）'}</p>
          {skin && (<fieldset aria-label="蒙皮清理与传递">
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
            </fieldset>)}
          {skin && (<>
              {mixedWeights && <p role="note">多选权重为混合值；读取首点后应用会覆盖全部选点。</p>}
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
                      <td>{skin.vertices[v]!.map((w) => `${w.boneId}: ${w.weight}`).join(', ')}</td>
                      <td>{skin.vertices[v]!.reduce((n, w) => n + w.weight, 0)}</td>
                    </tr>))}
                </tbody>
              </table>
              <button disabled={!vertices.length} onClick={() => setRows(skin.vertices[vertices[0]!]!.map((w) => ({ ...w })))}>
                {tr('Read first selected vertex weights')}
              </button>
              <button disabled={!vertices.length} onClick={() => {
                    setRows(skin.vertices[vertices[0]!]!.map((w) => ({ ...w })));
                    setError('');
                }}>
                {tr('Cancel weight draft')}
              </button>
              <div aria-label="权重草稿快捷操作">
                <button onClick={() => setRows(rows.map((r) => ({ ...r, weight: 1 / rows.length })))} disabled={!rows.length}>
                  等分草稿权重
                </button>
                <button disabled={!rows.length ||
                    !Number.isFinite(rows.reduce((n, r) => n + r.weight, 0)) ||
                    rows.reduce((n, r) => n + r.weight, 0) <= 0} onClick={() => {
                    const sum = rows.reduce((n, r) => n + r.weight, 0);
                    setRows(rows.map((r) => ({ ...r, weight: r.weight / sum })));
                }}>
                  归一化草稿权重
                </button>
                <button onClick={() => setRows(rows.filter((r) => r.weight !== 0))}>
                  移除零权重影响
                </button>
                <button onClick={() => setRows([])}>清空权重草稿</button>
                <p>仅修改草稿；仍需应用选点权重。无选点时不会写入。</p>
              </div>
              {rows.map((r, i) => (<div key={i}>
                  <select aria-label={tr('Influence bone', { index: i })} value={r.boneId} onChange={(e) => setRows(rows.map((v, j) => (j === i ? { ...v, boneId: e.target.value } : v)))}>
                    {boneOptions}
                  </select>
                  <input aria-label={tr('Influence weight', { index: i })} type="number" min={0} max={1} step="any" value={r.weight} onChange={(e) => setRows(rows.map((v, j) => j === i ? { ...v, weight: Number(e.target.value) } : v))}/>
                  <button onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                    移除影响 {i}
                  </button>
                </div>))}
              <button disabled={rows.length >= 4} onClick={() => setRows([...rows, { boneId: '', weight: 0 }])}>
                {tr('Add influence')}
              </button>
              <button onClick={() => {
                    try {
                        setRows(normalizeSkinWeights(rows));
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                {tr('Normalize weight draft')}
              </button>
              <button onClick={() => setWeightClipboard(structuredClone(rows))}>
                复制权重草稿
              </button>
              <button disabled={!weightClipboard} onClick={() => {
                    if (weightClipboard)
                        setRows(structuredClone([...weightClipboard]));
                }}>
                粘贴权重草稿
              </button>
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
              <p>草稿总权重：{rows.reduce((n, w) => n + w.weight, 0)}</p>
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
            </>)}
        </fieldset>)}
      {error && <p role="alert">{error}</p>}
    </section>);
}
