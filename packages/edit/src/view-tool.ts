import type { PreviewFrame } from '../../render-webgl/src/preview';
import { renderPoseSheet } from '../../render-webgl/src/pose-sheet';
import { sampleParameterSprings } from '../../physics/src/parameter-spring';
import { sampleMotion } from '../../eval/src/motion';
import type { EditorKernel } from './kernel';
import type { PreviewProvider } from './resources';
import { exact, object, schema, stringSchema, numberSchema, text } from './commands/schema';
import { StateConflict } from './workspace';
const canvasFrame = schema({
    mode: { const: 'canvas_rect' },
    left: numberSchema,
    top: numberSchema,
    width: { type: 'number', exclusiveMinimum: 0 },
    height: { type: 'number', exclusiveMinimum: 0 },
});
const frame = {
    oneOf: [
        canvasFrame,
        schema({
            mode: { const: 'focus_layers' },
            layer_ids: {
                type: 'array',
                items: stringSchema,
                minItems: 1,
                maxItems: 4096,
                uniqueItems: true,
            },
            object_scale: { type: 'number', minimum: 0.05, maximum: 4 },
            aspect_ratio: { type: 'number', minimum: 0.1, maximum: 10 },
        }, ['mode', 'layer_ids']),
    ],
};
const layerFilter = { type: 'array', items: stringSchema, maxItems: 4096, uniqueItems: true };
const parameters = { type: 'object', additionalProperties: numberSchema, maxProperties: 256 };
export const viewTool = {
    name: 'view',
    description: 'Render committed workspace as PNG. model renders explicit parameters (or saved defaults); poses renders 1..9 labeled poses in a single budgeted PNG sheet in input order. motion samples a saved clip; simulation renders parameter-spring-v1 at explicit time. No continuous playback or historical compare. Returns images with revision/head and pose metadata.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'motion' },
                    include_layer_ids: layerFilter,
                    annotate_layer_ids: layerFilter,
                    annotate_deformer_ids: {
                        type: 'array',
                        items: stringSchema,
                        maxItems: 16,
                        uniqueItems: true,
                    },
                    point_indices: { type: 'boolean', default: false },
                    grid: { type: 'number', exclusiveMinimum: 0 },
                    annotate_path_ids: {
                        type: 'array',
                        maxItems: 4096,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    reference: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['id', 'mode'],
                        properties: {
                            id: {
                                oneOf: [
                                    { type: 'string' },
                                    {
                                        type: 'array',
                                        minItems: 1,
                                        maxItems: 24,
                                        uniqueItems: true,
                                        items: { type: 'string', minLength: 1 },
                                    },
                                ],
                            },
                            mode: { enum: ['under', 'over', 'difference'] },
                            opacity: { type: 'number', minimum: 0, maximum: 1 },
                        },
                    },
                    outline_material_ids: {
                        type: 'array',
                        maxItems: 24,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    path_width: { type: 'boolean' },
                    path_hardness: { type: 'boolean' },
                    path_radius: { type: 'boolean' },
                    frame,
                    target_long_edge: { type: 'integer', minimum: 128, maximum: 4096 },
                    max_bytes: { type: 'integer', minimum: 65536, maximum: 16777216 },
                    state: stringSchema,
                    motion_id: stringSchema,
                    time: numberSchema,
                }),
                schema({
                    mode: { const: 'simulation' },
                    include_layer_ids: layerFilter,
                    annotate_layer_ids: layerFilter,
                    annotate_deformer_ids: {
                        type: 'array',
                        items: stringSchema,
                        maxItems: 16,
                        uniqueItems: true,
                    },
                    point_indices: { type: 'boolean', default: false },
                    grid: { type: 'number', exclusiveMinimum: 0 },
                    annotate_path_ids: {
                        type: 'array',
                        maxItems: 4096,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    reference: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['id', 'mode'],
                        properties: {
                            id: {
                                oneOf: [
                                    { type: 'string' },
                                    {
                                        type: 'array',
                                        minItems: 1,
                                        maxItems: 24,
                                        uniqueItems: true,
                                        items: { type: 'string', minLength: 1 },
                                    },
                                ],
                            },
                            mode: { enum: ['under', 'over', 'difference'] },
                            opacity: { type: 'number', minimum: 0, maximum: 1 },
                        },
                    },
                    outline_material_ids: {
                        type: 'array',
                        maxItems: 24,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    path_width: { type: 'boolean' },
                    path_hardness: { type: 'boolean' },
                    path_radius: { type: 'boolean' },
                    frame,
                    target_long_edge: { type: 'integer', minimum: 128, maximum: 4096 },
                    max_bytes: { type: 'integer', minimum: 65536, maximum: 16777216 },
                    state: stringSchema,
                    time: { type: 'number', minimum: 0, maximum: 30 },
                    inputs: parameters,
                }),
                schema({
                    mode: { const: 'model' },
                    include_layer_ids: layerFilter,
                    annotate_layer_ids: layerFilter,
                    annotate_deformer_ids: {
                        type: 'array',
                        items: stringSchema,
                        maxItems: 16,
                        uniqueItems: true,
                    },
                    point_indices: { type: 'boolean', default: false },
                    grid: { type: 'number', exclusiveMinimum: 0 },
                    annotate_path_ids: {
                        type: 'array',
                        maxItems: 4096,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    reference: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['id', 'mode'],
                        properties: {
                            id: {
                                oneOf: [
                                    { type: 'string' },
                                    {
                                        type: 'array',
                                        minItems: 1,
                                        maxItems: 24,
                                        uniqueItems: true,
                                        items: { type: 'string', minLength: 1 },
                                    },
                                ],
                            },
                            mode: { enum: ['under', 'over', 'difference'] },
                            opacity: { type: 'number', minimum: 0, maximum: 1 },
                        },
                    },
                    outline_material_ids: {
                        type: 'array',
                        maxItems: 24,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    path_width: { type: 'boolean' },
                    path_hardness: { type: 'boolean' },
                    path_radius: { type: 'boolean' },
                    frame,
                    target_long_edge: { type: 'integer', minimum: 128, maximum: 4096 },
                    max_bytes: { type: 'integer', minimum: 65536, maximum: 16777216 },
                    state: stringSchema,
                    parameters,
                }, ['mode', 'state']),
                schema({
                    mode: { const: 'poses' },
                    annotate_layer_ids: layerFilter,
                    annotate_deformer_ids: {
                        type: 'array',
                        items: stringSchema,
                        maxItems: 16,
                        uniqueItems: true,
                    },
                    point_indices: { type: 'boolean', default: false },
                    grid: { type: 'number', exclusiveMinimum: 0 },
                    annotate_path_ids: {
                        type: 'array',
                        maxItems: 4096,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    reference: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['id', 'mode'],
                        properties: {
                            id: {
                                oneOf: [
                                    { type: 'string' },
                                    {
                                        type: 'array',
                                        minItems: 1,
                                        maxItems: 24,
                                        uniqueItems: true,
                                        items: { type: 'string', minLength: 1 },
                                    },
                                ],
                            },
                            mode: { enum: ['under', 'over', 'difference'] },
                            opacity: { type: 'number', minimum: 0, maximum: 1 },
                        },
                    },
                    outline_material_ids: {
                        type: 'array',
                        maxItems: 24,
                        uniqueItems: true,
                        items: { type: 'string', minLength: 1 },
                    },
                    path_width: { type: 'boolean' },
                    path_hardness: { type: 'boolean' },
                    path_radius: { type: 'boolean' },
                    frame,
                    parameters,
                    columns: { type: 'integer', minimum: 1, maximum: 3 },
                    include_layer_ids: {
                        type: 'array',
                        items: stringSchema,
                        maxItems: 4096,
                        uniqueItems: true,
                    },
                    target_long_edge: { type: 'integer', minimum: 256, maximum: 4096 },
                    max_bytes: { type: 'integer', minimum: 1024, maximum: 16777216 },
                    state: stringSchema,
                    poses: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 9,
                        items: schema({
                            label: { type: 'string', minLength: 1, maxLength: 120 },
                            parameters,
                        }),
                    },
                }, ['mode', 'state', 'poses']),
            ],
        },
    }),
};
export async function executeViewTool(kernel: EditorKernel, args: unknown, preview: PreviewProvider | undefined, signal: AbortSignal) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected view request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (!preview)
        throw new RangeError('Preview unavailable');
    if (!['model', 'poses', 'motion', 'simulation'].includes(mode))
        throw new RangeError('Unsupported view mode');
    exact(request, mode === 'model'
        ? [
            'mode',
            'state',
            'parameters',
            'include_layer_ids',
            'annotate_deformer_ids',
            'point_indices',
            'grid',
            'reference',
            'outline_material_ids',
            'annotate_path_ids',
            'path_width',
            'path_hardness',
            'path_radius',
            'annotate_layer_ids',
            'frame',
            'target_long_edge',
            'max_bytes',
        ]
        : mode === 'motion'
            ? [
                'mode',
                'state',
                'motion_id',
                'time',
                'include_layer_ids',
                'annotate_deformer_ids',
                'point_indices',
                'grid',
                'reference',
                'outline_material_ids',
                'annotate_path_ids',
                'path_width',
                'path_hardness',
                'path_radius',
                'annotate_layer_ids',
                'frame',
                'target_long_edge',
                'max_bytes',
            ]
            : mode === 'simulation'
                ? [
                    'mode',
                    'state',
                    'time',
                    'inputs',
                    'include_layer_ids',
                    'annotate_deformer_ids',
                    'point_indices',
                    'grid',
                    'reference',
                    'outline_material_ids',
                    'annotate_path_ids',
                    'path_width',
                    'path_hardness',
                    'path_radius',
                    'annotate_layer_ids',
                    'frame',
                    'target_long_edge',
                    'max_bytes',
                ]
                : [
                    'mode',
                    'state',
                    'poses',
                    'parameters',
                    'columns',
                    'target_long_edge',
                    'max_bytes',
                    'include_layer_ids',
                    'annotate_deformer_ids',
                    'point_indices',
                    'grid',
                    'reference',
                    'outline_material_ids',
                    'annotate_path_ids',
                    'path_width',
                    'path_hardness',
                    'path_radius',
                    'annotate_layer_ids',
                    'frame',
                ]);
    const pose = (value: unknown): Record<string, number> => {
        if (!object(value) || Object.keys(value).length > 256)
            throw new RangeError('Invalid pose map');
        const output: Record<string, number> = {};
        for (const [id, v] of Object.entries(value)) {
            const p = snapshot.document.parameters.find((parameter) => parameter.id === id);
            if (!p || typeof v !== 'number' || !Number.isFinite(v) || v < p.min || v > p.max)
                throw new RangeError('Invalid pose parameter');
            Object.defineProperty(output, id, { value: v, enumerable: true });
        }
        return output;
    };
    let camera: PreviewFrame | undefined;
    if (request.frame !== undefined) {
        if (!object(request.frame))
            throw new RangeError('Expected frame object');
        const f = request.frame as Record<string, unknown>;
        if (f.mode === 'focus_layers') {
            exact(f, ['mode', 'layer_ids', 'object_scale', 'aspect_ratio']);
            if (!Array.isArray(f.layer_ids) ||
                !f.layer_ids.length ||
                f.layer_ids.length > 4096 ||
                new Set(f.layer_ids).size !== f.layer_ids.length ||
                f.layer_ids.some((id) => typeof id !== 'string' ||
                    !id.trim() ||
                    !snapshot.document.meshes.some((m) => m.id === id)))
                throw new RangeError('Invalid focus layer IDs');
            for (const [key, min, max] of [
                ['object_scale', 0.05, 4],
                ['aspect_ratio', 0.1, 10],
            ] as const) {
                const value = f[key];
                if (value !== undefined &&
                    (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max))
                    throw new RangeError('Invalid focus range');
            }
        }
        else {
            exact(f, ['mode', 'left', 'top', 'width', 'height']);
            if (f.mode !== 'canvas_rect' ||
                [f.left, f.top, f.width, f.height].some((v) => typeof v !== 'number' || !Number.isFinite(v)) ||
                (f.width as number) <= 0 ||
                (f.height as number) <= 0 ||
                !Number.isFinite((f.left as number) + (f.width as number)) ||
                !Number.isFinite((f.top as number) + (f.height as number)))
                throw new RangeError('Invalid canvas_rect frame');
        }
        camera = f as unknown as PreviewFrame;
    }
    const includeLayerIds = request.include_layer_ids as string[] | undefined;
    if (includeLayerIds !== undefined &&
        (!Array.isArray(includeLayerIds) ||
            includeLayerIds.length > 4096 ||
            new Set(includeLayerIds).size !== includeLayerIds.length ||
            includeLayerIds.some((id) => typeof id !== 'string' || !snapshot.document.meshes.some((m) => m.id === id))))
        throw new RangeError('Invalid include_layer_ids: expected unique existing mesh layer IDs');
    if (request.grid !== undefined &&
        (typeof request.grid !== 'number' || !Number.isFinite(request.grid) || request.grid <= 0))
        throw new RangeError('grid must be a finite positive canvas step');
    const annotateDeformerIds = request.annotate_deformer_ids as string[] | undefined;
    if (annotateDeformerIds !== undefined &&
        (!Array.isArray(annotateDeformerIds) ||
            annotateDeformerIds.length > 16 ||
            new Set(annotateDeformerIds).size !== annotateDeformerIds.length ||
            annotateDeformerIds.some((id) => typeof id !== 'string' ||
                !snapshot.document.authoring?.nativeCascade?.deformers.some((n) => n.id === id))))
        throw new RangeError('Invalid annotate_deformer_ids');
    if (request.point_indices !== undefined && typeof request.point_indices !== 'boolean')
        throw new RangeError('Invalid point_indices');
    let points = 0;
    for (const id of annotateDeformerIds ?? []) {
        const n = snapshot.document.authoring!.nativeCascade!.deformers.find((n) => n.id === id)!;
        points += n.type === 'rotation' ? 2 : (n.rows! + 1) * (n.columns! + 1);
    }
    if (points > 16384)
        throw new RangeError('Warp annotation point budget exceeded');
    const annotateLayerIds = request.annotate_layer_ids as string[] | undefined;
    if (annotateLayerIds !== undefined &&
        (!Array.isArray(annotateLayerIds) ||
            annotateLayerIds.length > 4096 ||
            new Set(annotateLayerIds).size !== annotateLayerIds.length ||
            annotateLayerIds.some((id) => typeof id !== 'string' || !snapshot.document.meshes.some((m) => m.id === id))))
        throw new RangeError('Invalid annotate_layer_ids: expected unique existing mesh layer IDs');
    const poses: {
        label: string;
        parameters: Record<string, number>;
    }[] = [];
    if (mode === 'model')
        poses.push({ label: 'model', parameters: pose(request.parameters ?? {}) });
    else if (mode === 'motion') {
        if (typeof request.time !== 'number' ||
            !Number.isFinite(request.time) ||
            Math.abs(request.time) > 86400)
            throw new RangeError('Motion time budget');
        poses.push({
            label: `motion:${text(request.motion_id)}@${request.time}`,
            parameters: sampleMotion(snapshot.document, text(request.motion_id), request.time),
        });
    }
    else if (mode === 'simulation') {
        if (typeof request.time !== 'number')
            throw new RangeError('Expected time');
        poses.push({
            label: `simulation@${request.time}`,
            parameters: sampleParameterSprings(snapshot.document, request.time, pose(request.inputs)),
        });
    }
    else {
        if (!Array.isArray(request.poses) || request.poses.length < 1 || request.poses.length > 9)
            throw new RangeError('Expected 1..9 poses');
        for (const item of request.poses) {
            exact(item, ['label', 'parameters']);
            const label = text(item.label);
            if (label.length > 120)
                throw new RangeError('Pose label limit');
            poses.push({
                label,
                parameters: { ...pose(request.parameters ?? {}), ...pose(item.parameters) },
            });
        }
    }
    const columns = request.columns === undefined ? Math.ceil(Math.sqrt(poses.length)) : request.columns;
    if (mode === 'poses' &&
        (!Number.isInteger(columns) ||
            (columns as number) < 1 ||
            (columns as number) > Math.min(3, poses.length)))
        throw new RangeError('columns must be 1..min(3, pose count)');
    const target = request.target_long_edge ?? 1536;
    const maxBytes = request.max_bytes ?? 1500000;
    if (mode === 'poses' &&
        (!Number.isInteger(target) ||
            (target as number) < 256 ||
            (target as number) > 4096 ||
            !Number.isInteger(maxBytes) ||
            (maxBytes as number) < 1024 ||
            (maxBytes as number) > 16777216))
        throw new RangeError('Invalid sheet output budget');
    const targetLongEdge = request.target_long_edge ?? 512;
    if (mode !== 'poses' &&
        (!Number.isInteger(targetLongEdge) ||
            (targetLongEdge as number) < 128 ||
            (targetLongEdge as number) > 4096 ||
            !Number.isInteger(maxBytes) ||
            (maxBytes as number) < 65536 ||
            (maxBytes as number) > 16777216))
        throw new RangeError('Invalid single image output budget');
    const pathIds = request.annotate_path_ids as string[] | undefined;
    if (pathIds !== undefined &&
        (!Array.isArray(pathIds) ||
            pathIds.length > 4096 ||
            new Set(pathIds).size !== pathIds.length ||
            pathIds.some((id) => typeof id !== 'string' ||
                (!['*', 'L2', 'L3', 'level:2', 'level:3'].includes(id) &&
                    !snapshot.document.deformPaths?.some((p) => p.id === id)))))
        throw new RangeError('Invalid path annotation IDs');
    for (const key of ['path_width', 'path_hardness', 'path_radius'])
        if (request[key] !== undefined && typeof request[key] !== 'boolean')
            throw new RangeError('Invalid path flag');
    const reference = request.reference as import('../../render-webgl/src/view-assets').ViewAssetOptions['reference'];
    if (reference !== undefined) {
        exact(reference, ['id', 'mode', 'opacity']);
        if (!validReferenceIds(reference.id, snapshot.document) ||
            !['under', 'over', 'difference'].includes(reference.mode) ||
            (reference.opacity !== undefined &&
                (!Number.isFinite(reference.opacity) || reference.opacity < 0 || reference.opacity > 1)))
            throw new RangeError('Invalid reference');
    }
    const materialIds = request.outline_material_ids as string[] | undefined;
    if (materialIds !== undefined &&
        (!Array.isArray(materialIds) ||
            materialIds.length > 24 ||
            new Set(materialIds).size !== materialIds.length ||
            materialIds.some((id) => !snapshot.document.viewAssets?.materials.some((a) => a.id === id))))
        throw new RangeError('Invalid material outlines');
    const assetOptions = {
        annotatePathIds: pathIds,
        pathWidth: request.path_width as boolean | undefined,
        pathHardness: request.path_hardness as boolean | undefined,
        pathRadius: request.path_radius as boolean | undefined,
        reference,
        outlineMaterialIds: materialIds,
    };
    const images = [];
    const content: ({
        type: 'text';
        text: string;
    } | {
        type: 'image';
        mimeType: 'image/png';
        data: string;
    })[] = [];
    for (const item of poses) {
        signal.throwIfAborted();
        const { data, ...metadata } = await preview(snapshot, item.parameters, signal, {
            ...assetOptions,
            includeLayerIds,
            annotateLayerIds,
            annotateDeformerIds,
            pointIndices: request.point_indices as boolean | undefined,
            grid: request.grid as number | undefined,
            frame: camera,
            ...(mode === 'poses'
                ? {}
                : { targetLongEdge: targetLongEdge as number, maxBytes: maxBytes as number }),
        });
        if (metadata.revision !== snapshot.revision ||
            metadata.head !== snapshot.head ||
            metadata.projectId !== snapshot.projectId)
            throw new RangeError('Preview provider returned mismatched state');
        images.push({ data, ...metadata });
        content.push({ type: 'text', text: JSON.stringify({ ...metadata, label: item.label }) }, { type: 'image', mimeType: 'image/png', data });
    }
    if (mode === 'poses')
        return renderPoseSheet(images, poses.map((p) => p.label), target as number, maxBytes as number, signal, columns as number).then(({ image, sheet }) => ({
            content: [
                { type: 'image', data: image.data, mimeType: image.mimeType },
                {
                    type: 'text',
                    text: JSON.stringify({
                        revision: snapshot.revision,
                        head: snapshot.head,
                        projectId: snapshot.projectId,
                        sheet,
                    }),
                },
            ],
            structuredContent: {
                revision: snapshot.revision,
                head: snapshot.head,
                projectId: snapshot.projectId,
                sheet,
            },
            isError: false,
        }));
    return { content, isError: false };
}
function validReferenceIds(id: unknown, doc: import('../../model/src/document').EditorDocument) {
    const ids = Array.isArray(id) ? id : [id];
    return (ids.length > 0 &&
        ids.length <= 24 &&
        new Set(ids).size === ids.length &&
        ids.every((id) => typeof id === 'string' && doc.viewAssets?.references.some((a) => a.id === id)));
}
