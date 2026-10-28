import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import type { EditorDocument } from '../../model/src/document';
import type { ObjectBlendForm, ObjectBlendTarget } from '../../model/src/object-blend';
import { activeCascadeBlendKeys, type CascadeBlendShape } from '../../model/src/cascade-blend';
import { createGrid } from '../../model/src/grid';
import { gridCorners, samplePositions } from './grid';
export interface ObjectBlendChannels {
    positions?: readonly number[];
    opacity?: number;
    drawOrder?: number;
    multiply?: readonly number[];
    screen?: readonly number[];
    intensity?: number;
}
export const clampObjectBlendUnit = (v: number) => Math.min(1, Math.max(0, v));
export function objectBlendValues(doc: EditorDocument, input: Readonly<Record<string, number>>) {
    return Object.fromEntries(doc.parameters.map((p) => {
        const v = input[p.id] ?? p.defaultValue;
        if (!Number.isFinite(v))
            throw new RangeError('Invalid object blend input');
        return [p.id, Math.fround(Math.max(p.min, Math.min(p.max, v)))];
    }));
}
export function partBaseDrawOrder(doc: EditorDocument, partId: string, values: Readonly<Record<string, number>>): number {
    const parts = doc.authoring?.parts ?? [];
    const part = parts.find((p) => p.id === partId);
    if (!part)
        throw new RangeError('Missing Part');
    if (part.drawOrder !== undefined)
        return part.drawOrder;
    const orders = doc.meshes
        .filter((m) => {
        let id = doc.authoring?.appearances?.find((a) => a.meshId === m.id)?.partId ?? null;
        while (id !== null) {
            if (id === partId)
                return true;
            id = parts.find((p) => p.id === id)?.parentId ?? null;
        }
        return false;
    })
        .map((m) => objectBlendBase(doc, { kind: 'mesh', id: m.id }, values).drawOrder!);
    return orders.length ? Math.min(...orders) : 0;
}
export function objectBlendBase(doc: EditorDocument, target: ObjectBlendTarget, values: Readonly<Record<string, number>>, resolveOverride = true): ObjectBlendChannels {
    const a = doc.authoring;
    if (target.kind === 'glue')
        return {
            intensity: (resolveOverride ? objectChannelOverrides(doc, target)?.intensity : undefined) ??
                a!.glues!.find((g) => g.id === target.id)!.intensity,
        };
    const part = target.kind === 'part' ? a!.parts!.find((p) => p.id === target.id)! : undefined;
    const look = a?.appearances?.find((p) => p.meshId === target.id);
    const base: ObjectBlendChannels = {
        opacity: part?.opacity ?? look?.opacity ?? 1,
        multiply: look?.multiply ?? [1, 1, 1],
        screen: look?.screen ?? [0, 0, 0],
    };
    if (part)
        base.drawOrder = partBaseDrawOrder(doc, part.id, values);
    if (!part) {
        const mesh = doc.meshes.find((m) => m.id === target.id)!;
        const positions = samplePositions(mesh.grid, mesh.forms, values);
        if (!positions)
            throw new RangeError('Missing object blend mesh reference');
        base.positions = Array.from(positions);
        base.drawOrder = look?.drawOrder ?? 0;
    }
    const animation = part
        ? a?.partForms?.find((f) => f.partId === target.id)
        : a?.appearanceForms?.find((f) => f.meshId === target.id);
    if (animation) {
        const corners = gridCorners(createGrid(animation.axes), values);
        if (!corners)
            throw new RangeError('Missing object blend channel reference');
        let opacity = 0, order = 0;
        const multiply = [0, 0, 0], screen = [0, 0, 0];
        for (const c of corners) {
            const f = animation.forms[c.linearIndex]!;
            opacity += c.weight * f.opacity;
            if ('drawOrder' in f)
                order += c.weight * f.drawOrder;
            for (let i = 0; i < 3; i++) {
                multiply[i]! += c.weight * (f.multiply?.[i] ?? 1);
                screen[i]! += c.weight * (f.screen?.[i] ?? 0);
            }
        }
        base.opacity = part ? opacity : base.opacity! * opacity;
        base.multiply = multiply;
        base.screen = screen;
        if (!part)
            base.drawOrder = order;
    }
    return resolveOverride ? { ...base, ...objectChannelOverrides(doc, target) } : base;
}
export function objectBlendReference(doc: EditorDocument, target: ObjectBlendTarget): ObjectBlendChannels {
    return objectBlendBase(doc, target, Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue])), false);
}
export function accumulateObjectBlendForm(delta: ObjectBlendChannels, form: ObjectBlendForm, reference: ObjectBlendChannels, weight: number): void {
    for (const k of ['opacity', 'drawOrder', 'intensity'] as const)
        if (form[k] !== undefined)
            delta[k] = (delta[k] ?? 0) + weight * (form[k]! - reference[k]!);
    for (const k of ['positions', 'multiply', 'screen'] as const)
        if (form[k] !== undefined)
            delta[k] = form[k]!.map((v, i) => (delta[k]?.[i] ?? 0) + weight * (v - reference[k]![i]!));
}
export function resolveObjectBlendDeltas(doc: EditorDocument, target: ObjectBlendTarget, input: Readonly<Record<string, number>>): ObjectBlendChannels {
    const shapes = doc.authoring?.objectBlendShapes?.filter((s) => s.target.kind === target.kind && s.target.id === target.id);
    const delta: ObjectBlendChannels = {};
    if (!shapes?.length)
        return delta;
    const values = objectBlendValues(doc, input), reference = objectBlendReference(doc, target);
    for (const s of shapes) {
        const binding: CascadeBlendShape = {
            ...s.binding,
            id: s.id,
            forms: s.binding.forms.map(() => null),
        };
        for (const key of activeCascadeBlendKeys(binding, values[binding.parameterId]!, values)) {
            const form = s.binding.forms[key.index];
            if (form)
                accumulateObjectBlendForm(delta, form, reference, key.weight);
        }
    }
    return delta;
}
export function applyObjectBlendChannels(base: ObjectBlendChannels, delta: ObjectBlendChannels): ObjectBlendChannels {
    const result = { ...base };
    for (const k of ['opacity', 'intensity', 'drawOrder'] as const)
        if (delta[k] !== undefined && base[k] !== undefined)
            result[k] =
                k === 'drawOrder' ? base[k]! + delta[k]! : clampObjectBlendUnit(base[k]! + delta[k]!);
    for (const k of ['positions', 'multiply', 'screen'] as const)
        if (delta[k] && base[k])
            result[k] = base[k]!.map((v, i) => k === 'positions' ? v + delta[k]![i]! : clampObjectBlendUnit(v + delta[k]![i]!));
    return result;
}
export function objectBlendGlueIntensity(doc: EditorDocument, id: string, values: Readonly<Record<string, number>>): number {
    return applyObjectBlendChannels(objectBlendBase(doc, { kind: 'glue', id }, values), resolveObjectBlendDeltas(doc, { kind: 'glue', id }, values)).intensity!;
}
