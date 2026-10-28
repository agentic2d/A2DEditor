import type { EditorDocument } from '../../model/src/document';
import { activeCascadeBlendKeys, type CascadeBlendShape } from '../../model/src/cascade-blend';
import { gridCorners } from './grid';
export function morphReferenceResponse(doc: EditorDocument, meshId: string, formIndex: number, values: Readonly<Record<string, number>>) {
    const mesh = doc.meshes.find((m) => m.id === meshId)!;
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const referenceWeight = gridCorners(mesh.grid, defaults)?.find((c) => c.linearIndex === formIndex)?.weight ?? 0;
    let weight = 0;
    for (const shape of doc.authoring?.objectBlendShapes ?? []) {
        if (shape.target.kind !== 'mesh' || shape.target.id !== meshId)
            continue;
        const binding = shape.binding;
        for (const key of activeCascadeBlendKeys(binding as CascadeBlendShape, values[binding.parameterId]!, values))
            if (binding.forms[key.index]?.positions !== undefined)
                weight += key.weight;
    }
    const response = 1 - referenceWeight * weight;
    if (!Number.isFinite(response) || Math.abs(response) < 1e-7)
        throw new RangeError('Morph reference inverse is singular; edit morph form or another key');
    return response;
}
