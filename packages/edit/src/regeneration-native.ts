import type { NativeCascade, CascadeForm } from '../../model/src/native-cascade';
import { createGrid } from '../../model/src/grid';
import { rigForms } from '../../eval/src/native-rig-geometry';
import { gridCorners } from '../../eval/src/grid';
import { samplePositions } from '../../eval/src/grid';
type Node = NativeCascade['deformers'][number];
type Pick = <T>(g: T, n: T, m: T, target: string, field: string) => T;
export function mergeNativeDeformer(g: Node, n: Node, m: Node, pick: Pick): Node {
    const axes = new Map<string, number[]>();
    for (const node of [n, m])
        for (const axis of node.grid.axes) {
            const keys = axes.get(axis.parameterId) ?? [];
            for (const key of axis.keys)
                if (!keys.some((k) => Math.abs(k - key) < 0.001))
                    keys.push(key);
            axes.set(axis.parameterId, keys);
        }
    const grid = createGrid([...axes].map(([parameterId, keys]) => ({ parameterId, keys: keys.sort((a, b) => a - b) })));
    if (grid.cellCount > 4096)
        throw new RangeError('Native regeneration form budget');
    const sample = (node: Node, values: Record<string, number>): CascadeForm => {
        const source = createGrid(node.grid.axes), forms = rigForms(node.grid);
        const coordinates = { ...values };
        for (const axis of source.axes)
            coordinates[axis.parameterId] = Math.min(axis.keys.at(-1)!, Math.max(axis.keys[0]!, values[axis.parameterId]!));
        const vector = (read: (f: CascadeForm) => readonly number[]) => {
            const result = samplePositions(source, forms.map((f) => {
                const v = read(f);
                return new Float32Array(v.length % 2 ? [...v, 0] : v);
            }), coordinates);
            if (!result)
                throw new RangeError('Native regeneration sampling failed');
            return Array.from(result).slice(0, read(forms[0]!).length);
        };
        const scalar = (read: (f: CascadeForm) => number) => vector((f) => [read(f)])[0]!;
        return {
            origin: vector((f) => f.origin ?? [0, 0]),
            angleDegrees: scalar((f) => f.angleDegrees ?? 0),
            scale: scalar((f) => f.scale ?? 1),
            ...(node.type === 'warp' ? { controlPoints: vector((f) => f.controlPoints!) } : {}),
            opacity: scalar((f) => f.opacity ?? 1),
            multiplyColor: vector((f) => f.multiplyColor ?? [1, 1, 1, 1]),
            screenColor: vector((f) => f.screenColor ?? [0, 0, 0, 0]),
            reflectX: gridCorners(source, coordinates)!.every((c) => c.weight <= 0 || forms[c.linearIndex]!.reflectX === true),
            reflectY: gridCorners(source, coordinates)!.every((c) => c.weight <= 0 || forms[c.linearIndex]!.reflectY === true),
        };
    };
    const cells = Array.from({ length: grid.cellCount }, (_, cell) => {
        let index = cell;
        const coordinate: number[] = [], values: Record<string, number> = {};
        for (const axis of grid.axes) {
            const k = index % axis.keys.length;
            coordinate.push(k);
            values[axis.parameterId] = axis.keys[k]!;
            index = Math.floor(index / axis.keys.length);
        }
        const a = sample(g, values), b = sample(n, values), c = sample(m, values);
        const form: CascadeForm = {
            origin: b.origin,
            scale: b.scale,
            angleDegrees: Math.fround(b.angleDegrees! + Math.fround(c.angleDegrees! - a.angleDegrees!)),
            reflectX: pick(a.reflectX, b.reflectX, c.reflectX, m.id, 'reflectX'),
            reflectY: pick(a.reflectY, b.reflectY, c.reflectY, m.id, 'reflectY'),
            opacity: pick(a.opacity, b.opacity, c.opacity, m.id, 'opacity'),
            multiplyColor: pick(a.multiplyColor, b.multiplyColor, c.multiplyColor, m.id, 'multiplyColor'),
            screenColor: pick(a.screenColor, b.screenColor, c.screenColor, m.id, 'screenColor'),
            ...(n.type === 'warp'
                ? {
                    controlPoints: b.controlPoints!.map((v, i) => Math.fround(v + Math.fround(c.controlPoints![i]! - a.controlPoints![i]!))),
                }
                : {}),
        };
        return {
            coordinate,
            form: Object.fromEntries(Object.entries(form).filter(([, v]) => v !== undefined)),
        };
    });
    const merged: Node = {
        ...n,
        grid: {
            axes: grid.axes.map((a) => ({ parameterId: a.parameterId, keys: Array.from(a.keys) })),
            cells,
        },
        channelOverrides: pick(g.channelOverrides, n.channelOverrides, m.channelOverrides, m.id, 'channelOverrides'),
        geometryOverrides: pick(g.geometryOverrides, n.geometryOverrides, m.geometryOverrides, m.id, 'geometryOverrides'),
        blendShapes: pick(g.blendShapes, n.blendShapes, m.blendShapes, m.id, 'blendShapes'),
    };
    return Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== undefined)) as unknown as Node;
}
