import { moveManyVertices } from './multi-vertex';
import { morphReferenceResponse } from '../../eval/src/morph-reference-response';
import { resolveObjectBlendDeltas } from '../../eval/src/object-blend';
import { inverseGlueTarget } from '../../eval/src/glue-inverse';
import { inverseDocumentCascade } from '../../eval/src/document-cascade';
import { inverse, apply } from '../../model/src/transform';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import { gridCorners } from '../../eval/src/grid';
import { evaluateDocument } from '../../eval/src/document';
export function moveVertex(doc: EditorDocument, parameters: Readonly<Record<string, number>>, meshId: string, vertex: number, target: readonly [
    number,
    number
], inverseMode: 'drag' | 'uncapped' = 'drag'): EditorDocument {
    validateDocument(doc);
    const mesh = doc.meshes.find((m) => m.id === meshId);
    if (!mesh)
        throw new RangeError('Missing mesh');
    if (!Number.isInteger(vertex) ||
        vertex < 0 ||
        vertex >= mesh.forms[0]!.length / 2 ||
        !target.every(Number.isFinite))
        throw new RangeError('Invalid vertex/target');
    const values: Record<string, number> = {};
    for (const p of doc.parameters)
        values[p.id] = Math.min(p.max, Math.max(p.min, parameters[p.id] ?? p.defaultValue));
    const corners = gridCorners(mesh.grid, values);
    if (!corners || corners.length !== 1 || corners[0]!.weight !== 1)
        throw new RangeError('Select an exact keyform before editing');
    const a = doc.authoring;
    if (a?.nativeCascade?.bindings.some((b) => b.meshId === meshId) &&
        a.skeletonEnabled !== false &&
        (a.skins?.some((s) => s.meshId === meshId) ||
            a.bones.some((b) => b.drawableIds.includes(meshId))))
        return moveManyVertices(doc, parameters, meshId, [{ vertex, target }], inverseMode);
    const glue = inverseGlueTarget(doc, values, meshId, vertex, target);
    if (glue) {
        const moved = moveVertex(glue.document, parameters, meshId, vertex, glue.target, inverseMode);
        const result = { ...moved, authoring: doc.authoring };
        const final = evaluateDocument(result, values).find((m) => m.id === meshId)!.positions;
        const residual = Math.hypot(final[vertex * 2]! - target[0], final[vertex * 2 + 1]! - target[1]);
        if (!Number.isFinite(residual) ||
            residual > 1e-4 * Math.max(1, Math.abs(target[0]), Math.abs(target[1])))
            throw new RangeError('Glue inverse residual exceeded tolerance');
        validateDocument(result);
        return result;
    }
    if (doc.authoring?.warps?.some((w) => w.meshIds.includes(meshId)))
        throw new RangeError('Legacy warp inverse editing unsupported; edit local form');
    const index = corners[0]!.linearIndex, original = mesh.forms[index]!;
    const response = morphReferenceResponse(doc, meshId, index, values);
    const delta = resolveObjectBlendDeltas(doc, { kind: 'mesh', id: meshId }, values).positions;
    const posedLocal = [
        original[vertex * 2]! + (delta?.[vertex * 2] ?? 0),
        original[vertex * 2 + 1]! + (delta?.[vertex * 2 + 1] ?? 0),
    ] as const;
    const native = inverseDocumentCascade(doc, values, meshId, target, posedLocal, inverseMode === 'uncapped');
    let local: readonly [
        number,
        number
    ];
    if (native) {
        if (!native.converged || !native.local.every(Number.isFinite))
            throw new RangeError('Native inverse did not converge; edit local form');
        local = native.local;
    }
    else {
        const evaluated = evaluateDocument(doc, parameters).find((m) => m.id === meshId);
        if (!evaluated)
            throw new RangeError('Hidden mesh');
        const transform = evaluated.vertexTransforms[vertex]!;
        if (Math.max(...transform.slice(0, 4).map(Math.abs)) < 1e-8)
            throw new RangeError('Singular skin transform');
        local = apply(inverse(transform), ...target);
    }
    const forms = mesh.forms.slice(), form = Float32Array.from(forms[index]!);
    form[vertex * 2] = original[vertex * 2]! + (local[0] - posedLocal[0]) / response;
    form[vertex * 2 + 1] = original[vertex * 2 + 1]! + (local[1] - posedLocal[1]) / response;
    forms[index] = form;
    const result = { ...doc, meshes: doc.meshes.map((m) => (m.id === meshId ? { ...m, forms } : m)) };
    validateDocument(result);
    if (delta) {
        const output = evaluateDocument(result, values).find((m) => m.id === meshId)!.positions;
        const residual = Math.hypot(output[vertex * 2]! - target[0], output[vertex * 2 + 1]! - target[1]);
        if (!Number.isFinite(residual) || residual > 1e-4 * Math.max(1, ...target.map(Math.abs)))
            throw new RangeError('Morph inverse residual exceeded tolerance');
    }
    return result;
}
export interface History<T> {
    past: readonly T[];
    present: T;
    future: readonly T[];
}
export function commit<T>(h: History<T>, next: T): History<T> {
    if (next === h.present)
        return h;
    return { past: [...h.past, h.present].slice(-100), present: next, future: [] };
}
export function undo<T>(h: History<T>): History<T> {
    if (!h.past.length)
        return h;
    return { past: h.past.slice(0, -1), present: h.past.at(-1)!, future: [h.present, ...h.future] };
}
export function redo<T>(h: History<T>): History<T> {
    if (!h.future.length)
        return h;
    return { past: [...h.past, h.present], present: h.future[0]!, future: h.future.slice(1) };
}
