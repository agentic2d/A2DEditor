import type { EditorDocument } from '../../model/src/document';
import { createGrid } from '../../model/src/grid';
import { apply } from '../../model/src/transform';
import { gridCorners, samplePositions } from './grid';
import { boneDeformerId, boneMatrices, skinMatrix } from './skeleton';
import type { DeformerWorld } from './deformer-cascade';
type Pose = Readonly<Record<string, number>>;
function angleAxes(doc: EditorDocument, drivers: Set<string>, budget: number, anchor: Pose = {}) {
    const parameters = doc.parameters.filter((p) => drivers.has(p.id));
    let step = 4;
    for (;;) {
        const axes = parameters.map((p) => {
            const segments = Math.min(128, Math.max(1, Math.ceil((p.max - p.min) / step)));
            const keys = new Set([p.min, p.max, p.defaultValue, Math.min(p.max, Math.max(p.min, 0))].map(Math.fround));
            if (anchor[p.id] !== undefined)
                keys.add(Math.fround(anchor[p.id]!));
            for (let i = 1; i < segments; i++)
                keys.add(Math.fround(p.min + ((p.max - p.min) * i) / segments));
            return { parameterId: p.id, keys: [...keys].sort((a, b) => a - b) };
        });
        if (axes.reduce((n, a) => n * a.keys.length, 1) <= budget ||
            parameters.every((p) => p.max - p.min <= step))
            return axes;
        step *= 1.25;
    }
}
export function canvasSkin(doc: EditorDocument, meshId: string, parentAt: (id: string, pose: Pose) => DeformerWorld) {
    const a = doc.authoring;
    if (!a?.bones.length || a.skeletonEnabled === false)
        return;
    const binding = a.nativeCascade?.bindings.find((b) => b.meshId === meshId);
    if (!binding)
        return;
    const skin = a.skins?.find((s) => s.meshId === meshId);
    const ids = new Set(skin
        ? skin.vertices.flatMap((v) => v.filter((w) => w.weight > 0).map((w) => w.boneId))
        : a.bones.filter((b) => b.drawableIds.includes(meshId)).map((b) => b.id));
    if (!ids.size)
        return;
    const nodes = new Map(a.nativeCascade!.deformers.map((node) => [node.id, node]));
    const parents = new Set<string>();
    for (let id = binding.parentId; id; id = nodes.get(id)!.parentId)
        parents.add(id);
    const owned = new Set(a.bones.filter((b) => parents.has(boneDeformerId(b, nodes) ?? '')).map((b) => b.id));
    if ([...ids].every((id) => owned.has(id)))
        return;
    const drivers = new Set<string>();
    for (const id of ids) {
        const bone = a.bones.find((b) => b.id === id)!;
        if (owned.has(id))
            continue;
        drivers.add(bone.parameterId);
        if (bone.parentId)
            ids.add(bone.parentId);
    }
    const mesh = doc.meshes.find((m) => m.id === meshId)!;
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const neutral = { ...defaults };
    for (const id of drivers)
        neutral[id] = 0;
    const rest = samplePositions(mesh.grid, mesh.forms, { ...defaults, ...binding.skinPose }) ?? mesh.forms[0]!;
    const parent = (pose: Pose) => (binding.parentId ? parentAt(binding.parentId, pose) : undefined);
    const base = parent(neutral);
    const budget = Math.min(4096, Math.floor(65536 / mesh.grid.cellCount), Math.floor(6000000 / ((200 + 24 * rest.length) * mesh.grid.cellCount)));
    const axes = angleAxes(doc, drivers, budget, binding.skinPose);
    const cache = new Map<number, Float32Array>();
    function compute(pose: Pose) {
        const matrices = boneMatrices(doc, pose, owned);
        const frame = parent(pose);
        const delta = new Float32Array(rest.length);
        for (let i = 0; i < rest.length; i += 2) {
            if (skin && !skin.vertices[i / 2]!.length)
                continue;
            const u = rest[i]!, v = rest[i + 1]!;
            const [x, y] = base?.apply(u, v) ?? [u, v];
            const [tx, ty] = apply(skinMatrix(doc, meshId, i / 2, matrices, pose), x, -y);
            let point = frame?.inverse?.(tx, -ty, [u, v], true);
            if (frame && point && !point.converged)
                point = frame.inverse?.(tx, -ty, [0.5, 0.5], true);
            if (frame &&
                (!point || !(point.residual <= 0.0001 * Math.max(1, Math.abs(tx), Math.abs(ty)))))
                throw new RangeError('Cannot invert skinned mesh parent for ' + meshId);
            delta[i] = (point?.local[0] ?? tx) - u;
            delta[i + 1] = (point?.local[1] ?? -ty) - v;
        }
        return delta;
    }
    const grid = axes.reduce((n, a) => n * a.keys.length, 1) <= 4096 ? createGrid(axes) : null;
    function sample(values: Pose) {
        if (!grid)
            return compute({
                ...defaults,
                ...Object.fromEntries(axes.map((a) => [a.parameterId, values[a.parameterId] ?? defaults[a.parameterId]!])),
            });
        const result = new Float32Array(rest.length);
        for (const corner of gridCorners(grid, { ...defaults, ...values })!) {
            let delta = cache.get(corner.linearIndex);
            if (!delta) {
                const pose = { ...defaults };
                let index = corner.linearIndex;
                for (const axis of axes) {
                    pose[axis.parameterId] = axis.keys[index % axis.keys.length]!;
                    index = Math.floor(index / axis.keys.length);
                }
                delta = compute(pose);
                cache.set(corner.linearIndex, delta);
            }
            for (let i = 0; i < result.length; i++)
                result[i] = result[i]! + corner.weight * delta[i]!;
        }
        return result;
    }
    return { axes, sample };
}
