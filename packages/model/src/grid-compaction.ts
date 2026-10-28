import type { GridAxis } from './grid';
export interface KeyformCell<T> {
    readonly coordinate: readonly number[];
    readonly form: T;
}
export interface KeyformGrid<T> {
    readonly axes: readonly GridAxis[];
    readonly cells: readonly KeyformCell<T>[];
}
export interface FormInterpolator<T> {
    interpolate(lower: T, upper: T, fraction: number): T;
    isExactlyEqual(left: T, right: T): boolean;
}
export type CompactionResult<T> = {
    kind: 'constant';
    form: T;
} | {
    kind: 'reduced';
    grid: KeyformGrid<T>;
};
export const scalarInterpolator: FormInterpolator<number> = {
    interpolate: (lower, upper, fraction) => (1 - fraction) * lower + fraction * upper,
    isExactlyEqual: (left, right) => Object.is(left, right),
};
function stridesFor(axes: readonly GridAxis[]): number[] {
    let stride = 1;
    return axes.map((axis) => {
        const result = stride;
        stride *= axis.keys.length;
        return result;
    });
}
function linearIndex(coordinate: readonly number[], strides: readonly number[]): number {
    return coordinate.reduce((sum, key, axis) => sum + key * strides[axis]!, 0);
}
function coordinates(index: number, axes: readonly GridAxis[], strides: readonly number[]): number[] {
    return axes.map((axis, a) => Math.floor(index / strides[a]!) % axis.keys.length);
}
function isDense<T>(grid: KeyformGrid<T>): boolean {
    const expected = grid.axes.reduce((n, a) => n * a.keys.length, 1);
    if (grid.cells.length !== expected || grid.axes.some((a) => !a.keys.length))
        return false;
    const strides = stridesFor(grid.axes);
    const seen = new Set<number>();
    for (const cell of grid.cells) {
        if (cell.coordinate.length !== grid.axes.length ||
            cell.coordinate.some((key, a) => !Number.isInteger(key) || key < 0 || key >= grid.axes[a]!.keys.length))
            return false;
        seen.add(linearIndex(cell.coordinate, strides));
    }
    return seen.size === expected;
}
export function compacted<T>(grid: KeyformGrid<T>, interpolator: FormInterpolator<T>, valueKind?: 'flag', axisSpansRange: (axis: GridAxis) => boolean = () => true): CompactionResult<T> {
    if (!isDense(grid))
        return { kind: 'reduced', grid };
    let working = grid;
    let axisIndex = 0;
    while (axisIndex < working.axes.length) {
        if (!axisSpansRange(working.axes[axisIndex]!)) {
            axisIndex++;
            continue;
        }
        const slices = new Map<string, T>();
        let constant = true;
        for (const cell of working.cells) {
            const key = cell.coordinate.filter((_, a) => a !== axisIndex).join(',');
            if (slices.has(key) && !interpolator.isExactlyEqual(slices.get(key)!, cell.form)) {
                constant = false;
                break;
            }
            slices.set(key, cell.form);
        }
        if (constant && working.axes.length > 1) {
            working = {
                axes: working.axes.filter((_, a) => a !== axisIndex),
                cells: working.cells
                    .filter((c) => c.coordinate[axisIndex] === 0)
                    .map((c) => ({
                    coordinate: c.coordinate.filter((_, a) => a !== axisIndex),
                    form: c.form,
                })),
            };
        }
        else {
            if (constant)
                return { kind: 'constant', form: working.cells[0]!.form };
            axisIndex++;
        }
    }
    if (!working.axes.length)
        return { kind: 'constant', form: working.cells[0]!.form };
    if (valueKind === 'flag')
        return { kind: 'reduced', grid: working };
    return { kind: 'reduced', grid: dropInteriorKeys(working, interpolator) };
}
function dropInteriorKeys<T>(grid: KeyformGrid<T>, interpolator: FormInterpolator<T>): KeyformGrid<T> {
    if (new Set(grid.axes.map((axis) => axis.parameterId)).size !== grid.axes.length ||
        grid.axes.some((axis) => Array.from(axis.keys).some((key, i) => i > 0 && !(axis.keys[i - 1]! < key)))) {
        return grid;
    }
    const strides = stridesFor(grid.axes);
    const forms: T[] = new Array(grid.cells.length);
    for (const cell of grid.cells)
        forms[linearIndex(cell.coordinate, strides)] = cell.form;
    const coordinate = (i: number) => coordinates(i, grid.axes, strides);
    const lineStarts = (axis: number, present?: boolean[][]) => forms.flatMap((_, i) => {
        const c = coordinate(i);
        return c[axis] === 0 && (!present || c.every((key, a) => a === axis || present[a]![key]))
            ? [i]
            : [];
    });
    const kept = grid.axes.map((a) => Array<boolean>(a.keys.length).fill(true));
    for (let axis = 0; axis < grid.axes.length; axis++) {
        const starts = lineStarts(axis);
        const stride = strides[axis]!;
        let lowerKeyIndex = 0;
        for (let keyIndex = 1; keyIndex < grid.axes[axis]!.keys.length - 1; keyIndex++) {
            const upperKeyIndex = keyIndex + 1;
            const plateau = starts.every((start) => {
                const lower = forms[start + lowerKeyIndex * stride]!;
                return (interpolator.isExactlyEqual(lower, forms[start + keyIndex * stride]!) &&
                    interpolator.isExactlyEqual(lower, forms[start + upperKeyIndex * stride]!));
            });
            if (plateau)
                kept[axis]![keyIndex] = false;
            else
                lowerKeyIndex = keyIndex;
        }
    }
    while (true) {
        const restored: (T | undefined)[] = new Array(forms.length);
        for (let i = 0; i < forms.length; i++) {
            if (coordinate(i).every((key, a) => kept[a]![key]))
                restored[i] = forms[i];
        }
        const present = kept.map((mask) => [...mask]);
        for (let axis = 0; axis < grid.axes.length; axis++) {
            const keys = grid.axes[axis]!.keys;
            const mask = present[axis]!;
            const starts = lineStarts(axis, present);
            const stride = strides[axis]!;
            for (let keyIndex = 0; keyIndex < keys.length; keyIndex++) {
                if (mask[keyIndex])
                    continue;
                let lowerKeyIndex = keyIndex - 1;
                let upperKeyIndex = keyIndex + 1;
                while (!mask[lowerKeyIndex])
                    lowerKeyIndex--;
                while (!mask[upperKeyIndex])
                    upperKeyIndex++;
                const lower = keys[lowerKeyIndex]!;
                const upper = keys[upperKeyIndex]!;
                const key = keys[keyIndex]!;
                if (Math.abs(key - lower) <= 0.001 ||
                    Math.abs(key - upper) <= 0.001 ||
                    key - lower < 0.0015 ||
                    upper - key < 0.0015)
                    continue;
                const fraction = (key - lower) / (upper - lower);
                for (const start of starts) {
                    const lo = restored[start + lowerKeyIndex * stride];
                    const hi = restored[start + upperKeyIndex * stride];
                    if (lo !== undefined && hi !== undefined)
                        restored[start + keyIndex * stride] = interpolator.interpolate(lo, hi, fraction);
                }
                mask[keyIndex] = true;
            }
        }
        let changed = false;
        for (let i = 0; i < forms.length; i++) {
            if (restored[i] !== undefined && interpolator.isExactlyEqual(forms[i]!, restored[i]!))
                continue;
            coordinate(i).forEach((key, axis) => {
                if (!kept[axis]![key]) {
                    kept[axis]![key] = true;
                    changed = true;
                }
            });
        }
        if (!changed)
            break;
    }
    if (kept.every((mask) => mask.every(Boolean)))
        return grid;
    const remapped = kept.map((mask) => {
        let index = 0;
        return mask.map((keep) => (keep ? index++ : -1));
    });
    return {
        axes: grid.axes.map((axis, a) => ({
            parameterId: axis.parameterId,
            keys: axis.keys.filter((_, i) => kept[a]![i]),
        })),
        cells: grid.cells
            .filter((c) => c.coordinate.every((key, a) => kept[a]![key]))
            .map((c) => ({
            coordinate: c.coordinate.map((key, a) => remapped[a]![key]!),
            form: c.form,
        })),
    };
}
