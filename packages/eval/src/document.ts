import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { resolveObjectBlendDeltas } from './object-blend';
import { evaluateDocumentCascade } from './document-cascade';
import { applyDeformation } from './deformation';
import { evaluateAppearance } from './appearance';
import { boneMatrices, skinMatrix } from './skeleton';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import { samplePositions } from './grid';
import { rotationXform, type RotationXform } from './rotation';
import { inverse, apply, compose, IDENTITY, type Affine } from '../../model/src/transform';
export interface EvaluatedMesh {
    id: string;
    positions: Float32Array;
    indices: Uint16Array;
    chain: readonly RotationXform[];
    vertexTransforms: readonly Affine[];
}
export function evaluateDocument(doc: EditorDocument, input: Readonly<Record<string, number>>): EvaluatedMesh[] {
    validateDocument(doc);
    const values: Record<string, number> = {};
    for (const p of doc.parameters) {
        const v = input[p.id] ?? p.defaultValue;
        if (!Number.isFinite(v))
            throw new RangeError('Invalid parameter input');
        values[p.id] = Math.fround(Math.min(p.max, Math.max(p.min, v)));
    }
    const matrices = boneMatrices(doc, values);
    const rotations = new Map(doc.rotations.map((n) => [n.id, n]));
    const evaluated = [...doc.meshes]
        .sort((a, b) => evaluateAppearance(doc, a.id, values).drawOrder -
        evaluateAppearance(doc, b.id, values).drawOrder)
        .flatMap((mesh) => {
        const pending = objectChannelOverrides(doc, { kind: 'mesh', id: mesh.id })?.positions;
        const positions = pending
            ? Float32Array.from(pending)
            : samplePositions(mesh.grid, mesh.forms, values);
        if (!positions)
            return [];
        const delta = resolveObjectBlendDeltas(doc, { kind: 'mesh', id: mesh.id }, values).positions;
        if (delta)
            for (let i = 0; i < positions.length; i++)
                positions[i] = positions[i]! + delta[i]!;
        const chain: RotationXform[] = [];
        let id = mesh.parentId;
        while (id !== null) {
            const n = rotations.get(id)!;
            chain.push(rotationXform({
                ...n.transform,
                angleDegrees: Math.fround(n.transform.angleDegrees +
                    Math.fround((n.angleParameterId === null ? 0 : values[n.angleParameterId]!) *
                        n.degreesPerUnit)),
            }));
            id = n.parentId;
        }
        let base: Affine = IDENTITY;
        for (const m of chain)
            base = compose([m.c12, m.c14, m.c15, m.c13, m.ox, m.oy], base);
        const vertexTransforms: Affine[] = [];
        for (let i = 0; i < positions.length; i += 2) {
            const transform = compose(skinMatrix(doc, mesh.id, i / 2, matrices, values), base);
            vertexTransforms.push(transform);
            const p = apply(transform, positions[i]!, positions[i + 1]!);
            positions[i] = p[0];
            positions[i + 1] = p[1];
        }
        if (positions.some((v) => !Number.isFinite(v)))
            throw new RangeError('Deformation overflow');
        return [{ id: mesh.id, positions, indices: mesh.indices, chain, vertexTransforms }];
    });
    const native = evaluateDocumentCascade(doc, values);
    for (const mesh of evaluated) {
        const replacement = native.find((m) => m.id === mesh.id);
        if (replacement)
            mesh.positions = replacement.positions;
    }
    applyDeformation(doc, evaluated, values);
    return evaluated;
}
export function canvasToLocal(chain: readonly RotationXform[], point: readonly [
    number,
    number
]): readonly [
    number,
    number
] {
    let p = point;
    for (let i = chain.length - 1; i >= 0; i--) {
        const m = chain[i]!;
        const affine: Affine = [m.c12, m.c14, m.c15, m.c13, m.ox, m.oy];
        p = apply(inverse(affine), ...p);
    }
    return p;
}
