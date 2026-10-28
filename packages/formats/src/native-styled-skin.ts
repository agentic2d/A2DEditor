import type { EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import { lowerMixedSkin } from './native-mixed-skin';
import { lowerLinearSkin } from './native-linear-skin';
import { lowerJointAngleSkin } from './native-joint-angle-skin';
export function lowerStyledSkin(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.skins?.length ||
        a.warps?.length ||
        a.swings?.length ||
        a.bones.some((b) => b.drawableIds.length))
        return null;
    const hasStyle = a.layers.length ||
        a.parts?.length ||
        a.masks?.length ||
        a.appearances?.length ||
        a.appearanceForms?.length ||
        a.glues?.length;
    if (!hasStyle)
        return null;
    const input = {
        ...doc,
        authoring: {
            ...a,
            layers: [],
            parts: [],
            masks: [],
            appearances: [],
            appearanceForms: [],
            glues: [],
        },
    };
    const geometry = lowerMixedSkin(input) ?? lowerLinearSkin(input) ?? lowerJointAngleSkin(input);
    if (!geometry)
        return null;
    const originals = new Set(doc.meshes.map((m) => m.id));
    const candidate: EditorDocument = {
        ...geometry,
        meshes: geometry.meshes.map((m) => originals.has(m.id) ? m : { ...m, indices: Uint16Array.of(0, 0, 0) }),
        authoring: {
            ...a,
            bones: geometry.authoring!.bones,
            skins: geometry.authoring!.skins,
            chains: [],
            layers: [...a.layers, ...geometry.authoring!.layers],
            glues: [...(geometry.authoring!.glues ?? []), ...(a.glues ?? [])],
        },
    };
    try {
        validateDocument(candidate);
        return candidate;
    }
    catch {
        return null;
    }
}
