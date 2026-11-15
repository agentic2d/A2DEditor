import { migrateObjectDependencies, type MeshPiece } from './mesh-object-dependencies';
import type { EditorDocument, EditableMesh } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
export type MeshObjectCommand = {
    type: 'mesh.object.split';
    meshId: string;
    newMeshId: string;
    triangles: number[];
} | {
    type: 'mesh.object.merge';
    meshIds: string[];
    newMeshId: string;
};
export function editMeshObjects(doc: EditorDocument, c: MeshObjectCommand): EditorDocument {
    const ids = c.type === 'mesh.object.split' ? [c.meshId] : c.meshIds;
    if (!ids.length ||
        new Set(ids).size !== ids.length ||
        !c.newMeshId.trim() ||
        [
            ...doc.meshes,
            ...doc.rotations,
            ...(doc.authoring?.parts ?? []),
            ...(doc.authoring?.layers ?? []),
            ...(doc.authoring?.nativeCascade?.deformers ?? []),
        ].some((n) => n.id === c.newMeshId))
        throw new RangeError('Invalid or duplicate mesh identity');
    const selected = ids.map((id) => {
        const m = doc.meshes.find((m) => m.id === id);
        if (!m)
            throw new RangeError('Missing mesh');
        return m;
    });
    const first = selected[0]!;
    const provenance = new Map<string, MeshPiece['sources']>();
    function subset(mesh: EditableMesh, triangles: number[], id: string): EditableMesh {
        const used = [
            ...new Set(triangles.flatMap((i) => Array.from(mesh.indices.slice(i * 3, i * 3 + 3)))),
        ].sort((a, b) => a - b);
        provenance.set(id, used.map((index) => ({ meshId: mesh.id, index })));
        const map = new Map(used.map((v, i) => [v, i]));
        return {
            ...mesh,
            id,
            forms: mesh.forms.map((f) => Float32Array.from(used.flatMap((v) => [f[v * 2]!, f[v * 2 + 1]!]))),
            indices: Uint16Array.from(triangles.flatMap((i) => Array.from(mesh.indices.slice(i * 3, i * 3 + 3), (v) => map.get(v)!))),
            ...(mesh.uvs
                ? {
                    uvs: Float32Array.from(used.flatMap((v) => [mesh.uvs![v * 2]!, mesh.uvs![v * 2 + 1]!])),
                }
                : {}),
        };
    }
    let replacement: EditableMesh[];
    if (c.type === 'mesh.object.split') {
        const count = first.indices.length / 3;
        if (!c.triangles.length ||
            c.triangles.length >= count ||
            new Set(c.triangles).size !== c.triangles.length ||
            c.triangles.some((v) => !Number.isInteger(v) || v < 0 || v >= count))
            throw new RangeError('Select a proper nonempty face subset');
        replacement = [
            subset(first, Array.from({ length: count }, (_, i) => i).filter((i) => !c.triangles.includes(i)), first.id),
            subset(first, c.triangles, c.newMeshId),
        ];
    }
    else {
        if (selected.length < 2 ||
            selected.some((m) => m.parentId !== first.parentId ||
                m.textureId !== first.textureId ||
                !!m.uvs !== !!first.uvs ||
                JSON.stringify(m.grid) !== JSON.stringify(first.grid) ||
                m.forms.length !== first.forms.length))
            throw new RangeError('Merge needs compatible parent, texture and keyform grids');
        let offset = 0;
        const indices: number[] = [];
        for (const m of selected) {
            indices.push(...Array.from(m.indices, (v) => v + offset));
            offset += m.forms[0]!.length / 2;
        }
        if (offset > 65536)
            throw new RangeError('Merged vertex budget');
        replacement = [
            {
                ...first,
                id: c.newMeshId,
                forms: first.forms.map((_, i) => Float32Array.from(selected.flatMap((m) => Array.from(m.forms[i]!)))),
                indices: Uint16Array.from(indices),
                ...(first.uvs
                    ? { uvs: Float32Array.from(selected.flatMap((m) => Array.from(m.uvs!))) }
                    : {}),
            },
        ];
    }
    if (c.type === 'mesh.object.merge')
        provenance.set(c.newMeshId, selected.flatMap((m) => Array.from({ length: m.forms[0]!.length / 2 }, (_, index) => ({ meshId: m.id, index }))));
    const authoring = migrateObjectDependencies(doc, ids, replacement.map((mesh) => ({ mesh, sources: provenance.get(mesh.id)! })));
    const deformPaths = doc.deformPaths?.flatMap((path) => {
        if (!ids.includes(path.drawableId))
            return [path];
        const mapped = replacement.flatMap((mesh) => {
            const sources = provenance.get(mesh.id)!;
            const points = path.points.map((point) => {
                const remap = (v: number) => sources.findIndex((s) => s.meshId === path.drawableId && s.index === v);
                return { ...point, a: remap(point.a), b: remap(point.b), c: remap(point.c) };
            });
            return points.every((p) => p.a >= 0 && p.b >= 0 && p.c >= 0)
                ? [
                    {
                        ...path,
                        id: mesh.id === path.drawableId ? path.id : `${path.id}.${mesh.id}`,
                        drawableId: mesh.id,
                        points,
                    },
                ]
                : [];
        });
        if (!mapped.length)
            throw new RangeError('Deform path crosses split pieces; split the path explicitly before topology');
        return mapped;
    });
    const next = {
        ...doc,
        ...(authoring ? { authoring } : {}),
        ...(deformPaths ? { deformPaths } : {}),
        meshes: doc.meshes.flatMap((m) => m.id === ids[0] ? replacement : ids.includes(m.id) ? [] : [m]),
    };
    validateDocument(next);
    return next;
}
