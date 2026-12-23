import type { EditorDocument } from '../../model/src/document';
import { apply, compose, IDENTITY, type Affine } from '../../model/src/transform';
export function boneMatrices(doc: EditorDocument, values: Readonly<Record<string, number>>, carried?: ReadonlySet<string>): Map<string, Affine> {
    const bones = doc.authoring?.bones ?? [], result = new Map<string, Affine>();
    function matrix(id: string): Affine {
        if (carried?.has(id)) {
            result.set(id, IDENTITY);
            return IDENTITY;
        }
        const cached = result.get(id);
        if (cached)
            return cached;
        const b = bones.find((b) => b.id === id)!;
        const p = doc.parameters.find((p) => p.id === b.parameterId)!;
        const angle = (Math.max(p.min, Math.min(p.max, values[b.parameterId] ?? p.defaultValue)) *
            b.direction *
            Math.PI) /
            180, c = Math.cos(angle), s = Math.sin(angle), [x, y] = b.head;
        const local: Affine = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
        const m = compose(b.parentId === null ? IDENTITY : matrix(b.parentId), local);
        result.set(id, m);
        return m;
    }
    for (const b of bones)
        matrix(b.id);
    return result;
}
export function skinMatrix(doc: EditorDocument, meshId: string, vertex: number, matrices: Map<string, Affine>, values: Readonly<Record<string, number>> = {}): Affine {
    if (doc.authoring?.skeletonEnabled === false)
        return IDENTITY;
    const skin = doc.authoring?.skins?.find((s) => s.meshId === meshId);
    if (skin) {
        const weights = skin.vertices[vertex]!;
        if (!weights.length)
            return IDENTITY;
        if (skin.mode === 'joint-angle' && weights.length === 2) {
            const parent = matrices.get(weights[0]!.boneId)!, child = doc.authoring!.bones.find((b) => b.id === weights[1]!.boneId)!, p = doc.parameters.find((p) => p.id === child.parameterId)!, angle = (Math.max(p.min, Math.min(p.max, values[p.id] ?? p.defaultValue)) *
                child.direction *
                weights[1]!.weight *
                Math.PI) /
                180, c = Math.cos(angle), s = Math.sin(angle), [x, y] = child.head;
            return compose(parent, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
        }
        const m: [
            number,
            number,
            number,
            number,
            number,
            number
        ] = [0, 0, 0, 0, 0, 0];
        for (const w of weights) {
            const b = matrices.get(w.boneId)!;
            for (const key of [0, 1, 2, 3, 4, 5] as const)
                m[key] += w.weight * b[key];
        }
        return m;
    }
    const rigid = doc.authoring?.bones.find((b) => b.drawableIds.includes(meshId));
    return rigid ? matrices.get(rigid.id)! : IDENTITY;
}
export function skeletonGeometry(doc: EditorDocument, values: Readonly<Record<string, number>>) {
    const matrices = boneMatrices(doc, values);
    return (doc.authoring?.bones ?? []).map((b) => ({
        id: b.id,
        head: apply(matrices.get(b.id)!, ...b.head),
        tail: apply(matrices.get(b.id)!, ...b.tail),
    }));
}
export function boneDeformerId(bone: import('../../model/src/authoring').Bone, ids: {
    has(id: string): boolean;
}) {
    const conventional = `DeformSkel_${bone.id.replace(/[^\p{L}\p{N}_]/gu, '')}`;
    const role = (bone.role ?? '').toUpperCase();
    const automatic = ['UPPER_BODY', 'LOWER_BODY'].includes(role)
        ? ids.has('DeformSkelTorso')
            ? 'DeformSkelTorso'
            : undefined
        : ids.has(conventional)
            ? conventional
            : ['THIGH', 'SHIN', 'FOOT', 'LEG', 'CALF'].includes(role) && ids.has('DeformLegs')
                ? 'DeformLegs'
                : undefined;
    return bone.deformerId ?? automatic;
}
