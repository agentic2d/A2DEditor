import { tr } from './i18n';
import { InfoTip } from './InfoTip';
import { deleteNativeChain } from '../../../packages/edit/src/hierarchy-chain-delete';
import { hierarchyChains } from '../../../packages/edit/src/hierarchy-chains';
import { hierarchySearch } from '../../../packages/edit/src/hierarchy-search';
import { reparentHierarchy } from '../../../packages/edit/src/hierarchy-parent';
import { selectHierarchyRows } from '../../../packages/edit/src/hierarchy-selection';
import { RememberedGroup } from './RememberedGroup';
import { SkeletonUtilities } from './SkeletonUtilities';
import { SkeletonPanel } from './SkeletonPanel';
import { NativeFormFields } from './NativeFormFields';
import { NativeDeformerPanel } from './NativeDeformerPanel';
import { RigDetails } from './RigDetails';
import { useRef, useState } from 'react';
import { hierarchyRows } from '../../../packages/edit/src/hierarchy-rows';
import { objectProperties, editableProperty, setObjectProperty, } from '../../../packages/edit/src/object-properties';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
type Row = {
    id: string;
    parentId: string | null;
    type: string;
    name?: string;
};
export function ObjectPanels({ document: doc, interaction, kernel, }: {
    document: EditorDocument;
    kernel: EditorKernel;
    interaction: ReturnType<typeof useSession>;
}) {
    const anchor = useRef<string | null>(null);
    const [compact, setCompact] = useState(false);
    const [query, setQuery] = useState('');
    const [menu, setMenu] = useState<{
        id: string;
        title: string;
    } | null>(null);
    const carried = useRef<{
        id: string;
        title: string;
        revision: number;
    } | null>(null);
    const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
    const [focus, setFocus] = useState<Record<string, string>>({});
    const [error, setError] = useState('');
    const { session, state } = interaction;
    const parts = doc.authoring?.parts ?? [];
    const sources: Row[] = (doc.authoring?.layers ?? []).map((n) => ({ ...n, type: n.kind }));
    const objects: Row[] = [
        ...parts.map((n) => ({ ...n, type: 'part' })),
        ...doc.meshes.map((n) => ({
            id: n.id,
            parentId: doc.authoring?.appearances?.find((a) => a.meshId === n.id)?.partId ?? null,
            type: 'mesh',
        })),
    ];
    const deform: Row[] = [
        ...doc.rotations.map((n) => ({ ...n, type: 'legacy-rotation' })),
        ...(doc.authoring?.warps ?? []).map((n) => ({ ...n, type: 'legacy-warp' })),
        ...(doc.authoring?.nativeCascade?.deformers ?? []).map((n) => ({
            ...n,
            type: `native-${n.type}`,
        })),
        ...doc.meshes.map((n) => ({
            ...n,
            parentId: doc.authoring?.nativeCascade?.bindings.some((b) => b.meshId === n.id)
                ? doc.authoring.nativeCascade.bindings.find((b) => b.meshId === n.id)!.parentId
                : n.parentId,
            type: 'mesh',
        })),
    ];
    function tree(title: string, input: Row[]) {
        const chains = title === '变形父链' ? hierarchyChains(input) : [];
        const hidden = compact && !query.trim() ? new Set(chains.flatMap((c) => c.slice(1))) : new Set<string>();
        const chainHead = Object.fromEntries(chains.flatMap((c) => c.slice(1).map((id) => [id, c[0]!])));
        const display = input
            .filter((r) => !hidden.has(r.id))
            .map((r) => ({
            ...r,
            parentId: r.parentId && hidden.has(r.parentId) ? chainHead[r.parentId]! : r.parentId,
        }));
        const visible = hierarchySearch(input, query);
        const all = hierarchyRows(display).filter((r) => !visible || visible.has(r.id));
        const rows = all.filter((row, index) => {
            let depth = row.depth;
            for (let i = index - 1; i >= 0; i--) {
                const p = all[i]!;
                if (p.depth < depth) {
                    if (!visible && collapsed.has(`${title}:${p.id}`))
                        return false;
                    depth = p.depth;
                }
            }
            return true;
        });
        const branch = (id: string) => setCollapsed((old) => {
            const next = new Set(old), key = `${title}:${id}`;
            if (next.has(key))
                next.delete(key);
            else
                next.add(key);
            return next;
        });
        function choose(id: string, range: boolean, additive: boolean) {
            const next = selectHierarchyRows(rows.map((r) => r.id), state.selection, id, anchor.current, range, additive);
            anchor.current = next.anchor;
            setFocus((old) => ({ ...old, [title]: id }));
            session?.update(session.inspect().revision, {
                selection: next.selection,
                vertex: null,
                topology: null,
            });
        }
        return (<section className="hierarchy-section" aria-label={title}>
        {['模型对象层级', '变形父链', '骨骼层级'].includes(title) && (<button onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
                    e.preventDefault();
                    const c = carried.current;
                    carried.current = null;
                    if (!c || c.title !== title || state.locked)
                        return;
                    try {
                        reparentHierarchy(kernel, c.revision, c.id, null, title === '模型对象层级' ? 'objects' : title === '骨骼层级' ? 'bones' : 'deform');
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
            拖到根级 {title}
          </button>)}
        <h3>
          {title}{' '}
          <InfoTip text={tr('Select an object row to inspect or edit it. It does not create an object.')}/>
        </h3>
        {title === '变形父链' && (<label>
            <input aria-label="压缩变形链" type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)}/>
            压缩单子节点链
          </label>)}
        <button onClick={() => setCollapsed((old) => new Set([...old].filter((key) => !key.startsWith(`${title}:`))))}>
          展开全部 {title}
        </button>
        <button onClick={() => setCollapsed((old) => new Set([
                ...old,
                ...all
                    .filter((r) => input.some((n) => n.parentId === r.id))
                    .map((r) => `${title}:${r.id}`),
            ]))}>
          折叠全部 {title}
        </button>
        <div className="object-tree" role="tree" aria-label={title} aria-multiselectable="true">
          {rows.map((row, index) => (<div className="object-tree-row" style={{ paddingInlineStart: `${row.depth * 16}px` }} key={row.id} role="treeitem" aria-level={row.depth + 1} aria-selected={state.selection.includes(row.id)} aria-expanded={input.some((n) => n.parentId === row.id)
                    ? !collapsed.has(`${title}:${row.id}`)
                    : undefined}>
              {input.some((n) => n.parentId === row.id) && (<button tabIndex={-1} aria-label={`折叠展开 ${row.id}`} onClick={() => branch(row.id)}>
                  {collapsed.has(`${title}:${row.id}`) ? '▸' : '▾'}
                </button>)}
              <button draggable={['模型对象层级', '变形父链', '骨骼层级'].includes(title) && !state.locked} onDragStart={(e) => {
                    carried.current = { id: row.id, title, revision: kernel.inspect().revision };
                    e.dataTransfer.setData('text/plain', row.id);
                }} onDragEnd={() => {
                    carried.current = null;
                }} onDragOver={(e) => {
                    if (carried.current?.title === title)
                        e.preventDefault();
                }} onDrop={(e) => {
                    e.preventDefault();
                    const c = carried.current;
                    carried.current = null;
                    if (!c || c.title !== title || state.locked)
                        return;
                    try {
                        const rect = e.currentTarget.getBoundingClientRect(), fraction = (e.clientY - rect.top) / Math.max(1, rect.height);
                        if (fraction < 0.25 || fraction > 0.75) {
                            const source = input.find((n) => n.id === c.id), target = input.find((n) => n.id === row.id);
                            const domain = title === '骨骼层级'
                                ? 'bones'
                                : title === '变形父链'
                                    ? 'native'
                                    : source?.type === 'part' && target?.type === 'part'
                                        ? 'parts'
                                        : source?.type === 'mesh' && target?.type === 'mesh'
                                            ? 'meshes'
                                            : null;
                            if (!domain)
                                throw new RangeError('排序需要相同对象类型');
                            kernel.executeInput(c.revision, [
                                {
                                    type: 'hierarchy.order',
                                    id: c.id,
                                    targetId: row.id,
                                    domain,
                                    position: fraction < 0.25 ? 'before' : 'after',
                                },
                            ]);
                            setError('');
                            return;
                        }
                        reparentHierarchy(kernel, c.revision, c.id, row.id, title === '模型对象层级'
                            ? 'objects'
                            : title === '骨骼层级'
                                ? 'bones'
                                : 'deform');
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }} onContextMenu={(e) => {
                    e.preventDefault();
                    if (!state.selection.includes(row.id))
                        choose(row.id, false, false);
                    setMenu({ id: row.id, title });
                }} data-tree-row="true" data-tree-id={row.id} tabIndex={(focus[title] && rows.some((r) => r.id === focus[title])
                    ? focus[title]
                    : rows[0]?.id) === row.id
                    ? 0
                    : -1} onFocus={() => setFocus((old) => ({ ...old, [title]: row.id }))} aria-pressed={state.selection.includes(row.id)} className="object-tree-select" aria-label={`${row.name ?? row.id} (${row.type})`} title={tr('Select object details', { id: row.id, type: row.type })} onClick={(event) => choose(row.id, event.shiftKey, event.ctrlKey || event.metaKey)} onKeyDown={(event) => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                        event.preventDefault();
                        const hasChildren = input.some((n) => n.parentId === row.id), isCollapsed = collapsed.has(`${title}:${row.id}`);
                        if (event.key === 'ArrowRight' && hasChildren && isCollapsed) {
                            branch(row.id);
                            return;
                        }
                        if (event.key === 'ArrowLeft' && hasChildren && !isCollapsed) {
                            branch(row.id);
                            return;
                        }
                        const target = event.key === 'ArrowRight'
                            ? rows[index + 1]
                            : rows.find((r) => r.id === row.parentId);
                        if (target) {
                            choose(target.id, event.shiftKey, event.ctrlKey || event.metaKey);
                            event.currentTarget
                                .closest('[role="tree"]')
                                ?.querySelector<HTMLButtonElement>(`button[data-tree-id="${CSS.escape(target.id)}"]`)
                                ?.focus();
                        }
                        return;
                    }
                    if (event.key === ' ') {
                        event.preventDefault();
                        choose(row.id, event.shiftKey, event.ctrlKey || event.metaKey);
                        return;
                    }
                    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
                        return;
                    event.preventDefault();
                    const next = event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                            ? rows.length - 1
                            : Math.max(0, Math.min(rows.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
                    const target = rows[next]!;
                    choose(target.id, event.shiftKey, event.ctrlKey || event.metaKey);
                    const items = event.currentTarget
                        .closest('[role="tree"]')
                        ?.querySelectorAll<HTMLButtonElement>('button[data-tree-row]');
                    items?.[next]?.focus();
                }}>
                <span aria-hidden="true" className="object-kind-icon">
                  {row.type === 'mesh'
                    ? '▧'
                    : row.type.includes('rotation')
                        ? '↻'
                        : row.type.includes('warp')
                            ? '▦'
                            : '◇'}
                </span>
                <span className="object-tree-name">{row.name ?? row.id}</span>
                <span className="object-type-badge">({row.type})</span>
                {compact && !query.trim() && chains.find((c) => c[0] === row.id) && (<span aria-label={`链 ${row.id}`}>
                    {' '}
                    →{' '}
                    {chains
                        .find((c) => c[0] === row.id)!
                        .slice(1)
                        .join(' → ')}
                  </span>)}
              </button>
            </div>))}
        </div>
      </section>);
    }
    const records = state.selection.map((id) => objectProperties(doc, id));
    const keys = records.length
        ? Object.keys(records[0]!).filter((key) => records.every((r) => key in r))
        : [];
    return (<>
      <input aria-label="搜索对象树" value={query} onChange={(e) => setQuery(e.target.value)}/>
      {menu && (<div role="menu" aria-label="对象树菜单" onKeyDown={(e) => {
                if (e.key === 'Escape')
                    setMenu(null);
            }}>
          <button role="menuitem" onClick={() => {
                setMenu(null);
                document.querySelector<HTMLElement>('[aria-label="对象属性"] input')?.focus();
            }}>
            查看属性
          </button>
          <button role="menuitem" disabled={state.locked || !['模型对象层级', '变形父链', '骨骼层级'].includes(menu.title)} onClick={() => {
                try {
                    reparentHierarchy(kernel, state.documentRevision, menu.id, null, menu.title === '模型对象层级'
                        ? 'objects'
                        : menu.title === '骨骼层级'
                            ? 'bones'
                            : 'deform');
                    setError('');
                    setMenu(null);
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
            移到根级
          </button>
          <button role="menuitem" onClick={() => {
                session?.update(session.inspect().revision, {
                    selection: [],
                    vertex: null,
                    topology: null,
                });
                setMenu(null);
            }}>
            清空选择
          </button>
          <button role="menuitem" onClick={() => {
                setCollapsed((old) => new Set([...old].filter((k) => !k.startsWith(`${menu.title}:`))));
                setMenu(null);
            }}>
            展开分支
          </button>
          <button role="menuitem" onClick={() => {
                setCollapsed((old) => new Set([...old, `${menu.title}:${menu.id}`]));
                setMenu(null);
            }}>
            折叠分支
          </button>
          {menu.title === '变形父链' &&
                doc.authoring?.nativeCascade?.deformers.some((n) => n.id === menu.id) && (<>
                <button role="menuitem" disabled={state.locked} onClick={() => {
                    try {
                        deleteNativeChain(kernel, state.documentRevision, [menu.id]);
                        setMenu(null);
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                  删除当前变形器（保留子级）
                </button>
                <button role="menuitem" disabled={state.locked} onClick={() => {
                    try {
                        const chain = hierarchyChains(deform).find((c) => c.includes(menu.id)) ?? [
                            menu.id,
                        ];
                        deleteNativeChain(kernel, state.documentRevision, [...chain].reverse());
                        setMenu(null);
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
                  删除整条变形链（保留外部子级）
                </button>
              </>)}
          <button role="menuitem" onClick={() => setMenu(null)}>
            关闭菜单
          </button>
        </div>)}
      {tree('素材层级', sources)}
      {tree('模型对象层级', objects)}
      {tree('变形父链', deform)}
      {tree('物理配置', (doc.rigPhysics?.groups ?? []).map((n) => ({ ...n, parentId: null, type: 'physics' })))}
      {tree('骨骼层级', (doc.authoring?.bones ?? []).map((n) => ({ ...n, type: 'bone' })))}
      <section aria-label="对象属性">
        <h3>对象属性</h3>
        <button disabled={!records.length ||
            state.locked ||
            records.some((r) => !['mesh', 'rotation', 'part'].includes(String(r.type)))} onClick={() => {
            try {
                kernel.executeInput(kernel.inspect().revision, records.map((r) => r.type === 'part'
                    ? { type: 'part.remove', partId: r.id }
                    : { type: 'node.remove', nodeId: r.id }));
                setError('');
            }
            catch (error) {
                setError(String(error));
            }
        }}>
          删除所选对象
        </button>
        {error && (<p id="object-property-feedback" role="alert">
            {error}
          </p>)}
        {!records.length ? (<p>未选择对象</p>) : (<dl>
            {keys.map((key) => {
                const values = records.map((r) => JSON.stringify((r as Record<string, unknown>)[key]));
                return (<div key={key}>
                  <dt>{key}</dt>
                  <dd>
                    {records.every((r) => !r.editing && editableProperty(r.type, key)) ? (<input key={`${state.documentRevision}:${state.selection.join(',')}:${key}`} aria-label={key} disabled={state.locked} aria-describedby={error ? 'object-property-feedback' : undefined} type={typeof records[0]![key] === 'number' ? 'number' : 'text'} step="any" placeholder={values.every((v) => v === values[0]) ? '' : '混合值'} defaultValue={values.every((v) => v === values[0]) ? String(records[0]![key]) : ''} onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                e.currentTarget.value = values.every((v) => v === values[0])
                                    ? String(records[0]![key])
                                    : '';
                                e.currentTarget.dataset.cancel = 'true';
                                e.currentTarget.blur();
                            }
                            if (e.key === 'Enter')
                                e.currentTarget.blur();
                        }} onFocus={(e) => {
                            setError('');
                            e.currentTarget.dataset.revision = String(kernel.inspect().revision);
                        }} onBlur={(e) => {
                            if (e.currentTarget.dataset.cancel) {
                                delete e.currentTarget.dataset.cancel;
                                return;
                            }
                            if (values.every((v) => v === values[0]) &&
                                e.currentTarget.value === String(records[0]![key]))
                                return;
                            if (!e.currentTarget.value.trim() &&
                                !values.every((v) => v === values[0]))
                                return;
                            if (!e.currentTarget.value.trim() &&
                                typeof records[0]![key] !== 'string') {
                                setError('请输入有效属性值');
                                return;
                            }
                            try {
                                if (Number(e.currentTarget.dataset.revision) !== kernel.inspect().revision)
                                    throw new Error('文档已更改，请重新输入');
                                const raw = e.currentTarget.value;
                                if (raw === '' && !values.every((v) => v === values[0]))
                                    return;
                                const original = records[0]![key];
                                if (typeof original === 'boolean' && !['true', 'false'].includes(raw))
                                    throw new Error('请输入 true 或 false');
                                setObjectProperty(kernel, state.selection, key, typeof original === 'number'
                                    ? Number(raw)
                                    : typeof original === 'boolean'
                                        ? raw === 'true'
                                        : raw);
                                setError('');
                            }
                            catch (error) {
                                setError(String(error));
                            }
                        }}/>) : values.every((v) => v === values[0]) ? (values[0]) : ('混合值')}
                  </dd>
                </div>);
            })}
          </dl>)}
      </section>
      <NativeDeformerPanel kernel={kernel} document={doc} interaction={interaction}/>
      <RememberedGroup id="forms" title="关键形属性">
        <NativeFormFields key={state.selection.join(',')} kernel={kernel} document={doc} interaction={interaction}/>
      </RememberedGroup>
      <RememberedGroup id="skeleton" title="骨骼绑定与权重">
        <SkeletonPanel key={state.selection.join(',')} kernel={kernel} document={doc} interaction={interaction}/>
      </RememberedGroup>
      <RememberedGroup id="poses" title="姿态与权重高级工具">
        <SkeletonUtilities kernel={kernel} document={doc} interaction={interaction}/>
      </RememberedGroup>
      <RigDetails kernel={kernel} document={doc} interaction={interaction}/>
    </>);
}
