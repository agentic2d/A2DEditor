import type { EditorDocument } from '../../model/src/document';
import { composeNativeWarpEdge } from './native-warp-compose';
import { warpMorphDomain } from './warp-morph-domain';
export function lowerComposedWarps(doc: EditorDocument): {
    document: EditorDocument;
    reason?: never;
} | {
    document: null;
    reason: string;
} {
    const reject = (reason: string) => ({ document: null, reason });
    const warps = doc.authoring?.warps ?? [];
    if (warps.length < 2 || !warps.some((w) => w.parentId !== null))
        return reject('composition requires at least two warp nodes');
    if (doc.rotations.length ||
        (doc.authoring?.bones.length ?? 0) ||
        doc.authoring?.skins?.length ||
        doc.authoring?.swings?.length)
        return reject('composition excludes rotation, bones, skin and swings');
    const output: NonNullable<NonNullable<EditorDocument['authoring']>['warps']>[number][] = [];
    const reserved = new Set([
        ...warps.map((w) => w.id),
        ...doc.meshes.map((m) => m.id),
        ...doc.rotations.map((r) => r.id),
    ]);
    let serial = 0;
    let composedAny = false;
    for (const mesh of doc.meshes) {
        const active = warps.filter((w) => w.meshIds.includes(mesh.id));
        if (!active.length)
            continue;
        const child = active.find((w) => !active.some((other) => other.parentId === w.id));
        if (!child)
            return reject(`composition has no active leaf for ${mesh.id}`);
        const chain = [child];
        const visited = new Set([child.id]);
        let node = child;
        while (node.parentId !== null) {
            const parent = warps.find((w) => w.id === node.parentId);
            if (!parent || visited.has(parent.id))
                return reject('composition has missing or cyclic parent');
            visited.add(parent.id);
            chain.push(parent);
            node = parent;
        }
        if (active.some((w) => !visited.has(w.id)))
            return reject('ambiguous active mesh warp paths');
        const bounds = inputBounds(doc, mesh.id, child.bounds);
        if (!bounds)
            return reject(`composition: mesh forms escape child input bounds: ${mesh.id}`);
        let composed = child;
        for (const parent of chain.slice(1)) {
            const result = composeNativeWarpEdge(composed, parent, bounds);
            if (!result.ok)
                return reject(`composition: ${result.reason}`);
            composed = result.warp;
            composedAny = true;
        }
        let id: string;
        do {
            id = `__composed_${serial++}`;
        } while (reserved.has(id));
        reserved.add(id);
        if (doc.meshes.length === 1)
            id = child.id;
        output.push({ ...composed, id, parentId: null, meshIds: [mesh.id] });
    }
    if (!composedAny)
        return reject('no active nested warp path to compose');
    if (output.length > 128)
        return reject('composed warp node budget exceeded');
    return { document: { ...doc, authoring: { ...doc.authoring!, warps: output } } };
}
function inputBounds(doc: EditorDocument, meshId: string, bounds: readonly [
    number,
    number,
    number,
    number
]): readonly [
    number,
    number,
    number,
    number
] | null {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const form of [warpMorphDomain(doc, meshId)])
        for (let i = 0; i < form.length; i += 2) {
            minX = Math.min(minX, form[i]!);
            minY = Math.min(minY, form[i + 1]!);
            maxX = Math.max(maxX, form[i]!);
            maxY = Math.max(maxY, form[i + 1]!);
        }
    if (!Number.isFinite(minX) ||
        minX < bounds[0] ||
        minY < bounds[1] ||
        maxX > bounds[0] + bounds[2] ||
        maxY > bounds[1] + bounds[3])
        return null;
    const inflate = (v: number) => Math.min(1e-6, v / 4);
    if (maxX === minX) {
        const e = inflate(bounds[2]);
        minX = Math.max(bounds[0], minX - e);
        maxX = Math.min(bounds[0] + bounds[2], maxX + e);
    }
    if (maxY === minY) {
        const e = inflate(bounds[3]);
        minY = Math.max(bounds[1], minY - e);
        maxY = Math.min(bounds[1] + bounds[3], maxY + e);
    }
    return [minX, minY, maxX - minX, maxY - minY];
}
