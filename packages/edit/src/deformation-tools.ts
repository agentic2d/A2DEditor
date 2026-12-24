import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, object, schema, stringSchema, revisionSchema, text } from './commands/schema';
import { warpSchema, glueSchema, swingSchema, presetSchema } from './commands/deformation';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
const shapes = {
    warp: warpSchema,
    glue: glueSchema,
    swing: swingSchema,
    model_preset: presetSchema,
};
export function deformationTool(name: keyof typeof shapes) {
    return {
        name,
        description: name === 'model_preset'
            ? 'Persistent named parameter presets. list/put/delete; apply changes ephemeral preview with session_revision, not saved defaults.'
            : `${name} list/put/delete with real model evaluation, persistence and undo. Warp is model-space child-to-parent lattice with bilinear/triangle and original boundary extrapolation. Glue blends evaluated mesh pairs after warp. Swing bends an existing warp by explicit parameter and row fraction; not anatomy inference.`,
        inputSchema: schema({
            request: {
                oneOf: [
                    schema({ mode: { const: 'list' } }),
                    schema({ mode: { const: 'put' }, state: stringSchema, value: shapes[name] }),
                    schema({ mode: { const: 'delete' }, state: stringSchema, id: stringSchema }),
                    ...(name === 'model_preset'
                        ? [
                            schema({
                                mode: { const: 'apply' },
                                state: stringSchema,
                                id: stringSchema,
                                session_revision: revisionSchema,
                            }),
                        ]
                        : []),
                ],
            },
        }),
    };
}
export function executeDeformationTool(kernel: EditorKernel, session: EditorSession | undefined, args: unknown, name: string) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected deformation request');
    const r = args.request, mode = text(r.mode), s = kernel.inspect();
    if (!['warp', 'glue', 'swing', 'model_preset'].includes(name))
        throw new RangeError('Unknown deformation tool');
    const collection = name === 'warp'
        ? 'warps'
        : name === 'glue'
            ? 'glues'
            : name === 'swing'
                ? 'swings'
                : 'modelPresets';
    if (mode === 'list') {
        exact(r, ['mode']);
        return { state: s.head, revision: s.revision, items: s.document.authoring?.[collection] ?? [] };
    }
    if (text(r.state) !== s.head)
        throw new StateConflict();
    if (name === 'model_preset' && mode === 'apply') {
        exact(r, ['mode', 'state', 'id', 'session_revision']);
        if (!session)
            throw new RangeError('Preview session unavailable');
        if (r.session_revision !== session.inspect().revision)
            throw new StateConflict();
        const preset = s.document.authoring?.modelPresets?.find((p) => p.id === text(r.id));
        if (!preset)
            throw new RangeError('Unknown preset');
        const next = session.update(session.inspect().revision, {
            parameters: { ...preset.parameters },
        }, 'mcp');
        return {
            state: s.head,
            revision: s.revision,
            session_revision: next.revision,
            parameters: next.parameters,
        };
    }
    if (!['put', 'delete'].includes(mode))
        throw new RangeError('Unsupported deformation mode');
    exact(r, mode === 'put' ? ['mode', 'state', 'value'] : ['mode', 'state', 'id']);
    const kind = name === 'model_preset' ? 'preset' : name;
    const next = kernel.execute(s.revision, [
        parseCommand(mode === 'put'
            ? { type: `${kind}.put`, value: r.value }
            : { type: `${kind}.remove`, id: r.id }),
    ]);
    return { state: next.head, revision: next.revision };
}
