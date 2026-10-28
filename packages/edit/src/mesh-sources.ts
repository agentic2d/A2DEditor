import { validateDocument, type EditorDocument } from '../../model/src/document';
import { remapRetainedMeshVertices } from './mesh-reindex';
export type VertexSource = {
    kind: 'FromOld';
    index: number;
} | {
    kind: 'AverageOf';
    indices: number[];
} | {
    kind: 'LerpOf';
    a: number;
    b: number;
    t: number;
} | {
    kind: 'BarycentricOf';
    a: number;
    b: number;
    c: number;
    wa: number;
    wb: number;
    wc: number;
} | {
    kind: 'WeightedOf';
    indices: number[];
    weights: number[];
};
export function remapMeshSources(doc: EditorDocument, meshId: string, sources: readonly VertexSource[], indices: readonly number[]): EditorDocument {
    validateDocument(doc);
    const result = computeMeshSources(doc, meshId, sources, indices);
    validateDocument(result);
    return result;
}
export function computeMeshSources(doc: EditorDocument, meshId: string, sources: readonly VertexSource[], indices: readonly number[], identityClaims?: readonly (readonly number[])[], skinOverride?: NonNullable<EditorDocument['authoring']>['skins'], seamPolicy?: 'drop-pairs', emptyGluePolicy: 'reject' | 'remove' | 'cascade' = 'reject'): EditorDocument {
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    const count = mesh.forms[0]!.length / 2;
    if (!Array.isArray(sources) ||
        sources.length < 3 ||
        sources.length > 65536 ||
        Object.keys(sources).length !== sources.length ||
        sources.length * 2 * mesh.forms.length > 16000000 ||
        !Array.isArray(indices) ||
        indices.length > 3000000 ||
        indices.length % 3 ||
        Object.keys(indices).length !== indices.length ||
        indices.some((i) => !Number.isInteger(i) || i < 0 || i >= sources.length))
        throw new RangeError('Topology source/index budget or shape');
    let budget = 0;
    const weights = sources.map((s) => {
        if (!s || typeof s !== 'object')
            throw new RangeError('Invalid source');
        let entries: [
            number,
            number
        ][];
        if (s.kind === 'FromOld' && Object.keys(s).sort().join() === 'index,kind')
            entries = [[s.index, 1]];
        else if (s.kind === 'AverageOf' &&
            Object.keys(s).sort().join() === 'indices,kind' &&
            Array.isArray(s.indices) &&
            s.indices.length &&
            s.indices.length <= 65536 &&
            Object.keys(s.indices).length === s.indices.length)
            entries = s.indices.map((i: number) => [i, 1 / s.indices.length]);
        else if (s.kind === 'LerpOf' &&
            Object.keys(s).sort().join() === 'a,b,kind,t' &&
            Number.isFinite(s.t) &&
            s.t >= 0 &&
            s.t <= 1)
            entries = [
                [s.a, 1 - s.t],
                [s.b, s.t],
            ];
        else if (s.kind === 'BarycentricOf' &&
            Object.keys(s).sort().join() === 'a,b,c,kind,wa,wb,wc' &&
            [s.wa, s.wb, s.wc].every((w) => Number.isFinite(w) && w >= 0) &&
            s.wa + s.wb + s.wc > 0)
            entries = [
                [s.a, s.wa],
                [s.b, s.wb],
                [s.c, s.wc],
            ];
        else if (s.kind === 'WeightedOf' &&
            Object.keys(s).sort().join() === 'indices,kind,weights' &&
            Array.isArray(s.indices) &&
            Array.isArray(s.weights) &&
            s.indices.length > 0 &&
            s.indices.length <= 65536 &&
            s.indices.length === s.weights.length &&
            Object.keys(s.indices).length === s.indices.length &&
            Object.keys(s.weights).length === s.weights.length &&
            s.weights.every((w: number) => Number.isFinite(w) && w >= 0) &&
            s.weights.some((w: number) => w > 0))
            entries = s.indices.map((index: number, i: number) => [index, s.weights[i]!]);
        else
            throw new RangeError('Invalid source');
        budget += entries.length;
        if (budget > 1000000 || entries.some(([i]) => !Number.isInteger(i) || i < 0 || i >= count))
            throw new RangeError('Source reference budget or index');
        return entries.filter(([, w]) => w > 0);
    });
    const claims = Array.from({ length: count }, () => [] as number[]);
    sources.forEach((s, i) => {
        const old = s.kind === 'FromOld' ? [s.index] : s.kind === 'AverageOf' ? s.indices : [];
        for (const index of old)
            if (!claims[index]!.length)
                claims[index]!.push(i);
    });
    const base = remapRetainedMeshVertices(doc, mesh, weights.map((w) => w[0]![0]), seamPolicy, identityClaims ?? claims, emptyGluePolicy, indices, false);
    if (!skinOverride && sources.every((s) => s.kind === 'FromOld'))
        return base;
    const scalar = (values: readonly number[]) => weights.map((ws) => ws.length === 1 ? values[ws[0]![0]]! : ws.reduce((v, [i, w]) => v + values[i]! * w, 0));
    const pairs = (values: ArrayLike<number>) => weights.flatMap((ws) => [0, 1].map((axis) => ws.length === 1
        ? values[ws[0]![0] * 2 + axis]!
        : ws.reduce((v, [i, w]) => v + values[i * 2 + axis]! * w, 0)));
    const a = doc.authoring;
    const result: EditorDocument = {
        ...base,
        meshes: base.meshes.map((m) => m.id !== meshId
            ? m
            : {
                ...m,
                indices: Uint16Array.from(indices),
                forms: mesh.forms.map((f) => Float32Array.from(pairs(f))),
                ...(mesh.uvs ? { uvs: Float32Array.from(pairs(mesh.uvs)) } : {}),
            }),
        ...(a
            ? {
                authoring: {
                    ...base.authoring!,
                    ...(a.vertexGroups
                        ? {
                            vertexGroups: a.vertexGroups.map((g) => g.meshId !== meshId ? g : { ...g, weights: scalar(g.weights) }),
                        }
                        : {}),
                    ...(a.skins
                        ? {
                            skins: skinOverride ??
                                a.skins.map((skin) => skin.meshId !== meshId
                                    ? skin
                                    : {
                                        ...skin,
                                        vertices: weights.map((ws) => {
                                            const first = skin.vertices[ws[0]![0]]!;
                                            if (ws.every(([i]) => JSON.stringify(skin.vertices[i]) === JSON.stringify(first)))
                                                return first.map((w) => ({ ...w }));
                                            if (ws.some(([i]) => !skin.vertices[i]!.length))
                                                throw new RangeError('Cannot interpolate identity and bound skin sources');
                                            const totals = new Map<string, number>();
                                            ws.forEach(([i, factor]) => skin.vertices[i]!.forEach((w) => totals.set(w.boneId, (totals.get(w.boneId) ?? 0) + w.weight * factor)));
                                            const out = [...totals]
                                                .filter(([, w]) => w > 0)
                                                .sort(([x], [y]) => x.localeCompare(y))
                                                .map(([boneId, weight]) => ({ boneId, weight }));
                                            if (out.length > 4)
                                                throw new RangeError('Source exceeds four skin influences budget');
                                            if (skin.mode === 'joint-angle' && out.length > 1) {
                                                const bones = new Map(a.bones.map((b) => [b.id, b]));
                                                if (out.length !== 2)
                                                    throw new RangeError('Joint-angle sources require one parent-child pair');
                                                if (bones.get(out[0]!.boneId)?.parentId === out[1]!.boneId)
                                                    out.reverse();
                                                else if (bones.get(out[1]!.boneId)?.parentId !== out[0]!.boneId)
                                                    throw new RangeError('Joint-angle sources require one parent-child pair');
                                            }
                                            return out;
                                        }),
                                    }),
                        }
                        : {}),
                    ...(a.objectBlendShapes
                        ? {
                            objectBlendShapes: a.objectBlendShapes.map((s) => s.target.kind !== 'mesh' || s.target.id !== meshId
                                ? s
                                : {
                                    ...s,
                                    binding: {
                                        ...s.binding,
                                        forms: s.binding.forms.map((f) => f?.positions ? { ...f, positions: pairs(f.positions) } : f),
                                    },
                                }),
                        }
                        : {}),
                    ...(a.objectChannelOverrides
                        ? {
                            objectChannelOverrides: a.objectChannelOverrides.map((s) => s.target.kind !== 'mesh' || s.target.id !== meshId || !s.channels.positions
                                ? s
                                : {
                                    ...s,
                                    channels: { ...s.channels, positions: pairs(s.channels.positions) },
                                }),
                        }
                        : {}),
                },
            }
            : {}),
    };
    return result;
}
