import { generateHeadBody } from './head-body';
import { generateHairPhysics } from './hair-physics';
import { expressionGrid } from '../../../core/src/rig/expression-grid';
import { regenerate } from '../regeneration';
import { generatedRig } from '../../../model/src/regeneration';
import { irisJellyGrid } from '../../../core/src/rig/iris-jelly-grid';
import { alphaCentroid } from '../../../core/src/rig/alpha-centroid';
import { eyebrowGrid } from '../../../core/src/rig/eyebrow-grid';
import { createGrid } from '../../../model/src/grid';
import { gridCorners } from '../../../eval/src/grid';
import { rasterMesh } from './raster-mesh';
import type { EditorDocument, Parameter } from '../../../model/src/document';
import type { AppearanceForms } from '../../../model/src/appearance';
import { effectiveClassification } from './layer-classification';
import { exact, schema } from './schema';
import type { EditCommand } from './types';
export interface RigGenerateCommand {
    type: 'rig.generate';
}
export function generateRig(d: EditorDocument): EditorDocument {
    const previous = d.authoring?.generation;
    if (previous?.generated) {
        const changed = Object.keys(previous.pendingClassifications).length ||
            previous.refreshLayerIds.length ||
            d.authoring!.layers.some((l) => l.kind === 'raster' &&
                !previous.referenceLayerIds.includes(l.id) &&
                !previous.layerIds.includes(l.id));
        if (!changed)
            return d;
        if (!previous.baseline)
            throw new RangeError('Generation baseline missing; cannot safely migrate legacy workspace');
        const fresh = generateRig({
            ...d,
            meshes: d.authoring?.regeneration ? regenerateSeedMeshes(d) : d.meshes,
            parameters: d.parameters.filter((p) => !previous.baseline!.parameters.some((b) => b.id === p.id)),
            authoring: {
                ...d.authoring!,
                warps: d.authoring!.warps?.filter((w) => !['generated-hair-front-physics', 'generated-hair-back-physics'].includes(w.id)),
                hairPhysics: d.authoring!.hairPhysics?.filter((w) => !['generated-hair-front-physics', 'generated-hair-back-physics'].includes(w.id)),
                appearanceForms: [],
                regeneration: undefined,
                generation: { ...previous, generated: false },
            },
        });
        const baseline = previous.baseline;
        const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
        const merge = <T>(old: Record<string, T>, current: Record<string, T>, next: Record<string, T>): Record<string, T> => {
            const result: Record<string, T> = {};
            for (const key of new Set([
                ...Object.keys(old),
                ...Object.keys(current),
                ...Object.keys(next),
            ])) {
                const combine = (base: unknown, authored: unknown, generated: unknown): unknown => {
                    if (same(authored, base))
                        return generated;
                    if (authored === undefined || generated === undefined)
                        return authored;
                    if (Array.isArray(base) &&
                        Array.isArray(authored) &&
                        Array.isArray(generated) &&
                        base.length === authored.length &&
                        base.length === generated.length &&
                        base.every((cell) => cell && typeof cell === 'object' && !Array.isArray(cell))) {
                        return generated.map((cell, i) => combine(base[i], authored[i], cell));
                    }
                    if (base &&
                        authored &&
                        generated &&
                        typeof base === 'object' &&
                        typeof authored === 'object' &&
                        typeof generated === 'object' &&
                        !Array.isArray(base) &&
                        !Array.isArray(authored) &&
                        !Array.isArray(generated)) {
                        const b = base as Record<string, unknown>;
                        const m = authored as Record<string, unknown>;
                        const n = generated as Record<string, unknown>;
                        return Object.fromEntries([...new Set([...Object.keys(b), ...Object.keys(m), ...Object.keys(n)])]
                            .map((field) => [field, combine(b[field], m[field], n[field])])
                            .filter(([, value]) => value !== undefined));
                    }
                    return authored;
                };
                const value = combine(old[key], current[key], next[key]) as T | undefined;
                if (value !== undefined)
                    result[key] = value;
            }
            return result;
        };
        const keyed = (items: readonly Parameter[]) => Object.fromEntries(items.map((p) => [p.id, p]));
        const parameters = structuredClone(Object.values(merge(keyed(baseline.parameters), keyed(d.parameters.filter((p) => baseline.parameters.some((b) => b.id === p.id))), keyed(fresh.parameters.filter((p) => !d.parameters.some((v) => v.id === p.id) ||
            baseline.parameters.some((v) => v.id === p.id))))));
        const looks = (items: readonly AppearanceForms[]) => Object.fromEntries(items.map((f) => [f.meshId, f]));
        const oldLooks = looks(baseline.appearance);
        const mineLooks = looks(d.authoring!.appearanceForms ?? []);
        const appearanceForms = Object.values(merge(oldLooks, mineLooks, looks(fresh.authoring!.appearanceForms ?? []))).map((merged) => {
            const base = oldLooks[merged.meshId], mine = mineLooks[merged.meshId], next = fresh.authoring!.appearanceForms?.find((f) => f.meshId === merged.meshId);
            if (!base || !mine || !next || same(base, mine) || same(base, next))
                return merged;
            const axes = new Map<string, number[]>();
            for (const record of [base, mine, next])
                for (const axis of record.axes)
                    axes.set(axis.parameterId, [...new Set([...(axes.get(axis.parameterId) ?? []), ...axis.keys])].sort((a, b) => a - b));
            const union = [...axes]
                .filter(([id]) => fresh.parameters.some((p) => p.id === id))
                .map(([parameterId, keys]) => ({ parameterId, keys }));
            const grid = createGrid(union);
            const sample = (record: AppearanceForms, values: Record<string, number>) => {
                const corners = gridCorners(createGrid(record.axes), Object.fromEntries(record.axes.map((axis) => [
                    axis.parameterId,
                    Math.max(axis.keys[0]!, Math.min(axis.keys.at(-1)!, values[axis.parameterId] ??
                        d.parameters.find((p) => p.id === axis.parameterId)?.defaultValue ??
                        axis.keys[0]!)),
                ])));
                if (!corners)
                    throw new RangeError('Cannot sample regeneration channel residual');
                const result = { opacity: 0, drawOrder: 0, multiply: [0, 0, 0], screen: [0, 0, 0] };
                for (const c of corners) {
                    const f = record.forms[c.linearIndex]!;
                    result.opacity += f.opacity * c.weight;
                    result.drawOrder += f.drawOrder * c.weight;
                    for (let i = 0; i < 3; i++) {
                        result.multiply[i]! += f.multiply[i]! * c.weight;
                        result.screen[i]! += f.screen[i]! * c.weight;
                    }
                }
                return result;
            };
            return {
                ...next,
                axes: union,
                forms: Array.from({ length: grid.cellCount }, (_, index) => {
                    const values: Record<string, number> = {};
                    let stride = 1;
                    for (const axis of union) {
                        values[axis.parameterId] = axis.keys[Math.floor(index / stride) % axis.keys.length]!;
                        stride *= axis.keys.length;
                    }
                    const g = sample(base, values), m = sample(mine, values), n = sample(next, values);
                    return {
                        opacity: n.opacity + m.opacity - g.opacity,
                        drawOrder: n.drawOrder + m.drawOrder - g.drawOrder,
                        multiply: n.multiply.map((v, i) => v + m.multiply[i]! - g.multiply[i]!) as [
                            number,
                            number,
                            number
                        ],
                        screen: n.screen.map((v, i) => v + m.screen[i]! - g.screen[i]!) as [
                            number,
                            number,
                            number
                        ],
                    };
                }),
            };
        });
        for (const form of [...appearanceForms, ...(d.authoring!.appearanceForms ?? [])])
            for (const axis of form.axes) {
                const parameter = parameters.find((p) => p.id === axis.parameterId);
                if (parameter) {
                    parameter.min = Math.min(parameter.min, ...axis.keys);
                    parameter.max = Math.max(parameter.max, ...axis.keys);
                }
            }
        const geometry = d.authoring?.regeneration
            ? regenerate({ ...d, authoring: { ...d.authoring!, appearanceForms: [] } }, generatedRig(fresh)).document
            : fresh;
        return {
            ...fresh,
            meshes: geometry.meshes,
            parameters: [
                ...geometry.parameters.filter((p) => !fresh.parameters.some((v) => v.id === p.id) &&
                    geometry.meshes.some((m) => m.grid.axes.some((a) => a.parameterId === p.id))),
                ...d.parameters.filter((p) => !baseline.parameters.some((b) => b.id === p.id)),
                ...parameters,
            ],
            authoring: {
                ...fresh.authoring!,
                regeneration: geometry.authoring?.regeneration,
                appearanceForms,
            },
        };
    }
    if (d.authoring) {
        const meshes = [...d.meshes];
        const layers = d.authoring.layers.map((l) => {
            if (l.meshId ||
                d.authoring?.generation?.referenceLayerIds.includes(l.id) ||
                l.kind === 'group')
                return l;
            const mesh = rasterMesh({ ...d, meshes }, l);
            meshes.push(mesh);
            return { ...l, meshId: mesh.id };
        });
        d = { ...d, meshes, authoring: { ...d.authoring, layers } };
    }
    const a = d.authoring;
    if (!a?.layers.length)
        throw new RangeError('rig_generate requires authoring layers');
    const layers = a.layers.filter((l) => l.kind === 'raster' && !a.generation?.referenceLayerIds.includes(l.id));
    const presets: {
        meshId: string;
        parameterId: string;
        height: number;
        pivot?: [
            number,
            number
        ];
        expression?: 'blink' | 'mouth';
        bounds?: readonly [
            number,
            number,
            number,
            number
        ];
    }[] = [];
    const groups = new Map<string, {
        type: string;
        ids: number[];
    }>();
    for (const l of layers) {
        const c = effectiveClassification(d, l.id), name = c.parameter.trim();
        const iris = c.type === 'PRESET' &&
            c.role === 'IRIDES' &&
            (c.side === 'LEFT' || c.side === 'RIGHT') &&
            !name &&
            c.switch_id === 0;
        const brow = c.type === 'PRESET' &&
            c.role === 'EYEBROW' &&
            (c.side === 'LEFT' || c.side === 'RIGHT') &&
            !name &&
            c.switch_id === 0;
        const blink = c.type === 'PRESET' &&
            c.role === 'EYEWHITE' &&
            (c.side === 'LEFT' || c.side === 'RIGHT') &&
            !name &&
            c.switch_id === 0;
        const mouth = c.type === 'PRESET' && c.role === 'MOUTH' && c.side === 'NONE' && !name && c.switch_id === 0;
        if (c.type === 'PRESET' &&
            [
                'FRONT_HAIR',
                'BACK_HAIR',
                'FACE',
                'FACE_DETAIL',
                'NECK',
                'TOPWEAR',
                'BOTTOMWEAR',
                'LEGWEAR',
                'FOOTWEAR',
                'HANDWEAR',
                'HEADWEAR',
                'EAR',
                'NOSE',
            ].includes(c.role) &&
            (c.side === 'NONE' ||
                c.role === 'LEGWEAR' ||
                c.role === 'FOOTWEAR' ||
                (c.role === 'HANDWEAR' && (c.side === 'LEFT' || c.side === 'RIGHT'))) &&
            !name &&
            c.switch_id === 0)
            continue;
        if (!blink &&
            !mouth &&
            !brow &&
            !iris &&
            (c.type === 'PRESET' || !name || c.role !== 'UNKNOWN' || c.side !== 'NONE'))
            throw new RangeError(`Unsupported rig_generate classification: ${l.id}; supported: UNKNOWN/NONE custom TOGGLE or SWITCH with parameter`);
        if (!l.meshId)
            throw new RangeError(`Layer has no editable mesh: ${l.id}`);
        for (const id of [l.meshId!]) {
            if (!d.meshes.some((m) => m.id === id))
                throw new RangeError(`Missing mesh: ${id}`);
            if (layers.some((other) => other.id !== l.id && other.meshId === id))
                throw new RangeError(`Shared generated mesh: ${id}`);
            if (a.appearanceForms?.some((f) => f.meshId === id))
                throw new RangeError(`Existing appearance edits require unsupported generation baseline: ${id}`);
        }
        if (brow || iris || blink || mouth) {
            const parameterId = mouth
                ? 'ParamMouthForm'
                : blink
                    ? `ParamEye${c.side === 'LEFT' ? 'L' : 'R'}Open`
                    : iris
                        ? 'ParamEyeBallForm'
                        : c.side === 'LEFT'
                            ? 'ParamBrowLY'
                            : 'ParamBrowRY';
            if (d.parameters.some((p) => p.id === parameterId))
                throw new RangeError(`Existing parameter: ${parameterId}`);
            const mesh = d.meshes.find((m) => m.id === l.meshId)!;
            if (mesh.grid.axes.length || mesh.parentId !== null)
                throw new RangeError('Eyebrow preset requires an unrigged canvas-space mesh');
            presets.push({
                meshId: l.meshId!,
                parameterId,
                height: l.bounds[3],
                expression: mouth ? 'mouth' : blink ? 'blink' : undefined,
                bounds: l.bounds,
                ...(iris
                    ? {
                        pivot: alphaCentroid(d.textures?.find((t) => t.id === l.textureId), l.bounds),
                    }
                    : {}),
            });
            continue;
        }
        const g = groups.get(name);
        if (g && g.type !== c.type)
            throw new RangeError(`Conflicting parameter types: ${name}`);
        if (d.parameters.some((p) => p.id === name))
            throw new RangeError(`Existing parameter requires unsupported generation baseline: ${name}`);
        if (g)
            g.ids.push(c.switch_id);
        else
            groups.set(name, { type: c.type, ids: [c.switch_id] });
    }
    const parameters: Parameter[] = [], keys = new Map<string, number[]>();
    for (const [name, g] of groups) {
        const k = g.type === 'TOGGLE' ? [0, 1] : [...new Set(g.ids)].sort((a, b) => a - b);
        if (k.length < 2)
            throw new RangeError(`Switch requires at least two distinct IDs: ${name}`);
        keys.set(name, k);
        parameters.push({ id: name, name, min: k[0]!, max: k[k.length - 1]!, defaultValue: k[0]! });
    }
    const forms: AppearanceForms[] = [];
    for (const l of layers) {
        if (effectiveClassification(d, l.id).type === 'PRESET')
            continue;
        const c = effectiveClassification(d, l.id), parameterId = c.parameter.trim(), k = keys.get(parameterId)!;
        for (const meshId of [l.meshId!]) {
            const base = a.appearances?.find((m) => m.meshId === meshId);
            forms.push({
                meshId,
                axes: [{ parameterId, keys: k }],
                forms: k.map((v) => ({
                    opacity: c.type === 'TOGGLE' ? v : v === c.switch_id ? 1 : 0,
                    drawOrder: base?.drawOrder ?? 0,
                    multiply: base?.multiply ?? [1, 1, 1],
                    screen: base?.screen ?? [0, 0, 0],
                })),
            });
        }
    }
    const hair = generateHairPhysics(d, layers.map((l) => ({ ...l, classificationOverride: effectiveClassification(d, l.id) })), parameters);
    const meshes = [...d.meshes];
    for (const parameterId of new Set(presets.map((p) => p.parameterId)))
        parameters.push({
            id: parameterId,
            min: parameterId.endsWith('Open') ? 0 : -1,
            max: 1,
            defaultValue: parameterId.endsWith('Open') ? 1 : 0,
        });
    if (presets.some((p) => p.expression === 'mouth'))
        parameters.push({ id: 'ParamMouthOpenY', min: 0, max: 1, defaultValue: 0 });
    for (const preset of presets) {
        const index = meshes.findIndex((m) => m.id === preset.meshId);
        const mesh = meshes[index]!;
        const frameHeight = a.canvas.height;
        const deltas = preset.expression
            ? expressionGrid(Array.from(mesh.forms[0]!), preset.bounds!, [0, 0, a.canvas.width, frameHeight], preset.expression)
            : preset.pivot
                ? irisJellyGrid(mesh.forms[0]!, ...preset.pivot, frameHeight, frameHeight)
                : eyebrowGrid(mesh.forms[0]!.length / 2, preset.height, frameHeight);
        meshes[index] = {
            ...mesh,
            grid: createGrid(preset.expression === 'mouth'
                ? [
                    { parameterId: preset.parameterId, keys: [-1, 0, 1] },
                    { parameterId: 'ParamMouthOpenY', keys: [0, 1] },
                ]
                : [
                    {
                        parameterId: preset.parameterId,
                        keys: preset.expression === 'blink' ? [0, 1] : [-1, 0, 1],
                    },
                ]),
            forms: deltas.map((delta) => Float32Array.from(mesh.forms[0]!, (v, i) => Math.fround(v + Math.fround(delta[i]! * (preset.expression ? 1 : frameHeight))))),
        };
    }
    const result: EditorDocument = {
        ...d,
        parameters: [...d.parameters, ...parameters],
        meshes,
        authoring: {
            ...a,
            ...hair,
            appearanceForms: [...(a.appearanceForms ?? []), ...forms],
            layers: a.layers.map((l) => layers.includes(l) ? { ...l, classificationOverride: effectiveClassification(d, l.id) } : l),
            generation: {
                generated: true,
                layerIds: layers.map((l) => l.id),
                pendingClassifications: {},
                referenceLayerIds: [...(a.generation?.referenceLayerIds ?? [])],
                refreshLayerIds: [],
                baseline: {
                    parameters: structuredClone(parameters.filter((p) => forms.some((f) => f.axes.some((axis) => axis.parameterId === p.id)) ||
                        presets.some((preset) => preset.parameterId === p.id))),
                    appearance: structuredClone(forms),
                },
            },
        },
    };
    const rigged = generateHeadBody(result);
    return regenerate(rigged, generatedRig(rigged), true).document;
}
export const rigGenerateCommands = [
    {
        type: 'rig.generate',
        schema: schema({ type: { const: 'rig.generate' } }),
        parse(v: Record<string, unknown>): RigGenerateCommand {
            exact(v, ['type']);
            return { type: 'rig.generate' };
        },
        apply(d: EditorDocument, c: EditCommand) {
            if (c.type !== 'rig.generate')
                throw new RangeError('Command mismatch');
            return generateRig(d);
        },
    },
];
function regenerateSeedMeshes(d: EditorDocument): EditorDocument['meshes'] {
    const baseline = d.authoring!.regeneration!.baseline;
    return d.meshes.map((mesh) => {
        const source = baseline.meshes.find((m) => m.id === mesh.id);
        if (!source)
            return mesh;
        const grid = createGrid(source.grid);
        const corners = gridCorners(grid, Object.fromEntries(grid.axes.map((a) => {
            const parameter = baseline.parameters.find((p) => p.id === a.parameterId);
            return [a.parameterId, parameter?.defaultValue ?? 0];
        })));
        if (!corners)
            throw new RangeError('Cannot sample generated neutral geometry');
        const positions = new Float32Array(source.forms[0]!.length);
        for (let i = 0; i < positions.length; i++) {
            let value = 0;
            for (const c of corners)
                value += source.forms[c.linearIndex]![i]! * c.weight;
            positions[i] = value;
        }
        return { ...mesh, grid: createGrid([]), forms: [positions] };
    });
}
