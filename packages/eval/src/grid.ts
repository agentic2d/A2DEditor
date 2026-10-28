import { bindBracketUnchecked } from './bracket';
import type { Grid } from '../../model/src/grid';
export interface WeightedCell {
    linearIndex: number;
    weight: number;
}
const f = Math.fround;
export function gridCorners(grid: Grid, parameters: Readonly<Record<string, number>>): WeightedCell[] | null {
    let corners: WeightedCell[] = [{ linearIndex: 0, weight: 1 }];
    let stride = 1;
    for (const axis of grid.axes) {
        const value = parameters[axis.parameterId];
        if (value === undefined)
            throw new RangeError(`Missing parameter: ${axis.parameterId}`);
        const bracket = bindBracketUnchecked(axis.keys, value);
        if (!bracket)
            return null;
        if (bracket.fraction > 0) {
            const next: WeightedCell[] = [];
            for (const c of corners) {
                next.push({
                    linearIndex: c.linearIndex + bracket.index * stride,
                    weight: c.weight * (1 - bracket.fraction),
                });
                next.push({
                    linearIndex: c.linearIndex + (bracket.index + 1) * stride,
                    weight: c.weight * bracket.fraction,
                });
            }
            corners = next;
        }
        else
            corners = corners.map((c) => ({
                linearIndex: c.linearIndex + bracket.index * stride,
                weight: c.weight,
            }));
        stride *= axis.keys.length;
    }
    return corners;
}
export function samplePositions(grid: Grid, forms: readonly Float32Array[], parameters: Readonly<Record<string, number>>): Float32Array | null {
    if (forms.length !== grid.cellCount || !forms.length)
        throw new RangeError('Incomplete dense forms');
    const size = forms[0]!.length;
    if (size % 2 ||
        forms.some((form) => form.length !== size || form.some((v) => !Number.isFinite(v))))
        throw new RangeError('Invalid position form');
    const corners = gridCorners(grid, parameters);
    if (!corners)
        return null;
    const result = new Float32Array(size);
    for (const c of corners) {
        const form = forms[c.linearIndex];
        if (!form)
            throw new RangeError('Missing selected cell');
        for (let i = 0; i < size; i++)
            result[i] = f(result[i]! + f(form[i]! * c.weight));
    }
    if (result.some((v) => !Number.isFinite(v)))
        throw new RangeError('Position sampling overflow');
    return result;
}
