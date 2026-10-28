import type { EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import type { CascadeForm } from '../../model/src/native-cascade';
import { exact, number, schema, stringSchema, text } from './commands/schema';
export interface NativeFormCommand {
    type: 'native_cascade.form';
    targetId: string;
    coordinate: readonly number[];
    form: CascadeForm;
    merge?: boolean;
}
export interface CommandDefinition<C> {
    type: string;
    schema: ReturnType<typeof schema>;
    parse(value: unknown): C;
    apply(document: EditorDocument, command: C): EditorDocument;
}
const scalarChannels = ['opacity', 'scale', 'angleDegrees'] as const;
const booleanChannels = ['reflectX', 'reflectY'] as const;
const vectorChannels = {
    origin: 2,
    controlPoints: undefined,
    multiplyColor: 4,
    screenColor: 4,
} as const;
const formKeys = [...scalarChannels, ...booleanChannels, ...Object.keys(vectorChannels)];
const finiteNumberSchema = { type: 'number' };
const coordinateSchema = { type: 'array', items: { type: 'integer', minimum: 0 } };
export const nativeFormSchema = schema({
    ...Object.fromEntries(scalarChannels.map((key) => [key, finiteNumberSchema])),
    ...Object.fromEntries(booleanChannels.map((key) => [key, { type: 'boolean' }])),
    ...Object.fromEntries(Object.entries(vectorChannels).map(([key, length]) => [
        key,
        {
            type: 'array',
            items: finiteNumberSchema,
            ...(length === undefined ? {} : { minItems: length, maxItems: length }),
        },
    ])),
}, []);
export const nativeFormCommandSchema = schema({
    type: { const: 'native_cascade.form' },
    targetId: stringSchema,
    coordinate: coordinateSchema,
    form: nativeFormSchema,
    merge: { type: 'boolean', default: true },
}, ['type', 'targetId', 'coordinate', 'form']);
export const nativeFormRequestSchema = schema({
    mode: { const: 'native_form' },
    state: stringSchema,
    target: { type: 'string', pattern: '^native:.+$' },
    coordinate: coordinateSchema,
    form: nativeFormSchema,
    merge: { type: 'boolean', default: true },
}, ['mode', 'state', 'target', 'coordinate', 'form']);
function parseForm(value: unknown): CascadeForm {
    exact(value, formKeys);
    for (const key of scalarChannels)
        if (key in value)
            number(value[key]);
    for (const key of booleanChannels)
        if (key in value && typeof value[key] !== 'boolean')
            throw new RangeError(`Expected boolean ${key}`);
    for (const [key, length] of Object.entries(vectorChannels)) {
        if (!(key in value))
            continue;
        const vector = value[key];
        if (!Array.isArray(vector) || (length !== undefined && vector.length !== length))
            throw new RangeError(`Invalid ${key} vector`);
        for (const component of vector)
            number(component);
    }
    return structuredClone(value) as CascadeForm;
}
export function parseNativeFormCommand(value: unknown): NativeFormCommand {
    exact(value, ['type', 'targetId', 'coordinate', 'form', 'merge']);
    if (value.type !== 'native_cascade.form')
        throw new RangeError('Expected native form command');
    const targetId = text(value.targetId);
    if (!Array.isArray(value.coordinate))
        throw new RangeError('Expected cell coordinate');
    const coordinate = Array.from(value.coordinate, (component) => {
        const index = number(component);
        if (!Number.isSafeInteger(index) || index < 0)
            throw new RangeError('Invalid cell index');
        return index;
    });
    if ('merge' in value && typeof value.merge !== 'boolean')
        throw new RangeError('Expected boolean merge');
    return {
        type: 'native_cascade.form',
        targetId,
        coordinate,
        form: parseForm(value.form),
        merge: value.merge !== false,
    };
}
export function parseNativeFormRequest(value: unknown): {
    state: string;
    command: NativeFormCommand;
} {
    exact(value, ['mode', 'state', 'target', 'coordinate', 'form', 'merge']);
    if (value.mode !== 'native_form')
        throw new RangeError('Expected native_form mode');
    const state = text(value.state), target = text(value.target);
    if (!target.startsWith('native:') || target.length === 'native:'.length)
        throw new RangeError('Expected native:<id> target');
    return {
        state,
        command: parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId: target.slice('native:'.length),
            coordinate: value.coordinate,
            form: value.form,
            ...('merge' in value ? { merge: value.merge } : {}),
        }),
    };
}
export function applyNativeFormCommand(document: EditorDocument, command: NativeFormCommand): EditorDocument {
    const parsed = parseNativeFormCommand(command);
    const next = structuredClone(document);
    const node = next.authoring?.nativeCascade?.deformers.find((d) => d.id === parsed.targetId);
    if (!node)
        throw new RangeError('Native deformer target not found');
    const cell = node.grid.cells.find((c) => c.coordinate.length === parsed.coordinate.length &&
        c.coordinate.every((index, dimension) => index === parsed.coordinate[dimension]));
    if (!cell)
        throw new RangeError('Native form coordinate must identify an existing cell');
    cell.form = parsed.merge ? { ...cell.form, ...parsed.form } : parsed.form;
    validateDocument(next);
    return next;
}
export const nativeFormCommands = [
    {
        type: 'native_cascade.form',
        schema: nativeFormCommandSchema,
        parse: parseNativeFormCommand,
        apply: applyNativeFormCommand,
    },
] satisfies CommandDefinition<NativeFormCommand>[];
