import type { EditorKernel } from './kernel';
import { EditDraft } from './draft';
import { semanticSkeleton } from './skeleton-semantic';
export function previewSkeletonFit(kernel: EditorKernel, prefix: string) {
    const base = kernel.inspect();
    if (base.document.authoring?.bones.length)
        throw new RangeError('语义拟合需要空骨架，避免覆盖已有绑定');
    const commands = semanticSkeleton(base.document, prefix);
    const ids = new Set([
        ...base.document.parameters,
        ...base.document.meshes,
        ...base.document.rotations,
        ...(base.document.authoring?.layers ?? []),
        ...(base.document.authoring?.parts ?? []),
    ].map((n) => n.id));
    for (const c of commands)
        if ((c.type === 'bone.put' && ids.has(c.bone.id)) ||
            (c.type === 'parameter.put' && ids.has(c.parameter.id)))
            throw new RangeError('拟合对象 ID 冲突');
    const draft = new EditDraft(kernel);
    try {
        const document = draft.update(commands);
        const bones = document.authoring!.bones;
        return {
            draft,
            document,
            commands,
            state: base.head,
            revision: base.revision,
            summary: {
                boneCount: bones.length,
                boundMeshCount: new Set(bones.flatMap((b) => b.drawableIds)).size,
                warnings: [
                    '拟合依据当前分类、纹理和网格；请检查关节及绑定后确认。',
                    ...(base.document.authoring?.layers.some((l) => l.classificationOverride && !l.textureId)
                        ? ['部分素材可能使用网格／图集重建统计。']
                        : []),
                ],
            },
        };
    }
    catch (e) {
        draft.cancel();
        throw e;
    }
}
