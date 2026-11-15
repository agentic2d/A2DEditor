import { previewWorldWarpBrush } from './world-warp-brush';
import { previewWorldPullBrush } from './world-pull-brush';
import { expandWeldTargets } from './weld-targets';
import type { MeshVertexTarget } from './multi-vertex';
import { previewNativeRotationBrush } from './native-rotation-brush';
import { previewNativeWarpBrush } from './native-warp-brush';
import { previewMeshBrushSculpt } from './mesh-brush-sculpt';
import { previewNativeBlendSculpt } from './native-blend-sculpt';
import { previewNativeRotationSculpt } from './native-rotation-sculpt';
import { previewNativeRegionSculpt } from './native-region-sculpt';
import { previewRegionSculpt } from './region-sculpt';
import { nativeGridRequestSchema, parseNativeGridRequest } from './native-grid-tool';
import { morphRequestSchema, parseMorphRequest } from './morph-tool';
import { nativeFormRequestSchema, parseNativeFormRequest } from './native-form-tool';
import { geometryCommands } from './commands/geometry';
import type { NativeCascade } from '../../model/src/native-cascade';
import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, numberSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const deformTool = {
    name: 'deform',
    description: 'MCP editing: world_warp_brush authors one exact unblended native Warp cell from world Y-up samples with parameters pose, captured parent inverse and residual guard; max 256 control points. samplePreserveChildren?:boolean[] (exclusive with scalar, one per sample; last for PULL, any for SMOOTH/INFLATE at stroke end; smooth samples also compensate sequentially on current preview, ordinary PULL resets source). preserveChildren?:boolean supports direct unskinned Mesh, Warp or Rotation children with keyed ancestors sampled at captured pose, target-local remap and world residual checks; unchanged ancestor geometry blends allowed; target/descendant blends and overrides reject; keyed parent requires matching child axes/cell, otherwise all child cells remap, strict residual guard, compensates all Mesh cells atomically; unsupported descendants reject. mesh_brush_sculpt and native_warp_brush accept sampleSmooth?:boolean[] for per-sample source-PULL/current-SMOOTH replay and smooth?:boolean for PULL-only temporary smoothing using current geometry and swept weights; Rotation rejects this field. native_blend_sculpt authors non-neutral native morph slots over explicit base cells and writes geometry deltas while preserving other channels. native_rotation_sculpt edits exact rotation-cell origin/angle/scale through a two-point handle, explicit positive handleLength and local transform sequence; same guarded preview/token protocol. native_region_sculpt edits exact native warp cells with normalized lattice selection, local operation sequences and boundary-preserving smooth; same preview/token commit/cancel protocol. region_sculpt preview/commit/cancel edits one exact base keyform in mesh-local coordinates with smooth point/line/rectangle selection, translation/rotation/scale/bend/curve/landmarks/sway/arc. Preview returns report and token; commit requires token and unchanged state. Not screen-space inverse or additive sculpting. native_grid resamples a native local grid; morph put/remove/patch_key/set_limits edits one binding; native_form patches one existing native deformer cell; native_cascade replaces graph; native_channels sets deformer render overrides; native_geometry sets native Y-down rotation origin/angleDegrees/scale or warp controlPoints non-destructively (null clears); object_channels sets mesh/Part/glue render/visibility overrides (mesh-only absolute local positions array and culling/invertMask booleans; entries=null clears all); object_blends authors morphs; vertices solves single-mesh joint exact-keyform targets; vertices_across solves 1–256 total targets with per-item meshId across meshes in one atomic numerical inverse. Pending mesh positions must be cleared first. All modes require current state; no UI dependency. Joint exact-keyform vertex targets via mode=vertices (1–256, same mesh, atomic numerical inverse). Native Kotlin cascade replacement via mode=native_cascade (explicit local Y-down contract), plus Web rotation-deformer subset: create/update/delete. Updates preserve unspecified fields and parameter binding. Angles in degrees, ox/oy in current model coordinates. Not Kotlin warp deformation or pose-specific rotation keyforms. Deletes reject children; state required.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'world_pull_brush' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'meshIds (1..32), parameters (explicit exact target axes), tip, strength, samples in evaluated-world units. vertices?:{[meshId]:number[]|null} restricts writes to unique valid indices for selected meshes; omitted/null entries select all vertices, empty arrays select none. Selection never restricts reach or neighbor reads, and weld expansion may add unselected partners. brushAction?:PULL|SMOOTH|INFLATE, sampleSmooth?:boolean[] (PULL only, one entry per sample, max32 segments: smooth appends current preview, pull replaces with source-based result); smooth?:boolean (PULL only: temporary smoothing using current geometry and swept weights; latest sample state), shrink? (inflate only). SMOOTH/INFLATE accept 2..33 samples, sequentially solved under a work budget ; connected mode uses endpoint seeds and segment-distance reach. connected?:boolean performs edge-distance reach within each target mesh, then weld-target expansion. Weld partners expanded before joint inverse. Preview solves the joint inverse and reports maxResidual without publishing history; singular systems reject before a token is returned. Commit rechecks revision.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'native_rotation_brush' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'targetId, coordinate (existing rotation cell), positive handleLength, tip, strength, samples, vertices? (origin=0/tip=1). PULL only; connected true, smooth/inflate are rejected. Native parent-local Y-down.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { enum: ['native_warp_brush', 'world_warp_brush'] },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'targetId, coordinate (exact existing warp cell), tip, strength, samples; world_warp_brush additionally requires parameters, accepts preserveChildren or samplePreserveChildren (exclusive), uses world Y-up and guarded parent inverse; native_warp_brush uses parent-local Y-down. vertices?:unique indices, connected?, brushAction?:PULL|SMOOTH|INFLATE, sampleSmooth?:boolean[] (PULL only, one entry per sample, max32 segments: smooth appends current preview, pull replaces with source-based result); smooth?:boolean (PULL only: temporary smoothing using current geometry and swept weights; latest sample state), shrink?; Single exact unblended Warp only; unsupported preserve descendants and singular/residual failures reject atomically.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'mesh_brush_sculpt' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'meshId, keys (all exact axes), tip {radius,hardness?:0..0.95,shape?:CIRCLE|LINE|RECTANGLE,angleDegrees?,aspect?,falloff?:SMOOTH|SPHERE|ROOT|INVERSE_SQUARE|SHARP|LINEAR|CONSTANT|RANDOM}, strength:0..1, vertices?:unique vertex indices (restrict destination only), connected?:boolean (single-mesh edge walk), samples:[[x,y],...] (2..4096 local points). brushAction?:PULL|SMOOTH|INFLATE, sampleSmooth?:boolean[] (PULL only, one entry per sample, max32 segments: smooth appends current preview, pull replaces with source-based result); smooth?:boolean (PULL only: temporary smoothing using current geometry and swept weights; latest sample state), shrink?:boolean (inflate only). SMOOTH uses current-geometry neighbor snapshots per sample; INFLATE offsets away from stroke segment. PULL uses fixed first-keyform weights and last-minus-first drag, not cumulative dabs. No UI brush or world-space inverse.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'native_blend_sculpt' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'targetId (native warp/rotation), bindingId, index (existing non-neutral slot), coordinate (explicit base cell), selection, operations, handleLength (rotation only). Sculpt isolated full-strength binding over base, write delta only; does not edit active blended scene.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'native_rotation_sculpt' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'targetId (rotation), coordinate (exact cell), positive handleLength in parent-local units, selection (indices 0=origin/1=tip or normalized region), operations (1–32 local transforms; no smooth).',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'native_region_sculpt' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'targetId (native warp), coordinate (exact cell indices), selection (normalized lattice region), operations (1–32 local transforms or {type:smooth,strength?:0..1}). Smooth fixes boundary.',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                schema({
                    mode: { const: 'region_sculpt' },
                    state: stringSchema,
                    action: { enum: ['preview', 'commit', 'cancel'] },
                    sculpt: {
                        type: 'object',
                        description: 'meshId, keys (all axes at exact keys), selection {indices?,rect?:[x,y,width,height],center?:[x,y],line?:[x0,y0,x1,y1],radius?,feather?,hardness?} in first-keyform-local units; operation {type:translate,delta:[x,y]} or {type:rotate,pivot:[x,y],degrees} or {type:scale,pivot:[x,y],factors:[x,y]} or {type:bend,axis:x|y,amount,bounds:[x,y,width,height]} or {type:curve,axis:x|y,controls:[a,b,c,d],bounds:[x,y,width,height]} or {type:landmarks,from:[[x,y]],to:[[x,y]]} or {type:sway|arc,root:[x,y],tip:[x,y],degrees,root_pin?,softness? (sway only)}',
                    },
                    token: stringSchema,
                }, ['mode', 'state', 'action']),
                nativeGridRequestSchema,
                nativeFormRequestSchema,
                morphRequestSchema,
                schema({
                    mode: { const: 'object_channels' },
                    state: stringSchema,
                    entries: { anyOf: [{ type: 'array', items: { type: 'object' } }, { type: 'null' }] },
                }),
                schema({
                    mode: { const: 'vertices_across' },
                    welds: {
                        type: 'boolean',
                        description: 'Expand moved world targets through welded groups; average multiple moved members before joint inverse solving.',
                    },
                    state: stringSchema,
                    ...Object.fromEntries(Object.entries(geometryCommands.find((c) => c.type === 'vertex.move_across')!.schema.properties).filter(([k]) => k !== 'type')),
                }, ['mode', 'state', 'parameters', 'vertices']),
                schema({
                    mode: { const: 'vertices' },
                    state: stringSchema,
                    ...Object.fromEntries(Object.entries(geometryCommands.find((c) => c.type === 'vertex.move_many')!.schema.properties).filter(([k]) => k !== 'type')),
                }, ['mode', 'state', 'meshId', 'parameters', 'vertices']),
                schema({
                    mode: { const: 'object_blends' },
                    state: stringSchema,
                    shapes: { anyOf: [{ type: 'array', items: { type: 'object' } }, { type: 'null' }] },
                }),
                schema({
                    mode: { const: 'native_geometry' },
                    state: stringSchema,
                    target: stringSchema,
                    geometry: { anyOf: [{ type: 'object' }, { type: 'null' }] },
                }),
                schema({
                    mode: { const: 'native_channels' },
                    state: stringSchema,
                    target: stringSchema,
                    channels: { anyOf: [{ type: 'object' }, { type: 'null' }] },
                }),
                schema({
                    mode: { const: 'native_cascade' },
                    state: stringSchema,
                    cascade: { anyOf: [{ type: 'object' }, { type: 'null' }] },
                }),
                schema({
                    mode: { const: 'create' },
                    state: stringSchema,
                    id: stringSchema,
                    parent: { anyOf: [{ type: 'null' }, stringSchema] },
                    parameter_id: { anyOf: [{ type: 'null' }, stringSchema] },
                    degrees_per_unit: numberSchema,
                    transform: schema({
                        angle_degrees: numberSchema,
                        scale: numberSchema,
                        flip_x: { type: 'boolean' },
                        flip_y: { type: 'boolean' },
                        ox: numberSchema,
                        oy: numberSchema,
                    }, []),
                }, ['mode', 'state', 'id']),
                schema({
                    mode: { const: 'update' },
                    state: stringSchema,
                    target: stringSchema,
                    patch: schema({
                        angle_degrees: numberSchema,
                        scale: numberSchema,
                        flip_x: { type: 'boolean' },
                        flip_y: { type: 'boolean' },
                        ox: numberSchema,
                        oy: numberSchema,
                    }, []),
                }),
                schema({ mode: { const: 'delete' }, state: stringSchema, target: stringSchema }),
            ],
        },
    }),
};
const sculptPreviews = new WeakMap<EditorKernel, {
    token: string;
    mode: string;
    revision: number;
    preview: ReturnType<typeof previewRegionSculpt> | ReturnType<typeof previewNativeRegionSculpt> | ReturnType<typeof previewNativeRotationSculpt> | ReturnType<typeof previewNativeBlendSculpt> | ReturnType<typeof previewMeshBrushSculpt> | ReturnType<typeof previewNativeWarpBrush> | ReturnType<typeof previewWorldWarpBrush> | ReturnType<typeof previewNativeRotationBrush> | ReturnType<typeof previewWorldPullBrush>;
}>();
export function executeDeformTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected deform request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (mode === 'vertices_across') {
        exact(request, ['mode', 'state', 'parameters', 'vertices', 'inverseMode', 'welds']);
        if (request.welds !== undefined && typeof request.welds !== 'boolean')
            throw new RangeError('Expected welds boolean');
        const vertices = request.welds
            ? expandWeldTargets(snapshot.document, request.vertices as readonly MeshVertexTarget[])
            : request.vertices;
        return kernel.executeInput(snapshot.revision, [
            {
                type: 'vertex.move_across',
                parameters: request.parameters,
                vertices,
                ...(request.inverseMode === undefined ? {} : { inverseMode: request.inverseMode }),
            },
        ]);
    }
    if (mode === 'vertices') {
        exact(request, ['mode', 'state', 'meshId', 'parameters', 'vertices', 'inverseMode']);
        return kernel.execute(snapshot.revision, [
            parseCommand({
                type: 'vertex.move_many',
                meshId: request.meshId,
                parameters: request.parameters,
                vertices: request.vertices,
                ...(request.inverseMode === undefined ? {} : { inverseMode: request.inverseMode }),
            }),
        ]);
    }
    if (mode === 'morph') {
        const parsed = parseMorphRequest(request);
        return kernel.executeInput(snapshot.revision, [parsed.command]);
    }
    if (mode === 'region_sculpt' ||
        mode === 'native_region_sculpt' ||
        mode === 'native_rotation_sculpt' ||
        mode === 'native_blend_sculpt' ||
        mode === 'mesh_brush_sculpt' ||
        mode === 'native_warp_brush' ||
        mode === 'world_warp_brush' ||
        mode === 'native_rotation_brush' ||
        mode === 'world_pull_brush') {
        const action = text(request.action);
        exact(request, action === 'preview'
            ? ['state', 'mode', 'action', 'sculpt']
            : ['state', 'mode', 'action', 'token']);
        if (action === 'preview') {
            sculptPreviews.delete(kernel);
            const preview = mode === 'region_sculpt'
                ? previewRegionSculpt(snapshot.document, request.sculpt)
                : mode === 'native_region_sculpt'
                    ? previewNativeRegionSculpt(snapshot.document, request.sculpt)
                    : mode === 'native_rotation_sculpt'
                        ? previewNativeRotationSculpt(snapshot.document, request.sculpt)
                        : mode === 'native_blend_sculpt'
                            ? previewNativeBlendSculpt(snapshot.document, request.sculpt)
                            : mode === 'mesh_brush_sculpt'
                                ? previewMeshBrushSculpt(snapshot.document, request.sculpt)
                                : mode === 'world_warp_brush'
                                    ? previewWorldWarpBrush(snapshot.document, request.sculpt)
                                    : mode === 'native_warp_brush'
                                        ? previewNativeWarpBrush(snapshot.document, request.sculpt)
                                        : mode === 'native_rotation_brush'
                                            ? previewNativeRotationBrush(snapshot.document, request.sculpt)
                                            : previewWorldPullBrush(snapshot.document, request.sculpt);
            const token = crypto.randomUUID();
            sculptPreviews.set(kernel, { token, mode, revision: snapshot.revision, preview });
            return { ...snapshot, sculpt: { ...preview.report, token } };
        }
        const pending = sculptPreviews.get(kernel);
        if (!pending ||
            pending.token !== request.token ||
            pending.mode !== mode ||
            pending.revision !== snapshot.revision)
            throw new StateConflict();
        if (action === 'cancel') {
            sculptPreviews.delete(kernel);
            return { ...snapshot, sculpt: { cancelled: true } };
        }
        if (action !== 'commit')
            throw new RangeError('Unknown region sculpt action');
        if (!pending.preview.report.canCommit)
            throw new RangeError('Sculpt is empty or has flipped/degenerate triangles; preview a safer operation');
        const result = kernel.execute(snapshot.revision, 'commands' in pending.preview ? pending.preview.commands : [pending.preview.command]);
        sculptPreviews.delete(kernel);
        return { ...result, sculpt: pending.preview.report };
    }
    if (mode === 'native_grid') {
        const parsed = parseNativeGridRequest(request);
        return kernel.executeInput(snapshot.revision, [parsed.command]);
    }
    if (mode === 'native_form') {
        const parsed = parseNativeFormRequest(request);
        return kernel.executeInput(snapshot.revision, [parsed.command]);
    }
    if (mode === 'object_channels') {
        exact(request, ['mode', 'state', 'entries']);
        return kernel.executeInput(snapshot.revision, [
            { type: 'object_channels.put', entries: request.entries },
        ]);
    }
    if (mode === 'object_blends') {
        exact(request, ['mode', 'state', 'shapes']);
        return kernel.executeInput(snapshot.revision, [
            { type: 'object_blends.put', shapes: request.shapes },
        ]);
    }
    if (mode === 'native_geometry') {
        exact(request, ['mode', 'state', 'target', 'geometry']);
        return kernel.executeInput(snapshot.revision, [
            {
                type: 'native_cascade.geometry_override',
                nodeId: text(request.target).replace(/^native:/, ''),
                geometry: request.geometry,
            },
        ]);
    }
    if (mode === 'native_channels') {
        exact(request, ['mode', 'state', 'target', 'channels']);
        return kernel.executeInput(snapshot.revision, [
            {
                type: 'native_cascade.override',
                nodeId: text(request.target).replace(/^native:/, ''),
                channels: request.channels,
            },
        ]);
    }
    if (mode === 'native_cascade') {
        exact(request, ['mode', 'state', 'cascade']);
        return kernel.executeInput(snapshot.revision, [
            { type: 'native_cascade.put', cascade: request.cascade as NativeCascade | null },
        ]);
    }
    let command: unknown;
    const fields = (value: unknown) => {
        exact(value, ['angle_degrees', 'scale', 'flip_x', 'flip_y', 'ox', 'oy']);
        const result: Record<string, unknown> = {};
        const names: Record<string, string> = {
            angle_degrees: 'angleDegrees',
            scale: 'scale',
            flip_x: 'flipX',
            flip_y: 'flipY',
            ox: 'ox',
            oy: 'oy',
        };
        for (const [key, v] of Object.entries(value))
            result[names[key]!] = v;
        return result;
    };
    if (mode === 'create') {
        exact(request, [
            'mode',
            'state',
            'id',
            'parent',
            'parameter_id',
            'degrees_per_unit',
            'transform',
        ]);
        const id = text(request.id);
        if ([
            ...snapshot.document.meshes,
            ...snapshot.document.rotations,
            ...(snapshot.document.authoring?.parts ?? []),
        ].some((item) => item.id === id))
            throw new RangeError('Duplicate object id');
        const parent = request.parent === undefined || request.parent === null ? null : text(request.parent);
        if (parent !== null && !parent.startsWith('rotation:'))
            throw new RangeError('Expected rotation parent');
        command = {
            type: 'rotation.put',
            rotation: {
                id,
                parentId: parent?.slice(9) ?? null,
                angleParameterId: request.parameter_id ?? null,
                degreesPerUnit: request.degrees_per_unit ?? 30,
                transform: {
                    angleDegrees: 0,
                    scale: 1,
                    flipX: false,
                    flipY: false,
                    ox: 0,
                    oy: 0,
                    ...(request.transform === undefined ? {} : fields(request.transform)),
                },
            },
        };
    }
    else {
        if (!['update', 'delete'].includes(mode))
            throw new RangeError('Unsupported deform mode');
        exact(request, mode === 'update' ? ['mode', 'state', 'target', 'patch'] : ['mode', 'state', 'target']);
        const target = text(request.target);
        const rotation = snapshot.document.rotations.find((item) => target === `rotation:${item.id}`);
        if (!rotation)
            throw new RangeError('Expected existing rotation target');
        if (mode === 'delete')
            command = { type: 'node.remove', nodeId: rotation.id };
        else {
            const patch = fields(request.patch);
            if (!Object.keys(patch).length)
                throw new RangeError('Empty deformation patch');
            command = {
                type: 'rotation.put',
                rotation: { ...rotation, transform: { ...rotation.transform, ...patch } },
            };
        }
    }
    const next = kernel.execute(snapshot.revision, [parseCommand(command)]);
    return { state: next.head, revision: next.revision, changed: true };
}
