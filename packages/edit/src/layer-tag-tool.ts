import type { EditorSession } from './session';
import type { EditorKernel } from './kernel';
import { exact, schema, stringSchema } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
const words = { type: 'array', items: stringSchema };
export const layerTagTool = {
    name: 'layer_tag',
    description: 'Atomically set or add/remove normalized semantic/user tags on 1..128 source layers. One history edit. Does not generate a rig.',
    inputSchema: schema({
        state: stringSchema,
        session_revision: { type: 'integer', minimum: 0 },
        layer_ids: {
            type: 'array',
            items: stringSchema,
            minItems: 1,
            maxItems: 128,
            uniqueItems: true,
        },
        set: words,
        add: words,
        remove: words,
    }, ['state', 'layer_ids']),
};
export function executeLayerTag(kernel: EditorKernel, args: unknown, session?: EditorSession) {
    exact(args, ['state', 'layer_ids', 'set', 'add', 'remove', 'session_revision']);
    const before = kernel.inspect();
    if (args.state !== before.head)
        throw new StateConflict();
    if (session &&
        (args.session_revision !== session.inspect().revision ||
            session.inspect().documentRevision !== before.revision ||
            session.inspect().locked))
        throw new StateConflict();
    if (!session && args.session_revision !== undefined)
        throw new RangeError('No session attached');
    const { state: _state, session_revision: _session, ...fields } = args;
    void _session;
    void _state;
    return kernel.execute(before.revision, [parseCommand({ type: 'layer.tag', ...fields })]);
}
