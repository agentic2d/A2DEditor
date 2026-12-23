import { tr } from './i18n';
import { reparentHierarchy } from '../../../packages/edit/src/hierarchy-parent';
import { editNativeStructure } from '../../../packages/edit/src/native-structure';
import { setMaskSources } from '../../../packages/edit/src/object-properties';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { InspectorContext } from './InspectorFields';
type Node = {
    id: string;
    parentId: string | null;
    name?: string;
};
function parents(nodes: readonly Node[], id: string) {
    const links = new Map(nodes.map((n) => [n.id, n.parentId]));
    return nodes
        .filter((n) => {
        let current: string | null = n.id;
        while (current !== null) {
            if (current === id)
                return false;
            current = links.get(current) ?? null;
        }
        return true;
    })
        .map((n) => (<option key={n.id} value={n.id}>
        {n.name || n.id}
      </option>));
}
type Props = {
    doc: EditorDocument;
    context: InspectorContext;
    id: string;
};
export function InspectorRelations({ doc, context, id }: Props) {
    const { records, locked, run, kernel, revision } = context;
    const { type, parentId, editing } = records[0]!;
    const author = doc.authoring;
    const cascade = author?.nativeCascade;
    const binding = cascade?.bindings.find((b) => b.meshId === id);
    const native = String(type).startsWith('native-');
    const currentPart = type === 'mesh' ? author?.appearances?.find((a) => a.meshId === id)?.partId : parentId;
    function parent(label: string, value: string, options: React.ReactNode, domain: 'objects' | 'deform' | 'bones') {
        return (<label className="inspector-row">
        <span>{label}</span>
        <select value={value} disabled={locked || !!editing} title={domain === 'deform' ? tr('Parent help') : undefined} onChange={(e) => run(() => reparentHierarchy(kernel, revision, id, e.target.value || null, domain))}>
          <option value="">{tr('No object parent')}</option>
          {options}
        </select>
      </label>);
    }
    if (type === 'bone')
        return parent(tr('Parent bone'), String(parentId ?? ''), parents(author?.bones ?? [], id), 'bones');
    if (native)
        return parent(tr('Parent deformer'), String(parentId ?? ''), parents(cascade!.deformers, id), 'deform');
    if (type === 'source' || type === 'legacy-warp' || type === 'rotation') {
        const node = author?.layers.find((l) => l.id === parentId);
        return (<div className="inspector-row">
        <span>{type === 'source' ? tr('Parent layer') : tr('Parent deformer')}</span>
        <span>{node?.name ?? parentId ?? tr('No object parent')}</span>
      </div>);
    }
    if (type !== 'mesh' && type !== 'part')
        return null;
    const current = binding
        ? binding.parentId === null
            ? 'root'
            : 'native:' + binding.parentId
        : parentId
            ? 'rotation:' + parentId
            : '';
    return (<>
      {parent(tr('Parent part'), String(currentPart ?? ''), parents(author?.parts ?? [], id), 'objects')}
      {type === 'mesh' && (<label className="inspector-row">
          <span>{tr('Parent deformer')}</span>
          <select title={tr('Parent help')} disabled={locked} value={current} onChange={(e) => {
                const next = e.target.value;
                run(() => {
                    if (!next && binding)
                        editNativeStructure(kernel, revision, {
                            mode: 'bind',
                            meshId: id,
                            parentId: null,
                            detach: true,
                        });
                    else if (next === 'root' || next.startsWith('native:'))
                        editNativeStructure(kernel, revision, {
                            mode: 'bind',
                            meshId: id,
                            parentId: next === 'root' ? null : next.slice(7),
                        });
                    else
                        kernel.execute(revision, [
                            { type: 'mesh.reparent', meshId: id, parentId: next.slice(9) || null },
                        ]);
                });
            }}>
            <option value="">{tr('No object parent')}</option>
            {!binding && doc.rotations.length > 0 && (<optgroup label={tr('Legacy rotations')}>
                {doc.rotations.map((n) => (<option key={n.id} value={'rotation:' + n.id}>
                    {n.id}
                  </option>))}
              </optgroup>)}
            {!parentId && (<optgroup label={tr('Native deformers')}>
                <option value="root">{tr('Native root')}</option>
                {cascade?.deformers.map((n) => (<option key={n.id} value={'native:' + n.id}>
                    {n.id}
                  </option>))}
              </optgroup>)}
          </select>
        </label>)}
    </>);
}
export function MaskSources({ doc, context, id }: Props) {
    const { run, kernel, revision, locked } = context;
    const sources = doc.authoring?.masks?.find((m) => m.meshId === id)?.maskedBy ?? [];
    const choices = doc.meshes.filter((n) => n.id !== id && !sources.includes(n.id));
    const update = (ids: string[]) => run(() => setMaskSources(kernel, revision, id, ids));
    return (<div className="inspector-row">
      <label htmlFor="inspector-mask">{tr('Mask sources')}</label>
      <div className="inspector-masks">
        {sources.map((source) => (<div key={source}>
            <span>{source}</span>
            <button disabled={locked} aria-label={tr('Remove mask {id}', { id: source })} onClick={() => update(sources.filter((n) => n !== source))}>
              ×
            </button>
          </div>))}
        <select id="inspector-mask" disabled={locked || !choices.length || sources.length >= 64} value="" onChange={(e) => update([...sources, e.target.value])}>
          <option disabled value="">
            {tr('Add mask')}
          </option>
          {choices.map((n) => (<option key={n.id} value={n.id}>
              {n.id}
            </option>))}
        </select>
      </div>
    </div>);
}
