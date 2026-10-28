import type { EditorSession } from './session';
import type { EditorKernel } from './kernel';
import { exact, schema, stringSchema } from './commands/schema';
import { parseCommand } from './commands/registry';
import { classificationFields } from './commands/layer-classification';
import { StateConflict } from './workspace';
export const layerClassifyTool = {
    name: 'layer_classify',
    description: 'Atomically override classification; stage changes for generated layers without changing the active rig.',
    inputSchema: schema({
        state: stringSchema,
        session_revision: { type: 'integer', minimum: 0 },
        layer_id: stringSchema,
        ...classificationFields,
    }, ['state', 'layer_id']),
};
export function executeLayerClassify(kernel: EditorKernel, args: unknown, session?: EditorSession) {
    exact(args, [
        'state',
        'layer_id',
        'type',
        'role',
        'side',
        'parameter',
        'switch_id',
        'session_revision',
    ]);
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
    const { state: _state, session_revision: _session, layer_id, ...classification } = args;
    void _state;
    void _session;
    return kernel.execute(before.revision, [
        parseCommand({ type: 'layer.classify', layer_id, classification }),
    ]);
}
