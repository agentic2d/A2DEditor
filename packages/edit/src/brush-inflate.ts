export function inflateBrushOffset(point: readonly number[], from: readonly number[], to: readonly number[], amount: number): readonly [
    number,
    number
] {
    const sx = to[0]! - from[0]!, sy = to[1]! - from[1]!, length = sx * sx + sy * sy;
    const t = length < 1e-8
        ? 0
        : Math.max(0, Math.min(1, ((point[0]! - from[0]!) * sx + (point[1]! - from[1]!) * sy) / length));
    const dx = point[0]! - from[0]! - sx * t, dy = point[1]! - from[1]! - sy * t, distance = dx * dx + dy * dy;
    if (distance < 1e-6)
        return [0, 0];
    const scale = amount / Math.sqrt(distance);
    return [dx * scale, dy * scale];
}
