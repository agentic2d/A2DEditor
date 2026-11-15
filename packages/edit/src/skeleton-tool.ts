import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { definitions } from './commands/builtins';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
const supported = new Set([
    'skeleton.enabled',
    'skeleton.calibration',
    'rig_physics.put',
    'bone.put',
    'bone.remove',
    'chain.put',
    'chain.remove',
    'skin.put',
    'skin.remove',
    'skin.auto',
    'skin.weights',
    'skin.smooth',
    'skeleton.ik',
    'skeleton.targets.solve',
    'pose.put',
    'pose.remove',
    'pose.apply',
    'pose.values',
    'pose.reset',
    'pose.bake',
]);
const commands = definitions.filter((definition) => supported.has(definition.type));
if (commands.length !== supported.size)
    throw new Error('Skeleton command catalog mismatch');
export const skeletonTool = {
    name: 'skeleton',
    description: 'Web skeleton authoring: list real bones/chains/skins/poses, or atomically apply 1..32 explicit typed bone/chain/skin/pose/IK commands. Uses model coordinates, bone angles in degrees, real skin weights and CCD. Not the Kotlin request schema or automatic anatomy/rig inference. pose.values/pose.put values are keyed by bone ID with parameter-range values, not degree angles. pose.values writes saved defaults/history; use preview for ephemeral pose.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'list' } }),
                schema({
                    mode: { const: 'apply' },
                    state: stringSchema,
                    commands: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 32,
                        items: { oneOf: commands.map((command) => command.schema) },
                    },
                }),
            ],
        },
    }),
};
export function executeSkeletonTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected skeleton request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (mode === 'list') {
        exact(request, ['mode']);
        const a = snapshot.document.authoring;
        return {
            state: snapshot.head,
            revision: snapshot.revision,
            coordinateSystem: 'model',
            bones: a?.bones ?? [],
            chains: a?.chains ?? [],
            skins: a?.skins ?? [],
            poses: a?.poses ?? [],
        };
    }
    if (mode !== 'apply')
        throw new RangeError('Unsupported skeleton mode');
    exact(request, ['mode', 'state', 'commands']);
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (!Array.isArray(request.commands) ||
        request.commands.length < 1 ||
        request.commands.length > 32)
        throw new RangeError('Expected 1..32 skeleton commands');
    const parsed = request.commands.map((command) => {
        if (!object(command) || typeof command.type !== 'string' || !supported.has(command.type))
            throw new RangeError('Unsupported skeleton command');
        return parseCommand(command);
    });
    const next = kernel.execute(snapshot.revision, parsed);
    return { state: next.head, revision: next.revision, changed: parsed.length };
}
