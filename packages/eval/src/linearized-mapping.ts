import type { DeformerWorld } from './deformer-cascade';
export function worldToLocalLinearized(parent: DeformerWorld | undefined, world: Float32Array, seedLocal: Float32Array, _seedWorld: Float32Array, indices: ReadonlySet<number>): Float32Array {
    const local = seedLocal.slice();
    for (const vertex of indices) {
        if (!Number.isInteger(vertex) || vertex < 0)
            throw new RangeError('Invalid vertex index');
        const i = vertex * 2;
        if (i + 1 >= world.length || i + 1 >= local.length)
            continue;
        if (!parent) {
            local[i] = world[i]!;
            local[i + 1] = -world[i + 1]!;
        }
        else {
            if (!parent.inverse)
                throw new RangeError('Parent mapping has no inverse');
            const result = parent.inverse(world[i]!, -world[i + 1]!, [local[i]!, local[i + 1]!], true);
            local[i] = result.local[0];
            local[i + 1] = result.local[1];
        }
    }
    return local;
}
