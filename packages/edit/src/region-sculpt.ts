import { WeldGroups } from './weld-groups';
import type { EditorDocument } from '../../model/src/document';
import { gridCorners } from '../../eval/src/grid';
import { regionWeight, regionTransform } from './region-geometry';
import { exact, object, number, text } from './commands/schema';
export function previewRegionSculpt(doc: EditorDocument, input: unknown) {
    return prepareRegionSculpt(doc, input);
}
export function prepareRegionSculpt(doc: EditorDocument, input: unknown, brushWeight?: (x: number, y: number, index: number) => number, brushTarget?: (x: number, y: number, index: number) => readonly [
    number,
    number
]) {
    if (!object(input))
        throw new RangeError('Expected sculpt request');
    exact(input, ['meshId', 'keys', 'selection', 'operation']);
    const meshId = text(input.meshId);
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    if (doc.authoring?.objectChannelOverrides?.some((entry) => entry.target.kind === 'mesh' &&
        entry.target.id === meshId &&
        entry.channels.positions !== undefined))
        throw new RangeError('Clear pending mesh positions before sculpting');
    if (!object(input.keys))
        throw new RangeError('Expected exact keys');
    const keys = input.keys;
    const axisIds = mesh.grid.axes.map((a) => a.parameterId);
    exact(keys, axisIds);
    if (Object.keys(keys).length !== axisIds.length)
        throw new RangeError('Specify every mesh key axis');
    const values = Object.fromEntries(axisIds.map((id) => [id, number(keys[id])]));
    const corners = gridCorners(mesh.grid, values);
    if (!corners || corners.length !== 1 || corners[0]!.weight !== 1)
        throw new RangeError('Select an exact keyform');
    const slot = corners[0]!.linearIndex;
    const source = mesh.forms[slot]!;
    if (source.length > 131072)
        throw new RangeError('Region sculpt vertex budget');
    const weightAt = brushWeight ?? regionWeight(input.selection, source.length / 2);
    const transform = regionTransform(input.operation);
    const rest = mesh.forms[0]!;
    const positions = new Float32Array(source);
    const affectedVertices: number[] = [];
    let maxDisplacement = 0;
    for (let i = 0; i < source.length / 2; i++) {
        const weight = weightAt(rest[2 * i]!, rest[2 * i + 1]!, i);
        if (!weight)
            continue;
        const [tx, ty] = brushTarget
            ? brushTarget(source[2 * i]!, source[2 * i + 1]!, i)
            : transform(source[2 * i]!, source[2 * i + 1]!, rest[2 * i]!, rest[2 * i + 1]!);
        positions[2 * i] = source[2 * i]! + (tx - source[2 * i]!) * weight;
        positions[2 * i + 1] = source[2 * i + 1]! + (ty - source[2 * i + 1]!) * weight;
        if (!Number.isFinite(positions[2 * i]) || !Number.isFinite(positions[2 * i + 1]))
            throw new RangeError('Nonfinite sculpt result');
        const distance = Math.hypot(positions[2 * i]! - source[2 * i]!, positions[2 * i + 1]! - source[2 * i + 1]!);
        if (distance)
            affectedVertices.push(i);
        maxDisplacement = Math.max(maxDisplacement, distance);
    }
    const area = (form: Float32Array, offset: number) => {
        const a = mesh.indices[offset]! * 2, b = mesh.indices[offset + 1]! * 2, c = mesh.indices[offset + 2]! * 2;
        return ((form[b]! - form[a]!) * (form[c + 1]! - form[a + 1]!) -
            (form[b + 1]! - form[a + 1]!) * (form[c]! - form[a]!));
    };
    const flippedTriangles: number[] = [], degenerateTriangles: number[] = [];
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const before = area(source, i), after = area(positions, i);
        if (Math.abs(after) <= 1e-12)
            degenerateTriangles.push(i / 3);
        if (before * after < 0)
            flippedTriangles.push(i / 3);
    }
    const welds = new WeldGroups(doc.authoring?.glues ?? [], (v) => {
        const m = doc.meshes.find((m) => m.id === v.mesh);
        return !!m && v.index >= 0 && v.index < m.forms[0]!.length / 2;
    });
    const moved = new Set(affectedVertices);
    for (const index of affectedVertices) {
        const members = welds.members({ mesh: meshId, index });
        if (members.length < 2)
            continue;
        if (members.some((v) => v.mesh !== meshId || !moved.has(v.index)))
            throw new RangeError('Sculpt would split a welded vertex group; multi-target world-space editing is required');
        const x = positions[2 * index]!, y = positions[2 * index + 1]!;
        if (members.some((v) => positions[2 * v.index] !== x || positions[2 * v.index + 1] !== y))
            throw new RangeError('Sculpt would separate welded vertices');
    }
    const forms = mesh.forms.map((form, i) => (i === slot ? positions : form));
    return {
        command: { type: 'mesh.put' as const, mesh: { ...mesh, forms } },
        report: {
            meshId,
            slot,
            coordinateSpace: 'mesh-local',
            selectionSpace: 'first-keyform-local',
            affectedVertices,
            maxDisplacement,
            flippedTriangles,
            degenerateTriangles,
            canCommit: affectedVertices.length > 0 && !flippedTriangles.length && !degenerateTriangles.length,
        },
    };
}
