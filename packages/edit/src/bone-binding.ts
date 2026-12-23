import type { EditorDocument } from '../../model/src/document';
export interface BoneBindingEdit {
    boneId: string | null;
    meshIds: readonly string[];
    replaceList?: boolean;
}
export function prepareBoneBinding(doc: EditorDocument, { boneId, meshIds, replaceList }: BoneBindingEdit) {
    const a = doc.authoring;
    if (!a || (boneId !== null && !a.bones.some((b) => b.id === boneId)))
        throw new RangeError('Missing bone');
    const chosen = new Set(meshIds);
    if (doc.meshes.filter((m) => chosen.has(m.id)).length !== chosen.size)
        throw new RangeError('Missing mesh');
    const affected = new Set<string>();
    const skins = a.skins?.filter((s) => {
        if (!chosen.has(s.meshId))
            return true;
        affected.add(s.meshId);
        return false;
    });
    const bones = a.bones.map((b) => {
        const drawableIds = b.id === boneId
            ? replaceList
                ? [...chosen]
                : [...new Set([...b.drawableIds, ...chosen])]
            : b.drawableIds.filter((id) => {
                if (!chosen.has(id))
                    return true;
                affected.add(id);
                return false;
            });
        return b.drawableIds.length === drawableIds.length &&
            b.drawableIds.every((id) => drawableIds.includes(id))
            ? b
            : { ...b, drawableIds };
    });
    const changed = bones.some((b, i) => b !== a.bones[i]) || skins?.length !== a.skins?.length;
    return {
        affected: meshIds.filter((id) => affected.has(id)),
        document: changed ? { ...doc, authoring: { ...a, bones, ...(skins ? { skins } : {}) } } : doc,
    };
}
