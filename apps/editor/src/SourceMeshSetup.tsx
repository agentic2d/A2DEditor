import { tr } from './i18n';
import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
export function SourceMeshSetup({ kernel, document: doc, }: {
    kernel: EditorKernel;
    document: EditorDocument;
}) {
    const [error, setError] = useState('');
    const layers = (doc.authoring?.layers ?? []).filter((layer) => layer.kind === 'raster' && layer.textureId && !layer.meshId);
    if (!layers.length)
        return null;
    const ids = new Set([
        ...doc.meshes.map((mesh) => mesh.id),
        ...(doc.authoring?.bones ?? []).map((b) => b.id),
        ...doc.rotations.map((r) => r.id),
    ]);
    return (<fieldset>
      <legend>{tr('Build meshes from PSD layers')}</legend>
      <p>{tr('PSD layers awaiting meshes', { count: layers.length })}</p>
      <button onClick={() => {
            try {
                const commands = layers.slice(0, 100).map((layer) => {
                    let id = `mesh-${layer.id}`, suffix = 1;
                    while (ids.has(id))
                        id = `mesh-${layer.id}-${suffix++}`;
                    ids.add(id);
                    return { type: 'artmesh.create' as const, layerId: layer.id, meshId: id };
                });
                kernel.execute(kernel.inspect().revision, commands);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        {tr('Build base meshes for unbound layers')}
      </button>
      {error && <p role="alert">{tr('PSD mesh creation failed', { error })}</p>}
    </fieldset>);
}
