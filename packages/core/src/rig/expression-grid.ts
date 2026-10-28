export type RigBounds = readonly [
    number,
    number,
    number,
    number
];
const f = Math.fround;
export function eyeClosurePoint(x: number, y: number, layer: RigBounds, white: RigBounds, anchor: number) {
    const nx = Math.max(-1, Math.min(1, f(f(x - f(white[0] + f(white[2] / 2))) / Math.max(f(white[2] * 0.5), 1e-4))));
    const arch = Math.max(0, f(1 - f(nx * nx)));
    const edge = f(white[1] + f(f(white[3] * 34) / 100));
    const curve = f(edge + f(Math.max(1.5, f(f(white[3] * 38) / 100)) * arch));
    const scale = Math.max(0.015, Math.min(0.55, f(1.2 / Math.max(layer[3], 1))));
    return [x, f(curve + f(f(y - anchor) * scale))] as const;
}
export function mouthWholePoint(x: number, y: number, bounds: RigBounds, form: number, open: number) {
    const cx = f(bounds[0] + f(bounds[2] / 2));
    const nx = f(f(x - cx) / Math.max(f(bounds[2] * 0.5), 1e-4));
    open = Math.max(0, Math.min(1, open));
    form = Math.max(-1, Math.min(1, form));
    const eased = f(f(open * open) * f(3 - f(2 * open)));
    const widthScale = f(f(f(1 - 0.08) + f(eased * 0.08)) + f(f(form * 7) / 100));
    const seam = f(bounds[1] + f(f(bounds[3] * 48) / 100));
    const closed = Math.max(0.018, Math.min(0.12, f(1.25 / Math.max(bounds[3], 1))));
    const heightScale = f(closed + f(eased * f(1 - closed)));
    const points = [0, 0.1, 0.14, 0.14, 0.14, 0.1, 0].map((y, i) => [f(i / 6), f(y)]);
    const target = Math.max(0, Math.min(1, f(f(nx + 1) * 0.5)));
    const start = target <= 0.5 ? 0 : 3;
    const component = (t: number, axis: number) => {
        const u = f(1 - t);
        return f(f(f(f(f(u * u) * u) * points[start]![axis]!) +
            f(f(f(f(3 * u) * u) * t) * points[start + 1]![axis]!)) +
            f(f(f(f(f(3 * u) * t) * t) * points[start + 2]![axis]!) +
                f(f(f(t * t) * t) * points[start + 3]![axis]!)));
    };
    let low = 0, high = 1;
    for (let i = 0; i < 20; i++) {
        const mid = f(f(low + high) * 0.5);
        if (component(mid, 0) < target)
            low = mid;
        else
            high = mid;
    }
    const neutral = f(f(component(f(f(low + high) * 0.5), 1) * bounds[3]) * f(1 - eased));
    const corner = Math.min(1.35, f(Math.pow(Math.abs(nx), 1.55)));
    const smile = f(f(f(f(-form * bounds[3]) * f(1.8 + f(corner * 10.5))) / 100) * f(0.72 + f(eased * 0.28)));
    return [
        f(cx + f(f(x - cx) * widthScale)),
        f(f(f(seam + f(f(y - seam) * heightScale)) + smile) + neutral),
    ] as const;
}
export function expressionGrid(positions: readonly number[], bounds: RigBounds, frame: RigBounds, kind: 'blink' | 'mouth') {
    const forms: Float32Array[] = [];
    for (const first of kind === 'blink' ? [0, 1] : [-1, 0, 1]) {
        for (const second of kind === 'blink' ? [0] : [0, 1]) {
            const delta = new Float32Array(positions.length);
            for (let i = 0; i < positions.length; i += 2) {
                const x = f(positions[i]!), y = f(positions[i + 1]!);
                const p = kind === 'blink'
                    ? eyeClosurePoint(x, y, bounds, bounds, f(bounds[1] + f(bounds[3] / 2)))
                    : mouthWholePoint(x, y, bounds, first, second);
                delta[i] = f(f(f(f(p[0] - x) / Math.max(frame[2], 1e-4)) * (kind === 'blink' ? f(1 - first) : 1)) *
                    frame[2]);
                delta[i + 1] = f(f(f(f(p[1] - y) / Math.max(frame[3], 1e-4)) * (kind === 'blink' ? f(1 - first) : 1)) *
                    frame[3]);
            }
            forms.push(delta);
        }
    }
    return forms;
}
