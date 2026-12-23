import { useId, useMemo, useState } from 'react';
import { addAtlas, composeAtlas, layoutAtlas } from '../../../packages/edit/src/texture-atlas';
import { availableId, objectIds } from '../../../packages/edit/src/image-mesh';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { EditorDialog } from './EditorDialog';
import { MaterialImage } from './MaterialImage';
import { tr } from './i18n';
export function AtlasDialog({ doc, kernel, revision, close, }: {
    doc: EditorDocument;
    kernel: EditorKernel;
    revision: number;
    close: (id?: string) => void;
}) {
    const form = useId();
    const [name, setName] = useState(() => availableId(objectIds(doc), 'Atlas'));
    const [chosen, setChosen] = useState(() => new Set(doc.textures?.map((t) => t.id)));
    const [size, setSize] = useState(1024), [gap, setGap] = useState('2');
    const [remap, setRemap] = useState(true);
    const [error, setError] = useState('');
    const padding = Number(gap);
    const tiles = useMemo(() => layoutAtlas(doc.textures!.filter((t) => chosen.has(t.id)), size, padding), [doc, chosen, size, padding]);
    const preview = useMemo(() => tiles && composeAtlas(tiles, size, padding, 'preview'), [tiles, size, padding]);
    const count = doc.meshes.filter((m) => m.textureId && chosen.has(m.textureId)).length;
    return (<EditorDialog title={tr('Pack textures')} cancelLabel={tr('Cancel')} onCancel={() => close()} confirm={{ label: tr('Create atlas'), form, disabled: !preview || !name.trim() }}>
      <form id={form} className="image-mesh-form" onSubmit={(e) => {
            e.preventDefault();
            if (!preview || !tiles)
                return;
            const id = name.trim();
            if (objectIds(doc).has(id)) {
                setError(tr('Duplicate chain ID'));
                return;
            }
            try {
                kernel.commitPrepared(revision, addAtlas(doc, { ...preview, id }, tiles, remap), 'texture.atlas');
                close(id);
            }
            catch (cause) {
                setError(String(cause));
            }
        }}>
        <div>
          <label>
            {tr('Atlas ID')}
            <input maxLength={256} required value={name} onChange={(e) => {
            setName(e.target.value);
            setError('');
        }}/>
          </label>
          <div className="creation-row">
            <label>
              {tr('Atlas side')}
              <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {[256, 512, 1024, 2048].map((n) => (<option key={n}>{n}</option>))}
              </select>
            </label>
            <label>
              {tr('Atlas padding')}
              <input type="number" min={0} max={32} required value={gap} onChange={(e) => setGap(e.target.value)}/>
            </label>
          </div>
          <fieldset className="atlas-inputs">
            <legend>{tr('Atlas images')}</legend>
            {doc.textures?.map((t) => (<label key={t.id}>
                <input type="checkbox" checked={chosen.has(t.id)} onChange={(e) => {
                const ids = new Set(chosen);
                if (e.target.checked)
                    ids.add(t.id);
                else
                    ids.delete(t.id);
                setChosen(ids);
                setError('');
            }}/>
                {doc.materialLibrary?.items.find((i) => i.id === t.id)?.path ?? t.id} · {t.width}×
                {t.height}
              </label>))}
          </fieldset>
        </div>
        <div>
          {preview ? (<div className="material-preview">
              <MaterialImage source={() => preview}/>
            </div>) : (<p role="status">{tr(chosen.size ? 'Atlas overflow' : 'Choose atlas images')}</p>)}
          <label>
            <input type="checkbox" checked={remap} disabled={!count} onChange={(e) => {
            setRemap(e.target.checked);
            setError('');
        }}/>
            {tr('Update atlas UVs', { count })}
          </label>
          <p>{tr('Keep atlas originals')}</p>
          {error && <p role="alert">{error}</p>}
        </div>
      </form>
    </EditorDialog>);
}
