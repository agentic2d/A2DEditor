import { bezierBlendFrame } from './bezier-blend-frame';
import { defaultHandleLength, rotationHandlePatch, rotationGuideFrame, type RotationDragMode, } from './rotation-guide-frame';
import type { CascadeForm } from '../../model/src/native-cascade';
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
    const parent = node.parentId
        ? evaluateNativeRigWorlds(documentCascadeRig(doc, values, false)!, values).worlds.get(node.parentId)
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
    return { node, form: node.grid.cells[cell]!.form, values, parent, toWorld, toLocal };
}
export function nativeGestureCommand(doc: EditorDocument, id: string, cell: number, kind: 'point' | 'origin' | 'angle', index: number, target: readonly [
    number,
    number
], parameters: Readonly<Record<string, number>>, mode: RotationDragMode = 'rotate'): EditCommand {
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
        const origin = [form.origin?.[0] ?? 0, form.origin?.[1] ?? 0] as const;
        if (kind === 'origin')
            form.origin = frame.toLocal(target, origin);
        else
            Object.assign(form, rotationHandlePatch(origin, rotationGuideFrame(origin, frame.parent).toLocal(target), frame.node.baseAngle ?? 0, form.angleDegrees ?? 0, frame.node.handleLength ?? defaultHandleLength, mode));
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
export function additiveGeometryCommand(id: string, bindingId: string, index: number, form: CascadeForm, patch: CascadeForm): EditCommand {
    return {
        type: 'morph.patch_key',
        target: { kind: 'native', id },
        bindingId,
        index,
        form: { ...form, ...patch },
    };
}
export function additivePointCommand(doc: EditorDocument, id: string, bindingId: string, index: number, point: number, target: readonly [
    number,
    number
], parameters: Readonly<Record<string, number>>): EditCommand {
    const frame = nativeGestureFrame(doc, id, 0, parameters, 'evaluated');
    const form = frame.node.blendShapes?.find((b) => b.id === bindingId)?.forms[index];
    if (!form?.controlPoints ||
        frame.node.geometryOverrides ||
        point < 0 ||
        point * 2 + 1 >= form.controlPoints.length)
        throw new RangeError('Invalid additive point');
    const { weight, visiblePoints } = bezierBlendFrame(doc, id, parameters, bindingId, index);
    const i = 2 * point;
    const seed = [visiblePoints[i]!, visiblePoints[i + 1]!] as const;
    const next = frame.toLocal(target, seed);
    const cp = [...form.controlPoints];
    for (const axis of [0, 1] as const)
        cp[i + axis] = cp[i + axis]! + (next[axis] - seed[axis]) / weight;
    return additiveGeometryCommand(id, bindingId, index, form, { controlPoints: cp });
}
