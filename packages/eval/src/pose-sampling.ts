import type { KeyformGrid } from '../../model/src/grid-compaction';
import { cellsByLinearIndex, type ParameterValue } from './channel-sampling';
import { gridCorners } from './grid';
export { cellsByLinearIndex } from './channel-sampling';
export interface MeshDeltaForm {
    readonly positionDeltas: Float32Array;
}
export interface WarpLatticeForm {
    readonly controlPoints: Float32Array;
}
export interface RotationPivotForm {
    readonly originX: number;
    readonly originY: number;
    readonly angle: number;
    readonly scale: number;
}
export interface PoseDrawable {
    readonly mesh: {
        readonly positions: Float32Array;
    };
    readonly geometryGrid?: KeyformGrid<MeshDeltaForm> | null;
}
export function meshGridDefaultDeltas(drawable: PoseDrawable, value: ParameterValue): Float32Array | null {
    const grid = drawable.geometryGrid;
    if (!grid)
        return null;
    const corners = gridCorners({ axes: grid.axes, cellCount: 0 }, Object.fromEntries(grid.axes.map((a) => [a.parameterId, value(a.parameterId)])));
    if (!corners)
        return null;
    const out = new Float32Array(grid.cells[0]?.form.positionDeltas.length ?? 0);
    const cells = cellsByLinearIndex(grid);
    for (const corner of corners) {
        const form = cells.get(corner.linearIndex)?.form;
        if (!form)
            continue;
        for (let i = 0; i < out.length; i++)
            out[i] = out[i]! + corner.weight * form.positionDeltas[i]!;
    }
    return out;
}
export function drawablePositionsAt(drawable: PoseDrawable, value: ParameterValue): Float32Array | null {
    const delta = meshGridDefaultDeltas(drawable, value);
    if (drawable.geometryGrid && delta === null)
        return null;
    const out = drawable.mesh.positions.slice();
    if (delta)
        for (let i = 0; i < out.length; i++)
            out[i] = out[i]! + (delta[i] ?? 0);
    return out;
}
export function warpControlPointsAt(grid: KeyformGrid<WarpLatticeForm> | null | undefined, value: ParameterValue): Float32Array | null {
    if (!grid)
        return null;
    const corners = gridCorners({ axes: grid.axes, cellCount: 0 }, Object.fromEntries(grid.axes.map((a) => [a.parameterId, value(a.parameterId)])));
    if (!corners)
        return null;
    const cells = cellsByLinearIndex(grid);
    let out: Float32Array | null = null;
    for (const corner of corners) {
        const form = cells.get(corner.linearIndex)?.form;
        if (!form)
            continue;
        out ??= new Float32Array(form.controlPoints.length);
        for (let i = 0; i < out.length; i++)
            out[i] = out[i]! + corner.weight * form.controlPoints[i]!;
    }
    return out;
}
export function rotationFormAt(grid: KeyformGrid<RotationPivotForm> | null | undefined, value: ParameterValue): RotationPivotForm | null {
    if (!grid)
        return null;
    const corners = gridCorners({ axes: grid.axes, cellCount: 0 }, Object.fromEntries(grid.axes.map((a) => [a.parameterId, value(a.parameterId)])));
    if (!corners)
        return null;
    const cells = cellsByLinearIndex(grid);
    let originX = 0, originY = 0, angle = 0, scale = 0, resolved = false;
    for (const corner of corners) {
        const form = cells.get(corner.linearIndex)?.form;
        if (!form)
            continue;
        resolved = true;
        originX += corner.weight * form.originX;
        originY += corner.weight * form.originY;
        angle += corner.weight * form.angle;
        scale += corner.weight * form.scale;
    }
    return resolved ? { originX, originY, angle, scale } : null;
}
