export interface ViewRect {
    left: number;
    top: number;
    width: number;
    height: number;
}
export function screenToCanvas(rect: ViewRect, x: number, y: number): readonly [
    number,
    number
] {
    if (![rect.left, rect.top, rect.width, rect.height, x, y].every(Number.isFinite) ||
        rect.width <= 0 ||
        rect.height <= 0)
        throw new RangeError('Invalid viewport');
    return [((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2];
}
export function pickVertex(positions: Float32Array, rect: ViewRect, x: number, y: number, radius = 12): number | null {
    if (!Number.isFinite(radius) ||
        radius < 0 ||
        positions.length % 2 ||
        positions.some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid pick input');
    screenToCanvas(rect, x, y);
    let best = radius * radius, index: number | null = null;
    for (let i = 0; i < positions.length; i += 2) {
        const sx = rect.left + ((positions[i]! + 1) * rect.width) / 2, sy = rect.top + ((1 - positions[i + 1]!) * rect.height) / 2;
        const d = (sx - x) ** 2 + (sy - y) ** 2;
        if (d <= best) {
            best = d;
            index = i / 2;
        }
    }
    return index;
}
export function hitTriangles(positions: Float32Array, indices: ArrayLike<number>, point: readonly [
    number,
    number
]): boolean {
    for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i]! * 2, b = indices[i + 1]! * 2, c = indices[i + 2]! * 2;
        const cross = (u: number, v: number, x: number, y: number) => (positions[v]! - positions[u]!) * (y - positions[u + 1]!) -
            (positions[v + 1]! - positions[u + 1]!) * (x - positions[u]!);
        if (Math.abs(cross(a, b, positions[c]!, positions[c + 1]!)) < 1e-10)
            continue;
        const signs = [cross(a, b, ...point), cross(b, c, ...point), cross(c, a, ...point)];
        if (signs.every((n) => n >= 0) || signs.every((n) => n <= 0))
            return true;
    }
    return false;
}
