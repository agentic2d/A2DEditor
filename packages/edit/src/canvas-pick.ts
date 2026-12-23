import { hitTriangles } from './pick';
import type { EvaluatedMesh } from '../../eval/src/document';
import type { NativeCascade } from '../../model/src/native-cascade';
export interface PickCandidate {
    id: string;
    kind: 'warp' | 'rotation' | 'mesh';
    depth: number;
}
export function pickCandidatesAt(meshes: readonly Pick<EvaluatedMesh, 'id' | 'positions' | 'indices'>[], rig: NativeCascade | undefined, point: readonly [
    number,
    number
], guideId?: string): PickCandidate[] {
    const nodes = new Map(rig?.deformers.map((n) => [n.id, n]));
    const parents = new Map(rig?.bindings.map((b) => [b.meshId, b.parentId]));
    const out: PickCandidate[] = [];
    const seen = new Set<string>();
    function addDeformer(id: string, depth: number) {
        const node = nodes.get(id);
        if (!node || node.visible === false || seen.has(id))
            return;
        seen.add(id);
        out.push({ id, kind: node.type, depth });
    }
    if (guideId)
        addDeformer(guideId, 0);
    const visited = new Set<string>();
    for (let i = meshes.length - 1; i >= 0; i--) {
        const m = meshes[i]!;
        if (!hitTriangles(m.positions, m.indices, point))
            continue;
        out.push({ id: m.id, kind: 'mesh', depth: 0 });
        let parent = parents.get(m.id), depth = 1;
        while (parent && !visited.has(parent)) {
            visited.add(parent);
            addDeformer(parent, depth++);
            parent = nodes.get(parent)?.parentId;
        }
    }
    return out;
}
