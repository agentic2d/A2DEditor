import { editMeshObjects } from '../mesh-objects';
import { remapMeshSources, type VertexSource } from '../mesh-sources';
import { splitMeshSeam } from '../mesh-seam-split';
import { mergeMeshVertices } from '../mesh-merge';
import { deleteMeshVertices } from '../mesh-delete';
import { moveManyVertices, moveVerticesAcrossMeshes } from '../multi-vertex';
import { duplicateMeshVertices } from '../mesh-duplicate';
import { splitMeshEdge } from '../mesh-topology';
import { reindexMesh } from '../mesh-reindex';
import type { VertexGroupRule } from '../vertex-group';
import { removeParameter } from '../parameter';
import { applyVertexGroupRule } from '../vertex-group';
import { validateDocument, type EditorDocument } from '../../../model/src/document';
import { moveVertex } from '../vertex';
import type { EditCommand } from './types';
import { object, exact, number, text, revision, schema, stringSchema, numberSchema, revisionSchema, nullableId, pointSchema, copy, } from './schema';
export const geometryCommands = [
    ...(['mesh.object.split', 'mesh.object.merge'] as const).map((type) => ({
        type,
        schema: schema({
            type: { const: type },
            meshId: stringSchema,
            meshIds: { type: 'array', items: stringSchema },
            newMeshId: stringSchema,
            triangles: { type: 'array', items: revisionSchema },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            if (type === 'mesh.object.split') {
                exact(v, ['type', 'meshId', 'newMeshId', 'triangles']);
                if (!Array.isArray(v.triangles))
                    throw new RangeError('Expected faces');
                return {
                    type,
                    meshId: text(v.meshId),
                    newMeshId: text(v.newMeshId),
                    triangles: v.triangles.map(revision),
                };
            }
            exact(v, ['type', 'meshIds', 'newMeshId']);
            if (!Array.isArray(v.meshIds))
                throw new RangeError('Expected meshes');
            return { type, meshIds: v.meshIds.map(text), newMeshId: text(v.newMeshId) };
        },
        apply(doc: EditorDocument, c: EditCommand) {
            if (c.type !== 'mesh.object.split' && c.type !== 'mesh.object.merge')
                throw new RangeError('Command mismatch');
            return editMeshObjects(doc, c);
        },
    })),
    {
        type: 'mesh.sources',
        schema: schema({
            type: { const: 'mesh.sources' },
            meshId: stringSchema,
            sources: { type: 'array', minItems: 3, maxItems: 65536, items: { type: 'object' } },
            indices: { type: 'array', maxItems: 3000000, items: revisionSchema },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'sources', 'indices']);
            if (!Array.isArray(v.sources) || !Array.isArray(v.indices))
                throw new RangeError('Expected source/index arrays');
            return {
                type: 'mesh.sources',
                meshId: text(v.meshId),
                sources: copy(v.sources) as VertexSource[],
                indices: v.indices.map(revision),
            };
        },
        apply: (d: EditorDocument, c: Extract<EditCommand, {
            type: 'mesh.sources';
        }>) => remapMeshSources(d, c.meshId, c.sources, c.indices),
    },
    {
        type: 'vertex.move_across',
        schema: schema({
            type: { const: 'vertex.move_across' },
            parameters: { type: 'object', additionalProperties: numberSchema },
            inverseMode: { enum: ['drag', 'uncapped'] },
            vertices: {
                type: 'array',
                minItems: 1,
                maxItems: 256,
                items: schema({ meshId: stringSchema, vertex: revisionSchema, target: pointSchema }),
            },
        }, ['type', 'parameters', 'vertices']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'parameters', 'vertices', 'inverseMode']);
            if (!object(v.parameters) ||
                !Array.isArray(v.vertices) ||
                !v.vertices.length ||
                v.vertices.length > 256)
                throw new RangeError('Invalid pose or vertex selection');
            if (v.inverseMode !== undefined && !['drag', 'uncapped'].includes(v.inverseMode as string))
                throw new RangeError('Invalid inverse mode');
            const parameters: Record<string, number> = {};
            for (const [k, value] of Object.entries(v.parameters))
                Object.defineProperty(parameters, k, { value: number(value), enumerable: true });
            const vertices = v.vertices.map((item: unknown) => {
                exact(item, ['meshId', 'vertex', 'target']);
                if (!object(item) || !Array.isArray(item.target) || item.target.length !== 2)
                    throw new RangeError('Invalid vertex target');
                return {
                    meshId: text(item.meshId),
                    vertex: revision(item.vertex),
                    target: [number(item.target[0]), number(item.target[1])] as const,
                };
            });
            if (new Set(vertices.map((v) => JSON.stringify([v.meshId, v.vertex]))).size !== vertices.length)
                throw new RangeError('Duplicate vertex');
            return {
                type: 'vertex.move_across',
                parameters,
                vertices,
                ...(v.inverseMode === undefined
                    ? {}
                    : { inverseMode: v.inverseMode as 'drag' | 'uncapped' }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'vertex.move_across')
                throw new RangeError('Command type mismatch');
            return moveVerticesAcrossMeshes(document, command.parameters, command.vertices, command.inverseMode);
        },
    },
    {
        type: 'vertex.move_many',
        schema: schema({
            type: { const: 'vertex.move_many' },
            meshId: stringSchema,
            parameters: { type: 'object', additionalProperties: numberSchema },
            inverseMode: { enum: ['drag', 'uncapped'] },
            vertices: {
                type: 'array',
                minItems: 1,
                maxItems: 256,
                items: schema({ vertex: revisionSchema, target: pointSchema }),
            },
        }, ['type', 'meshId', 'parameters', 'vertices']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'parameters', 'vertices', 'inverseMode']);
            if (!object(v.parameters) ||
                !Array.isArray(v.vertices) ||
                !v.vertices.length ||
                v.vertices.length > 256)
                throw new RangeError('Invalid pose or vertex selection');
            if (v.inverseMode !== undefined && !['drag', 'uncapped'].includes(v.inverseMode as string))
                throw new RangeError('Invalid inverse mode');
            const parameters: Record<string, number> = {};
            for (const [k, value] of Object.entries(v.parameters))
                Object.defineProperty(parameters, k, { value: number(value), enumerable: true });
            const vertices = v.vertices.map((item: unknown) => {
                exact(item, ['vertex', 'target']);
                if (!object(item) || !Array.isArray(item.target) || item.target.length !== 2)
                    throw new RangeError('Invalid vertex target');
                return {
                    vertex: revision(item.vertex),
                    target: [number(item.target[0]), number(item.target[1])] as const,
                };
            });
            if (new Set(vertices.map((v) => v.vertex)).size !== vertices.length)
                throw new RangeError('Duplicate vertex');
            return {
                type: 'vertex.move_many',
                meshId: text(v.meshId),
                parameters,
                vertices,
                ...(v.inverseMode === undefined
                    ? {}
                    : { inverseMode: v.inverseMode as 'drag' | 'uncapped' }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'vertex.move_many')
                throw new RangeError('Command type mismatch');
            return moveManyVertices(document, command.parameters, command.meshId, command.vertices, command.inverseMode);
        },
    },
    {
        type: 'mesh.vertices.merge',
        schema: schema({
            type: { const: 'mesh.vertices.merge' },
            seamPolicy: { const: 'remap' },
            meshId: stringSchema,
            target: { enum: ['first', 'last', 'center'] },
            skinPolicy: { enum: ['identical', 'average_linear', 'average_joint_pair'] },
            vertices: {
                type: 'array',
                minItems: 2,
                maxItems: 65536,
                uniqueItems: true,
                items: revisionSchema,
            },
        }, ['type', 'meshId', 'vertices', 'target']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'vertices', 'target', 'skinPolicy', 'seamPolicy']);
            if (v.seamPolicy !== undefined && v.seamPolicy !== 'remap')
                throw new RangeError('Unsupported seam policy');
            if (v.skinPolicy !== undefined &&
                !['identical', 'average_linear', 'average_joint_pair'].includes(v.skinPolicy as string))
                throw new RangeError('Invalid skin policy');
            if (!Array.isArray(v.vertices) || !v.vertices.length || v.vertices.length > 65536)
                throw new RangeError('Invalid vertex selection');
            const vertices = v.vertices.map(revision);
            if (new Set(vertices).size !== vertices.length)
                throw new RangeError('Duplicate vertex selection');
            if (!['first', 'last', 'center'].includes(v.target as string))
                throw new RangeError('Unsupported merge target');
            return {
                type: 'mesh.vertices.merge',
                ...(v.seamPolicy === 'remap' ? { seamPolicy: v.seamPolicy } : {}),
                meshId: text(v.meshId),
                vertices,
                target: v.target as 'first' | 'last' | 'center',
                ...(v.skinPolicy === undefined
                    ? {}
                    : { skinPolicy: v.skinPolicy as 'identical' | 'average_linear' | 'average_joint_pair' }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.vertices.merge')
                throw new RangeError('Command type mismatch');
            return mergeMeshVertices(document, command.meshId, command.vertices, command.target, command.skinPolicy, command.seamPolicy);
        },
    },
    {
        type: 'mesh.vertices.delete',
        schema: schema({
            type: { const: 'mesh.vertices.delete' },
            seamPolicy: { const: 'drop-pairs' },
            emptyGluePolicy: { enum: ['reject', 'remove', 'cascade'] },
            meshId: stringSchema,
            vertices: {
                type: 'array',
                minItems: 1,
                maxItems: 65536,
                uniqueItems: true,
                items: revisionSchema,
            },
        }, ['type', 'meshId', 'vertices']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'vertices', 'seamPolicy', 'emptyGluePolicy']);
            if (v.emptyGluePolicy !== undefined &&
                v.emptyGluePolicy !== 'reject' &&
                v.emptyGluePolicy !== 'remove' &&
                v.emptyGluePolicy !== 'cascade')
                throw new RangeError('Unsupported empty glue policy');
            if (v.seamPolicy !== undefined && v.seamPolicy !== 'drop-pairs')
                throw new RangeError('Unsupported seam policy');
            if (!Array.isArray(v.vertices) || !v.vertices.length || v.vertices.length > 65536)
                throw new RangeError('Invalid vertex selection');
            const vertices = v.vertices.map(revision);
            if (new Set(vertices).size !== vertices.length)
                throw new RangeError('Duplicate vertex selection');
            return {
                type: 'mesh.vertices.delete',
                meshId: text(v.meshId),
                vertices,
                ...(v.seamPolicy === 'drop-pairs' ? { seamPolicy: v.seamPolicy } : {}),
                ...(v.emptyGluePolicy !== undefined
                    ? { emptyGluePolicy: v.emptyGluePolicy as 'reject' | 'remove' | 'cascade' }
                    : {}),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.vertices.delete')
                throw new RangeError('Command type mismatch');
            return deleteMeshVertices(document, command.meshId, command.vertices, command.seamPolicy, command.emptyGluePolicy);
        },
    },
    {
        type: 'mesh.vertices.duplicate',
        schema: schema({
            type: { const: 'mesh.vertices.duplicate' },
            meshId: stringSchema,
            seamPolicy: { enum: ['keep-original', 'keep-welded'] },
            vertices: {
                type: 'array',
                minItems: 1,
                maxItems: 65536,
                uniqueItems: true,
                items: revisionSchema,
            },
        }, ['type', 'meshId', 'vertices']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'vertices', 'seamPolicy']);
            if (v.seamPolicy !== undefined &&
                !['keep-original', 'keep-welded'].includes(v.seamPolicy as string))
                throw new RangeError('Unsupported duplication seam policy');
            if (!Array.isArray(v.vertices) || !v.vertices.length || v.vertices.length > 65536)
                throw new RangeError('Invalid vertex selection');
            const vertices = v.vertices.map(revision);
            if (new Set(vertices).size !== vertices.length)
                throw new RangeError('Duplicate vertex selection');
            return {
                type: 'mesh.vertices.duplicate',
                meshId: text(v.meshId),
                vertices,
                ...(v.seamPolicy === 'keep-original' || v.seamPolicy === 'keep-welded'
                    ? { seamPolicy: v.seamPolicy }
                    : {}),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.vertices.duplicate')
                throw new RangeError('Command type mismatch');
            return duplicateMeshVertices(document, command.meshId, command.vertices, command.seamPolicy);
        },
    },
    {
        type: 'mesh.seam.split',
        schema: schema({
            type: { const: 'mesh.seam.split' },
            glueId: stringSchema,
            weightPolicy: { enum: ['constant', 'interpolate-authored', 'exact'] },
            first: revisionSchema,
            second: revisionSchema,
            t: { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
        }, ['type', 'glueId', 'first', 'second']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'glueId', 'first', 'second', 't', 'weightPolicy']);
            if (v.weightPolicy !== undefined &&
                v.weightPolicy !== 'constant' &&
                v.weightPolicy !== 'interpolate-authored' &&
                v.weightPolicy !== 'exact')
                throw new RangeError('Unsupported seam weight policy');
            const t = v.t === undefined ? 0.5 : number(v.t);
            if (t <= 0 || t >= 1)
                throw new RangeError('Invalid split fraction');
            return {
                type: 'mesh.seam.split',
                glueId: text(v.glueId),
                ...(v.weightPolicy !== undefined
                    ? { weightPolicy: v.weightPolicy as 'constant' | 'interpolate-authored' | 'exact' }
                    : {}),
                first: revision(v.first),
                second: revision(v.second),
                t,
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.seam.split')
                throw new RangeError('Command type mismatch');
            return splitMeshSeam(document, command.glueId, command.first, command.second, command.t, command.weightPolicy);
        },
    },
    {
        type: 'mesh.edge.split',
        schema: schema({
            type: { const: 'mesh.edge.split' },
            seamPolicy: { const: 'preserve' },
            meshId: stringSchema,
            a: revisionSchema,
            b: revisionSchema,
            t: { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
        }, ['type', 'meshId', 'a', 'b']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'a', 'b', 't', 'seamPolicy']);
            if (v.seamPolicy !== undefined && v.seamPolicy !== 'preserve')
                throw new RangeError('Unsupported seam policy');
            const t = v.t === undefined ? 0.5 : number(v.t);
            if (t <= 0 || t >= 1)
                throw new RangeError('Invalid split fraction');
            return {
                type: 'mesh.edge.split',
                ...(v.seamPolicy === 'preserve' ? { seamPolicy: v.seamPolicy } : {}),
                meshId: text(v.meshId),
                a: revision(v.a),
                b: revision(v.b),
                t,
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.edge.split')
                throw new RangeError('Command type mismatch');
            return splitMeshEdge(document, command.meshId, command.a, command.b, command.t, command.seamPolicy);
        },
    },
    {
        type: 'mesh.reindex',
        schema: schema({
            type: { const: 'mesh.reindex' },
            meshId: stringSchema,
            order: {
                type: 'array',
                minItems: 3,
                maxItems: 65536,
                items: { type: 'integer', minimum: 0, maximum: 65535 },
            },
        }, ['type', 'meshId', 'order']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'order']);
            if (!Array.isArray(v.order) || v.order.length < 3 || v.order.length > 65536)
                throw new RangeError('Invalid vertex order');
            return { type: 'mesh.reindex', meshId: text(v.meshId), order: v.order.map(revision) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.reindex')
                throw new RangeError('Command type mismatch');
            return reindexMesh(document, command.meshId, command.order);
        },
    },
    {
        type: 'parameter.rename',
        schema: schema({
            type: { const: 'parameter.rename' },
            parameterId: stringSchema,
            name: { type: 'string', maxLength: 256 },
        }, ['type', 'parameterId', 'name']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'parameterId', 'name']);
            if (typeof v.name !== 'string' || v.name.length > 256)
                throw new RangeError('Invalid parameter name');
            return { type: 'parameter.rename', parameterId: text(v.parameterId), name: v.name };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'parameter.rename')
                throw new RangeError('Command type mismatch');
            if (!document.parameters.some((p) => p.id === command.parameterId))
                throw new RangeError('Missing parameter');
            const name = command.name.trim();
            return !name
                ? document
                : {
                    ...document,
                    parameters: document.parameters.map((p) => p.id === command.parameterId ? { ...p, name } : p),
                };
        },
    },
    {
        type: 'parameter.remove',
        schema: schema({
            type: { const: 'parameter.remove' },
            parameterId: stringSchema,
            bindingPolicy: {
                enum: ['reject', 'bake_default'],
                description: 'Default reject. bake_default collapses mesh geometry, rotation, appearance and Part axes; bone/motion/physics references explicitly reject.',
            },
        }, ['type', 'parameterId']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'parameterId', 'bindingPolicy']);
            if (v.bindingPolicy !== undefined &&
                v.bindingPolicy !== 'reject' &&
                v.bindingPolicy !== 'bake_default')
                throw new RangeError('Invalid binding policy');
            return {
                type: 'parameter.remove',
                parameterId: text(v.parameterId),
                bindingPolicy: v.bindingPolicy ?? 'reject',
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'parameter.remove')
                throw new RangeError('Command type mismatch');
            return removeParameter(document, command.parameterId, command.bindingPolicy);
        },
    },
    {
        type: 'vertex_group.rule',
        schema: schema({
            type: { const: 'vertex_group.rule' },
            rule: schema({
                space: {
                    enum: ['first-form-local', 'default-pose-local', 'default-pose-canvas'],
                    description: 'Canvas is top-left origin, y down, in explicit authoring canvas pixels at document defaults after rotation and skinning.',
                },
                meshId: stringSchema,
                name: stringSchema,
                kind: { enum: ['pin', 'stiffness', 'mass', 'damping', 'wind', 'goal'] },
                rule: { enum: ['fill', 'outline', 'gradient', 'region'] },
                value: numberSchema,
                from: pointSchema,
                to: pointSchema,
                start: numberSchema,
                end: numberSchema,
                rect: { type: 'array', items: numberSchema, minItems: 4, maxItems: 4 },
                mode: { enum: ['replace', 'max', 'min', 'add', 'subtract'] },
            }, ['meshId', 'name', 'rule']),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'rule']);
            exact(v.rule, [
                'space',
                'meshId',
                'name',
                'kind',
                'rule',
                'value',
                'from',
                'to',
                'start',
                'end',
                'rect',
                'mode',
            ]);
            return {
                type: 'vertex_group.rule',
                rule: structuredClone(v.rule) as unknown as VertexGroupRule,
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'vertex_group.rule')
                throw new RangeError('Command type mismatch');
            return applyVertexGroupRule(document, command.rule);
        },
    },
    {
        type: 'vertex_group.remove',
        schema: schema({
            type: { const: 'vertex_group.remove' },
            meshId: stringSchema,
            name: stringSchema,
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'name']);
            return { type: 'vertex_group.remove', meshId: text(v.meshId), name: text(v.name) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'vertex_group.remove')
                throw new RangeError('Command type mismatch');
            {
                if (!document.meshes.some((m) => m.id === command.meshId))
                    throw new RangeError('Missing mesh');
                const a = document.authoring;
                return a
                    ? {
                        ...document,
                        authoring: {
                            ...a,
                            vertexGroups: a.vertexGroups?.filter((g) => g.meshId !== command.meshId || g.name !== command.name),
                        },
                    }
                    : document;
            }
        },
    },
    {
        type: 'layer.unbind',
        schema: schema({ type: { const: 'layer.unbind' }, layerId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'layerId']);
            return { type: 'layer.unbind', layerId: text(v.layerId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'layer.unbind')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.layers.some((l) => l.id === command.layerId))
                    throw new RangeError('Missing layer');
                return {
                    ...document,
                    authoring: {
                        ...a,
                        layers: a.layers.map((l) => {
                            if (l.id !== command.layerId)
                                return l;
                            const { meshId, ...rest } = l;
                            void meshId;
                            return rest;
                        }),
                    },
                };
            }
        },
    },
    {
        type: 'layer.update',
        schema: schema({
            type: { const: 'layer.update' },
            layerId: stringSchema,
            name: stringSchema,
            visible: { type: 'boolean' },
            opacity: { type: 'number', minimum: 0, maximum: 1 },
        }, ['type', 'layerId']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'layerId', 'name', 'visible', 'opacity']);
            if (v.visible !== undefined && typeof v.visible !== 'boolean')
                throw new RangeError('Expected visibility boolean');
            return {
                type: 'layer.update',
                layerId: text(v.layerId),
                ...(v.name !== undefined ? { name: text(v.name) } : {}),
                ...(v.visible !== undefined ? { visible: v.visible as boolean } : {}),
                ...(v.opacity !== undefined ? { opacity: number(v.opacity) } : {}),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'layer.update')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.layers.some((l) => l.id === command.layerId))
                    throw new RangeError('Missing layer');
                return {
                    ...document,
                    authoring: {
                        ...a,
                        layers: a.layers.map((l) => l.id === command.layerId
                            ? {
                                ...l,
                                ...(command.name !== undefined ? { name: command.name } : {}),
                                ...(command.visible !== undefined ? { visible: command.visible } : {}),
                                ...(command.opacity !== undefined ? { opacity: command.opacity } : {}),
                            }
                            : l),
                    },
                };
            }
        },
    },
    {
        type: 'artmesh.create',
        schema: schema({
            type: { const: 'artmesh.create' },
            meshId: stringSchema,
            layerId: stringSchema,
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'layerId']);
            return { type: 'artmesh.create', meshId: text(v.meshId), layerId: text(v.layerId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'artmesh.create')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring, l = a?.layers.find((l) => l.id === command.layerId);
                if (!a || !l || l.kind !== 'raster' || !l.textureId || l.meshId)
                    throw new RangeError('Layer needs an unbound raster texture');
                if (document.meshes.some((m) => m.id === command.meshId))
                    throw new RangeError('Mesh already exists');
                const [left, top, right, bottom] = l.bounds, w = a.canvas.width, h = a.canvas.height;
                const positions = Float32Array.from([
                    (left / w) * 2 - 1,
                    1 - (bottom / h) * 2,
                    (right / w) * 2 - 1,
                    1 - (bottom / h) * 2,
                    (right / w) * 2 - 1,
                    1 - (top / h) * 2,
                    (left / w) * 2 - 1,
                    1 - (top / h) * 2,
                ]);
                return {
                    ...document,
                    meshes: [
                        ...document.meshes,
                        {
                            id: command.meshId,
                            parentId: null,
                            textureId: l.textureId,
                            uvs: Float32Array.from([0, 1, 1, 1, 1, 0, 0, 0]),
                            grid: { axes: [], cellCount: 1 },
                            forms: [positions],
                            indices: Uint16Array.from([0, 1, 2, 0, 2, 3]),
                        },
                    ],
                    authoring: {
                        ...a,
                        layers: a.layers.map((layer) => layer.id === l.id ? { ...layer, meshId: command.meshId } : layer),
                    },
                };
            }
        },
    },
    {
        type: 'texture.remove',
        schema: schema({ type: { const: 'texture.remove' }, textureId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'textureId']);
            return { type: 'texture.remove', textureId: text(v.textureId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.remove')
                throw new RangeError('Command type mismatch');
            {
                if (!document.textures?.some((t) => t.id === command.textureId))
                    throw new RangeError('Missing texture');
                return {
                    ...document,
                    textures: document.textures.filter((t) => t.id !== command.textureId),
                };
            }
        },
    },
    {
        type: 'texture.put',
        schema: schema({
            type: { const: 'texture.put' },
            texture: schema({
                id: stringSchema,
                width: { type: 'integer', minimum: 1, maximum: 1048576 },
                height: { type: 'integer', minimum: 1, maximum: 1048576 },
                rgba: {
                    type: 'array',
                    maxItems: 4194304,
                    items: { type: 'integer', minimum: 0, maximum: 255 },
                },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'texture']);
            exact(v.texture, ['id', 'width', 'height', 'rgba']);
            const t = v.texture;
            if (!Array.isArray(t.rgba) || t.rgba.length > 4194304)
                throw new RangeError('Invalid RGBA budget');
            const rgba = t.rgba.map((v) => {
                const n = revision(v);
                if (n > 255)
                    throw new RangeError('Invalid RGBA byte');
                return n;
            });
            return {
                type: 'texture.put',
                texture: {
                    id: text(t.id),
                    width: revision(t.width),
                    height: revision(t.height),
                    rgba: Uint8Array.from(rgba),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.put')
                throw new RangeError('Command type mismatch');
            return {
                ...document,
                textures: document.textures?.some((t) => t.id === command.texture.id)
                    ? document.textures.map((t) => (t.id === command.texture.id ? copy(command.texture) : t))
                    : [...(document.textures ?? []), copy(command.texture)],
            };
        },
    },
    {
        type: 'mesh.put',
        schema: schema({
            type: { const: 'mesh.put' },
            mesh: schema({
                id: stringSchema,
                parentId: nullableId,
                axes: {
                    type: 'array',
                    maxItems: 4,
                    items: schema({
                        parameterId: stringSchema,
                        keys: { type: 'array', minItems: 1, maxItems: 32, items: numberSchema },
                    }),
                },
                forms: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 256,
                    items: { type: 'array', maxItems: 131072, items: numberSchema },
                },
                indices: {
                    type: 'array',
                    maxItems: 196608,
                    items: { type: 'integer', minimum: 0, maximum: 65535 },
                },
                textureId: stringSchema,
                uvs: { type: 'array', maxItems: 131072, items: numberSchema },
            }, ['id', 'parentId', 'axes', 'forms', 'indices']),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'mesh']);
            exact(v.mesh, ['id', 'parentId', 'axes', 'forms', 'indices', 'textureId', 'uvs']);
            const m = v.mesh;
            const array = (v: unknown, max: number) => {
                if (!Array.isArray(v) || v.length > max)
                    throw new RangeError('Invalid array budget');
                return v;
            };
            const axes = array(m.axes, 4).map((a) => {
                exact(a, ['parameterId', 'keys']);
                return {
                    parameterId: text(a.parameterId),
                    keys: Float32Array.from(array(a.keys, 32).map(number)),
                };
            });
            const forms = array(m.forms, 256).map((f) => Float32Array.from(array(f, 131072).map(number)));
            const indices = array(m.indices, 196608).map((i) => {
                const n = revision(i);
                if (n > 65535)
                    throw new RangeError('Index overflow');
                return n;
            });
            const mesh = {
                id: text(m.id),
                parentId: m.parentId === null ? null : text(m.parentId),
                grid: { axes, cellCount: forms.length },
                forms,
                indices: Uint16Array.from(indices),
            };
            return {
                type: 'mesh.put',
                mesh: {
                    ...mesh,
                    ...(m.textureId !== undefined ? { textureId: text(m.textureId) } : {}),
                    ...(m.uvs !== undefined
                        ? { uvs: Float32Array.from(array(m.uvs, 131072).map(number)) }
                        : {}),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.put')
                throw new RangeError('Command type mismatch');
            return {
                ...document,
                meshes: document.meshes.some((m) => m.id === command.mesh.id)
                    ? document.meshes.map((m) => (m.id === command.mesh.id ? copy(command.mesh) : m))
                    : [...document.meshes, copy(command.mesh)],
            };
        },
    },
    {
        type: 'parameter.put',
        schema: schema({
            type: { const: 'parameter.put' },
            parameter: schema({
                id: stringSchema,
                min: numberSchema,
                max: numberSchema,
                defaultValue: numberSchema,
                kind: { enum: ['normal', 'blend_shape'] },
                repeat: { type: 'boolean' },
            }, ['id', 'min', 'max', 'defaultValue']),
        }, ['type', 'parameter']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'parameter']);
            exact(v.parameter, ['id', 'min', 'max', 'defaultValue', 'kind', 'repeat']);
            const p = v.parameter;
            if (p.kind !== undefined && p.kind !== 'normal' && p.kind !== 'blend_shape')
                throw new RangeError('Invalid parameter kind');
            if (p.repeat !== undefined && typeof p.repeat !== 'boolean')
                throw new RangeError('Invalid parameter repeat');
            return {
                type: 'parameter.put',
                parameter: {
                    id: text(p.id),
                    min: number(p.min),
                    max: number(p.max),
                    defaultValue: number(p.defaultValue),
                    ...(p.kind !== undefined ? { kind: p.kind } : {}),
                    ...(p.repeat !== undefined ? { repeat: p.repeat } : {}),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'parameter.put')
                throw new RangeError('Command type mismatch');
            const { min, max } = command.parameter;
            const clamp = (value: number) => Math.max(min, Math.min(max, value));
            const authoring = document.authoring;
            const motionUpdate = authoring?.motions
                ? {
                    authoring: {
                        ...authoring,
                        motions: authoring.motions.map((clip) => ({
                            ...clip,
                            curves: clip.curves.map((curve) => curve.parameterId !== command.parameter.id
                                ? curve
                                : {
                                    ...curve,
                                    keys: curve.keys.map((key) => {
                                        const value = clamp(key.value);
                                        const handle = (h: readonly [
                                            number,
                                            number
                                        ]): readonly [
                                            number,
                                            number
                                        ] => [h[0], clamp(key.value + h[1]) - value];
                                        return {
                                            ...key,
                                            value,
                                            inHandle: handle(key.inHandle),
                                            outHandle: handle(key.outHandle),
                                        };
                                    }),
                                }),
                        })),
                    },
                }
                : {};
            return {
                ...document,
                ...motionUpdate,
                parameters: document.parameters.some((p) => p.id === command.parameter.id)
                    ? document.parameters.map((p) => p.id === command.parameter.id ? { ...p, ...copy(command.parameter) } : p)
                    : [...document.parameters, copy(command.parameter)],
            };
        },
    },
    {
        type: 'rotation.put',
        schema: schema({
            type: { const: 'rotation.put' },
            rotation: schema({
                id: stringSchema,
                parentId: nullableId,
                angleParameterId: nullableId,
                degreesPerUnit: numberSchema,
                transform: schema({
                    angleDegrees: numberSchema,
                    scale: numberSchema,
                    flipX: { type: 'boolean' },
                    flipY: { type: 'boolean' },
                    ox: numberSchema,
                    oy: numberSchema,
                }, ['angleDegrees', 'scale', 'flipX', 'flipY', 'ox', 'oy']),
            }, ['id', 'parentId', 'angleParameterId', 'degreesPerUnit', 'transform']),
        }, ['type', 'rotation']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'rotation']);
            exact(v.rotation, ['id', 'parentId', 'angleParameterId', 'degreesPerUnit', 'transform']);
            const r = v.rotation;
            exact(r.transform, ['angleDegrees', 'scale', 'flipX', 'flipY', 'ox', 'oy']);
            const t = r.transform;
            if (typeof t.flipX !== 'boolean' || typeof t.flipY !== 'boolean')
                throw new RangeError('Expected boolean');
            return {
                type: 'rotation.put',
                rotation: {
                    id: text(r.id),
                    parentId: r.parentId === null ? null : text(r.parentId),
                    angleParameterId: r.angleParameterId === null ? null : text(r.angleParameterId),
                    degreesPerUnit: number(r.degreesPerUnit),
                    transform: {
                        angleDegrees: number(t.angleDegrees),
                        scale: number(t.scale),
                        flipX: t.flipX,
                        flipY: t.flipY,
                        ox: number(t.ox),
                        oy: number(t.oy),
                    },
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'rotation.put')
                throw new RangeError('Command type mismatch');
            return {
                ...document,
                rotations: document.rotations.some((p) => p.id === command.rotation.id)
                    ? document.rotations.map((p) => p.id === command.rotation.id ? copy(command.rotation) : p)
                    : [...document.rotations, copy(command.rotation)],
            };
        },
    },
    {
        type: 'node.remove',
        schema: schema({ type: { const: 'node.remove' }, nodeId: stringSchema }, ['type', 'nodeId']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'nodeId']);
            return { type: 'node.remove', nodeId: text(v.nodeId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'node.remove')
                throw new RangeError('Command type mismatch');
            {
                if (document.parameters.some((p) => p.id === command.nodeId))
                    return removeParameter(document, command.nodeId, 'reject');
                if (![...document.parameters, ...document.rotations, ...document.meshes].some((n) => n.id === command.nodeId))
                    throw new RangeError('Missing node');
                return {
                    ...document,
                    parameters: document.parameters.filter((n) => n.id !== command.nodeId),
                    rotations: document.rotations.filter((n) => n.id !== command.nodeId),
                    meshes: document.meshes.filter((n) => n.id !== command.nodeId),
                };
            }
        },
    },
    {
        type: 'mesh.reparent',
        schema: schema({ type: { const: 'mesh.reparent' }, meshId: stringSchema, parentId: nullableId }, ['type', 'meshId', 'parentId']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'parentId']);
            return {
                type: 'mesh.reparent',
                meshId: text(v.meshId),
                parentId: v.parentId === null ? null : text(v.parentId),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.reparent')
                throw new RangeError('Command type mismatch');
            {
                if (!document.meshes.some((m) => m.id === command.meshId))
                    throw new RangeError('Missing mesh');
                return {
                    ...document,
                    meshes: document.meshes.map((m) => m.id === command.meshId ? { ...m, parentId: command.parentId } : m),
                };
            }
        },
    },
    {
        type: 'mesh.form',
        schema: schema({
            type: { const: 'mesh.form' },
            meshId: stringSchema,
            form: revisionSchema,
            positions: { type: 'array', maxItems: 131072, items: numberSchema },
        }, ['type', 'meshId', 'form', 'positions']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'form', 'positions']);
            if (!Array.isArray(v.positions) || v.positions.length > 131072)
                throw new RangeError('Invalid positions');
            return {
                type: 'mesh.form',
                meshId: text(v.meshId),
                form: revision(v.form),
                positions: v.positions.map(number),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mesh.form')
                throw new RangeError('Command type mismatch');
            {
                const mesh = document.meshes.find((m) => m.id === command.meshId);
                if (!mesh ||
                    !Number.isSafeInteger(command.form) ||
                    command.form < 0 ||
                    command.form >= mesh.forms.length ||
                    command.positions.length !== mesh.forms[0]!.length ||
                    !command.positions.every(Number.isFinite))
                    throw new RangeError('Invalid mesh form');
                return {
                    ...document,
                    meshes: document.meshes.map((m) => m === mesh
                        ? {
                            ...m,
                            forms: m.forms.map((f, i) => i === command.form ? Float32Array.from(command.positions) : f),
                        }
                        : m),
                };
            }
        },
    },
    {
        type: 'parameter.default',
        schema: schema({
            type: { const: 'parameter.default' },
            parameterId: stringSchema,
            value: numberSchema,
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'parameterId', 'value']);
            return {
                type: 'parameter.default' as const,
                parameterId: text(v.parameterId),
                value: number(v.value),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'parameter.default')
                throw new RangeError('Command type mismatch');
            {
                if (!document.parameters.some((p) => p.id === command.parameterId))
                    throw new RangeError('Missing parameter');
                const result = {
                    ...document,
                    parameters: document.parameters.map((p) => p.id === command.parameterId ? { ...p, defaultValue: command.value } : p),
                };
                validateDocument(result);
                return result;
            }
        },
    },
    {
        type: 'vertex.move',
        schema: schema({
            type: { const: 'vertex.move' },
            meshId: stringSchema,
            vertex: revisionSchema,
            inverseMode: { enum: ['drag', 'uncapped'] },
            parameters: { type: 'object', additionalProperties: numberSchema },
            target: { type: 'array', items: numberSchema, minItems: 2, maxItems: 2 },
        }, ['type', 'meshId', 'vertex', 'parameters', 'target']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'vertex', 'parameters', 'target', 'inverseMode']);
            if (!object(v.parameters) || !Array.isArray(v.target) || v.target.length !== 2)
                throw new RangeError('Invalid pose or target');
            if (v.inverseMode !== undefined && !['drag', 'uncapped'].includes(v.inverseMode as string))
                throw new RangeError('Invalid inverse mode');
            const parameters: Record<string, number> = {};
            for (const [k, value] of Object.entries(v.parameters))
                Object.defineProperty(parameters, k, { value: number(value), enumerable: true });
            return {
                type: 'vertex.move',
                ...(v.inverseMode === undefined
                    ? {}
                    : { inverseMode: v.inverseMode as 'drag' | 'uncapped' }),
                meshId: text(v.meshId),
                vertex: revision(v.vertex),
                parameters,
                target: [number(v.target[0]), number(v.target[1])],
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'vertex.move')
                throw new RangeError('Command type mismatch');
            {
                if (command.target.length !== 2)
                    throw new RangeError('Expected two target coordinates');
                for (const [id, value] of Object.entries(command.parameters)) {
                    const p = document.parameters.find((p) => p.id === id);
                    if (!p || !Number.isFinite(value) || value < p.min || value > p.max)
                        throw new RangeError('Invalid pose parameter');
                }
                return moveVertex(document, command.parameters, command.meshId, command.vertex, command.target, command.inverseMode);
            }
        },
    },
];
