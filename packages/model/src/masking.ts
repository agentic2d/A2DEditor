import { objectChannelOverrides } from './object-channel-overrides';
import type { EditorDocument } from './document';
export interface MeshMask {
    meshId: string;
    maskedBy: readonly string[];
    invert: boolean;
    culling: boolean;
}
export function validateMasks(doc: EditorDocument): void {
    const masks = doc.authoring?.masks ?? [];
    if (!Array.isArray(masks) || masks.length > 256)
        throw new RangeError('Mask budget');
    const seen = new Set<string>();
    for (const m of masks) {
        if (!m ||
            Object.keys(m).sort().join('|') !== 'culling|invert|maskedBy|meshId' ||
            seen.has(m.meshId) ||
            !doc.meshes.some((mesh) => mesh.id === m.meshId) ||
            !Array.isArray(m.maskedBy) ||
            m.maskedBy.length > 64 ||
            new Set(m.maskedBy).size !== m.maskedBy.length ||
            typeof m.invert !== 'boolean' ||
            typeof m.culling !== 'boolean')
            throw new RangeError('Invalid mask');
        seen.add(m.meshId);
        for (const id of m.maskedBy)
            if (id === m.meshId || !doc.meshes.some((mesh) => mesh.id === id))
                throw new RangeError('Invalid mask reference');
    }
    const byId = new Map(masks.map((m) => [m.meshId, m])), depths = new Map<string, number>();
    function depth(id: string, active: Set<string>): number {
        if (active.has(id))
            throw new RangeError('Cyclic masks');
        const cached = depths.get(id);
        if (cached !== undefined)
            return cached;
        active.add(id);
        let result = 0;
        for (const source of byId.get(id)?.maskedBy ?? [])
            result = Math.max(result, 1 + depth(source, active));
        active.delete(id);
        if (result > 8)
            throw new RangeError('Mask nesting budget');
        depths.set(id, result);
        return result;
    }
    for (const m of masks)
        depth(m.meshId, new Set());
}
export function effectiveMeshMask(doc: EditorDocument, meshId: string): MeshMask {
    const base = doc.authoring?.masks?.find((m) => m.meshId === meshId);
    const pending = objectChannelOverrides(doc, { kind: 'mesh', id: meshId });
    return {
        meshId,
        maskedBy: base?.maskedBy ?? [],
        invert: pending?.invertMask ?? base?.invert ?? false,
        culling: pending?.culling ?? base?.culling ?? false,
    };
}
