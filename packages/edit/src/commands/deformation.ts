import { resolveAuthoredSwings } from '../swing-author-space';
import type { EditorDocument } from '../../../model/src/document';
import { validateDeformation } from '../../../model/src/deformation';
import type { EditCommand } from './types';
import { exact, object, schema, stringSchema, numberSchema, text } from './schema';
const list = { type: 'array', items: stringSchema, minItems: 1, maxItems: 256 };
export const warpSchema = schema({
    id: stringSchema,
    parentId: { anyOf: [{ type: 'null' }, stringSchema] },
    meshIds: list,
    bounds: { type: 'array', items: numberSchema, minItems: 4, maxItems: 4 },
    cols: { type: 'integer', minimum: 1, maximum: 32 },
    rows: { type: 'integer', minimum: 1, maximum: 32 },
    bilinear: { type: 'boolean' },
    axes: {
        type: 'array',
        maxItems: 4,
        items: schema({
            parameterId: stringSchema,
            keys: { type: 'array', items: numberSchema, minItems: 1, maxItems: 256 },
        }),
    },
    forms: {
        type: 'array',
        minItems: 1,
        maxItems: 256,
        items: { type: 'array', items: numberSchema },
    },
});
export const glueSchema = schema({
    id: stringSchema,
    meshA: stringSchema,
    meshB: stringSchema,
    intensity: { type: 'number', minimum: 0, maximum: 1 },
    pairs: {
        type: 'array',
        minItems: 1,
        maxItems: 65536,
        items: schema({
            a: { type: 'integer', minimum: 0 },
            b: { type: 'integer', minimum: 0 },
            weightA: { type: 'number', minimum: 0, maximum: 1 },
            weightB: { type: 'number', minimum: 0, maximum: 1 },
        }),
    },
});
const shapeFields = {
    version: { const: 1 },
    kind: { enum: ['LATERAL', 'VERTICAL'] },
    fulcrum: { enum: ['AUTO', 'TOP', 'BOTTOM', 'LEFT', 'RIGHT'] },
    flip: { type: 'boolean' },
    magnitude: { type: 'number', minimum: 0, maximum: 1 },
    lift: { type: 'number', minimum: 0, maximum: 1 },
    softness: { type: 'number', minimum: 0, maximum: 1 },
    zoom: { type: 'number', minimum: 0, maximum: 1 },
    segments: { type: 'integer', minimum: 1, maximum: 3 },
    parallel: { type: 'number', minimum: 0, maximum: 1 },
    placement: schema({
        tilt: { type: 'number', minimum: -75, maximum: 75 },
        x: { type: 'number', minimum: -1, maximum: 1 },
        y: { type: 'number', minimum: -1, maximum: 1 },
    }),
};
export const swingSchema = schema({
    id: stringSchema,
    warpId: stringSchema,
    parameterId: stringSchema,
    amplitude: { type: 'number', minimum: -10, maximum: 10 },
    axis: { enum: ['x', 'y'] },
    swingAuthor: schema(shapeFields),
    swingNative: schema({
        shape: schema({ ...shapeFields, fulcrum: { enum: ['TOP', 'BOTTOM', 'LEFT', 'RIGHT'] } }),
        parameterIds: { type: 'array', items: stringSchema, minItems: 1, maxItems: 3 },
        scale: {
            type: 'array',
            items: { type: 'number', exclusiveMinimum: 0 },
            minItems: 2,
            maxItems: 2,
        },
    }),
}, ['id', 'warpId', 'parameterId', 'amplitude', 'axis']);
export const presetSchema = schema({
    id: stringSchema,
    name: stringSchema,
    parameters: { type: 'object', maxProperties: 256, additionalProperties: numberSchema },
});
const specs = [
    ['warp', 'warps', warpSchema],
    ['glue', 'glues', glueSchema],
    ['swing', 'swings', swingSchema],
    ['preset', 'modelPresets', presetSchema],
] as const;
export const deformationCommands = specs.flatMap(([kind, collection, shape]) => [
    {
        type: `${kind}.put`,
        schema: schema({ type: { const: `${kind}.put` }, value: shape }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'value']);
            if (!object(v.value))
                throw new RangeError('Expected deformation value');
            return { type: 'deformation.put', kind, value: structuredClone(v.value) };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'deformation.put' || c.kind !== kind)
                throw new RangeError('Command mismatch');
            const a = doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
            const values = a[collection] ?? [];
            let next = resolveAuthoredSwings({
                ...doc,
                authoring: {
                    ...a,
                    [collection]: values.some((v) => v.id === c.value.id)
                        ? values.map((v) => (v.id === c.value.id ? c.value : v))
                        : [...values, c.value],
                },
            });
            if (kind === 'swing') {
                const current = next.authoring!.swings!.find((s) => s.id === c.value.id)!;
                const ids = current.swingNative?.parameterIds ?? [current.parameterId];
                if (next.authoring!.swings!.some((s) => s.id !== current.id &&
                    !(current.authorGroup && s.authorGroup === current.authorGroup) &&
                    (s.swingNative?.parameterIds ?? [s.parameterId]).some((id) => ids.includes(id))))
                    throw new RangeError('Another swing already drives these parameters');
                const parameters = [...next.parameters];
                for (const id of ids) {
                    const parameter = parameters.find((p) => p.id === id);
                    if (parameter?.kind === 'blend_shape')
                        throw new RangeError('Swing requires normal parameters');
                    if (!parameter)
                        parameters.push({ id, name: id, min: -1, max: 1, defaultValue: 0 });
                }
                const previous = a.swings?.find((s) => s.id === current.id);
                const owned = new Set([
                    ...ids,
                    ...(previous?.swingNative?.parameterIds ?? (previous ? [previous.parameterId] : [])),
                ]);
                next = {
                    ...next,
                    parameters,
                    ...(next.rigPhysics
                        ? {
                            rigPhysics: {
                                ...next.rigPhysics,
                                groups: next.rigPhysics.groups.filter((g) => g.id !== `PhysicsSwing_${current.id}` &&
                                    !g.outputs.some((o) => owned.has(o.parameter))),
                            },
                        }
                        : {}),
                };
            }
            validateDeformation(next);
            return next;
        },
    },
    {
        type: `${kind}.remove`,
        schema: schema({ type: { const: `${kind}.remove` }, id: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id']);
            return { type: 'deformation.remove', kind, id: text(v.id) };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'deformation.remove' || c.kind !== kind)
                throw new RangeError('Command mismatch');
            const a = doc.authoring;
            if (kind === 'swing' && a?.swings?.some((s) => s.authorGroup === c.id)) {
                const members = a.swings.filter((s) => s.authorGroup === c.id);
                const parameters = new Set(members.flatMap((s) => s.swingNative?.parameterIds ?? [s.parameterId]));
                return {
                    ...doc,
                    rigPhysics: doc.rigPhysics
                        ? {
                            ...doc.rigPhysics,
                            groups: doc.rigPhysics.groups.filter((g) => !g.outputs.some((o) => parameters.has(o.parameter))),
                        }
                        : undefined,
                    authoring: {
                        ...a,
                        swings: a.swings.filter((s) => s.authorGroup !== c.id),
                        swingAuthors: a.swingAuthors?.filter((r) => r.id !== c.id),
                    },
                };
            }
            if (!a?.[collection]?.some((v) => v.id === c.id))
                throw new RangeError('Missing deformation');
            const next = resolveAuthoredSwings({
                ...doc,
                authoring: {
                    ...a,
                    ...(kind === 'swing'
                        ? {
                            swingAuthors: a.swingAuthors?.filter((r) => !r.motions.some((m) => m.generatedIds.includes(c.id))),
                        }
                        : {}),
                    [collection]: a[collection]!.filter((v) => v.id !== c.id),
                },
            });
            validateDeformation(next);
            return next;
        },
    },
]);
export function applyDeformationCommand(doc: EditorDocument, c: EditCommand): EditorDocument {
    if (c.type !== 'deformation.put' && c.type !== 'deformation.remove')
        throw new RangeError('Command mismatch');
    const def = deformationCommands.find((d) => d.type === `${c.kind}.${c.type === 'deformation.put' ? 'put' : 'remove'}`)!;
    return def.apply(doc, c);
}
