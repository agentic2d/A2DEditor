import type { EditorDocument } from '../../model/src/document';
import { lowerSimilarityWarps } from './native-warp-similarity';
import { lowerStyledSkin } from './native-styled-skin';
import { lowerMixedSkin } from './native-mixed-skin';
import { lowerLinearSkin } from './native-linear-skin';
import { lowerJointAngleSkin } from './native-joint-angle-skin';
export function lowerDynamicSkinWarp(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.skins?.length || !a.warps?.length || a.swings?.length)
        return null;
    if (!lowerSimilarityWarps({ ...doc, authoring: { ...a, bones: [], skins: [] } }))
        return null;
    const input = { ...doc, authoring: { ...a, warps: [] } };
    const lowered = lowerStyledSkin(input) ??
        lowerMixedSkin(input) ??
        lowerLinearSkin(input) ??
        lowerJointAngleSkin(input);
    if (!lowered || lowered.authoring?.bones.length || lowered.authoring?.skins?.length)
        return null;
    const owners = new Map(doc.meshes.map((m) => [m.id, m.id]));
    for (const glue of lowered.authoring!.glues ?? []) {
        const owner = owners.get(glue.meshA);
        if (doc.meshes.some((m) => m.id === glue.meshB))
            continue;
        if (!owner || owners.has(glue.meshB))
            return null;
        owners.set(glue.meshB, owner);
    }
    return {
        ...lowered,
        authoring: {
            ...lowered.authoring!,
            warps: a.warps.map((warp) => ({
                ...warp,
                meshIds: lowered.meshes
                    .filter((m) => warp.meshIds.includes(owners.get(m.id) ?? m.id))
                    .map((m) => m.id),
            })),
        },
    };
}
