export function hairPhysicsGrid(positions: ArrayLike<number>, bounds: readonly [
    number,
    number,
    number,
    number
], front: boolean) {
    const f = Math.fround;
    const [left, top, width, height] = bounds.map(f) as [
        number,
        number,
        number,
        number
    ];
    if (![left, top, width, height].every(Number.isFinite) || width <= 0 || height <= 0)
        throw new RangeError('Invalid hair frame');
    const scale = Math.min(width, height);
    const sway = f(f(scale * f(front ? 0.12 : 0.1)) / Math.max(width, f(1e-4)));
    const curl = f(f(scale * f(front ? 0.03 : 0.025)) / Math.max(height, f(1e-4)));
    return [-1, 0, 1].map((swing) => {
        const delta = new Float32Array(positions.length);
        for (let i = 0; i < positions.length; i += 2) {
            const u = f(f(positions[i]! - left) / width);
            const v = f(f(positions[i + 1]! - top) / height);
            const tip = f(f(v * v) * v);
            const x = f(u + f(f(swing * sway) * tip));
            const y = f(v - f(f(f(swing * swing) * curl) * tip));
            delta[i] = f(x - u);
            delta[i + 1] = f(y - v);
        }
        return delta;
    });
}
