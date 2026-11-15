import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { evaluateDocument } from '../../eval/src/document';
export function weightBrushCommand(doc: EditorDocument, meshId: string, boneId: string, points: readonly (readonly [
    number,
    number
])[], radius: number, strength: number, erase: boolean | 'replace' | 'smooth', parameters: Readonly<Record<string, number>>, replaceValue = 1): EditCommand {
    const skin = doc.authoring?.skins?.find((s) => s.meshId === meshId), mesh = evaluateDocument(doc, parameters).find((m) => m.id === meshId);
    if (!skin ||
        !mesh ||
        !doc.authoring?.bones.some((b) => b.id === boneId) ||
        !Number.isFinite(radius) ||
        radius <= 0 ||
        !Number.isFinite(strength) ||
        strength < 0 ||
        strength > 1 ||
        !Number.isFinite(replaceValue) ||
        replaceValue < 0 ||
        replaceValue > 1)
        throw new RangeError('Invalid brush target');
    if (!points.length || points.length > 4096 || points.some((p) => !p.every(Number.isFinite)))
        throw new RangeError('Invalid stroke points');
    const bones = doc.authoring!.bones;
    const canonical = (row: (typeof skin.vertices)[number]) => {
        if (skin.mode === 'linear')
            return row;
        const valid = row.filter((w) => w.weight > 0 && Number.isFinite(w.weight) && bones.some((b) => b.id === w.boneId));
        if (!valid.length)
            return [];
        let best = [valid.reduce((a, b) => (a.weight >= b.weight ? a : b))], score = best[0]!.weight;
        for (const child of bones) {
            const c = valid.find((w) => w.boneId === child.id), p = valid.find((w) => w.boneId === child.parentId);
            if (c && p && c.weight + p.weight > score) {
                best = [p, c];
                score = c.weight + p.weight;
            }
        }
        return best.map((w) => ({ ...w, weight: w.weight / score }));
    };
    const normalized = skin.vertices.map(canonical);
    const adjacency = Array.from({ length: skin.vertices.length }, () => new Set<number>());
    if (erase === 'smooth')
        for (let i = 0; i < mesh.indices.length; i += 3)
            for (let k = 0; k < 3; k++) {
                const a = mesh.indices[i + k]!, b = mesh.indices[i + ((k + 1) % 3)]!;
                adjacency[a]!.add(b);
                adjacency[b]!.add(a);
            }
    const edits = [];
    for (let v = 0; v < skin.vertices.length; v++) {
        const x = mesh.positions[v * 2]!, y = mesh.positions[v * 2 + 1]!;
        const distance = Math.min(...points.map((p) => Math.hypot(x - p[0], y - p[1])));
        if (distance >= radius)
            continue;
        const old = normalized[v]!, current = old.find((w) => w.boneId === boneId)?.weight ?? 0;
        const amount = strength * (1 - distance / radius), next = erase === 'smooth'
            ? current +
                ((adjacency[v]!.size
                    ? [...adjacency[v]!].reduce((sum, i) => sum + (normalized[i]!.find((w) => w.boneId === boneId)?.weight ?? 0), 0) / adjacency[v]!.size
                    : current) -
                    current) *
                    amount
            : erase === 'replace'
                ? current + (replaceValue - current) * amount
                : erase
                    ? Math.max(0, current - amount)
                    : Math.min(1, current + amount);
        let others = old.filter((w) => w.boneId !== boneId);
        if (erase === 'smooth' && adjacency[v]!.size) {
            const averages = new Map<string, number>();
            for (const neighbor of adjacency[v]!)
                for (const weight of normalized[neighbor]!)
                    if (weight.boneId !== boneId)
                        averages.set(weight.boneId, (averages.get(weight.boneId) ?? 0) + weight.weight / adjacency[v]!.size);
            if (averages.size)
                others = [...averages].map(([boneId, weight]) => ({ boneId, weight }));
        }
        let sum = others.reduce((n, w) => n + w.weight, 0);
        if (sum <= 0 && next < 1) {
            const selected = doc.authoring!.bones.find((b) => b.id === boneId)!;
            const candidates = doc.authoring!.bones.filter((b) => b.id !== boneId && (selected.parentId === b.id || b.parentId === boneId));
            const distanceToBone = (b: (typeof candidates)[number]) => {
                const dx = b.tail[0] - b.head[0], dy = b.tail[1] - b.head[1];
                const u = Math.max(0, Math.min(1, ((x - b.head[0]) * dx + (y - b.head[1]) * dy) / Math.max(1e-6, dx * dx + dy * dy)));
                return Math.hypot(x - b.head[0] - dx * u, y - b.head[1] - dy * u);
            };
            candidates.sort((a, b) => distanceToBone(a) - distanceToBone(b));
            if (candidates[0]) {
                others = [{ boneId: candidates[0].id, weight: 1 }];
                sum = 1;
            }
        }
        if (sum === 0 && next < 1)
            continue;
        let weights = others
            .map((w) => ({ boneId: w.boneId, weight: (w.weight / sum) * (1 - next) }))
            .filter((w) => w.weight > 1e-8);
        if (next > 1e-8)
            weights.push({ boneId, weight: next });
        if (skin.mode !== 'linear' && weights.length) {
            const preferred = weights.find((w) => w.boneId === boneId);
            let best = [preferred ?? weights.reduce((a, b) => (a.weight >= b.weight ? a : b))];
            let score = best[0]!.weight;
            for (const child of doc.authoring!.bones) {
                const c = weights.find((w) => w.boneId === child.id), p = weights.find((w) => w.boneId === child.parentId);
                if (!c || !p || (preferred && c.boneId !== boneId && p.boneId !== boneId))
                    continue;
                if (c.weight + p.weight > score) {
                    best = [p, c];
                    score = c.weight + p.weight;
                }
            }
            weights = best.map((w) => ({ ...w, weight: w.weight / score }));
        }
        edits.push({ vertex: v, weights });
    }
    if (!edits.length)
        throw new RangeError('Brush did not affect any editable vertex');
    return { type: 'skin.weights', meshId, edits };
}
