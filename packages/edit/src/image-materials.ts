import type { EditorDocument } from '../../model/src/document';
import type { MaterialLibrary } from '../../model/src/material-library';
export function imageMaterials(doc: EditorDocument): MaterialLibrary {
    const library = doc.materialLibrary ?? { folders: [], items: [] };
    const items = [...library.items], ids = new Set(items.map((i) => i.id)), paths = new Set(items.map((i) => i.path));
    for (const { id } of doc.textures ?? []) {
        if (ids.has(id))
            continue;
        const base = id
            .replace(/\.(?:png|jpe?g|bmp|webp)$/i, '')
            .replace(/[\\/:]/g, '_')
            .replace(/^\.+$/, '') || 'Image';
        let name = base;
        for (let i = 2; paths.has(name + '.png'); i++)
            name = base + '-' + i;
        const path = name + '.png';
        paths.add(path);
        items.push({ id, name, path, folderId: null });
    }
    return { folders: library.folders, items };
}
