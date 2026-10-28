import type { EditorDocument } from './document';
export interface ViewRaster {
    id: string;
    textureId: string;
    rect: {
        left: number;
        top: number;
        width: number;
        height: number;
    };
    flipX?: boolean;
    flipY?: boolean;
    pins?: Record<string, number>[];
    rotation: number;
    opacity: number;
}
export interface ViewAssets {
    references: readonly ViewRaster[];
    materials: readonly ViewRaster[];
}
export function validateViewAssets(doc: EditorDocument): void {
    const assets = doc.viewAssets;
    if (!assets)
        return;
    if (Object.keys(assets).sort().join() !== 'materials,references')
        throw new RangeError('Invalid view assets');
    for (const list of [assets.references, assets.materials]) {
        if (!Array.isArray(list) || list.length > 256)
            throw new RangeError('View asset budget');
        const ids = new Set<string>();
        for (const a of list) {
            if (Object.keys(a).some((k) => !['id', 'opacity', 'rect', 'rotation', 'textureId', 'flipX', 'flipY', 'pins'].includes(k)) ||
                (a.flipX !== undefined && typeof a.flipX !== 'boolean') ||
                (a.flipY !== undefined && typeof a.flipY !== 'boolean') ||
                (a.pins !== undefined &&
                    (!Array.isArray(a.pins) ||
                        a.pins.length > 256 ||
                        a.pins.some((p: Record<string, number>) => !p ||
                            typeof p !== 'object' ||
                            !Object.keys(p).length ||
                            Object.entries(p).some(([id, v]) => !doc.parameters.some((q) => q.id === id && v >= q.min && v <= q.max) ||
                                !Number.isFinite(v))))) ||
                !a.id?.trim() ||
                ids.has(a.id) ||
                !doc.textures?.some((t) => t.id === a.textureId) ||
                !Number.isFinite(a.rotation) ||
                !Number.isFinite(a.opacity) ||
                a.opacity < 0 ||
                a.opacity > 1 ||
                !a.rect ||
                Object.keys(a.rect).sort().join() !== 'height,left,top,width' ||
                !Object.values(a.rect).every(Number.isFinite) ||
                a.rect.width <= 0 ||
                a.rect.height <= 0)
                throw new RangeError('Invalid view raster');
            ids.add(a.id);
        }
    }
}
