export const materialExtensions = [
    'png',
    'bmp',
    'tif',
    'tiff',
    'webp',
    'jpg',
    'jpeg',
    'psd',
    'svg',
] as const;
export const materialFileExtensions = [...materialExtensions, 'json', 'zip'] as const;
export const materialFileAccept = materialFileExtensions
    .map((extension) => `.${extension}`)
    .join(',');
export function classifyMaterialPath(path: string, scanned = false): string | null {
    const parts = path.split('/');
    if (!path ||
        path.length > 1024 ||
        path.includes('\\') ||
        Array.from(path).some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 || char === ':') ||
        parts.some((part) => !part || part === '.' || part === '..'))
        throw new Error('Material paths must be safe relative paths');
    if (scanned && parts.some((part) => part.startsWith('.')))
        return null;
    const extension = parts.at(-1)!.split('.').slice(1).at(-1)?.toLowerCase();
    const allowed: readonly string[] = scanned ? materialExtensions : materialFileExtensions;
    return extension && allowed.includes(extension) ? extension : null;
}
export interface MaterialFileEntry {
    file: File;
    name: string;
    folder: string[];
    extension: string;
}
export function readMaterialFiles(files: readonly File[]): MaterialFileEntry[] {
    if (files.length < 1 || files.length > 4096)
        throw new Error('Give 1..4096 files');
    let bytes = 0;
    const paths = new Set<string>();
    const entries: MaterialFileEntry[] = [];
    for (const file of files) {
        bytes += file.size;
        if (bytes > 256 * 1024 * 1024)
            throw new Error('An import reads at most 256 MiB');
        const path = file.webkitRelativePath || file.name;
        const extension = classifyMaterialPath(path, !!file.webkitRelativePath);
        if (!extension)
            continue;
        if (paths.has(path))
            throw new Error('Duplicate material path');
        paths.add(path);
        const parts = path.split('/');
        const basename = parts.pop()!;
        entries.push({
            file,
            name: basename.slice(0, basename.lastIndexOf('.')),
            folder: parts,
            extension,
        });
    }
    const order = new Intl.Collator('en', { numeric: true, sensitivity: 'variant' });
    return entries.sort((a, b) => {
        const left = [...a.folder, a.file.name];
        const right = [...b.folder, b.file.name];
        for (let i = 0; i < Math.min(left.length, right.length); i++) {
            const comparison = order.compare(left[i]!, right[i]!);
            if (comparison)
                return comparison;
        }
        return left.length - right.length;
    });
}
