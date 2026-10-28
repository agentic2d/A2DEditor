import type { EditorDocument } from './document';
export interface DeformPathPoint {
    a: number;
    b: number;
    c: number;
    wa: number;
    wb: number;
    wc: number;
    corner: boolean;
}
export interface DeformPath {
    id: string;
    drawableId: string;
    points: readonly DeformPathPoint[];
    width: number;
    hardness: number;
    closed: boolean;
    editLevel: 2 | 3;
}
export function validateDeformPaths(doc: EditorDocument): void {
    const paths = doc.deformPaths ?? [];
    if (!Array.isArray(paths) || paths.length > 4096)
        throw new RangeError('Path budget');
    const ids = new Set<string>();
    for (const p of paths) {
        const mesh = doc.meshes.find((m) => m.id === p.drawableId);
        if (!mesh ||
            !p.id?.trim() ||
            ids.has(p.id) ||
            Object.keys(p).sort().join() !== 'closed,drawableId,editLevel,hardness,id,points,width' ||
            !Number.isFinite(p.width) ||
            p.width < 0 ||
            !Number.isFinite(p.hardness) ||
            p.hardness < 0 ||
            p.hardness > 100 ||
            ![2, 3].includes(p.editLevel) ||
            typeof p.closed !== 'boolean' ||
            !Array.isArray(p.points) ||
            p.points.length < (p.closed ? 3 : 2) ||
            p.points.length > 128)
            throw new RangeError('Invalid deform path');
        ids.add(p.id);
        for (const h of p.points) {
            if (Object.keys(h).sort().join() !== 'a,b,c,corner,wa,wb,wc' ||
                typeof h.corner !== 'boolean' ||
                ![h.a, h.b, h.c].every((i) => Number.isInteger(i) && i >= 0 && i < mesh.forms[0]!.length / 2) ||
                ![h.wa, h.wb, h.wc].every(Number.isFinite) ||
                Math.abs(h.wa + h.wb + h.wc - 1) >= 0.001)
                throw new RangeError('Invalid path binding');
            let triangle = false;
            for (let i = 0; i < mesh.indices.length; i += 3)
                if (mesh.indices[i] === h.a && mesh.indices[i + 1] === h.b && mesh.indices[i + 2] === h.c)
                    triangle = true;
            if (!triangle)
                throw new RangeError('Path binding must reference a mesh triangle');
        }
    }
}
