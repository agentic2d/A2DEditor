import { type EditorDocument, type TextureAsset, validateDocument } from '../../model/src/document';
import { pack } from './rect-pack';
import { objectIds } from './image-mesh';
type Tile = {
    image: TextureAsset;
    x: number;
    y: number;
};
export function layoutAtlas(images: readonly TextureAsset[], side: number, padding: number) {
    if (!images.length ||
        images.length > 64 ||
        !Number.isInteger(side) ||
        side < 1 ||
        side > 2048 ||
        !Number.isInteger(padding) ||
        padding < 0 ||
        padding > 32)
        return null;
    const orders: ((t: TextureAsset) => [
        number,
        number
    ])[] = [
        (t) => [t.width * t.height, t.height],
        (t) => [Math.max(t.width, t.height), Math.min(t.width, t.height)],
        (t) => [t.height, t.width],
    ];
    let best: Tile[] | null = null, bottom = Infinity;
    for (const score of orders) {
        const sorted = [...images].sort((a, b) => score(b)[0] - score(a)[0] || score(b)[1] - score(a)[1]);
        const sizes = sorted.map<[
            number,
            number
        ]>((t) => [
            t.width + 2 * padding,
            t.height + 2 * padding,
        ]);
        for (const heuristic of ['SHORT_SIDE', 'BOTTOM_LEFT'] as const) {
            const result = pack(sizes, side, 1, new Map(), heuristic);
            if (!result || result.lastBottom >= bottom)
                continue;
            bottom = result.lastBottom;
            best = result.spots.map(([, x, y], i) => ({
                image: sorted[i]!,
                x: x + padding,
                y: y + padding,
            }));
        }
    }
    return best;
}
export function composeAtlas(tiles: Tile[], side: number, padding: number, id: string): TextureAsset {
    const rgba = new Uint8Array(side * side * 4);
    for (const { image, x, y } of tiles) {
        for (let j = -padding; j < image.height + padding; j++) {
            const start = Math.max(0, Math.min(image.height - 1, j)) * image.width * 4;
            const offset = ((j + y) * side + x) * 4;
            rgba.set(image.rgba.subarray(start, start + image.width * 4), offset);
            for (let k = 1; k <= padding; k++) {
                rgba.set(image.rgba.subarray(start, start + 4), offset - 4 * k);
                const end = start + image.width * 4;
                rgba.set(image.rgba.subarray(end - 4, end), offset + (image.width + k - 1) * 4);
            }
        }
    }
    return { id, width: side, height: side, rgba };
}
export function addAtlas(doc: EditorDocument, atlas: TextureAsset, tiles: Tile[], remap: boolean) {
    if (objectIds(doc).has(atlas.id) || !atlas.id.trim())
        throw new RangeError('Duplicate texture ID');
    const byId = new Map(tiles.map((t) => [t.image.id, t]));
    const meshes = doc.meshes.map((m) => {
        const tile = remap && m.textureId ? byId.get(m.textureId) : undefined;
        if (!tile || !m.uvs)
            return m;
        if (m.uvs.some((v) => v < 0 || v > 1))
            throw new RangeError('UV outside texture: ' + m.id);
        const uvs = m.uvs.map((v, i) => i % 2
            ? (tile.y + v * tile.image.height) / atlas.height
            : (tile.x + v * tile.image.width) / atlas.width);
        return { ...m, textureId: atlas.id, uvs };
    });
    const next = { ...doc, textures: [...(doc.textures ?? []), atlas], meshes };
    validateDocument(next);
    return next;
}
