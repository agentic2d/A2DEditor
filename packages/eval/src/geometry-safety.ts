export interface TriangleStatus {
    flippedTriangles: number[];
    collapsedTriangles: number[];
    degenerateTriangles: number[];
    degenerateReferenceTriangles: number[];
    minimumSignedAreaRatio: number | null;
    maximumSignedAreaRatio: number | null;
}
function area(points: Float32Array, ids: ArrayLike<number>, offset: number): number {
    const a = ids[offset]! * 2, b = ids[offset + 1]! * 2, c = ids[offset + 2]! * 2;
    return ((points[b]! - points[a]!) * (points[c + 1]! - points[a + 1]!) -
        (points[b + 1]! - points[a + 1]!) * (points[c]! - points[a]!));
}
export function inspectTriangles(reference: Float32Array, points: Float32Array, triangles: ArrayLike<number>): TriangleStatus | null {
    return prepareTriangleInspection(reference, triangles)(points);
}
export function prepareTriangleInspection(reference: Float32Array, triangles: ArrayLike<number>) {
    const valid = reference.length % 2 === 0 &&
        reference.every(Number.isFinite) &&
        triangles.length % 3 === 0 &&
        !Array.from(triangles).some((i) => !Number.isInteger(i) || i < 0 || i >= reference.length / 2);
    const areas = valid
        ? Array.from({ length: triangles.length / 3 }, (_, i) => area(reference, triangles, i * 3))
        : [];
    return (points: Float32Array): TriangleStatus | null => {
        if (!valid || points.length !== reference.length || !points.every(Number.isFinite))
            return null;
        const result: TriangleStatus = {
            flippedTriangles: [],
            collapsedTriangles: [],
            degenerateTriangles: [],
            degenerateReferenceTriangles: [],
            minimumSignedAreaRatio: null,
            maximumSignedAreaRatio: null,
        };
        for (let offset = 0; offset < triangles.length; offset += 3) {
            const id = offset / 3, a = areas[id]!;
            if (Math.abs(a) < 1e-12) {
                result.degenerateReferenceTriangles.push(id);
                continue;
            }
            const b = area(points, triangles, offset), ratio = b / a;
            result.minimumSignedAreaRatio = Math.min(result.minimumSignedAreaRatio ?? ratio, ratio);
            result.maximumSignedAreaRatio = Math.max(result.maximumSignedAreaRatio ?? ratio, ratio);
            if (ratio < 0)
                result.flippedTriangles.push(id);
            if (Math.abs(b) < 1e-12 || Math.abs(ratio) <= 1e-6)
                result.degenerateTriangles.push(id);
            else if (Math.abs(ratio) < 0.01)
                result.collapsedTriangles.push(id);
        }
        return result;
    };
}
export function invertibleAffine(before: Float32Array, after: Float32Array, triangles: ArrayLike<number>): boolean {
    if (before.length !== after.length || !inspectTriangles(before, after, triangles))
        return false;
    let offset = 0;
    for (; offset < triangles.length; offset += 3)
        if (Math.abs(area(before, triangles, offset)) > 1e-12)
            break;
    if (offset === triangles.length)
        return false;
    const a = triangles[offset]! * 2, b = triangles[offset + 1]! * 2, c = triangles[offset + 2]! * 2;
    const ux = before[b]! - before[a]!, uy = before[b + 1]! - before[a + 1]!;
    const vx = before[c]! - before[a]!, vy = before[c + 1]! - before[a + 1]!;
    const determinant = ux * vy - uy * vx;
    const pu = after[b]! - after[a]!, qu = after[b + 1]! - after[a + 1]!;
    const pv = after[c]! - after[a]!, qv = after[c + 1]! - after[a + 1]!;
    if (Math.abs(pu * qv - qu * pv) < 1e-12)
        return false;
    let magnitude = 0;
    for (let i = 0; i < before.length; i++)
        magnitude = Math.max(magnitude, Math.abs(before[i]!), Math.abs(after[i]!));
    const tolerance = Math.max(1e-6 * Math.max(1, Math.abs(pu), Math.abs(qu), Math.abs(pv), Math.abs(qv)), 1e-5 * magnitude);
    for (let i = 0; i < before.length; i += 2) {
        const x = before[i]! - before[a]!, y = before[i + 1]! - before[a + 1]!;
        const u = (x * vy - y * vx) / determinant, v = (ux * y - uy * x) / determinant;
        const dx = after[a]! + u * pu + v * pv - after[i]!;
        const dy = after[a + 1]! + u * qu + v * qv - after[i + 1]!;
        if (Math.abs(dx) > tolerance || Math.abs(dy) > tolerance)
            return false;
    }
    return true;
}
