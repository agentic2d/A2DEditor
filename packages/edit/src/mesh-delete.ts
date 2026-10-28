import { validateDocument, type EditorDocument } from '../../model/src/document';
import { computeMeshSources } from './mesh-sources';
export function deleteMeshVertices(doc: EditorDocument, meshId: string, vertices: readonly number[], seamPolicy?: 'drop-pairs', emptyGluePolicy: 'reject' | 'remove' | 'cascade' = 'reject'): EditorDocument {
    validateDocument(doc);
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    const count = mesh.forms[0]!.length / 2;
    const invalid = () => new RangeError('Vertices must be a nonempty unique dense integer selection');
    if (!Array.isArray(vertices) ||
        !vertices.length ||
        vertices.length > count ||
        Object.keys(vertices).length !== vertices.length)
        throw invalid();
    const removed = new Set<number>();
    for (let i = 0; i < vertices.length; i++) {
        const vertex = vertices[i]!;
        if (!Object.prototype.hasOwnProperty.call(vertices, i) ||
            !Number.isInteger(vertex) ||
            vertex < 0 ||
            vertex >= count ||
            removed.has(vertex))
            throw invalid();
        removed.add(vertex);
    }
    const retained = Array.from({ length: count }, (_, i) => i).filter((i) => !removed.has(i));
    const inverse = new Int32Array(count).fill(-1);
    retained.forEach((old, next) => {
        inverse[old] = next;
    });
    const indices: number[] = [];
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const triangle = Array.from(mesh.indices.slice(i, i + 3), (v) => inverse[v]!);
        if (triangle.every((v) => v >= 0))
            indices.push(...triangle);
    }
    const result = computeMeshSources(doc, meshId, retained.map((index) => ({ kind: 'FromOld', index })), indices, undefined, undefined, seamPolicy, emptyGluePolicy);
    validateDocument(result);
    return result;
}
