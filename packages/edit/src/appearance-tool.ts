import type { EditorKernel } from './kernel';
import type { EditCommand } from './commands/types';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
const rgb = {
    type: 'array',
    items: { type: 'number', minimum: 0, maximum: 1 },
    minItems: 3,
    maxItems: 3,
};
const patchSchema = schema({
    offscreen: { type: 'boolean' },
    visible: { type: 'boolean' },
    opacity: { type: 'number', minimum: 0, maximum: 1 },
    draw_order: { type: 'integer', minimum: 0, maximum: 1000 },
    multiply: rgb,
    screen: rgb,
    blend: { enum: ['normal', 'additive', 'multiplicative'] },
}, []);
export const appearanceTool = {
    name: 'appearance',
    description: 'Update static mesh or Part appearance using real shared commands. request targets are mesh:id or part:id. Atomic batch. Parts support visible/opacity/offscreen; mesh supports color/order/blend. Mask mode supports mesh alpha masks/culling. Offscreen composites Part subtree via nested FBO (normal group blend); advanced SDK blend/pass semantics remain unsupported.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'update' },
                    state: stringSchema,
                    targets: { type: 'array', items: stringSchema, minItems: 1, maxItems: 256 },
                    patch: patchSchema,
                }),
                schema({
                    mode: { const: 'reset' },
                    state: stringSchema,
                    targets: { type: 'array', items: stringSchema, minItems: 1, maxItems: 256 },
                }),
                schema({
                    mode: { const: 'mask' },
                    state: stringSchema,
                    target: stringSchema,
                    sources: { type: 'array', items: stringSchema, maxItems: 64 },
                    inverted: { type: 'boolean' },
                    culling: { type: 'boolean' },
                }, ['mode', 'state', 'target', 'sources']),
                schema({ mode: { const: 'mask_remove' }, state: stringSchema, target: stringSchema }),
            ],
        },
    }),
};
export function executeAppearanceTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected appearance request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    const commands: EditCommand[] = [];
    const meshId = (target: unknown) => {
        const value = text(target);
        if (!value.startsWith('mesh:') ||
            !snapshot.document.meshes.some((mesh) => mesh.id === value.slice(5)))
            throw new RangeError('Unknown mesh target');
        return value.slice(5);
    };
    if (mode === 'mask' || mode === 'mask_remove') {
        exact(request, mode === 'mask'
            ? ['mode', 'state', 'target', 'sources', 'inverted', 'culling']
            : ['mode', 'state', 'target']);
        const id = meshId(request.target);
        if (mode === 'mask_remove')
            commands.push({ type: 'mask.remove', meshId: id });
        else {
            if (!Array.isArray(request.sources) || request.sources.length > 64)
                throw new RangeError('Invalid mask sources');
            commands.push(parseCommand({
                type: 'mask.put',
                mask: {
                    meshId: id,
                    maskedBy: request.sources.map(meshId),
                    invert: request.inverted ?? false,
                    culling: request.culling ?? false,
                },
            }));
        }
    }
    else {
        if (!['update', 'reset'].includes(mode))
            throw new RangeError('Unsupported appearance mode');
        exact(request, mode === 'update' ? ['mode', 'state', 'targets', 'patch'] : ['mode', 'state', 'targets']);
        if (!Array.isArray(request.targets) ||
            !request.targets.length ||
            request.targets.length > 256 ||
            new Set(request.targets).size !== request.targets.length)
            throw new RangeError('Invalid appearance targets');
        const patch = mode === 'reset' ? {} : request.patch;
        exact(patch, ['visible', 'opacity', 'draw_order', 'multiply', 'screen', 'blend', 'offscreen']);
        if (mode === 'update' && !Object.keys(patch).length)
            throw new RangeError('Empty appearance patch');
        if (patch.draw_order !== undefined &&
            (typeof patch.draw_order !== 'number' ||
                !Number.isInteger(patch.draw_order) ||
                patch.draw_order < 0 ||
                patch.draw_order > 1000)) {
            throw new RangeError('Draw order must be a whole number within 0..1000');
        }
        for (const target of request.targets) {
            const value = text(target);
            if (value.startsWith('part:')) {
                const part = snapshot.document.authoring?.parts?.find((item) => item.id === value.slice(5));
                if (!part)
                    throw new RangeError('Unknown Part target');
                exact(patch, ['visible', 'opacity', 'offscreen']);
                commands.push(parseCommand({
                    type: 'part.put',
                    part: { ...part, ...(mode === 'reset' ? { visible: true, opacity: 1 } : patch) },
                }));
            }
            else {
                if ('offscreen' in patch)
                    throw new RangeError('Offscreen targets Part only');
                const id = meshId(value);
                const defaults = {
                    meshId: id,
                    partId: null,
                    visible: true,
                    opacity: 1,
                    drawOrder: 0,
                    multiply: [1, 1, 1],
                    screen: [0, 0, 0],
                    blend: 'normal',
                };
                const existing = snapshot.document.authoring?.appearances?.find((item) => item.meshId === id);
                if (mode === 'update' &&
                    Object.keys(patch).length === 1 &&
                    patch.draw_order !== undefined &&
                    patch.draw_order === (existing?.drawOrder ?? 0))
                    continue;
                const appearance = mode === 'reset'
                    ? { ...defaults, partId: existing?.partId ?? null }
                    : {
                        ...defaults,
                        ...existing,
                        ...patch,
                        drawOrder: patch.draw_order ?? existing?.drawOrder ?? 0,
                    };
                const canonical: Record<string, unknown> = { ...appearance };
                delete canonical.draw_order;
                commands.push(parseCommand({ type: 'appearance.put', appearance: canonical }));
            }
        }
    }
    const next = commands.length ? kernel.execute(snapshot.revision, commands) : snapshot;
    return { state: next.head, revision: next.revision, changed: commands.length };
}
