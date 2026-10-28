import type { DeformPath } from '../../model/src/deform-path';
export function evaluateDeformPath(path: DeformPath, vertices: Float32Array) {
    const points = path.points.map((h) => [
        vertices[h.a * 2]! * h.wa + vertices[h.b * 2]! * h.wb + vertices[h.c * 2]! * h.wc,
        vertices[h.a * 2 + 1]! * h.wa + vertices[h.b * 2 + 1]! * h.wb + vertices[h.c * 2 + 1]! * h.wc,
    ]);
    const at = (i: number) => points[path.closed
        ? (i + points.length) % points.length
        : Math.max(0, Math.min(points.length - 1, i))]!;
    const curve: number[][] = [];
    for (let i = 0; i < (path.closed ? points.length : points.length - 1); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        for (let j = 0; j < 8; j++) {
            const t = j / 8;
            curve.push([0, 1].map((k) => path.points[i]!.corner || path.points[(i + 1) % points.length]!.corner
                ? b[k]! + (c[k]! - b[k]!) * t
                : 0.5 *
                    (2 * b[k]! +
                        (-a[k]! + c[k]!) * t +
                        (2 * a[k]! - 5 * b[k]! + 4 * c[k]! - d[k]!) * t * t +
                        (-a[k]! + 3 * b[k]! - 3 * c[k]! + d[k]!) * t * t * t)));
        }
    }
    curve.push(path.closed ? points[0]! : points[points.length - 1]!);
    return { points, curve };
}
