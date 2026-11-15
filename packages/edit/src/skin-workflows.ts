import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { skinRestGeometry } from './skin-rest-space';
export function cleanupWeights(doc: EditorDocument, meshId: string, budget: number, cutoff: number, vertices?: readonly number[]): EditCommand {
    const skin = doc.authoring?.skins?.find((s) => s.meshId === meshId);
    if (!skin ||
        !Number.isInteger(budget) ||
        budget < 1 ||
        budget > 4 ||
        !Number.isFinite(cutoff) ||
        cutoff < 0 ||
        cutoff > 1)
        throw new RangeError('Invalid cleanup request');
    const selected = weightTargetVertices(skin.vertices.length, vertices);
    return {
        type: 'skin.weights',
        meshId,
        edits: selected.map((vertex) => {
            const row = skin.vertices[vertex]!;
            let weights = [...row]
                .sort((a, b) => b.weight - a.weight)
                .filter((w) => w.weight >= cutoff)
                .slice(0, budget);
            if (!weights.length)
                weights = [...row].sort((a, b) => b.weight - a.weight).slice(0, 1);
            const sum = weights.reduce((n, w) => n + w.weight, 0);
            if (skin.mode !== 'linear' &&
                weights.length === 2 &&
                doc.authoring!.bones.find((b) => b.id === weights[0]!.boneId)?.parentId ===
                    weights[1]!.boneId)
                weights.reverse();
            return { vertex, weights: weights.map((w) => ({ ...w, weight: w.weight / sum })) };
        }),
    };
}
export function transferWeights(doc: EditorDocument, source: string, target: string, mode: 'index' | 'nearest' | 'interpolate', mirror: boolean, tolerance: number, mapping: Record<string, string>, _parameters: Record<string, number>, vertices?: readonly number[]): EditCommand {
    const from = doc.authoring?.skins?.find((s) => s.meshId === source), to = doc.authoring?.skins?.find((s) => s.meshId === target);
    if (!from ||
        !to ||
        !['index', 'nearest', 'interpolate'].includes(mode) ||
        typeof mirror !== 'boolean' ||
        !Number.isFinite(tolerance) ||
        tolerance < 0 ||
        !mapping ||
        typeof mapping !== 'object' ||
        Array.isArray(mapping))
        throw new RangeError('Invalid transfer');
    for (const [a, b] of Object.entries(mapping))
        if (!doc.authoring!.bones.some((n) => n.id === a) ||
            !doc.authoring!.bones.some((n) => n.id === b))
            throw new RangeError('Unknown bone mapping');
    const evaluated = skinRestGeometry(doc), src = evaluated.find((m) => m.id === source)!, dst = evaluated.find((m) => m.id === target)!;
    if (mode === 'index' &&
        (from.vertices.length !== to.vertices.length ||
            src.indices.length !== dst.indices.length ||
            src.indices.some((v, i) => v !== dst.indices[i])))
        throw new RangeError('Index transfer requires identical topology');
    const selected = weightTargetVertices(to.vertices.length, vertices);
    const edits = selected.flatMap((vertex) => {
        let index = vertex;
        if (mode === 'nearest') {
            let best = tolerance;
            index = -1;
            for (let i = 0; i < from.vertices.length; i++) {
                const d = Math.hypot((mirror ? -src.positions[i * 2]! : src.positions[i * 2]!) - dst.positions[vertex * 2]!, src.positions[i * 2 + 1]! - dst.positions[vertex * 2 + 1]!);
                if (d <= tolerance && (index < 0 || d < best)) {
                    best = d;
                    index = i;
                }
            }
        }
        let sampled = index < 0 ? [] : from.vertices[index]!;
        if (mode === 'interpolate') {
            sampled = [];
            const x = dst.positions[vertex * 2]!, y = dst.positions[vertex * 2 + 1]!;
            for (let t = 0; t < src.indices.length; t += 3) {
                const ids = [src.indices[t]!, src.indices[t + 1]!, src.indices[t + 2]!];
                const points = ids.map((id) => [(mirror ? -1 : 1) * src.positions[id * 2]!, src.positions[id * 2 + 1]!] as const);
                const [a, b, c] = points as [
                    readonly [
                        number,
                        number
                    ],
                    readonly [
                        number,
                        number
                    ],
                    readonly [
                        number,
                        number
                    ]
                ];
                const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
                if (Math.abs(det) < 1e-10)
                    continue;
                const wa = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det;
                const wb = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det, wc = 1 - wa - wb;
                if (Math.min(wa, wb, wc) < -1e-6)
                    continue;
                const values = new Map<string, number>();
                [wa, wb, wc].forEach((weight, j) => {
                    for (const influence of from.vertices[ids[j]!]!)
                        values.set(influence.boneId, (values.get(influence.boneId) ?? 0) + Math.max(0, weight) * influence.weight);
                });
                sampled = [...values]
                    .filter(([, weight]) => weight > 1e-8)
                    .map(([boneId, weight]) => ({ boneId, weight }));
                break;
            }
        }
        if (!sampled.length)
            return [];
        const mapped = new Map<string, number>();
        for (const weight of sampled) {
            const id = mapping[weight.boneId] ?? weight.boneId;
            mapped.set(id, (mapped.get(id) ?? 0) + weight.weight);
        }
        const sum = [...mapped.values()].reduce((a, b) => a + b, 0);
        return [
            {
                vertex,
                weights: [...mapped].map(([boneId, weight]) => ({ boneId, weight: weight / sum })),
            },
        ];
    });
    if (!edits.length)
        throw new RangeError('No matching vertices');
    return { type: 'skin.weights', meshId: target, edits };
}
export function weightTargetVertices(count: number, vertices?: readonly number[]): number[] {
    if (vertices === undefined)
        return Array.from({ length: count }, (_, i) => i);
    if (!vertices.length ||
        new Set(vertices).size !== vertices.length ||
        vertices.some((v) => !Number.isSafeInteger(v) || v < 0 || v >= count))
        throw new RangeError('Invalid target vertex selection');
    return [...vertices];
}
