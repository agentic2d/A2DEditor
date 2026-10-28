import { remapMeshSources } from './mesh-sources';
import { remapMeshSeams } from './mesh-seams';
import { validateDocument, type EditorDocument } from '../../model/src/document';
export function duplicateMeshVertices(document: EditorDocument, meshId: string, vertices: readonly number[], seamPolicy?: 'keep-original' | 'keep-welded'): EditorDocument {
    validateDocument(document);
    if (seamPolicy !== undefined && !['keep-original', 'keep-welded'].includes(seamPolicy))
        throw new RangeError('Unsupported duplication seam policy');
    const mesh = document.meshes.find((item) => item.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    if (seamPolicy === undefined &&
        document.authoring?.glues?.some((g) => g.meshA === meshId || g.meshB === meshId))
        throw new RangeError('Glue duplication requires an explicit seam identity policy');
    const count = mesh.forms[0]!.length / 2;
    if (!Array.isArray(vertices) ||
        !vertices.length ||
        Object.keys(vertices).length !== vertices.length ||
        vertices.length > count ||
        vertices.some((index) => !Number.isInteger(index) || index < 0 || index >= count) ||
        new Set(vertices).size !== vertices.length)
        throw new RangeError('Expected nonempty unique vertex indices');
    const ordered = [...vertices].sort((a, b) => a - b);
    const newCount = count + ordered.length;
    if (newCount > 65536 || newCount * 2 * mesh.forms.length > 16000000)
        throw new RangeError('Topology vertex/form budget');
    const copies = new Map(ordered.map((old, index) => [old, count + index]));
    const indices = Array.from(mesh.indices);
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const triangle = Array.from(mesh.indices.subarray(i, i + 3));
        if (triangle.every((index) => copies.has(index)))
            indices.push(...triangle.map((index) => copies.get(index)!));
    }
    let result = remapMeshSources(document, meshId, [...Array.from({ length: count }, (_, index) => index), ...ordered].map((index) => ({
        kind: 'FromOld',
        index,
    })), indices);
    if (seamPolicy === 'keep-welded')
        result = remapMeshSeams(result, meshId, Array.from({ length: count }, (_, i) => (copies.has(i) ? [i, copies.get(i)!] : [i])));
    validateDocument(result);
    return result;
}
