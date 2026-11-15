import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
export function nativeGestureFrame(doc: EditorDocument, id: string, cell: number, parameters: Readonly<Record<string, number>>, pose: 'keyform' | 'evaluated' = 'keyform') {
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    if (!node || !node.grid.cells[cell])
        throw new RangeError('Missing native form');
    const values = { ...parameters };
    if (pose === 'keyform')
        node.grid.axes.forEach((axis, i) => {
            values[axis.parameterId] = axis.keys[node.grid.cells[cell]!.coordinate[i]!]!;
        });
    const rig = documentCascadeRig(doc, values)!;
    const parent = node.parentId
        ? evaluateNativeRigWorlds(rig, values).worlds.get(node.parentId)
        : undefined;
    const toWorld = (p: readonly number[]): readonly [
        number,
        number
    ] => {
        const w = parent?.apply(p[0]!, p[1]!) ?? p;
        return [w[0]!, -w[1]!];
    };
    const toLocal = (p: readonly [
        number,
        number
    ], seed: readonly [
        number,
        number
    ]): readonly [
        number,
        number
    ] => {
        if (!parent)
            return [p[0], -p[1]];
        const result = parent.inverse?.(p[0], -p[1], seed);
        if (!result?.converged || result.residual > 0.001)
            throw new RangeError('Cannot invert native parent at pointer');
        return result.local;
    };
    return { node, form: node.grid.cells[cell]!.form, values, toWorld, toLocal };
}
export function nativeGestureCommand(doc: EditorDocument, id: string, cell: number, kind: 'point' | 'origin' | 'angle', index: number, target: readonly [
    number,
    number
], parameters: Readonly<Record<string, number>>): EditCommand {
    const frame = nativeGestureFrame(doc, id, cell, parameters), form = structuredClone(frame.form);
    if (kind === 'point') {
        if (frame.node.type !== 'warp' ||
            !form.controlPoints ||
            index < 0 ||
            index * 2 + 1 >= form.controlPoints.length)
            throw new RangeError('Invalid control point');
        const cp = [...form.controlPoints], p = frame.toLocal(target, [cp[index * 2]!, cp[index * 2 + 1]!]);
        cp[index * 2] = p[0];
        cp[index * 2 + 1] = p[1];
        form.controlPoints = cp;
    }
    else {
        if (frame.node.type !== 'rotation')
            throw new RangeError('Expected native rotation');
        const origin = form.origin ?? [0, 0], p = frame.toLocal(target, [origin[0]!, origin[1]!]);
        if (kind === 'origin')
            form.origin = [...p];
        else
            form.angleDegrees =
                (Math.atan2(p[1] - origin[1]!, p[0] - origin[0]!) * 180) / Math.PI -
                    (frame.node.baseAngle ?? 0);
    }
    const cascade = doc.authoring!.nativeCascade!;
    return {
        type: 'native_cascade.put',
        cascade: {
            ...cascade,
            deformers: cascade.deformers.map((n) => n.id !== id
                ? n
                : {
                    ...n,
                    grid: {
                        ...n.grid,
                        cells: n.grid.cells.map((c, i) => (i === cell ? { ...c, form } : c)),
                    },
                }),
        },
    };
}
