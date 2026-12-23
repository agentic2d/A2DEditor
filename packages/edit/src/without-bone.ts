import type { EditorDocument } from '../../model/src/document';
import { connectedBones } from '../../model/src/skeleton';
import { normalizeSkinWeights } from './skin-weight-tools';
export function withoutBone(doc: EditorDocument, id: string) {
    const a = doc.authoring;
    const removed = a?.bones.find((b) => b.id === id);
    if (!a || !removed)
        throw new RangeError('Missing bone');
    const bones = a.bones
        .filter((b) => b.id !== id)
        .map((b) => (b.parentId === id ? { ...b, parentId: removed.parentId } : b));
    const byId = new Map(bones.map((b) => [b.id, b]));
    const chains = a.chains?.flatMap((chain) => {
        if (!chain.boneIds.includes(id))
            return [chain];
        const boneIds = chain.boneIds.filter((b) => b !== id);
        if (boneIds.length < 2 ||
            boneIds.some((b, i) => i > 0 && !connectedBones(byId.get(boneIds[i - 1]!)!, byId.get(b)!)))
            return [];
        return [{ ...chain, boneIds }];
    });
    const poses = a.poses?.map((pose) => {
        if (!Object.hasOwn(pose.values, id))
            return pose;
        const values = { ...pose.values };
        delete values[id];
        return { ...pose, values };
    });
    const skins = a.skins?.flatMap((skin) => {
        if (!skin.vertices.some((row) => row.some((w) => w.boneId === id)))
            return [skin];
        const vertices = skin.vertices.map((row) => {
            if (!row.some((w) => w.boneId === id))
                return row;
            const weights = new Map<string, number>();
            for (const w of row) {
                const target = w.boneId === id ? removed.parentId : w.boneId;
                if (target)
                    weights.set(target, (weights.get(target) ?? 0) + w.weight);
            }
            return weights.size
                ? normalizeSkinWeights([...weights].map(([boneId, weight]) => ({ boneId, weight })))
                : [];
        });
        return vertices.some((row) => row.length) ? [{ ...skin, vertices }] : [];
    });
    return {
        ...doc,
        authoring: {
            ...a,
            bones,
            ...(chains ? { chains } : {}),
            ...(poses ? { poses } : {}),
            ...(skins ? { skins } : {}),
        },
    };
}
