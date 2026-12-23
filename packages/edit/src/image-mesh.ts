import { documentCascadeRig } from '../../eval/src/document-cascade';
import { worldToLocalLinearized } from '../../eval/src/linearized-mapping';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
import { meshAppearance } from '../../model/src/appearance';
import type { SourceLayer } from '../../model/src/authoring';
import { validateDocument, type EditorDocument, type TextureAsset } from '../../model/src/document';
import { reservedSkeletonIds } from '../../model/src/skeleton';
export function objectIds(doc: EditorDocument) {
    const ids = reservedSkeletonIds(doc);
    const a = doc.authoring;
    for (const nodes of [
        a?.parts,
        a?.warps,
        a?.nativeCascade?.deformers,
        a?.chains,
        a?.poses,
        doc.rigPhysics?.groups,
    ])
        for (const node of nodes ?? [])
            ids.add(node.id);
    return ids;
}
export function availableId(ids: ReadonlySet<string>, base: string) {
    let id = base;
    for (let i = 2; ids.has(id); i++)
        id = base + '-' + i;
    return id;
}
export type Crop = {
    x: number;
    y: number;
    width: number;
    height: number;
};
export type Outline = {
    uvs: Float32Array;
    indices: Uint16Array;
};
export const rectangle: Outline = {
    uvs: Float32Array.of(0, 1, 1, 1, 1, 0, 0, 0),
    indices: Uint16Array.of(0, 1, 2, 0, 2, 3),
};
export function validCrop(t: TextureAsset, c: Crop) {
    return (Object.values(c).every(Number.isInteger) &&
        c.x >= 0 &&
        c.y >= 0 &&
        c.width > 0 &&
        c.height > 0 &&
        c.x + c.width <= t.width &&
        c.y + c.height <= t.height);
}
export function polygon(points: readonly number[]): Outline | null {
    const count = points.length / 2;
    if (!Number.isInteger(count) ||
        count < 3 ||
        count > 256 ||
        points.some((v) => !Number.isFinite(v) || v < 0 || v > 1))
        return null;
    const uvs = Float32Array.from(points);
    const x = (i: number) => uvs[i * 2]!, y = (i: number) => uvs[i * 2 + 1]!;
    const cross = (a: number, b: number, c: number) => (x(b) - x(a)) * (y(c) - y(a)) - (y(b) - y(a)) * (x(c) - x(a));
    const vertices = Array.from({ length: count }, (_, i) => i);
    let area = 0;
    for (const i of vertices) {
        const j = (i + 1) % count;
        area += x(i) * y(j) - x(j) * y(i);
        if (Math.abs(cross(i, j, (j + 1) % count)) < 1e-9)
            return null;
        for (let k = j + 1; k < count; k++) {
            const l = (k + 1) % count;
            if (l === i || j === 0)
                continue;
            if (cross(i, j, k) * cross(i, j, l) <= 0 &&
                cross(k, l, i) * cross(k, l, j) <= 0 &&
                Math.max(Math.min(x(i), x(j)), Math.min(x(k), x(l))) <=
                    Math.min(Math.max(x(i), x(j)), Math.max(x(k), x(l))) &&
                Math.max(Math.min(y(i), y(j)), Math.min(y(k), y(l))) <=
                    Math.min(Math.max(y(i), y(j)), Math.max(y(k), y(l))))
                return null;
        }
    }
    if (area > 0)
        vertices.reverse();
    const indices: number[] = [];
    while (vertices.length > 2) {
        const ear = vertices.findIndex((b, i) => {
            const a = vertices.at(i - 1)!, c = vertices[(i + 1) % vertices.length]!;
            if (cross(a, b, c) >= -1e-9 ||
                vertices.some((p) => p !== a &&
                    p !== b &&
                    p !== c &&
                    cross(a, b, p) <= 0 &&
                    cross(b, c, p) <= 0 &&
                    cross(c, a, p) <= 0))
                return false;
            indices.push(a, b, c);
            return true;
        });
        if (ear < 0)
            return null;
        vertices.splice(ear, 1);
    }
    return { uvs, indices: Uint16Array.from(indices) };
}
export type ImageSource = {
    texture: TextureAsset;
    layer?: SourceLayer;
    imported?: boolean;
};
export function prepareImageMesh(doc: EditorDocument, source: ImageSource, crop: Crop, outline: Outline, id: string, partId: string | null, parentId: string | null, pose: Readonly<Record<string, number>>) {
    const { texture: t, layer } = source;
    if (!validCrop(t, crop) || !id.trim() || objectIds(doc).has(id) || t.id === id)
        throw new RangeError('Invalid image mesh');
    const a = doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
    if (layer && (layer.meshId || layer.textureId !== t.id || !a.layers.includes(layer)))
        throw new RangeError('Invalid source layer');
    const { width, height } = a.canvas;
    const [left, top, right, bottom] = layer?.bounds ?? [
        (width - crop.width) / 2,
        (height - crop.height) / 2,
        (width + crop.width) / 2,
        (height + crop.height) / 2,
    ];
    const uvs = outline.uvs.map((v, i) => i % 2 ? (crop.y + v * crop.height) / t.height : (crop.x + v * crop.width) / t.width);
    const world = outline.uvs.map((v, i) => i % 2
        ? 1 - (2 * (top + v * (bottom - top))) / height
        : (2 * (left + v * (right - left))) / width - 1);
    const indices = outline.indices.slice();
    for (let i = 0; i < indices.length; i += 3) {
        const p = indices[i]! * 2, q = indices[i + 1]! * 2, r = indices[i + 2]! * 2;
        if ((world[q]! - world[p]!) * (world[r + 1]! - world[p + 1]!) <
            (world[q + 1]! - world[p + 1]!) * (world[r]! - world[p]!))
            [indices[i + 1], indices[i + 2]] = [indices[i + 2]!, indices[i + 1]!];
    }
    let positions: Float32Array = world;
    let nativeCascade = a.nativeCascade;
    if (parentId !== null) {
        const rig = documentCascadeRig(doc, pose);
        const parent = rig && evaluateNativeRigWorlds(rig, pose).worlds.get(parentId);
        if (!nativeCascade || !parent)
            throw new RangeError('Missing parent deformer');
        positions = worldToLocalLinearized(parent, world, outline.uvs, world, new Set(Array.from({ length: world.length / 2 }, (_, i) => i)));
        for (let i = 0; i < positions.length; i += 2) {
            const p = parent.apply(positions[i]!, positions[i + 1]!);
            if (Math.hypot(p[0] - world[i]!, p[1] + world[i + 1]!) > 0.001)
                throw new RangeError('Parent mapping is not invertible');
        }
        nativeCascade = {
            ...nativeCascade,
            bindings: [...nativeCascade.bindings, { meshId: id, parentId }],
        };
    }
    const appearance = {
        ...meshAppearance(doc, id),
        partId,
        drawOrder: Math.min(1e6, 1 + Math.max(0, ...(a.appearances ?? []).map((m) => m.drawOrder))),
    };
    const next: EditorDocument = {
        ...doc,
        ...(source.imported ? { textures: [...(doc.textures ?? []), t] } : {}),
        meshes: [
            ...doc.meshes,
            {
                id,
                parentId: null,
                textureId: t.id,
                uvs,
                indices,
                grid: { axes: [], cellCount: 1 },
                forms: [positions],
            },
        ],
        authoring: {
            ...a,
            ...(nativeCascade ? { nativeCascade } : {}),
            appearances: [...(a.appearances ?? []), appearance],
            layers: a.layers.map((l) => (l === layer ? { ...l, meshId: id } : l)),
        },
    };
    validateDocument(next);
    return next;
}
