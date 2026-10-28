import type { EditorDocument } from '../../model/src/document';
export function lowerUnaryOffscreens(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.parts?.length)
        return null;
    const parts = a.parts.map((p) => ({ ...p }));
    let changed = false;
    const masks = [...(a.masks ?? [])];
    for (const part of parts) {
        if (part.groupMode !== undefined ||
            !part.offscreen ||
            (part.composite && (part.composite.color !== 'Normal' || part.composite.alpha !== 'Over')))
            continue;
        const descendants = new Set([part.id]);
        let expanded = true;
        while (expanded) {
            expanded = false;
            for (const child of parts)
                if (child.parentId !== null &&
                    descendants.has(child.parentId) &&
                    !descendants.has(child.id)) {
                    descendants.add(child.id);
                    expanded = true;
                }
        }
        const looks = (a.appearances ?? []).filter((v) => v.partId !== null && descendants.has(v.partId));
        const ownForms = a.partForms?.find((f) => f.partId === part.id);
        const advanced = parts.some((p) => descendants.has(p.id) &&
            p.composite &&
            (p.composite.color !== 'Normal' || p.composite.alpha !== 'Over')) || looks.some((v) => v.blend !== 'normal');
        const anyMask = parts.some((p) => descendants.has(p.id) && p.composite?.maskedBy?.length);
        const nested = part.parentId !== null && parts.some((p) => p.id === part.parentId && p.offscreen);
        const ownMask = part.composite?.maskedBy;
        const childMask = parts.some((p) => p.id !== part.id && descendants.has(p.id) && p.composite?.maskedBy?.length);
        if (a.parts.filter((p) => p.offscreen && p.composite?.maskedBy?.length).length > 1 &&
            looks.length === 1 &&
            !advanced &&
            !childMask &&
            ownMask?.length &&
            !masks.some((m) => m.meshId === looks[0]!.meshId)) {
            masks.push({
                meshId: looks[0]!.meshId,
                maskedBy: [...ownMask],
                invert: part.composite?.invertMask ?? false,
                culling: false,
            });
            if (ownForms)
                part.opacity = 1;
            part.offscreen = false;
            delete part.composite;
            changed = true;
            continue;
        }
        const meshes = looks.map((look) => doc.meshes.find((m) => m.id === look.meshId)!);
        const boxes = meshes.map((mesh) => {
            if (mesh.parentId !== null ||
                a.nativeCascade?.bindings.some((b) => b.meshId === mesh.id) ||
                a.skins?.some((v) => v.meshId === mesh.id) ||
                a.bones.some((b) => b.drawableIds.includes(mesh.id)) ||
                a.warps?.some((w) => w.meshIds.includes(mesh.id)) ||
                a.glues?.some((g) => g.meshA === mesh.id || g.meshB === mesh.id))
                return null;
            let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
            for (const form of mesh.forms)
                for (let i = 0; i < form.length; i += 2) {
                    left = Math.min(left, form[i]!);
                    right = Math.max(right, form[i]!);
                    bottom = Math.min(bottom, form[i + 1]!);
                    top = Math.max(top, form[i + 1]!);
                }
            return { left, right, bottom, top };
        });
        const disjoint = boxes.length > 1 &&
            boxes.every((box, i) => box !== null &&
                boxes
                    .slice(i + 1)
                    .every((other) => other !== null &&
                    (box.right < other.left ||
                        other.right < box.left ||
                        box.top < other.bottom ||
                        other.top < box.bottom)));
        if (nested && (looks.length === 1 || disjoint) && !advanced && !anyMask) {
            if (ownForms)
                part.opacity = 1;
            part.offscreen = false;
            changed = true;
            continue;
        }
        if (part.composite?.maskedBy?.length)
            continue;
        if (part.composite?.maskedBy?.length)
            continue;
        const frontier: string[] = [];
        let hasDrawable = false;
        const visit = (id: string) => {
            if (a.appearances?.some((v) => v.partId === id))
                hasDrawable = true;
            for (const child of parts.filter((p) => p.parentId === id)) {
                if (child.offscreen)
                    frontier.push(child.id);
                else
                    visit(child.id);
            }
        };
        visit(part.id);
        if (!hasDrawable && frontier.length === 1) {
            if (ownForms)
                part.opacity = 1;
            part.offscreen = false;
            changed = true;
        }
    }
    return changed ? { ...doc, authoring: { ...a, parts, masks } } : null;
}
