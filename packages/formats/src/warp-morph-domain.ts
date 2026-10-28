import type { EditorDocument } from '../../model/src/document';
import { objectBlendReference } from '../../eval/src/object-blend';
export function warpMorphDomain(doc: EditorDocument, meshId: string): number[] {
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh || !mesh.forms.length)
        throw new RangeError('Missing composition mesh forms');
    const base = mesh.forms[0]!;
    const reference = objectBlendReference(doc, { kind: 'mesh', id: meshId }).positions!;
    const lo = base.map((_, i) => Math.min(...mesh.forms.map((f) => f[i]!)));
    const hi = base.map((_, i) => Math.max(...mesh.forms.map((f) => f[i]!)));
    for (const shape of doc.authoring?.objectBlendShapes ?? []) {
        if (shape.target.kind !== 'mesh' || shape.target.id !== meshId)
            continue;
        const forms = shape.binding.forms;
        for (let i = 0; i < base.length; i++) {
            const deltas = forms.map((f) => (f?.positions?.[i] ?? reference[i]!) - reference[i]!);
            lo[i]! += Math.min(0, ...deltas);
            hi[i]! += Math.max(0, ...deltas);
        }
    }
    if (![...lo, ...hi].every(Number.isFinite))
        throw new RangeError('Nonfinite composition morph domain');
    return [...lo, ...hi];
}
