import { validateDocument, type EditorDocument } from '../../model/src/document';
import { createGrid } from '../../model/src/grid';
import { evaluateDocument } from '../../eval/src/document';
export interface BakeAxis {
    parameterId: string;
    keys: readonly number[];
}
export function bakeRig(doc: EditorDocument, meshIds: readonly string[], axes: readonly BakeAxis[]): EditorDocument {
    validateDocument(doc);
    if (!meshIds.length ||
        meshIds.length > 256 ||
        new Set(meshIds).size !== meshIds.length ||
        axes.length > 4)
        throw new RangeError('Invalid rig bake selection');
    const ids = new Set(meshIds), grid = createGrid(axes);
    if (grid.cellCount > 256 || grid.axes.some((a) => a.keys.length > 32))
        throw new RangeError('Bake keyform budget');
    for (const a of grid.axes) {
        const p = doc.parameters.find((p) => p.id === a.parameterId);
        if (!p || a.keys.some((k) => k < p.min || k > p.max))
            throw new RangeError('Invalid bake axis range');
    }
    const selected = meshIds.map((id) => {
        const m = doc.meshes.find((m) => m.id === id);
        if (!m)
            throw new RangeError('Missing bake mesh');
        return m;
    });
    const requireParameter = (id: string) => {
        if (!grid.axes.some((a) => a.parameterId === id))
            throw new RangeError(`Missing dependent bake axis: ${id}`);
    };
    for (const mesh of selected) {
        for (const axis of mesh.grid.axes) {
            const target = grid.axes.find((a) => a.parameterId === axis.parameterId);
            if (!target || Array.from(axis.keys).some((k) => !Array.from(target.keys).includes(k)))
                throw new RangeError('Bake must preserve every existing key');
        }
        let parent = mesh.parentId;
        while (parent !== null) {
            const r = doc.rotations.find((r) => r.id === parent)!;
            if (r.angleParameterId !== null)
                requireParameter(r.angleParameterId);
            parent = r.parentId;
        }
        const skin = doc.authoring?.skins?.find((s) => s.meshId === mesh.id);
        const bones = new Set([
            ...(skin?.vertices.flatMap((ws) => ws.map((w) => w.boneId)) ?? []),
            ...(doc.authoring?.bones.filter((b) => b.drawableIds.includes(mesh.id)).map((b) => b.id) ??
                []),
        ]);
        for (const id of bones) {
            let bone = doc.authoring!.bones.find((b) => b.id === id);
            while (bone) {
                requireParameter(bone.parameterId);
                bone = doc.authoring!.bones.find((b) => b.id === bone!.parentId);
            }
        }
    }
    if (selected.reduce((n, m) => n + m.forms[0]!.length, 0) * grid.cellCount > 4000000 ||
        doc.meshes.reduce((n, m) => n + m.forms[0]!.length, 0) * grid.cellCount > 8000000)
        throw new RangeError('Rig bake work budget');
    const forms = new Map(meshIds.map((id) => [id, [] as Float32Array[]]));
    for (let key = 0; key < grid.cellCount; key++) {
        let index = key;
        const pose: Record<string, number> = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
        for (const axis of grid.axes) {
            pose[axis.parameterId] = axis.keys[index % axis.keys.length]!;
            index = Math.floor(index / axis.keys.length);
        }
        const evaluated = evaluateDocument(doc, pose);
        for (const id of meshIds) {
            const m = evaluated.find((m) => m.id === id);
            if (!m)
                throw new RangeError('Bake pose hides a selected mesh');
            forms.get(id)!.push(Float32Array.from(m.positions));
        }
    }
    const result: EditorDocument = {
        ...doc,
        meshes: doc.meshes.map((m) => ids.has(m.id) ? { ...m, parentId: null, grid, forms: forms.get(m.id)! } : m),
        ...(doc.authoring
            ? {
                authoring: {
                    ...doc.authoring,
                    bones: doc.authoring.bones.map((b) => ({
                        ...b,
                        drawableIds: b.drawableIds.filter((id) => !ids.has(id)),
                    })),
                    ...(doc.authoring.skins
                        ? { skins: doc.authoring.skins.filter((s) => !ids.has(s.meshId)) }
                        : {}),
                },
            }
            : {}),
    };
    validateDocument(result);
    return result;
}
