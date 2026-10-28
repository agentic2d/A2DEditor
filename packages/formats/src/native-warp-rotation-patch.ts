import type { Warp } from '../../model/src/deformation';
export function certifyRotationWarpPatch(warp: Warp, center: readonly [
    number,
    number
], radius: number): {
    cell: readonly [
        number,
        number
    ];
    forms: {
        origin: readonly [
            number,
            number
        ];
        scale: number;
        angleDegrees: number;
    }[];
} | null {
    if (!warp.bilinear ||
        warp.parentId !== null ||
        !Number.isFinite(radius) ||
        radius < 0 ||
        !center.every(Number.isFinite) ||
        !Number.isInteger(warp.cols) ||
        !Number.isInteger(warp.rows) ||
        warp.cols < 1 ||
        warp.rows < 1 ||
        warp.forms.length === 0)
        return null;
    const [x, y, width, height] = warp.bounds;
    if (!warp.bounds.every(Number.isFinite) || !(width > 0 && height > 0))
        return null;
    const dx = width / warp.cols;
    const dy = height / warp.rows;
    const col = Math.floor((center[0] - x) / dx);
    const row = Math.floor((center[1] - y) / dy);
    if (col < 0 || col >= warp.cols || row < 0 || row >= warp.rows)
        return null;
    const left = x + col * dx;
    const bottom = y + row * dy;
    if (center[0] - radius < left ||
        center[0] + radius > left + dx ||
        center[1] - radius < bottom ||
        center[1] + radius > bottom + dy)
        return null;
    const i = 2 * (row * (warp.cols + 1) + col);
    const j = i + 2 * (warp.cols + 1);
    let direction: readonly [
        number,
        number
    ] | undefined;
    const forms = [];
    for (const f of warp.forms) {
        if (f.length !== 2 * (warp.cols + 1) * (warp.rows + 1) || !f.every(Number.isFinite))
            return null;
        const a = (f[i + 2]! - f[i]!) / dx;
        const b = (f[i + 3]! - f[i + 1]!) / dx;
        if ((f[j]! - f[i]!) / dy !== -b ||
            (f[j + 1]! - f[i + 1]!) / dy !== a ||
            f[j + 2]! - f[j]! !== f[i + 2]! - f[i]! ||
            f[j + 3]! - f[j + 1]! !== f[i + 3]! - f[i + 1]!)
            return null;
        const scale = Math.hypot(a, b);
        if (!(scale > 0 && Number.isFinite(scale)))
            return null;
        const unit = [a / scale, b / scale] as const;
        if (direction && (unit[0] !== direction[0] || unit[1] !== direction[1]))
            return null;
        direction = unit;
        forms.push({
            origin: [f[i]! - a * left + b * bottom, f[i + 1]! - b * left - a * bottom] as const,
            scale,
            angleDegrees: (Math.atan2(b, a) * 180) / Math.PI,
        });
    }
    return { cell: [col, row], forms };
}
