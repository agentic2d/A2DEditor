import type { EditorDocument } from '../../model/src/document';
import type { SkinWeight } from '../../model/src/skeleton';
export type SkinEditCommand = {
    type: 'skin.weights';
    meshId: string;
    edits: readonly {
        vertex: number;
        weights: readonly SkinWeight[];
    }[];
} | {
    type: 'skin.smooth';
    meshId: string;
    vertices: readonly number[];
    iterations: number;
    strength: number;
};
export function editSkin(doc: EditorDocument, command: SkinEditCommand): EditorDocument {
    const a = doc.authoring, s = a?.skins?.find((s) => s.meshId === command.meshId), mesh = doc.meshes.find((m) => m.id === command.meshId);
    if (!a || !s || !mesh)
        throw new RangeError('Missing skin');
    let rows = s.vertices.map((row) => row.map((w) => ({ ...w })));
    const index = (v: number) => {
        if (!Number.isSafeInteger(v) || v < 0 || v >= rows.length)
            throw new RangeError('Invalid weight vertex');
    };
    if (command.type === 'skin.weights') {
        if (!command.edits.length ||
            command.edits.length > 65536 ||
            new Set(command.edits.map((e) => e.vertex)).size !== command.edits.length)
            throw new RangeError('Invalid weight edits');
        for (const e of command.edits) {
            index(e.vertex);
            rows[e.vertex] = e.weights.map((w) => ({ ...w }));
        }
    }
    else {
        if (!command.vertices.length ||
            command.vertices.length > 65536 ||
            new Set(command.vertices).size !== command.vertices.length ||
            !Number.isInteger(command.iterations) ||
            command.iterations < 1 ||
            command.iterations > 50 ||
            !Number.isFinite(command.strength) ||
            command.strength < 0 ||
            command.strength > 1 ||
            rows.length * command.iterations > 1000000)
            throw new RangeError('Invalid smoothing budget');
        command.vertices.forEach(index);
        const edges = Array.from({ length: rows.length }, () => new Set<number>());
        for (let i = 0; i < mesh.indices.length; i += 3) {
            const t = Array.from(mesh.indices.slice(i, i + 3));
            for (const v of t)
                for (const n of t)
                    if (v !== n)
                        edges[v]!.add(n);
        }
        const canonical = (values: Map<string, number>) => {
            const sorted = [...values]
                .filter(([, v]) => v > 0)
                .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
            let chosen = sorted.slice(0, 4);
            if (s.mode === 'joint-angle' && sorted.length) {
                const strongest = sorted[0]!, parent = a.bones.find((b) => b.id === strongest[0])!.parentId, partner = sorted
                    .slice(1)
                    .find(([id]) => id === parent || a.bones.find((b) => b.id === id)!.parentId === strongest[0]);
                chosen = partner ? [strongest, partner] : [strongest];
                if (partner && parent === partner[0])
                    chosen.reverse();
            }
            const total = chosen.reduce((sum, [, w]) => sum + w, 0);
            return chosen.map(([boneId, weight]) => ({ boneId, weight: weight / total }));
        };
        for (let iteration = 0; iteration < command.iterations; iteration++) {
            const previous = rows;
            rows = previous.slice();
            for (const v of command.vertices) {
                const neighbors = edges[v]!;
                if (!neighbors.size)
                    continue;
                const weights = new Map<string, number>();
                for (const w of previous[v]!)
                    weights.set(w.boneId, w.weight * (1 - command.strength));
                for (const n of neighbors)
                    for (const w of previous[n]!)
                        weights.set(w.boneId, (weights.get(w.boneId) ?? 0) + (w.weight * command.strength) / neighbors.size);
                rows[v] = canonical(weights);
            }
        }
    }
    return {
        ...doc,
        authoring: {
            ...a,
            skins: a.skins!.map((skin) => (skin === s ? { ...s, vertices: rows } : skin)),
        },
    };
}
