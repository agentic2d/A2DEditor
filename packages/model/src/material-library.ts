export interface MaterialLibrary {
    folders: {
        id: string;
        name: string;
        parentId: string | null;
        tags?: string[];
    }[];
    items: {
        id: string;
        name: string;
        folderId: string | null;
        path: string;
        tags?: string[];
        placement?: {
            left: number;
            top: number;
            width: number;
            height: number;
        } | null;
    }[];
}
export function materialAncestry(library: MaterialLibrary, id: string | null) {
    const result: MaterialLibrary['folders'] = [];
    const seen = new Set<string>();
    while (id !== null) {
        if (seen.has(id))
            throw new RangeError('Material folder cycle');
        seen.add(id);
        const folder = library.folders.find((f) => f.id === id);
        if (!folder)
            throw new RangeError('Missing material folder');
        result.push(folder);
        id = folder.parentId;
    }
    return result;
}
export function validateMaterialLibrary(library: MaterialLibrary): void {
    if (!library ||
        typeof library !== 'object' ||
        Object.keys(library).some((key) => !['folders', 'items'].includes(key)) ||
        !Array.isArray(library.folders) ||
        !Array.isArray(library.items) ||
        library.folders.length > 4096 ||
        library.items.length > 4096)
        throw new RangeError('Material library budget');
    if (new TextEncoder().encode(JSON.stringify(library)).byteLength > 4 * 1024 * 1024)
        throw new RangeError('Material metadata byte budget');
    for (const item of [...library.folders, ...library.items]) {
        if (item.tags !== undefined &&
            (!Array.isArray(item.tags) ||
                item.tags.length > 32 ||
                new Set(item.tags).size !== item.tags.length ||
                item.tags.some((t) => typeof t !== 'string' ||
                    !t ||
                    t.length > 64 ||
                    /[\s,;#]/u.test(t) ||
                    [...t].some((c) => c.charCodeAt(0) < 32))))
            throw new RangeError('Invalid material tags');
    }
    const ids = new Set<string>();
    const safe = (s: string) => typeof s === 'string' &&
        s.length > 0 &&
        s.length <= 1024 &&
        ![...s].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
    for (const entry of [...library.folders, ...library.items]) {
        if (!entry ||
            typeof entry !== 'object' ||
            !safe(entry.id) ||
            !safe(entry.name) ||
            ids.has(entry.id))
            throw new RangeError('Invalid material metadata');
        ids.add(entry.id);
    }
    const segment = (value: string) => safe(value) && !['.', '..'].includes(value) && !/[\\/:]/.test(value);
    const siblings = new Set<string>();
    for (const folder of library.folders) {
        if (Object.keys(folder).some((key) => !['id', 'name', 'parentId', 'tags'].includes(key)) ||
            !segment(folder.name) ||
            (folder.parentId !== null && !safe(folder.parentId)))
            throw new RangeError('Invalid material folder');
        const key = JSON.stringify([folder.parentId, folder.name]);
        if (siblings.has(key))
            throw new RangeError('Duplicate material folder');
        siblings.add(key);
        materialAncestry(library, folder.id);
    }
    const paths = new Set<string>();
    for (const item of library.items) {
        if (Object.keys(item).some((key) => !['id', 'name', 'folderId', 'path', 'tags', 'placement'].includes(key)) ||
            !segment(item.name) ||
            (item.folderId !== null && !safe(item.folderId)) ||
            !safe(item.path) ||
            item.path.includes('\\') ||
            item.path.includes(':') ||
            item.path.split('/').some((p) => !p || p === '.' || p === '..'))
            throw new RangeError('Invalid material path');
        const parts = item.path.split('/');
        const filename = parts.pop()!;
        const expectedFolder = materialAncestry(library, item.folderId)
            .reverse()
            .map((f) => f.name)
            .join('/');
        if (parts.join('/') !== expectedFolder ||
            filename.replace(/\.[^.]+$/, '') !== item.name ||
            paths.has(item.path))
            throw new RangeError('Inconsistent or duplicate material path');
        if (item.placement != null) {
            const r = item.placement;
            if (Object.keys(r).sort().join(',') !== 'height,left,top,width' ||
                !Object.values(r).every(Number.isFinite) ||
                r.width <= 0 ||
                r.height <= 0)
                throw new RangeError('Invalid material placement');
        }
        paths.add(item.path);
    }
}
