import { activeCascadeBlendKeys } from '../../model/src/cascade-blend';
import { resolveCascadePose } from '../../model/src/cascade-pose';
import type { EditorDocument } from '../../model/src/document';
import { defaultHandleLength, rotationHandlePatch, rotationGuideFrame, type RotationDragMode, } from './rotation-guide-frame';
import type { CascadeForm } from '../../model/src/native-cascade';
import { additiveGeometryCommand, nativeGestureFrame } from './native-gesture';
export function rotationBlendFrame(doc: EditorDocument, id: string, parameters: Readonly<Record<string, number>>, bindingId: string, index: number) {
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    const binding = node?.blendShapes?.find((b) => b.id === bindingId);
    const authored = binding?.forms[index];
    if (!node || node.type !== 'rotation' || !binding || !authored || node.geometryOverrides)
        throw new RangeError('Invalid rotation target');
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const values = { ...defaults, ...parameters };
    const weight = activeCascadeBlendKeys(binding, values[binding.parameterId]!, values).find((k) => k.index === index)?.weight;
    if (!weight || weight <= 1e-6)
        throw new RangeError('Inactive rotation target');
    const visible = resolveCascadePose(node, values, defaults).grid.cells[0]!.form;
    const origin = visible.origin!;
    const angle = visible.angleDegrees!;
    const command = (next: CascadeForm) => {
        const patch: CascadeForm = {};
        if (next.origin)
            patch.origin = next.origin.map((v, i) => (authored.origin?.[i] ?? 0) + (v - origin[i]!) / weight);
        if (next.angleDegrees !== undefined)
            patch.angleDegrees = (authored.angleDegrees ?? 0) + (next.angleDegrees - angle) / weight;
        if (next.scale !== undefined)
            patch.scale = (authored.scale ?? 1) + (next.scale - visible.scale!) / weight;
        return additiveGeometryCommand(id, bindingId, index, authored, patch);
    };
    const drag = (kind: string, target: readonly [
        number,
        number
    ], mode: RotationDragMode = 'rotate') => {
        const frame = nativeGestureFrame(doc, id, 0, parameters, 'evaluated');
        const pivot = [origin[0]!, origin[1]!] as const;
        if (kind === 'origin')
            return command({ origin: frame.toLocal(target, pivot) });
        if (kind !== 'angle')
            throw new RangeError('Invalid rotation handle');
        const tip = rotationGuideFrame(pivot, frame.parent).toLocal(target);
        return command(rotationHandlePatch(pivot, tip, node.baseAngle ?? 0, angle, node.handleLength ?? defaultHandleLength, mode));
    };
    return { visible, command, drag };
}
