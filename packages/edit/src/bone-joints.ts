import type { Bone } from '../../model/src/authoring';
import type { EditorDocument } from '../../model/src/document';
import { connectedBones } from '../../model/src/skeleton';
export type BonePoint = {
    id: string;
    end: 'head' | 'tail';
    point: Bone['head'];
};
export function moveBoneJoints(doc: EditorDocument, edits: readonly BonePoint[]): EditorDocument {
    const authoring = doc.authoring;
    if (!authoring)
        throw new RangeError('Missing skeleton');
    const byId = new Map(authoring.bones.map((b) => [b.id, b]));
    const owner = (b: Bone) => {
        const p = b.parentId ? byId.get(b.parentId) : undefined;
        return p && connectedBones(p, b) ? p.id : undefined;
    };
    const heads = new Map<string, Bone['head']>(), tails = new Map<string, Bone['tail']>();
    for (const { id, end, point } of edits) {
        const b = byId.get(id);
        if (!b || !point.every(Number.isFinite))
            throw new RangeError('Invalid joint');
        const joint = end === 'tail' ? id : owner(b);
        if (joint)
            tails.set(joint, point);
        else
            heads.set(id, point);
    }
    const bones = authoring.bones.map((b) => {
        const parent = owner(b);
        const head = parent ? tails.get(parent) : heads.get(b.id);
        const tail = tails.get(b.id);
        return head || tail ? { ...b, head: head ?? b.head, tail: tail ?? b.tail } : b;
    });
    return { ...doc, authoring: { ...authoring, bones } };
}
