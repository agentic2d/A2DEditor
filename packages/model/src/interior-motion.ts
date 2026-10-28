import { interiorMeshStamp, type InteriorStampMesh } from './interior-mesh-stamp';
export function interiorTransmissionWeights(positions: readonly number[], from: readonly [
    number,
    number
], to: readonly [
    number,
    number
], strength: number): readonly [
    readonly number[],
    readonly number[]
] {
    if (positions.length < 2 ||
        positions.length % 2 !== 0 ||
        !positions.every(Number.isFinite) ||
        ![...from, ...to].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) ||
        Math.hypot(to[0] - from[0], to[1] - from[1]) < 0.05 ||
        !Number.isFinite(strength) ||
        strength < 0 ||
        strength > 1)
        throw new RangeError('Invalid interior transmission geometry or settings');
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < positions.length; i += 2) {
        x0 = Math.min(x0, positions[i]!);
        x1 = Math.max(x1, positions[i]!);
        y0 = Math.min(y0, positions[i + 1]!);
        y1 = Math.max(y1, positions[i + 1]!);
    }
    const ax = x0 + from[0] * (x1 - x0), ay = y0 + from[1] * (y1 - y0);
    const dx = (to[0] - from[0]) * (x1 - x0), dy = (to[1] - from[1]) * (y1 - y0);
    const length = dx * dx + dy * dy;
    if (!(length > 0) || !Number.isFinite(length))
        throw new RangeError('Degenerate transmission direction');
    const late: number[] = [];
    for (let i = 0; i < positions.length; i += 2) {
        const t = Math.max(0, Math.min(1, ((positions[i]! - ax) * dx + (positions[i + 1]! - ay) * dy) / length));
        late.push(t * t * (3 - 2 * t) * strength);
    }
    return [late.map((v) => 1 - v), late];
}
export interface InteriorTransmissionDirection {
    readonly from: readonly [
        number,
        number
    ];
    readonly to: readonly [
        number,
        number
    ];
}
export interface InteriorTransmissionArtifact {
    readonly positions: readonly number[];
    readonly indices: readonly number[];
    readonly meshStamp: string;
    readonly weights: readonly [
        readonly number[],
        readonly number[]
    ];
}
export async function prepareInteriorTransmission(mesh: InteriorStampMesh, direction: InteriorTransmissionDirection, strength: number): Promise<InteriorTransmissionArtifact> {
    const positions = Object.freeze(Array.from(mesh.positions));
    const indices = Object.freeze(Array.from(mesh.indices));
    const weights = interiorTransmissionWeights(positions, direction.from, direction.to, strength);
    const frozenWeights = Object.freeze([
        Object.freeze(weights[0]),
        Object.freeze(weights[1]),
    ] as const);
    const meshStamp = await interiorMeshStamp({ positions, indices });
    return Object.freeze({ positions, indices, meshStamp, weights: frozenWeights });
}
export async function verifyInteriorTransmission(mesh: InteriorStampMesh, artifact: InteriorTransmissionArtifact): Promise<boolean> {
    return (await interiorMeshStamp(mesh)) === artifact.meshStamp;
}
