import type { EditorDocument } from '../../../packages/model/src/document';
import { tr } from './i18n';
export function meshBindingWarning(doc: EditorDocument, parentId: string | null, changingParent: boolean) {
    if (changingParent)
        return tr('Replacing an existing mesh parent changes its animation');
    const rig = doc.authoring?.nativeCascade;
    if (!rig || !parentId)
        return '';
    const nodes = new Map(rig.deformers.map((node) => [node.id, node]));
    for (let node = nodes.get(parentId); node?.type === 'warp';) {
        if ((!node.geometryOverrides?.controlPoints && node.grid.cells.length > 1) ||
            node.blendShapes?.some((binding) => binding.forms.some((form) => form?.controlPoints)))
            return tr('Animated warp binding warning');
        nodes.delete(node.id);
        node = node.parentId ? nodes.get(node.parentId) : undefined;
    }
    return '';
}
