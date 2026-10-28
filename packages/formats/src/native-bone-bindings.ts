import type { EditorDocument } from '../../model/src/document';
export function lowerBoneBindings(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.bones.some((b) => b.drawableIds.length))
        return null;
    const skins = [...(a.skins ?? [])];
    for (const mesh of doc.meshes) {
        if (skins.some((s) => s.meshId === mesh.id))
            continue;
        const owner = a.bones.find((b) => b.drawableIds.includes(mesh.id));
        if (!owner)
            continue;
        skins.push({
            meshId: mesh.id,
            mode: 'joint-angle',
            vertices: Array.from({ length: mesh.forms[0]!.length / 2 }, () => [
                { boneId: owner.id, weight: 1 },
            ]),
        });
    }
    return {
        ...doc,
        authoring: { ...a, skins, bones: a.bones.map((b) => ({ ...b, drawableIds: [] })) },
    };
}
