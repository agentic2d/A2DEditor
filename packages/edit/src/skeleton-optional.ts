import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { humanoidTemplate } from './skeleton-template';
export function optionalSkeletonCommands(doc: EditorDocument, prefix: string, role: 'tail' | 'wing', enabled: boolean): EditCommand[] {
    const template = humanoidTemplate(prefix, role === 'tail', role === 'wing');
    const additions = template.filter((c) => c.type === 'bone.put' &&
        (role === 'tail'
            ? c.bone.id.startsWith(`${prefix}tail_`)
            : c.bone.id.startsWith(`${prefix}left_wing_`) ||
                c.bone.id.startsWith(`${prefix}right_wing_`)));
    const ids = additions.flatMap((c) => (c.type === 'bone.put' ? [c.bone.id] : [])), bones = doc.authoring?.bones ?? [];
    if (enabled) {
        const commands: EditCommand[] = [];
        for (const c of additions) {
            if (c.type !== 'bone.put' || bones.some((b) => b.id === c.bone.id))
                continue;
            if (!bones.some((b) => b.id === c.bone.parentId) && !ids.includes(c.bone.parentId!))
                throw new RangeError('Missing role parent: select matching humanoid prefix');
            const parent = bones.find((b) => b.id === c.bone.parentId), baseline = template.find((v) => v.type === 'bone.put' && v.bone.id === c.bone.parentId);
            const dx = parent && baseline?.type === 'bone.put' ? parent.tail[0] - baseline.bone.tail[0] : 0, dy = parent && baseline?.type === 'bone.put' ? parent.tail[1] - baseline.bone.tail[1] : 0;
            if (!doc.parameters.some((p) => p.id === c.bone.parameterId))
                commands.push({
                    type: 'parameter.put',
                    parameter: { id: c.bone.parameterId, min: -90, max: 90, defaultValue: 0 },
                });
            commands.push({
                ...c,
                bone: {
                    ...c.bone,
                    head: [c.bone.head[0] + dx, c.bone.head[1] + dy],
                    tail: [c.bone.tail[0] + dx, c.bone.tail[1] + dy],
                },
            });
        }
        return commands;
    }
    const removal = bones.filter((b) => ids.includes(b.id) || b.role === (role === 'tail' ? 'TAIL' : 'WING'));
    const removeIds = removal.map((b) => b.id);
    for (const b of removal) {
        if (b.drawableIds.length ||
            bones.some((v) => v.parentId === b.id && !removeIds.includes(v.id)) ||
            doc.authoring?.skins?.some((s) => s.vertices.some((r) => r.some((w) => w.boneId === b.id))) ||
            doc.authoring?.chains?.some((c) => c.boneIds.includes(b.id)) ||
            doc.authoring?.poses?.some((p) => Object.hasOwn(p.values, b.id)))
            throw new RangeError('Optional chain is referenced: unbind skin/drawables/poses/chains before removal');
    }
    return removal.reverse().map((b) => ({ type: 'bone.remove', boneId: b.id }));
}
