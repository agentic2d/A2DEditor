import { bindBracketUnchecked, EPS_KEY } from '../../eval/src/bracket';
import type { EditorDocument } from '../../model/src/document';
export function isMeshBrushKey(keys: Float32Array, value: number) {
    const bracket = bindBracketUnchecked(keys, value);
    return !!bracket && bracket.fraction === 0 && Math.abs(keys[bracket.index]! - value) < EPS_KEY;
}
type BrushPose = {
    kind: 'ready';
    changes: Record<string, number>;
} | {
    kind: 'locked' | 'off-key' | 'no-common-key';
    parameterId: string;
} | {
    kind: 'selection';
};
export function canvasBrushPose(doc: EditorDocument, selection: readonly string[], pose: Readonly<Record<string, number>>, locks: readonly string[], snap: boolean): BrushPose {
    const warp = selection.length === 1
        ? doc.authoring?.nativeCascade?.deformers.find((n) => n.id === selection[0] && n.type === 'warp')
        : undefined;
    const selected = new Set(selection);
    const meshes = warp ? [] : doc.meshes.filter((m) => selected.has(m.id));
    if (!warp && (!meshes.length || meshes.length !== selection.length))
        return { kind: 'selection' };
    const axes = warp ? warp.grid.axes : meshes.flatMap((m) => m.grid.axes);
    const tracks = new Map<string, (Float32Array | readonly number[])[]>();
    for (const axis of axes) {
        const group = tracks.get(axis.parameterId) ?? [];
        group.push(axis.keys);
        tracks.set(axis.parameterId, group);
    }
    const changes = new Map<string, number>();
    for (const parameter of doc.parameters) {
        const parameterId = parameter.id;
        const group = tracks.get(parameterId);
        if (!group)
            continue;
        const current = pose[parameterId] ?? parameter.defaultValue;
        if (group.every((keys) => keys instanceof Float32Array ? isMeshBrushKey(keys, current) : keys.includes(current)))
            continue;
        if (locks.includes(parameterId))
            return { kind: 'locked', parameterId };
        if (!snap)
            return { kind: 'off-key', parameterId };
        let common = new Set(group[0]!);
        for (const keys of group.slice(1)) {
            const intersection = new Set<number>();
            for (const key of keys)
                if (common.has(key))
                    intersection.add(key);
            common = intersection;
        }
        let closest: number | undefined;
        for (const key of common) {
            const value = Math.min(parameter.max, Math.max(parameter.min, key));
            if (value !== key && Math.fround(value) !== key)
                continue;
            if (closest === undefined || Math.abs(value - current) < Math.abs(closest - current))
                closest = value;
        }
        if (closest === undefined)
            return { kind: 'no-common-key', parameterId };
        changes.set(parameterId, closest);
    }
    return { kind: 'ready', changes: Object.fromEntries(changes) };
}
