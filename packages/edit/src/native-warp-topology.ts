import { bezierBasis, transformBezierControls, initBezierControls } from './bezier-warp';
import type { EditorKernel } from './kernel';
import type { EditorDocument } from '../../model/src/document';
import type { CascadeForm } from '../../model/src/native-cascade';
import { warpInGrid, warpExtrap } from '../../eval/src/compiled-warp';
export function prepareWarpTopology(doc: EditorDocument, id: string, columns: number, rows: number) {
    if (!Number.isInteger(columns) ||
        !Number.isInteger(rows) ||
        columns < 1 ||
        rows < 1 ||
        columns > 32 ||
        rows > 32)
        throw new RangeError('Warp divisions must be in 1..32');
    const cascade = doc.authoring?.nativeCascade, node = cascade?.deformers.find((n) => n.id === id);
    if (!cascade || !node || node.type !== 'warp')
        throw new RangeError('Missing warp');
    let maxError = 0;
    const sample = (cp: Float32Array, cols: number, r: number, u: number, v: number) => {
        const out = new Float32Array(2);
        if (!warpInGrid(cp, cols, r, !!node.bilinear, u, v, out, 0))
            warpExtrap(cp, cols, r, u, v, out, 0);
        return out;
    };
    const resample = (form: CascadeForm): CascadeForm => {
        const points = form.controlPoints;
        if (!points)
            return { ...form };
        if (points.length !== ((node.columns ?? 1) + 1) * ((node.rows ?? 1) + 1) * 2 ||
            points.some((v) => !Number.isFinite(v)))
            throw new RangeError('Stale control point inventory');
        const old = new Float32Array(points), next = new Float32Array((columns + 1) * (rows + 1) * 2);
        for (let y = 0; y <= rows; y++)
            for (let x = 0; x <= columns; x++)
                next.set(sample(old, node.columns ?? 1, node.rows ?? 1, x / columns, y / rows), (y * (columns + 1) + x) * 2);
        for (let y = 0; y <= 64; y++)
            for (let x = 0; x <= 64; x++) {
                const a = sample(old, node.columns ?? 1, node.rows ?? 1, x / 64, y / 64), b = sample(next, columns, rows, x / 64, y / 64);
                maxError = Math.max(maxError, Math.abs(a[0]! - b[0]!), Math.abs(a[1]! - b[1]!));
            }
        return { ...form, controlPoints: [...next] };
    };
    const next = {
        ...node,
        columns,
        rows,
        grid: { ...node.grid, cells: node.grid.cells.map((c) => ({ ...c, form: resample(c.form) })) },
        ...(node.geometryOverrides?.controlPoints
            ? { geometryOverrides: resample(node.geometryOverrides) }
            : {}),
        ...(node.blendShapes
            ? {
                blendShapes: node.blendShapes.map((b) => ({
                    ...b,
                    forms: b.forms.map((f) => (f ? resample(f) : null)),
                })),
            }
            : {}),
    };
    return {
        maxError,
        cascade: { ...cascade, deformers: cascade.deformers.map((n) => (n.id === id ? next : n)) },
    };
}
export function applyWarpTopology(kernel: EditorKernel, revision: number, id: string, columns: number, rows: number) {
    if (kernel.inspect().revision !== revision)
        throw new RangeError('Document changed');
    const doc = kernel.inspect().document;
    const prepared = prepareWarpTopology(doc, id, columns, rows);
    const authoring = { ...doc.authoring!, nativeCascade: prepared.cascade };
    const before = doc.authoring!.nativeCascade!.deformers.find((n) => n.id === id)!;
    const after = prepared.cascade.deformers.find((n) => n.id === id)!;
    if (authoring.bezierWarps)
        authoring.bezierWarps = authoring.bezierWarps.map((record) => {
            if (record.id !== id)
                return record;
            const points = (warp: typeof before) => (record.blendId
                ? warp.blendShapes?.find((b) => b.id === record.blendId)?.forms[record.cell]
                : warp.grid.cells[record.cell]?.form)?.controlPoints;
            const old = points(before), next = points(after);
            if (!old || !next)
                throw new RangeError('Missing Bezier lattice');
            const state = record.basis === bezierBasis(old)
                ? transformBezierControls(record.state, rows, columns, next, (p) => p)
                : initBezierControls(next, rows, columns, record.state.rows, record.state.columns);
            return { ...record, state, basis: bezierBasis(next) };
        });
    kernel.commitPrepared(revision, { ...doc, authoring }, 'Resample warp');
    return prepared.maxError;
}
