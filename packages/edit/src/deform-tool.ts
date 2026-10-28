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
    description: 'MCP editing: native_grid resamples a native local grid; morph put/remove/patch_key/set_limits edits one binding; native_form patches one existing native deformer cell; native_cascade replaces graph; native_channels sets deformer render overrides; native_geometry sets native Y-down rotation origin/angleDegrees/scale or warp controlPoints non-destructively (null clears); object_channels sets mesh/Part/glue render/visibility overrides (mesh-only absolute local positions array and culling/invertMask booleans; entries=null clears all); object_blends authors morphs; vertices solves single-mesh joint exact-keyform targets; vertices_across solves 1–256 total targets with per-item meshId across meshes in one atomic numerical inverse. Pending mesh positions must be cleared first. All modes require current state; no UI dependency. Joint exact-keyform vertex targets via mode=vertices (1–256, same mesh, atomic numerical inverse). Native Kotlin cascade replacement via mode=native_cascade (explicit local Y-down contract), plus Web rotation-deformer subset: create/update/delete. Updates preserve unspecified fields and parameter binding. Angles in degrees, ox/oy in current model coordinates. Not Kotlin warp deformation or pose-specific rotation keyforms. Deletes reject children; state required.',
    inputSchema: schema({
        request: {
            oneOf: [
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
export function executeDeformTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected deform request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (mode === 'vertices_across') {
        exact(request, ['mode', 'state', 'parameters', 'vertices', 'inverseMode']);
        return kernel.executeInput(snapshot.revision, [
            {
                type: 'vertex.move_across',
                parameters: request.parameters,
                vertices: request.vertices,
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
