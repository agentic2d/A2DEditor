import { createAxis } from './axis';
export interface GridAxis {
    readonly parameterId: string;
    readonly keys: Float32Array;
}
export interface Grid {
    readonly axes: readonly GridAxis[];
    readonly cellCount: number;
}
export const MAX_GRID_CELLS = 1000000;
export function createGrid(raw: readonly {
    parameterId: string;
    keys: readonly number[];
}[]): Grid {
    const ids = new Set<string>();
    let cellCount = 1;
    const axes = raw.map((axis) => {
        if (!axis.parameterId || ids.has(axis.parameterId))
            throw new RangeError('Empty or duplicate parameter ID');
        ids.add(axis.parameterId);
        const keys = createAxis(axis.keys);
        if (!keys.length)
            throw new RangeError('Grid axis must have keys');
        cellCount *= keys.length;
        if (!Number.isSafeInteger(cellCount) || cellCount > MAX_GRID_CELLS)
            throw new RangeError('Grid cell budget exceeded');
        return { parameterId: axis.parameterId, keys };
    });
    return { axes, cellCount };
}
