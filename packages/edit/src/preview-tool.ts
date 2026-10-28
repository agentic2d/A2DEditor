import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, object, schema, stringSchema, numberSchema, revisionSchema, text, } from './commands/schema';
import { StateConflict } from './workspace';
export const previewTool = {
    name: 'preview',
    description: 'Set or reset ephemeral live preview parameters, without changing defaults/history. Set merges specified values. Requires inspect.state and session_revision. Parameter locks apply before values; locked axes ignore values. View/vertex interaction lock is separate.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    action: { const: 'set' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    parameters: { type: 'object', additionalProperties: numberSchema, maxProperties: 256 },
                    locks: {
                        type: 'object',
                        additionalProperties: { type: 'boolean' },
                        maxProperties: 256,
                    },
                }, ['action', 'state', 'session_revision']),
                schema({
                    action: { const: 'lock' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    locks: { type: 'object', additionalProperties: { type: 'boolean' }, maxProperties: 256 },
                }),
                schema({
                    action: { const: 'reset' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                }),
            ],
        },
    }),
};
export function executePreviewTool(kernel: EditorKernel, session: EditorSession | undefined, args: unknown) {
    if (!session)
        throw new RangeError('Live preview session unavailable');
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected preview request');
    const request = args.request;
    const action = text(request.action);
    if (!['set', 'lock', 'reset'].includes(action))
        throw new RangeError('Unsupported preview action');
    exact(request, action === 'set'
        ? ['action', 'state', 'session_revision', 'parameters', 'locks']
        : action === 'lock'
            ? ['action', 'state', 'session_revision', 'locks']
            : ['action', 'state', 'session_revision']);
    const snapshot = kernel.inspect();
    const current = session.inspect();
    if (text(request.state) !== snapshot.head || request.session_revision !== current.revision)
        throw new StateConflict();
    const values = action === 'set' && request.parameters !== undefined ? request.parameters : {};
    const locks = request.locks === undefined ? {} : request.locks;
    if (!object(values) ||
        Object.keys(values).length > 256 ||
        !object(locks) ||
        Object.keys(locks).length > 256 ||
        (action === 'lock' && request.locks === undefined))
        throw new RangeError('Expected bounded preview maps');
    if (action !== 'reset' && !Object.keys(values).length && !Object.keys(locks).length)
        throw new RangeError('Provide values or locks');
    const locked = new Set(action === 'reset' ? [] : current.parameterLocks);
    for (const [id, value] of Object.entries(locks)) {
        if (!snapshot.document.parameters.some((p) => p.id === id) || typeof value !== 'boolean')
            throw new RangeError('Invalid preview lock');
        if (value)
            locked.add(id);
        else
            locked.delete(id);
    }
    const parameters: Record<string, number> = action === 'reset' ? {} : { ...current.parameters };
    for (const [id, value] of Object.entries(values)) {
        const p = snapshot.document.parameters.find((p) => p.id === id);
        if (!p ||
            typeof value !== 'number' ||
            !Number.isFinite(value) ||
            value < p.min ||
            value > p.max)
            throw new RangeError('Invalid preview value');
        if (!locked.has(id))
            parameters[id] = value;
    }
    const next = session.update(current.revision, { parameters, parameterLocks: [...locked].sort() });
    return {
        state: snapshot.head,
        revision: snapshot.revision,
        session_revision: next.revision,
        parameters: Object.fromEntries(snapshot.document.parameters.map((parameter) => [
            parameter.id,
            next.parameters[parameter.id] ?? parameter.defaultValue,
        ])),
        locks: next.parameterLocks,
        persistence: 'ephemeral',
    };
}
