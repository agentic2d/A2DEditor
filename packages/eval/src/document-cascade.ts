import { canvasSkin } from './canvas-skin';
import { scalarAt, colorAt, flagAt, type ChannelGrids } from './channel-sampling';
import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { resolveObjectBlendDeltas } from './object-blend';
import { resolveCascadePose } from '../../model/src/cascade-pose';
import { resolveCascadeNode } from '../../model/src/cascade-overrides';
import type { EditorDocument } from '../../model/src/document';
import { evaluateNativeRigWorlds, evaluateNativeRigGeometry, rigForms, type NativeGeometryRig, } from './native-rig-geometry';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from './grid';
export function documentCascadeRig(doc: EditorDocument, input: Readonly<Record<string, number>> = {}, includeMeshes = true): NativeGeometryRig | null {
    return resolveDocumentCascade(doc, input, includeMeshes)?.rig ?? null;
}
function resolveDocumentCascade(doc: EditorDocument, input: Readonly<Record<string, number>>, includeMeshes: boolean) {
    const native = doc.authoring?.nativeCascade;
    if (!native)
        return null;
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const values = Object.fromEntries(doc.parameters.map((p) => [
        p.id,
        Math.fround(Math.min(p.max, Math.max(p.min, input[p.id] ?? p.defaultValue))),
    ]));
    const rig: NativeGeometryRig = {
        parameters: doc.parameters.map((p) => ({
            id: p.id,
            minimum: p.min,
            maximum: p.max,
            default: p.defaultValue,
        })),
        deformers: native.deformers.map((node) => {
            let n = node;
            if (node.channelGrids) {
                const grids: ChannelGrids = new Map(Object.entries(node.channelGrids).map(([channel, grid]) => [
                    channel,
                    { axes: createGrid(grid.axes).axes, cells: grid.cells },
                ]));
                const value = (id: string) => values[id] ?? 0;
                n = {
                    ...node,
                    grid: {
                        ...node.grid,
                        cells: node.grid.cells.map((cell) => {
                            const form = { ...cell.form, ...node.channelOverrides };
                            const color = (channel: string, fallback: readonly number[]) => {
                                const sampled = colorAt(grids, channel, {
                                    red: fallback[0]!,
                                    green: fallback[1]!,
                                    blue: fallback[2]!,
                                }, value);
                                return [sampled.red, sampled.green, sampled.blue];
                            };
                            return {
                                ...cell,
                                form: {
                                    ...cell.form,
                                    opacity: scalarAt(grids, 'opacity', form.opacity ?? 1, value),
                                    reflectX: flagAt(grids, 'reflectX', form.reflectX ?? false, value),
                                    reflectY: flagAt(grids, 'reflectY', form.reflectY ?? false, value),
                                    multiplyColor: color('multiplyColor', form.multiplyColor ?? [1, 1, 1]),
                                    screenColor: color('screenColor', form.screenColor ?? [0, 0, 0]),
                                },
                            };
                        }),
                    },
                    channelOverrides: undefined,
                };
            }
            return n.blendShapes?.length
                ? resolveCascadePose(n, values, defaults)
                : resolveCascadeNode(n);
        }),
        drawables: !includeMeshes
            ? []
            : native.bindings.map((b) => {
                const mesh = doc.meshes.find((m) => m.id === b.meshId)!;
                const pending = objectChannelOverrides(doc, { kind: 'mesh', id: mesh.id })?.positions;
                return {
                    id: mesh.id,
                    parentId: b.parentId,
                    positions: Array.from(resolveObjectBlendDeltas(doc, { kind: 'mesh', id: mesh.id }, values).positions ??
                        Array(mesh.forms[0]!.length).fill(0)),
                    grid: {
                        axes: mesh.grid.axes.map((a) => ({
                            parameterId: a.parameterId,
                            keys: Array.from(a.keys),
                        })),
                        cells: mesh.forms.map((form, index) => {
                            const coordinate: number[] = [];
                            for (const axis of mesh.grid.axes) {
                                coordinate.push(index % axis.keys.length);
                                index = Math.floor(index / axis.keys.length);
                            }
                            return { coordinate, form: { vertexOffsets: pending ?? Array.from(form) } };
                        }),
                    },
                };
            }),
    };
    return { rig, values };
}
export function documentCanvasSkin(doc: EditorDocument, meshId: string) {
    return canvasSkin(doc, meshId, (id, pose) => evaluateNativeRigWorlds(documentCascadeRig(doc, pose, false)!, pose).worlds.get(id)!);
}
export function evaluateDocumentCascade(doc: EditorDocument, values: Readonly<Record<string, number>>) {
    const rig = documentCascadeRig(doc, values);
    if (!rig)
        return [];
    const drawables = rig.drawables.map((d) => {
        const delta = documentCanvasSkin(doc, d.id)?.sample(values);
        return delta ? { ...d, positions: d.positions.map((v, i) => v + delta[i]!) } : d;
    });
    return evaluateNativeRigGeometry({ ...rig, drawables }, values);
}
export interface CascadeChannels {
    opacity: number;
    multiply: readonly [
        number,
        number,
        number
    ];
    screen: readonly [
        number,
        number,
        number
    ];
}
export function evaluateCascadeChannels(doc: EditorDocument, meshId: string, input: Readonly<Record<string, number>>): CascadeChannels {
    const native = doc.authoring?.nativeCascade, binding = native?.bindings.find((b) => b.meshId === meshId);
    const result = {
        opacity: 1,
        multiply: [1, 1, 1] as [
            number,
            number,
            number
        ],
        screen: [0, 0, 0] as [
            number,
            number,
            number
        ],
    };
    let id = binding?.parentId ?? null;
    if (id === null)
        return result;
    const { rig, values } = resolveDocumentCascade(doc, input, false)!;
    while (id !== null) {
        const node = rig.deformers.find((n) => n.id === id)!;
        const source = native!.deformers.find((n) => n.id === id)!;
        if (source.enabled === false)
            result.opacity = 0;
        const cells = rigForms(node.grid), vector = samplePositions(createGrid(node.grid.axes), cells.map((v) => Float32Array.of(v.opacity ?? 1, 0, ...(v.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(v.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), values)!;
        result.opacity = Math.fround(result.opacity * vector[0]!);
        for (let i = 0; i < 3; i++) {
            result.multiply[i] = Math.fround(result.multiply[i]! * vector[2 + i]!);
            result.screen[i] = Math.fround(result.screen[i]! + vector[5 + i]! - Math.fround(result.screen[i]! * vector[5 + i]!));
        }
        id = node.parentId;
    }
    return result;
}
export function inverseDocumentCascade(doc: EditorDocument, values: Readonly<Record<string, number>>, meshId: string, target: readonly [
    number,
    number
], seed: readonly [
    number,
    number
], uncapped = false) {
    const binding = doc.authoring?.nativeCascade?.bindings.find((b) => b.meshId === meshId);
    if (!binding)
        return null;
    if (binding.parentId === null)
        return { local: [target[0], -target[1]] as const, residual: 0, converged: true };
    const rig = documentCascadeRig(doc, values)!;
    const world = evaluateNativeRigWorlds(rig, values).worlds.get(binding.parentId);
    if (!world?.inverse)
        throw new RangeError('Missing native inverse');
    return world.inverse(target[0], -target[1], seed, uncapped);
}
