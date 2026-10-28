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
