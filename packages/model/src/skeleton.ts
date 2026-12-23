import type { Bone } from './authoring';
import type { EditorDocument } from './document';
export const MAX_CHAIN_BONES = 32;
export function connectedBones(parent: Bone, child: Bone) {
    return (child.parentId === parent.id &&
        Math.hypot(child.head[0] - parent.tail[0], child.head[1] - parent.tail[1]) <= 1e-5);
}
export interface BoneChain {
    id: string;
    name: string;
    boneIds: readonly string[];
    bend: 1 | -1;
}
export interface SkinWeight {
    boneId: string;
    weight: number;
}
export interface SkinBinding {
    mode?: 'linear' | 'joint-angle';
    meshId: string;
    vertices: readonly (readonly SkinWeight[])[];
}
export interface SkeletonPose {
    id: string;
    name: string;
    values: Readonly<Record<string, number>>;
}
export function reservedSkeletonIds(doc: EditorDocument) {
    return new Set([
        ...doc.parameters,
        ...doc.rotations,
        ...doc.meshes,
        ...(doc.textures ?? []),
        ...(doc.authoring?.bones ?? []),
        ...(doc.authoring?.layers ?? []),
    ].map((n) => n.id));
}
export function validateSkeleton(doc: EditorDocument): void {
    const a = doc.authoring;
    if (!a)
        return;
    const chains = a.chains ?? [], skins = a.skins ?? [], poses = a.poses ?? [];
    if (!Array.isArray(chains) ||
        !Array.isArray(skins) ||
        !Array.isArray(poses) ||
        chains.length > 256 ||
        skins.length > 256 ||
        poses.length > 128)
        throw new RangeError('Skeleton collection budget');
    const ids = reservedSkeletonIds(doc);
    const id = (value: string) => {
        if (typeof value !== 'string' || !value || value.length > 240 || ids.has(value))
            throw new RangeError('Skeleton duplicate ID');
        ids.add(value);
    };
    const exact = (v: unknown, keys: string[]) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            Object.keys(v).sort().join('|') !== keys.sort().join('|'))
            throw new RangeError('Invalid skeleton fields');
    };
    for (const c of chains) {
        exact(c, ['id', 'name', 'boneIds', 'bend']);
        id(c.id);
        if (typeof c.name !== 'string' ||
            !Array.isArray(c.boneIds) ||
            c.boneIds.length < 2 ||
            c.boneIds.length > MAX_CHAIN_BONES ||
            ![1, -1].includes(c.bend) ||
            new Set(c.boneIds).size !== c.boneIds.length)
            throw new RangeError('Invalid bone chain');
        for (let i = 0; i < c.boneIds.length; i++) {
            const b = a.bones.find((b) => b.id === c.boneIds[i]);
            if (!b)
                throw new RangeError('Missing chain bone');
            if (i) {
                const p = a.bones.find((b) => b.id === c.boneIds[i - 1])!;
                if (!connectedBones(p, b))
                    throw new RangeError('Chain must be connected and ordered');
            }
        }
        if (new Set(c.boneIds.map((id: string) => a.bones.find((b) => b.id === id)!.parameterId)).size !==
            c.boneIds.length)
            throw new RangeError('Chain parameters must be independent');
    }
    const meshes = new Set<string>();
    for (const s of skins) {
        exact(s, s.mode === undefined ? ['meshId', 'vertices'] : ['meshId', 'vertices', 'mode']);
        if (s.mode !== undefined && !['linear', 'joint-angle'].includes(s.mode))
            throw new RangeError('Unknown skin mode');
        const m = doc.meshes.find((m) => m.id === s.meshId);
        if (!m ||
            meshes.has(s.meshId) ||
            !Array.isArray(s.vertices) ||
            s.vertices.length !== m.forms[0]!.length / 2)
            throw new RangeError('Invalid skin topology');
        meshes.add(s.meshId);
        if (a.bones.some((b) => b.drawableIds.includes(s.meshId)))
            throw new RangeError('Cannot combine rigid binding and skin binding');
        for (const weights of s.vertices) {
            if (!Array.isArray(weights) || weights.length > 4)
                throw new RangeError('At most four influences');
            const seen = new Set<string>();
            let sum = 0;
            for (const w of weights) {
                exact(w, ['boneId', 'weight']);
                if (!a.bones.some((b) => b.id === w.boneId) ||
                    seen.has(w.boneId) ||
                    !Number.isFinite(w.weight) ||
                    w.weight <= 0 ||
                    w.weight > 1)
                    throw new RangeError('Invalid skin influence');
                seen.add(w.boneId);
                sum += w.weight;
            }
            if (s.mode === 'joint-angle' &&
                weights.length > 1 &&
                (weights.length !== 2 ||
                    a.bones.find((b) => b.id === weights[1]!.boneId)?.parentId !== weights[0]!.boneId))
                throw new RangeError('Joint-angle weights require ordered parent/child');
            if (weights.length && Math.abs(sum - 1) > 1e-6)
                throw new RangeError('Skin weights must sum to one');
        }
    }
    for (const p of poses) {
        exact(p, ['id', 'name', 'values']);
        id(p.id);
        if (typeof p.name !== 'string' ||
            !p.values ||
            typeof p.values !== 'object' ||
            Array.isArray(p.values) ||
            Object.keys(p.values).length > 256)
            throw new RangeError('Invalid skeleton pose');
        for (const [boneId, value] of Object.entries(p.values)) {
            const b = a.bones.find((b) => b.id === boneId), parameter = doc.parameters.find((p) => p.id === b?.parameterId);
            if (!b ||
                !parameter ||
                typeof value !== 'number' ||
                !Number.isFinite(value) ||
                value < parameter.min ||
                value > parameter.max)
                throw new RangeError('Invalid pose value');
        }
    }
}
