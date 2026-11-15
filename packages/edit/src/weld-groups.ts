import type { Glue } from '../../model/src/deformation';
export interface MeshVertex {
    mesh: string;
    index: number;
}
export class WeldGroups {
    readonly groups: readonly (readonly MeshVertex[])[];
    private readonly groupOf = new Map<string, readonly MeshVertex[]>();
    private static key(v: MeshVertex) {
        return JSON.stringify([v.mesh, v.index]);
    }
    constructor(glues: readonly Glue[], exists: (v: MeshVertex) => boolean = () => true) {
        const parent = new Map<string, string>(), vertices = new Map<string, MeshVertex>();
        const root = (key: string): string => {
            let current = key;
            while (parent.get(current) !== current) {
                const next = parent.get(current)!;
                parent.set(current, parent.get(next)!);
                current = next;
            }
            return current;
        };
        for (const glue of glues)
            for (const pair of glue.pairs) {
                const a = { mesh: glue.meshA, index: pair.a }, b = { mesh: glue.meshB, index: pair.b };
                if (!exists(a) || !exists(b))
                    continue;
                const ka = WeldGroups.key(a), kb = WeldGroups.key(b);
                for (const [key, v] of [
                    [ka, a],
                    [kb, b],
                ] as const) {
                    if (!parent.has(key))
                        parent.set(key, key);
                    vertices.set(key, v);
                }
                const ra = root(ka), rb = root(kb);
                if (ra !== rb)
                    parent.set(rb, ra);
            }
        const byRoot = new Map<string, MeshVertex[]>();
        for (const v of [...vertices.values()].sort((a, b) => a.mesh < b.mesh ? -1 : a.mesh > b.mesh ? 1 : a.index - b.index)) {
            const r = root(WeldGroups.key(v));
            if (!byRoot.has(r))
                byRoot.set(r, []);
            byRoot.get(r)!.push(v);
        }
        this.groups = [...byRoot.values()];
        for (const group of this.groups)
            for (const v of group)
                this.groupOf.set(WeldGroups.key(v), group);
    }
    members(vertex: MeshVertex): readonly MeshVertex[] {
        return this.groupOf.get(WeldGroups.key(vertex)) ?? [vertex];
    }
    isWelded(vertex: MeshVertex) {
        return this.groupOf.has(WeldGroups.key(vertex));
    }
    expand(selection: ReadonlyMap<string, ReadonlySet<number>>): Map<string, Set<number>> {
        const result = new Map([...selection].map(([id, indices]) => [id, new Set(indices)]));
        for (const [mesh, indices] of selection)
            for (const index of indices)
                for (const member of this.members({ mesh, index })) {
                    if (!result.has(member.mesh))
                        result.set(member.mesh, new Set());
                    result.get(member.mesh)!.add(member.index);
                }
        return result;
    }
}
