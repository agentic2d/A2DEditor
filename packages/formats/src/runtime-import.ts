import { normalizeRuntimePixelUnits } from './runtime-units';
import { importMotion3 } from './motion3';
import { importExpression3 } from './expression3';
import { validateRuntimeCapabilities, decodeLegacyGraph, LEGACY_GRAPH } from './legacy-graph';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { CascadeBlendShape } from '../../model/src/cascade-blend';
import type { NativeCascade } from '../../model/src/native-cascade';
import type { ObjectBlendBinding, ObjectBlendShape, ObjectBlendForm, } from '../../model/src/object-blend';
import type { RGB } from '../../model/src/appearance';
import { createGrid } from '../../model/src/grid';
import { decodePng } from './png';
export async function importRuntimeModel(files: ReadonlyMap<string, Uint8Array>): Promise<EditorDocument> {
    const model = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(files.get('model.json')));
    validateRuntimeCapabilities(model);
    if (model.extensions?.[LEGACY_GRAPH])
        return decodeLegacyGraph(model.extensions[LEGACY_GRAPH]);
    if (model.runtimeSchemaVersion !== '1.1-rig')
        throw new RangeError('Unsupported runtime model');
    const runtimeCanvas = structuredClone(model.canvas);
    const sourceCanvas = { width: model.canvas.width, height: model.canvas.height };
    normalizeRuntimePixelUnits(model, 1);
    const rgb = (v: number[] | undefined, fallback: RGB): RGB => v ? [v[0]!, v[1]!, v[2]!] : fallback;
    const grid = (g: {
        axes: {
            parameterId: string;
            keys: number[];
        }[];
        cells: {
            coordinate: number[];
            form: Record<string, unknown>;
        }[];
    }, field: string) => {
        const result = createGrid(g.axes);
        const forms = Array<Float32Array>(result.cellCount);
        for (const cell of g.cells) {
            const index = cell.coordinate.reduce((n, c, i) => n + c * g.axes.slice(0, i).reduce((n, a) => n * a.keys.length, 1), 0);
            if (forms[index])
                throw new RangeError('Duplicate runtime grid cell');
            forms[index] = Float32Array.from(cell.form[field] as number[]);
        }
        if (forms.some((f) => !f) || g.cells.length !== result.cellCount)
            throw new RangeError('Incomplete runtime grid');
        return { grid: result, forms };
    };
    const textureId = (id: string) => (id === '__a2dr_solid' ? '__a2dr_imported_solid' : id);
    const textures = await Promise.all((model.resources.textures as {
        id: string;
        path: string;
    }[]).map(async (r) => {
        const bytes = files.get(r.path);
        if (!bytes)
            throw new RangeError('Missing runtime texture');
        return { id: textureId(r.id), ...(await decodePng(bytes)) };
    }));
    const deformers: NativeCascade['deformers'][number][] = model.deformers.map((n: Record<string, unknown>) => {
        if (n.type !== 'warp' && n.type !== 'rotation')
            throw new RangeError('Unsupported runtime deformer');
        const node = Object.fromEntries(Object.entries(n).filter(([k]) => [
            'id',
            'parentId',
            'partId',
            'visible',
            'enabled',
            'type',
            'baseAngle',
            'rows',
            'columns',
            'bilinear',
            'grid',
        ].includes(k)));
        const g = node.grid as {
            cells: {
                form: Record<string, unknown>;
            }[];
        };
        for (const cell of g.cells) {
            const { type, ...form } = cell.form;
            if (type !== undefined && type !== n.type)
                throw new RangeError('Runtime deformer form type mismatch');
            for (const key of ['multiplyColor', 'screenColor']) {
                const color = form[key];
                if (Array.isArray(color) && color.length === 3)
                    form[key] = [...color, key === 'multiplyColor' ? 1 : 0];
            }
            cell.form = form;
        }
        if (Array.isArray(n.blendShapes)) {
            const blends = n.blendShapes as {
                parameterId: string;
                keys: number[];
                neutralValue: number;
                forms: Record<string, number | number[]>[];
                constraints?: {
                    parameterId: string;
                    keys: {
                        key: number;
                        weight: number;
                    }[];
                }[];
            }[];
            Object.assign(node, {
                blendShapes: blends.map((b, index): CascadeBlendShape => ({
                    id: `${n.id}:${index}`,
                    parameterId: b.parameterId,
                    keys: b.keys,
                    neutralIndex: b.keys.indexOf(b.neutralValue),
                    forms: b.forms.map((f, i) => i === b.keys.indexOf(b.neutralValue)
                        ? null
                        : {
                            ...Object.fromEntries(Object.entries(f).filter(([k]) => !['multiplyColor', 'screenColor'].includes(k))),
                            multiplyColor: rgb(f.multiplyColor as number[], [1, 1, 1]),
                            screenColor: rgb(f.screenColor as number[], [0, 0, 0]),
                        }),
                    limits: (b.constraints ?? []).map((c) => ({
                        parameterId: c.parameterId,
                        points: c.keys.map((k) => ({ value: k.key, weight: k.weight })),
                    })),
                })),
            });
        }
        return node;
    });
    type Drawable = {
        id: string;
        parentId: string | null;
        partId: string | null;
        textureId: string;
        positions: number[];
        uvs: number[];
        indices: number[];
        visible: boolean;
        opacity: number;
        drawOrder: number;
        multiplyColor: number[];
        screenColor: number[];
        blendMode: number;
        grid: Parameters<typeof grid>[0];
        blendShapes?: ObjectBlendBinding[];
        maskedBy?: string[];
        invertMask?: boolean;
        culling?: boolean;
    };
    const drawables = model.drawables as Drawable[];
    const doc: EditorDocument = {
        schemaVersion: 1,
        parameters: model.parameters.map((p: {
            id: string;
            minimum: number;
            maximum: number;
            default: number;
            repeat: boolean;
            type: string;
        }) => ({
            id: p.id,
            min: p.minimum,
            max: p.maximum,
            defaultValue: p.default,
            repeat: p.repeat,
            kind: p.type === 'BLEND_SHAPE' ? 'blend_shape' : 'normal',
        })),
        rotations: [],
        textures,
        meshes: drawables.map((d) => ({
            id: d.id,
            parentId: null,
            textureId: textureId(d.textureId),
            uvs: Float32Array.from(d.uvs),
            indices: Uint16Array.from(d.indices),
            ...(() => {
                const g = grid(d.grid, 'vertexOffsets');
                return {
                    grid: g.grid,
                    forms: g.forms.map((f) => Float32Array.from(f, (v, i) => v + d.positions[i]!)),
                };
            })(),
        })),
        authoring: {
            canvas: sourceCanvas,
            layers: [],
            bones: [],
            nativeCascade: {
                coordinateSpace: 'cubism-y-down',
                runtimeCanvas,
                ...(model.renderGroups ? { renderGroups: model.renderGroups } : {}),
                ...(model.ownershipOnlyParts !== undefined
                    ? { ownershipOnlyParts: model.ownershipOnlyParts }
                    : {}),
                deformers,
                bindings: drawables.map((d) => ({ meshId: d.id, parentId: d.parentId })),
            },
            parts: model.parts.map((p: {
                id: string;
                parentId: string | null;
                visible: boolean;
                enabled?: boolean;
                groupMode?: 'pass-through' | 'isolated';
                opacity: number;
                drawOrder: number;
            }) => ({
                id: p.id,
                name: p.id,
                parentId: p.parentId,
                visible: p.visible ?? true,
                opacity: p.opacity ?? 1,
                ...(p.drawOrder !== undefined ? { drawOrder: p.drawOrder } : {}),
                offscreen: p.groupMode !== 'pass-through',
                groupMode: p.groupMode ?? 'isolated',
                ...(p.enabled !== undefined ? { enabled: p.enabled } : {}),
            })),
            masks: drawables.map((d) => ({
                meshId: d.id,
                maskedBy: d.maskedBy ?? [],
                invert: d.invertMask ?? false,
                culling: d.culling ?? false,
            })),
            appearances: drawables.map((d) => ({
                meshId: d.id,
                partId: d.partId,
                visible: d.visible,
                opacity: 1,
                drawOrder: 0,
                multiply: [1, 1, 1],
                screen: [0, 0, 0],
                blend: d.blendMode === 1 ? 'additive' : d.blendMode === 2 ? 'multiplicative' : 'normal',
            })),
            appearanceForms: drawables.map((d) => ({
                meshId: d.id,
                axes: d.grid.axes,
                forms: [...d.grid.cells]
                    .sort((a, b) => {
                    const index = (c: typeof a) => c.coordinate.reduce((n, v, i) => n + v * d.grid.axes.slice(0, i).reduce((n, a) => n * a.keys.length, 1), 0);
                    return index(a) - index(b);
                })
                    .map((c) => ({
                    opacity: c.form.opacity as number,
                    drawOrder: c.form.drawOrder as number,
                    multiply: rgb(c.form.multiplyColor as number[], [1, 1, 1]),
                    screen: rgb(c.form.screenColor as number[], [0, 0, 0]),
                })),
            })),
            partForms: model.parts
                .filter((p: {
                grid?: unknown;
            }) => p.grid)
                .map((p: {
                id: string;
                grid: Parameters<typeof grid>[0];
            }) => ({
                partId: p.id,
                axes: p.grid.axes,
                forms: [...p.grid.cells]
                    .sort((a, b) => {
                    const index = (c: typeof a) => c.coordinate.reduce((n, v, i) => n + v * p.grid.axes.slice(0, i).reduce((n, a) => n * a.keys.length, 1), 0);
                    return index(a) - index(b);
                })
                    .map((c) => ({
                    opacity: c.form.opacity as number,
                    multiply: rgb(c.form.multiplyColor as number[], [1, 1, 1]),
                    screen: rgb(c.form.screenColor as number[], [0, 0, 0]),
                })),
            })),
            glues: (model.glues ?? []).map((g: {
                id: string;
                meshA: string;
                meshB: string;
                pairs: {
                    indexA: number;
                    indexB: number;
                    weightA: number;
                    weightB: number;
                }[];
                grid: {
                    cells: {
                        form: {
                            intensity: number;
                        };
                    }[];
                };
            }) => ({
                id: g.id,
                meshA: g.meshA,
                meshB: g.meshB,
                intensity: g.grid.cells[0]!.form.intensity,
                pairs: g.pairs.map((p) => ({
                    a: p.indexA,
                    b: p.indexB,
                    weightA: p.weightA,
                    weightB: p.weightB,
                })),
            })),
            objectBlendShapes: [],
        },
    };
    const shapes: ObjectBlendShape[] = [];
    for (const [kind, objects] of [
        ['mesh', model.drawables],
        ['part', model.parts],
        ['glue', model.glues ?? []],
    ] as const)
        for (const object of objects) {
            for (const [index, binding] of (object.blendShapes ?? []).entries()) {
                const forms = binding.forms.map((f: Record<string, number[] | number>) => {
                    const result: ObjectBlendForm = {};
                    for (const key of ['opacity', 'drawOrder', 'intensity'] as const)
                        if (typeof f[key] === 'number')
                            Object.assign(result, { [key]: f[key] });
                    if (Array.isArray(f.multiplyColor))
                        Object.assign(result, { multiply: f.multiplyColor.slice(0, 3) });
                    if (Array.isArray(f.screenColor))
                        Object.assign(result, { screen: f.screenColor.slice(0, 3) });
                    if (Array.isArray(f.vertexOffsets))
                        Object.assign(result, {
                            positions: f.vertexOffsets.map((v, i) => v + object.positions[i]),
                        });
                    return result;
                });
                shapes.push({
                    id: `${kind}:${object.id}:${index}`,
                    target: { kind, id: object.id },
                    binding: {
                        parameterId: binding.parameterId,
                        keys: binding.keys,
                        neutralIndex: binding.keys.indexOf(binding.neutralValue),
                        forms: forms.map((f: ObjectBlendForm, i: number) => binding.keys[i] === binding.neutralValue ? null : f),
                        limits: (binding.constraints ?? []).map((c: {
                            parameterId: string;
                            keys: {
                                key: number;
                                weight: number;
                            }[];
                        }) => ({
                            parameterId: c.parameterId,
                            points: c.keys.map((k) => ({ value: k.key, weight: k.weight })),
                        })),
                    },
                });
            }
        }
    doc.authoring!.objectBlendShapes = shapes;
    doc.authoring!.motions = (model.resources.motions ?? []).map((r: {
        id?: string;
        path: string;
        group?: string;
    }, index: number) => {
        const bytes = files.get(r.path);
        if (!bytes)
            throw new RangeError('Missing motion resource');
        return importMotion3(JSON.parse(new TextDecoder().decode(bytes)), r.id ?? `motion-${index}`, r.group ?? r.id ?? `Motion ${index + 1}`);
    });
    doc.authoring!.expressions = (model.resources.expressions ?? []).map((r: {
        id?: string;
        name?: string;
        path: string;
    }, index: number) => {
        const bytes = files.get(r.path);
        if (!bytes)
            throw new RangeError('Missing expression resource');
        return importExpression3(new TextDecoder('utf-8', { fatal: true }).decode(bytes), r.id ?? `expression-${index}`, r.name ?? r.id ?? `Expression ${index + 1}`, doc);
    });
    validateDocument(doc);
    return doc;
}
