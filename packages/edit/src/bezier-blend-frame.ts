import type { EditorDocument } from '../../model/src/document';
import { blendCascadeForm, activeCascadeBlendKeys } from '../../model/src/cascade-blend';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from '../../eval/src/grid';
import { warpInGrid, warpExtrap } from '../../eval/src/compiled-warp';
import type { Point } from './bezier-warp';
export function bezierBlendFrame(doc: EditorDocument, id: string, parameters: Readonly<Record<string, number>>, blendId?: string, slot = 0) {
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    if (!node || node.type !== 'warp')
        throw new RangeError('Missing warp');
    const defaults = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue])), values = { ...defaults, ...parameters };
    const grid = createGrid(node.grid.axes), ordered = Array(node.grid.cells.length);
    for (const cell of node.grid.cells) {
        let index = 0, stride = 1;
        for (let i = 0; i < cell.coordinate.length; i++) {
            index += cell.coordinate[i]! * stride;
            stride *= node.grid.axes[i]!.keys.length;
        }
        ordered[index] = new Float32Array(cell.form.controlPoints!);
    }
    const base = samplePositions(grid, ordered, values)!;
    const full = blendCascadeForm(node, { controlPoints: [...base] }, values, defaults).controlPoints!;
    const blend = blendId ? node.blendShapes?.find((b) => b.id === blendId) : undefined;
    const weight = blend
        ? (activeCascadeBlendKeys(blend, values[blend.parameterId]!, values).find((k) => k.index === slot)?.weight ?? 0)
        : 1;
    const authored = blend ? blend.forms[slot]?.controlPoints : base;
    if (!authored || weight <= 1e-6)
        throw new RangeError('目标附加形没有有效贡献');
    const offset = Float32Array.from(full, (v, i) => v - weight * authored[i]!);
    const delta = (u: number, v: number): Point => {
        const out = new Float32Array(2);
        if (!warpInGrid(offset, node.columns!, node.rows!, !!node.bilinear, u, v, out, 0))
            warpExtrap(offset, node.columns!, node.rows!, u, v, out, 0);
        return [out[0]!, out[1]!];
    };
    return {
        weight,
        visiblePoints: full,
        toVisible: (p: Point, u: number, v: number): Point => {
            const d = delta(u, v);
            return [p[0] * weight + d[0], p[1] * weight + d[1]];
        },
        toAuthored: (p: Point, u: number, v: number): Point => {
            const d = delta(u, v);
            return [(p[0] - d[0]) / weight, (p[1] - d[1]) / weight];
        },
    };
}
