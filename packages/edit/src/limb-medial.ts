import { medialRuntime } from '../generated/skeleton-medial.js';
export type Point = readonly [
    number,
    number
];
export interface MedialBranch {
    points: Point[];
    reach: number[];
    width: number[];
    fork: number;
}
export function medialTree(parts: readonly {
    positions: Float32Array;
    indices: Uint16Array;
}[], hint: Point): MedialBranch[] {
    return JSON.parse(medialRuntime(JSON.stringify({
        parts: parts.map((p) => ({
            positions: Array.from(p.positions),
            indices: Array.from(p.indices),
        })),
        root: hint,
    }))) as MedialBranch[];
}
export function medialPoint(line: MedialBranch, fraction: number): Point {
    const target = line.reach[0]! + (line.reach.at(-1)! - line.reach[0]!) * fraction;
    let i = 1;
    while (i < line.reach.length && line.reach[i]! < target)
        i++;
    const a = Math.max(0, i - 1), b = Math.min(i, line.reach.length - 1), t = line.reach[b] === line.reach[a]
        ? 0
        : (target - line.reach[a]!) / (line.reach[b]! - line.reach[a]!);
    return [
        line.points[a]![0] + (line.points[b]![0] - line.points[a]![0]) * t,
        line.points[a]![1] + (line.points[b]![1] - line.points[a]![1]) * t,
    ];
}
