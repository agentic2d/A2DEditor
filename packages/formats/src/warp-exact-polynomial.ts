export type Rational = readonly [
    bigint,
    bigint
];
export type Polynomial = Map<string, Rational>;
const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a < 0n ? -a : a);
export function rational(n: bigint, d = 1n): Rational {
    if (!d)
        throw new RangeError('Zero denominator');
    const g = gcd(n, d) * (d < 0n ? -1n : 1n);
    return [n / g, d / g];
}
export function exactNumber(x: number): Rational {
    if (!Number.isFinite(x))
        throw new RangeError('Non-finite proof input');
    if (!x)
        return [0n, 1n];
    const buf = new DataView(new ArrayBuffer(8));
    buf.setFloat64(0, x);
    const bits = buf.getBigUint64(0);
    const exponent = Number((bits >> 52n) & 2047n);
    const mantissa = (bits & ((1n << 52n) - 1n)) + (exponent ? 1n << 52n : 0n);
    const shift = (exponent || 1) - 1075;
    const sign = bits >> 63n ? -1n : 1n;
    return shift >= 0
        ? rational(sign * (mantissa << BigInt(shift)))
        : rational(sign * mantissa, 1n << BigInt(-shift));
}
export const plus = (a: Rational, b: Rational): Rational => rational(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const times = (a: Rational, b: Rational): Rational => rational(a[0] * b[0], a[1] * b[1]);
export const negate = (a: Rational): Rational => [-a[0], a[1]];
export const divide = (a: Rational, b: Rational): Rational => times(a, rational(b[1], b[0]));
export const compare = (a: Rational, b: Rational): number => {
    const n = a[0] * b[1] - b[0] * a[1];
    return n < 0n ? -1 : n > 0n ? 1 : 0;
};
export const key = (powers: readonly number[]): string => powers.join(',');
export const constant = (x: Rational, dimensions: number): Polynomial => new Map(x[0] ? [[key(Array<number>(dimensions).fill(0)), x]] : []);
export function variable(index: number, dimensions: number): Polynomial {
    const powers = Array<number>(dimensions).fill(0);
    powers[index] = 1;
    return new Map([[key(powers), [1n, 1n]]]);
}
export function add(a: Polynomial, b: Polynomial): Polynomial {
    const out = new Map(a);
    for (const [k, v] of b) {
        const value = plus(out.get(k) ?? [0n, 1n], v);
        if (value[0])
            out.set(k, value);
        else
            out.delete(k);
    }
    return out;
}
export const scale = (a: Polynomial, b: Rational): Polynomial => new Map([...a].flatMap(([k, v]) => (b[0] ? [[k, times(v, b)] as const] : [])));
export function multiply(a: Polynomial, b: Polynomial): Polynomial {
    let out: Polynomial = new Map();
    for (const [ka, va] of a) {
        const pa = ka.split(',').map(Number);
        for (const [kb, vb] of b) {
            const pb = kb.split(',').map(Number);
            out = add(out, new Map([[key(pa.map((p, i) => p + pb[i]!)), times(va, vb)]]));
        }
    }
    return out;
}
export function evaluate(p: Polynomial, values: readonly Rational[]): Rational {
    let out: Rational = [0n, 1n];
    for (const [k, v] of p) {
        let term = v;
        k.split(',').forEach((power, i) => {
            for (let j = 0; j < Number(power); j++)
                term = times(term, values[i]!);
        });
        out = plus(out, term);
    }
    return out;
}
