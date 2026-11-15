import { validateDocument, type EditorDocument } from '../../model/src/document';
import { posedSkeletonGeometry as skeletonGeometry } from '../../eval/src/skeleton-posed';
import { skeletonIkChain } from './skeleton-ik-chain';
import { skeletonCcd, wrapDegrees } from './skeleton-ccd';
export function solveSkeletonTargets(doc: EditorDocument): EditorDocument {
    validateDocument(doc);
    if (doc.authoring?.skeletonEnabled === false)
        return doc;
    const bones = doc.authoring?.bones ?? [];
    const ordered: (typeof bones)[number][] = [];
    const visit = (id: string) => {
        if (ordered.some((b) => b.id === id))
            return;
        const bone = bones.find((b) => b.id === id)!;
        if (bone.parentId)
            visit(bone.parentId);
        ordered.push(bone);
    };
    bones.forEach((b) => visit(b.id));
    const targets = ordered.filter((b) => b.ikTarget?.enabled);
    let next = doc;
    for (let pass = 0; pass < 8; pass++) {
        let satisfied = true;
        for (const bone of targets) {
            const target = bone.ikTarget!;
            const settings = bone.ik ?? {
                chainLength: 3,
                iterations: 32,
                tolerance: 0.001,
                bendDirection: 0,
            };
            const values = Object.fromEntries(next.parameters.map((p) => [p.id, p.defaultValue]));
            const posed = skeletonGeometry(next, values);
            const effector = posed.find((b) => b.id === bone.id)!;
            if (Math.hypot(effector.tail[0] - target.x, effector.tail[1] - target.y) <= settings.tolerance)
                continue;
            satisfied = false;
            const chain = skeletonIkChain(bones, bone.id, settings.chainLength).reverse();
            const geometry = chain.map((b) => posed.find((p) => p.id === b.id)!);
            const joints = geometry.flatMap((p) => [...p.head]);
            joints.push(...effector.tail);
            const lower: number[] = [], upper: number[] = [], seeds = chain.map(() => 0);
            chain.forEach((b, i) => {
                const p = next.parameters.find((p) => p.id === b.parameterId)!;
                const a = (p.min - values[p.id]!) * b.direction, z = (p.max - values[p.id]!) * b.direction;
                lower[i] = Math.min(a, z);
                upper[i] = Math.max(a, z);
                if (i > 0 && settings.bendDirection) {
                    const g = geometry[i]!, previous = geometry[i - 1]!;
                    const angle = wrapDegrees(((Math.atan2(g.tail[1] - g.head[1], g.tail[0] - g.head[0]) -
                        Math.atan2(previous.tail[1] - previous.head[1], previous.tail[0] - previous.head[0])) *
                        180) /
                        Math.PI);
                    const bend = settings.bendDirection;
                    lower[i] = Math.max(lower[i]!, (bend > 0 ? 0 : -180) - angle);
                    upper[i] = Math.min(upper[i]!, (bend > 0 ? 180 : 0) - angle);
                    if (lower[i]! > upper[i]!) {
                        lower[i] = 0;
                        upper[i] = 0;
                    }
                    if (Math.abs(angle) < 0.01) {
                        seeds[i] = bend;
                        seeds[0] = -bend * 0.5;
                    }
                }
            });
            const turns = skeletonCcd(joints, [target.x, target.y], lower, upper, settings.iterations, settings.tolerance, seeds);
            chain.forEach((b, i) => {
                const p = next.parameters.find((p) => p.id === b.parameterId)!;
                values[p.id] = Math.max(p.min, Math.min(p.max, values[p.id]! + turns[i]! / b.direction));
            });
            next = {
                ...next,
                parameters: next.parameters.map((p) => ({ ...p, defaultValue: values[p.id]! })),
            };
        }
        if (satisfied)
            break;
    }
    return next;
}
