import { pruneOrphanBezierControls } from './bezier-warp';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { CascadeBlendShape } from '../../model/src/cascade-blend';
import type { CascadeForm } from '../../model/src/native-cascade';
import type { ObjectBlendBinding, ObjectBlendForm } from '../../model/src/object-blend';
import { exact, number, schema, stringSchema, text } from './commands/schema';
import { nativeFormSchema, type CommandDefinition } from './native-form-tool';
type Target = {
    kind: 'mesh' | 'part' | 'glue' | 'native';
    id: string;
};
type Binding = ObjectBlendBinding | Omit<CascadeBlendShape, 'id'>;
type Base = {
    target: Target;
    bindingId: string;
};
export type MorphCommand = Base & ({
    type: 'morph.put';
    binding: Binding;
} | {
    type: 'morph.remove';
} | {
    type: 'morph.patch_key';
    index: number;
    form: ObjectBlendForm | CascadeForm | null;
} | {
    type: 'morph.set_limits';
    limits: NonNullable<CascadeBlendShape['limits']>;
});
const numeric = { type: 'number' };
const vector = (length?: number) => ({
    type: 'array',
    items: numeric,
    ...(length === undefined ? {} : { minItems: length, maxItems: length }),
});
const objectFormSchema = schema({
    positions: vector(),
    opacity: numeric,
    drawOrder: numeric,
    multiply: vector(3),
    screen: vector(3),
    intensity: numeric,
}, []);
const nullable = (form: object) => ({ anyOf: [{ type: 'null' }, form] });
const limitsSchema = {
    type: 'array',
    items: schema({
        parameterId: stringSchema,
        points: { type: 'array', items: schema({ value: numeric, weight: numeric }) },
    }),
};
const bindingSchema = (form: object) => schema({
    parameterId: stringSchema,
    keys: vector(),
    neutralIndex: { type: 'integer', minimum: 0 },
    forms: { type: 'array', items: nullable(form) },
    limits: limitsSchema,
}, ['parameterId', 'keys', 'neutralIndex', 'forms']);
const actions = ['put', 'remove', 'patch_key', 'set_limits'] as const;
type Action = (typeof actions)[number];
function fields(action: Action, native: boolean) {
    const form = native ? nativeFormSchema : objectFormSchema;
    switch (action) {
        case 'put':
            return { binding: bindingSchema(form) };
        case 'remove':
            return {};
        case 'patch_key':
            return { index: { type: 'integer', minimum: 0 }, form: nullable(form) };
        case 'set_limits':
            return { limits: limitsSchema };
    }
}
function variant(action: Action, native: boolean, request: boolean) {
    return schema({
        ...(request
            ? { mode: { const: 'morph' }, state: stringSchema, action: { const: action } }
            : { type: { const: `morph.${action}` } }),
        target: schema({
            kind: { enum: native ? ['native'] : ['mesh', 'part', 'glue'] },
            id: stringSchema,
        }),
        bindingId: stringSchema,
        ...fields(action, native),
    });
}
export const morphRequestSchema = {
    anyOf: actions.flatMap((action) => [variant(action, false, true), variant(action, true, true)]),
};
function check(value: unknown, spec: Record<string, unknown>): void {
    const fail = (): never => {
        throw new RangeError('Invalid morph field');
    };
    if (Array.isArray(spec.anyOf)) {
        for (const branch of spec.anyOf) {
            try {
                check(value, branch);
                return;
            }
            catch {
            }
        }
        fail();
    }
    if ('const' in spec && value !== spec.const)
        fail();
    if (Array.isArray(spec.enum) && !spec.enum.includes(value))
        fail();
    switch (spec.type) {
        case 'null':
            if (value !== null)
                fail();
            break;
        case 'string':
            text(value);
            break;
        case 'boolean':
            if (typeof value !== 'boolean')
                fail();
            break;
        case 'number':
        case 'integer': {
            const n = number(value);
            if (spec.type === 'integer' && !Number.isSafeInteger(n))
                fail();
            if (typeof spec.minimum === 'number' && n < spec.minimum)
                fail();
            break;
        }
        case 'array': {
            if (!Array.isArray(value))
                return fail();
            if (typeof spec.minItems === 'number' && value.length < spec.minItems)
                fail();
            if (typeof spec.maxItems === 'number' && value.length > spec.maxItems)
                fail();
            for (const item of value)
                check(item, spec.items as Record<string, unknown>);
            break;
        }
        case 'object': {
            const properties = spec.properties as Record<string, Record<string, unknown>>;
            exact(value, Object.keys(properties));
            for (const key of spec.required as string[])
                if (!Object.hasOwn(value, key))
                    fail();
            for (const key of Object.keys(value))
                check(value[key], properties[key]!);
        }
    }
}
function parseCommand(value: unknown): MorphCommand {
    check(value, {
        anyOf: actions.flatMap((action) => [
            variant(action, false, false),
            variant(action, true, false),
        ]),
    });
    return structuredClone(value) as MorphCommand;
}
export function parseMorphRequest(value: unknown): {
    state: string;
    command: MorphCommand;
} {
    check(value, morphRequestSchema);
    const { state, action, ...rest } = value as Record<string, unknown>;
    delete rest.mode;
    return {
        state: text(state),
        command: parseCommand({ type: `morph.${String(action)}`, ...rest }),
    };
}
function updatedBinding(existing: Binding | undefined, command: MorphCommand): Binding | undefined {
    if (command.type === 'morph.put')
        return structuredClone(command.binding);
    if (!existing)
        throw new RangeError('Unknown morph binding');
    if (command.type === 'morph.remove')
        return undefined;
    if (command.type === 'morph.set_limits')
        return { ...existing, limits: structuredClone(command.limits) };
    if (command.index >= existing.forms.length)
        throw new RangeError('Morph key index out of range');
    const forms = [...existing.forms];
    forms[command.index] = structuredClone(command.form);
    return { ...existing, forms };
}
function apply(document: EditorDocument, command: MorphCommand): EditorDocument {
    const { target, bindingId } = command;
    if (!document.authoring)
        throw new RangeError('Morph authoring data required');
    let next: EditorDocument;
    if (target.kind === 'native') {
        const rig = document.authoring?.nativeCascade;
        const node = rig?.deformers.find((item) => item.id === target.id);
        if (!rig || !node)
            throw new RangeError('Unknown native morph target');
        const shapes = node.blendShapes ?? [];
        const existing = shapes.find((item) => item.id === bindingId);
        const binding = updatedBinding(existing, command);
        const updated = binding ? ({ ...binding, id: bindingId } as CascadeBlendShape) : undefined;
        const blendShapes = existing
            ? shapes.flatMap((item) => (item.id === bindingId ? (updated ? [updated] : []) : [item]))
            : [...shapes, updated!];
        next = {
            ...document,
            authoring: {
                ...document.authoring,
                nativeCascade: {
                    ...rig,
                    deformers: rig.deformers.map((item) => item.id === target.id ? { ...item, blendShapes } : item),
                },
            },
        };
    }
    else {
        const objects = target.kind === 'mesh'
            ? document.meshes
            : target.kind === 'part'
                ? document.authoring.parts
                : document.authoring.glues;
        if (!objects?.some((item) => item.id === target.id))
            throw new RangeError('Unknown object morph target');
        const shapes = document.authoring?.objectBlendShapes ?? [];
        const existing = shapes.find((item) => item.id === bindingId);
        if (existing && (existing.target.kind !== target.kind || existing.target.id !== target.id))
            throw new RangeError('Object morph binding id collision');
        const binding = updatedBinding(existing?.binding, command);
        const updated = binding
            ? {
                id: bindingId,
                target: { kind: target.kind, id: target.id },
                binding: binding as ObjectBlendBinding,
            }
            : undefined;
        const objectBlendShapes = existing
            ? shapes.flatMap((item) => (item.id === bindingId ? (updated ? [updated] : []) : [item]))
            : [...shapes, updated!];
        next = { ...document, authoring: { ...document.authoring, objectBlendShapes } };
    }
    if (target.kind === 'native')
        next = pruneOrphanBezierControls(next);
    validateDocument(next);
    return next;
}
export const morphCommands: readonly CommandDefinition<MorphCommand>[] = actions.map((action) => ({
    type: `morph.${action}`,
    schema: {
        ...schema({
            type: { const: `morph.${action}` },
            target: {},
            bindingId: {},
            ...Object.fromEntries(Object.keys(fields(action, false)).map((key) => [key, {}])),
        }),
        anyOf: [variant(action, false, false), variant(action, true, false)],
    },
    parse(value: unknown) {
        const command = parseCommand(value);
        if (command.type !== `morph.${action}`)
            throw new RangeError('Wrong morph action');
        return command;
    },
    apply,
}));
