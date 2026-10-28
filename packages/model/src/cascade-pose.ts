import type { NativeCascade, CascadeForm } from './native-cascade';
import { resolveCascadeNode } from './cascade-overrides';
import { blendCascadeForm } from './cascade-blend';
import { createGrid } from './grid';
import { gridCorners } from '../../eval/src/grid';
export function resolveCascadePose(node: NativeCascade['deformers'][number], values: Readonly<Record<string, number>>, defaults: Readonly<Record<string, number>>) {
    const resolved = resolveCascadeNode(node), grid = createGrid(node.grid.axes), corners = gridCorners(grid, values);
    if (!corners)
        throw new RangeError('Native pose out of grid');
    const formAt = (index: number) => {
        let n = index;
        const coord = grid.axes.map((a) => {
            const c = n % a.keys.length;
            n = Math.floor(n / a.keys.length);
            return c;
        });
        return resolved.grid.cells.find((c) => c.coordinate.every((v, i) => v === coord[i]))!.form;
    };
    const vector = (key: 'origin' | 'controlPoints' | 'multiplyColor' | 'screenColor', length: number, identity: number) => Array.from({ length }, (_, i) => corners.reduce((sum, c) => sum + (formAt(c.linearIndex)[key]?.[i] ?? identity) * c.weight, 0));
    const floor = formAt(corners[0]!.linearIndex);
    const base: CascadeForm = {
        opacity: corners.reduce((sum, c) => sum + (formAt(c.linearIndex).opacity ?? 1) * c.weight, 0),
        multiplyColor: vector('multiplyColor', 4, 1),
        screenColor: vector('screenColor', 4, 0),
        ...(node.type === 'warp'
            ? { controlPoints: vector('controlPoints', 2 * (node.rows! + 1) * (node.columns! + 1), 0) }
            : {
                origin: vector('origin', 2, 0),
                angleDegrees: corners.reduce((sum, c) => sum + (formAt(c.linearIndex).angleDegrees ?? 0) * c.weight, 0),
                scale: corners.reduce((sum, c) => sum + (formAt(c.linearIndex).scale ?? 1) * c.weight, 0),
                reflectX: floor.reflectX ?? false,
                reflectY: floor.reflectY ?? false,
            }),
    };
    return {
        ...node,
        geometryOverrides: undefined,
        channelOverrides: undefined,
        blendShapes: undefined,
        grid: {
            axes: [],
            cells: [{ coordinate: [], form: blendCascadeForm(node, base, values, defaults) }],
        },
    };
}
