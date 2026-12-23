import type { Bone } from '../../model/src/authoring';
import { connectedBones, MAX_CHAIN_BONES } from '../../model/src/skeleton';
export function boneChainOptions(bones: readonly Bone[]) {
    const byId = new Map(bones.map((b) => [b.id, b]));
    const starts = new Map<string, Map<string, readonly string[]>>();
    for (const tip of bones) {
        const ids = [tip.id];
        const parameters = new Set([tip.parameterId]);
        let child = tip;
        while (child.parentId !== null && ids.length < MAX_CHAIN_BONES) {
            const parent = byId.get(child.parentId);
            if (!parent || !connectedBones(parent, child) || parameters.has(parent.parameterId))
                break;
            ids.push(parent.id);
            parameters.add(parent.parameterId);
            let tips = starts.get(parent.id);
            if (!tips) {
                tips = new Map();
                starts.set(parent.id, tips);
            }
            tips.set(tip.id, [...ids].reverse());
            child = parent;
        }
    }
    return starts;
}
