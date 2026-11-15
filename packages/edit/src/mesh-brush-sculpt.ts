import { brushPointSeed } from './brush-seed';
import { inflateBrushOffset } from './brush-inflate';
import { brushFalloff } from './brush-falloff';
import { sweptBrushWeight } from './brush-sweep';
import { connectedBrushDistances } from './brush-connected';
import type { EditorDocument } from '../../model/src/document';
import { exact, number, object } from './commands/schema';
import { vector } from './region-geometry';
import { prepareRegionSculpt } from './region-sculpt';
export { brushFalloff } from './brush-falloff';
export function previewMeshBrushSculpt(doc: EditorDocument, input: unknown) {
    return prepareMeshBrushSculpt(doc, input);
}
export function prepareMeshBrushSculpt(doc: EditorDocument, input: unknown, lattice?: {
    rows: number;
    columns: number;
}, targetId?: string, step?: (positions: Float32Array, index: number) => void): ReturnType<typeof prepareRegionSculpt> & {
    report: {
        brushAction?: string;
        connected?: boolean;
        sampleCount?: number;
        weightSpace?: string;
        fixedInitialWeights?: boolean;
    };
} {
    if (!object(input))
        throw new RangeError('Expected brush request');
    if (input.sampleSmooth !== undefined) {
        if ((input.brushAction ?? 'PULL') !== 'PULL' ||
            input.smooth !== undefined ||
            !Array.isArray(input.samples) ||
            !Array.isArray(input.sampleSmooth) ||
            input.samples.length < 2 ||
            input.samples.length > 4096 ||
            input.sampleSmooth.length !== input.samples.length ||
            input.sampleSmooth.some((value) => typeof value !== 'boolean'))
            throw new RangeError('Expected one smooth boolean per PULL sample');
        const mesh = doc.meshes.find((item) => item.id === input.meshId);
        if (!mesh || (mesh.forms[0]!.length / 2) * input.samples.length > 2000000)
            throw new RangeError('Mixed brush work budget exceeded');
        const request = { ...input };
        delete request.sampleSmooth;
        let current = doc;
        for (let i = 1; i < input.samples.length; i++) {
            const smoothing = input.sampleSmooth[i] === true;
            const result = prepareMeshBrushSculpt(smoothing ? current : doc, {
                ...request,
                brushAction: smoothing ? 'SMOOTH' : 'PULL',
                samples: [input.samples[smoothing ? i - 1 : 0], input.samples[i]],
            }, lattice, targetId);
            step?.(result.command.mesh.forms[result.report.slot]!, i);
            current = {
                ...doc,
                meshes: current.meshes.map((item) => (item.id === mesh.id ? result.command.mesh : item)),
            };
        }
        const final = current.meshes.find((item) => item.id === mesh.id)!;
        const slot = prepareRegionSculpt(doc, {
            meshId: mesh.id,
            keys: input.keys,
            selection: { indices: [0] },
            operation: { type: 'translate', delta: [0, 0] },
        }).report.slot;
        return prepareRegionSculpt(doc, {
            meshId: mesh.id,
            keys: input.keys,
            selection: { indices: [0] },
            operation: { type: 'translate', delta: [0, 0] },
        }, () => 1, (_x, _y, index) => {
            const points = final.forms[slot]!;
            return [points[2 * index]!, points[2 * index + 1]!];
        });
    }
    exact(input, [
        'meshId',
        'keys',
        'tip',
        'strength',
        'samples',
        'connected',
        'brushAction',
        'shrink',
        'vertices',
        'smooth',
    ]);
    const seed = (index: number) => brushPointSeed(targetId ?? String(input.meshId), index);
    if (!object(input.tip))
        throw new RangeError('Expected brush tip');
    const tip = input.tip;
    exact(tip, ['radius', 'hardness', 'shape', 'angleDegrees', 'aspect', 'falloff']);
    const radius = number(tip.radius), hardness = tip.hardness === undefined ? 0 : number(tip.hardness), aspect = tip.aspect === undefined ? 1 : number(tip.aspect), angle = tip.angleDegrees === undefined ? 0 : number(tip.angleDegrees);
    const shape = tip.shape ?? 'CIRCLE', falloff = tip.falloff ?? 'SMOOTH';
    if (radius <= 0 ||
        hardness < 0 ||
        hardness > 0.95 ||
        aspect < 0.05 ||
        aspect > 20 ||
        !['CIRCLE', 'LINE', 'RECTANGLE'].includes(String(shape)) ||
        typeof falloff !== 'string')
        throw new RangeError('Invalid brush tip');
    brushFalloff(falloff, 0.5, 0);
    if (input.smooth !== undefined &&
        (typeof input.smooth !== 'boolean' || (input.brushAction ?? 'PULL') !== 'PULL'))
        throw new RangeError('Temporary smooth requires PULL and a boolean');
    const strength = number(input.strength);
    if (strength < 0 || strength > 1)
        throw new RangeError('Brush strength must be in 0..1');
    if (!Array.isArray(input.samples) || input.samples.length < 2 || input.samples.length > 4096)
        throw new RangeError('Brush stroke requires 2–4096 samples');
    const samples = input.samples.map((p) => vector(p, 2)), start = samples[0]!, end = samples.at(-1)!;
    const cos = Math.cos((angle * Math.PI) / 180), sin = Math.sin((angle * Math.PI) / 180);
    const geometricWeight = (x: number, y: number, index: number) => {
        const dx = x - start[0]!, dy = y - start[1]!;
        let d = shape === 'LINE' ? Math.abs(-dx * sin + dy * cos) : Math.hypot(dx, dy);
        if (shape === 'RECTANGLE') {
            const band = Math.max(radius * (1 - hardness), radius * 1e-6);
            d = Math.hypot(Math.max(Math.abs(dx * cos + dy * sin) - radius * hardness, 0), Math.max(Math.abs(-dx * sin + dy * cos) - radius * aspect * hardness, 0));
            return (d > band ? 0 : brushFalloff(falloff, 1 - d / band, seed(index))) * strength;
        }
        return ((d > radius
            ? 0
            : brushFalloff(falloff, 1 - Math.max(0, Math.min(1, (d / radius - hardness) / (1 - hardness))), seed(index))) * strength);
    };
    if (input.connected !== undefined && typeof input.connected !== 'boolean')
        throw new RangeError('Expected connected boolean');
    const mesh = doc.meshes.find((m) => m.id === input.meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    let selected: Set<number> | undefined;
    if (input.vertices !== undefined) {
        if (!Array.isArray(input.vertices) ||
            !input.vertices.length ||
            input.vertices.length > mesh.forms[0]!.length / 2)
            throw new RangeError('Invalid brush vertex selection');
        selected = new Set(input.vertices.map((v) => {
            const i = number(v);
            if (!Number.isInteger(i) || i < 0 || i >= mesh.forms[0]!.length / 2)
                throw new RangeError('Invalid brush vertex');
            return i;
        }));
        if (selected.size !== input.vertices.length)
            throw new RangeError('Duplicate brush vertex');
    }
    const adjacency = lattice
        ? Array.from({ length: mesh.forms[0]!.length / 2 }, (_, i) => {
            const x = i % (lattice.columns + 1), y = Math.floor(i / (lattice.columns + 1));
            return [
                ...(x > 0 ? [i - 1] : []),
                ...(x < lattice.columns ? [i + 1] : []),
                ...(y > 0 ? [i - lattice.columns - 1] : []),
                ...(y < lattice.rows ? [i + lattice.columns + 1] : []),
            ];
        })
        : undefined;
    const reach = (x: number, y: number) => {
        const dx = x - start[0]!, dy = y - start[1]!;
        if (shape === 'RECTANGLE')
            return (Math.hypot(Math.max(Math.abs(dx * cos + dy * sin) - radius * hardness, 0), Math.max(Math.abs(-dx * sin + dy * cos) - radius * aspect * hardness, 0)) <=
                radius * (1 - hardness));
        return (shape === 'LINE' ? Math.abs(-dx * sin + dy * cos) : Math.hypot(dx, dy)) <= radius;
    };
    const distances = input.connected
        ? connectedBrushDistances(mesh.forms[0]!, mesh.indices, start, radius, reach, shape === 'CIRCLE', start, adjacency, !lattice)
        : null;
    const weight = (x: number, y: number, index: number) => {
        if (selected && !selected.has(index))
            return 0;
        if (!distances)
            return geometricWeight(x, y, index);
        const d = distances[index]!;
        if (!Number.isFinite(d))
            return 0;
        return shape === 'CIRCLE'
            ? brushFalloff(falloff, 1 - Math.max(0, Math.min(1, (d / radius - hardness) / (1 - hardness))), seed(index)) * strength
            : geometricWeight(x, y, index);
    };
    const action = input.smooth === true ? 'SMOOTH' : (input.brushAction ?? 'PULL');
    if (!['PULL', 'SMOOTH', 'INFLATE'].includes(String(action)))
        throw new RangeError('Unknown brush action');
    if (input.shrink !== undefined && typeof input.shrink !== 'boolean')
        throw new RangeError('Expected shrink boolean');
    if (action !== 'INFLATE' && input.shrink !== undefined)
        throw new RangeError('Shrink requires inflate');
    if (action !== 'PULL') {
        if ((mesh.forms[0]!.length / 2) * samples.length > 2000000)
            throw new RangeError('Brush stroke work budget');
        const probe = prepareRegionSculpt(doc, {
            meshId: input.meshId,
            keys: input.keys,
            selection: { indices: [0] },
            operation: { type: 'translate', delta: [0, 0] },
        });
        let positions = new Float32Array(probe.command.mesh.forms[probe.report.slot]!);
        const neighbors = Array.from({ length: positions.length / 2 }, () => new Set<number>());
        if (adjacency)
            adjacency.forEach((list, i) => list.forEach((n) => neighbors[i]!.add(n)));
        for (let f = 0; f < mesh.indices.length; f += 3)
            for (const [a, b] of [
                [mesh.indices[f]!, mesh.indices[f + 1]!],
                [mesh.indices[f + 1]!, mesh.indices[f + 2]!],
                [mesh.indices[f + 2]!, mesh.indices[f]!],
            ]) {
                if (!adjacency) {
                    neighbors[a!]!.add(b!);
                    neighbors[b!]!.add(a!);
                }
            }
        for (let step = 1; step < samples.length; step++) {
            const from = samples[step - 1]!, to = samples[step]!, before = positions;
            const segment = [to[0]! - from[0]!, to[1]! - from[1]!], length2 = segment[0]! ** 2 + segment[1]! ** 2;
            const sweep = (x: number, y: number, seed: number, profile = falloff) => sweptBrushWeight(x, y, from, to, radius, hardness, String(shape), angle, aspect, profile, seed);
            const distances = input.connected
                ? connectedBrushDistances(before, mesh.indices, to, radius, (x, y) => sweep(x, y, 0, 'CONSTANT') > 0, shape === 'CIRCLE', from, adjacency, !lattice)
                : null;
            positions = new Float32Array(before);
            for (let i = 0; i < before.length / 2; i++) {
                if (selected && !selected.has(i))
                    continue;
                const distance = distances?.[i];
                const w = (distance === undefined
                    ? sweep(before[2 * i]!, before[2 * i + 1]!, seed(i))
                    : !Number.isFinite(distance)
                        ? 0
                        : shape === 'CIRCLE'
                            ? brushFalloff(falloff, 1 - Math.max(0, Math.min(1, (distance / radius - hardness) / (1 - hardness))), seed(i))
                            : sweep(before[2 * i]!, before[2 * i + 1]!, seed(i))) * strength;
                if (!w)
                    continue;
                const x = before[2 * i]!, y = before[2 * i + 1]!;
                if (action === 'SMOOTH') {
                    const adjacent = [...neighbors[i]!];
                    if (!adjacent.length)
                        continue;
                    positions[2 * i] =
                        x + (adjacent.reduce((sum, n) => sum + before[2 * n]!, 0) / adjacent.length - x) * w;
                    positions[2 * i + 1] =
                        y +
                            (adjacent.reduce((sum, n) => sum + before[2 * n + 1]!, 0) / adjacent.length - y) * w;
                }
                else {
                    const amount = Math.min(Math.sqrt(length2), radius) * w * 0.5 * (input.shrink ? -1 : 1);
                    const [ox, oy] = inflateBrushOffset([x, y], from, to, amount);
                    positions[2 * i] = x + ox;
                    positions[2 * i + 1] = y + oy;
                }
            }
        }
        const result = prepareRegionSculpt(doc, {
            meshId: input.meshId,
            keys: input.keys,
            selection: { indices: [0] },
            operation: { type: 'translate', delta: [0, 0] },
        }, () => 1, (_x, _y, i) => [positions[2 * i]!, positions[2 * i + 1]!]);
        return {
            ...result,
            report: {
                ...result.report,
                brushAction: String(action),
                sampleCount: samples.length,
                weightSpace: 'current-keyform-local',
                fixedInitialWeights: false,
                connected: input.connected === true,
            },
        };
    }
    const result = prepareRegionSculpt(doc, {
        meshId: input.meshId,
        keys: input.keys,
        selection: { indices: [0] },
        operation: { type: 'translate', delta: [end[0]! - start[0]!, end[1]! - start[1]!] },
    }, (x, y, i) => {
        const w = weight(x, y, i);
        return w <= 0.0001 ? 0 : w;
    });
    return {
        ...result,
        report: {
            ...result.report,
            brushAction: 'PULL',
            connected: input.connected === true,
            sampleCount: samples.length,
            weightSpace: 'first-keyform-local',
            fixedInitialWeights: true,
        },
    };
}
