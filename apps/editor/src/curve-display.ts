import type { MotionKey } from '../../../packages/model/src/motion';
export function curvePath(keys: readonly MotionKey[], duration: number, x: (t: number) => number, y: (v: number) => number) {
    const path = [`M${x(0)} ${y(keys[0]!.value)}H${x(keys[0]!.time)}`];
    for (let i = 1; i < keys.length; i++) {
        const a = keys[i - 1]!, b = keys[i]!, span = b.time - a.time;
        const right = x(b.time), end = y(b.value);
        switch (a.interpolation) {
            case 'linear':
                path.push(`L${right} ${end}`);
                break;
            case 'stepped':
                path.push(`H${right}V${end}`);
                break;
            case 'inverse-stepped':
                path.push(`V${end}H${right}`);
                break;
            case 'bezier':
                path.push(`C${x(a.time + span * a.outHandle[0])} ${y(a.value + a.outHandle[1])} ${x(b.time - span * b.inHandle[0])} ${y(b.value + b.inHandle[1])} ${right} ${end}`);
                break;
        }
    }
    return path.join('') + 'H' + x(duration);
}
export function ticks(low: number, high: number, count: number) {
    const raw = (high - low) / Math.max(1, count);
    if (!(raw > 0))
        return [];
    const unit = 10 ** Math.floor(Math.log10(raw));
    const step = ([1, 2, 5, 10].find((n) => n * unit >= raw) ?? 10) * unit;
    const start = Math.ceil(low / step);
    return Array.from({ length: Math.floor(high / step) - start + 1 }, (_, i) => Number(((start + i) * step).toPrecision(7)));
}
