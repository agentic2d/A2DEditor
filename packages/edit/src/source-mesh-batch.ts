import { validateDocument, type EditorDocument } from '../../model/src/document';
import { applyCommand } from './commands/registry';
import { rasterMesh } from './commands/raster-mesh';
export interface SourceMeshOptions {
    spacing: number;
    edgeMode: 0 | 1 | 2;
    mode?: 'adaptive' | 'rectangle';
}
export interface SourceMeshResult {
    layerId: string;
    name: string;
    meshId?: string;
    issue?: 'bound' | 'budget' | 'generation';
    detail?: string;
}
export function prepareSourceMeshes(doc: EditorDocument, options: SourceMeshOptions) {
    const authoring = doc.authoring;
    if (!authoring)
        throw new RangeError('Expected source artwork');
    const meshes = [...doc.meshes];
    const ids = new Set([
        ...meshes.map((m) => m.id),
        ...doc.rotations.map((r) => r.id),
        ...doc.parameters.map((p) => p.id),
        ...authoring.bones.map((b) => b.id),
        ...(authoring.nativeCascade?.deformers ?? []).map((n) => n.id),
    ]);
    const results: SourceMeshResult[] = [];
    let remainingPixels = 8388608;
    const layers = authoring.layers.map((layer) => {
        if (layer.kind !== 'raster' || !layer.textureId)
            return layer;
        const row = { layerId: layer.id, name: layer.name };
        if (layer.meshId) {
            results.push({ ...row, issue: 'bound' });
            return layer;
        }
        const texture = doc.textures?.find((t) => t.id === layer.textureId);
        const pixels = (texture?.width ?? 0) * (texture?.height ?? 0);
        if (meshes.length >= 256 ||
            (options.mode !== 'rectangle' && (pixels > remainingPixels || pixels > 1048576))) {
            results.push({ ...row, issue: 'budget' });
            return layer;
        }
        remainingPixels -= pixels;
        let id = `mesh-${layer.id}`;
        for (let suffix = 1; ids.has(id); suffix++)
            id = `mesh-${layer.id}-${suffix}`;
        try {
            if (options.mode === 'rectangle') {
                const generated = applyCommand(doc, {
                    type: 'artmesh.create',
                    layerId: layer.id,
                    meshId: id,
                });
                ids.add(id);
                meshes.push(generated.meshes.at(-1)!);
                results.push({ ...row, meshId: id });
                return { ...layer, meshId: id };
            }
            const mesh = rasterMesh(doc, layer, { ...options, id });
            const { width, height } = authoring.canvas;
            const positions = mesh.forms[0]!.map((v, i) => i % 2 === 0 ? (v / width) * 2 - 1 : 1 - (v / height) * 2);
            for (let i = 0; i < mesh.indices.length; i += 3) {
                const a = 2 * mesh.indices[i]!, b = 2 * mesh.indices[i + 1]!, c = 2 * mesh.indices[i + 2]!;
                if ((positions[b]! - positions[a]!) * (positions[c + 1]! - positions[a + 1]!) <
                    (positions[b + 1]! - positions[a + 1]!) * (positions[c]! - positions[a]!)) {
                    [mesh.indices[i + 1], mesh.indices[i + 2]] = [mesh.indices[i + 2]!, mesh.indices[i + 1]!];
                }
            }
            const candidate = { ...mesh, forms: [positions] };
            const updated = { ...layer, meshId: id };
            validateDocument({
                ...doc,
                meshes: [...meshes, candidate],
                authoring: {
                    ...authoring,
                    layers: authoring.layers.map((l) => (l.id === layer.id ? updated : l)),
                },
            });
            ids.add(id);
            meshes.push(candidate);
            results.push({ ...row, meshId: id });
            return updated;
        }
        catch (error) {
            results.push({
                ...row,
                issue: 'generation',
                detail: error instanceof Error ? error.message : String(error),
            });
            return layer;
        }
    });
    return { document: { ...doc, meshes, authoring: { ...authoring, layers } }, results };
}
