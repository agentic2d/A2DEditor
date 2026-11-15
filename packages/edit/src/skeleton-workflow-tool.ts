import { previewSkeletonFit } from './skeleton-fit-preview';
import { cleanupWeights, transferWeights } from './skin-workflows';
import { nativeGestureCommand } from './native-gesture';
import type { EditorKernel } from './kernel';
import { StateConflict } from './workspace';
import { humanoidTemplate } from './skeleton-template';
import { optionalSkeletonCommands } from './skeleton-optional';
import { weightBrushCommand } from './weight-brush';
import { parseCommand } from './commands/registry';
import { exact, schema, stringSchema, text } from './commands/schema';
export const skeletonWorkflowTool = {
    name: 'skeleton_workflow',
    description: 'Shared UI/kernel skeleton workflows: semantic_fit runs browser Kotlin/JS upstream geometry; template creates a proportion humanoid; optional toggles role chains with dependency protection; brush uses explicit model-space stroke samples and protected weight edits. inspect returns supported contracts and calibration. All mutations require current history state and are atomic; not full desktop MCP schema parity.',
    inputSchema: schema({ state: stringSchema, request: { type: 'object' } }, ['state', 'request']),
};
export function executeSkeletonWorkflow(kernel: EditorKernel, args: unknown) {
    exact(args, ['state', 'request']);
    const before = kernel.inspect();
    if (args.state !== before.head)
        throw new StateConflict();
    const r = args.request as Record<string, unknown>;
    if (!r || typeof r !== 'object' || Array.isArray(r))
        throw new RangeError('Expected request');
    const mode = text(r.mode), doc = before.document;
    if (mode === 'inspect') {
        exact(r, ['mode']);
        return {
            state: before.head,
            revision: before.revision,
            modes: [
                'inspect',
                'semantic_fit',
                'semantic_fit_preview',
                'template',
                'optional',
                'brush',
                'cleanup',
                'transfer',
                'native_gesture',
                'ik_gesture',
            ],
            calibration: doc.authoring?.skeletonCalibration ?? null,
            mutationCommands: [
                'skeleton.enabled',
                'skeleton.calibration',
                'rig_physics.put',
                'mesh.object.split',
            ],
        };
    }
    if (mode === 'semantic_fit_preview') {
        exact(r, ['mode', 'prefix']);
        const p = previewSkeletonFit(kernel, text(r.prefix));
        p.draft.cancel();
        return {
            state: p.state,
            revision: p.revision,
            ...p.summary,
            bones: p.document.authoring!.bones,
            commands: p.commands,
            confirmation: { mode: 'semantic_fit', prefix: r.prefix },
            cancel: 'No retained transaction; discard this response.',
        };
    }
    let commands;
    if (mode === 'semantic_fit' || mode === 'template') {
        exact(r, mode === 'template' ? ['mode', 'prefix', 'tail', 'wings'] : ['mode', 'prefix']);
        const prefix = text(r.prefix);
        if (mode === 'template' && (typeof r.tail !== 'boolean' || typeof r.wings !== 'boolean'))
            throw new RangeError('Expected optional role flags');
        commands =
            mode === 'semantic_fit'
                ? (() => {
                    const p = previewSkeletonFit(kernel, prefix);
                    p.draft.cancel();
                    return p.commands;
                })()
                : humanoidTemplate(prefix, r.tail as boolean, r.wings as boolean);
        for (const c of commands)
            if (c.type === 'bone.put' &&
                [...doc.meshes, ...doc.rotations, ...(doc.authoring?.bones ?? [])].some((n) => n.id === c.bone.id))
                throw new RangeError('Existing skeleton identity');
    }
    else if (mode === 'optional') {
        exact(r, ['mode', 'prefix', 'role', 'enabled']);
        if (!['tail', 'wing'].includes(String(r.role)) || typeof r.enabled !== 'boolean')
            throw new RangeError('Invalid optional role');
        commands = optionalSkeletonCommands(doc, text(r.prefix), r.role as 'tail' | 'wing', r.enabled);
    }
    else if (mode === 'cleanup') {
        exact(r, ['mode', 'target', 'budget', 'cutoff']);
        commands = [
            cleanupWeights(doc, text(r.target).replace(/^mesh:/, ''), r.budget as number, r.cutoff as number),
        ];
    }
    else if (mode === 'transfer') {
        exact(r, [
            'mode',
            'source',
            'target',
            'method',
            'mirror',
            'tolerance',
            'mapping',
            'parameters',
        ]);
        commands = [
            transferWeights(doc, text(r.source).replace(/^mesh:/, ''), text(r.target).replace(/^mesh:/, ''), r.method as 'index' | 'nearest', r.mirror as boolean, r.tolerance as number, (r.mapping ?? {}) as Record<string, string>, (r.parameters ?? {}) as Record<string, number>),
        ];
    }
    else if (mode === 'native_gesture') {
        exact(r, ['mode', 'target', 'cell', 'kind', 'index', 'points', 'parameters']);
        if (!['point', 'origin', 'angle'].includes(String(r.kind)) ||
            !Array.isArray(r.points) ||
            !r.points.length ||
            r.points.some((p) => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)))
            throw new RangeError('Invalid native gesture');
        commands = [
            nativeGestureCommand(doc, text(r.target).replace(/^(native_warp|native_rotation):/, ''), r.cell as number, r.kind as 'point' | 'origin' | 'angle', r.index as number, r.points.at(-1) as [
                number,
                number
            ], (r.parameters ?? {}) as Record<string, number>),
        ];
    }
    else if (mode === 'ik_gesture') {
        exact(r, ['mode', 'target', 'points', 'iterations', 'tolerance']);
        if (!Array.isArray(r.points) || !r.points.length)
            throw new RangeError('Empty IK gesture');
        commands = [
            parseCommand({
                type: 'skeleton.ik',
                chainId: text(r.target).replace(/^chain:/, ''),
                target: r.points.at(-1),
                iterations: r.iterations ?? 32,
                tolerance: r.tolerance ?? 0.001,
            }),
        ];
    }
    else if (mode === 'brush') {
        exact(r, [
            'mode',
            'meshId',
            'boneId',
            'points',
            'radius',
            'strength',
            'operation',
            'parameters',
        ]);
        if (!['add', 'subtract', 'replace'].includes(String(r.operation)) || !Array.isArray(r.points))
            throw new RangeError('Invalid brush operation');
        commands = [
            weightBrushCommand(doc, text(r.meshId), text(r.boneId), r.points as [
                number,
                number
            ][], r.radius as number, r.strength as number, r.operation === 'replace' ? 'replace' : r.operation === 'subtract', (r.parameters ?? {}) as Record<string, number>),
        ];
    }
    else
        throw new RangeError('Unsupported skeleton workflow');
    if (commands.length)
        kernel.execute(before.revision, commands.map(parseCommand));
    const after = kernel.inspect();
    return { state: after.head, revision: after.revision, changed: commands.length };
}
