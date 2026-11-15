import { connectedBrushDistances } from './brush-connected';
import { sweptBrushWeight } from './brush-sweep';
import { brushFalloff } from './brush-falloff';
import { brushPointSeed } from './brush-seed';
export function warpBrushHoverWeights(points: readonly number[], rows: number, columns: number, id: string, at: readonly number[], tip: {
    radius: number;
    hardness?: number;
    shape?: string;
    falloff?: string;
    angleDegrees?: number;
    aspect?: number;
}, strength: number, connected: boolean, vertices?: readonly number[]) {
    if (!Number.isFinite(tip.radius) ||
        tip.radius <= 0 ||
        !Number.isFinite(strength) ||
        strength < 0 ||
        strength > 1 ||
        at.length !== 2 ||
        !at.every(Number.isFinite) ||
        !points.every(Number.isFinite) ||
        !['CIRCLE', 'LINE', 'RECTANGLE'].includes(tip.shape ?? 'CIRCLE'))
        throw new RangeError('Invalid Warp hover brush');
    const count = points.length / 2;
    if (count !== (rows + 1) * (columns + 1))
        throw new RangeError('Invalid Warp surface');
    const adjacency = Array.from({ length: count }, (_, i) => {
        const x = i % (columns + 1), y = Math.floor(i / (columns + 1));
        return [
            x > 0 ? i - 1 : -1,
            x < columns ? i + 1 : -1,
            y > 0 ? i - columns - 1 : -1,
            y < rows ? i + columns + 1 : -1,
        ].filter((v) => v >= 0);
    });
    const shape = tip.shape ?? 'CIRCLE', profile = tip.falloff ?? 'SMOOTH';
    const direct = (x: number, y: number, i: number, falloff = profile) => sweptBrushWeight(x, y, at, at, tip.radius, tip.hardness ?? 0, shape, tip.angleDegrees ?? 0, tip.aspect ?? 1, falloff, brushPointSeed(id, i));
    const reach = connected
        ? connectedBrushDistances(Float32Array.from(points), new Uint16Array(), at, tip.radius, (x, y) => direct(x, y, 0, 'SMOOTH') > 0, shape === 'CIRCLE', at, adjacency, false)
        : null;
    return Array.from({ length: count }, (_, i) => {
        if (vertices && !vertices.includes(i))
            return 0;
        const d = reach?.[i];
        if (d !== undefined && (!Number.isFinite(d) || d > tip.radius))
            return 0;
        return (strength *
            (d !== undefined && shape === 'CIRCLE'
                ? brushFalloff(profile, 1 -
                    Math.max(0, d / tip.radius - (tip.hardness ?? 0)) /
                        Math.max(1e-8, 1 - (tip.hardness ?? 0)), brushPointSeed(id, i))
                : direct(points[2 * i]!, points[2 * i + 1]!, i)));
    });
}
