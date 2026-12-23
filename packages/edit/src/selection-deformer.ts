import { evaluateDocument } from '../../eval/src/document';
import { documentCascadeRig, evaluateCascadeChannels } from '../../eval/src/document-cascade';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
import { boxPoint, meshPlacementBounds, placementFrames, placementLocal, type WarpSizeStrategy, } from './deformer-placement';
import { apply } from '../../model/src/transform';
import type { EditorDocument } from '../../model/src/document';
import type { NativeCascade } from '../../model/src/native-cascade';
export interface DeformerSelection {
    meshIds: readonly string[];
    padding: number;
    sizeStrategy?: WarpSizeStrategy;
    fit: boolean;
    bind: boolean;
    preserve: boolean;
    pose: Readonly<Record<string, number>>;
}
export function prepareSelectionDeformer(doc: EditorDocument, cascade: NativeCascade, selection: DeformerSelection): EditorDocument {
    const { meshIds, pose, fit, bind, preserve } = selection;
    const selected = new Set(meshIds);
    const node = cascade.deformers.at(-1)!;
    if (!selected.size ||
        selected.size !== meshIds.length ||
        meshIds.some((id) => !doc.meshes.some((m) => m.id === id)))
        throw new RangeError('Select at least one mesh');
    const authoring = doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
    if (bind && authoring.warps?.some((w) => w.meshIds.some((id) => selected.has(id))))
        throw new RangeError('Mesh already has a legacy warp');
    const before = new Map(evaluateDocument(doc, pose).map((m) => [m.id, m]));
    const rig = documentCascadeRig(doc, pose, false);
    const worlds = rig && evaluateNativeRigWorlds(rig, pose).worlds;
    const parent = node.parentId ? worlds?.get(node.parentId) : undefined;
    if (node.parentId && !parent)
        throw new RangeError('Missing parent deformer');
    const cols = node.columns!, rows = node.rows!;
    const worldFit = node.type === 'rotation' ||
        (selection.sizeStrategy ?? 'selection_bounds') === 'selection_bounds';
    const bounds = fit
        ? meshPlacementBounds(doc, before, worlds, worldFit ? null : node.parentId, selection, node.type === 'rotation' ? 0.001 : 0)
        : undefined;
    const form = node.grid.cells[0]!.form;
    if (bounds) {
        if (node.type === 'rotation') {
            form.origin = placementLocal(parent, boxPoint(bounds, 'body'), [0.5, 0.5]);
        }
        else {
            const points: number[] = [];
            for (let y = 0; y <= rows; y++)
                for (let x = 0; x <= cols; x++) {
                    const u = x / cols, v = y / rows;
                    points.push(...placementLocal(worldFit ? parent : undefined, [bounds.x + bounds.width * u, bounds.y + bounds.height * v], [u, v]));
                }
            form.controlPoints = points;
        }
    }
    const next: EditorDocument = { ...doc, authoring: { ...authoring, nativeCascade: cascade } };
    if (!bind)
        return next;
    const skinTargets = new Set([
        ...(authoring.skins ?? []).map((s) => s.meshId),
        ...authoring.bones.flatMap((b) => b.drawableIds),
    ]);
    const skinned = meshIds.some((id) => skinTargets.has(id));
    const unskinned = !skinned
        ? before
        : new Map(evaluateDocument({ ...doc, authoring: { ...authoring, skeletonEnabled: false } }, pose).map((m) => [m.id, m]));
    const old = new Map(cascade.bindings.map((b) => [b.meshId, b.parentId]));
    if (node.type === 'rotation' && new Set(meshIds.map((id) => old.get(id) ?? null)).size > 1)
        throw new RangeError('Choose meshes with a common parent');
    cascade.bindings = [
        ...cascade.bindings.filter((b) => !selected.has(b.meshId)),
        ...meshIds.map((meshId) => {
            const binding = { meshId, parentId: node.id };
            if (!preserve || !skinTargets.has(meshId))
                return binding;
            const existing = authoring.nativeCascade?.bindings.find((b) => b.meshId === meshId);
            if (existing)
                return { ...existing, parentId: node.id };
            const mesh = doc.meshes.find((m) => m.id === meshId)!;
            const ids = new Set([
                ...authoring.bones.map((b) => b.parameterId),
                ...mesh.grid.axes.map((a) => a.parameterId),
            ]);
            const skinPose = Object.fromEntries(doc.parameters
                .filter((p) => ids.has(p.id) && pose[p.id] !== undefined && pose[p.id] !== p.defaultValue)
                .map((p) => [p.id, Math.max(p.min, Math.min(p.max, pose[p.id]!))]));
            return Object.keys(skinPose).length ? { ...binding, skinPose } : binding;
        }),
    ];
    const { active, forGrid } = placementFrames(next, cascade, pose);
    const references = new Map<string, typeof active>();
    const points = form.controlPoints;
    const rectangle = !parent && points
        ? {
            x: points[0]!,
            y: points[1]!,
            width: points.at(-2)! - points[0]!,
            height: points.at(-1)! - points[1]!,
        }
        : worldFit && node.type === 'warp'
            ? bounds
            : undefined;
    function convert(id: string, positions: ArrayLike<number>, frame = active) {
        const oldParent = old.get(id);
        const previous = oldParent === node.parentId ? frame.previous : oldParent ? worlds?.get(oldParent) : undefined;
        const transforms = unskinned.get(id)!.vertexTransforms;
        const result = new Float32Array(positions.length);
        for (let i = 0; i < positions.length; i += 2) {
            const a = positions[i]!, b = positions[i + 1]!;
            const [x, y] = previous
                ? previous.apply(a, b)
                : old.has(id)
                    ? [a, b]
                    : apply(transforms[i / 2]!, a, b);
            const down = old.has(id) ? y : -y;
            const point = rectangle
                ? [(x - rectangle.x) / rectangle.width, (down - rectangle.y) / rectangle.height]
                : placementLocal(frame.placed, [x, down], [a, b]);
            result[i] = point[0]!;
            result[i + 1] = point[1]!;
        }
        return result;
    }
    next.meshes = doc.meshes.map((m) => {
        if (!selected.has(m.id))
            return m;
        if (!preserve)
            return { ...m, parentId: null };
        const sample = node.type === 'rotation' && parent?.type === 'warp' && old.get(m.id) === node.parentId
            ? forGrid(m.grid.axes)
            : undefined;
        if (sample &&
            authoring.objectBlendShapes?.some((s) => s.target.kind === 'mesh' && s.target.id === m.id))
            references.set(m.id, sample('default'));
        const forms = m.forms.map((positions, index) => convert(m.id, positions, sample?.(index)));
        return { ...m, parentId: null, forms };
    });
    if (!preserve)
        return next;
    if (authoring.objectChannelOverrides)
        next.authoring!.objectChannelOverrides = authoring.objectChannelOverrides.map((o) => o.target.kind === 'mesh' && selected.has(o.target.id) && o.channels.positions
            ? {
                ...o,
                channels: {
                    ...o.channels,
                    positions: Array.from(convert(o.target.id, o.channels.positions)),
                },
            }
            : o);
    if (authoring.objectBlendShapes)
        next.authoring!.objectBlendShapes = authoring.objectBlendShapes.map((s) => s.target.kind === 'mesh' && selected.has(s.target.id)
            ? {
                ...s,
                binding: {
                    ...s.binding,
                    forms: s.binding.forms.map((f) => f?.positions
                        ? {
                            ...f,
                            positions: Array.from(convert(s.target.id, f.positions, references.get(s.target.id))),
                        }
                        : f),
                },
            }
            : s);
    const after = evaluateDocument(next, pose);
    for (const id of selected) {
        const previous = before.get(id)!.positions;
        const current = after.find((m) => m.id === id)?.positions;
        if (!current ||
            current.some((v, i) => !(Math.abs(v - previous[i]!) <= 0.0001)) ||
            ((old.get(id) ?? null) !== node.parentId &&
                JSON.stringify(evaluateCascadeChannels(doc, id, pose)) !==
                    JSON.stringify(evaluateCascadeChannels(next, id, pose))))
            throw new RangeError('Cannot preserve the current mesh pose');
    }
    return next;
}
