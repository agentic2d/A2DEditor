export function wrapDegrees(value: number): number {
    let a = value % 360;
    if (a > 180)
        a -= 360;
    if (a <= -180)
        a += 360;
    return a;
}
export function skeletonCcd(joints: readonly number[], target: readonly [
    number,
    number
], lower: readonly number[], upper: readonly number[], iterations: number, tolerance: number, seed: readonly number[] = []): number[] {
    const boneCount = joints.length / 2 - 1;
    if (!Number.isInteger(boneCount) ||
        boneCount < 1 ||
        lower.length !== boneCount ||
        upper.length !== boneCount ||
        !Number.isInteger(iterations) ||
        iterations < 1 ||
        !Number.isFinite(tolerance) ||
        tolerance < 0 ||
        (seed.length !== 0 && seed.length !== boneCount) ||
        [...joints, ...target, ...lower, ...upper, ...seed].some((v) => !Number.isFinite(v)) ||
        lower.some((lo, i) => lo > upper[i]!))
        throw new RangeError('Invalid constrained CCD input');
    const count = joints.length / 2 - 1, p = [...joints], turns = Array<number>(count).fill(0);
    const turnJoint = (i: number, requested: number) => {
        const lo = Math.min(lower[i]!, upper[i]!), hi = Math.max(lower[i]!, upper[i]!);
        const next = Math.max(lo, Math.min(hi, turns[i]! + requested));
        const delta = next - turns[i]!;
        if (Math.abs(delta) < 1e-9)
            return;
        turns[i] = next;
        const rad = (delta * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad), x = p[i * 2]!, y = p[i * 2 + 1]!;
        for (let j = i + 1; j <= count; j++) {
            const dx = p[j * 2]! - x, dy = p[j * 2 + 1]! - y;
            p[j * 2] = x + c * dx - s * dy;
            p[j * 2 + 1] = y + s * dx + c * dy;
        }
    };
    for (let i = 0; i < count; i++)
        if (Number.isFinite(seed[i]) && Math.abs(seed[i]!) > 1e-9)
            turnJoint(i, seed[i]!);
    for (let step = 0; step < iterations; step++) {
        for (let i = count - 1; i >= 0; i--) {
            const ax = p[count * 2]! - p[i * 2]!, ay = p[count * 2 + 1]! - p[i * 2 + 1]!, bx = target[0] - p[i * 2]!, by = target[1] - p[i * 2 + 1]!;
            if (Math.hypot(ax, ay) < 1e-9 || Math.hypot(bx, by) < 1e-9)
                continue;
            turnJoint(i, wrapDegrees(((Math.atan2(by, bx) - Math.atan2(ay, ax)) * 180) / Math.PI));
        }
        if (Math.hypot(p[count * 2]! - target[0], p[count * 2 + 1]! - target[1]) < tolerance)
            break;
    }
    return turns;
}
