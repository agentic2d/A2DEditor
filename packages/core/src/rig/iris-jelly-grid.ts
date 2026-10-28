export function irisJellyGrid(positions: ArrayLike<number>, pivotX: number, pivotY: number, frameWidth: number, frameHeight: number, squash = 4.5, stretch = 11) {
    const f = Math.fround;
    return [-1, 0, 1].map((amount) => {
        const delta = new Float32Array(positions.length);
        const sx = f(1 - f(f(amount * f(squash)) / 100));
        const sy = f(1 + f(f(amount * f(stretch)) / 100));
        for (let i = 0; i < positions.length; i += 2) {
            const x = f(positions[i]!);
            const y = f(positions[i + 1]!);
            const tx = f(f(pivotX) + f(f(x - f(pivotX)) * sx));
            const ty = f(f(pivotY) + f(f(y - f(pivotY)) * sy));
            delta[i] = f(f(tx - x) / Math.max(f(frameWidth), f(1e-4)));
            delta[i + 1] = f(f(ty - y) / Math.max(f(frameHeight), f(1e-4)));
        }
        return delta;
    });
}
