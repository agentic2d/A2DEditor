import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, revisionSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const layerTool = {
    name: 'layer',
    description: 'Update source-layer metadata or unbind its mesh. Does not change mesh appearance or classify/regenerate rig. target uses layer:id; changes persist in A2DW/history.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'update' },
                    state: stringSchema,
                    target: stringSchema,
                    patch: schema({
                        name: stringSchema,
                        visible: { type: 'boolean' },
                        opacity: { type: 'number', minimum: 0, maximum: 1 },
                    }, []),
                }),
                schema({ mode: { const: 'unbind' }, state: stringSchema, target: stringSchema }),
            ],
        },
    }),
};
export const layerMeshTool = {
    name: 'layer_mesh',
    description: 'Web subset: shared topology split/delete/merge/duplicate and reindex. Explicit seamPolicy preserve (split: endpoints only), drop-pairs (delete: emptyGluePolicy reject/default or remove unreferenced glue), remap (merge: Kotlin provenance, refuse lost identities/collisions), keep-welded (duplicate: Cartesian endpoint expansion, 4096 pairs/glue budget), or keep-original. Safe refusal defaults unchanged. Mesh morph, pending geometry, dense forms, UV, skin and groups remapped atomically. Not automatic contour mesh generation.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'sources' },
                    state: stringSchema,
                    target: stringSchema,
                    sources: { type: 'array', minItems: 3, maxItems: 65536, items: { type: 'object' } },
                    indices: { type: 'array', maxItems: 3000000, items: revisionSchema },
                }),
                schema({
                    mode: { const: 'create' },
                    state: stringSchema,
                    target: stringSchema,
                    mesh_id: stringSchema,
                }),
                schema({
                    mode: { const: 'split_seam' },
                    state: stringSchema,
                    target: stringSchema,
                    glue: stringSchema,
                    weightPolicy: { enum: ['constant', 'interpolate-authored', 'exact'] },
                    first: revisionSchema,
                    second: revisionSchema,
                    t: { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
                }, ['mode', 'state', 'target', 'glueId', 'first', 'second']),
                schema({
                    mode: { const: 'split_edge' },
                    seamPolicy: { const: 'preserve' },
                    state: stringSchema,
                    target: stringSchema,
                    a: revisionSchema,
                    b: revisionSchema,
                    t: { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
                }, ['mode', 'state', 'target', 'a', 'b']),
                schema({
                    mode: { const: 'merge_vertices' },
                    seamPolicy: { const: 'remap' },
                    state: stringSchema,
                    target: stringSchema,
                    skin_policy: { enum: ['identical', 'average_linear', 'average_joint_pair'] },
                    merge_target: { enum: ['first', 'last', 'center'] },
                    vertices: {
                        type: 'array',
                        items: revisionSchema,
                        minItems: 2,
                        maxItems: 65536,
                        uniqueItems: true,
                    },
                }, ['mode', 'state', 'target', 'vertices', 'merge_target']),
                schema({
                    mode: { const: 'delete_vertices' },
                    seamPolicy: { const: 'drop-pairs' },
                    emptyGluePolicy: { enum: ['reject', 'remove', 'cascade'] },
                    state: stringSchema,
                    target: stringSchema,
                    vertices: {
                        type: 'array',
                        items: revisionSchema,
                        minItems: 1,
                        maxItems: 65536,
                        uniqueItems: true,
                    },
                }),
                schema({
                    mode: { const: 'duplicate' },
                    seamPolicy: { enum: ['keep-original', 'keep-welded'] },
                    state: stringSchema,
                    target: stringSchema,
                    vertices: {
                        type: 'array',
                        items: revisionSchema,
                        minItems: 1,
                        maxItems: 65536,
                        uniqueItems: true,
                    },
                }, ['mode', 'state', 'target', 'vertices']),
                schema({
                    mode: { const: 'reindex' },
                    state: stringSchema,
                    target: stringSchema,
                    order: {
                        type: 'array',
                        items: revisionSchema,
                        minItems: 1,
                        maxItems: 65536,
                        uniqueItems: true,
                    },
                }),
            ],
        },
    }),
};
export function executeLayerTool(kernel: EditorKernel, args: unknown, meshMode: boolean) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected layer request');
    const request = args.request, mode = text(request.mode), target = text(request.target), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    let command: unknown;
    const layerId = () => {
        if (!target.startsWith('layer:') ||
            !snapshot.document.authoring?.layers.some((layer) => target === `layer:${layer.id}`))
            throw new RangeError('Unknown source layer');
        return target.slice(6);
    };
    if (!meshMode) {
        if (!['update', 'unbind'].includes(mode))
            throw new RangeError('Unsupported layer mode');
        exact(request, mode === 'update' ? ['mode', 'state', 'target', 'patch'] : ['mode', 'state', 'target']);
        const id = layerId();
        if (mode === 'unbind')
            command = { type: 'layer.unbind', layerId: id };
        else {
            exact(request.patch, ['name', 'visible', 'opacity']);
            if (!Object.keys(request.patch).length)
                throw new RangeError('Empty layer patch');
            command = { type: 'layer.update', layerId: id, ...request.patch };
        }
    }
    else if (mode === 'create') {
        exact(request, ['mode', 'state', 'target', 'mesh_id']);
        const id = text(request.mesh_id);
        if ([
            ...snapshot.document.meshes,
            ...snapshot.document.rotations,
            ...(snapshot.document.authoring?.parts ?? []),
        ].some((item) => item.id === id))
            throw new RangeError('Duplicate object id');
        command = { type: 'artmesh.create', layerId: layerId(), meshId: id };
    }
    else {
        if (!target.startsWith('mesh:') ||
            !snapshot.document.meshes.some((mesh) => target === `mesh:${mesh.id}`))
            throw new RangeError('Unknown mesh target');
        const meshId = target.slice(5);
        if (mode === 'sources') {
            exact(request, ['mode', 'state', 'target', 'sources', 'indices']);
            command = {
                type: 'mesh.sources',
                meshId,
                sources: request.sources,
                indices: request.indices,
            };
        }
        else if (mode === 'split_seam') {
            exact(request, ['mode', 'state', 'target', 'glueId', 'first', 'second', 't', 'weightPolicy']);
            const glue = snapshot.document.authoring?.glues?.find((g) => g.id === request.glueId);
            if (!glue || (meshId !== glue.meshA && meshId !== glue.meshB))
                throw new RangeError('Target is not a seam mesh');
            command = {
                type: 'mesh.seam.split',
                glueId: request.glueId,
                first: request.first,
                second: request.second,
                ...(request.weightPolicy === undefined ? {} : { weightPolicy: request.weightPolicy }),
                ...(request.t === undefined ? {} : { t: request.t }),
            };
        }
        else if (mode === 'split_edge') {
            exact(request, ['mode', 'state', 'seamPolicy', 'target', 'a', 'b', 't']);
            command = {
                ...(request.seamPolicy !== undefined ? { seamPolicy: request.seamPolicy } : {}),
                type: 'mesh.edge.split',
                meshId,
                a: request.a,
                b: request.b,
                ...(request.t === undefined ? {} : { t: request.t }),
            };
        }
        else if (mode === 'merge_vertices') {
            exact(request, [
                'mode',
                'state',
                'seamPolicy',
                'target',
                'vertices',
                'merge_target',
                'skin_policy',
            ]);
            command = {
                ...(request.seamPolicy !== undefined ? { seamPolicy: request.seamPolicy } : {}),
                type: 'mesh.vertices.merge',
                meshId,
                vertices: request.vertices,
                target: request.merge_target,
                ...(request.skin_policy === undefined ? {} : { skinPolicy: request.skin_policy }),
            };
        }
        else if (mode === 'delete_vertices') {
            exact(request, ['mode', 'state', 'seamPolicy', 'target', 'vertices', 'emptyGluePolicy']);
            command = {
                ...(request.seamPolicy !== undefined ? { seamPolicy: request.seamPolicy } : {}),
                type: 'mesh.vertices.delete',
                ...(request.emptyGluePolicy === undefined
                    ? {}
                    : { emptyGluePolicy: request.emptyGluePolicy }),
                meshId,
                vertices: request.vertices,
            };
        }
        else if (mode === 'duplicate') {
            exact(request, ['mode', 'state', 'target', 'vertices', 'seamPolicy', 'emptyGluePolicy']);
            command = {
                type: 'mesh.vertices.duplicate',
                meshId,
                vertices: request.vertices,
                ...(request.seamPolicy !== undefined
                    ? { seamPolicy: request.seamPolicy as 'keep-original' | 'keep-welded' }
                    : {}),
            };
        }
        else if (mode === 'reindex') {
            exact(request, ['mode', 'state', 'target', 'order']);
            command = { type: 'mesh.reindex', meshId, order: request.order };
        }
        else
            throw new RangeError('Unsupported layer_mesh mode');
    }
    const next = kernel.execute(snapshot.revision, [parseCommand(command)]);
    return { state: next.head, revision: next.revision, changed: true };
}
