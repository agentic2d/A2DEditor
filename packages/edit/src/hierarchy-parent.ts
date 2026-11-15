import type { EditorKernel } from './kernel';
import { editNativeStructure } from './native-structure';
export function reparentHierarchy(kernel: EditorKernel, revision: number, id: string, parentId: string | null, domain: 'objects' | 'deform' | 'bones') {
    const doc = kernel.inspect().document;
    if (domain === 'objects') {
        const part = doc.authoring?.parts?.find((p) => p.id === id);
        if (part) {
            kernel.execute(revision, [{ type: 'part.put', part: { ...part, parentId } }]);
            return;
        }
        const appearance = doc.authoring?.appearances?.find((p) => p.meshId === id);
        if (!doc.meshes.some((m) => m.id === id))
            throw new RangeError('Unsupported object');
        kernel.execute(revision, [
            {
                type: 'appearance.put',
                appearance: {
                    ...(appearance ?? {
                        meshId: id,
                        visible: true,
                        opacity: 1,
                        drawOrder: 0,
                        multiply: [1, 1, 1],
                        screen: [0, 0, 0],
                        blend: 'normal',
                    }),
                    partId: parentId,
                },
            },
        ]);
        return;
    }
    if (domain === 'bones') {
        const bone = doc.authoring?.bones.find((b) => b.id === id);
        if (!bone)
            throw new RangeError('Missing bone');
        kernel.execute(revision, [{ type: 'bone.put', bone: { ...bone, parentId } }]);
        return;
    }
    if (doc.authoring?.nativeCascade?.deformers.some((d) => d.id === id)) {
        editNativeStructure(kernel, revision, { mode: 'parent', id, parentId });
        return;
    }
    if (doc.meshes.some((m) => m.id === id) &&
        (!parentId || doc.authoring?.nativeCascade?.deformers.some((d) => d.id === parentId))) {
        editNativeStructure(kernel, revision, { mode: 'bind', meshId: id, parentId });
        return;
    }
    if (doc.meshes.some((m) => m.id === id)) {
        kernel.execute(revision, [{ type: 'mesh.reparent', meshId: id, parentId }]);
        return;
    }
    throw new RangeError('Unsupported parent domain');
}
