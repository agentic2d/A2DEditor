import type { Warp } from '../../model/src/deformation';
import { type Polynomial, type Rational, exactNumber as q, rational, plus, times, negate, divide, compare, constant, variable, add, scale, multiply, evaluate, } from './warp-exact-polynomial';
type Box = readonly [
    number,
    number,
    number,
    number
];
type Axis = Warp['axes'][number];
export type WarpCompositionResult = {
    ok: true;
    warp: Warp;
    parameterRegions: number;
    proof: 'exact-rational-piecewise-polynomial';
} | {
    ok: false;
    reason: string;
};
const one: Rational = [1n, 1n];
const zero: Rational = [0n, 1n];
const sub = (a: Polynomial, b: Polynomial) => add(a, scale(b, [-1n, 1n]));
function corners(axes: readonly Axis[]): number[][] {
    let out: number[][] = [[]];
    for (const axis of axes)
        out = axis.keys.flatMap((_, i) => out.map((v) => [...v, i]));
    return out;
}
function formAt(w: Warp, values: readonly Rational[], axes: readonly Axis[]): Rational[] {
    let terms: {
        index: number;
        weight: Rational;
    }[] = [{ index: 0, weight: one }];
    let stride = 1;
    for (const axis of w.axes) {
        const v = values[axes.findIndex((a) => a.parameterId === axis.parameterId)]!;
        let i = 0;
        while (i + 1 < axis.keys.length && compare(v, q(axis.keys[i + 1]!)) >= 0)
            i++;
        if (i === axis.keys.length - 1 || compare(v, q(axis.keys[0]!)) <= 0) {
            if (compare(v, q(axis.keys[0]!)) <= 0)
                i = 0;
            terms = terms.map((t) => ({ index: t.index + i * stride, weight: t.weight }));
        }
        else {
            const f = divide(plus(v, negate(q(axis.keys[i]!))), plus(q(axis.keys[i + 1]!), negate(q(axis.keys[i]!))));
            terms = terms.flatMap((t) => [
                { index: t.index + i * stride, weight: times(t.weight, plus(one, negate(f))) },
                { index: t.index + (i + 1) * stride, weight: times(t.weight, f) },
            ]);
        }
        stride *= axis.keys.length;
    }
    return w.forms[0]!.map((_, j) => terms.reduce((s, t) => plus(s, times(t.weight, q(w.forms[t.index]![j]!))), zero));
}
function interpolated(w: Warp, region: readonly number[], axes: readonly Axis[]): Polynomial[] {
    const n = axes.length + 2;
    const unitAxes = axes.map(() => ({ parameterId: '', keys: [0, 1] }));
    const out = w.forms[0]!.map(() => constant(zero, n));
    for (const bits of corners(unitAxes)) {
        const values = bits.map((bit, i) => q(axes[i]!.keys[Math.min(region[i]! + bit, axes[i]!.keys.length - 1)]!));
        const f = formAt(w, values, axes);
        let weight = constant(one, n);
        bits.forEach((bit, i) => {
            weight = multiply(weight, bit ? variable(i + 2, n) : sub(constant(one, n), variable(i + 2, n)));
        });
        f.forEach((v, i) => {
            out[i] = add(out[i]!, scale(weight, v));
        });
    }
    return out;
}
function patch(cp: readonly Polynomial[], cols: number, row: number, col: number, u: Polynomial, v: Polynomial, triangle: number | null): Polynomial[] {
    const at = (dx: number, dy: number, k: number) => cp[2 * ((row + dy) * (cols + 1) + col + dx) + k]!;
    return [0, 1].map((k) => {
        const a = at(0, 0, k), b = at(1, 0, k), d = at(0, 1, k), e = at(1, 1, k);
        if (triangle === 0)
            return add(a, add(multiply(sub(b, a), u), multiply(sub(d, a), v)));
        if (triangle === 1)
            return add(add(b, d), add(scale(e, [-1n, 1n]), add(multiply(sub(e, d), u), multiply(sub(e, b), v))));
        return add(a, add(multiply(sub(b, a), u), add(multiply(sub(d, a), v), multiply(add(sub(e, b), sub(a, d)), multiply(u, v)))));
    });
}
function equal(a: readonly Polynomial[], b: readonly Polynomial[]): boolean {
    return a.every((p, i) => sub(p, b[i]!).size === 0);
}
function representable(p: readonly Polynomial[], bilinear: boolean): boolean {
    return p.every((poly) => [...poly.keys()].every((k) => {
        const powers = k.split(',').map(Number);
        return powers.every((v) => v <= 1) && (bilinear || powers[0]! + powers[1]! <= 1);
    }));
}
function exactOutput(v: Rational): number {
    const result = Number(v[0]) / Number(v[1]);
    if (!Number.isFinite(result) || compare(q(result), v))
        throw new Error('Synthetic control point not exactly representable as a JS number');
    return result;
}
export function composeNativeWarpEdge(child: Warp, parent: Warp, inputBounds: Box): WarpCompositionResult {
    const fail = (reason: string): WarpCompositionResult => ({ ok: false, reason });
    try {
        if (child.parentId !== parent.id)
            return fail('Not a direct parent edge');
        for (const w of [child, parent]) {
            if (!Number.isInteger(w.cols) ||
                !Number.isInteger(w.rows) ||
                w.cols < 1 ||
                w.rows < 1 ||
                w.cols * w.rows > 256 ||
                w.bounds.some((x) => !Number.isFinite(x)) ||
                w.bounds[2] <= 0 ||
                w.bounds[3] <= 0)
                return fail('Invalid or oversized spatial grid');
            if (new Set(w.axes.map((a) => a.parameterId)).size !== w.axes.length ||
                w.axes.some((a) => !a.keys.length ||
                    a.keys.some((k, i) => !Number.isFinite(k) || (i > 0 && k <= a.keys[i - 1]!))))
                return fail('Invalid parameter axes');
            const count = w.axes.reduce((n, a) => n * a.keys.length, 1);
            if (w.forms.length !== count ||
                w.forms.some((f) => f.length !== (w.cols + 1) * (w.rows + 1) * 2 || f.some((v) => !Number.isFinite(v))))
                return fail('Invalid forms');
        }
        const [bx, by, bw, bh] = child.bounds;
        if (inputBounds.some((v) => !Number.isFinite(v)) ||
            inputBounds[2] < 0 ||
            inputBounds[3] < 0 ||
            inputBounds[0] < bx ||
            inputBounds[1] < by ||
            compare(plus(q(inputBounds[0]), q(inputBounds[2])), plus(q(bx), q(bw))) > 0 ||
            compare(plus(q(inputBounds[1]), q(inputBounds[3])), plus(q(by), q(bh))) > 0)
            return fail('Child input may extrapolate');
        const axes: Axis[] = [];
        for (const axis of [...child.axes, ...parent.axes]) {
            const existing = axes.findIndex((a) => a.parameterId === axis.parameterId);
            if (existing < 0)
                axes.push(axis);
            else
                axes[existing] = {
                    parameterId: axis.parameterId,
                    keys: [...new Set([...axes[existing]!.keys, ...axis.keys])].sort((a, b) => a - b),
                };
        }
        if (axes.length > 4 || axes.reduce((n, a) => n * a.keys.length, 1) > 4096)
            return fail('Composition parameter budget');
        const n = axes.length + 2;
        const regions = corners(axes.map((a) => ({ ...a, keys: a.keys.length > 1 ? a.keys.slice(0, -1) : a.keys })));
        const forms: (number[] | undefined)[] = Array(axes.reduce((s, a) => s * a.keys.length, 1));
        for (const region of regions) {
            const cc = interpolated(child, region, axes), pc = interpolated(parent, region, axes);
            const resultPoints: Polynomial[][] = [];
            for (let row = 0; row < child.rows; row++)
                for (let col = 0; col < child.cols; col++) {
                    for (const triangle of child.bilinear ? [null] : [0, 1]) {
                        const xy = patch(cc, child.cols, row, col, variable(0, n), variable(1, n), triangle);
                        const ids = triangle === null
                            ? [
                                [0, 0],
                                [1, 0],
                                [0, 1],
                                [1, 1],
                            ]
                            : triangle === 0
                                ? [
                                    [0, 0],
                                    [1, 0],
                                    [0, 1],
                                ]
                                : [
                                    [1, 0],
                                    [0, 1],
                                    [1, 1],
                                ];
                        const outputCorners: Rational[][] = [];
                        for (const bits of corners(axes.map(() => ({ parameterId: '', keys: [0, 1] }))))
                            for (const p of ids)
                                outputCorners.push(xy.map((poly) => evaluate(poly, [...p, ...bits].map(q))));
                        const [px, py, pw, ph] = parent.bounds;
                        for (const p of outputCorners)
                            if (compare(p[0]!, q(px)) < 0 ||
                                compare(p[1]!, q(py)) < 0 ||
                                compare(p[0]!, plus(q(px), q(pw))) > 0 ||
                                compare(p[1]!, plus(q(py), q(ph))) > 0)
                                return fail('Child output may extrapolate parent');
                        let composed: Polynomial[] | undefined;
                        const candidates: {
                            value: Polynomial[];
                            contains: boolean;
                        }[] = [];
                        for (let pr = 0; pr < parent.rows; pr++)
                            for (let pcol = 0; pcol < parent.cols; pcol++) {
                                const norm = (coord: Polynomial, start: number, size: number, count: number, cell: number) => sub(scale(sub(coord, constant(q(start), n)), divide(rational(BigInt(count)), q(size))), constant(rational(BigInt(cell)), n));
                                const u = norm(xy[0]!, px, pw, parent.cols, pcol), v = norm(xy[1]!, py, ph, parent.rows, pr);
                                for (const pt of parent.bilinear ? [null] : [0, 1]) {
                                    const contains = outputCorners.every((p) => {
                                        const a = plus(times(plus(p[0]!, negate(q(px))), divide(rational(BigInt(parent.cols)), q(pw))), rational(BigInt(-pcol)));
                                        const b = plus(times(plus(p[1]!, negate(q(py))), divide(rational(BigInt(parent.rows)), q(ph))), rational(BigInt(-pr)));
                                        return (compare(a, zero) >= 0 &&
                                            compare(a, one) <= 0 &&
                                            compare(b, zero) >= 0 &&
                                            compare(b, one) <= 0 &&
                                            (pt === null ||
                                                (pt === 0 ? compare(plus(a, b), one) <= 0 : compare(plus(a, b), one) >= 0)));
                                    });
                                    candidates.push({ value: patch(pc, parent.cols, pr, pcol, u, v, pt), contains });
                                }
                            }
                        composed = candidates.find((c) => c.contains)?.value;
                        if (!composed && candidates.every((c) => equal(c.value, candidates[0]!.value)))
                            composed = candidates[0]!.value;
                        if (!composed)
                            return fail('Unproved parent cell/triangle crossing');
                        if (!representable(composed, child.bilinear))
                            return fail('Composition exceeds spatial or parameter degree');
                        resultPoints.push(composed);
                    }
                }
            for (const bits of corners(axes.map(() => ({ parameterId: '', keys: [0, 1] })))) {
                const indices = bits.map((bit, i) => Math.min(region[i]! + bit, axes[i]!.keys.length - 1));
                let index = 0, stride = 1;
                indices.forEach((v, i) => {
                    index += v * stride;
                    stride *= axes[i]!.keys.length;
                });
                const form: (number | undefined)[] = Array((child.cols + 1) * (child.rows + 1) * 2);
                let patchIndex = 0;
                for (let row = 0; row < child.rows; row++)
                    for (let col = 0; col < child.cols; col++)
                        for (const triangle of child.bilinear ? [null] : [0, 1]) {
                            const poly = resultPoints[patchIndex++]!;
                            const ids = triangle === null
                                ? [
                                    [0, 0],
                                    [1, 0],
                                    [0, 1],
                                    [1, 1],
                                ]
                                : triangle === 0
                                    ? [
                                        [0, 0],
                                        [1, 0],
                                        [0, 1],
                                    ]
                                    : [
                                        [1, 0],
                                        [0, 1],
                                        [1, 1],
                                    ];
                            for (const p of ids)
                                for (let k = 0; k < 2; k++) {
                                    const target = 2 * ((row + p[1]!) * (child.cols + 1) + col + p[0]!) + k;
                                    const value = exactOutput(evaluate(poly[k]!, [...p, ...bits].map(q)));
                                    if (form[target] !== undefined && form[target] !== value)
                                        return fail('Inconsistent spatial seam');
                                    form[target] = value;
                                }
                        }
                if (form.some((v) => v === undefined))
                    return fail('Missing control point');
                const complete = form as number[];
                if (forms[index] && forms[index]!.some((v, i) => v !== complete[i]))
                    return fail('Inconsistent parameter seam');
                forms[index] = complete;
            }
        }
        return {
            ok: true,
            warp: { ...child, parentId: parent.parentId, axes, forms: forms as number[][] },
            parameterRegions: regions.length,
            proof: 'exact-rational-piecewise-polynomial',
        };
    }
    catch (error) {
        return fail(error instanceof Error ? error.message : 'Proof failed');
    }
}
