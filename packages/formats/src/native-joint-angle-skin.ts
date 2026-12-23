import type { EditorDocument, RotationNode } from '../../model/src/document';
const maxNodesPerKind = 128;
const rotationKey = (id: string, fraction: number) => JSON.stringify([id, fraction]);
export function lowerJointAngleSkin(doc: EditorDocument): EditorDocument | null {
    const a = doc.authoring;
    if (!a?.skins?.length ||
        a.warps?.length ||
        a.swings?.length ||
        a.glues?.length ||
        a.masks?.length ||
        a.parts?.length ||
        a.layers.length ||
        a.appearances?.length ||
        a.appearanceForms?.length ||
        a.bones.some((b) => b.drawableIds.length) ||
        a.skins.some((s) => s.mode !== 'joint-angle'))
        return null;
    const rotations: RotationNode[] = [...doc.rotations];
    const boneRotations = new Map<string, string>();
    const meshes = [...doc.meshes];
    const layers = [...a.layers];
    const glues = [...(a.glues ?? [])];
    const reserved = new Set([
        ...doc.rotations.map((r) => r.id),
        ...doc.meshes.map((m) => m.id),
        ...a.bones.map((b) => b.id),
    ]);
    let serial = 0;
    const fresh = () => {
        let id: string;
        do {
            id = `__joint_${serial++}`;
        } while (reserved.has(id));
        reserved.add(id);
        return id;
    };
    for (const skin of a.skins) {
        const mesh = doc.meshes.find((m) => m.id === skin.meshId)!;
        const groups = new Map<string, {
            childId: string;
            fraction: number;
            vertices: number[];
        }>();
        for (const [index, weights] of skin.vertices.entries()) {
            if (!weights.length)
                continue;
            if (weights.length > 2)
                return null;
            const last = weights[weights.length - 1]!;
            const child = a.bones.find((b) => b.id === last.boneId)!;
            if (weights.length === 2 && child.parentId !== weights[0]!.boneId)
                return null;
            const total = weights.reduce((sum, w) => sum + w.weight, 0);
            if (!(total > 0))
                return null;
            const fraction = weights.length === 1 ? 1 : last.weight / total;
            const key = rotationKey(child.id, fraction);
            const group = groups.get(key) ?? { childId: child.id, fraction, vertices: [] };
            group.vertices.push(index);
            groups.set(key, group);
            if (groups.size > 1 && meshes.length + groups.size > maxNodesPerKind)
                return null;
        }
        for (const group of groups.values()) {
            const child = a.bones.find((b) => b.id === group.childId)!;
            const chain = [child];
            let parent = a.bones.find((b) => b.id === child.parentId);
            while (parent) {
                chain.unshift(parent);
                parent = a.bones.find((b) => b.id === parent!.parentId);
            }
            let parentId: string | null = null;
            let head: readonly number[] = [0, 0];
            for (const bone of chain) {
                const fraction = bone === child ? group.fraction : 1;
                const key = rotationKey(bone.id, fraction);
                const existing = boneRotations.get(key);
                if (existing !== undefined) {
                    parentId = existing;
                    head = bone.head;
                    continue;
                }
                const id = fresh();
                boneRotations.set(key, id);
                rotations.push({
                    id,
                    parentId,
                    angleParameterId: bone.parameterId,
                    degreesPerUnit: bone.direction * fraction,
                    transform: {
                        angleDegrees: 0,
                        scale: 1,
                        flipX: false,
                        flipY: false,
                        ox: bone.head[0] - head[0]!,
                        oy: bone.head[1] - head[1]!,
                    },
                });
                parentId = id;
                head = bone.head;
            }
            let inputParent = parentId;
            if (mesh.parentId !== null) {
                const offsetId = fresh();
                rotations.push({
                    id: offsetId,
                    parentId: inputParent,
                    angleParameterId: null,
                    degreesPerUnit: 0,
                    transform: {
                        angleDegrees: 0,
                        scale: 1,
                        flipX: false,
                        flipY: false,
                        ox: -child.head[0],
                        oy: -child.head[1],
                    },
                });
                inputParent = offsetId;
                const chain: RotationNode[] = [];
                let node = doc.rotations.find((r) => r.id === mesh.parentId);
                while (node) {
                    chain.push(node);
                    node = doc.rotations.find((r) => r.id === node!.parentId);
                }
                for (const node of chain.reverse()) {
                    const id = fresh();
                    rotations.push({ ...node, id, parentId: inputParent });
                    inputParent = id;
                }
            }
            const local = {
                ...mesh,
                parentId: inputParent,
                forms: mesh.parentId === null
                    ? mesh.forms.map((form) => Float32Array.from(form, (v, i) => v - child.head[i % 2]!))
                    : mesh.forms,
            };
            if (group.vertices.length === skin.vertices.length) {
                meshes[meshes.findIndex((m) => m.id === mesh.id)] = local;
            }
            else {
                const id = fresh();
                meshes.push({ ...local, id });
                layers.push({
                    id: fresh(),
                    name: 'Native joint-angle helper',
                    parentId: null,
                    kind: 'raster',
                    visible: true,
                    opacity: 0,
                    bounds: [0, 0, 1, 1],
                    meshId: id,
                });
                glues.push({
                    id: fresh(),
                    meshA: mesh.id,
                    meshB: id,
                    intensity: 1,
                    pairs: group.vertices.map((vertex) => ({ a: vertex, b: vertex, weightA: 1, weightB: 0 })),
                });
            }
        }
    }
    if (meshes.length > maxNodesPerKind ||
        rotations.length > maxNodesPerKind ||
        glues.length > maxNodesPerKind)
        return null;
    return {
        ...doc,
        meshes,
        rotations,
        authoring: { ...a, layers, glues, bones: [], skins: [], chains: [] },
    };
}
