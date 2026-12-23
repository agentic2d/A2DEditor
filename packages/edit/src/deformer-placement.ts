import type { EditorDocument } from '../../model/src/document';
import type { NativeCascade } from '../../model/src/native-cascade';
import { apply } from '../../model/src/transform';
import { resolveCascadePose } from '../../model/src/cascade-pose';
import type { DeformerWorld } from '../../eval/src/deformer-cascade';
import type { EvaluatedMesh } from '../../eval/src/document';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
import type { DeformerCreation } from './native-structure';
import { defaultHandleLength, rotationAngle, rotationGuideFrame, rotationTip, snappedHeading, } from './rotation-guide-frame';
export type Point = readonly [
    number,
    number
];
export type WarpSizeStrategy = 'selection_bounds' | 'keyform_envelope' | 'center_align';
export const defaultWarpPlacement = {
    columns: 5,
    rows: 5,
    bezier: { columns: 2, rows: 2 },
    padding: 5,
} as const;
export function placementPart(doc: EditorDocument, meshId?: string, anchorId?: string) {
    const a = doc.authoring;
    return (a?.appearances?.find((m) => m.meshId === meshId)?.partId ??
        a?.nativeCascade?.deformers.find((n) => n.id === anchorId)?.partId ??
        a?.parts?.find((p) => p.id === anchorId)?.id);
}
export interface PlacementBounds {
    x: number;
    y: number;
    width: number;
    height: number;
}
export function rotationScopeIds(rig: NativeCascade | undefined, aboveId: string | undefined, boundMeshIds: readonly string[]) {
    const deformerIds = new Set<string>();
    if (!rig || !aboveId)
        return { deformerIds, meshIds: new Set(boundMeshIds) };
    const children = new Map<string, string[]>();
    for (const { id, parentId } of rig.deformers) {
        if (!parentId)
            continue;
        const siblings = children.get(parentId) ?? [];
        siblings.push(id);
        children.set(parentId, siblings);
    }
    deformerIds.add(aboveId);
    for (const id of deformerIds) {
        for (const child of children.get(id) ?? [])
            deformerIds.add(child);
    }
    const meshIds = new Set<string>();
    for (const { meshId, parentId } of rig.bindings)
        if (parentId && deformerIds.has(parentId))
            meshIds.add(meshId);
    return { deformerIds, meshIds };
}
export function placementLocal(parent: DeformerWorld | undefined, point: Point, seed: Point): Point {
    if (!parent)
        return point;
    const projected = parent.inverse?.(...point, seed, true);
    if (!projected?.converged || !(projected.residual <= 0.0001))
        throw new RangeError('Cannot invert warp parent');
    return projected.local;
}
export function placementFrames(doc: EditorDocument, cascade: NativeCascade, pose: Readonly<Record<string, number>>) {
    const added = cascade.deformers.at(-1)!;
    const nodes = new Map(cascade.deformers.map((n) => [n.id, n]));
    const ancestors = [added];
    const parameters = new Set<string>();
    for (let id = added.parentId; id !== null;) {
        const node = nodes.get(id);
        if (!node || ancestors.includes(node))
            throw new RangeError('Invalid deformer insertion');
        ancestors.push(node);
        for (const axis of node.grid.axes)
            parameters.add(axis.parameterId);
        for (const grid of Object.values(node.channelGrids ?? {}))
            for (const axis of grid.axes)
                parameters.add(axis.parameterId);
        for (const shape of node.blendShapes ?? []) {
            parameters.add(shape.parameterId);
            for (const limit of shape.limits ?? [])
                parameters.add(limit.parameterId);
        }
        id = node.parentId;
    }
    const subgraph = {
        ...doc,
        authoring: {
            ...doc.authoring!,
            nativeCascade: { ...cascade, deformers: ancestors, bindings: [] },
        },
    };
    function at(values: Readonly<Record<string, number>>) {
        const rig = documentCascadeRig(subgraph, values, false)!;
        const worlds = evaluateNativeRigWorlds(rig, values).worlds;
        return {
            previous: added.parentId ? worlds.get(added.parentId) : undefined,
            placed: worlds.get(added.id)!,
        };
    }
    const active = at(pose);
    function forGrid(axes: readonly {
        parameterId: string;
        keys: ArrayLike<number>;
    }[]) {
        const animated = axes.some((axis) => parameters.has(axis.parameterId));
        return (coordinate: number | readonly number[] | 'default') => {
            if (!animated)
                return active;
            const values = { ...pose };
            for (const [i, axis] of axes.entries()) {
                if (coordinate === 'default')
                    delete values[axis.parameterId];
                else if (typeof coordinate === 'number') {
                    values[axis.parameterId] = axis.keys[coordinate % axis.keys.length]!;
                    coordinate = Math.floor(coordinate / axis.keys.length);
                }
                else
                    values[axis.parameterId] = axis.keys[coordinate[i]!]!;
            }
            return at(values);
        };
    }
    return { active, forGrid };
}
export function deformerBounds(doc: EditorDocument, id: string, pose: Readonly<Record<string, number>>): PlacementBounds {
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    if (!node)
        throw new RangeError('Invalid deformer insertion');
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const form = resolveCascadePose(node, { ...defaults, ...pose }, defaults).grid.cells[0]!.form;
    if (node.type === 'rotation') {
        const [x, y] = form.origin ?? [0, 0], r = node.handleLength ?? defaultHandleLength;
        return { x: x! - r, y: y! - r, width: r * 2, height: r * 2 };
    }
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    const points = form.controlPoints!;
    for (let i = 0; i < points.length; i += 2) {
        left = Math.min(left, points[i]!);
        right = Math.max(right, points[i]!);
        top = Math.min(top, points[i + 1]!);
        bottom = Math.max(bottom, points[i + 1]!);
    }
    const width = Math.max(0.001, (right - left) * 1.1), height = Math.max(0.001, (bottom - top) * 1.1);
    return { x: (left + right - width) / 2, y: (top + bottom - height) / 2, width, height };
}
export function meshPlacementBounds(doc: EditorDocument, meshes: ReadonlyMap<string, EvaluatedMesh>, worlds: ReadonlyMap<string, DeformerWorld> | null | undefined, parentId: string | null, { meshIds, padding, sizeStrategy, }: {
    meshIds: readonly string[];
    padding: number;
    sizeStrategy?: WarpSizeStrategy;
}, minimumSize = 0): PlacementBounds {
    if (!Number.isFinite(padding) || padding < 0 || padding > 100)
        throw new RangeError('Invalid warp padding');
    const parent = parentId ? worlds?.get(parentId) : undefined;
    if (parentId && !parent)
        throw new RangeError('Missing parent deformer');
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    function include([x, y]: Point) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
    }
    const project = (p: Point) => placementLocal(parent, p, [0.5, 0.5]);
    for (const id of meshIds) {
        const mesh = meshes.get(id);
        if (!mesh?.positions.length)
            throw new RangeError('Missing mesh pose');
        const points = mesh.positions;
        for (let i = 0; i < points.length; i += 2)
            include(project([points[i]!, -points[i + 1]!]));
        if (sizeStrategy !== 'keyform_envelope')
            continue;
        const stored = doc.meshes.find((m) => m.id === id)!;
        const binding = doc.authoring?.nativeCascade?.bindings.find((b) => b.meshId === id);
        const source = binding?.parentId ? worlds?.get(binding.parentId) : undefined;
        if (binding?.parentId && !source)
            throw new RangeError('Missing parent deformer');
        for (const form of stored.forms) {
            for (let i = 0; i < form.length; i += 2) {
                const a = form[i]!, b = form[i + 1]!;
                if (binding) {
                    include(binding.parentId === parentId ? [a, b] : project(source?.apply(a, b) ?? [a, b]));
                }
                else {
                    const [x, y] = apply(mesh.vertexTransforms[i / 2]!, a, b);
                    include(project([x, -y]));
                }
            }
        }
    }
    const expansion = sizeStrategy === 'center_align' ? 1 : 1 + padding / 50;
    if (![left, right, top, bottom].every(Number.isFinite))
        throw new RangeError('Empty mesh bounds');
    const width = Math.max((right - left) * expansion, minimumSize), height = Math.max((bottom - top) * expansion, minimumSize);
    if (!(width > 0 && height > 0))
        throw new RangeError('Empty mesh bounds');
    return { x: (left + right - width) / 2, y: (top + bottom - height) / 2, width, height };
}
export function beginPlacement(doc: EditorDocument, selection: readonly string[], pose: Readonly<Record<string, number>>, meshes: readonly EvaluatedMesh[], request?: DeformerCreation, kind: DeformerCreation['kind'] = request?.kind ?? 'warp', { sizeStrategy = request?.selection?.sizeStrategy, padding = request?.selection?.padding ?? defaultWarpPlacement.padding, }: {
    sizeStrategy?: WarpSizeStrategy;
    padding?: number;
} = {}) {
    const a = doc.authoring;
    const anchor = !request && selection.length === 1
        ? a?.nativeCascade?.deformers.find((n) => n.id === selection[0])
        : undefined;
    const aboveId = request?.above?.id ?? (kind === 'rotation' ? anchor?.id : undefined);
    const selected = new Set(request ? request.selection?.meshIds : selection);
    const meshIds = doc.meshes.filter((m) => selected.has(m.id)).map((m) => m.id);
    if (!request && !meshIds.length && !anchor)
        return null;
    if (request && meshIds.length !== selected.size)
        throw new RangeError('Missing mesh pose');
    const parents = new Map(a?.nativeCascade?.bindings.map((b) => [b.meshId, b.parentId]));
    const parentId = request
        ? request.parentId
        : anchor
            ? aboveId
                ? anchor.parentId
                : anchor.id
            : (parents.get(meshIds[0]!) ?? null);
    if (!request && meshIds.some((id) => (parents.get(id) ?? null) !== parentId))
        throw new RangeError('Choose meshes with a common parent');
    const rig = parentId || sizeStrategy === 'keyform_envelope' ? documentCascadeRig(doc, pose, false) : null;
    const worlds = rig && evaluateNativeRigWorlds(rig, pose).worlds;
    const parent = parentId ? worlds?.get(parentId) : undefined;
    if (parentId && !parent)
        throw new RangeError('Missing parent deformer');
    const partId = request?.partId ?? placementPart(doc, meshIds[0], aboveId ?? parentId ?? undefined) ?? '';
    const bind = request ? !!request.selection?.bind : !!meshIds.length;
    const preserve = request?.selection?.preserve ?? true;
    const changingParent = bind &&
        meshIds.some((id) => (parents.get(id) ?? null) !== parentId ||
            doc.meshes.find((m) => m.id === id)?.parentId !== null);
    const scope = kind === 'rotation'
        ? rotationScopeIds(a?.nativeCascade, aboveId, bind ? meshIds : [])
        : undefined;
    const target = {
        parent,
        parentId,
        meshIds,
        partId,
        bind,
        preserve,
        changingParent,
        aboveId,
        scope,
    };
    if (aboveId)
        return { ...target, bounds: deformerBounds(doc, aboveId, pose) };
    if (!meshIds.length && parent) {
        const bounds = parent.type === 'warp'
            ? { x: -0.05, y: -0.05, width: 1.1, height: 1.1 }
            : { x: -0.275, y: -0.275, width: 0.55, height: 0.55 };
        return { ...target, bounds };
    }
    if (request && !request.selection?.fit && !sizeStrategy)
        return { ...target, bounds: { x: 0, y: 0, width: 1, height: 1 } };
    const bounds = meshPlacementBounds(doc, new Map(meshes.map((m) => [m.id, m])), worlds, parentId, { meshIds, padding, sizeStrategy }, 0.001);
    return { ...target, bounds };
}
export const placementHandles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;
export type BoxHandle = (typeof placementHandles)[number] | 'body' | 'anchor';
export interface PlacementBox {
    bounds: PlacementBounds;
    anchor: Point;
}
export function boxPoint({ x, y, width, height }: PlacementBounds, handle: BoxHandle): Point {
    return [
        x + width * (handle.includes('w') ? 0 : handle.includes('e') ? 1 : 0.5),
        y + height * (handle.includes('n') ? 0 : handle.includes('s') ? 1 : 0.5),
    ];
}
export function movePlacementBox(box: PlacementBox, handle: BoxHandle, [dx, dy]: Point, shift: boolean, alt: boolean): PlacementBox {
    const { bounds: b, anchor: [ax, ay], } = box;
    if (handle === 'body')
        return {
            bounds: { ...b, x: b.x + dx, y: b.y + dy },
            anchor: [ax + dx, ay + dy],
        };
    if (handle === 'anchor')
        return { bounds: b, anchor: [ax + dx, ay + dy] };
    const [hx, hy] = boxPoint(b, handle);
    const anchorX = alt ? ax : 2 * b.x + b.width - hx;
    const anchorY = alt ? ay : 2 * b.y + b.height - hy;
    const horizontal = handle.includes('e') || handle.includes('w');
    const vertical = handle.includes('n') || handle.includes('s');
    const scale = (delta: number, offset: number) => Math.abs(offset) < 1e-8 ? 1 : 1 + delta / offset;
    let sx = horizontal ? scale(dx, hx - anchorX) : 1, sy = vertical ? scale(dy, hy - anchorY) : 1;
    if (shift) {
        const s = !vertical || (horizontal && Math.abs(sx - 1) > Math.abs(sy - 1)) ? sx : sy;
        sx = sy = Math.max(s, 0.001 / b.width, 0.001 / b.height);
    }
    else {
        sx = Math.max(sx, 0.001 / b.width);
        sy = Math.max(sy, 0.001 / b.height);
    }
    const x = anchorX + (b.x - anchorX) * sx, y = anchorY + (b.y - anchorY) * sy;
    return {
        bounds: { x, y, width: b.width * sx, height: b.height * sy },
        anchor: [x + (ax - b.x) * sx, y + (ay - b.y) * sy],
    };
}
export interface PlacementRotation {
    origin: Point;
    direction: number;
    handleLength: number;
}
export type PlacementGeometry = PlacementBox | PlacementRotation;
export type PlacementHandle = BoxHandle | 'pivot' | 'tip';
export function initialGeometry(target: NonNullable<ReturnType<typeof beginPlacement>>, rotation: boolean, request?: DeformerCreation): PlacementGeometry {
    const { bounds, parent } = target;
    const center = boxPoint(bounds, 'body');
    if (!rotation)
        return { bounds, anchor: center };
    const origin = request && !request.selection?.fit ? (request.pivot ?? center) : center;
    return {
        origin,
        direction: request?.direction ?? 0,
        handleLength: request?.handleLength ??
            (parent?.type === 'warp'
                ? defaultHandleLength
                : Math.max(bounds.width, bounds.height) * 0.35 + 0.08),
    };
}
export function placementDrag(initial: PlacementGeometry, parent: DeformerWorld | undefined, handle: PlacementHandle, from: Point): (to: Point, shift: boolean, alt: boolean) => PlacementGeometry {
    if (handle === 'pivot' || handle === 'tip') {
        if (!('origin' in initial))
            throw new RangeError('Invalid rotation placement');
        const { origin, direction, handleLength } = initial;
        if (handle === 'pivot') {
            const start = placementLocal(parent, from, origin);
            return (to: Point) => {
                const current = placementLocal(parent, to, start);
                return {
                    ...initial,
                    origin: [origin[0] + current[0] - start[0], origin[1] + current[1] - start[1]],
                };
            };
        }
        const guide = rotationGuideFrame(origin, parent, (x, y) => [x, -y]);
        const end = guide.toScreen(rotationTip(origin, direction, handleLength));
        const [x, y] = guide.pivot;
        const radius = Math.hypot(end[0] - x, end[1] - y);
        return (to, shift) => {
            if (to[0] === from[0] && to[1] === from[1])
                return initial;
            const dx = to[0] - x, dy = to[1] - y;
            if (Math.hypot(dx, dy) < 1e-8)
                return initial;
            const local = guide.toLocal(shift ? rotationTip(guide.pivot, snappedHeading(guide.pivot, to), radius) : to);
            const length = Math.hypot(local[0] - origin[0], local[1] - origin[1]);
            if (length < 1e-4)
                return initial;
            return {
                origin,
                direction: rotationAngle(origin, local, 0, direction),
                handleLength: shift ? handleLength : length,
            };
        };
    }
    if (!('bounds' in initial))
        throw new RangeError('Invalid warp placement');
    const seed = handle === 'anchor' ? initial.anchor : boxPoint(initial.bounds, handle);
    const start = placementLocal(parent, from, seed);
    return (to, shift, alt) => {
        const [x, y] = placementLocal(parent, to, start);
        return movePlacementBox(initial, handle, [x - start[0], y - start[1]], shift, alt);
    };
}
