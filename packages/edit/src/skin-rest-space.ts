import type { EditorDocument } from '../../model/src/document';
import { evaluateDocument } from '../../eval/src/document';
export function skinRestGeometry(doc: EditorDocument) {
    const authoring = doc.authoring
        ? { ...doc.authoring, skeletonEnabled: false, glues: [] }
        : undefined;
    return evaluateDocument({ ...doc, ...(authoring ? { authoring } : {}) }, {});
}
