import { objectBlendGlueIntensity } from './object-blend';
import type { EditorDocument } from '../../model/src/document';
import { evaluateDocument } from './document';
export function inverseGlueTarget(doc: EditorDocument, values: Readonly<Record<string, number>>, meshId: string, vertex: number, target: readonly [
    number,
    number
]) {
    const glues = doc.authoring?.glues ?? [];
    if (!glues.some((g) => g.meshA === meshId || g.meshB === meshId))
        return null;
    const derivative = new Map(doc.meshes.map((m) => [m.id, new Float64Array(m.forms[0]!.length / 2)]));
    derivative.get(meshId)![vertex] = 1;
    for (const glue of glues) {
        const a = derivative.get(glue.meshA)!, b = derivative.get(glue.meshB)!;
        for (const p of glue.pairs) {
            const av = a[p.a]!, bv = b[p.b]!, wa = p.weightA * objectBlendGlueIntensity(doc, glue.id, values), wb = p.weightB * objectBlendGlueIntensity(doc, glue.id, values);
            a[p.a] = av + (bv - av) * wa;
            b[p.b] = bv + (av - bv) * wb;
        }
    }
    const gain = derivative.get(meshId)![vertex]!;
    if (!Number.isFinite(gain) || Math.abs(gain) < 1e-8)
        throw new RangeError('Glue target is singular for selected vertex; edit coupled vertices');
    const final = evaluateDocument(doc, values).find((m) => m.id === meshId)!.positions;
    const without = {
        ...doc,
        authoring: {
            ...doc.authoring!,
            glues: [],
            objectChannelOverrides: doc.authoring?.objectChannelOverrides?.filter((v) => v.target.kind !== 'glue'),
            objectBlendShapes: doc.authoring?.objectBlendShapes?.filter((s) => s.target.kind !== 'glue'),
        },
    };
    const before = evaluateDocument(without, values).find((m) => m.id === meshId)!.positions;
    return {
        document: without,
        target: [
            before[vertex * 2]! + (target[0] - final[vertex * 2]!) / gain,
            before[vertex * 2 + 1]! + (target[1] - final[vertex * 2 + 1]!) / gain,
        ] as const,
        gain,
    };
}
