import { rasterMesh } from '../../../../packages/edit/src/commands/raster-mesh';
import type { Crop } from '../../../../packages/edit/src/image-mesh';
import type { TextureAsset } from '../../../../packages/model/src/document';
self.onmessage = ({ data, }: MessageEvent<{
    texture: TextureAsset;
    crop: Crop;
    spacing: number;
}>) => {
    try {
        const { texture, crop, spacing } = data;
        const { width, height, x, y } = crop;
        if (width * height > 1048576)
            throw new RangeError('Automatic mesh pixel budget');
        const rgba = new Uint8Array(width * height * 4);
        for (let i = 0; i < height; i++) {
            const start = ((y + i) * texture.width + x) * 4;
            rgba.set(texture.rgba.subarray(start, start + width * 4), i * width * 4);
        }
        const { uvs, indices } = rasterMesh({
            schemaVersion: 1,
            parameters: [],
            rotations: [],
            meshes: [],
            textures: [{ id: texture.id, width, height, rgba }],
        }, {
            id: 'preview',
            name: 'preview',
            parentId: null,
            visible: true,
            opacity: 1,
            kind: 'raster',
            bounds: [0, 0, width, height],
            textureId: texture.id,
        }, { spacing });
        self.postMessage({ uvs, indices });
    }
    catch {
        self.postMessage(null);
    }
};
