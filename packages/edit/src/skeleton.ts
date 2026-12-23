import { documentCanvasSkin } from '../../eval/src/document-cascade';
import { skeletonIkChain } from './skeleton-ik-chain';
import { skeletonCcd } from './skeleton-ccd';
import { skinRestGeometry } from './skin-rest-space';
import { computeJointWeights } from './auto-skin';
import { evaluateDocument } from '../../eval/src/document';
import { gridCorners } from '../../eval/src/grid';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { BoneChain, SkinBinding, SkeletonPose } from '../../model/src/skeleton';
import { boneMatrices, skeletonGeometry } from '../../eval/src/skeleton';
import { apply, inverse, IDENTITY } from '../../model/src/transform';
export type SkeletonCommand = {
    type: 'skin.auto';
    meshId: string;
    chainId: string;
    blendWidth: number;
} | {
    type: 'pose.bake';
    meshIds: readonly string[];
    parameters: Readonly<Record<string, number>>;
} | {
    type: 'chain.put';
    chain: BoneChain;
} | {
    type: 'chain.remove';
    chainId: string;
} | {
    type: 'skin.put';
    skin: SkinBinding;
} | {
    type: 'skin.remove';
    meshId: string;
} | {
    type: 'pose.put';
    pose: SkeletonPose;
} | {
    type: 'pose.remove';
    poseId: string;
} | {
    type: 'pose.apply';
    poseId: string;
} | {
    type: 'pose.values';
    values: Readonly<Record<string, number>>;
} | {
    type: 'pose.reset';
} | {
    type: 'skeleton.ik';
    chainId: string;
    target: readonly [
        number,
        number
    ];
    iterations: number;
    tolerance: number;
};
const wrap = (angle: number) => {
    let a = angle % 360;
    if (a > 180)
        a -= 360;
    if (a <= -180)
        a += 360;
    return a;
};
const heading = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;
export function twoBoneJoint(rx: number, ry: number, l1: number, l2: number, tx: number, ty: number, bend: number): readonly [
    number,
    number
] {
    const dx = tx - rx, dy = ty - ry, d = Math.hypot(dx, dy);
    if (d < 1e-9)
        return [rx + l1, ry];
    const ux = dx / d, uy = dy / d;
    const reach = Math.max(Math.abs(l1 - l2) + 1e-6, Math.min(l1 + l2 - 1e-6, d));
    const along = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    return [rx + ux * along - uy * height * bend, ry + uy * along + ux * height * bend];
}
function poseValues(doc: EditorDocument, values: Readonly<Record<string, number>>): EditorDocument {
    const changes = new Map<string, number>();
    for (const [id, value] of Object.entries(values)) {
        const b = doc.authoring?.bones.find((b) => b.id === id), p = doc.parameters.find((p) => p.id === b?.parameterId);
        if (!b || !p || !Number.isFinite(value) || value < p.min || value > p.max)
            throw new RangeError('Invalid bone pose value');
        if (changes.has(p.id) && changes.get(p.id) !== value)
            throw new RangeError('Conflicting shared pose parameter');
        changes.set(p.id, value);
    }
    return {
        ...doc,
        parameters: doc.parameters.map((p) => changes.has(p.id) ? { ...p, defaultValue: changes.get(p.id)! } : p),
    };
}
export function solveIk(doc: EditorDocument, chainId: string, target: readonly [
    number,
    number
], iterations: number, tolerance: number): EditorDocument {
    validateDocument(doc);
    const a = doc.authoring, c = a?.chains?.find((c) => c.id === chainId);
    if (!a ||
        !c ||
        target.length !== 2 ||
        !target.every(Number.isFinite) ||
        !Number.isInteger(iterations) ||
        iterations < 1 ||
        iterations > 128 ||
        !Number.isFinite(tolerance) ||
        tolerance < 1e-8 ||
        tolerance > 1)
        throw new RangeError('Invalid IK request');
    const settings = a.bones.find((b) => b.id === c.boneIds.at(-1))?.ik;
    if (settings) {
        iterations = settings.iterations;
        tolerance = settings.tolerance;
    }
    const permitted = new Set(skeletonIkChain(a.bones, c.boneIds.at(-1)!, Math.min(c.boneIds.length, settings?.chainLength ?? c.boneIds.length)).map((b) => b.id)), bones = c.boneIds
        .filter((id) => permitted.has(id))
        .map((id) => a.bones.find((b) => b.id === id)!), values: Record<string, number> = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const set = (index: number, angle: number) => {
        const b = bones[index]!, p = doc.parameters.find((p) => p.id === b.parameterId)!;
        values[p.id] = Math.min(p.max, Math.max(p.min, angle / b.direction));
    };
    if (bones.length === 2) {
        const root = bones[0]!, tip = bones[1]!, matrix = boneMatrices(doc, values), localTarget = apply(inverse(root.parentId === null ? IDENTITY : matrix.get(root.parentId)!), ...target), [rx, ry] = root.head;
        const joint = twoBoneJoint(rx, ry, Math.hypot(root.tail[0] - rx, root.tail[1] - ry), Math.hypot(tip.tail[0] - tip.head[0], tip.tail[1] - tip.head[1]), ...localTarget, settings?.bendDirection ? -settings.bendDirection : c.bend);
        set(0, wrap(heading(joint[0] - rx, joint[1] - ry) - heading(root.tail[0] - rx, root.tail[1] - ry)));
        set(1, wrap(heading(localTarget[0] - joint[0], localTarget[1] - joint[1]) -
            heading(tip.tail[0] - tip.head[0], tip.tail[1] - tip.head[1]) -
            values[root.parameterId]! * root.direction));
    }
    let best = { ...values }, bestError = Infinity;
    const retain = () => {
        const end = skeletonGeometry(doc, values).find((b) => b.id === bones.at(-1)!.id)!.tail, error = Math.hypot(end[0] - target[0], end[1] - target[1]);
        if (error < bestError) {
            bestError = error;
            best = { ...values };
        }
    };
    retain();
    const posed = skeletonGeometry(doc, values);
    const chain = bones.map((b) => posed.find((p) => p.id === b.id)!);
    const joints = chain.flatMap((p) => [...p.head]);
    joints.push(...chain.at(-1)!.tail);
    const lower = bones.map((b) => {
        const p = doc.parameters.find((p) => p.id === b.parameterId)!;
        return Math.min((p.min - values[p.id]!) * b.direction, (p.max - values[p.id]!) * b.direction);
    });
    const upper = bones.map((b) => {
        const p = doc.parameters.find((p) => p.id === b.parameterId)!;
        return Math.max((p.min - values[p.id]!) * b.direction, (p.max - values[p.id]!) * b.direction);
    });
    const turns = skeletonCcd(joints, target, lower, upper, iterations, tolerance);
    bones.forEach((b, i) => {
        values[b.parameterId] = values[b.parameterId]! + turns[i]! / b.direction;
    });
    retain();
    return { ...doc, parameters: doc.parameters.map((p) => ({ ...p, defaultValue: best[p.id]! })) };
}
export function applySkeleton(doc: EditorDocument, command: SkeletonCommand): EditorDocument {
    const a = doc.authoring;
    if (!a)
        throw new RangeError('No skeleton authoring data');
    const remove = <T>(items: readonly T[], predicate: (v: T) => boolean) => {
        if (!items.some(predicate))
            throw new RangeError('Missing skeleton item');
        return items.filter((v) => !predicate(v));
    };
    switch (command.type) {
        case 'skin.auto': {
            const chain = a.chains?.find((c) => c.id === command.chainId), mesh = doc.meshes.find((m) => m.id === command.meshId);
            if (!chain ||
                !mesh ||
                !Number.isFinite(command.blendWidth) ||
                command.blendWidth <= 0 ||
                command.blendWidth > 2)
                throw new RangeError('Invalid automatic skin request');
            if (mesh.parentId !== null)
                throw new RangeError('Automatic skin requires root mesh coordinates');
            const bones = chain.boneIds.map((id) => a.bones.find((b) => b.id === id)!);
            if ((mesh.forms[0]!.length / 2) * bones.length > 1000000)
                throw new RangeError('Automatic skin work budget');
            const positions = skinRestGeometry(doc).find((m) => m.id === mesh.id)?.positions;
            if (!positions)
                throw new RangeError('Automatic skin requires visible default keyform');
            const weights = computeJointWeights(positions, bones.map((b) => ({
                parent: chain.boneIds.indexOf(b.parentId ?? ''),
                headX: b.head[0],
                headY: b.head[1],
                tailX: b.tail[0],
                tailY: b.tail[1],
                blend: command.blendWidth,
            })), mesh.indices);
            const vertices = weights.map((w) => w.from === w.to || w.weight <= 0
                ? [{ boneId: bones[w.from]!.id, weight: 1 }]
                : w.weight >= 1
                    ? [{ boneId: bones[w.to]!.id, weight: 1 }]
                    : [
                        { boneId: bones[w.from]!.id, weight: 1 - w.weight },
                        { boneId: bones[w.to]!.id, weight: w.weight },
                    ]);
            return {
                ...doc,
                authoring: {
                    ...a,
                    bones: a.bones.map((b) => ({
                        ...b,
                        drawableIds: b.drawableIds.filter((id) => id !== mesh.id),
                    })),
                    skins: [
                        ...(a.skins?.filter((s) => s.meshId !== mesh.id) ?? []),
                        { meshId: mesh.id, mode: 'joint-angle', vertices },
                    ],
                },
            };
        }
        case 'pose.bake': {
            if (!command.meshIds.length ||
                command.meshIds.length > 256 ||
                new Set(command.meshIds).size !== command.meshIds.length)
                throw new RangeError('Invalid bake mesh selection');
            for (const [id, value] of Object.entries(command.parameters)) {
                const p = doc.parameters.find((p) => p.id === id);
                if (!p || !Number.isFinite(value) || value < p.min || value > p.max)
                    throw new RangeError('Invalid bake parameter');
            }
            const evaluated = evaluateDocument(doc, command.parameters);
            const selected = new Set(command.meshIds);
            const meshes = doc.meshes.map((mesh) => {
                if (!selected.has(mesh.id))
                    return mesh;
                if (mesh.forms.length !== 1 || mesh.grid.axes.length || !gridCorners(mesh.grid, {}))
                    throw new RangeError('Bake requires a static one-form mesh');
                const current = evaluated.find((m) => m.id === mesh.id);
                if (!current)
                    throw new RangeError('Cannot bake hidden mesh');
                if (a.nativeCascade?.bindings.some((b) => b.meshId === mesh.id)) {
                    const delta = documentCanvasSkin(doc, mesh.id)?.sample(command.parameters);
                    return delta ? { ...mesh, forms: [mesh.forms[0]!.map((v, i) => v + delta[i]!)] } : mesh;
                }
                return { ...mesh, parentId: null, forms: [Float32Array.from(current.positions)] };
            });
            if (command.meshIds.some((id) => !doc.meshes.some((m) => m.id === id)))
                throw new RangeError('Missing bake mesh');
            return {
                ...doc,
                meshes,
                authoring: {
                    ...a,
                    bones: a.bones.map((b) => ({
                        ...b,
                        drawableIds: b.drawableIds.filter((id) => !selected.has(id)),
                    })),
                    ...(a.skins ? { skins: a.skins.filter((s) => !selected.has(s.meshId)) } : {}),
                },
            };
        }
        case 'chain.put':
            return {
                ...doc,
                authoring: {
                    ...a,
                    chains: [
                        ...(a.chains?.filter((c) => c.id !== command.chain.id) ?? []),
                        structuredClone(command.chain),
                    ],
                },
            };
        case 'chain.remove':
            return {
                ...doc,
                authoring: { ...a, chains: remove(a.chains ?? [], (c) => c.id === command.chainId) },
            };
        case 'skin.put':
            return {
                ...doc,
                authoring: {
                    ...a,
                    skins: [
                        ...(a.skins?.filter((s) => s.meshId !== command.skin.meshId) ?? []),
                        structuredClone(command.skin),
                    ],
                },
            };
        case 'skin.remove':
            return {
                ...doc,
                authoring: { ...a, skins: remove(a.skins ?? [], (s) => s.meshId === command.meshId) },
            };
        case 'pose.put':
            return {
                ...doc,
                authoring: {
                    ...a,
                    poses: [
                        ...(a.poses?.filter((p) => p.id !== command.pose.id) ?? []),
                        structuredClone(command.pose),
                    ],
                },
            };
        case 'pose.remove':
            return {
                ...doc,
                authoring: { ...a, poses: remove(a.poses ?? [], (p) => p.id === command.poseId) },
            };
        case 'pose.apply': {
            const pose = a.poses?.find((p) => p.id === command.poseId);
            if (!pose)
                throw new RangeError('Missing pose');
            return poseValues(doc, pose.values);
        }
        case 'pose.values':
            return poseValues(doc, command.values);
        case 'pose.reset':
            return poseValues(doc, Object.fromEntries(a.bones.map((b) => [b.id, 0])));
        case 'skeleton.ik':
            return solveIk(doc, command.chainId, command.target, command.iterations, command.tolerance);
    }
}
