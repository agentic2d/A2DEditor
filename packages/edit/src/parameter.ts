import type { AppearanceForm, PartForms } from '../../model/src/appearance';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import { createGrid, type Grid } from '../../model/src/grid';
import { gridCorners } from '../../eval/src/grid';
function bakeGrid(grid: Grid, forms: readonly Float32Array[], parameterId: string, value: number) {
    const remaining = createGrid(grid.axes
        .filter((a) => a.parameterId !== parameterId)
        .map((a) => ({ parameterId: a.parameterId, keys: Array.from(a.keys) })));
    const baked: Float32Array[] = [];
    for (let index = 0; index < remaining.cellCount; index++) {
        let cursor = index;
        const values: Record<string, number> = { [parameterId]: value };
        for (const axis of remaining.axes) {
            values[axis.parameterId] = axis.keys[cursor % axis.keys.length]!;
            cursor = Math.floor(cursor / axis.keys.length);
        }
        const corners = gridCorners(grid, values);
        if (!corners)
            throw new RangeError('Default outside mesh axis coverage; cannot bake invisible keyform');
        const positions = new Float32Array(forms[0]!.length);
        for (let i = 0; i < positions.length; i++) {
            let sum = Math.fround(0);
            for (const c of corners)
                sum = Math.fround(sum + Math.fround(forms[c.linearIndex]![i]! * c.weight));
            positions[i] = sum;
        }
        baked.push(positions);
    }
    return { grid: remaining, forms: baked };
}
function bakeChannels<T>(axes: readonly {
    parameterId: string;
    keys: readonly number[];
}[], forms: readonly T[], id: string, value: number, encode: (form: T) => number[], decode: (values: number[]) => T) {
    const grid = createGrid(axes), remaining = createGrid(axes.filter((a) => a.parameterId !== id));
    const baked: T[] = [];
    for (let index = 0; index < remaining.cellCount; index++) {
        let cursor = index;
        const values: Record<string, number> = { [id]: value };
        for (const axis of remaining.axes) {
            values[axis.parameterId] = axis.keys[cursor % axis.keys.length]!;
            cursor = Math.floor(cursor / axis.keys.length);
        }
        const corners = gridCorners(grid, values);
        if (!corners)
            throw new RangeError('Default outside appearance axis coverage; cannot bake invisible keyform');
        const result = new Array<number>(encode(forms[0]!).length).fill(0);
        for (const c of corners) {
            const channels = encode(forms[c.linearIndex]!);
            for (let i = 0; i < result.length; i++)
                result[i] = result[i]! + channels[i]! * c.weight;
        }
        baked.push(decode(result));
    }
    return { axes: axes.filter((a) => a.parameterId !== id), forms: baked };
}
const rgb = (v: number[], offset: number): [
    number,
    number,
    number
] => [
    v[offset]!,
    v[offset + 1]!,
    v[offset + 2]!,
];
function bakeAppearance(axes: readonly {
    parameterId: string;
    keys: readonly number[];
}[], forms: readonly AppearanceForm[], id: string, value: number) {
    return bakeChannels(axes, forms, id, value, (f) => [f.opacity, f.drawOrder, ...f.multiply, ...f.screen], (v) => ({ opacity: v[0]!, drawOrder: v[1]!, multiply: rgb(v, 2), screen: rgb(v, 5) }));
}
function bakePart(axes: readonly {
    parameterId: string;
    keys: readonly number[];
}[], forms: PartForms['forms'], id: string, value: number) {
    return bakeChannels(axes, forms, id, value, (f) => [f.opacity, ...(f.multiply ?? [1, 1, 1]), ...(f.screen ?? [0, 0, 0])], (v) => ({ opacity: v[0]!, multiply: rgb(v, 1), screen: rgb(v, 4) }));
}
export function removeParameter(doc: EditorDocument, id: string, policy: 'reject' | 'bake_default'): EditorDocument {
    validateDocument(doc);
    const parameter = doc.parameters.find((p) => p.id === id);
    if (!parameter)
        throw new RangeError('Missing parameter');
    if (policy !== 'reject' && policy !== 'bake_default')
        throw new RangeError('Invalid parameter deletion policy');
    const a = doc.authoring;
    const unsupported = a?.bones.some((b) => b.parameterId === id) ||
        a?.expressions?.some((e) => e.parameters.some((p) => p.parameterId === id)) ||
        a?.motions?.some((m) => m.curves.some((c) => c.parameterId === id)) ||
        doc.p1Effects?.physics?.input === id ||
        doc.p1Effects?.physics?.output === id;
    if (unsupported)
        throw new RangeError('Parameter has non-mesh bindings; removal/baking is not supported for these consumers');
    const bound = doc.rotations.some((r) => r.angleParameterId === id) ||
        doc.meshes.some((m) => m.grid.axes.some((axis) => axis.parameterId === id)) ||
        a?.appearanceForms?.some((f) => f.axes.some((axis) => axis.parameterId === id)) ||
        a?.partForms?.some((f) => f.axes.some((axis) => axis.parameterId === id));
    if (bound && policy === 'reject')
        throw new RangeError('Parameter is bound; choose bake_default to collapse mesh/rotation/appearance/Part bindings');
    const authoring = a
        ? {
            ...a,
            ...(a.appearanceForms
                ? {
                    appearanceForms: a.appearanceForms.map((f) => f.axes.some((axis) => axis.parameterId === id)
                        ? { ...f, ...bakeAppearance(f.axes, f.forms, id, parameter.defaultValue) }
                        : f),
                }
                : {}),
            ...(a.partForms
                ? {
                    partForms: a.partForms.map((f) => f.axes.some((axis) => axis.parameterId === id)
                        ? { ...f, ...bakePart(f.axes, f.forms, id, parameter.defaultValue) }
                        : f),
                }
                : {}),
        }
        : undefined;
    const rotations = doc.rotations.map((n) => n.angleParameterId !== id
        ? n
        : {
            ...n,
            angleParameterId: null,
            degreesPerUnit: 0,
            transform: {
                ...n.transform,
                angleDegrees: Math.fround(n.transform.angleDegrees +
                    Math.fround(Math.fround(parameter.defaultValue) * n.degreesPerUnit)),
            },
        });
    const result = {
        ...doc,
        rotations,
        ...(authoring ? { authoring } : {}),
        parameters: doc.parameters.filter((p) => p.id !== id),
        meshes: doc.meshes.map((m) => m.grid.axes.some((axis) => axis.parameterId === id)
            ? { ...m, ...bakeGrid(m.grid, m.forms, id, parameter.defaultValue) }
            : m),
    };
    validateDocument(result);
    return result;
}
