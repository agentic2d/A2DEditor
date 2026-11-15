import type { SkinWeight } from '../../model/src/skeleton';
export function normalizeSkinWeights(rows: readonly SkinWeight[]): SkinWeight[] {
    if (rows.length > 4 ||
        new Set(rows.map((r) => r.boneId)).size !== rows.length ||
        rows.some((r) => !r.boneId || !Number.isFinite(r.weight) || r.weight < 0))
        throw new RangeError('Invalid weight draft');
    const total = rows.reduce((sum, r) => sum + r.weight, 0);
    if (total <= 0)
        throw new RangeError('Cannot normalize zero weights');
    return rows.filter((r) => r.weight > 0).map((r) => ({ ...r, weight: r.weight / total }));
}
