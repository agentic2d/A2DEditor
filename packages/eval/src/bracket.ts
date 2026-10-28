export interface AxisBracket {
    index: number;
    fraction: number;
}
export const EPS_KEY = 0.001;
const EPS_SPAN = 0.0015;
export function bindBracket(keys: Float32Array, input: number): AxisBracket | null {
    if (!Number.isFinite(input))
        throw new RangeError('Nonfinite parameter');
    return bindBracketUnchecked(keys, input);
}
export function bindBracketUnchecked(keys: Float32Array, input: number): AxisBracket | null {
    const value = input;
    const n = keys.length;
    if (n === 0)
        return { index: 0, fraction: 0 };
    const first = keys[0]!;
    if (n === 1)
        return value > first - EPS_KEY && value < first + EPS_KEY ? { index: 0, fraction: 0 } : null;
    if (value < first - EPS_KEY || value >= keys[n - 1]! + EPS_KEY)
        return null;
    if (value < first + EPS_KEY)
        return { index: 0, fraction: 0 };
    let hi = 1;
    while (hi < n && keys[hi]! + EPS_KEY <= value)
        hi++;
    if (value <= keys[hi]! - EPS_KEY) {
        const span = keys[hi]! - keys[hi - 1]!;
        return { index: hi - 1, fraction: span >= EPS_SPAN ? (value - keys[hi - 1]!) / span : 0 };
    }
    return { index: hi, fraction: 0 };
}
