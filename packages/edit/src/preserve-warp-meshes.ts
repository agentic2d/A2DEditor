import { applyNativeFormCommand, type NativeFormCommand } from './native-form-tool';
import type { EditorDocument } from '../../model/src/document';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateDocument } from '../../eval/src/document';
export function preserveWarpMeshes(before: EditorDocument, after: EditorDocument, targetId: string, parameters: Readonly<Record<string, number>>) {
    const graph = before.authoring!.nativeCascade!;
    const target = graph.deformers.find((node) => node.id === targetId)!;
    const children = graph.deformers.filter((node) => node.parentId === targetId);
    const keyed = target.grid.axes.length > 0;
    const key = Object.fromEntries(target.grid.axes.map((axis) => {
        const value = parameters[axis.parameterId];
        if (value === undefined || !axis.keys.includes(value))
            throw new RangeError('Preserve requires exact parent keys');
        return [axis.parameterId, value];
    }));
    const descendants = new Set([targetId]);
    for (let i = 0; i < graph.deformers.length; i++)
        for (const node of graph.deformers)
            if (node.parentId && descendants.has(node.parentId))
                descendants.add(node.id);
    if (graph.deformers.some((node) => descendants.has(node.id) && node.blendShapes?.length))
        throw new RangeError('Preserve target/descendant blend geometry unsupported');
    const seen = new Set<string>();
    let ancestorId = target.parentId;
    while (ancestorId) {
        if (seen.has(ancestorId))
            throw new RangeError('Preserve ancestor cycle');
        seen.add(ancestorId);
        const ancestor = graph.deformers.find((node) => node.id === ancestorId);
        const next = after.authoring?.nativeCascade?.deformers.find((node) => node.id === ancestorId);
        if (!ancestor || JSON.stringify(ancestor) !== JSON.stringify(next))
            throw new RangeError('Preserve requires unchanged captured ancestors');
        ancestorId = ancestor.parentId;
    }
    const affectedIds = graph.bindings
        .filter((binding) => binding.parentId && descendants.has(binding.parentId))
        .map((binding) => binding.meshId);
    const ids = graph.bindings
        .filter((binding) => binding.parentId === targetId)
        .map((binding) => binding.meshId);
    if (children.reduce((count, child) => count + child.grid.cells.length, 0) > 256 ||
        affectedIds.length > 32)
        throw new RangeError('Preserve descendant budget');
    if (ids.length > 32)
        throw new RangeError('Preserve child mesh budget');
    if (before.authoring?.skins?.some((skin) => affectedIds.includes(skin.meshId)) ||
        before.authoring?.glues?.some((glue) => affectedIds.includes(glue.meshA) || affectedIds.includes(glue.meshB)) ||
        before.authoring?.objectChannelOverrides?.some((override) => override.target.kind === 'mesh' && affectedIds.includes(override.target.id)) ||
        before.authoring?.objectBlendShapes?.some((morph) => morph.target.kind === 'mesh' && affectedIds.includes(morph.target.id)))
        throw new RangeError('Preserve children does not support skin, Glue, morph or overrides');
    const localWorld = (document: EditorDocument) => {
        const rig = documentCascadeRig(document, parameters)!;
        return evaluateNativeRigWorlds({
            ...rig,
            deformers: rig.deformers.map((node) => node.id === targetId ? { ...node, parentId: null } : node),
        }, parameters).worlds.get(targetId)!;
    };
    const oldWorld = localWorld(before);
    const newWorld = localWorld(after);
    const captured = evaluateNativeRigWorlds(documentCascadeRig(before, parameters)!, parameters).worlds.get(targetId)!;
    for (const point of [
        [0, 0],
        [1, 0],
        [0, 1],
    ]) {
        const world = captured.apply(point[0]!, point[1]!);
        const solved = captured.inverse?.(world[0], world[1], [point[0]! + 0.13, point[1]! - 0.17], true);
        if (!solved?.converged ||
            !solved.local.every(Number.isFinite) ||
            Math.hypot(solved.local[0] - point[0]!, solved.local[1] - point[1]!) > 3e-5)
            throw new RangeError('Preserve child singular ancestor mapping');
    }
    if (!newWorld.inverse)
        throw new RangeError('Preserve child inverse unavailable');
    let inspected = 0;
    const commands = before.meshes
        .filter((mesh) => ids.includes(mesh.id))
        .map((mesh) => {
        if (mesh.parentId ||
            (before.authoring?.warps ?? []).some((warp) => warp.meshIds.includes(mesh.id)))
            throw new RangeError('Preserve child has additional deformation');
        if (keyed &&
            (!mesh.grid.axes.length ||
                mesh.grid.axes.some((axis) => key[axis.parameterId] === undefined || !axis.keys.includes(key[axis.parameterId]!))))
            throw new RangeError('Child Mesh axes must match parent destination keys');
        const forms = mesh.forms.map((form, slot) => {
            if (keyed) {
                let index = slot;
                let matches = true;
                for (const axis of mesh.grid.axes) {
                    matches &&= axis.keys[index % axis.keys.length] === key[axis.parameterId];
                    index = Math.floor(index / axis.keys.length);
                }
                if (!matches)
                    return form;
            }
            inspected += form.length / 2;
            if (inspected > 65536)
                throw new RangeError('Preserve child point budget');
            const result = new Float32Array(form.length);
            for (let i = 0; i < form.length; i += 2) {
                const wanted = oldWorld.apply(form[i]!, form[i + 1]!);
                const solved = newWorld.inverse!(wanted[0], wanted[1], [form[i]!, form[i + 1]!], true);
                const checked = newWorld.apply(solved.local[0], solved.local[1]);
                if (!solved.converged ||
                    !solved.local.every(Number.isFinite) ||
                    Math.hypot(checked[0] - wanted[0], checked[1] - wanted[1]) > 3e-5)
                    throw new RangeError('Preserve child inverse residual');
                result[i] = solved.local[0];
                result[i + 1] = solved.local[1];
            }
            return result;
        });
        return { type: 'mesh.put' as const, mesh: { ...mesh, forms } };
    });
    const childCommands: NativeFormCommand[] = [];
    for (const child of children) {
        if (child.geometryOverrides)
            throw new RangeError('Clear child Warp overrides');
        for (const cell of child.grid.cells) {
            if (keyed) {
                if (!child.grid.axes.length ||
                    child.grid.axes.some((axis) => key[axis.parameterId] === undefined || !axis.keys.includes(key[axis.parameterId]!)))
                    throw new RangeError('Child deformer axes must match parent destination keys');
                if (!child.grid.axes.every((axis, index) => axis.keys[cell.coordinate[index]!] === key[axis.parameterId]))
                    continue;
            }
            if (child.type === 'rotation') {
                const origin: readonly [
                    number,
                    number
                ] = [
                    cell.form.origin?.[0] ?? 0,
                    cell.form.origin?.[1] ?? 0,
                ];
                const wanted = oldWorld.apply(origin[0], origin[1]);
                const inverse = newWorld.inverse!(wanted[0], wanted[1], origin, true);
                if (!inverse.converged || !inverse.local.every(Number.isFinite))
                    throw new RangeError('Preserve Rotation origin inverse failed');
                const [x, y] = inverse.local;
                const oldTip = oldWorld.apply(origin[0], origin[1] - 0.1);
                const newOrigin = newWorld.apply(x, y), newTip = newWorld.apply(x, y - 0.1);
                const oldAngle = Math.atan2(oldTip[1] - wanted[1], oldTip[0] - wanted[0]);
                const newAngle = Math.atan2(newTip[1] - newOrigin[1], newTip[0] - newOrigin[0]);
                let delta = ((newAngle - oldAngle) * 180) / Math.PI;
                while (delta > 180)
                    delta -= 360;
                while (delta < -180)
                    delta += 360;
                inspected += 2;
                if (inspected > 65536)
                    throw new RangeError('Preserve child point budget');
                childCommands.push({
                    type: 'native_cascade.form',
                    targetId: child.id,
                    coordinate: [...cell.coordinate],
                    merge: true,
                    form: {
                        ...cell.form,
                        origin: [x, y],
                        angleDegrees: (cell.form.angleDegrees ?? 0) - delta,
                    },
                });
                continue;
            }
            const points = cell.form.controlPoints;
            if (!points)
                throw new RangeError('Missing child Warp controls');
            inspected += points.length / 2;
            if (inspected > 65536)
                throw new RangeError('Preserve child point budget');
            const remapped: number[] = [];
            for (let i = 0; i < points.length; i += 2) {
                const wanted = oldWorld.apply(points[i]!, points[i + 1]!);
                const solved = newWorld.inverse!(wanted[0], wanted[1], [points[i]!, points[i + 1]!], true);
                const checked = newWorld.apply(solved.local[0], solved.local[1]);
                if (!solved.converged ||
                    !solved.local.every(Number.isFinite) ||
                    Math.hypot(checked[0] - wanted[0], checked[1] - wanted[1]) > 3e-5)
                    throw new RangeError('Preserve child Warp inverse residual');
                remapped.push(...solved.local);
            }
            childCommands.push({
                type: 'native_cascade.form',
                targetId: child.id,
                coordinate: [...cell.coordinate],
                merge: true,
                form: { ...cell.form, controlPoints: remapped },
            });
        }
    }
    let compensated = after;
    for (const command of childCommands)
        compensated = applyNativeFormCommand(compensated, command);
    const document = {
        ...compensated,
        meshes: after.meshes.map((mesh) => commands.find((command) => command.mesh.id === mesh.id)?.mesh ?? mesh),
    };
    const oldPositions = evaluateDocument(before, parameters), newPositions = evaluateDocument(document, parameters);
    for (const id of affectedIds) {
        const old = oldPositions.find((mesh) => mesh.id === id)!.positions;
        const next = newPositions.find((mesh) => mesh.id === id)!.positions;
        if (old.some((value, index) => Math.abs(value - next[index]!) > 3e-5))
            throw new RangeError('Preserve displayed child residual');
    }
    for (const child of children)
        for (const cell of child.grid.cells) {
            if (keyed) {
                if (!child.grid.axes.length ||
                    child.grid.axes.some((axis) => key[axis.parameterId] === undefined || !axis.keys.includes(key[axis.parameterId]!)))
                    throw new RangeError('Child deformer axes must match parent destination keys');
                if (!child.grid.axes.every((axis, index) => axis.keys[cell.coordinate[index]!] === key[axis.parameterId]))
                    continue;
            }
            const pose = { ...parameters };
            child.grid.axes.forEach((axis, index) => {
                pose[axis.parameterId] = axis.keys[cell.coordinate[index]!]!;
            });
            const prior = evaluateDocument(before, pose), next = evaluateDocument(document, pose);
            for (const id of affectedIds) {
                const a = prior.find((mesh) => mesh.id === id)!.positions, b = next.find((mesh) => mesh.id === id)!.positions;
                if (a.some((value, index) => Math.abs(value - b[index]!) > 3e-5))
                    throw new RangeError('Preserve keyed descendant residual');
            }
        }
    return { document, commands: [...commands, ...childCommands] };
}
