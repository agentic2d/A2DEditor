import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, numberSchema, revisionSchema, text, revision, } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const formTool = {
    name: 'form',
    description: 'Web dense mesh form subset. list returns bounded axes/form metadata, get returns one local-space vertex form, set replaces a complete existing form. No sparse channels, axis insertion or implicit pose lookup. Mutations require state. Form indices use current dense grid order.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'list' }, target: stringSchema }),
                schema({ mode: { const: 'get' }, target: stringSchema, form: revisionSchema }),
                schema({
                    mode: { const: 'set' },
                    state: stringSchema,
                    target: stringSchema,
                    form: revisionSchema,
                    positions: { type: 'array', items: numberSchema, minItems: 2, maxItems: 131072 },
                }),
            ],
        },
    }),
};
export function executeFormTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected form request');
    const request = args.request, mode = text(request.mode), target = text(request.target), snapshot = kernel.inspect();
    if (!['list', 'get', 'set'].includes(mode))
        throw new RangeError('Unsupported form mode');
    exact(request, mode === 'list'
        ? ['mode', 'target']
        : mode === 'get'
            ? ['mode', 'target', 'form']
            : ['mode', 'state', 'target', 'form', 'positions']);
    if (mode === 'set' && text(request.state) !== snapshot.head)
        throw new StateConflict();
    const mesh = snapshot.document.meshes.find((item) => target === `mesh:${item.id}`);
    if (!mesh)
        throw new RangeError('Expected existing mesh target');
    const base = {
        state: snapshot.head,
        revision: snapshot.revision,
        target,
        coordinateSystem: 'mesh_local',
    };
    if (mode === 'list')
        return {
            ...base,
            count: mesh.forms.length,
            vertexCount: mesh.forms[0]!.length / 2,
            axes: mesh.grid.axes.map((axis) => ({
                parameter_id: axis.parameterId,
                keys: Array.from(axis.keys),
            })),
        };
    const index = revision(request.form), positions = mesh.forms[index];
    if (!positions)
        throw new RangeError('Unknown form index');
    if (mode === 'get')
        return { ...base, form: index, positions: Array.from(positions) };
    const next = kernel.execute(snapshot.revision, [
        parseCommand({ type: 'mesh.form', meshId: mesh.id, form: index, positions: request.positions }),
    ]);
    return { state: next.head, revision: next.revision, target, form: index, changed: true };
}
