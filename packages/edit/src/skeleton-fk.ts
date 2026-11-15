import { wrapDegrees } from './skeleton-ccd';
import type { EditorDocument } from '../../model/src/document';
import { posedSkeletonGeometry as skeletonGeometry } from '../../eval/src/skeleton-posed';
export function skeletonFkValue(doc: EditorDocument, id: string, target: readonly [
    number,
    number
], values: Readonly<Record<string, number>>) {
    const bone = doc.authoring?.bones.find((b) => b.id === id);
    const posed = skeletonGeometry(doc, values).find((b) => b.id === id);
    const parameter = doc.parameters.find((p) => p.id === bone?.parameterId);
    if (!bone || !posed || !parameter || !target.every(Number.isFinite))
        throw new RangeError('Invalid FK target');
    const turn = ((Math.atan2(target[1] - posed.head[1], target[0] - posed.head[0]) -
        Math.atan2(posed.tail[1] - posed.head[1], posed.tail[0] - posed.head[0])) *
        180) /
        Math.PI;
    const wrapped = wrapDegrees(turn);
    const next = (values[parameter.id] ?? parameter.defaultValue) + wrapped / bone.direction;
    return Math.max(Math.max(parameter.min, bone.minAngle), Math.min(Math.min(parameter.max, bone.maxAngle), next));
}
