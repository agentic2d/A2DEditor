import { activeCascadeBlendKeys } from '../../../packages/model/src/cascade-blend';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { NativeCascade } from '../../../packages/model/src/native-cascade';
export function canvasBlendTarget(node: NativeCascade['deformers'][number], target: string) {
    const split = target.lastIndexOf(':');
    const blendCell = split < 0 ? 0 : Number(target.slice(split + 1));
    const binding = split < 0 ? undefined : node.blendShapes?.find((b) => b.id === target.slice(0, split));
    return { binding: binding?.forms[blendCell] ? binding : undefined, blendCell };
}
export function hasActiveShape(node: NativeCascade['deformers'][number], doc: EditorDocument, parameters: Readonly<Record<string, number>>) {
    if (!node.blendShapes?.length)
        return false;
    const values = {
        ...Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue])),
        ...parameters,
    };
    return node.blendShapes.some((b) => activeCascadeBlendKeys(b, values[b.parameterId]!, values).some((k) => k.weight > 0 && b.forms[k.index]));
}
