import { isMeshBrushKey } from './canvas-brush-pose';
import { inflateBrushOffset } from './brush-inflate';
import { connectedSurfaceDistances } from './brush-surfaces';
import { brushFalloff } from './brush-falloff';
import { moveVerticesAcrossMeshes } from './multi-vertex';
import type { EditorDocument } from '../../model/src/document';
import { evaluateDocument } from '../../eval/src/document';
import { exact, number, object, text } from './commands/schema';
import { vector } from './region-geometry';
import { sweptBrushWeight } from './brush-sweep';
import { brushPointSeed } from './brush-seed';
import { expandWeldTargets } from './weld-targets';
import type { MeshVertexTarget } from './multi-vertex';
export class EmptyWorldBrushStep extends RangeError {
}
export function previewWorldPullBrush(doc: EditorDocument, input: unknown): ReturnType<typeof previewWorldBrushSegment> & {
    commands: ReturnType<typeof previewWorldBrushSegment>['command'][];
} {
    if (!object(input))
        throw new RangeError('Expected world brush request');
    if (!Array.isArray(input.samples))
        throw new RangeError('Expected samples');
    if (input.sampleSmooth !== undefined) {
        if ((input.brushAction ?? 'PULL') !== 'PULL' ||
            input.smooth !== undefined ||
            !Array.isArray(input.sampleSmooth) ||
            input.sampleSmooth.length !== input.samples.length ||
            input.sampleSmooth.some((value) => typeof value !== 'boolean'))
            throw new RangeError('Expected one smooth boolean per PULL sample');
        if (input.samples.length < 2 || input.samples.length > 33)
            throw new RangeError('Mixed world stroke segment budget is 32');
        if (doc.meshes.reduce((sum, mesh) => sum + mesh.forms[0]!.length / 2, 0) *
            (input.samples.length - 1) >
            65536)
            throw new RangeError('World stroke work budget');
        const request = { ...input };
        delete request.sampleSmooth;
        const commands: ReturnType<typeof previewWorldBrushSegment>['command'][] = [];
        let current = doc;
        let last: ReturnType<typeof previewWorldBrushSegment> | undefined;
        let maxResidual = 0;
        for (let i = 1; i < input.samples.length; i++) {
            const smoothing = input.sampleSmooth[i] === true;
            try {
                const result = previewWorldBrushSegment(smoothing ? current : doc, {
                    ...request,
                    brushAction: smoothing ? 'SMOOTH' : 'PULL',
                    samples: [input.samples[smoothing ? i - 1 : 0], input.samples[i]],
                });
                if (!smoothing) {
                    commands.length = 0;
                    maxResidual = 0;
                }
                maxResidual = Math.max(maxResidual, result.report.maxResidual);
                commands.push(result.command);
                current = result.document;
                last = result;
            }
            catch (error) {
                if (!(error instanceof EmptyWorldBrushStep))
                    throw error;
            }
        }
        if (!last)
            throw new RangeError('World stroke has no affected vertices');
        const members = new Map<string, Set<number>>();
        for (const command of commands)
            for (const target of command.vertices) {
                let indices = members.get(target.meshId);
                if (!indices)
                    members.set(target.meshId, (indices = new Set()));
                indices.add(target.vertex);
            }
        return {
            ...last,
            document: current,
            commands,
            report: {
                ...last.report,
                maxResidual,
                meshIds: [...members.keys()].sort(),
                affectedVertices: [...members.values()].reduce((sum, values) => sum + values.size, 0),
            },
        };
    }
    if (input.smooth === true) {
        if (input.brushAction !== undefined && input.brushAction !== 'PULL')
            throw new RangeError('Temporary smooth requires PULL');
        const request = { ...input };
        delete request.smooth;
        return previewWorldPullBrush(doc, { ...request, brushAction: 'SMOOTH' });
    }
    const action = input.brushAction ?? 'PULL';
    if (action === 'PULL' || input.samples.length <= 2) {
        const result = previewWorldBrushSegment(doc, input);
        return { ...result, commands: [result.command] };
    }
    if (input.samples.length > 33)
        throw new RangeError('World stroke segment budget is 32');
    if (doc.meshes.reduce((sum, m) => sum + m.forms[0]!.length / 2, 0) * (input.samples.length - 1) >
        65536)
        throw new RangeError('World stroke work budget');
    let current = doc;
    const affected = new Map<string, Set<number>>();
    let maxResidual = 0;
    const commands: ReturnType<typeof previewWorldBrushSegment>['command'][] = [];
    let last: ReturnType<typeof previewWorldBrushSegment> | undefined;
    for (let i = 1; i < input.samples.length; i++) {
        try {
            const result = previewWorldBrushSegment(current, {
                ...input,
                samples: [input.samples[i - 1], input.samples[i]],
            });
            commands.push(result.command);
            maxResidual = Math.max(maxResidual, result.report.maxResidual);
            for (const target of result.command.vertices) {
                let indices = affected.get(target.meshId);
                if (!indices)
                    affected.set(target.meshId, (indices = new Set()));
                indices.add(target.vertex);
            }
            current = result.document;
            last = result;
        }
        catch (error) {
            if (!(error instanceof EmptyWorldBrushStep))
                throw error;
        }
    }
    if (!last)
        throw new RangeError('World stroke has no affected vertices');
    return {
        ...last,
        document: current,
        commands,
        report: {
            ...last.report,
            meshIds: [...affected.keys()].sort(),
            affectedVertices: [...affected.values()].reduce((sum, indices) => sum + indices.size, 0),
            maxResidual,
        },
    };
}
export function worldBrushHoverWeights(doc: EditorDocument, input: unknown, evaluated?: ReturnType<typeof evaluateDocument>): Record<string, number[]> {
    if (!object(input))
        throw new RangeError('Expected brush hover request');
    const weights: Record<string, number[]> = {};
    try {
        previewWorldBrushSegment(doc, input, (id, index, weight) => {
            (weights[id] ??= [])[index] = weight;
        }, evaluated);
    }
    catch (error) {
        if (!(error instanceof EmptyWorldBrushStep))
            throw error;
    }
    return weights;
}
function previewWorldBrushSegment(doc: EditorDocument, input: unknown, hover?: (id: string, index: number, weight: number) => void, hoverMeshes?: ReturnType<typeof evaluateDocument>) {
    exact(input, [
        'meshIds',
        'parameters',
        'tip',
        'strength',
        'samples',
        'connected',
        'brushAction',
        'shrink',
        'vertices',
        'smooth',
    ]);
    if (!Array.isArray(input.meshIds) || !input.meshIds.length || input.meshIds.length > 32)
        throw new RangeError('Select 1–32 meshes');
    if (input.connected !== undefined && typeof input.connected !== 'boolean')
        throw new RangeError('Expected connected boolean');
    const ids = input.meshIds.map(text);
    if (new Set(ids).size !== ids.length)
        throw new RangeError('Duplicate mesh target');
    const selections = new Map<string, Set<number>>();
    if (input.vertices !== undefined) {
        if (!object(input.vertices))
            throw new RangeError('Expected per-mesh vertex selection');
        for (const [id, values] of Object.entries(input.vertices)) {
            const mesh = doc.meshes.find((m) => m.id === id);
            if (!ids.includes(id) || !mesh)
                throw new RangeError('Selection mesh is not a target');
            if (values === null)
                continue;
            if (!Array.isArray(values))
                throw new RangeError('Expected vertex selection array or null');
            const selected = new Set<number>();
            for (const value of values) {
                const index = number(value);
                if (!Number.isInteger(index) || index < 0 || index >= mesh.forms[0]!.length / 2)
                    throw new RangeError('Invalid world brush vertex');
                if (selected.has(index))
                    throw new RangeError('Duplicate world brush vertex');
                selected.add(index);
            }
            selections.set(id, selected);
        }
    }
    if (!object(input.parameters))
        throw new RangeError('Explicit parameter pose required');
    const parameters = Object.fromEntries(Object.entries(input.parameters).map(([id, v]) => {
        if (!doc.parameters.some((p) => p.id === id))
            throw new RangeError('Unknown pose parameter');
        const value = number(v), parameter = doc.parameters.find((p) => p.id === id)!;
        if (value < parameter.min || value > parameter.max)
            throw new RangeError('Pose parameter outside range');
        return [id, value];
    }));
    if (!object(input.tip))
        throw new RangeError('Expected brush tip');
    exact(input.tip, ['radius', 'hardness', 'shape', 'angleDegrees', 'aspect', 'falloff']);
    const radius = number(input.tip.radius), hardness = input.tip.hardness === undefined ? 0 : number(input.tip.hardness), aspect = input.tip.aspect === undefined ? 1 : number(input.tip.aspect), angle = input.tip.angleDegrees === undefined ? 0 : number(input.tip.angleDegrees);
    const shape = input.tip.shape ?? 'CIRCLE', falloff = input.tip.falloff ?? 'SMOOTH';
    if (radius <= 0 ||
        hardness < 0 ||
        hardness > 0.95 ||
        aspect < 0.05 ||
        aspect > 20 ||
        !['CIRCLE', 'LINE', 'RECTANGLE'].includes(String(shape)) ||
        typeof falloff !== 'string')
        throw new RangeError('Invalid tip');
    brushFalloff(falloff, 0.5, 0);
    const strength = number(input.strength);
    if (strength < 0 || strength > 1)
        throw new RangeError('Invalid strength');
    if (!Array.isArray(input.samples) || input.samples.length < 2 || input.samples.length > 4096)
        throw new RangeError('Stroke sample budget');
    const action = input.brushAction ?? 'PULL';
    if (action !== 'PULL' && action !== 'INFLATE' && action !== 'SMOOTH')
        throw new RangeError('Unsupported world brush action');
    if (input.smooth !== undefined && (typeof input.smooth !== 'boolean' || action !== 'PULL'))
        throw new RangeError('Temporary smooth requires PULL and a boolean');
    const smoothing = action === 'SMOOTH' || input.smooth === true;
    if (input.shrink !== undefined && (typeof input.shrink !== 'boolean' || action !== 'INFLATE'))
        throw new RangeError('Shrink requires inflate');
    if (action !== 'PULL' && input.samples.length !== 2)
        throw new RangeError('World smooth/inflate requires exactly two endpoint samples');
    const samples = input.samples.map((p) => vector(p, 2)), start = samples[0]!, end = samples.at(-1)!;
    const evaluated = hoverMeshes ?? evaluateDocument(doc, parameters), targets: MeshVertexTarget[] = [];
    const surfaces = ids.map((id) => {
        const mesh = doc.meshes.find((m) => m.id === id), shown = evaluated.find((m) => m.id === id);
        if (!mesh || !shown)
            throw new RangeError('Missing target mesh');
        return { positions: shown.positions, indices: mesh.indices };
    });
    const surfaceDistances = input.connected
        ? connectedSurfaceDistances(surfaces, action === 'PULL' ? start : end, radius, (x, y) => sweptBrushWeight(x, y, start, action === 'PULL' ? start : end, radius, hardness, String(shape), angle, aspect, 'CONSTANT', 1) > 0, shape === 'CIRCLE', start)
        : null;
    let inspected = 0;
    for (const id of ids) {
        const mesh = doc.meshes.find((m) => m.id === id), shown = evaluated.find((m) => m.id === id);
        if (!mesh || !shown)
            throw new RangeError('Missing target mesh');
        if (!hover)
            for (const axis of mesh.grid.axes)
                if (!Object.hasOwn(parameters, axis.parameterId) ||
                    !isMeshBrushKey(axis.keys, parameters[axis.parameterId]!))
                    throw new RangeError('Specify every target mesh axis at an exact key');
        inspected += shown.positions.length / 2;
        if (inspected > 65536)
            throw new RangeError('World brush vertex budget');
        const neighbors = Array.from({ length: shown.positions.length / 2 }, () => new Set<number>());
        if (smoothing)
            for (let f = 0; f < mesh.indices.length; f += 3)
                for (const [a, b] of [
                    [mesh.indices[f]!, mesh.indices[f + 1]!],
                    [mesh.indices[f + 1]!, mesh.indices[f + 2]!],
                    [mesh.indices[f + 2]!, mesh.indices[f]!],
                ]) {
                    neighbors[a!]!.add(b!);
                    neighbors[b!]!.add(a!);
                }
        const distances = surfaceDistances?.[ids.indexOf(id)] ?? null;
        for (let i = 0; i < shown.positions.length / 2; i++) {
            if (selections.has(id) && !selections.get(id)!.has(i))
                continue;
            const x = shown.positions[2 * i]!, y = shown.positions[2 * i + 1]!;
            const direct = sweptBrushWeight(x, y, start, action !== 'PULL' ? end : start, radius, hardness, String(shape), angle, aspect, falloff, brushPointSeed(id, i)) * strength;
            const distance = distances?.[i];
            const w = distance === undefined
                ? direct
                : !Number.isFinite(distance)
                    ? 0
                    : shape === 'CIRCLE'
                        ? brushFalloff(falloff, 1 - Math.max(0, Math.min(1, (distance / radius - hardness) / (1 - hardness))), brushPointSeed(id, i)) * strength
                        : direct;
            if (hover) {
                hover(id, i, w);
                continue;
            }
            if (w <= (action === 'PULL' ? 0.0001 : 0))
                continue;
            let offset = action === 'INFLATE'
                ? inflateBrushOffset([x, y], start, end, Math.min(Math.hypot(end[0]! - start[0]!, end[1]! - start[1]!), radius) *
                    w *
                    0.5 *
                    (input.shrink ? -1 : 1))
                : [(end[0]! - start[0]!) * w, (end[1]! - start[1]!) * w];
            if (smoothing) {
                const adjacent = [...neighbors[i]!];
                if (!adjacent.length)
                    continue;
                offset = [
                    (adjacent.reduce((sum, n) => sum + shown.positions[2 * n]!, 0) / adjacent.length - x) * w,
                    (adjacent.reduce((sum, n) => sum + shown.positions[2 * n + 1]!, 0) / adjacent.length -
                        y) *
                        w,
                ];
            }
            const target: [
                number,
                number
            ] = [x + offset[0]!, y + offset[1]!];
            if (target[0] === x && target[1] === y)
                continue;
            targets.push({ meshId: id, vertex: i, target });
            if (targets.length > 256)
                throw new RangeError('World brush target budget');
        }
    }
    if (!targets.length)
        throw new EmptyWorldBrushStep('World brush has no affected vertices');
    const vertices = expandWeldTargets(doc, targets);
    const solved = moveVerticesAcrossMeshes(doc, parameters, vertices, 'uncapped');
    const output = evaluateDocument(solved, parameters);
    let maxResidual = 0;
    for (const target of vertices) {
        const mesh = output.find((m) => m.id === target.meshId);
        if (!mesh)
            throw new RangeError('Missing solved mesh');
        maxResidual = Math.max(maxResidual, Math.hypot(mesh.positions[2 * target.vertex]! - target.target[0], mesh.positions[2 * target.vertex + 1]! - target.target[1]));
    }
    if (!Number.isFinite(maxResidual) || maxResidual > 3e-5)
        throw new RangeError('World brush inverse residual exceeds budget');
    return {
        document: solved,
        command: {
            type: 'vertex.move_across' as const,
            parameters,
            vertices,
            inverseMode: 'uncapped' as const,
        },
        report: {
            coordinateSpace: 'evaluated-world',
            brushAction: action,
            smooth: smoothing,
            connected: input.connected === true,
            affectedVertices: vertices.length,
            meshIds: [...new Set(vertices.map((v) => v.meshId))],
            canCommit: true,
            inverseSolved: true,
            maxResidual,
        },
    };
}
