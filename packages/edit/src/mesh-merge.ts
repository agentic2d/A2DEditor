import { validateDocument, type EditorDocument } from '../../model/src/document';
import { computeMeshSources, type VertexSource } from './mesh-sources';
export function mergeMeshVertices(doc: EditorDocument, meshId: string, vertices: readonly number[], target: 'first' | 'last' | 'center', skinPolicy: 'identical' | 'average_linear' | 'average_joint_pair' = 'identical', seamPolicy?: 'remap'): EditorDocument {
    validateDocument(doc);
    if (!['identical', 'average_linear', 'average_joint_pair'].includes(skinPolicy) ||
        (target !== 'center' && skinPolicy !== 'identical'))
        throw new RangeError('Skin averaging requires center merge');
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    const count = mesh.forms[0]!.length / 2;
    if (!['first', 'last', 'center'].includes(target) ||
        !Array.isArray(vertices) ||
        vertices.length < 2 ||
        vertices.length > count ||
        Object.keys(vertices).length !== vertices.length ||
        new Set(vertices).size !== vertices.length)
        throw new RangeError('Expected two or more unique ordered vertices and first/last/center target');
    for (let i = 0; i < vertices.length; i++)
        if (!Object.hasOwn(vertices, i) ||
            !Number.isInteger(vertices[i]) ||
            vertices[i]! < 0 ||
            vertices[i]! >= count)
            throw new RangeError('Invalid merge vertex');
    const selected = new Set(vertices), survivor = target === 'last' ? vertices.at(-1)! : vertices[0]!;
    if (seamPolicy !== 'remap') {
        for (const glue of doc.authoring?.glues ?? [])
            for (const pair of glue.pairs)
                if ((glue.meshA === meshId && selected.has(pair.a)) ||
                    (glue.meshB === meshId && selected.has(pair.b)))
                    throw new RangeError('Cannot merge vertices participating in a glue pair');
    }
    const order = Array.from({ length: count }, (_, i) => i).filter((i) => !selected.has(i));
    order.push(survivor);
    if (order.length < 3)
        throw new RangeError('Must retain at least three vertices');
    const indices: number[] = [];
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const corners = Array.from(mesh.indices.slice(i, i + 3), (v) => selected.has(v) ? survivor : v);
        if (new Set(corners).size === 3)
            indices.push(...corners);
    }
    if (!indices.length)
        throw new RangeError('Must retain at least one triangle');
    let skins = doc.authoring?.skins;
    const skin = doc.authoring?.skins?.find((s) => s.meshId === meshId);
    if (target === 'center' && skin) {
        const canonical = (i: number) => JSON.stringify([...skin.vertices[i]!].sort((a, b) => a.boneId.localeCompare(b.boneId)));
        const reference = canonical(vertices[0]!);
        if (vertices.some((i) => canonical(i) !== reference)) {
            if (skinPolicy === 'identical')
                throw new RangeError('Center merge requires identical skin influences');
            if (skin.mode === 'joint-angle') {
                if (skinPolicy !== 'average_joint_pair')
                    throw new RangeError('Joint-angle averaging requires explicit pair policy');
                const pair = skin.vertices[vertices[0]!]!.map((w) => w.boneId).sort();
                if (pair.length !== 2 ||
                    vertices.some((i) => JSON.stringify(skin.vertices[i]!.map((w) => w.boneId).sort()) !==
                        JSON.stringify(pair)))
                    throw new RangeError('Joint-angle averaging requires the same parent-child pair');
                const bones = doc.authoring!.bones;
                if (!pair.some((id, i) => bones.find((b) => b.id === id)?.parentId === pair[1 - i]))
                    throw new RangeError('Joint-angle pair must be parent-child');
            }
            else if (skinPolicy === 'average_joint_pair')
                throw new RangeError('Joint pair policy requires joint-angle skin');
            if (vertices.some((i) => !skin.vertices[i]!.length))
                throw new RangeError('Cannot average identity and bone skin');
            const weights = new Map<string, number>();
            for (const i of [...vertices].sort((a, b) => a - b))
                for (const w of skin.vertices[i]!)
                    weights.set(w.boneId, (weights.get(w.boneId) ?? 0) + w.weight / vertices.length);
            if (weights.size > 4)
                throw new RangeError('Averaged skin exceeds four influences');
            const total = [...weights.values()].reduce((a, b) => a + b, 0);
            const row = [...weights]
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([boneId, weight]) => ({ boneId, weight: weight / total }));
            if (skin.mode === 'joint-angle' &&
                row.length === 2 &&
                doc.authoring!.bones.find((b) => b.id === row[0]!.boneId)?.parentId === row[1]!.boneId)
                row.reverse();
            skins = skins!.map((s) => s !== skin
                ? s
                : {
                    ...s,
                    vertices: order.map((old, i) => (i === order.length - 1 ? row : s.vertices[old]!)),
                });
        }
    }
    const sources: VertexSource[] = order.map((index, i) => target === 'center' && i === order.length - 1
        ? { kind: 'AverageOf', indices: [...vertices] }
        : { kind: 'FromOld', index });
    const claims = Array.from({ length: count }, (_, old) => selected.has(old) ? [order.length - 1] : [order.indexOf(old)]);
    const mappedIndices = indices.map((old) => order.indexOf(old));
    const result = computeMeshSources(doc, meshId, sources, mappedIndices, claims, skins !== doc.authoring?.skins ? skins : undefined);
    validateDocument(result);
    return result;
}
