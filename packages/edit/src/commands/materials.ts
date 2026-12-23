import { readMaterialFiles } from '../workspace-material-files';
import { validateDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { materialAncestry } from '../../../model/src/material-library';
import { exact, schema, stringSchema, text } from './schema';
export const materialCommands = [
    {
        type: 'material.pixel',
        schema: schema({ type: { const: 'material.pixel' }, id: stringSchema, name: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id', 'name']);
            return { type: 'material.pixel', id: text(v.id), name: text(v.name) };
        },
        apply(document: import('../../../model/src/document').EditorDocument, command: EditCommand) {
            if (command.type !== 'material.pixel')
                throw new RangeError('Invalid pixel material');
            const library = structuredClone(document.materialLibrary ?? { folders: [], items: [] });
            if ([...library.items, ...library.folders].some((i) => i.id === command.id))
                throw new RangeError('Duplicate material id');
            library.items.push({
                id: command.id,
                name: command.name,
                folderId: null,
                path: `${command.name}.png`,
            });
            const result = { ...document, materialLibrary: library };
            validateDocument(result);
            return result;
        },
    },
    {
        type: 'material.edit',
        schema: schema({
            type: { const: 'material.edit' },
            action: { enum: ['folder', 'rename', 'move', 'delete', 'tags', 'placement'] },
            ids: { type: 'array', minItems: 1, maxItems: 1024, items: stringSchema },
            name: stringSchema,
            parentId: { type: ['string', 'null'] },
            tags: { type: 'array', maxItems: 32, items: stringSchema },
            rect: { type: ['object', 'null'] },
            from: stringSchema,
        }, ['type', 'action', 'ids']),
        parse(v: Record<string, unknown>): EditCommand {
            const action = text(v.action);
            if (!['folder', 'rename', 'move', 'delete', 'tags', 'placement'].includes(action))
                throw new RangeError('Invalid material action');
            exact(v, [
                'type',
                'action',
                'ids',
                ...(action === 'folder' || action === 'rename' ? ['name'] : []),
                ...(action === 'folder' || action === 'move' ? ['parentId'] : []),
                ...(action === 'tags' ? ['tags'] : []),
                ...(action === 'placement' ? ['rect', 'from'] : []),
            ]);
            if (!Array.isArray(v.ids) ||
                v.ids.length < 1 ||
                v.ids.length > 1024 ||
                new Set(v.ids).size !== v.ids.length)
                throw new RangeError('Give 1..1024 distinct ids');
            const ids = v.ids.map(text);
            if ((action === 'folder' || action === 'rename') && ids.length !== 1)
                throw new RangeError('Expected one id');
            const result = { type: 'material.edit', action, ids } as Extract<EditCommand, {
                type: 'material.edit';
            }>;
            if (action === 'tags') {
                if (!Array.isArray(v.tags) || v.tags.length > 32)
                    throw new RangeError('Give at most 32 tags');
                result.tags = [
                    ...new Set(v.tags.map((t) => text(t).normalize('NFKC').trim().toLowerCase())),
                ];
            }
            if (action === 'placement') {
                if (ids.length !== 1 || Object.hasOwn(v, 'rect') === Object.hasOwn(v, 'from'))
                    throw new RangeError('Give one id and either rect (or null) or from');
                if (Object.hasOwn(v, 'rect'))
                    result.rect = structuredClone(v.rect) as typeof result.rect;
                else
                    result.from = text(v.from);
            }
            if (action === 'folder' || action === 'rename') {
                const name = text(v.name).trim();
                if (!name ||
                    name.length > 128 ||
                    [...name].some((c) => c.charCodeAt(0) < 32 || (c.charCodeAt(0) >= 127 && c.charCodeAt(0) <= 159)) ||
                    /[/\\]/.test(name) ||
                    name === '.' ||
                    name === '..')
                    throw new RangeError('Invalid material name');
                result.name = name;
            }
            if (action === 'folder' || action === 'move')
                result.parentId = v.parentId === null ? null : text(v.parentId);
            if (action === 'folder' && !/^[A-Za-z0-9_.:-]{1,64}$/.test(ids[0]!))
                throw new RangeError('Invalid folder id');
            return result;
        },
        apply(document: import('../../../model/src/document').EditorDocument, command: EditCommand) {
            if (command.type !== 'material.edit')
                throw new RangeError('Invalid material command');
            const library = structuredClone(document.materialLibrary ?? { folders: [], items: [] });
            const all = [...library.folders, ...library.items];
            if (command.action === 'folder' || command.action === 'move') {
                if (command.parentId !== null && !library.folders.some((f) => f.id === command.parentId))
                    throw new RangeError('Material folder not found');
            }
            if (command.action === 'folder') {
                if (all.some((e) => e.id === command.ids[0]!))
                    throw new RangeError('Id already exists');
                library.folders.push({
                    id: command.ids[0]!,
                    name: command.name!,
                    parentId: command.parentId!,
                });
            }
            else {
                for (const id of command.ids)
                    if (!all.some((e) => e.id === id))
                        throw new RangeError('Material not found');
                if (command.action === 'tags' || command.action === 'placement') {
                    for (const id of command.ids) {
                        const item = library.items.find((i) => i.id === id);
                        if (command.action === 'tags') {
                            all.find((entry) => entry.id === id)!.tags = command.tags!;
                            continue;
                        }
                        if (!item)
                            throw new RangeError('Material item not found');
                        {
                            const source = command.from === undefined
                                ? undefined
                                : library.items.find((i) => i.id === command.from);
                            if (command.from !== undefined && !source?.placement)
                                throw new RangeError('Source has no placement');
                            item.placement = structuredClone(source ? source.placement : command.rect);
                        }
                    }
                }
                if (command.action === 'rename')
                    all.find((e) => e.id === command.ids[0]!)!.name = command.name!;
                if (command.action === 'move') {
                    for (const id of command.ids) {
                        const folder = library.folders.find((f) => f.id === id);
                        if (folder) {
                            if (command.parentId !== null &&
                                materialAncestry(library, command.parentId!).some((f) => f.id === id))
                                throw new RangeError('Folder cycle');
                            folder.parentId = command.parentId!;
                        }
                        else
                            library.items.find((e) => e.id === id)!.folderId = command.parentId!;
                    }
                }
                if (command.action === 'delete') {
                    const removed = new Set(command.ids);
                    for (const f of library.folders)
                        if (materialAncestry(library, f.id).some((a) => removed.has(a.id)))
                            removed.add(f.id);
                    library.items = library.items.filter((i) => !removed.has(i.id) && (i.folderId === null || !removed.has(i.folderId)));
                    library.folders = library.folders.filter((f) => !removed.has(f.id));
                }
            }
            for (const item of library.items) {
                const extension = item.path.match(/\.[^./]+$/)?.[0] ?? '';
                item.path = [
                    ...materialAncestry(library, item.folderId)
                        .reverse()
                        .map((f) => f.name),
                    item.name + extension,
                ].join('/');
            }
            const next = { ...document, materialLibrary: library };
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'material.import',
        schema: schema({
            type: { const: 'material.import' },
            paths: { type: 'array', maxItems: 4096, items: stringSchema },
            parentId: { type: ['string', 'null'] },
        }, ['type', 'paths']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'paths', 'parentId']);
            if (!Array.isArray(v.paths) ||
                v.paths.length > 4096 ||
                v.paths.some((p) => typeof p !== 'string' || p.length > 1024))
                throw new RangeError('Invalid material paths');
            return {
                type: 'material.import',
                paths: [...v.paths] as string[],
                ...(Object.hasOwn(v, 'parentId') && {
                    parentId: v.parentId === null ? null : text(v.parentId),
                }),
            };
        },
        apply(document: import('../../../model/src/document').EditorDocument, command: EditCommand) {
            if (command.type !== 'material.import')
                throw new RangeError('Invalid material command');
            const library = structuredClone(document.materialLibrary ?? { folders: [], items: [] });
            const destination = command.parentId ?? null;
            const prefix = materialAncestry(library, destination)
                .reverse()
                .map((folder) => `${folder.name}/`)
                .join('');
            const entries = readMaterialFiles(command.paths.map((path) => {
                const file = new File([], path.split('/').at(-1)!);
                Object.defineProperty(file, 'webkitRelativePath', { value: path });
                return file;
            }));
            let sequence = 0;
            const ids = new Set([...library.folders, ...library.items, ...(document.textures ?? [])].map((e) => e.id));
            const nextId = () => {
                let id: string;
                do {
                    id = `material-${++sequence}`;
                } while (ids.has(id));
                ids.add(id);
                return id;
            };
            for (const entry of entries) {
                let parentId = destination;
                for (const name of entry.folder) {
                    let folder = library.folders.find((f) => f.parentId === parentId && f.name === name);
                    if (!folder) {
                        folder = { id: nextId(), name, parentId };
                        library.folders.push(folder);
                    }
                    parentId = folder.id;
                }
                library.items.push({
                    id: nextId(),
                    name: entry.name,
                    folderId: parentId,
                    path: prefix + entry.file.webkitRelativePath,
                });
            }
            const result = { ...document, materialLibrary: library };
            validateDocument(result);
            return result;
        },
    },
];
