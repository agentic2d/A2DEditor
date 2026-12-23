import { CreationItems, type Creation } from './ObjectCreation';
import { createPortal } from 'react-dom';
import { deformerLabels, tr } from './i18n';
import { deleteNativeChain } from '../../../packages/edit/src/hierarchy-chain-delete';
import { hierarchyChains } from '../../../packages/edit/src/hierarchy-chains';
import { hierarchySearch } from '../../../packages/edit/src/hierarchy-search';
import { reparentHierarchy } from '../../../packages/edit/src/hierarchy-parent';
import { selectHierarchyRows } from '../../../packages/edit/src/hierarchy-selection';
import { ObjectInspector } from './ObjectInspector';
import { useEffect, useRef, useState } from 'react';
import { hierarchyRows } from '../../../packages/edit/src/hierarchy-rows';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import './object-panels.css';
type Row = {
    id: string;
    parentId: string | null;
    type: string;
    name?: string;
    visible?: boolean;
    enabled?: boolean;
    opacity?: number;
    detail?: string;
};
const opacityPercent = new Intl.NumberFormat('zh-CN', {
    style: 'percent',
    maximumFractionDigits: 1,
});
function rowDetails(row: Row) {
    return [
        row.visible === false && tr('Hidden object'),
        row.enabled === false && tr('Disabled object'),
        row.opacity !== undefined &&
            row.opacity !== 1 &&
            tr('Object opacity', { opacity: opacityPercent.format(row.opacity) }),
        row.detail,
    ]
        .filter(Boolean)
        .join(' · ');
}
export function ObjectPanels({ document: doc, interaction, kernel, propertiesHost, openCreation, }: {
    document: EditorDocument;
    kernel: EditorKernel;
    propertiesHost: HTMLElement;
    openCreation: (request: Creation) => void;
    interaction: ReturnType<typeof useSession>;
}) {
    const anchor = useRef<string | null>(null);
    const [compact, setCompact] = useState(false);
    const [query, setQuery] = useState('');
    const [menu, setMenu] = useState<{
        id: string;
        title: string;
    } | null>(null);
    const [adding, setAdding] = useState(false);
    const popup = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!adding && !menu)
            return;
        const dismiss = (e: Event) => {
            if (!popup.current?.contains(e.target as Node)) {
                setAdding(false);
                setMenu(null);
            }
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenu(null);
                setAdding(false);
            }
        };
        document.addEventListener('keydown', escape);
        document.addEventListener('pointerdown', dismiss);
        document.addEventListener('focusin', dismiss);
        return () => {
            document.removeEventListener('keydown', escape);
            document.removeEventListener('pointerdown', dismiss);
            document.removeEventListener('focusin', dismiss);
        };
    }, [adding, menu]);
    const carried = useRef<{
        id: string;
        title: string;
        revision: number;
    } | null>(null);
    const [dragTree, setDragTree] = useState<string | null>(null);
    const inspector = useRef<HTMLElement>(null);
    const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
    const [focus, setFocus] = useState<Record<string, string>>({});
    const [error, setError] = useState('');
    const { session, state } = interaction;
    const parts = doc.authoring?.parts ?? [];
    const appearances = new Map(doc.authoring?.appearances?.map((entry) => [entry.meshId, entry]));
    const cascade = doc.authoring?.nativeCascade;
    const nativeParents = new Map(cascade?.bindings.map((entry) => [entry.meshId, entry.parentId]));
    const sources: Row[] = (doc.authoring?.layers ?? []).map((n) => ({ ...n, type: n.kind }));
    const meshRows = doc.meshes.map((mesh) => {
        const appearance = appearances.get(mesh.id);
        return {
            id: mesh.id,
            type: 'mesh',
            parentId: appearance?.partId ?? null,
            visible: appearance?.visible,
            opacity: appearance?.opacity,
            detail: tr('Object draw order', { order: appearance?.drawOrder ?? 0 }),
        };
    });
    const objects: Row[] = [...parts.map((n) => ({ ...n, type: 'part' })), ...meshRows];
    const deform: Row[] = [
        ...doc.rotations.map((n) => ({ ...n, type: 'legacy-rotation' })),
        ...(doc.authoring?.warps ?? []).map((n) => ({
            ...n,
            type: 'legacy-warp',
            detail: tr('Object grid dimensions', { rows: n.rows, columns: n.cols }),
        })),
        ...(cascade?.deformers ?? []).map((n) => ({
            ...n,
            type: `native-${n.type}`,
            detail: n.rows !== undefined && n.columns !== undefined
                ? tr('Object grid dimensions', { rows: n.rows, columns: n.columns })
                : undefined,
        })),
        ...meshRows.map((row, index) => ({
            ...row,
            parentId: nativeParents.has(row.id)
                ? nativeParents.get(row.id)!
                : doc.meshes[index]!.parentId,
        })),
    ];
    const bones: Row[] = (doc.authoring?.bones ?? []).map((n) => ({
        ...n,
        type: 'bone',
        detail: n.parameterId,
    }));
    const physics: Row[] = (doc.rigPhysics?.groups ?? []).map((n) => ({
        ...n,
        parentId: null,
        type: 'physics',
    }));
    const relationsTitle = tr('Deformer relationships');
    const trees: [
        string,
        Row[]
    ][] = [
        ['素材层级', sources],
        [tr('Model object hierarchy'), objects],
        [relationsTitle, deform],
        ['物理配置', physics],
        [tr('Bone hierarchy'), bones],
    ];
    function tree(title: string, input: Row[]) {
        const chains = title === relationsTitle ? hierarchyChains(input) : [];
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
        const parents = new Set(all.map((r) => r.parentId));
        const isCollapsed = (id: string) => !visible && collapsed.has(`${title}:${id}`);
        const movable = [tr('Model object hierarchy'), relationsTitle, tr('Bone hierarchy')].includes(title);
        const rows = all.filter((row, index) => {
            let depth = row.depth;
            for (let i = index - 1; i >= 0; i--) {
                const p = all[i]!;
                if (p.depth < depth) {
                    if (isCollapsed(p.id))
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
        return (<section key={title} className="hierarchy-section" aria-label={title}>
        <header className="object-tree-toolbar">
          <h3>{title}</h3>
          {title === relationsTitle && (<label title={tr('Compact deformation chains')}>
              <input aria-label={tr('Compact deformation chains')} type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)}/>
              <span aria-hidden="true">⇥</span>
            </label>)}
        </header>
        {title === relationsTitle && (<p className="object-tree-description">{tr('Relationship view explanation')}</p>)}
        {dragTree === title && movable && !state.locked && (<button className="object-tree-root-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
                    e.preventDefault();
                    const c = carried.current;
                    carried.current = null;
                    setDragTree(null);
                    if (!c || c.title !== title || state.locked)
                        return;
                    try {
                        reparentHierarchy(kernel, c.revision, c.id, null, title === tr('Model object hierarchy')
                            ? 'objects'
                            : title === tr('Bone hierarchy')
                                ? 'bones'
                                : 'deform');
                        setError('');
                    }
                    catch (e) {
                        setError(String(e));
                    }
                }}>
            {tr('Hierarchy root drop', { tree: title })}
          </button>)}
        <div className="object-tree" role="tree" aria-label={title} aria-multiselectable="true">
          {rows.map((row, index) => {
                const detail = rowDetails(row);
                const label = deformerLabels[row.type];
                const badge = label ?? `(${row.type})`;
                return (<div className="object-tree-row" style={{ paddingInlineStart: `min(${row.depth * 14}px, 40%)` }} key={row.id} role="treeitem" aria-level={row.depth + 1} aria-selected={state.selection.includes(row.id)} aria-expanded={parents.has(row.id) ? !isCollapsed(row.id) : undefined}>
                {parents.has(row.id) ? (<button className="object-tree-disclosure" tabIndex={-1} aria-label={`折叠展开 ${row.id}`} disabled={Boolean(visible)} onClick={() => branch(row.id)}>
                    {isCollapsed(row.id) ? '▸' : '▾'}
                  </button>) : (<span aria-hidden="true" className="object-tree-disclosure"/>)}
                <button draggable={movable && !state.locked} onDragStart={(e) => {
                        carried.current = { id: row.id, title, revision: kernel.inspect().revision };
                        e.dataTransfer.setData('text/plain', row.id);
                        setDragTree(title);
                    }} onDragEnd={() => {
                        carried.current = null;
                        setDragTree(null);
                    }} onDragOver={(e) => {
                        if (carried.current?.title === title)
                            e.preventDefault();
                    }} onDrop={(e) => {
                        e.preventDefault();
                        const c = carried.current;
                        carried.current = null;
                        setDragTree(null);
                        if (!c || c.title !== title || state.locked)
                            return;
                        try {
                            const rect = e.currentTarget.getBoundingClientRect(), fraction = (e.clientY - rect.top) / Math.max(1, rect.height);
                            if (fraction < 0.25 || fraction > 0.75) {
                                const source = input.find((n) => n.id === c.id), target = input.find((n) => n.id === row.id);
                                const domain = title === tr('Bone hierarchy')
                                    ? 'bones'
                                    : title === relationsTitle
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
                            reparentHierarchy(kernel, c.revision, c.id, row.id, title === tr('Model object hierarchy')
                                ? 'objects'
                                : title === tr('Bone hierarchy')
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
                        : -1} onFocus={() => setFocus((old) => ({ ...old, [title]: row.id }))} aria-pressed={state.selection.includes(row.id)} className="object-tree-select" aria-label={`${row.name ?? row.id} ${badge}`} title={tr('Select object details', { id: row.id, type: label ?? row.type })} aria-description={detail || undefined} onClick={(event) => choose(row.id, event.shiftKey, event.ctrlKey || event.metaKey)} onKeyDown={(event) => {
                        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                            event.preventDefault();
                            const hasChildren = parents.has(row.id), collapsedRow = isCollapsed(row.id);
                            if (event.key === 'ArrowRight' && hasChildren && collapsedRow) {
                                branch(row.id);
                                return;
                            }
                            if (event.key === 'ArrowLeft' && hasChildren && !collapsedRow && !visible) {
                                branch(row.id);
                                return;
                            }
                            const target = event.key === 'ArrowRight'
                                ? rows[index + 1]?.parentId === row.id
                                    ? rows[index + 1]
                                    : undefined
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
                  {detail && (<span className="object-tree-detail" aria-hidden="true">
                      {detail}
                    </span>)}
                  <span className="object-type-badge">{badge}</span>
                  {compact && !query.trim() && chains.find((c) => c[0] === row.id) && (<span className="object-tree-chain" aria-label={tr('Deformer hierarchy {id}', { id: row.id })}>
                      {' '}
                      →{' '}
                      {chains
                            .find((c) => c[0] === row.id)!
                            .slice(1)
                            .join(' → ')}
                    </span>)}
                </button>
              </div>);
            })}
        </div>
      </section>);
    }
    const create = (kind: Creation['kind']) => {
        setAdding(false);
        setMenu(null);
        openCreation({ kind, anchor: menu?.id });
    };
    const openProperties = () => {
        window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'properties' }));
        requestAnimationFrame(() => {
            (inspector.current?.querySelector<HTMLElement>('input:enabled:not([type=checkbox])') ??
                inspector.current)?.focus();
        });
    };
    return (<div className="object-panels hierarchy-panel">
      <div className="object-tree-search">
        <div className="object-create-menu" ref={adding ? popup : undefined}>
          <button type="button" title={tr('New object')} aria-label={tr('New object')} aria-haspopup="menu" aria-expanded={adding} disabled={state.locked} onClick={() => {
            setMenu(null);
            setAdding(!adding);
        }}>
            ＋
          </button>
          {adding && (<div role="menu" aria-label={tr('New object')}>
              <CreationItems open={create} locked={state.locked}/>
            </div>)}
        </div>
        <input aria-label={tr('Hierarchy search')} placeholder={tr('Hierarchy search')} value={query} onChange={(e) => setQuery(e.target.value)}/>
        <button type="button" title={tr('Expand all hierarchy branches')} aria-label={tr('Expand all hierarchy branches')} onClick={() => setCollapsed(new Set())}>
          ⊞
        </button>
        <button type="button" title={tr('Collapse all hierarchy branches')} aria-label={tr('Collapse all hierarchy branches')} disabled={Boolean(query.trim())} onClick={() => setCollapsed(new Set([
            ...trees.flatMap(([title, rows]) => rows.flatMap((r) => (r.parentId === null ? [] : [`${title}:${r.parentId}`]))),
        ]))}>
          ⊟
        </button>
        <button type="button" className="open-object-properties" title={tr('View properties')} aria-label={tr('View properties')} disabled={!state.selection.length} onClick={openProperties}>
          ⓘ
        </button>
      </div>
      {menu && (<div role="menu" ref={popup} key={menu.id} className="hierarchy-context-menu" aria-label={tr('Object tree menu')}>
          <strong title={menu.id}>{menu.id}</strong>
          <button role="menuitem" onClick={() => {
                setMenu(null);
                openProperties();
            }}>
            {tr('View properties')}
          </button>
          <CreationItems open={create} locked={state.locked}/>
          <button role="menuitem" disabled={state.locked ||
                ![tr('Model object hierarchy'), relationsTitle, tr('Bone hierarchy')].includes(menu.title)} onClick={() => {
                try {
                    reparentHierarchy(kernel, state.documentRevision, menu.id, null, menu.title === tr('Model object hierarchy')
                        ? 'objects'
                        : menu.title === tr('Bone hierarchy')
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
          {menu.title === relationsTitle &&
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
                  {tr('Delete current deformer')}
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
                  {tr('Delete compact deformer hierarchy')}
                </button>
              </>)}
          <button role="menuitem" onClick={() => setMenu(null)}>
            关闭菜单
          </button>
        </div>)}
      {error && <p role="alert">{error}</p>}
      <div className="hierarchy-list" role="region" aria-label={tr('Hierarchy list')}>
        {trees.map(([title, rows]) => (rows.length > 0 ? tree(title, rows) : null))}
      </div>
      {createPortal(<ObjectInspector inspector={inspector} kernel={kernel} document={doc} interaction={interaction}/>, propertiesHost)}
    </div>);
}
