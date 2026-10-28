import type { EditorDocument } from './document';
export const vertexGroupKinds = ['pin', 'stiffness', 'mass', 'damping', 'wind', 'goal'] as const;
export interface VertexGroup {
    meshId: string;
    name: string;
    kind: (typeof vertexGroupKinds)[number];
    weights: readonly number[];
}
export function validateVertexGroups(doc: EditorDocument): void {
    const groups = doc.authoring?.vertexGroups;
    if (groups === undefined)
        return;
    if (!Array.isArray(groups) || groups.length > 1024)
        throw new RangeError('Vertex group budget');
    const seen = new Set<string>();
    let total = 0;
    for (const g of groups) {
        if (!g ||
            Object.keys(g).some((k) => !['meshId', 'name', 'kind', 'weights'].includes(k)) ||
            typeof g.name !== 'string' ||
            !g.name.trim() ||
            g.name.length > 256 ||
            !vertexGroupKinds.includes(g.kind))
            throw new RangeError('Invalid vertex group');
        const mesh = doc.meshes.find((m) => m.id === g.meshId), key = JSON.stringify([g.meshId, g.name]);
        if (!mesh ||
            seen.has(key) ||
            !Array.isArray(g.weights) ||
            g.weights.length !== mesh.forms[0]!.length / 2 ||
            g.weights.some((w: unknown) => typeof w !== 'number' || !Number.isFinite(w) || w < 0 || w > 1))
            throw new RangeError('Invalid vertex group reference/weights');
        seen.add(key);
        total += g.weights.length;
        if (total > 1000000)
            throw new RangeError('Vertex group weight budget');
    }
}
