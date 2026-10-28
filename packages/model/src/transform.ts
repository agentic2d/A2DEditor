export type Affine = readonly [
    number,
    number,
    number,
    number,
    number,
    number
];
export const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];
export interface TransformNode {
    id: string;
    parentId: string | null;
    local: Affine;
}
export function compose(parent: Affine, local: Affine): Affine {
    const [a, b, c, d, tx, ty] = parent, [e, f, g, h, x, y] = local;
    return [
        a * e + c * f,
        b * e + d * f,
        a * g + c * h,
        b * g + d * h,
        a * x + c * y + tx,
        b * x + d * y + ty,
    ];
}
export function rotation(radians: number, x = 0, y = 0): Affine {
    if (![radians, x, y].every(Number.isFinite))
        throw new RangeError('Nonfinite transform');
    const c = Math.cos(radians), s = Math.sin(radians);
    return [c, s, -s, c, x, y];
}
export function apply(matrix: Affine, x: number, y: number): readonly [
    number,
    number
] {
    return [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]];
}
export function inverse(matrix: Affine): Affine {
    const [a, b, c, d, x, y] = matrix, det = a * d - b * c;
    const scale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
    if (!matrix.every(Number.isFinite) || !scale || Math.abs(det) <= 1e-12 * scale * scale)
        throw new RangeError('Singular transform');
    return [d / det, -b / det, -c / det, a / det, (c * y - d * x) / det, (b * x - a * y) / det];
}
export function worldTransforms(nodes: readonly TransformNode[]): ReadonlyMap<string, Affine> {
    const byId = new Map<string, TransformNode>(), world = new Map<string, Affine>();
    for (const node of nodes) {
        if (!node.id ||
            byId.has(node.id) ||
            node.local.length !== 6 ||
            !node.local.every(Number.isFinite))
            throw new RangeError('Invalid transform node');
        byId.set(node.id, node);
    }
    for (const start of nodes) {
        const chain: TransformNode[] = [], visiting = new Set<string>();
        let current: TransformNode | undefined = start;
        while (current && !world.has(current.id)) {
            if (visiting.has(current.id))
                throw new RangeError('Cyclic hierarchy');
            visiting.add(current.id);
            chain.push(current);
            if (current.parentId === null)
                break;
            const parent = byId.get(current.parentId);
            if (!parent)
                throw new RangeError('Dangling parent');
            current = parent;
        }
        for (let i = chain.length - 1; i >= 0; i--) {
            const node = chain[i]!;
            const matrix = compose(node.parentId === null ? IDENTITY : world.get(node.parentId)!, node.local);
            if (!matrix.every(Number.isFinite))
                throw new RangeError('Transform overflow');
            world.set(node.id, matrix);
        }
    }
    return world;
}
