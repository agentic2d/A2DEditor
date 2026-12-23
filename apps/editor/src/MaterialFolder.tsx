import { AtlasDialog } from './AtlasDialog';
import { MaterialImage } from './MaterialImage';
import { imageMaterials } from '../../../packages/edit/src/image-materials';
import { readRaster } from './read-raster';
import { EditorDialog } from './EditorDialog';
import { materialAncestry } from '../../../packages/model/src/material-library';
import type { EditorDocument } from '../../../packages/model/src/document';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { readMaterialFiles } from '../../../packages/edit/src/workspace-material-files';
import { applyCommand } from '../../../packages/edit/src/commands/registry';
import { NavigationTree, type NavigationNode } from './controls/NavigationTree';
import { tr } from './i18n';
import './materials.css';
const empty = { folders: [], items: [] };
const rasterExtensions = new Set(['png', 'jpg', 'jpeg', 'webp', 'bmp']);
export function MaterialFolder({ workspace, model, createMesh, }: {
    createMesh: (textureId: string) => void;
    workspace: EditorWorkspace;
    model: EditorDocument;
}) {
    const library = imageMaterials(model);
    function ensureMaterial(id: string) {
        const entry = library.items.find((i) => i.id === id);
        return entry && !model.materialLibrary?.items.some((i) => i.id === id)
            ? [{ type: 'material.pixel', id, name: entry.name }]
            : [];
    }
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [thumb, setThumb] = useState(88);
    const [showTree, setShowTree] = useState(false);
    const [collapsed, setCollapsed] = useState(new Set<string>());
    const treeLabel = tr('Material folder tree');
    const [current, setCurrent] = useState<string | null>(null);
    const [opened, setOpened] = useState<string>();
    const [dragged, setDragged] = useState<string>();
    const [moveDraft, setMoveDraft] = useState<{
        id: string;
        name: string;
        target?: string | null;
        revision: number;
    }>();
    const beginMove = ({ id, name }: {
        id: string;
        name: string;
    }) => {
        setError('');
        setMoveDraft({ id, name, revision: workspace.inspect().revision });
    };
    const formId = useId();
    const [edit, setEdit] = useState<{
        id?: string;
        name: string;
        tags: string;
        revision: number;
    }>();
    function beginEdit(item?: {
        id: string;
        name: string;
        tags?: readonly string[];
    }) {
        setError('');
        setEdit({
            id: item?.id,
            name: item?.name ?? '',
            tags: item?.tags?.join(', ') ?? '',
            revision: workspace.inspect().revision,
        });
    }
    useEffect(() => workspace.subscribeChanges(() => {
        setMoveDraft(undefined);
        setEdit(undefined);
        setAtlasRevision(undefined);
    }), [workspace]);
    const importing = useRef(false);
    const [atlasRevision, setAtlasRevision] = useState<number>();
    const [busy, setBusy] = useState(false);
    const folderId = library.folders.some((entry) => entry.id === current) ? current : null;
    const needle = query.trim().toLowerCase();
    const matches = (...fields: string[]) => fields.some((field) => field.toLowerCase().includes(needle));
    const folders = library.folders.filter((folder) => needle ? matches(folder.name, ...(folder.tags ?? [])) : folder.parentId === folderId);
    const items = library.items.filter((item) => needle
        ? matches(item.name, item.path, ...(item.tags ?? []), ...materialAncestry(library, item.folderId).flatMap((folder) => folder.tags ?? []))
        : item.folderId === folderId);
    const selected = library.items.find((item) => item.id === opened);
    const context = (id: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        createMesh(id);
    };
    const textures = useMemo(() => new Map(model.textures?.map((texture) => [texture.id, () => texture])), [model.textures]);
    const treeRoot = '';
    const treeNodes = new Map<string, NavigationNode>([
        [treeRoot, { id: treeRoot, label: tr('Material root folder'), children: [] }],
    ]);
    for (const folder of library.folders)
        treeNodes.set(folder.id, { id: folder.id, label: folder.name, children: [] });
    for (const folder of library.folders)
        treeNodes.get(folder.parentId ?? treeRoot)?.children?.push(treeNodes.get(folder.id)!);
    function navigate(id: string | null) {
        if (id !== null) {
            const ancestors = materialAncestry(library, id).slice(1);
            setCollapsed((previous) => {
                const next = new Set(previous);
                next.delete(treeRoot);
                for (const ancestor of ancestors)
                    next.delete(ancestor.id);
                return next;
            });
        }
        setEdit(undefined);
        setCurrent(id);
        setQuery('');
    }
    function accepts(id: string, target: string | null) {
        const item = library.items.find((entry) => entry.id === id);
        const folder = library.folders.find((entry) => entry.id === id);
        return (!!(item || folder) &&
            (item ? item.folderId : folder?.parentId) !== target &&
            !materialAncestry(library, target).some((entry) => entry.id === id));
    }
    function move(id: string, target: string | null, revision = workspace.inspect().revision) {
        if (!accepts(id, target))
            return;
        try {
            workspace.executeInput(revision, [
                ...ensureMaterial(id),
                { type: 'material.edit', action: 'move', ids: [id], parentId: target },
            ]);
            setError('');
            setMoveDraft(undefined);
        }
        catch (cause) {
            setError(String(cause));
        }
    }
    async function importFiles(files: File[], target: string | null, rasterOnly = false) {
        if (importing.current || !files.length)
            return;
        importing.current = true;
        const initial = workspace.inspect();
        setBusy(true);
        setError('');
        try {
            const entries = readMaterialFiles(files).filter(({ extension }) => !rasterOnly || rasterExtensions.has(extension));
            if (!entries.length) {
                setError(tr('No supported material files'));
                return;
            }
            const pathOf = (file: File) => file.webkitRelativePath || file.name;
            const next = applyCommand(initial.document, {
                type: 'material.import',
                parentId: target,
                paths: entries.map(({ file }) => pathOf(file)),
            });
            const prefix = materialAncestry(initial.document.materialLibrary ?? empty, target)
                .reverse()
                .map(({ name }) => `${name}/`)
                .join('');
            const ids = new Map(next.materialLibrary?.items.map(({ path, id }) => [path, id]));
            const textures = [...(next.textures ?? [])];
            let remainingPixels = 16 * 1024 * 1024;
            for (const { file, extension } of entries) {
                if (!rasterExtensions.has(extension))
                    continue;
                if (textures.length >= 64)
                    throw new RangeError(tr('Texture count limit'));
                try {
                    const pixels = await readRaster(file, remainingPixels);
                    remainingPixels -= pixels.width * pixels.height;
                    textures.push({ id: ids.get(prefix + pathOf(file))!, ...pixels });
                }
                catch (cause) {
                    throw new Error(`${pathOf(file)}: ${String(cause)}`);
                }
            }
            workspace.commitPrepared(initial.revision, { ...next, ...(textures.length ? { textures } : {}) }, 'material.import');
        }
        catch (cause) {
            setError(tr('Material import failed: {reason}', { reason: String(cause) }));
        }
        finally {
            importing.current = false;
            setBusy(false);
        }
    }
    function dropFiles(event: React.DragEvent, target: string | null) {
        event.preventDefault();
        event.stopPropagation();
        if (importing.current)
            return;
        if (Array.from(event.dataTransfer.items).some((item) => item.webkitGetAsEntry?.()?.isDirectory)) {
            setError(tr('Use the material folder picker to import directories'));
            return;
        }
        const files = Array.from(event.dataTransfer.files);
        if (files.length)
            void importFiles(files, target, true);
        else
            setError(tr('No supported material files'));
    }
    function allowFileDrop(event: React.DragEvent) {
        if (event.dataTransfer.types.includes('Files')) {
            event.preventDefault();
            event.dataTransfer.dropEffect = importing.current ? 'none' : 'copy';
        }
    }
    const drag = (id: string) => ({
        draggable: true,
        onDragStart: (event: React.DragEvent) => {
            event.dataTransfer.setData('application/x-a2d-material', id);
            event.dataTransfer.effectAllowed = 'move';
            setDragged(id);
        },
        onDragEnd: () => setDragged(undefined),
    });
    const drop = (target: string | null) => ({
        'data-drop-target': !!dragged && accepts(dragged, target),
        onDragOver: (event: React.DragEvent) => {
            if (dragged && accepts(dragged, target)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
            }
        },
        onDrop: (event: React.DragEvent) => {
            if (event.dataTransfer.types.includes('Files'))
                return dropFiles(event, target);
            event.preventDefault();
            event.stopPropagation();
            if (dragged && event.dataTransfer.getData('application/x-a2d-material') === dragged)
                move(dragged, target);
            setDragged(undefined);
        },
    });
    function image(item: {
        id: string;
    }, lazy = false) {
        return <MaterialImage lazy={lazy} source={textures.get(item.id)}/>;
    }
    return (<div className="materials-browser" onDragOver={allowFileDrop} onDrop={(event) => {
            if (event.dataTransfer.types.includes('Files'))
                dropFiles(event, folderId);
        }}>
      <label className="material-folder-input">
        {tr('Import image')}
        <input type="file" multiple disabled={busy} accept="image/png,image/jpeg,image/bmp,image/webp" onChange={(e) => {
            void importFiles(Array.from(e.target.files ?? []), folderId, true);
            e.target.value = '';
        }}/>
      </label>
      <button type="button" disabled={busy || textures.size < 2} onClick={() => setAtlasRevision(workspace.inspect().revision)}>
        {tr('Pack textures')}
      </button>
      {atlasRevision !== undefined && (<AtlasDialog doc={model} kernel={workspace} revision={atlasRevision} close={(id) => {
                setAtlasRevision(undefined);
                if (id) {
                    setCurrent(null);
                    setQuery('');
                    setOpened(id);
                }
            }}/>)}
      <label className="material-folder-input">
        {tr('Import material folder')}
        <input type="file" multiple disabled={busy} {...{ webkitdirectory: '' }} onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = '';
            void importFiles(files, folderId);
        }}/>
      </label>
      <p>{tr('Drop raster files here to import materials')}</p>
      {busy && <span role="status">{tr('Importing materials…')}</span>}
      {!edit && !moveDraft && error && <span role="alert">{error}</span>}
      <input type="search" aria-label="搜索素材" placeholder="按名称或标签搜索" value={query} onChange={(e) => setQuery(e.target.value)}/>
      <nav aria-label="素材路径">
        <button type="button" onClick={() => navigate(null)} {...drop(null)}>
          根目录
        </button>
        {materialAncestry(library, folderId)
            .reverse()
            .map((folder) => (<button key={folder.id} type="button" onClick={() => navigate(folder.id)} {...drop(folder.id)}>
              {folder.name}
            </button>))}
      </nav>
      <button type="button" disabled={busy} onClick={() => beginEdit()}>
        {tr('New material folder')}
      </button>
      {edit && (<EditorDialog title={edit.id ? tr('Edit material metadata') : tr('New material folder')} cancelLabel={tr('Cancel material metadata edit')} onCancel={() => {
                setEdit(undefined);
                setError('');
            }} confirm={{
                form: formId,
                label: tr('Save material metadata'),
                disabled: busy || !edit.name.trim(),
            }}>
          <form id={formId} aria-label={tr('Edit material metadata')} onSubmit={(event) => {
                event.preventDefault();
                try {
                    const id = edit.id ?? `folder-${crypto.randomUUID()}`;
                    workspace.executeInput(edit.revision, [
                        ...ensureMaterial(id),
                        edit.id
                            ? { type: 'material.edit', action: 'rename', ids: [id], name: edit.name }
                            : {
                                type: 'material.edit',
                                action: 'folder',
                                ids: [id],
                                name: edit.name,
                                parentId: folderId,
                            },
                        {
                            type: 'material.edit',
                            action: 'tags',
                            ids: [id],
                            tags: edit.tags
                                .split(/[,，、]/)
                                .map((tag) => tag.trim())
                                .filter(Boolean),
                        },
                    ]);
                    setError('');
                    setEdit(undefined);
                }
                catch {
                    setError(tr('Material metadata rejected'));
                }
            }}>
            <label>
              {tr('Material display name')}
              <input required maxLength={128} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })}/>
            </label>
            <label>
              {tr('Material comma-separated tags')}
              <input value={edit.tags} onChange={(e) => setEdit({ ...edit, tags: e.target.value })}/>
            </label>
            {error && <span role="alert">{error}</span>}
          </form>
        </EditorDialog>)}
      <button type="button" aria-expanded={showTree} onClick={() => setShowTree(!showTree)}>
        {treeLabel}
      </button>
      <div className="material-browse-layout" data-tree-open={showTree}>
        {showTree && (<NavigationTree label={treeLabel} nodes={[treeNodes.get(treeRoot)!]} selected={folderId ?? treeRoot} expanded={(id) => !collapsed.has(id)} onExpand={(id, open) => setCollapsed((previous) => {
                const next = new Set(previous);
                if (open)
                    next.delete(id);
                else
                    next.add(id);
                return next;
            })} onSelect={(id) => navigate(id || null)} rowProps={(id) => drop(id || null)}/>)}
        <div className="material-browse-content">
          <div className="material-view-controls" role="group" aria-label={tr('Material view')}>
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
              {tr('Material grid view')}
            </button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
              {tr('Material list view')}
            </button>
            {view === 'grid' && (<label>
                {tr('Material thumbnail size')}
                <input type="range" min={48} max={200} value={thumb} onChange={(event) => setThumb(event.currentTarget.valueAsNumber)}/>
              </label>)}
          </div>
          <ul className={`material-tiles material-tiles--${view}`} aria-label={tr('Material results')} style={{ '--material-thumb': `${thumb}px` } as CSSProperties}>
            {folders.map((folder) => (<li key={folder.id} {...drop(folder.id)}>
                <button type="button" {...drag(folder.id)} onClick={() => navigate(folder.id)}>
                  📁 {folder.name}
                </button>
                <button type="button" onClick={() => beginEdit(folder)}>
                  {tr('Edit material metadata')}
                </button>
                <button type="button" aria-label={`移动 ${folder.name}`} onClick={() => beginMove(folder)}>
                  移动
                </button>
              </li>))}
            {items.map((item) => {
            const texture = textures.get(item.id)?.();
            return (<li key={item.id} title={item.path}>
                  <button type="button" aria-label={`打开 ${item.name}`} onContextMenu={texture ? context(texture.id) : undefined} {...drag(item.id)} onClick={() => setOpened(item.id)}>
                    <span className="material-thumbnail">{image(item, true)}</span>
                    <span className="material-item-name">{item.name}</span>
                    {view === 'list' && texture && (<small>
                        {texture.width}×{texture.height}
                      </small>)}
                  </button>
                </li>);
        })}
          </ul>
          {folders.length + items.length === 0 && <p>无匹配素材</p>}
        </div>
      </div>
      {selected && (<section className="material-details" aria-label="素材详情">
          <button type="button" onClick={() => setOpened(undefined)}>
            关闭详情
          </button>
          <button type="button" onClick={() => beginEdit(selected)}>
            {tr('Edit material metadata')}
          </button>
          <strong>{selected.path}</strong>
          {!!selected.tags?.length && <span>{selected.tags.join('、')}</span>}
          <div className="material-preview">{image(selected)}</div>
          {textures.has(selected.id) && (<button type="button" onClick={() => createMesh(selected.id)}>
              {tr('Create mesh from image')}
            </button>)}
          <button type="button" onClick={() => beginMove(selected)}>
            移动素材
          </button>
          <strong>使用引用</strong>
          {(() => {
                const references = textures.has(selected.id)
                    ? [
                        ...(model.authoring?.layers ?? [])
                            .filter((l) => l.textureId === selected.id)
                            .map((l) => tr('Referenced layer', { name: l.name })),
                        ...model.meshes
                            .filter((mesh) => mesh.textureId === selected.id)
                            .map((mesh) => `网格：${mesh.id}`),
                        ...[
                            ...(model.viewAssets?.references ?? []),
                            ...(model.viewAssets?.materials ?? []),
                        ]
                            .filter((asset) => asset.textureId === selected.id)
                            .map((asset) => `视图资源：${asset.id}`),
                    ]
                    : [];
                return references.length ? (<ul>
                {references.map((ref, index) => (<li key={`${index}:${ref}`}>{ref}</li>))}
              </ul>) : (<span>无使用引用</span>);
            })()}
        </section>)}
      {moveDraft && (<EditorDialog title="移动素材或文件夹" cancelLabel="取消" onCancel={() => setMoveDraft(undefined)} confirm={{
                label: '确认移动',
                disabled: moveDraft.target === undefined,
                action: () => {
                    if (moveDraft.target !== undefined)
                        move(moveDraft.id, moveDraft.target, moveDraft.revision);
                },
            }}>
          <p>{moveDraft.name}</p>
          <label>
            移动到
            <select value={JSON.stringify(moveDraft.target) ?? ''} onChange={(e) => setMoveDraft({ ...moveDraft, target: JSON.parse(e.target.value) as string | null })}>
              <option value="" disabled>
                选择目标文件夹
              </option>
              {accepts(moveDraft.id, null) && <option value="null">根目录</option>}
              {library.folders
                .filter((folder) => accepts(moveDraft.id, folder.id))
                .map((folder) => (<option key={folder.id} value={JSON.stringify(folder.id)}>
                    {materialAncestry(library, folder.id)
                    .reverse()
                    .map((entry) => entry.name)
                    .join('/')}
                  </option>))}
            </select>
          </label>
          {error && <span role="alert">{error}</span>}
        </EditorDialog>)}
    </div>);
}
