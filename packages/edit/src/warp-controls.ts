import type { AuthoringData } from '../../model/src/authoring';
import type { NativeCascade } from '../../model/src/native-cascade';
import { bezierBasis, initBezierControls, type BezierWarpState } from './bezier-warp';
import { defaultWarpPlacement } from './deformer-placement';
export type WarpEditLevels = 'points' | 'bezier' | 'both';
export function warpControls(records: AuthoringData['bezierWarps'], node: NativeCascade['deformers'][number], cell: number, blendId?: string, levels?: WarpEditLevels): {
    levels: WarpEditLevels;
    bezier?: BezierWarpState;
} | undefined {
    if (node.type !== 'warp')
        return;
    const form = blendId
        ? node.blendShapes?.find((b) => b.id === blendId)?.forms[cell]
        : node.grid.cells[cell]?.form;
    const points = form?.controlPoints;
    if (!points)
        return;
    const record = records?.find((r) => r.id === node.id && r.cell === cell && r.blendId === blendId);
    const saved = record?.basis === bezierBasis(points) ? record?.state : undefined;
    const selected = levels ?? (saved ? 'bezier' : 'points');
    if (selected === 'points')
        return { levels: selected };
    const divisions = record?.state ??
        records?.filter((r) => r.id === node.id).at(-1)?.state ??
        defaultWarpPlacement.bezier;
    return {
        levels: selected,
        bezier: saved ??
            initBezierControls(points, node.rows!, node.columns!, divisions.rows, divisions.columns),
    };
}
