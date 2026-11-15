import { preserveWarpMeshes } from './preserve-warp-meshes';
import { warpBrushHoverWeights } from './warp-brush-hover';
import type { EditorDocument } from '../../model/src/document';
import { exact, object, number, text } from './commands/schema';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigWorlds, evaluateNativeRigNodes, } from '../../eval/src/native-rig-geometry';
import { previewNativeWarpBrush } from './native-warp-brush';
import { parseNativeFormCommand, applyNativeFormCommand } from './native-form-tool';
export function previewWorldWarpBrush(doc: EditorDocument, input: unknown) {
    return prepareWorldWarpBrush(doc, input);
}
export function worldWarpHover(doc: EditorDocument, input: unknown) {
    let result: {
        points: number[];
        weights: number[];
    } | undefined;
    prepareWorldWarpBrush(doc, input, (points, weights) => {
        result = { points, weights };
    });
    return result!;
}
function prepareWorldWarpBrush(doc: EditorDocument, input: unknown, hover?: (points: number[], weights: number[]) => void): {
    command: ReturnType<typeof parseNativeFormCommand>;
    commands: (ReturnType<typeof parseNativeFormCommand> | ReturnType<typeof preserveWarpMeshes>['commands'][number])[];
    document: EditorDocument;
    report: Record<string, unknown>;
} {
    exact(input, [
        'targetId',
        'coordinate',
        'parameters',
        'tip',
        'strength',
        'samples',
        'connected',
        'brushAction',
        'shrink',
        'vertices',
        'smooth',
        'sampleSmooth',
        'preserveChildren',
        'samplePreserveChildren',
    ]);
    if (input.preserveChildren !== undefined && typeof input.preserveChildren !== 'boolean')
        throw new RangeError('Expected preserveChildren boolean');
    let preserveChildren = input.preserveChildren === true;
    if (input.samplePreserveChildren !== undefined) {
        if (input.preserveChildren !== undefined ||
            !Array.isArray(input.samples) ||
            !Array.isArray(input.samplePreserveChildren) ||
            input.samplePreserveChildren.length !== input.samples.length ||
            input.samplePreserveChildren.some((value) => typeof value !== 'boolean'))
            throw new RangeError('Expected one preserveChildren boolean per sample, without scalar flag');
        preserveChildren =
            (input.brushAction ?? 'PULL') === 'PULL'
                ? input.samplePreserveChildren.at(-1) === true
                : input.samplePreserveChildren.some(Boolean);
    }
    if (!object(input.parameters))
        throw new RangeError('Explicit world pose required');
    const pose: Record<string, number> = {};
    for (const [id, value] of Object.entries(input.parameters)) {
        const parameter = doc.parameters.find((p) => p.id === id), n = number(value);
        if (!parameter || n < parameter.min || n > parameter.max)
            throw new RangeError('Invalid world pose');
        pose[id] = n;
    }
    const id = text(input.targetId), graph = doc.authoring?.nativeCascade;
    const node = graph?.deformers.find((item) => item.id === id);
    if (!graph || !node || node.type !== 'warp')
        throw new RangeError('World Warp target required');
    const probe = parseNativeFormCommand({
        type: 'native_cascade.form',
        targetId: id,
        coordinate: input.coordinate,
        form: {},
    });
    const cell = node.grid.cells.find((form) => JSON.stringify(form.coordinate) === JSON.stringify(probe.coordinate))!;
    if (!cell)
        throw new RangeError('Exact native cell required');
    if (node.geometryOverrides?.controlPoints !== undefined || !cell.form.controlPoints)
        throw new RangeError('Clear pending Warp geometry');
    if (node.grid.axes.length !== probe.coordinate.length)
        throw new RangeError('Exact native coordinate required');
    node.grid.axes.forEach((axis, index) => {
        pose[axis.parameterId] = axis.keys[probe.coordinate[index]!]!;
    });
    const rig = documentCascadeRig(doc, pose)!;
    const evaluated = evaluateNativeRigNodes(rig, pose).nodes.find((item) => item.id === id);
    if (!evaluated ||
        evaluated.type !== 'warp' ||
        evaluated.controlPoints.some((value, index) => Math.abs(value - localValue(index)) > 1e-6))
        throw new RangeError('World Warp requires unblended exact geometry');
    function localValue(index: number) {
        return cell.form.controlPoints![index]!;
    }
    const parent = node.parentId
        ? evaluateNativeRigWorlds(rig, pose).worlds.get(node.parentId)
        : undefined;
    if (node.parentId && !parent?.inverse)
        throw new RangeError('World Warp parent inverse unavailable');
    const local = cell.form.controlPoints;
    if (local.length / 2 > 256)
        throw new RangeError('World Warp target budget is 256 control points');
    const world: number[] = [];
    for (let i = 0; i < local.length; i += 2) {
        const p = parent ? parent.apply(local[i]!, local[i + 1]!) : [local[i]!, local[i + 1]!];
        world.push(p[0]!, -p[1]!);
    }
    if (hover) {
        if (!object(input.tip) || !Array.isArray(input.samples) || !Array.isArray(input.samples[0]))
            throw new RangeError('Invalid hover');
        const weights = warpBrushHoverWeights(world, node.rows!, node.columns!, id, input.samples[0], input.tip as {
            radius: number;
        }, number(input.strength), input.connected === true, input.vertices as number[] | undefined);
        hover(world, weights);
        return {
            command: probe,
            commands: [probe],
            document: doc,
            report: { canCommit: false, maxResidual: 0, inverseSolved: false },
        };
    }
    const adapter: EditorDocument = {
        ...doc,
        authoring: {
            ...doc.authoring!,
            nativeCascade: {
                ...graph,
                deformers: graph.deformers.map((item) => item.id === id
                    ? {
                        ...item,
                        parentId: null,
                        grid: {
                            ...item.grid,
                            cells: item.grid.cells.map((form) => form === cell
                                ? { ...form, form: { ...form.form, controlPoints: world } }
                                : form),
                        },
                    }
                    : item),
            },
        },
    };
    const request = { ...input };
    delete request.parameters;
    delete request.preserveChildren;
    delete request.samplePreserveChildren;
    let maxResidual = 0;
    const ticks = new Map<number, ReturnType<typeof parseNativeFormCommand>>();
    const needsTicks = (input.samplePreserveChildren as boolean[] | undefined)?.some(Boolean) || preserveChildren;
    const brushed = previewNativeWarpBrush(adapter, request, needsTicks && input.sampleSmooth !== undefined
        ? (tick, index) => ticks.set(index, restore(tick.form.controlPoints!))
        : undefined);
    if (!brushed.report.canCommit)
        throw new RangeError('World Warp brush has no safe edit');
    function restore(points: readonly number[]) {
        const restored = [...local];
        maxResidual = 0;
        for (let i = 0; i < points.length; i += 2) {
            if (points[i] === Math.fround(world[i]!) && points[i + 1] === Math.fround(world[i + 1]!))
                continue;
            const inverse = parent?.inverse?.(points[i]!, -points[i + 1]!, [local[i]!, local[i + 1]!], true);
            if (parent && (!inverse?.converged || !inverse.local.every(Number.isFinite)))
                throw new RangeError('World Warp inverse failed');
            const p = inverse?.local ?? [points[i]!, -points[i + 1]!];
            const checked = parent ? parent.apply(p[0]!, p[1]!) : p;
            maxResidual = Math.max(maxResidual, Math.hypot(checked[0]! - points[i]!, checked[1]! + points[i + 1]!));
            restored[i] = p[0]!;
            restored[i + 1] = p[1]!;
        }
        if (maxResidual > 3e-5)
            throw new RangeError('World Warp inverse residual');
        const command = parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId: id,
            coordinate: probe.coordinate,
            form: { ...cell.form, controlPoints: restored },
        });
        return command;
    }
    const command = restore(brushed.command.form.controlPoints!);
    if (command.form.controlPoints!.every((value, index) => value === local[index]))
        throw new RangeError('World Warp brush has no affected points');
    let changed = applyNativeFormCommand(doc, command);
    const accumulated = new Map<string, ReturnType<typeof preserveWarpMeshes>['commands'][number]>();
    const flags = (input.samplePreserveChildren as boolean[] | undefined) ??
        (input.samples as unknown[]).map(() => preserveChildren);
    if (flags.some(Boolean)) {
        let working = doc;
        for (let index = 1; index < flags.length; index++) {
            const prefix = index === flags.length - 1
                ? command
                : (ticks.get(index) ??
                    restore(previewNativeWarpBrush(adapter, {
                        ...request,
                        samples: [(input.samples as unknown[])[0], (input.samples as unknown[])[index]],
                    }).command.form.controlPoints!));
            const deform = (input.brushAction ?? 'PULL') === 'PULL' &&
                !(Array.isArray(input.sampleSmooth) ? input.sampleSmooth[index] : input.smooth === true);
            if (deform) {
                working = doc;
                accumulated.clear();
            }
            let after = applyNativeFormCommand(working, prefix);
            if (flags[index]) {
                const compensation = preserveWarpMeshes(working, after, id, pose);
                for (const entry of compensation.commands) {
                    const key = entry.type === 'mesh.put'
                        ? entry.mesh.id
                        : JSON.stringify([entry.targetId, entry.coordinate]);
                    accumulated.set(key, entry);
                }
                after = compensation.document;
            }
            working = after;
        }
        changed = working;
    }
    if ((input.brushAction === 'SMOOTH' ||
        input.brushAction === 'INFLATE' ||
        (input.smooth === true && input.sampleSmooth === undefined)) &&
        flags.some(Boolean)) {
        changed = applyNativeFormCommand(doc, command);
        const compensation = preserveWarpMeshes(doc, changed, id, pose);
        changed = compensation.document;
        accumulated.clear();
        for (const entry of compensation.commands) {
            const key = entry.type === 'mesh.put'
                ? entry.mesh.id
                : JSON.stringify([entry.targetId, entry.coordinate]);
            accumulated.set(key, entry);
        }
    }
    const preserved = { document: changed, commands: [...accumulated.values()] };
    return {
        command,
        commands: [command, ...preserved.commands],
        document: preserved.document,
        report: {
            ...brushed.report,
            coordinateSpace: 'evaluated-world',
            maxResidual,
            inverseSolved: true,
            preserveChildren,
        },
    };
}
