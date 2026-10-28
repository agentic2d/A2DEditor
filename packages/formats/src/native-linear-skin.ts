import type { EditorDocument, RotationNode } from '../../model/src/document';
import type { Glue } from '../../model/src/deformation';
export function lowerLinearSkin(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.skins?.length ||
        a.warps?.length ||
        a.swings?.length ||
        a.glues?.length ||
        a.masks?.length ||
        a.parts?.length ||
        a.appearanceForms?.length ||
        a.appearances?.length ||
        a.layers.length ||
        a.bones.some((b) => b.drawableIds.length > 0) ||
        a.skins.some((s) => s.mode !== 'linear'))
        return null;
    if (doc.rotations.some((r) => r.transform.scale < 0)) {
        return lowerLinearSkin({
            ...doc,
            rotations: doc.rotations.map((r) => r.transform.scale < 0
                ? {
                    ...r,
                    transform: {
                        ...r.transform,
                        scale: -r.transform.scale,
                        flipX: !r.transform.flipX,
                        flipY: !r.transform.flipY,
                    },
                }
                : r),
        });
    }
    if (doc.rotations.some((r) => !r.transform ||
        r.transform.scale <= 0 ||
        ![
            r.transform.ox,
            r.transform.oy,
            r.transform.scale,
            r.transform.angleDegrees,
            r.degreesPerUnit,
        ].every(Number.isFinite)))
        return null;
    if (a.bones.some((b) => {
        const p = doc.parameters.find((p) => p.id === b.parameterId)!;
        return (Math.min(p.min * b.direction, p.max * b.direction) < b.minAngle ||
            Math.max(p.min * b.direction, p.max * b.direction) > b.maxAngle);
    }))
        return null;
    const boneKeys = new Map<string, string>();
    const boneKey = (id: string): string => {
        const cached = boneKeys.get(id);
        if (cached !== undefined)
            return cached;
        const b = a.bones.find((b) => b.id === id)!;
        const key = JSON.stringify([
            b.parentId === null ? null : boneKey(b.parentId),
            b.parameterId,
            b.direction,
            b.head,
        ]);
        boneKeys.set(id, key);
        return key;
    };
    const needsReduction = a.skins.some((skin) => {
        const keys = new Set(skin.vertices.flatMap((weights) => weights.filter((w) => w.weight > 0).map((w) => boneKey(w.boneId))));
        return (keys.size > 1 || (keys.size === 1 && skin.vertices.some((v) => !v.some((w) => w.weight > 0))));
    });
    if (!needsReduction)
        return null;
    const helperCount = a.skins.reduce((n, skin) => n +
        new Set(skin.vertices.flatMap((weights) => weights.filter((w) => w.weight > 0).map((w) => w.boneId))).size, 0);
    if (helperCount + doc.meshes.length > 128)
        return null;
    const helperBlends = [];
    const meshes = [...doc.meshes];
    const skins = [...a.skins];
    const layers = [...a.layers];
    const glues: Glue[] = [];
    const used = new Set([
        ...doc.meshes.map((m) => m.id),
        ...a.bones.map((b) => b.id),
        ...doc.rotations.map((r) => r.id),
        ...doc.parameters.map((p) => p.id),
    ]);
    let serial = 0;
    const fresh = () => {
        let id: string;
        do {
            id = `__lbs_${serial++}`;
        } while (used.has(id));
        used.add(id);
        return id;
    };
    for (const skin of a.skins) {
        const mesh = doc.meshes.find((m) => m.id === skin.meshId)!;
        const owners = [
            ...new Set(skin.vertices.flatMap((weights) => weights.filter((w) => w.weight > 0).map((w) => w.boneId))),
        ];
        if (!owners.length)
            continue;
        skins.splice(skins.findIndex((s) => s.meshId === mesh.id), 1);
        const accumulated: number[] = skin.vertices.map((weights) => weights.some((w) => w.weight > 0) ? 0 : 1);
        for (const owner of owners) {
            const id = fresh();
            meshes.push({ ...mesh, id });
            for (const shape of a.objectBlendShapes ?? [])
                if (shape.target.kind === 'mesh' && shape.target.id === mesh.id)
                    helperBlends.push({ ...shape, id: fresh(), target: { kind: 'mesh' as const, id } });
            layers.push({
                id: fresh(),
                name: 'Native linear skin helper',
                parentId: null,
                kind: 'raster',
                visible: true,
                opacity: 0,
                bounds: [0, 0, 1, 1],
                meshId: id,
            });
            skins.push({
                meshId: id,
                mode: 'linear',
                vertices: skin.vertices.map(() => [{ boneId: owner, weight: 1 }]),
            });
            const pairs = skin.vertices.flatMap((weights, vertex) => {
                const weight = weights
                    .filter((w) => w.boneId === owner)
                    .reduce((sum, w) => sum + w.weight, 0);
                if (!weight)
                    return [];
                accumulated[vertex] = accumulated[vertex]! + weight;
                return [{ a: vertex, b: vertex, weightA: weight / accumulated[vertex]!, weightB: 0 }];
            });
            if (pairs.length)
                glues.push({ id: fresh(), meshA: mesh.id, meshB: id, intensity: 1, pairs });
        }
    }
    if (!doc.rotations.length && !a.objectBlendShapes?.length)
        return { ...doc, meshes, authoring: { ...a, layers, skins, glues } };
    const rotations: RotationNode[] = [];
    const boneOwners = new Map<string, string>();
    const boneOwner = (id: string): string => {
        const cached = boneOwners.get(id);
        if (cached)
            return cached;
        const b = a.bones.find((b) => b.id === id)!;
        const parent = a.bones.find((p) => p.id === b.parentId);
        const next = fresh();
        rotations.push({
            id: next,
            parentId: parent ? boneOwner(parent.id) : null,
            angleParameterId: b.parameterId,
            degreesPerUnit: b.direction,
            transform: {
                ox: b.head[0] - (parent?.head[0] ?? 0),
                oy: b.head[1] - (parent?.head[1] ?? 0),
                angleDegrees: 0,
                scale: 1,
                flipX: false,
                flipY: false,
            },
        });
        boneOwners.set(id, next);
        return next;
    };
    const copyRotation = (id: string, owner: string | null): string => {
        const r = doc.rotations.find((r) => r.id === id)!;
        const b = a.bones.find((b) => b.id === owner);
        const next = fresh();
        rotations.push({
            ...r,
            id: next,
            parentId: r.parentId !== null ? copyRotation(r.parentId, owner) : b ? boneOwner(b.id) : null,
            transform: {
                ...r.transform,
                ox: r.transform.ox - (r.parentId === null ? (b?.head[0] ?? 0) : 0),
                oy: r.transform.oy - (r.parentId === null ? (b?.head[1] ?? 0) : 0),
            },
        });
        return next;
    };
    const lowered = meshes.map((mesh) => {
        const skin = skins.find((s) => s.meshId === mesh.id);
        const owner = skin?.vertices.flat().find((w) => w.weight > 0)?.boneId ?? null;
        const b = a.bones.find((b) => b.id === owner);
        if (mesh.parentId !== null)
            return { ...mesh, parentId: copyRotation(mesh.parentId, owner) };
        return {
            ...mesh,
            parentId: b ? boneOwner(b.id) : null,
            forms: b
                ? mesh.forms.map((f) => Float32Array.from(f, (v, i) => v - b.head[i % 2]!))
                : mesh.forms,
        };
    });
    if (rotations.length > 128 || glues.length > 128)
        return null;
    return {
        ...doc,
        meshes: lowered,
        rotations,
        authoring: {
            ...a,
            bones: [],
            skins: [],
            chains: [],
            layers,
            glues,
            objectBlendShapes: [...(a.objectBlendShapes ?? []), ...helperBlends].map((shape) => {
                if (shape.target.kind !== 'mesh')
                    return shape;
                const before = meshes.find((m) => m.id === shape.target.id)!;
                const after = lowered.find((m) => m.id === shape.target.id)!;
                return {
                    ...shape,
                    binding: {
                        ...shape.binding,
                        forms: shape.binding.forms.map((form) => form?.positions
                            ? {
                                ...form,
                                positions: form.positions.map((v, i) => v + after.forms[0]![i]! - before.forms[0]![i]!),
                            }
                            : form),
                    },
                };
            }),
        },
    };
}
