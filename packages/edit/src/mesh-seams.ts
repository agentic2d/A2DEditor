import type { EditorDocument } from '../../model/src/document';
export function remapMeshSeams(document: EditorDocument, meshId: string, claims: readonly (readonly number[])[], dropMissing = false, emptyGluePolicy: 'reject' | 'remove' | 'cascade' = 'reject'): EditorDocument {
    if (emptyGluePolicy !== 'reject' && emptyGluePolicy !== 'remove' && emptyGluePolicy !== 'cascade')
        throw new RangeError('Unsupported empty glue policy');
    const glues = document.authoring?.glues;
    if (!glues)
        return document;
    const removed = new Set<string>();
    const result = {
        ...document,
        authoring: {
            ...document.authoring!,
            glues: glues
                .map((glue) => {
                if (glue.meshA !== meshId && glue.meshB !== meshId)
                    return glue;
                const pairs: Array<(typeof glue.pairs)[number]> = [];
                const seen = new Map<string, (typeof glue.pairs)[number]>();
                for (const pair of glue.pairs) {
                    const aa = glue.meshA === meshId ? claims[pair.a]! : [pair.a];
                    const bb = glue.meshB === meshId ? claims[pair.b]! : [pair.b];
                    if ((!aa.length || !bb.length) && !dropMissing)
                        throw new RangeError('Cannot delete a vertex participating in a glue pair without drop-pairs policy');
                    for (const vertexA of aa)
                        for (const vertexB of bb) {
                            const key = `${vertexA}:${vertexB}`;
                            const previous = seen.get(key);
                            if (previous) {
                                if (previous.weightA !== pair.weightA || previous.weightB !== pair.weightB)
                                    throw new RangeError('Conflicting seam pair weights after remap');
                                continue;
                            }
                            if (pairs.length >= 4096)
                                throw new RangeError('Seam pair budget exceeded');
                            seen.set(key, pair);
                            pairs.push({ ...pair, a: vertexA, b: vertexB });
                        }
                }
                if (!pairs.length) {
                    if (!dropMissing || (emptyGluePolicy !== 'remove' && emptyGluePolicy !== 'cascade'))
                        throw new RangeError('Seam edit would empty glue; remove glue explicitly first');
                    const a = document.authoring!;
                    if (emptyGluePolicy === 'remove' &&
                        (a.objectBlendShapes?.some((s) => s.target.kind === 'glue' && s.target.id === glue.id) ||
                            a.objectChannelOverrides?.some((s) => s.target.kind === 'glue' && s.target.id === glue.id)))
                        throw new RangeError('Cannot remove referenced empty glue');
                    removed.add(glue.id);
                    return null;
                }
                return { ...glue, pairs };
            })
                .filter((g) => g !== null),
        },
    };
    if (emptyGluePolicy === 'cascade' && removed.size) {
        const a = result.authoring;
        return {
            ...result,
            authoring: {
                ...a,
                ...(a.objectBlendShapes
                    ? {
                        objectBlendShapes: a.objectBlendShapes.filter((s) => s.target.kind !== 'glue' || !removed.has(s.target.id)),
                    }
                    : {}),
                ...(a.objectChannelOverrides
                    ? {
                        objectChannelOverrides: a.objectChannelOverrides.filter((s) => s.target.kind !== 'glue' || !removed.has(s.target.id)),
                    }
                    : {}),
            },
        };
    }
    return result;
}
