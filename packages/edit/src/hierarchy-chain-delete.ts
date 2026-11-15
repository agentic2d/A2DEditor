import type { EditorKernel } from './kernel';
export function deleteNativeChain(kernel: EditorKernel, revision: number, ids: readonly string[]) {
    const doc = kernel.inspect().document, cascade = doc.authoring?.nativeCascade;
    if (!cascade ||
        !ids.length ||
        new Set(ids).size !== ids.length ||
        ids.some((id) => !cascade.deformers.some((n) => n.id === id)))
        throw new RangeError('Invalid native chain selection');
    const removed = new Set(ids);
    const parent = (id: string | null): string | null => {
        const seen = new Set<string>();
        while (id && removed.has(id)) {
            if (seen.has(id))
                throw new RangeError('Parent cycle');
            seen.add(id);
            id = cascade.deformers.find((n) => n.id === id)!.parentId;
        }
        return id;
    };
    const next = {
        ...cascade,
        deformers: cascade.deformers
            .filter((n) => !removed.has(n.id))
            .map((n) => ({ ...n, parentId: parent(n.parentId) })),
        bindings: cascade.bindings.map((b) => ({ ...b, parentId: parent(b.parentId) })),
    };
    kernel.executeInput(revision, [{ type: 'native_cascade.put', cascade: next }]);
}
