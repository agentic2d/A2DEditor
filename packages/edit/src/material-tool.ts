import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, object, schema, stringSchema, text, numberSchema } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const materialTool = {
    name: 'material',
    description: 'Registered-texture reference_create/update/delete/order/fit (explicit id/rect on create; fit contains in explicit model-space rect; pins are parameter-pose maps; flipX/flipY independent); metadata library: create folder, rename, move, recursively delete. Does not import or modify raster pixels. Uses shared atomic Kernel history.',
    inputSchema: schema({
        request: schema({
            mode: {
                enum: [
                    'folder',
                    'rename',
                    'move',
                    'delete',
                    'tags',
                    'placement',
                    'reference_create',
                    'reference_update',
                    'reference_order',
                    'reference_fit',
                    'reference_delete',
                ],
            },
            state: stringSchema,
            session_revision: numberSchema,
            ids: { type: 'array', minItems: 1, maxItems: 1024, items: stringSchema },
            index: { type: 'integer', minimum: 0 },
            id: stringSchema,
            textureId: stringSchema,
            rect: {
                anyOf: [
                    { type: 'null' },
                    schema({
                        left: numberSchema,
                        top: numberSchema,
                        width: numberSchema,
                        height: numberSchema,
                    }),
                ],
            },
            flipX: { type: 'boolean' },
            flipY: { type: 'boolean' },
            pins: {
                type: 'array',
                maxItems: 256,
                items: { type: 'object', additionalProperties: { type: 'number' } },
            },
            rotation: numberSchema,
            opacity: numberSchema,
            tags: { type: 'array', maxItems: 32, items: stringSchema },
            from: stringSchema,
            name: stringSchema,
            parentId: { type: ['string', 'null'] },
        }, ['mode', 'state']),
    }),
};
export function executeMaterialTool(kernel: EditorKernel, args: unknown, session?: EditorSession) {
    if (!object(args))
        throw new RangeError('Expected arguments');
    exact(args, ['request']);
    const r = structuredClone(args.request);
    if (!object(r))
        throw new RangeError('Expected request');
    exact(r, [
        'mode',
        'state',
        'session_revision',
        ...(typeof r.mode === 'string' && r.mode.startsWith('reference_')
            ? ['id', 'textureId', 'rect', 'rotation', 'opacity', 'flipX', 'flipY', 'pins', 'index']
            : ['ids']),
        ...(r.mode === 'folder' || r.mode === 'rename' ? ['name'] : []),
        ...(r.mode === 'folder' || r.mode === 'move' ? ['parentId'] : []),
        ...(r.mode === 'tags' ? ['tags'] : []),
        ...(r.mode === 'placement' ? ['rect', 'from'] : []),
    ]);
    const before = kernel.inspect();
    if (session &&
        (r.session_revision !== session.inspect().revision ||
            session.inspect().documentRevision !== before.revision ||
            session.inspect().locked))
        throw new StateConflict();
    if (!session && r.session_revision !== undefined)
        throw new RangeError('No session attached');
    if (text(r.state) !== before.head)
        throw new StateConflict();
    const mode = r.mode;
    const fields = { ...r };
    delete fields.mode;
    delete fields.state;
    delete fields.session_revision;
    const reference = typeof mode === 'string' && mode.startsWith('reference_');
    const command = parseCommand({
        type: reference ? 'reference.edit' : 'material.edit',
        action: reference ? mode.slice(10) : mode,
        ...fields,
    });
    return kernel.execute(before.revision, [command]);
}
