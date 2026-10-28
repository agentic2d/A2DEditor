import type { EditorKernel } from './kernel';
import { exact, schema, stringSchema, text, number } from './commands/schema';
import { expressionSchema } from './commands/expression';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
import { importExpression3, exportExpression3 } from '../../formats/src/expression3';
export const expressionTool = {
    name: 'expression',
    description: 'Manage persistent expressions independently of motions. list/get/export are read-only; put/import/remove/capture/apply require the inspected state. apply blends over current defaults (not a timed playback) and is undoable. capture stores current defaults as Overwrite. exp3 supports Add/Multiply/Overwrite and fade metadata.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'list' } }),
                ...['get', 'export'].map((mode) => schema({ mode: { const: mode }, id: stringSchema })),
                schema({ mode: { const: 'put' }, state: stringSchema, expression: expressionSchema }),
                schema({
                    mode: { const: 'import' },
                    state: stringSchema,
                    id: stringSchema,
                    name: stringSchema,
                    json: { type: 'string', maxLength: 256000 },
                }),
                schema({
                    mode: { const: 'capture' },
                    state: stringSchema,
                    id: stringSchema,
                    name: stringSchema,
                }),
                schema({ mode: { const: 'remove' }, state: stringSchema, id: stringSchema }),
                schema({
                    mode: { const: 'apply' },
                    state: stringSchema,
                    id: stringSchema,
                    weight: { type: 'number', minimum: 0, maximum: 1 },
                }),
            ],
        },
    }),
};
export function executeExpressionTool(kernel: EditorKernel, args: unknown): unknown {
    exact(args, ['request']);
    const r = args.request;
    exact(r, ['mode', 'state', 'id', 'name', 'expression', 'json', 'weight']);
    const mode = text(r.mode);
    const fields: Record<string, string[]> = {
        list: ['mode'],
        get: ['mode', 'id'],
        export: ['mode', 'id'],
        put: ['mode', 'state', 'expression'],
        import: ['mode', 'state', 'id', 'name', 'json'],
        capture: ['mode', 'state', 'id', 'name'],
        remove: ['mode', 'state', 'id'],
        apply: ['mode', 'state', 'id', 'weight'],
    };
    if (!fields[mode])
        throw new RangeError('Unknown expression mode');
    exact(r, fields[mode]!);
    const snapshot = kernel.inspect();
    const list = snapshot.document.authoring?.expressions ?? [];
    if (mode === 'list')
        return { state: snapshot.head, expressions: list };
    if (mode === 'get' || mode === 'export') {
        const e = list.find((e) => e.id === text(r.id));
        if (!e)
            throw new RangeError('Missing expression');
        return mode === 'get'
            ? { state: snapshot.head, expression: e }
            : { state: snapshot.head, json: exportExpression3(e, snapshot.document) };
    }
    const state = text(r.state);
    if (state !== snapshot.head)
        throw new StateConflict();
    let command: unknown;
    if (mode === 'put')
        command = { type: 'expression.put', expression: r.expression };
    else if (mode === 'import')
        command = {
            type: 'expression.put',
            expression: importExpression3(text(r.json), text(r.id), text(r.name), snapshot.document),
        };
    else if (mode === 'capture')
        command = {
            type: 'expression.put',
            expression: {
                id: text(r.id),
                name: text(r.name),
                fadeIn: 1,
                fadeOut: 1,
                parameters: snapshot.document.parameters.map((p) => ({
                    parameterId: p.id,
                    value: p.defaultValue,
                    blend: 'Overwrite',
                })),
            },
        };
    else
        command = {
            type: `expression.${mode}`,
            id: text(r.id),
            ...(mode === 'apply' ? { weight: number(r.weight) } : {}),
        };
    return kernel.execute(snapshot.revision, [parseCommand(command)]);
}
