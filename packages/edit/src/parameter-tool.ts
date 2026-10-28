import type { EditorKernel } from './kernel';
import { object, exact, text, number, schema, stringSchema, numberSchema } from './commands/schema';
import type { EditCommand } from './commands/types';
const common = { state: stringSchema, parameter_id: stringSchema };
const fields = {
    name: { type: 'string', maxLength: 256 },
    min: numberSchema,
    max: numberSchema,
    default: numberSchema,
    kind: { enum: ['normal', 'blend_shape'] },
    repeat: { type: 'boolean' },
};
export const parameterTool = {
    name: 'parameter',
    description: 'Kotlin-style parameter create/update/delete using request.mode and history-head state from workspace.inspect. Supports normal/blend_shape definitions and repeat metadata. Repeat is retained but not evaluated (Kotlin parity); blend-shape object bindings are unsupported and rejected. Delete bakes mesh/rotation/appearance/Part defaults; unsupported bindings reject atomically.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ ...common, mode: { const: 'create' }, ...fields }, [
                    'mode',
                    'state',
                    'parameter_id',
                    'name',
                ]),
                schema({ ...common, mode: { const: 'update' }, ...fields }, [
                    'mode',
                    'state',
                    'parameter_id',
                ]),
                schema({ ...common, mode: { const: 'delete' } }, ['mode', 'state', 'parameter_id']),
            ],
        },
    }),
};
export function executeParameterTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected parameter request object');
    const request = args.request;
    const mode = text(request.mode);
    if (!['create', 'update', 'delete'].includes(mode))
        throw new RangeError('Unknown parameter mode');
    exact(request, mode === 'delete'
        ? ['mode', 'state', 'parameter_id']
        : ['mode', 'state', 'parameter_id', 'name', 'min', 'max', 'default', 'kind', 'repeat']);
    const state = text(request.state), id = text(request.parameter_id).trim(), snapshot = kernel.inspect();
    if (state !== snapshot.head)
        throw new RangeError('Workspace history changed; inspect again before mutating');
    if (request.kind !== undefined && request.kind !== 'normal' && request.kind !== 'blend_shape')
        throw new RangeError('Invalid parameter kind');
    if (request.repeat !== undefined && typeof request.repeat !== 'boolean')
        throw new RangeError('Invalid parameter repeat');
    const current = snapshot.document.parameters.find((p) => p.id === id);
    const commands: EditCommand[] = [];
    if (mode === 'delete')
        commands.push({ type: 'parameter.remove', parameterId: id, bindingPolicy: 'bake_default' });
    else {
        if (mode === 'create') {
            if (!/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(id))
                throw new RangeError('New parameter ID must be 1–64 ASCII letters/digits/underscores, starting with a letter');
            if (current)
                throw new RangeError('Parameter already exists');
            if (request.name === undefined)
                throw new RangeError('Parameter name is required');
        }
        else {
            if (!current)
                throw new RangeError('Missing parameter');
            if (!Object.keys(fields).some((key) => request[key] !== undefined))
                throw new RangeError('Parameter update requires at least one editable field');
        }
        const name = request.name;
        if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.length > 256))
            throw new RangeError('Invalid parameter name');
        const kind = request.kind ?? current?.kind ?? 'normal', repeat = request.repeat ?? current?.repeat ?? false;
        const parameter = {
            id,
            kind,
            repeat,
            min: request.min === undefined
                ? (current?.min ?? (kind === 'blend_shape' ? 0 : -1))
                : number(request.min),
            max: request.max === undefined ? (current?.max ?? 1) : number(request.max),
            defaultValue: request.default === undefined ? (current?.defaultValue ?? 0) : number(request.default),
        };
        commands.push({ type: 'parameter.put', parameter });
        if (typeof name === 'string')
            commands.push({ type: 'parameter.rename', parameterId: id, name });
    }
    return kernel.execute(snapshot.revision, commands);
}
