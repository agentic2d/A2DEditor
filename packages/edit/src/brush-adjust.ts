export type BrushAdjustAxis = 'none' | 'radius' | 'hardness' | 'angle';
export function adjustGeometryBrush(start: {
    radius: number;
    hardness: number;
    angleDegrees: number;
}, axis: BrushAdjustAxis, dx: number, dy: number, pixelsPerWorld: number) {
    if (![start.radius, start.hardness, start.angleDegrees, dx, dy, pixelsPerWorld].every(Number.isFinite) ||
        pixelsPerWorld <= 0)
        throw new RangeError('Invalid brush adjustment');
    if (axis === 'none') {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const travel = Math.max(ax, ay);
        const clear = ax >= ay * 1.35 || ay >= ax * 1.35;
        if (travel < 4 || (!clear && travel < 14))
            return { ...start, axis, resetAnchor: false };
        axis = ax >= ay ? 'radius' : 'hardness';
        return { ...start, axis, resetAnchor: true };
    }
    let { radius, hardness, angleDegrees } = start;
    if (axis === 'radius')
        radius = Math.max(4 / pixelsPerWorld, Math.min(4096 / pixelsPerWorld, radius * 1.2 ** (dx / 12)));
    if (axis === 'hardness')
        hardness = Math.max(0, Math.min(0.95, hardness + (dy / 180) * 0.95));
    if (axis === 'angle')
        angleDegrees = (((start.angleDegrees + dx * 0.75) % 360) + 360) % 360;
    return { radius, hardness, angleDegrees, axis, resetAnchor: false };
}
