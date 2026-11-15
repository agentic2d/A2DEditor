import type { EditorDocument } from '../../model/src/document';
import type { CalibrationPart } from './skeleton-calibration';
export function skeletonLayerStatistics(doc: EditorDocument): CalibrationPart[] {
    const canvas = doc.authoring?.canvas ?? { width: 512, height: 512 }, scale = Math.max(canvas.width, canvas.height) / 2;
    return (doc.authoring?.layers ?? []).flatMap((layer) => {
        const c = layer.classificationOverride, m = doc.meshes.find((m) => m.id === layer.meshId);
        if (!c || !m)
            return [];
        const texture = doc.textures?.find((t) => t.id === (layer.textureId ?? m.textureId));
        let opaquePixels = 0, xsum = 0, ysum = 0, left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
        if (texture) {
            const [x0, y0, x1, y1] = layer.bounds;
            const sample = (x: number, y: number) => {
                if (x < 0 || y < 0 || x >= texture.width || y >= texture.height)
                    return 0;
                return texture.rgba[(Math.floor(y) * texture.width + Math.floor(x)) * 4 + 3]!;
            };
            const width = Math.max(1, layer.textureId || !m.uvs ? texture.width : Math.ceil(x1 - x0)), height = Math.max(1, layer.textureId || !m.uvs ? texture.height : Math.ceil(y1 - y0));
            if (width * height > 16777216)
                throw new RangeError('Source reconstruction pixel budget exceeded');
            for (let y = 0; y < height; y++)
                for (let x = 0; x < width; x++) {
                    const px = x0 + ((x + 0.5) / width) * (x1 - x0), py = y0 + ((y + 0.5) / height) * (y1 - y0);
                    let alpha = 0;
                    if (layer.textureId || !m.uvs)
                        alpha = sample(((x + 0.5) / width) * texture.width, ((y + 0.5) / height) * texture.height);
                    else {
                        const mx = (px - canvas.width / 2) / scale, my = (canvas.height / 2 - py) / scale, f = m.forms[0]!;
                        for (let i = 0; i < m.indices.length; i += 3) {
                            const a = m.indices[i]!, b = m.indices[i + 1]!, c = m.indices[i + 2]!, ax = f[a * 2]!, ay = f[a * 2 + 1]!, bx = f[b * 2]!, by = f[b * 2 + 1]!, cx = f[c * 2]!, cy = f[c * 2 + 1]!, den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
                            if (Math.abs(den) < 1e-12)
                                continue;
                            const wa = ((by - cy) * (mx - cx) + (cx - bx) * (my - cy)) / den, wb = ((cy - ay) * (mx - cx) + (ax - cx) * (my - cy)) / den, wc = 1 - wa - wb;
                            if (Math.min(wa, wb, wc) < -1e-6)
                                continue;
                            const u = wa * m.uvs[a * 2]! + wb * m.uvs[b * 2]! + wc * m.uvs[c * 2]!, v = wa * m.uvs[a * 2 + 1]! + wb * m.uvs[b * 2 + 1]! + wc * m.uvs[c * 2 + 1]!;
                            alpha = Math.max(alpha, sample(u * texture.width, v * texture.height));
                        }
                    }
                    if (alpha <= 0)
                        continue;
                    opaquePixels++;
                    xsum += px;
                    ysum += py;
                    left = Math.min(left, x0 + (x / width) * (x1 - x0));
                    right = Math.max(right, x0 + ((x + 1) / width) * (x1 - x0));
                    top = Math.min(top, y0 + (y / height) * (y1 - y0));
                    bottom = Math.max(bottom, y0 + ((y + 1) / height) * (y1 - y0));
                }
        }
        const positions = Array.from(m.forms[0]!, (v, i) => i % 2 === 0 ? canvas.width / 2 + v * scale : canvas.height / 2 - v * scale);
        return [
            {
                role: c.role,
                type: c.type,
                side: c.side,
                positions,
                indices: Array.from(m.indices),
                id: m.id,
                ...(texture
                    ? {
                        opaquePixels,
                        bounds: opaquePixels ? [left, top, right, bottom] : [0, 0, 0, 0],
                        centroid: opaquePixels ? [xsum / opaquePixels, ysum / opaquePixels] : [0, 0],
                    }
                    : {}),
            },
        ];
    });
}
