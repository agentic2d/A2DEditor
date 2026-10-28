import type { RotationInput } from '../../model/src/document';
export type { RotationInput } from '../../model/src/document';
export interface RotationXform {
    c12: number;
    c13: number;
    c14: number;
    c15: number;
    ox: number;
    oy: number;
}
const f = Math.fround;
export function rotationXform(input: RotationInput): RotationXform {
    const { angleDegrees, scale, flipX, flipY, ox, oy } = input;
    if (![angleDegrees, scale, ox, oy].every((v) => Number.isFinite(f(v))))
        throw new RangeError('Invalid rotation');
    const radians = f(f(f(angleDegrees) * f(3.1415927)) / f(180));
    const sn = f(Math.sin(radians)), cs = f(Math.cos(radians)), s = f(scale), fx = flipX ? -1 : 1, fy = flipY ? -1 : 1;
    return {
        c12: f(f(cs * s) * fx),
        c13: f(f(fy * cs) * s),
        c14: f(f(fx * s) * sn),
        c15: f(f(-sn * s) * fy),
        ox: f(ox),
        oy: f(oy),
    };
}
export function applyRotation(m: RotationXform, x: number, y: number): readonly [
    number,
    number
] {
    x = f(x);
    y = f(y);
    return [f(f(f(m.c15 * y) + f(m.c12 * x)) + m.ox), f(f(f(y * m.c13) + f(x * m.c14)) + m.oy)];
}
