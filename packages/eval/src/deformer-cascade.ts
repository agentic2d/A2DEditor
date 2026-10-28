import { inverseWarpLocal, inverseWarpLocalUncapped } from './compiled-warp-inverse';
import { warpInGrid, warpExtrap } from './compiled-warp';
import { rotationXform, applyRotation } from './rotation';
import type { RotationInput } from '../../model/src/document';
export type CascadeNode = {
    id: string;
    parentId: string | null;
    type: 'warp';
    cols: number;
    rows: number;
    bilinear: boolean;
    controlPoints: Float32Array;
} | {
    id: string;
    parentId: string | null;
    type: 'rotation';
    transform: RotationInput;
};
export interface DeformerWorld {
    readonly type: 'warp' | 'rotation';
    readonly accY: number;
    inverse?(x: number, y: number, seed: readonly [
        number,
        number
    ], uncapped?: boolean): {
        local: readonly [
            number,
            number
        ];
        residual: number;
        converged: boolean;
    };
    apply(x: number, y: number): readonly [
        number,
        number
    ];
}
const f = Math.fround;
const PI = f(3.1415927);
export function buildWarpWorld(node: Extract<CascadeNode, {
    type: 'warp';
}>, parent?: DeformerWorld): DeformerWorld {
    const cp = new Float32Array(node.controlPoints);
    if (!Number.isInteger(node.cols) ||
        !Number.isInteger(node.rows) ||
        node.cols < 1 ||
        node.rows < 1 ||
        cp.length !== 2 * (node.cols + 1) * (node.rows + 1) ||
        cp.some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid cascade lattice');
    if (parent)
        for (let i = 0; i < cp.length; i += 2) {
            const p = parent.apply(cp[i]!, cp[i + 1]!);
            cp[i] = p[0];
            cp[i + 1] = p[1];
        }
    return {
        type: 'warp',
        accY: parent?.accY ?? 1,
        inverse(x, y, seed, uncapped = false) {
            const result = (uncapped ? inverseWarpLocalUncapped : inverseWarpLocal)(cp, node.cols, node.rows, node.bilinear, [x, y], seed);
            return { ...result, local: [result.local[0]!, result.local[1]!] };
        },
        apply(x, y) {
            const out = new Float32Array(2);
            if (!warpInGrid(cp, node.cols, node.rows, node.bilinear, f(x), f(y), out, 0))
                warpExtrap(cp, node.cols, node.rows, f(x), f(y), out, 0);
            return [out[0]!, out[1]!];
        },
    };
}
export function buildRotationWorld(node: Extract<CascadeNode, {
    type: 'rotation';
}>, parent?: DeformerWorld): DeformerWorld {
    const t = node.transform;
    let ox = f(t.ox), oy = f(t.oy), angle = f(t.angleDegrees);
    const scale = f((parent?.accY ?? 1) * f(t.scale));
    if (parent) {
        const disp = f(parent.type === 'rotation' ? -10 : -0.1);
        const origin = parent.apply(ox, oy);
        let dx = 0, dy = 0, probe = f(1);
        for (let iteration = 0; iteration < 10; iteration++) {
            let p = parent.apply(ox, f(oy + f(disp * probe)));
            dx = f(p[0] - origin[0]);
            dy = f(p[1] - origin[1]);
            if (dx !== 0 || dy !== 0)
                break;
            p = parent.apply(ox, f(oy - f(disp * probe)));
            dx = f(origin[0] - p[0]);
            dy = f(origin[1] - p[1]);
            if (dx !== 0 || dy !== 0)
                break;
            probe = f(probe * f(0.1));
        }
        let inherited = f(f(Math.atan2(disp, 0)) - f(Math.atan2(dy, dx)));
        while (inherited > PI)
            inherited = f(inherited - f(2 * PI));
        while (inherited < -PI)
            inherited = f(inherited + f(2 * PI));
        angle = f(angle - f(f(inherited * 180) / PI));
        ox = origin[0];
        oy = origin[1];
    }
    const transform = rotationXform({ ...t, angleDegrees: angle, scale, ox, oy });
    return {
        type: 'rotation',
        accY: scale,
        apply: (x, y) => applyRotation(transform, x, y),
        inverse(x, y, seed) {
            const determinant = transform.c12 * transform.c13 - transform.c15 * transform.c14;
            if (Math.abs(determinant) < 1e-12)
                return {
                    local: seed,
                    residual: Math.hypot(x - transform.ox, y - transform.oy),
                    converged: false,
                };
            const dx = x - transform.ox, dy = y - transform.oy;
            const local = [
                f((dx * transform.c13 - transform.c15 * dy) / determinant),
                f((transform.c12 * dy - transform.c14 * dx) / determinant),
            ] as const;
            const point = applyRotation(transform, ...local);
            return { local, residual: Math.hypot(point[0] - x, point[1] - y), converged: true };
        },
    };
}
export function buildDeformerCascade(nodes: readonly CascadeNode[]): ReadonlyMap<string, DeformerWorld> {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    if (byId.size !== nodes.length)
        throw new RangeError('Duplicate cascade ID');
    const result = new Map<string, DeformerWorld>(), visiting = new Set<string>();
    const visit = (id: string): DeformerWorld => {
        const cached = result.get(id);
        if (cached)
            return cached;
        const node = byId.get(id);
        if (!node)
            throw new RangeError('Missing cascade parent');
        if (visiting.has(id))
            throw new RangeError('Cyclic cascade');
        visiting.add(id);
        const parent = node.parentId === null ? undefined : visit(node.parentId);
        const world = node.type === 'warp' ? buildWarpWorld(node, parent) : buildRotationWorld(node, parent);
        visiting.delete(id);
        result.set(id, world);
        return world;
    };
    for (const node of nodes)
        visit(node.id);
    return result;
}
