import type { EditorDocument } from '../../model/src/document';
import type { MeshVertexTarget } from './multi-vertex';
import { WeldGroups } from './weld-groups';
export function expandWeldTargets(doc: EditorDocument, targets: readonly MeshVertexTarget[]): MeshVertexTarget[] {
    if (!Array.isArray(targets) || !targets.length || targets.length > 256)
        throw new RangeError('Weld targets require 1–256 vertices');
    const meshes = new Map(doc.meshes.map((m) => [m.id, m]));
    const valid = (v: {
        mesh: string;
        index: number;
    }) => {
        const mesh = meshes.get(v.mesh);
        return (!!mesh && Number.isInteger(v.index) && v.index >= 0 && v.index < mesh.forms[0]!.length / 2);
    };
    const groups = new WeldGroups(doc.authoring?.glues ?? [], valid), result = new Map<string, MeshVertexTarget>();
    const key = (mesh: string, index: number) => JSON.stringify([mesh, index]);
    for (const t of targets) {
        if (!t ||
            !valid({ mesh: t.meshId, index: t.vertex }) ||
            !Array.isArray(t.target) ||
            t.target.length !== 2 ||
            !t.target.every(Number.isFinite))
            throw new RangeError('Invalid world weld target');
        const id = key(t.meshId, t.vertex);
        if (result.has(id))
            throw new RangeError('Duplicate world weld target');
        result.set(id, { meshId: t.meshId, vertex: t.vertex, target: [t.target[0], t.target[1]] });
    }
    for (const group of groups.groups) {
        const movers = group.flatMap((v) => {
            const t = result.get(key(v.mesh, v.index));
            return t ? [t] : [];
        });
        if (!movers.length)
            continue;
        const target: [
            number,
            number
        ] = [
            movers.reduce((s, t) => s + t.target[0], 0) / movers.length,
            movers.reduce((s, t) => s + t.target[1], 0) / movers.length,
        ];
        if (!target.every(Number.isFinite))
            throw new RangeError('Nonfinite weld average');
        for (const v of group)
            result.set(key(v.mesh, v.index), { meshId: v.mesh, vertex: v.index, target: [...target] });
    }
    if (result.size > 256)
        throw new RangeError('Expanded weld target budget exceeds 256');
    return [...result.values()];
}
