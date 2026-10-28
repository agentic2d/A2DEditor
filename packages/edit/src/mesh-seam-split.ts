import { validateDocument, type EditorDocument } from '../../model/src/document';
import { splitMeshEdge } from './mesh-topology';
export function splitMeshSeam(document: EditorDocument, glueId: string, first: number, second: number, t = 0.5, weightPolicy: 'constant' | 'interpolate-authored' | 'exact' = 'constant'): EditorDocument {
    validateDocument(document);
    const glue = document.authoring?.glues?.find((g) => g.id === glueId);
    if (!glue || glue.meshA === glue.meshB)
        throw new RangeError('Missing or same-mesh seam');
    if (!Number.isInteger(first) || !Number.isInteger(second) || first === second)
        throw new RangeError('Invalid seam pair indices');
    const p = glue.pairs[first], q = glue.pairs[second];
    if (!p || !q || p.a === q.a || p.b === q.b)
        throw new RangeError('Invalid seam endpoints');
    if (glue.pairs.length >= 4096)
        throw new RangeError('Seam pair budget exceeded');
    if (!['constant', 'interpolate-authored', 'exact'].includes(weightPolicy))
        throw new RangeError('Unsupported seam weight policy');
    if (weightPolicy === 'constant' && (p.weightA !== q.weightA || p.weightB !== q.weightB))
        throw new RangeError('Unsupported nonlinear seam weight mix');
    if (weightPolicy === 'exact') {
        const ma = document.meshes.find((m) => m.id === glue.meshA)!;
        const mb = document.meshes.find((m) => m.id === glue.meshB)!;
        const authoring = document.authoring;
        if (ma.parentId !== mb.parentId ||
            JSON.stringify(ma.grid) !== JSON.stringify(mb.grid) ||
            authoring?.nativeCascade ||
            authoring?.skins?.length ||
            authoring?.bones?.length ||
            authoring?.warps?.length ||
            authoring?.objectBlendShapes?.some((s) => s.target.kind === 'mesh') ||
            authoring?.objectChannelOverrides?.some((s) => s.target.kind === 'mesh') ||
            authoring?.glues?.some((g) => g.id !== glue.id && [g.meshA, g.meshB].some((id) => id === ma.id || id === mb.id)))
            throw new RangeError('Exact seam requires a shared affine pipeline and unmodified matching grids');
        for (let f = 0; f < ma.forms.length; f++) {
            for (let c = 0; c < 2; c++) {
                if (mb.forms[f]![p.b * 2 + c]! - ma.forms[f]![p.a * 2 + c]! !==
                    mb.forms[f]![q.b * 2 + c]! - ma.forms[f]![q.a * 2 + c]!)
                    throw new RangeError('Exact seam requires equal endpoint displacement in every form');
            }
        }
    }
    const a = document.meshes.find((m) => m.id === glue.meshA)!.forms[0]!.length / 2;
    const b = document.meshes.find((m) => m.id === glue.meshB)!.forms[0]!.length / 2;
    const left = splitMeshEdge(document, glue.meshA, p.a, q.a, t, 'preserve');
    const both = splitMeshEdge(left, glue.meshB, p.b, q.b, t, 'preserve');
    const result = {
        ...both,
        authoring: {
            ...both.authoring!,
            glues: both.authoring!.glues!.map((g) => g.id === glueId
                ? {
                    ...g,
                    pairs: [
                        ...g.pairs,
                        {
                            a,
                            b,
                            weightA: p.weightA + (q.weightA - p.weightA) * t,
                            weightB: p.weightB + (q.weightB - p.weightB) * t,
                        },
                    ],
                }
                : g),
        },
    };
    validateDocument(result);
    return result;
}
