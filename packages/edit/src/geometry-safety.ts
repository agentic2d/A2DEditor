import { nativeGeometrySafety } from './native-geometry-safety';
import { objectBlendBase, resolveObjectBlendDeltas, applyObjectBlendChannels, } from '../../eval/src/object-blend';
import type { EditableMesh, EditorDocument } from '../../model/src/document';
import { prepareTriangleInspection, invertibleAffine } from '../../eval/src/geometry-safety';
export interface GeometrySafetyViolation {
    reason: 'GEOMETRY_NON_FINITE' | 'GEOMETRY_INVALID_TOPOLOGY' | 'GEOMETRY_NEW_FLIP' | 'GEOMETRY_NEW_DEGENERATE' | 'GEOMETRY_NEW_COLLAPSE' | 'GEOMETRY_SAMPLING_LIMIT';
    target: string;
    coordinate: Record<string, number>;
    triangleIds?: number[];
}
export class GeometrySafetyError extends RangeError {
    constructor(readonly violations: readonly GeometrySafetyViolation[]) {
        super(`Geometry commit rejected: ${violations.map((v) => `${v.reason} ${v.target}`).join(', ')}`);
        this.name = 'GeometrySafetyError';
    }
}
function sample(mesh: EditableMesh, coordinate: Record<string, number>, doc: EditorDocument): Float32Array | null {
    const parameters = Object.fromEntries(doc.parameters.map((p) => [p.id, coordinate[p.id] ?? p.defaultValue]));
    const target = { kind: 'mesh' as const, id: mesh.id };
    const base = objectBlendBase(doc, target, parameters);
    const positions = applyObjectBlendChannels(base, resolveObjectBlendDeltas(doc, target, parameters)).positions;
    return positions ? Float32Array.from(positions) : null;
}
function evaluateDenseSafety(before: EditorDocument, candidate: EditorDocument, blockFoldovers = true, references = new Map<string, Float32Array>(), samplers = new Map<string, (coordinate: Record<string, number>, previous: boolean) => Float32Array | null>(), force = false): GeometrySafetyViolation[] {
    const violations: GeometrySafetyViolation[] = [];
    for (const next of candidate.meshes) {
        const old = before.meshes.find((m) => m.id === next.id);
        const geometryChannels = (doc: EditorDocument) => JSON.stringify({
            blends: doc.authoring?.objectBlendShapes?.filter((b) => b.target.kind === 'mesh' && b.target.id === next.id),
            pending: doc.authoring?.objectChannelOverrides?.filter((o) => o.target.kind === 'mesh' && o.target.id === next.id),
        });
        if (!force &&
            !samplers.has(next.id) &&
            old &&
            geometryChannels(before) === geometryChannels(candidate) &&
            old.parentId === next.parentId &&
            JSON.stringify(old.grid) === JSON.stringify(next.grid) &&
            old.indices.length === next.indices.length &&
            old.indices.every((v, i) => v === next.indices[i]) &&
            old.forms.length === next.forms.length &&
            old.forms.every((f, i) => f.length === next.forms[i]!.length && f.every((v, j) => v === next.forms[i]![j])))
            continue;
        const target = `mesh:${next.id}`;
        if (next.forms.some((form) => !form.every(Number.isFinite))) {
            violations.push({ reason: 'GEOMETRY_NON_FINITE', target, coordinate: {} });
            continue;
        }
        const coordinateMap = new Map<string, Record<string, number>>();
        let limited = false;
        for (const mesh of [next, ...(old ? [old] : [])]) {
            if (mesh.grid.cellCount > 4096) {
                limited = true;
                break;
            }
            for (let cell = 0; cell < mesh.grid.cellCount; cell++) {
                let index = cell;
                const coordinate: Record<string, number> = {};
                for (const axis of mesh.grid.axes) {
                    coordinate[axis.parameterId] = axis.keys[index % axis.keys.length]!;
                    index = Math.floor(index / axis.keys.length);
                }
                const key = JSON.stringify(Object.entries(coordinate).sort(([a], [b]) => a.localeCompare(b)));
                coordinateMap.set(key, coordinate);
                if (coordinateMap.size > 4096) {
                    limited = true;
                    break;
                }
            }
            if (limited)
                break;
            const doc = mesh === next ? candidate : before;
            const authoredBases = [...coordinateMap.values()];
            for (const blend of doc.authoring?.objectBlendShapes ?? []) {
                if (blend.target.kind !== 'mesh' ||
                    blend.target.id !== mesh.id ||
                    !blend.binding.forms.some((f) => f?.positions))
                    continue;
                const neutral = blend.binding.keys[blend.binding.neutralIndex];
                const driverInGrid = mesh.grid.axes.some((a) => a.parameterId === blend.binding.parameterId);
                const bases = authoredBases.filter((c) => !driverInGrid || c[blend.binding.parameterId] === neutral);
                for (const base of bases)
                    for (const key of blend.binding.keys) {
                        const coordinate = { ...base, [blend.binding.parameterId]: key };
                        coordinateMap.set(JSON.stringify(Object.entries(coordinate).sort(([a], [b]) => a.localeCompare(b))), coordinate);
                        if (coordinateMap.size > 4096) {
                            limited = true;
                            break;
                        }
                    }
                if (limited)
                    break;
            }
            if (limited)
                break;
        }
        if (limited) {
            violations.push({ reason: 'GEOMETRY_SAMPLING_LIMIT', target, coordinate: {} });
            continue;
        }
        const coordinates = [...coordinateMap.values()];
        const comparable = old &&
            old.forms[0]!.length === next.forms[0]!.length &&
            old.indices.length === next.indices.length &&
            old.indices.every((v, i) => v === next.indices[i]);
        const reparented = comparable && old.parentId !== next.parentId;
        const inspections = new Map<Float32Array, ReturnType<typeof prepareTriangleInspection>>();
        const inspect = (reference: Float32Array, points: Float32Array) => {
            let prepared = inspections.get(reference);
            if (!prepared) {
                prepared = prepareTriangleInspection(reference, next.indices);
                inspections.set(reference, prepared);
            }
            return prepared(points);
        };
        for (const coordinate of coordinates) {
            const sampler = samplers.get(next.id);
            const points = sampler ? sampler(coordinate, false) : sample(next, coordinate, candidate);
            if (!points) {
                violations.push({ reason: 'GEOMETRY_INVALID_TOPOLOGY', target, coordinate });
                continue;
            }
            if (!points.every(Number.isFinite)) {
                violations.push({ reason: 'GEOMETRY_NON_FINITE', target, coordinate });
                continue;
            }
            const previous = comparable
                ? sampler
                    ? sampler(coordinate, true)
                    : sample(old, coordinate, before)
                : null;
            const reference = references.get(next.id) ?? (previous && !reparented ? old!.forms[0]! : next.forms[0]!);
            const status = inspect(reference, points);
            const oldStatus = previous
                ? inspect(references.get(next.id) ?? (reparented ? old!.forms[0]! : reference), previous)
                : null;
            if (!status || (previous !== null && !oldStatus)) {
                violations.push({ reason: 'GEOMETRY_INVALID_TOPOLOGY', target, coordinate });
                continue;
            }
            const affine = previous !== null && !reparented && invertibleAffine(previous, points, next.indices);
            const oldDegenerate = [
                ...(oldStatus?.degenerateTriangles ?? []),
                ...(oldStatus?.degenerateReferenceTriangles ?? []),
            ];
            const checks = [
                [
                    'GEOMETRY_NEW_FLIP',
                    affine ? [] : status.flippedTriangles,
                    oldStatus?.flippedTriangles ?? [],
                ],
                [
                    'GEOMETRY_NEW_DEGENERATE',
                    [...status.degenerateTriangles, ...status.degenerateReferenceTriangles],
                    oldDegenerate,
                ],
                [
                    'GEOMETRY_NEW_COLLAPSE',
                    affine ? [] : status.collapsedTriangles,
                    oldStatus?.collapsedTriangles ?? [],
                ],
            ] as const;
            const newlyBad = new Set<number>();
            for (const [reason, ids, preexisting] of checks) {
                const triangleIds = [...new Set(ids)]
                    .filter((id) => !preexisting.includes(id) &&
                    (reason !== 'GEOMETRY_NEW_COLLAPSE' || !newlyBad.has(id)))
                    .sort((a, b) => a - b);
                for (const id of triangleIds)
                    newlyBad.add(id);
                if (triangleIds.length)
                    violations.push({ reason, target, coordinate, triangleIds });
            }
        }
    }
    return blockFoldovers
        ? violations
        : violations.filter((v) => !['GEOMETRY_NEW_FLIP', 'GEOMETRY_NEW_DEGENERATE', 'GEOMETRY_NEW_COLLAPSE'].includes(v.reason));
}
export function evaluateMeshSafety(before: EditorDocument, candidate: EditorDocument, blockFoldovers = true): GeometrySafetyViolation[] {
    const localParents = (doc: EditorDocument): EditorDocument => {
        const bindings = new Map(doc.authoring?.nativeCascade?.bindings.map((b) => [b.meshId, b.parentId]));
        return {
            ...doc,
            meshes: doc.meshes.map((mesh) => bindings.has(mesh.id)
                ? {
                    ...mesh,
                    parentId: bindings.get(mesh.id) === null ? null : `native:${bindings.get(mesh.id)}`,
                }
                : mesh),
        };
    };
    return [
        ...evaluateDenseSafety(localParents(before), localParents(candidate), blockFoldovers),
        ...nativeGeometrySafety(before, candidate, blockFoldovers, evaluateDenseSafety),
    ];
}
