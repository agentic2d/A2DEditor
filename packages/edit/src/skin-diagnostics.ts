import type { SkinBinding } from '../../model/src/skeleton';
export function inspectSkinWeights(skin: SkinBinding, boneIds: ReadonlySet<string>) {
    const rows = skin.vertices.map((weights, index) => {
        const sum = weights.reduce((n, w) => n + w.weight, 0);
        const reasons: string[] = [];
        if (!weights.some((w) => w.weight > 0))
            reasons.push('zero_weight');
        if (Math.abs(sum - 1) > 0.001)
            reasons.push('not_normalized');
        if (weights.some((w) => !boneIds.has(w.boneId)))
            reasons.push('missing_bone');
        if (weights.some((w) => !Number.isFinite(w.weight) || w.weight < 0))
            reasons.push('invalid_weight');
        return { index, sum, reasons };
    });
    return { vertices: rows.length, issues: rows.filter((row) => row.reasons.length > 0) };
}
