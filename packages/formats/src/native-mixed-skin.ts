import type { EditorDocument } from '../../model/src/document';
import { lowerLinearSkin } from './native-linear-skin';
import { lowerJointAngleSkin } from './native-joint-angle-skin';
export function lowerMixedSkin(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.skins?.length)
        return null;
    const linear = a.skins.filter((s) => s.mode !== 'joint-angle');
    const joint = a.skins.filter((s) => s.mode === 'joint-angle');
    if (!linear.length || !joint.length)
        return null;
    const linearKeys = new Set(linear.map((s) => s.meshId));
    const rigidLinear = linear.every((s) => s.vertices.every((v) => v.length === 1 && v[0]!.weight === 1));
    if (rigidLinear)
        return lowerJointAngleSkin({
            ...doc,
            authoring: {
                ...a,
                skins: a.skins.map((s) => (linearKeys.has(s.meshId) ? { ...s, mode: 'joint-angle' } : s)),
            },
        });
    const left = lowerLinearSkin({
        ...doc,
        authoring: { ...a, skins: linear.map((s) => ({ ...s, mode: 'linear' })) },
    });
    const right = lowerJointAngleSkin({ ...doc, authoring: { ...a, skins: joint } });
    if (!left || !right)
        return null;
    const originalIds = new Set(doc.meshes.map((m) => m.id));
    const linearIds = new Set(linear.map((s) => s.meshId));
    const jointIds = new Set(joint.map((s) => s.meshId));
    const meshes = doc.meshes.map((m) => linearIds.has(m.id)
        ? left.meshes.find((n) => n.id === m.id)!
        : jointIds.has(m.id)
            ? right.meshes.find((n) => n.id === m.id)!
            : m);
    meshes.push(...left.meshes.filter((m) => !originalIds.has(m.id)), ...right.meshes.filter((m) => !originalIds.has(m.id)));
    const originalRotationIds = new Set(doc.rotations.map((r) => r.id));
    const rotations = [
        ...doc.rotations,
        ...left.rotations.filter((r) => !originalRotationIds.has(r.id)),
        ...right.rotations.filter((r) => !originalRotationIds.has(r.id)),
    ];
    if (meshes.length > 128 ||
        rotations.length > 128 ||
        new Set(meshes.map((m) => m.id)).size !== meshes.length ||
        new Set(rotations.map((r) => r.id)).size !== rotations.length)
        return null;
    return {
        ...doc,
        meshes,
        rotations,
        authoring: {
            ...a,
            bones: [],
            skins: [],
            layers: [...left.authoring!.layers, ...right.authoring!.layers],
            glues: [...(left.authoring!.glues ?? []), ...(right.authoring!.glues ?? [])],
        },
    };
}
