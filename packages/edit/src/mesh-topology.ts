import { validateDocument, type EditorDocument } from '../../model/src/document';
import { remapMeshSources, type VertexSource } from './mesh-sources';
export function splitMeshEdge(document: EditorDocument, meshId: string, a: number, b: number, t = 0.5, seamPolicy?: 'preserve'): EditorDocument {
    validateDocument(document);
    const mesh = document.meshes.find((item) => item.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    if (seamPolicy !== 'preserve' &&
        document.authoring?.glues?.some((g) => g.meshA === meshId || g.meshB === meshId))
        throw new RangeError('Glue edge split requires an explicit seam interpolation policy');
    const count = mesh.forms[0]!.length / 2;
    if (!Number.isInteger(a) ||
        !Number.isInteger(b) ||
        a < 0 ||
        b < 0 ||
        a >= count ||
        b >= count ||
        a === b ||
        !Number.isFinite(t) ||
        t <= 0 ||
        t >= 1)
        throw new RangeError('Invalid split edge or interpolation fraction');
    if (count >= 65536 || (count + 1) * 2 * mesh.forms.length > 16000000)
        throw new RangeError('Topology vertex/form budget');
    const triangles: number[] = [];
    let incident = 0;
    for (let offset = 0; offset < mesh.indices.length; offset += 3) {
        const triangle = Array.from(mesh.indices.subarray(offset, offset + 3));
        let split = false;
        for (let j = 0; j < 3; j++) {
            const u = triangle[j]!, v = triangle[(j + 1) % 3]!, w = triangle[(j + 2) % 3]!;
            if ((u === a && v === b) || (u === b && v === a)) {
                if (new Set(triangle).size !== 3)
                    throw new RangeError('Cannot split degenerate triangle');
                triangles.push(u, count, w, count, v, w);
                incident++;
                split = true;
                break;
            }
        }
        if (!split)
            triangles.push(...triangle);
    }
    if (!incident)
        throw new RangeError('Vertices do not form a triangle edge');
    if (incident > 2)
        throw new RangeError('Cannot split non-manifold edge');
    return remapMeshSources(document, meshId, [
        ...Array.from({ length: count }, (_, index): VertexSource => ({ kind: 'FromOld', index })),
        { kind: 'LerpOf', a, b, t },
    ], triangles);
}
