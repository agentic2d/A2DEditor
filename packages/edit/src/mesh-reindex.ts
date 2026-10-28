import { computeMeshSources } from './mesh-sources';
import { remapMeshSeams } from './mesh-seams';
import { validateDocument, type EditableMesh, type EditorDocument } from '../../model/src/document';
export function reindexMesh(doc: EditorDocument, meshId: string, order: readonly number[]): EditorDocument {
    validateDocument(doc);
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    const count = mesh.forms[0]!.length / 2;
    if (!Array.isArray(order) ||
        order.length !== count ||
        Object.keys(order).length !== count ||
        order.some((i) => !Number.isInteger(i) || i < 0 || i >= count) ||
        new Set(order).size !== count)
        throw new RangeError('Vertex order must be a complete permutation');
    const inverse = new Int32Array(count);
    order.forEach((old, next) => {
        inverse[old] = next;
    });
    const result = computeMeshSources(doc, meshId, order.map((index) => ({ kind: 'FromOld', index })), Array.from(mesh.indices, (index) => inverse[index]!));
    validateDocument(result);
    return result;
}
export function remapRetainedMeshVertices(doc: EditorDocument, mesh: EditableMesh, order: readonly number[], seamPolicy?: 'drop-pairs', seamClaims?: readonly (readonly number[])[], emptyGluePolicy: 'reject' | 'remove' | 'cascade' = 'reject', topologyIndices?: readonly number[], validateResult = true): EditorDocument {
    const meshId = mesh.id;
    const inverse = new Int32Array(mesh.forms[0]!.length / 2).fill(-1);
    order.forEach((old, index) => {
        inverse[old] = index;
    });
    if (order.length < 3)
        throw new RangeError('Must retain at least three vertices');
    doc = remapMeshSeams(doc, meshId, seamClaims ?? Array.from(inverse, (i) => (i < 0 ? [] : [i])), seamPolicy === 'drop-pairs', emptyGluePolicy);
    let indices: number[] = [];
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const a = inverse[mesh.indices[i]!]!;
        const b = inverse[mesh.indices[i + 1]!]!;
        const c = inverse[mesh.indices[i + 2]!]!;
        if (a !== -1 && b !== -1 && c !== -1)
            indices.push(a, b, c);
    }
    if (topologyIndices)
        indices = Array.from(topologyIndices);
    if (!indices.length)
        throw new RangeError('Must retain at least one triangle');
    const pairs = (values: Float32Array) => {
        const out = new Float32Array(order.length * 2);
        order.forEach((old, index) => {
            out[index * 2] = values[old * 2]!;
            out[index * 2 + 1] = values[old * 2 + 1]!;
        });
        return out;
    };
    const replacement = {
        ...mesh,
        forms: mesh.forms.map(pairs),
        indices: Uint16Array.from(indices),
        ...(mesh.uvs ? { uvs: pairs(mesh.uvs) } : {}),
    };
    return remapMeshVertexConsumers(doc, meshId, replacement, order.map((index) => [{ index, weight: 1 }]), validateResult);
}
export type VertexProvenance = readonly (readonly {
    index: number;
    weight: number;
}[])[];
export function remapMeshVertexConsumers(doc: EditorDocument, meshId: string, replacement: EditableMesh, provenance: VertexProvenance, validateResult = true): EditorDocument {
    const old = doc.meshes.find((m) => m.id === meshId);
    if (!old || provenance.length !== replacement.forms[0]!.length / 2)
        throw new RangeError('Invalid provenance size');
    const count = old.forms[0]!.length / 2;
    for (const sources of provenance) {
        if (!sources.length ||
            sources.some((s) => !Number.isInteger(s.index) ||
                s.index < 0 ||
                s.index >= count ||
                !Number.isFinite(s.weight) ||
                s.weight <= 0) ||
            Math.abs(sources.reduce((sum, s) => sum + s.weight, 0) - 1) > 1e-9)
            throw new RangeError('Invalid vertex provenance');
    }
    const numberPairs = (values: readonly number[]) => provenance.flatMap((sources) => [0, 1].map((axis) => sources.reduce((sum, s) => sum + values[s.index * 2 + axis]! * s.weight, 0)));
    const a = doc.authoring;
    const result: EditorDocument = {
        ...doc,
        meshes: doc.meshes.map((m) => (m.id === meshId ? replacement : m)),
        ...(a
            ? {
                authoring: {
                    ...a,
                    ...(a.objectBlendShapes
                        ? {
                            objectBlendShapes: a.objectBlendShapes.map((shape) => shape.target.kind !== 'mesh' || shape.target.id !== meshId
                                ? shape
                                : {
                                    ...shape,
                                    binding: {
                                        ...shape.binding,
                                        forms: shape.binding.forms.map((form) => form?.positions
                                            ? { ...form, positions: numberPairs(form.positions) }
                                            : form),
                                    },
                                }),
                        }
                        : {}),
                    ...(a.objectChannelOverrides
                        ? {
                            objectChannelOverrides: a.objectChannelOverrides.map((entry) => entry.target.kind !== 'mesh' ||
                                entry.target.id !== meshId ||
                                !entry.channels.positions
                                ? entry
                                : {
                                    ...entry,
                                    channels: {
                                        ...entry.channels,
                                        positions: numberPairs(entry.channels.positions),
                                    },
                                }),
                        }
                        : {}),
                    ...(a.skins
                        ? {
                            skins: a.skins.map((s) => s.meshId !== meshId
                                ? s
                                : {
                                    ...s,
                                    vertices: provenance.map((sources) => {
                                        const weights = new Map<string, number>();
                                        for (const { index, weight } of sources)
                                            for (const w of s.vertices[index]!)
                                                weights.set(w.boneId, (weights.get(w.boneId) ?? 0) + w.weight * weight);
                                        return Array.from(weights, ([boneId, weight]) => ({
                                            boneId,
                                            weight,
                                        })).filter((w) => w.weight > 0);
                                    }),
                                }),
                        }
                        : {}),
                    ...(a.vertexGroups
                        ? {
                            vertexGroups: a.vertexGroups.map((g) => g.meshId !== meshId
                                ? g
                                : {
                                    ...g,
                                    weights: provenance.map((sources) => sources.reduce((sum, s) => sum + g.weights[s.index]! * s.weight, 0)),
                                }),
                        }
                        : {}),
                },
            }
            : {}),
    };
    if (validateResult)
        validateDocument(result);
    return result;
}
