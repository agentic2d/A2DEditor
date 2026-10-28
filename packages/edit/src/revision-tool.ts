import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { StateConflict } from './workspace';
export const revisionTool = {
    name: 'revision',
    description: 'List, checkpoint or restore live retained history. Mutations require inspect.state. Save returns a revision-guarded A2DW download; it does not write a desktop path. Branches and checkpoint labels are retained in memory only; A2DW saves linear ancestry, not all branches/labels.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ action: { const: 'list' } }),
                schema({
                    action: { const: 'checkpoint' },
                    state: stringSchema,
                    label: { type: 'string', minLength: 1, maxLength: 120 },
                }, ['action', 'state']),
                schema({ action: { const: 'restore' }, state: stringSchema, node: stringSchema }),
                schema({ action: { const: 'save' }, state: stringSchema }),
            ],
        },
    }),
};
export function executeRevisionTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected revision request');
    const request = args.request;
    const action = text(request.action);
    const keys = action === 'list'
        ? ['action']
        : action === 'checkpoint'
            ? ['action', 'state', 'label']
            : action === 'restore'
                ? ['action', 'state', 'node']
                : action === 'save'
                    ? ['action', 'state']
                    : null;
    if (!keys)
        throw new RangeError('Unknown revision action');
    exact(request, keys);
    const snapshot = kernel.inspect();
    if (action !== 'list' && text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (action === 'list')
        return {
            state: snapshot.head,
            revision: snapshot.revision,
            nodes: kernel.history(),
            persistence: 'retained_memory; A2DW exports current linear ancestry without branch labels',
        };
    if (action === 'checkpoint') {
        const next = kernel.checkpoint(snapshot.revision, request.label === undefined ? undefined : text(request.label));
        return { state: next.head, revision: next.revision, node: next.head, label: request.label };
    }
    if (action === 'restore') {
        const next = kernel.restore(snapshot.revision, text(request.node));
        return { state: next.head, revision: next.revision, restored: next.head };
    }
    return {
        state: snapshot.head,
        revision: snapshot.revision,
        format: 'A2DW',
        uri: `/resources/workspace.a2dw?revision=${snapshot.revision}`,
        persistence: 'download_required',
    };
}
