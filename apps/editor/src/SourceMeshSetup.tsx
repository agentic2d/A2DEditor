import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
export function SourceMeshSetup({ kernel, document: doc, }: {
    kernel: EditorKernel;
    document: EditorDocument;
}) {
    const [error, setError] = useState('');
    const layers = (doc.authoring?.layers ?? []).filter((layer) => layer.kind === 'raster' && layer.textureId && !layer.meshId);
    const ids = new Set([
        ...doc.meshes.map((mesh) => mesh.id),
        ...(doc.authoring?.bones ?? []).map((b) => b.id),
        ...doc.rotations.map((r) => r.id),
    ]);
    return (<fieldset aria-label="源图层建模">
      <legend>从 PSD 图层建立网格</legend>
      <p>待建网格图层：{layers.length}。创建的是矩形基础网格，后续仍需拓扑与绑定编辑。</p>
      <button disabled={!layers.length} onClick={() => {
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
        为未绑定图层建立基础网格
      </button>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
