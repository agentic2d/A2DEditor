import { samplePositions } from '../../eval/src/grid';
import type { EditorDocument } from '../../model/src/document';
import { createGrid } from '../../model/src/grid';
export function addMeshKeyAxis(doc: EditorDocument, meshId: string, parameterId: string) {
    const mesh = doc.meshes.find((mesh) => mesh.id === meshId), parameter = doc.parameters.find((p) => p.id === parameterId);
    if (!mesh || !parameter || parameter.kind === 'blend_shape')
        throw new RangeError('Normal parameter and mesh required');
    if (mesh.grid.axes.some((axis) => axis.parameterId === parameterId))
        throw new RangeError('Axis already exists');
    if (mesh.grid.axes.length >= 4)
        throw new RangeError('Mesh axis budget');
    const keys = [...new Set([parameter.min, parameter.defaultValue, parameter.max])].sort((a, b) => a - b);
    if (keys.length < 2)
        throw new RangeError('Two distinct keys required');
    const grid = createGrid([
        ...mesh.grid.axes.map((axis) => ({ parameterId: axis.parameterId, keys: [...axis.keys] })),
        { parameterId, keys },
    ]);
    if (grid.cellCount > 256 || grid.cellCount * mesh.forms[0]!.length > 4000000)
        throw new RangeError('Mesh keyform budget');
    const forms = keys.flatMap(() => mesh.forms.map((form) => new Float32Array(form)));
    return { type: 'mesh.put' as const, mesh: { ...mesh, grid, forms } };
}
export function resampleMeshAxis(doc: EditorDocument, meshId: string, parameterId: string, keys: readonly number[]) {
    const mesh = doc.meshes.find((mesh) => mesh.id === meshId), p = doc.parameters.find((p) => p.id === parameterId);
    const axis = mesh?.grid.axes.find((axis) => axis.parameterId === parameterId);
    if (!mesh || !p || !axis)
        throw new RangeError('Existing mesh axis required');
    if (!keys.length ||
        keys.some((key) => !Number.isFinite(key) ||
            key < p.min ||
            key > p.max ||
            key < axis.keys[0]! ||
            key > axis.keys.at(-1)!))
        throw new RangeError('Keys outside authored range');
    const grid = createGrid(mesh.grid.axes.map((a) => ({
        parameterId: a.parameterId,
        keys: a.parameterId === parameterId ? keys : [...a.keys],
    })));
    if (grid.cellCount > 256 || grid.cellCount * mesh.forms[0]!.length > 4000000)
        throw new RangeError('Mesh keyform budget');
    const forms = Array.from({ length: grid.cellCount }, (_, linear) => {
        let index = linear;
        const pose: Record<string, number> = {};
        for (const a of grid.axes) {
            pose[a.parameterId] = a.keys[index % a.keys.length]!;
            index = Math.floor(index / a.keys.length);
        }
        const sampled = samplePositions(mesh.grid, mesh.forms, pose);
        if (!sampled)
            throw new RangeError('Uncovered key coordinate');
        return sampled;
    });
    return { type: 'mesh.put' as const, mesh: { ...mesh, grid, forms } };
}
export function previewMeshAxisResample(doc: EditorDocument, meshId: string, parameterId: string, keys: readonly number[]) {
    const command = resampleMeshAxis(doc, meshId, parameterId, keys);
    const original = doc.meshes.find((mesh) => mesh.id === meshId)!;
    const axisIndex = original.grid.axes.findIndex((axis) => axis.parameterId === parameterId);
    const oldKeys = [...original.grid.axes[axisIndex]!.keys];
    const newKeys = [...command.mesh.grid.axes[axisIndex]!.keys];
    const axes = original.grid.axes.map((axis, index) => index === axisIndex ? [...new Set([...oldKeys, ...newKeys])] : [...axis.keys]);
    let maxDisplacement = 0;
    let checkedPoses = 0;
    const values: Record<string, number> = {};
    const visit = (axis: number) => {
        if (axis < axes.length) {
            for (const key of axes[axis]!) {
                values[original.grid.axes[axis]!.parameterId] = key;
                visit(axis + 1);
            }
            return;
        }
        checkedPoses++;
        const before = samplePositions(original.grid, original.forms, values)!;
        const after = samplePositions(command.mesh.grid, command.mesh.forms, values)!;
        for (let i = 0; i < before.length; i += 2) {
            maxDisplacement = Math.max(maxDisplacement, Math.hypot(before[i]! - after[i]!, before[i + 1]! - after[i + 1]!));
        }
    };
    visit(0);
    return {
        command,
        maxDisplacement,
        checkedPoses,
        removedKeys: oldKeys.filter((key) => !newKeys.includes(key)),
        oldSlots: original.grid.cellCount,
        newSlots: command.mesh.grid.cellCount,
    };
}
