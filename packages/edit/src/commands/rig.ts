import { solveSkeletonTargets } from '../skeleton-targets';
import { bakeRig } from '../rig-bake';
import { editSkin } from '../skin-edit';
import { applySkeleton } from '../skeleton';
import { type EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { object, exact, number, text, revision, schema, stringSchema, numberSchema, revisionSchema, nullableId, pointSchema, copy, } from './schema';
export const rigCommands = [
    {
        type: 'skeleton.targets.solve',
        schema: schema({ type: { const: 'skeleton.targets.solve' } }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type']);
            return { type: 'skeleton.targets.solve' };
        },
        apply(document: EditorDocument): EditorDocument {
            return solveSkeletonTargets(document);
        },
    },
    {
        type: 'rig.bake',
        schema: schema({
            type: { const: 'rig.bake' },
            meshIds: { type: 'array', minItems: 1, maxItems: 256, items: stringSchema },
            axes: {
                type: 'array',
                maxItems: 4,
                items: schema({
                    parameterId: stringSchema,
                    keys: { type: 'array', minItems: 1, maxItems: 32, items: numberSchema },
                }),
            },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshIds', 'axes']);
            if (!Array.isArray(v.meshIds) ||
                v.meshIds.length > 256 ||
                !Array.isArray(v.axes) ||
                v.axes.length > 4)
                throw new RangeError('Bake array budget');
            return {
                type: 'rig.bake',
                meshIds: v.meshIds.map(text),
                axes: v.axes.map((a) => {
                    exact(a, ['parameterId', 'keys']);
                    if (!Array.isArray(a.keys) || a.keys.length > 32)
                        throw new RangeError('Bake axis budget');
                    return { parameterId: text(a.parameterId), keys: a.keys.map(number) };
                }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'rig.bake')
                throw new RangeError('Command type mismatch');
            return bakeRig(document, command.meshIds, command.axes);
        },
    },
    {
        type: 'skin.smooth',
        schema: schema({
            type: { const: 'skin.smooth' },
            meshId: stringSchema,
            vertices: { type: 'array', minItems: 1, maxItems: 65536, items: revisionSchema },
            iterations: { type: 'integer', minimum: 1, maximum: 50 },
            strength: { type: 'number', minimum: 0, maximum: 1 },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'vertices', 'iterations', 'strength']);
            if (!Array.isArray(v.vertices) || v.vertices.length > 65536)
                throw new RangeError('Vertex budget');
            return {
                type: 'skin.smooth',
                meshId: text(v.meshId),
                vertices: v.vertices.map(revision),
                iterations: revision(v.iterations),
                strength: number(v.strength),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skin.smooth')
                throw new RangeError('Command type mismatch');
            return editSkin(document, command);
        },
    },
    {
        type: 'skin.weights',
        schema: schema({
            type: { const: 'skin.weights' },
            meshId: stringSchema,
            edits: {
                type: 'array',
                minItems: 1,
                maxItems: 65536,
                items: schema({
                    vertex: revisionSchema,
                    weights: {
                        type: 'array',
                        maxItems: 4,
                        items: schema({
                            boneId: stringSchema,
                            weight: { type: 'number', exclusiveMinimum: 0, maximum: 1 },
                        }),
                    },
                }),
            },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'edits']);
            if (!Array.isArray(v.edits) || v.edits.length > 65536)
                throw new RangeError('Weight edit budget');
            return {
                type: 'skin.weights',
                meshId: text(v.meshId),
                edits: v.edits.map((e) => {
                    exact(e, ['vertex', 'weights']);
                    if (!Array.isArray(e.weights) || e.weights.length > 4)
                        throw new RangeError('Influence budget');
                    return {
                        vertex: revision(e.vertex),
                        weights: e.weights.map((w) => {
                            exact(w, ['boneId', 'weight']);
                            return { boneId: text(w.boneId), weight: number(w.weight) };
                        }),
                    };
                }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skin.weights')
                throw new RangeError('Command type mismatch');
            return editSkin(document, command);
        },
    },
    {
        type: 'skin.auto',
        schema: schema({
            type: { const: 'skin.auto' },
            meshId: stringSchema,
            chainId: stringSchema,
            blendWidth: { type: 'number', exclusiveMinimum: 0, maximum: 2 },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId', 'chainId', 'blendWidth']);
            return {
                type: 'skin.auto',
                meshId: text(v.meshId),
                chainId: text(v.chainId),
                blendWidth: number(v.blendWidth),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skin.auto')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.bake',
        schema: schema({
            type: { const: 'pose.bake' },
            meshIds: { type: 'array', minItems: 1, maxItems: 256, items: stringSchema },
            parameters: { type: 'object', additionalProperties: numberSchema },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshIds', 'parameters']);
            if (!Array.isArray(v.meshIds) || v.meshIds.length > 256 || !object(v.parameters))
                throw new RangeError('Invalid pose bake');
            return {
                type: 'pose.bake',
                meshIds: v.meshIds.map(text),
                parameters: Object.fromEntries(Object.entries(v.parameters).map(([id, v]) => [id, number(v)])),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.bake')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.reset',
        schema: schema({ type: { const: 'pose.reset' } }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type']);
            return { type: 'pose.reset' };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.reset')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'chain.remove',
        schema: schema({ type: { const: 'chain.remove' }, chainId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'chainId']);
            return { type: 'chain.remove', chainId: text(v.chainId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'chain.remove')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'skin.remove',
        schema: schema({ type: { const: 'skin.remove' }, meshId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId']);
            return { type: 'skin.remove', meshId: text(v.meshId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skin.remove')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.remove',
        schema: schema({ type: { const: 'pose.remove' }, poseId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'poseId']);
            return { type: 'pose.remove', poseId: text(v.poseId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.remove')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.apply',
        schema: schema({ type: { const: 'pose.apply' }, poseId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'poseId']);
            return { type: 'pose.apply', poseId: text(v.poseId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.apply')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.values',
        schema: schema({
            type: { const: 'pose.values' },
            values: { type: 'object', maxProperties: 256, additionalProperties: numberSchema },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            const pose = v.type === 'pose.put';
            exact(v, pose ? ['type', 'pose'] : ['type', 'values']);
            if (pose)
                exact(v.pose, ['id', 'name', 'values']);
            const source = pose ? (v.pose as Record<string, unknown>) : v;
            if (!object(source.values) || Object.keys(source.values).length > 256)
                throw new RangeError('Pose value budget');
            const values = Object.fromEntries(Object.entries(source.values).map(([id, value]) => [id, number(value)]));
            return pose
                ? { type: 'pose.put', pose: { id: text(source.id), name: text(source.name), values } }
                : { type: 'pose.values', values };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.values')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'pose.put',
        schema: schema({
            type: { const: 'pose.put' },
            pose: schema({
                id: stringSchema,
                name: stringSchema,
                values: { type: 'object', maxProperties: 256, additionalProperties: numberSchema },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            const pose = v.type === 'pose.put';
            exact(v, pose ? ['type', 'pose'] : ['type', 'values']);
            if (pose)
                exact(v.pose, ['id', 'name', 'values']);
            const source = pose ? (v.pose as Record<string, unknown>) : v;
            if (!object(source.values) || Object.keys(source.values).length > 256)
                throw new RangeError('Pose value budget');
            const values = Object.fromEntries(Object.entries(source.values).map(([id, value]) => [id, number(value)]));
            return pose
                ? { type: 'pose.put', pose: { id: text(source.id), name: text(source.name), values } }
                : { type: 'pose.values', values };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'pose.put')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'chain.put',
        schema: schema({
            type: { const: 'chain.put' },
            chain: schema({
                id: stringSchema,
                name: stringSchema,
                boneIds: { type: 'array', minItems: 2, maxItems: 32, items: stringSchema },
                bend: { enum: [-1, 1] },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'chain']);
            exact(v.chain, ['id', 'name', 'boneIds', 'bend']);
            const c = v.chain;
            if (!Array.isArray(c.boneIds) || c.boneIds.length > 32 || (c.bend !== 1 && c.bend !== -1))
                throw new RangeError('Invalid chain');
            return {
                type: 'chain.put',
                chain: { id: text(c.id), name: text(c.name), boneIds: c.boneIds.map(text), bend: c.bend },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'chain.put')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'skin.put',
        schema: schema({
            type: { const: 'skin.put' },
            skin: schema({
                mode: { enum: ['linear', 'joint-angle'] },
                meshId: stringSchema,
                vertices: {
                    type: 'array',
                    maxItems: 65536,
                    items: {
                        type: 'array',
                        maxItems: 4,
                        items: schema({
                            boneId: stringSchema,
                            weight: { type: 'number', exclusiveMinimum: 0, maximum: 1 },
                        }),
                    },
                },
            }, ['meshId', 'vertices']),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'skin']);
            exact(v.skin, ['meshId', 'vertices', 'mode']);
            const skin = v.skin;
            if (!Array.isArray(skin.vertices) || skin.vertices.length > 65536)
                throw new RangeError('Skin vertex budget');
            const vertices = skin.vertices.map((weights) => {
                if (!Array.isArray(weights) || weights.length > 4)
                    throw new RangeError('Influence budget');
                return weights.map((w) => {
                    exact(w, ['boneId', 'weight']);
                    return { boneId: text(w.boneId), weight: number(w.weight) };
                });
            });
            if (skin.mode !== undefined && skin.mode !== 'linear' && skin.mode !== 'joint-angle')
                throw new RangeError('Unknown skin mode');
            return {
                type: 'skin.put',
                skin: {
                    meshId: text(skin.meshId),
                    vertices,
                    ...(skin.mode !== undefined ? { mode: skin.mode } : {}),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skin.put')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'skeleton.ik',
        schema: schema({
            type: { const: 'skeleton.ik' },
            chainId: stringSchema,
            target: pointSchema,
            iterations: { type: 'integer', minimum: 1, maximum: 128 },
            tolerance: { type: 'number', minimum: 1e-8, maximum: 1 },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'chainId', 'target', 'iterations', 'tolerance']);
            if (!Array.isArray(v.target) || v.target.length !== 2)
                throw new RangeError('Expected IK target');
            return {
                type: 'skeleton.ik',
                chainId: text(v.chainId),
                target: [number(v.target[0]), number(v.target[1])],
                iterations: revision(v.iterations),
                tolerance: number(v.tolerance),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'skeleton.ik')
                throw new RangeError('Command type mismatch');
            return applySkeleton(document, command);
        },
    },
    {
        type: 'bone.remove',
        schema: schema({ type: { const: 'bone.remove' }, boneId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'boneId']);
            return { type: 'bone.remove', boneId: text(v.boneId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'bone.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.bones.some((b) => b.id === command.boneId))
                    throw new RangeError('Missing bone');
                return {
                    ...document,
                    authoring: { ...a, bones: a.bones.filter((b) => b.id !== command.boneId) },
                };
            }
        },
    },
    {
        type: 'bone.put',
        schema: schema({
            type: { const: 'bone.put' },
            bone: schema({
                deformerId: stringSchema,
                ikTarget: {
                    type: 'object',
                    properties: { x: numberSchema, y: numberSchema, enabled: { type: 'boolean' } },
                    required: ['x', 'y', 'enabled'],
                    additionalProperties: false,
                },
                ik: {
                    type: 'object',
                    properties: {
                        chainLength: { type: 'integer', minimum: 1, maximum: 32 },
                        iterations: { type: 'integer', minimum: 1, maximum: 256 },
                        tolerance: { type: 'number', minimum: 1e-8, maximum: 1 },
                        bendDirection: { enum: [-1, 0, 1] },
                    },
                    required: ['chainLength', 'iterations', 'tolerance', 'bendDirection'],
                    additionalProperties: false,
                },
                id: stringSchema,
                name: stringSchema,
                parentId: nullableId,
                head: pointSchema,
                tail: pointSchema,
                parameterId: stringSchema,
                direction: { enum: [-1, 1] },
                minAngle: numberSchema,
                maxAngle: numberSchema,
                drawableIds: { type: 'array', maxItems: 256, items: stringSchema },
            }, [
                'id',
                'name',
                'parentId',
                'head',
                'tail',
                'parameterId',
                'direction',
                'minAngle',
                'maxAngle',
                'drawableIds',
            ]),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'bone']);
            exact(v.bone, [
                'id',
                'name',
                'parentId',
                'head',
                'tail',
                'parameterId',
                'direction',
                'minAngle',
                'maxAngle',
                'drawableIds',
                'role',
                'side',
                'ik',
                'ikTarget',
                'deformerId',
            ]);
            const b = v.bone;
            const point = (v: unknown): readonly [
                number,
                number
            ] => {
                if (!Array.isArray(v) || v.length !== 2)
                    throw new RangeError('Expected point');
                return [number(v[0]), number(v[1])];
            };
            if (!Array.isArray(b.drawableIds) || b.drawableIds.length > 256)
                throw new RangeError('Bone binding budget');
            return {
                type: 'bone.put',
                bone: {
                    ...(b.deformerId === undefined ? {} : { deformerId: text(b.deformerId) }),
                    ...(b.ikTarget === undefined
                        ? {}
                        : {
                            ikTarget: copy(b.ikTarget) as import('../../../model/src/authoring').Bone['ikTarget'],
                        }),
                    ...(b.ik === undefined
                        ? {}
                        : { ik: copy(b.ik) as import('../../../model/src/authoring').BoneIkSettings }),
                    id: text(b.id),
                    name: text(b.name),
                    parentId: b.parentId === null ? null : text(b.parentId),
                    head: point(b.head),
                    tail: point(b.tail),
                    parameterId: text(b.parameterId),
                    direction: number(b.direction),
                    minAngle: number(b.minAngle),
                    maxAngle: number(b.maxAngle),
                    drawableIds: b.drawableIds.map(text),
                    ...(b.role !== undefined ? { role: text(b.role) } : {}),
                    ...(b.side !== undefined ? { side: text(b.side) as 'LEFT' | 'RIGHT' | 'NONE' } : {}),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'bone.put')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring ?? {
                    canvas: { width: 512, height: 512 },
                    layers: [],
                    bones: [],
                };
                return {
                    ...document,
                    authoring: {
                        ...a,
                        bones: a.bones.some((b) => b.id === command.bone.id)
                            ? a.bones.map((b) => (b.id === command.bone.id ? copy(command.bone) : b))
                            : [...a.bones, copy(command.bone)],
                    },
                };
            }
        },
    },
];
