import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, numberSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
const parent = { anyOf: [{ type: 'null' }, stringSchema] };
export const structureTool = {
    name: 'structure',
    description: 'Web hierarchy subset: part_create/update/delete, assign_part and reparent mesh or Part. Part parent uses part:id; mesh parent uses rotation:id. Reparent retains local coordinates (does not preserve world pose). Rejects cycles/referenced deletion atomically. No warp/glue/group-move support.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'assign_part' },
                    state: stringSchema,
                    target: stringSchema,
                    parent,
                }),
                schema({
                    mode: { const: 'part_create' },
                    state: stringSchema,
                    id: stringSchema,
                    name: stringSchema,
                    parent,
                    visible: { type: 'boolean' },
                    opacity: numberSchema,
                }, ['mode', 'state', 'id', 'name']),
                schema({
                    mode: { const: 'part_update' },
                    state: stringSchema,
                    target: stringSchema,
                    name: stringSchema,
                }, ['mode', 'state', 'target', 'name']),
                schema({ mode: { const: 'part_delete' }, state: stringSchema, target: stringSchema }),
                schema({ mode: { const: 'reparent' }, state: stringSchema, target: stringSchema, parent }),
            ],
        },
    }),
};
export function executeStructureTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected structure request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    const parts = snapshot.document.authoring?.parts ?? [];
    const resolveParent = (prefix: string) => {
        if (request.parent === null)
            return null;
        const value = text(request.parent);
        if (!value.startsWith(prefix))
            throw new RangeError('Wrong parent kind');
        return value.slice(prefix.length);
    };
    let command: unknown;
    if (mode === 'part_create') {
        exact(request, ['mode', 'state', 'id', 'name', 'parent', 'visible', 'opacity']);
        const id = text(request.id);
        if (parts.some((part) => part.id === id) ||
            snapshot.document.meshes.some((node) => node.id === id) ||
            snapshot.document.rotations.some((node) => node.id === id))
            throw new RangeError('Duplicate object id');
        command = {
            type: 'part.put',
            part: {
                id,
                name: text(request.name),
                parentId: request.parent === undefined ? null : resolveParent('part:'),
                visible: request.visible ?? true,
                opacity: request.opacity ?? 1,
            },
        };
    }
    else if (mode === 'assign_part') {
        exact(request, ['mode', 'state', 'target', 'parent']);
        const target = text(request.target);
        const id = target.slice(5);
        if (!target.startsWith('mesh:') || !snapshot.document.meshes.some((mesh) => mesh.id === id))
            throw new RangeError('Unknown mesh target');
        const existing = snapshot.document.authoring?.appearances?.find((item) => item.meshId === id);
        command = {
            type: 'appearance.put',
            appearance: {
                meshId: id,
                visible: true,
                opacity: 1,
                drawOrder: 0,
                multiply: [1, 1, 1],
                screen: [0, 0, 0],
                blend: 'normal',
                ...existing,
                partId: resolveParent('part:'),
            },
        };
    }
    else {
        if (!['part_update', 'part_delete', 'reparent'].includes(mode))
            throw new RangeError('Unsupported structure mode');
        exact(request, mode === 'reparent'
            ? ['mode', 'state', 'target', 'parent']
            : mode === 'part_update'
                ? ['mode', 'state', 'target', 'name']
                : ['mode', 'state', 'target']);
        const target = text(request.target);
        if (mode === 'reparent' && target.startsWith('mesh:'))
            command = {
                type: 'mesh.reparent',
                meshId: target.slice(5),
                parentId: resolveParent('rotation:'),
            };
        else {
            if (!target.startsWith('part:'))
                throw new RangeError('Expected Part target');
            const part = parts.find((item) => item.id === target.slice(5));
            if (!part)
                throw new RangeError('Unknown Part');
            command =
                mode === 'part_delete'
                    ? { type: 'part.remove', partId: part.id }
                    : {
                        type: 'part.put',
                        part: {
                            ...part,
                            ...(mode === 'reparent'
                                ? { parentId: resolveParent('part:') }
                                : { name: text(request.name) }),
                        },
                    };
        }
    }
    const next = kernel.execute(snapshot.revision, [parseCommand(command)]);
    return { state: next.head, revision: next.revision, changed: 1 };
}
