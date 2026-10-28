import type { GridAxis } from '../../model/src/grid';
import type { KeyformCell, KeyformGrid } from '../../model/src/grid-compaction';
import { gridCorners } from './grid';
import type { ChannelValue, ColorRgb } from '../../model/src/channel-value';
export type { ChannelValue, ColorRgb } from '../../model/src/channel-value';
export type ChannelGrids = ReadonlyMap<string, KeyformGrid<ChannelValue>>;
export type ParameterValue = (parameterId: string) => number;
const cellCache = new WeakMap<object, ReadonlyMap<number, KeyformCell<unknown>>>();
export function cellsByLinearIndex<T>(grid: KeyformGrid<T>): ReadonlyMap<number, KeyformCell<T>> {
    const cached = cellCache.get(grid);
    if (cached)
        return cached as ReadonlyMap<number, KeyformCell<T>>;
    const cells = new Map<number, KeyformCell<T>>();
    for (const cell of grid.cells) {
        let index = 0;
        let stride = 1;
        grid.axes.forEach((axis, a) => {
            index = (index + Math.imul(cell.coordinate[a] ?? 0, stride)) | 0;
            stride = Math.imul(stride, axis.keys.length);
        });
        if (cells.has(index))
            throw new RangeError(`keyform grid has two cells at linear index ${index}`);
        cells.set(index, cell);
    }
    cellCache.set(grid, cells);
    return cells;
}
export function floorCellIndex(axes: readonly GridAxis[], parameterValue: ParameterValue): number | null {
    return cornersAt({ axes, cells: [] }, parameterValue)?.[0]?.linearIndex ?? null;
}
export function allAxes(grids: ChannelGrids): GridAxis[] {
    return [...grids.values()].flatMap((grid) => [...grid.axes]);
}
function cornersAt(grid: KeyformGrid<ChannelValue>, parameterValue: ParameterValue) {
    const parameters: Record<string, number> = Object.create(null) as Record<string, number>;
    for (const axis of grid.axes)
        parameters[axis.parameterId] = parameterValue(axis.parameterId);
    return gridCorners({ axes: grid.axes, cellCount: 0 }, parameters);
}
export function scalarAt(grids: ChannelGrids, channel: string, staticValue: number, parameterValue: ParameterValue, override: ChannelValue | null = null): number {
    return scalarOrNull(grids, channel, parameterValue, override) ?? staticValue;
}
export function scalarOrNull(grids: ChannelGrids, channel: string, parameterValue: ParameterValue, override: ChannelValue | null = null): number | null {
    if (override?.kind === 'Scalar')
        return override.value;
    const grid = grids.get(channel);
    if (!grid)
        return null;
    const corners = cornersAt(grid, parameterValue);
    if (!corners)
        return null;
    const cells = cellsByLinearIndex(grid);
    let result = 0;
    let contributed = false;
    for (const corner of corners) {
        const form = cells.get(corner.linearIndex)?.form;
        if (form?.kind !== 'Scalar')
            continue;
        contributed = true;
        result += form.value * corner.weight;
    }
    return contributed ? result : null;
}
export function colorAt(grids: ChannelGrids, channel: string, staticValue: ColorRgb, parameterValue: ParameterValue, override: ChannelValue | null = null): ColorRgb {
    if (override?.kind === 'Color')
        return override.color;
    const grid = grids.get(channel);
    if (!grid)
        return staticValue;
    const corners = cornersAt(grid, parameterValue);
    if (!corners)
        return staticValue;
    const cells = cellsByLinearIndex(grid);
    let red = 0;
    let green = 0;
    let blue = 0;
    let contributed = false;
    for (const corner of corners) {
        const form = cells.get(corner.linearIndex)?.form;
        if (form?.kind !== 'Color')
            continue;
        contributed = true;
        const color = form.color;
        red += color.red * corner.weight;
        green += color.green * corner.weight;
        blue += color.blue * corner.weight;
    }
    return contributed ? { red, green, blue } : staticValue;
}
export function flagAt(grids: ChannelGrids, channel: string, staticValue: boolean, parameterValue: ParameterValue, override: ChannelValue | null = null): boolean {
    if (override?.kind === 'Flag')
        return override.flag;
    const grid = grids.get(channel);
    if (!grid)
        return staticValue;
    const index = floorCellIndex(grid.axes, parameterValue);
    if (index === null)
        return staticValue;
    const form = cellsByLinearIndex(grid).get(index)?.form;
    return form?.kind === 'Flag' ? form.flag : staticValue;
}
