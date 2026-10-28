import type { EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import type { CascadeForm } from '../../model/src/native-cascade';
import { compacted } from '../../model/src/grid-compaction';
import { createGrid } from '../../model/src/grid';
import { gridCorners, samplePositions } from '../../eval/src/grid';
import { rigForms } from '../../eval/src/native-rig-geometry';
import type { CommandDefinition } from './native-form-tool';
import { exact, number, schema, stringSchema, text } from './commands/schema';
export interface NativeGridCommand {
    type: 'native_cascade.grid';
    targetId: string;
    axes: {
        parameterId: string;
        keys: number[];
    }[];
    compact?: boolean;
}
const axesSchema = {
    type: 'array',
    maxItems: 4,
    items: schema({
        parameterId: stringSchema,
        keys: { type: 'array', minItems: 1, maxItems: 256, items: { type: 'number' } },
    }),
};
export const nativeGridCommandSchema = schema({
    type: { const: 'native_cascade.grid' },
    targetId: stringSchema,
    axes: axesSchema,
    compact: { type: 'boolean' },
}, ['type', 'targetId', 'axes']);
export const nativeGridRequestSchema = schema({
    mode: { const: 'native_grid' },
    state: stringSchema,
    target: { type: 'string', pattern: '^native:.+$' },
    axes: axesSchema,
    compact: { type: 'boolean' },
}, ['mode', 'state', 'target', 'axes']);
export function parseNativeGridCommand(value: unknown): NativeGridCommand {
    exact(value, ['type', 'targetId', 'axes', 'compact']);
    if (value.type !== 'native_cascade.grid')
        throw new RangeError('Expected native_cascade.grid');
    const targetId = text(value.targetId);
    if (value.compact !== undefined && typeof value.compact !== 'boolean')
        throw new RangeError('Expected boolean compact');
    if (!Array.isArray(value.axes) || value.axes.length > 4)
        throw new RangeError('Native grid axis budget exceeded');
    const axes = value.axes.map((axis: unknown) => {
        exact(axis, ['parameterId', 'keys']);
        if (!Array.isArray(axis.keys) || !axis.keys.length || axis.keys.length > 256)
            throw new RangeError('Invalid native grid keys');
        return { parameterId: text(axis.parameterId), keys: axis.keys.map(number) };
    });
    const grid = createGrid(axes);
    if (grid.cellCount > 256)
        throw new RangeError('Native grid cell budget exceeded');
    return {
        type: 'native_cascade.grid',
        targetId,
        axes,
        ...(value.compact === undefined ? {} : { compact: value.compact }),
    };
}
export function parseNativeGridRequest(value: unknown): {
    state: string;
    command: NativeGridCommand;
} {
    exact(value, ['mode', 'state', 'target', 'axes', 'compact']);
    if (value.mode !== 'native_grid')
        throw new RangeError('Expected native_grid');
    const state = text(value.state), target = text(value.target);
    if (!target.startsWith('native:') || target.length === 7)
        throw new RangeError('Expected native deformer target');
    return {
        state,
        command: parseNativeGridCommand({
            type: 'native_cascade.grid',
            targetId: target.slice(7),
            axes: value.axes,
            ...(value.compact === undefined ? {} : { compact: value.compact }),
        }),
    };
}
function channels(form: CascadeForm, warp: boolean): number[] {
    return [
        form.opacity ?? 1,
        ...(form.multiplyColor ?? [1, 1, 1, 1]),
        ...(form.screenColor ?? [0, 0, 0, 0]),
        0,
        ...(warp
            ? (form.controlPoints ?? [])
            : [...(form.origin ?? [0, 0]), form.angleDegrees ?? 0, form.scale ?? 1]),
    ];
}
function vector(form: CascadeForm, warp: boolean): Float32Array {
    return Float32Array.from(channels(form, warp));
}
export function applyNativeGridCommand(document: EditorDocument, command: NativeGridCommand): EditorDocument {
    const parsed = parseNativeGridCommand(command);
    validateDocument(document);
    const node = document.authoring?.nativeCascade?.deformers.find((d) => d.id === parsed.targetId);
    if (!node)
        throw new RangeError('Native deformer target not found');
    for (const axis of parsed.axes) {
        const p = document.parameters.find((p) => p.id === axis.parameterId);
        if (!p || p.kind === 'blend_shape')
            throw new RangeError('Native grid requires a normal parameter');
        const old = node.grid.axes.find((a) => a.parameterId === axis.parameterId);
        for (const key of axis.keys) {
            if (key < p.min || key > p.max || (old && (key < old.keys[0]! || key > old.keys.at(-1)!)))
                throw new RangeError('Native grid key outside parameter or authored range');
        }
    }
    const oldGrid = createGrid(node.grid.axes), newGrid = createGrid(parsed.axes);
    const forms = rigForms(node.grid), vectors = forms.map((f) => vector(f, node.type === 'warp'));
    const cells: {
        coordinate: number[];
        form: CascadeForm;
    }[] = [];
    for (let index = 0; index < newGrid.cellCount; index++) {
        let rest = index;
        const coordinate = newGrid.axes.map((a) => {
            const i = rest % a.keys.length;
            rest = Math.floor(rest / a.keys.length);
            return i;
        });
        const values = Object.fromEntries(document.parameters.map((p) => [p.id, p.defaultValue]));
        newGrid.axes.forEach((a, i) => {
            values[a.parameterId] = a.keys[coordinate[i]!]!;
        });
        const corners = gridCorners(oldGrid, values);
        if (!corners)
            throw new RangeError('Cannot resample outside existing native grid');
        const sampled = samplePositions(oldGrid, vectors, values);
        if (!sampled)
            throw new RangeError('Cannot sample native grid');
        const v = Array.from(sampled);
        const form: CascadeForm = {
            opacity: v[0]!,
            multiplyColor: v.slice(1, 5),
            screenColor: v.slice(5, 9),
        };
        if (node.type === 'warp')
            form.controlPoints = v.slice(10);
        else {
            form.origin = v.slice(10, 12);
            form.angleDegrees = v[12]!;
            form.scale = v[13]!;
            let floor = 0, stride = 1;
            for (const a of oldGrid.axes) {
                let i = 0;
                while (i + 1 < a.keys.length && a.keys[i + 1]! <= Math.fround(values[a.parameterId]!))
                    i++;
                floor += i * stride;
                stride *= a.keys.length;
            }
            form.reflectX = forms[floor]!.reflectX ?? false;
            form.reflectY = forms[floor]!.reflectY ?? false;
        }
        cells.push({ coordinate, form });
    }
    const warp = node.type === 'warp';
    const result = parsed.compact
        ? compacted({ axes: newGrid.axes, cells }, {
            isExactlyEqual: (a, b) => {
                const av = channels(a, warp), bv = channels(b, warp);
                return (Object.is(a.reflectX, b.reflectX) &&
                    Object.is(a.reflectY, b.reflectY) &&
                    av.length === bv.length &&
                    av.every((v, i) => Object.is(v, bv[i])));
            },
            interpolate: (a, b, t) => {
                const av = channels(a, warp), bv = channels(b, warp);
                const v = av.map((value, i) => (1 - t) * value + t * bv[i]!);
                return {
                    ...a,
                    opacity: v[0]!,
                    multiplyColor: v.slice(1, 5),
                    screenColor: v.slice(5, 9),
                    ...(warp
                        ? { controlPoints: v.slice(10) }
                        : { origin: v.slice(10, 12), angleDegrees: v[12]!, scale: v[13]! }),
                };
            },
        }, cells.some((c) => c.form.reflectX !== cells[0]!.form.reflectX ||
            c.form.reflectY !== cells[0]!.form.reflectY)
            ? 'flag'
            : undefined, (axis) => {
            const parameter = document.parameters.find((p) => p.id === axis.parameterId)!;
            return axis.keys[0] === parameter.min && axis.keys.at(-1) === parameter.max;
        })
        : undefined;
    const outputGrid = !result
        ? { axes: parsed.axes, cells }
        : result.kind === 'constant'
            ? { axes: [], cells: [{ coordinate: [], form: result.form }] }
            : {
                axes: result.grid.axes.map((a) => ({
                    parameterId: a.parameterId,
                    keys: Array.from(a.keys),
                })),
                cells: result.grid.cells.map((c) => ({ coordinate: [...c.coordinate], form: c.form })),
            };
    const next = structuredClone(document);
    next.authoring!.nativeCascade!.deformers.find((d) => d.id === parsed.targetId)!.grid = outputGrid;
    validateDocument(next);
    return next;
}
export const nativeGridCommands = [
    {
        type: 'native_cascade.grid',
        schema: nativeGridCommandSchema,
        parse: parseNativeGridCommand,
        apply: applyNativeGridCommand,
    },
] satisfies CommandDefinition<NativeGridCommand>[];
