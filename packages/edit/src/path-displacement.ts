import type { DeformPath } from '../../model/src/deform-path';
type Point = {
    x: number;
    y: number;
};
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function positions(path: DeformPath, vertices: readonly number[]): Point[] {
    return path.points.map((p) => ({
        x: vertices[p.a * 2]! * p.wa + vertices[p.b * 2]! * p.wb + vertices[p.c * 2]! * p.wc,
        y: vertices[p.a * 2 + 1]! * p.wa + vertices[p.b * 2 + 1]! * p.wb + vertices[p.c * 2 + 1]! * p.wc,
    }));
}
function curve(points: Point[], path: DeformPath): Point[] {
    const n = points.length;
    const p = (i: number) => points[path.closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]!;
    const result: Point[] = [];
    for (let i = 0; i < (path.closed ? n : n - 1); i++) {
        for (let j = 0; j < 8; j++) {
            const t = j / 8;
            const axis = (key: 'x' | 'y') => {
                const [a, b, c, d] = [p(i - 1)![key], p(i)![key], p(i + 1)![key], p(i + 2)![key]] as const;
                return path.points[i]!.corner || path.points[(i + 1) % n]!.corner
                    ? b + (c - b) * t
                    : 0.5 *
                        (2 * b +
                            (-a + c) * t +
                            (2 * a - 5 * b + 4 * c - d) * t * t +
                            (-a + 3 * b - 3 * c + d) * t * t * t);
            };
            result.push({ x: axis('x'), y: axis('y') });
        }
    }
    result.push(path.closed ? points[0]! : points[n - 1]!);
    return result;
}
export function pathDisplacement(vertices: readonly number[], paths: readonly DeformPath[], active: DeformPath, moved: Point[], signal?: AbortSignal) {
    signal?.throwIfAborted();
    const peers = paths.filter((p) => p.drawableId === active.drawableId && p.editLevel === active.editLevel);
    const sampleCount = peers.reduce((sum, p) => sum + (p.closed ? p.points.length : p.points.length - 1) * 8 + 1, 0);
    if (vertices.length * sampleCount > 6000000 ||
        peers.reduce((sum, p) => sum + p.points.length, 0) * vertices.length > 6000000)
        throw new RangeError('Path displacement budget exceeded');
    const source: Point[] = [], target: Point[] = [], radii: number[] = [];
    const constraints = peers.flatMap((path) => {
        const original = positions(path, vertices);
        const dest = path.id === active.id ? moved : original;
        const samples = curve(original, path);
        source.push(...samples);
        target.push(...curve(dest, path));
        radii.push(...samples.map(() => Math.max(1e-9, path.width) * (0.02 + path.hardness / 100)));
        return path.points.map((p, i) => ({ p, target: dest[i]! }));
    });
    if (vertices.length * source.length > 6000000)
        throw new RangeError('Path displacement budget exceeded');
    const result = [...vertices];
    for (let v = 0; v < vertices.length; v += 2) {
        signal?.throwIfAborted();
        const x = vertices[v]!, y = vertices[v + 1]!;
        const exact = source.findIndex((p) => distance(p, { x, y }) < 1e-9);
        if (exact >= 0) {
            result[v] = target[exact]!.x;
            result[v + 1] = target[exact]!.y;
            continue;
        }
        const weights = source.map((p, i) => 1 / ((x - p.x) ** 2 + (y - p.y) ** 2 + radii[i]! ** 2 * 0.05 + 1e-20));
        const sum = weights.reduce((a, b) => a + b, 0);
        let px = 0, py = 0, qx = 0, qy = 0;
        weights.forEach((w, i) => {
            const f = w / sum;
            px += source[i]!.x * f;
            py += source[i]!.y * f;
            qx += target[i]!.x * f;
            qy += target[i]!.y * f;
        });
        let dot = 0, cross = 0;
        weights.forEach((w, i) => {
            const ax = source[i]!.x - px, ay = source[i]!.y - py, bx = target[i]!.x - qx, by = target[i]!.y - qy;
            dot += w * (ax * bx + ay * by);
            cross += w * (ax * by - ay * bx);
        });
        const norm = Math.hypot(dot, cross), co = norm < 1e-20 ? 1 : dot / norm, si = norm < 1e-20 ? 0 : cross / norm;
        result[v] = qx + co * (x - px) - si * (y - py);
        result[v + 1] = qy + si * (x - px) + co * (y - py);
    }
    let min = Infinity, max = -Infinity;
    vertices.forEach((v) => {
        min = Math.min(min, v);
        max = Math.max(max, v);
    });
    const tolerance = Math.max(1e-7, (max - min) * 1e-5);
    for (let iteration = 0; iteration < 100; iteration++) {
        signal?.throwIfAborted();
        let error = 0;
        for (const { p, target: t } of constraints) {
            const actual = positions({ ...active, points: [p] }, result)[0]!;
            const dx = t.x - actual.x, dy = t.y - actual.y;
            error = Math.max(error, Math.hypot(dx, dy));
            const sum = p.wa ** 2 + p.wb ** 2 + p.wc ** 2;
            for (const [i, w] of [
                [p.a, p.wa],
                [p.b, p.wb],
                [p.c, p.wc],
            ] as const) {
                result[i * 2] = result[i * 2]! + (dx * w) / sum;
                result[i * 2 + 1] = result[i * 2 + 1]! + (dy * w) / sum;
            }
        }
        if (error < tolerance)
            break;
    }
    if (!result.every(Number.isFinite))
        throw new RangeError('Deformation overflow');
    const displacement = result
        .filter((_, i) => i % 2 === 0)
        .map((x, i) => Math.hypot(x - vertices[i * 2]!, result[i * 2 + 1]! - vertices[i * 2 + 1]!));
    return {
        positions: result,
        vertex_count: displacement.length,
        max_displacement: displacement.reduce((a, b) => Math.max(a, b), 0),
        mean_displacement: displacement.reduce((a, b) => a + b, 0) / displacement.length,
    };
}
