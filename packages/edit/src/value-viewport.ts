export interface ValueViewport {
    low: number;
    high: number;
}
export const defaultValueViewport = (): ValueViewport => ({ low: -0.08, high: 1.08 });
export const valueY = (v: ValueViewport, n: number, top: number, height: number) => top + (1 - (n - v.low) / Math.max(1e-4, v.high - v.low)) * height;
export const valueNormalized = (v: ValueViewport, y: number, top: number, height: number) => v.low + (1 - (y - top) / Math.max(1, height)) * (v.high - v.low);
export function zoomValues(v: ValueViewport, factor: number, anchor: number): ValueViewport {
    const span = Math.max(0.02, Math.min(20, (v.high - v.low) / factor)), t = (anchor - v.low) / (v.high - v.low);
    return { low: anchor - t * span, high: anchor - t * span + span };
}
export function fitValues(values: readonly number[]): ValueViewport {
    if (!values.length)
        return defaultValueViewport();
    let lo = Math.min(...values), hi = Math.max(...values);
    if (hi - lo < 0.05) {
        const mid = (lo + hi) / 2;
        lo = mid - 0.1;
        hi = mid + 0.1;
    }
    const pad = (hi - lo) * 0.1;
    return { low: lo - pad, high: hi + pad };
}
export function panValues(view: ValueViewport, pixels: number, height: number): ValueViewport {
    const delta = (pixels * (view.high - view.low)) / Math.max(1, height);
    return { low: view.low + delta, high: view.high + delta };
}
