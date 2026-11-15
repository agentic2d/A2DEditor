import type { EditorDocument } from '../../model/src/document';
import type { CascadeForm } from '../../model/src/native-cascade';
import { exact, number, text } from './commands/schema';
import { parseMorphRequest } from './morph-tool';
import { previewNativeRegionSculpt } from './native-region-sculpt';
import { previewNativeRotationSculpt } from './native-rotation-sculpt';
export function previewNativeBlendSculpt(doc: EditorDocument, input: unknown) {
    exact(input, [
        'targetId',
        'coordinate',
        'bindingId',
        'index',
        'handleLength',
        'selection',
        'operations',
    ]);
    const targetId = text(input.targetId), bindingId = text(input.bindingId), index = number(input.index);
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === targetId);
    const binding = node?.blendShapes?.find((b) => b.id === bindingId);
    if (!node || !binding)
        throw new RangeError('Native blend destination required');
    if (!Number.isInteger(index) ||
        index < 0 ||
        index >= binding.keys.length ||
        index === binding.neutralIndex ||
        binding.keys[index] === 0)
        throw new RangeError('Choose an existing non-neutral blend slot');
    const coordinate = input.coordinate;
    if (!Array.isArray(coordinate) || coordinate.length !== node.grid.axes.length)
        throw new RangeError('Exact base coordinate required');
    const base = node.grid.cells.find((c) => c.coordinate.length === coordinate.length &&
        c.coordinate.every((v, i) => v === coordinate[i]));
    if (!base)
        throw new RangeError('Missing base cell');
    const delta = binding.forms[index] ?? {};
    const add = (a: readonly number[] | undefined, b: readonly number[] | undefined, fallback: readonly number[]) => {
        const source = a ?? fallback;
        if (b && b.length !== source.length)
            throw new RangeError('Blend geometry size mismatch');
        return source.map((v, i) => v + (b?.[i] ?? 0));
    };
    const shown: CascadeForm = node.type === 'warp'
        ? { ...base.form, controlPoints: add(base.form.controlPoints, delta.controlPoints, []) }
        : {
            ...base.form,
            origin: add(base.form.origin, delta.origin, [0, 0]),
            angleDegrees: (base.form.angleDegrees ?? 0) + (delta.angleDegrees ?? 0),
            scale: (base.form.scale ?? 1) + (delta.scale ?? 0),
        };
    const virtual: EditorDocument = {
        ...doc,
        authoring: {
            ...doc.authoring!,
            nativeCascade: {
                ...doc.authoring!.nativeCascade!,
                deformers: doc.authoring!.nativeCascade!.deformers.map((n) => n.id === targetId
                    ? {
                        ...n,
                        grid: {
                            ...n.grid,
                            cells: n.grid.cells.map((c) => (c === base ? { ...c, form: shown } : c)),
                        },
                    }
                    : n),
            },
        },
    };
    const common = { targetId, coordinate, selection: input.selection, operations: input.operations };
    if (node.type === 'warp' && input.handleLength !== undefined)
        throw new RangeError('Warp does not use handleLength');
    const preview = node.type === 'warp'
        ? previewNativeRegionSculpt(virtual, common)
        : previewNativeRotationSculpt(virtual, { ...common, handleLength: input.handleLength });
    const form = preview.command.form;
    const subtract = (a: readonly number[], b: readonly number[] | undefined, fallback: readonly number[]) => a.map((v, i) => v - (b ?? fallback)[i]!);
    const updated: CascadeForm = node.type === 'warp'
        ? { ...delta, controlPoints: subtract(form.controlPoints!, base.form.controlPoints, []) }
        : {
            ...delta,
            origin: subtract(form.origin!, base.form.origin, [0, 0]),
            angleDegrees: form.angleDegrees! - (base.form.angleDegrees ?? 0),
            scale: form.scale! - (base.form.scale ?? 1),
        };
    return {
        command: parseMorphRequest({
            mode: 'morph',
            state: 'preview',
            action: 'patch_key',
            target: { kind: 'native', id: targetId },
            bindingId,
            index,
            form: updated,
        }).command,
        report: {
            ...preview.report,
            destination: 'native-blend',
            bindingId,
            index,
            key: binding.keys[index],
            referenceCoordinate: coordinate,
        },
    };
}
