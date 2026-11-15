import type { EditorDocument } from '../../model/src/document';
import { skeletonGeometry } from './skeleton';
import { documentCascadeRig } from './document-cascade';
import { evaluateNativeRigWorlds } from './native-rig-geometry';
export function posedSkeletonGeometry(doc: EditorDocument, values: Readonly<Record<string, number>> = {}) {
    const fallback = skeletonGeometry(doc, values);
    if (!doc.authoring?.nativeCascade || doc.authoring.skeletonEnabled === false)
        return fallback;
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const restRig = documentCascadeRig(doc, defaults)!, pose = { ...defaults, ...values };
    const currentRig = documentCascadeRig(doc, pose)!;
    const rest = evaluateNativeRigWorlds(restRig, defaults).worlds;
    const current = evaluateNativeRigWorlds(currentRig, pose).worlds;
    type Point = readonly [
        number,
        number
    ];
    const frames = new Map<string, (point: Point) => Point>();
    const frame = (id: string): ((point: Point) => Point) => {
        const cached = frames.get(id);
        if (cached)
            return cached;
        const bone = doc.authoring!.bones.find((b) => b.id === id)!;
        const conventional = `DeformSkel_${bone.id.replace(/[^\p{L}\p{N}_]/gu, '')}`;
        const role = (bone.role ?? '').toUpperCase();
        const automatic = ['UPPER_BODY', 'LOWER_BODY'].includes(role)
            ? current.has('DeformSkelTorso')
                ? 'DeformSkelTorso'
                : undefined
            : current.has(conventional)
                ? conventional
                : ['THIGH', 'SHIN', 'FOOT', 'LEG', 'CALF'].includes(role) && current.has('DeformLegs')
                    ? 'DeformLegs'
                    : undefined;
        const nativeId = bone.deformerId ?? automatic;
        let carry: (point: Point) => Point;
        if (nativeId) {
            const r = rest.get(nativeId), p = current.get(nativeId);
            if (!r || !p)
                throw new RangeError('Missing bone native frame');
            carry = (point) => {
                const local = r.inverse?.(point[0], -point[1], [point[0], -point[1]]);
                if (!local?.converged || local.residual > 0.001)
                    throw new RangeError('Cannot invert bone rest frame');
                const world = p.apply(...local.local);
                return [world[0], -world[1]];
            };
        }
        else {
            const parent = bone.parentId ? frame(bone.parentId) : (point: Point) => point;
            const angle = ((pose[bone.parameterId] ?? 0) * bone.direction * Math.PI) / 180;
            carry = (point) => {
                const x = point[0] - bone.head[0], y = point[1] - bone.head[1];
                return parent([
                    bone.head[0] + Math.cos(angle) * x - Math.sin(angle) * y,
                    bone.head[1] + Math.sin(angle) * x + Math.cos(angle) * y,
                ]);
            };
        }
        frames.set(id, carry);
        return carry;
    };
    return fallback.map((g) => {
        const bone = doc.authoring!.bones.find((b) => b.id === g.id)!;
        const carry = frame(bone.id);
        return { ...g, head: carry(bone.head), tail: carry(bone.tail) };
    });
}
