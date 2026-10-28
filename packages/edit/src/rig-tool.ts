import { regenerate } from './regeneration';
import { EditorWorkspace } from './workspace';
import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, numberSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const rigTool = {
    name: 'rig',
    description: 'Three-way regeneration via mode regenerate (sampled dynamic/native parent frames, union mesh axes and UV residual transfer; supplied generated baseline, not PSD generator). Conflicts retain authored geometry with persisted diagnostics. Preview is non-mutating; seed must match current geometry. Also Web bake subset: bake explicitly selected meshes from rotation/bone authoring into dense mesh forms on explicit parameter axes. All driving axes required. At most 4 axes/256 forms; interpolation between keys is approximate. Does not generate rigs or infer anatomy.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'regenerate' },
                    state: stringSchema,
                    generated: { type: 'object' },
                    seed: { type: 'boolean' },
                    preview: { type: 'boolean' },
                }),
                schema({
                    mode: { const: 'bake' },
                    state: stringSchema,
                    targets: { type: 'array', items: stringSchema, minItems: 1, maxItems: 256 },
                    axes: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 4,
                        items: schema({
                            parameter_id: stringSchema,
                            keys: { type: 'array', items: numberSchema, minItems: 1, maxItems: 256 },
                        }),
                    },
                }),
            ],
        },
    }),
};
export function executeRigTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected rig request');
    const request = args.request, snapshot = kernel.inspect();
    if (request.mode === 'regenerate') {
        exact(request, ['mode', 'state', 'generated', 'seed', 'preview']);
        if (text(request.state) !== snapshot.head)
            throw new StateConflict();
        if (typeof request.preview !== 'boolean')
            throw new RangeError('Expected preview flag');
        const command = parseCommand({
            type: 'rig.regenerate',
            generated: request.generated,
            seed: request.seed,
        });
        if (command.type !== 'rig.regenerate')
            throw new RangeError('Expected regeneration');
        const result = regenerate(snapshot.document, command.generated, command.seed);
        const target = request.preview
            ? new EditorWorkspace(snapshot.projectId, snapshot.document)
            : kernel;
        const next = target.execute(request.preview ? 0 : snapshot.revision, [command]);
        return {
            state: request.preview ? snapshot.head : next.head,
            revision: request.preview ? snapshot.revision : next.revision,
            preview: request.preview,
            generation: next.document.authoring!.regeneration!.generation,
            issues: result.issues,
        };
    }
    exact(request, ['mode', 'state', 'targets', 'axes']);
    if (text(request.mode) !== 'bake')
        throw new RangeError('Unsupported rig mode');
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (!Array.isArray(request.targets) ||
        request.targets.length > 256 ||
        new Set(request.targets).size !== request.targets.length)
        throw new RangeError('Invalid bake targets');
    if (!Array.isArray(request.axes) || request.axes.length < 1 || request.axes.length > 4)
        throw new RangeError('Expected 1..4 bake axes');
    const command = parseCommand({
        type: 'rig.bake',
        meshIds: request.targets.map((target) => {
            const value = text(target);
            if (!value.startsWith('mesh:'))
                throw new RangeError('Expected mesh target');
            return value.slice(5);
        }),
        axes: request.axes.map((axis) => {
            exact(axis, ['parameter_id', 'keys']);
            return { parameterId: text(axis.parameter_id), keys: axis.keys };
        }),
    });
    const next = kernel.execute(snapshot.revision, [command]);
    return {
        state: next.head,
        revision: next.revision,
        baked: request.targets,
        sampling: 'exact_at_keys; interpolated_between_keys',
    };
}
