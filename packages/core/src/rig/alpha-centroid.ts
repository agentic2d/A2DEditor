import type { TextureAsset } from '../../../model/src/document';
export function alphaCentroid(texture: TextureAsset | undefined, bounds: readonly [
    number,
    number,
    number,
    number
], threshold = 8): [
    number,
    number
] {
    if (!texture)
        throw new RangeError('Iris centroid requires source raster texture');
    if (bounds[2] - bounds[0] !== texture.width || bounds[3] - bounds[1] !== texture.height)
        throw new RangeError('Iris centroid requires unscaled source raster');
    let count = 0, sumX = 0, sumY = 0;
    for (let y = 0; y < texture.height; y++) {
        for (let x = 0; x < texture.width; x++) {
            if (texture.rgba[(y * texture.width + x) * 4 + 3]! < threshold)
                continue;
            count++;
            sumX += x;
            sumY += y;
        }
    }
    const f = Math.fround;
    return count
        ? [f(bounds[0] + f(f(sumX) / count)), f(bounds[1] + f(f(sumY) / count))]
        : [f(f(bounds[0] + bounds[2]) / 2), f(f(bounds[1] + bounds[3]) / 2)];
}
