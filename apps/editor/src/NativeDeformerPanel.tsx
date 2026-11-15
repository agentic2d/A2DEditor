import { OperationHint } from './OperationHint';
import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { editNativeStructure, type NativeStructureRequest, } from '../../../packages/edit/src/native-structure';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
export function NativeDeformerPanel({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const { session, state } = interaction;
    const [id, setId] = useState(''), [kind, setKind] = useState<'warp' | 'rotation'>('warp');
    const [parent, setParent] = useState(''), [columns, setColumns] = useState(2), [rows, setRows] = useState(2), [error, setError] = useState('');
    const cascade = doc.authoring?.nativeCascade;
    const selected = state.selection.length === 1 ? state.selection[0] : undefined;
    const node = cascade?.deformers.find((n) => n.id === selected);
    const mesh = doc.meshes.find((n) => n.id === selected);
    const binding = cascade?.bindings.find((n) => n.meshId === selected);
    const run = (request: NativeStructureRequest) => {
        try {
            editNativeStructure(kernel, state.documentRevision, request);
            setError('');
            if (request.mode === 'create') {
                session?.update(session.inspect().revision, { selection: [request.id], vertex: null });
                setId('');
            }
        }
        catch (e) {
            setError(String(e));
        }
    };
    const options = (<>
      <option value="">无父节点（native 根）</option>
      {cascade?.deformers.map((n) => (<option key={n.id} value={n.id}>
          {n.id} (native-{n.type})
        </option>))}
    </>);
    return (<section aria-label="原生变形器编辑">
      <h3>原生变形器</h3>
      <p>
        Native 使用 Cubism Y-down 局部坐标。不会自动转换
        legacy；重挂接保持局部数据，不保证世界外观不变。
      </p>
      <OperationHint reason={state.locked ? '交互已锁定' : !id.trim() ? '创建需要唯一对象 ID' : null}/>
      <fieldset disabled={state.locked}>
        <legend>创建 Native</legend>
        <label>
          对象 ID
          <input aria-label="新变形器 ID" value={id} onChange={(e) => setId(e.target.value)}/>
        </label>
        <label>
          类型
          <select aria-label="新变形器类型" value={kind} onChange={(e) => setKind(e.target.value as 'warp' | 'rotation')}>
            <option value="warp">Native Warp</option>
            <option value="rotation">Native Rotation</option>
          </select>
        </label>
        <label>
          父节点
          <select aria-label="创建父节点" value={parent} onChange={(e) => setParent(e.target.value)}>
            {options}
          </select>
        </label>
        {kind === 'warp' && (<>
            <label>
              列
              <input aria-label="Warp 列数" type="number" min={1} max={64} value={columns} onChange={(e) => setColumns(Number(e.target.value))}/>
            </label>
            <label>
              行
              <input aria-label="Warp 行数" type="number" min={1} max={64} value={rows} onChange={(e) => setRows(Number(e.target.value))}/>
            </label>
          </>)}
        <button disabled={!id.trim()} onClick={() => run({ mode: 'create', id, kind, parentId: parent || null, columns, rows })}>
          创建原生变形器
        </button>
      </fieldset>
      {node && (<OperationHint reason={cascade?.deformers.some((n) => n.parentId === node.id) ||
                cascade?.bindings.some((b) => b.parentId === node.id)
                ? '删除前需解除子节点／网格引用'
                : null}/>)}
      {mesh && (<OperationHint reason={mesh.parentId !== null
                ? '存在 legacy 父节点，不能混用 Native 绑定'
                : !binding
                    ? '未绑定 Native，不能解除绑定'
                    : null}/>)}
      {node && (<fieldset disabled={state.locked}>
          <legend>
            {node.id} (native-{node.type})
          </legend>
          <label>
            父节点
            <select aria-label="变形器父节点" value={node.parentId ?? ''} onChange={(e) => run({ mode: 'parent', id: node.id, parentId: e.target.value || null })}>
              {options}
            </select>
          </label>
          <button onClick={() => run({ mode: 'remove', id: node.id })}>删除原生变形器</button>
        </fieldset>)}
      {mesh && (<fieldset disabled={state.locked}>
          <legend>{mesh.id} 网格绑定</legend>
          <p>
            {binding ? 'Native 坐标绑定' : `未绑定 Native；legacy 父节点：${mesh.parentId ?? '无'}`}
            。存在 legacy 几何绑定时内核会拒绝 Native 挂接。
          </p>
          <label>
            Native 父节点
            <select aria-label="网格 Native 父节点" value={binding?.parentId ?? ''} onChange={(e) => run({ mode: 'bind', meshId: mesh.id, parentId: e.target.value || null })}>
              {options}
            </select>
          </label>
          <button onClick={() => run({ mode: 'bind', meshId: mesh.id, parentId: null })}>
            绑定 Native 根
          </button>
          <button disabled={!binding} onClick={() => run({ mode: 'bind', meshId: mesh.id, parentId: null, detach: true })}>
            解除 Native 绑定
          </button>
        </fieldset>)}
      {error && <p role="alert">{error}</p>}
    </section>);
}
