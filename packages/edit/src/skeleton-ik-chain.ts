import type { Bone } from '../../model/src/authoring';
export function skeletonIkChain(bones: readonly Bone[], effectorId: string, chainLength = 3): Bone[] {
    if (!Number.isInteger(chainLength) || chainLength < 1 || chainLength > 128)
        throw new RangeError('Invalid IK chain length');
    const result: Bone[] = [], visited = new Set<string>();
    let bone = bones.find((b) => b.id === effectorId);
    while (bone && result.length < chainLength) {
        if (visited.has(bone.id))
            throw new RangeError('Cyclic IK ancestry');
        visited.add(bone.id);
        result.push(bone);
        const parent = bones.find((b) => b.id === bone!.parentId);
        if (parent &&
            ['UPPER_BODY', 'LOWER_BODY', 'ROOT', 'ANCHOR'].includes((parent.role ?? '').toUpperCase()))
            break;
        bone = parent;
    }
    return result;
}
