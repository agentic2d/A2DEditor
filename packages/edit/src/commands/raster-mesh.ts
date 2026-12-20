import { adaptiveMeshOracle } from '../../../../packages/mesh-runtime/generated/index.js';
import type { EditorDocument, EditableMesh } from '../../../model/src/document';
import type { SourceLayer } from '../../../model/src/authoring';
export function rasterMesh(d: EditorDocument, layer: SourceLayer, { spacing = 12, edgeMode = 0, id = `mesh:${layer.id}` } = {}): EditableMesh {
    if (!Number.isInteger(spacing) || spacing < 4 || spacing > 64)
        throw new RangeError('Automatic mesh spacing must be an integer from 4 to 64');
    if (edgeMode !== 0 && edgeMode !== 1 && edgeMode !== 2)
        throw new RangeError('Invalid automatic mesh edge mode');
    if (layer.kind !== 'raster' || !layer.textureId)
        throw new RangeError(`Automatic mesh requires raster texture: ${layer.id}`);
    const t = d.textures?.find((t) => t.id === layer.textureId);
    if (!t)
        throw new RangeError(`Missing raster texture: ${layer.id}`);
    const [left, top, right, bottom] = layer.bounds;
    if (right - left !== t.width || bottom - top !== t.height)
        throw new RangeError(`Automatic mesh requires unscaled raster bounds: ${layer.id}`);
    if (t.width * t.height > 1048576)
        throw new RangeError('Automatic mesh pixel budget');
    if (!t.rgba.some((value, i) => i % 4 === 3 && value > 0))
        throw new RangeError(`Empty raster silhouette: ${layer.id}`);
    const result = JSON.parse(adaptiveMeshOracle(t.width, t.height, Int32Array.from(t.rgba), spacing, edgeMode, 0)) as {
        positions: number[];
        indices: number[];
    };
    const vertices = result.positions.map((v, i) => v + (i % 2 === 0 ? left : top));
    const uvs = result.positions.map((v, i) => v / (i % 2 === 0 ? t.width : t.height));
    const indices = result.indices;
    if (vertices.length > 131072)
        throw new RangeError('Automatic mesh vertex budget');
    if (indices.length > 196608)
        throw new RangeError('Automatic mesh triangle budget');
    if (!indices.length)
        throw new RangeError(`Empty raster silhouette: ${layer.id}`);
    if (d.meshes.some((m) => m.id === id))
        throw new RangeError(`Generated mesh ID collision: ${id}`);
    return {
        id,
        parentId: null,
        textureId: t.id,
        uvs: new Float32Array(uvs),
        grid: { axes: [], cellCount: 1 },
        forms: [new Float32Array(vertices)],
        indices: new Uint16Array(indices),
    };
}
