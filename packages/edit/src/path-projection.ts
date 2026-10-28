import { evaluateDocument } from '../../eval/src/document';
import type { EditorDocument } from '../../model/src/document';
import type { DeformPathPoint } from '../../model/src/deform-path';
import type { SessionSnapshot } from './session';
import { exact, number, object } from './commands/schema';
import { screenToCanvas } from './pick';
export function projectPathPoints(document: EditorDocument, drawableId: string, points: unknown, viewport: unknown, session: SessionSnapshot): DeformPathPoint[] {
    exact(viewport, ['left', 'top', 'width', 'height']);
    const rect = {
        left: number(viewport.left),
        top: number(viewport.top),
        width: number(viewport.width),
        height: number(viewport.height),
    };
    if (!Array.isArray(points) || points.length < 2 || points.length > 128)
        throw new RangeError('Expected 2–128 screen points');
    const mesh = evaluateDocument(document, session.parameters).find((m) => m.id === drawableId);
    if (!mesh)
        throw new RangeError('Unknown path mesh');
    if (mesh.indices.length * points.length > 3000000)
        throw new RangeError('Path projection budget exceeded');
    return points.map((p) => {
        if (!object(p))
            throw new RangeError('Expected screen point');
        exact(p, ['x', 'y', 'corner']);
        if (typeof p.corner !== 'boolean')
            throw new RangeError('Expected corner boolean');
        const canvas = screenToCanvas(rect, number(p.x), number(p.y));
        const x = (canvas[0] - session.view.pan[0]) / session.view.zoom;
        const y = (canvas[1] - session.view.pan[1]) / session.view.zoom;
        let best: DeformPathPoint | undefined, score = Infinity;
        for (let i = 0; i < mesh.indices.length; i += 3) {
            const a = mesh.indices[i]!, b = mesh.indices[i + 1]!, c = mesh.indices[i + 2]!;
            const ax = mesh.positions[a * 2]!, ay = mesh.positions[a * 2 + 1]!;
            const bx = mesh.positions[b * 2]!, by = mesh.positions[b * 2 + 1]!;
            const cx = mesh.positions[c * 2]!, cy = mesh.positions[c * 2 + 1]!;
            const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
            if (Math.abs(det) < 1e-12)
                continue;
            const wa = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det;
            const wb = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det;
            const wc = 1 - wa - wb;
            const outside = Math.max(0, -wa) + Math.max(0, -wb) + Math.max(0, -wc);
            if (outside < score) {
                score = outside;
                best = { a, b, c, wa, wb, wc, corner: p.corner };
            }
            if (outside === 0)
                break;
        }
        if (!best)
            throw new RangeError('A non-degenerate triangle is required to attach a path');
        return best;
    });
}
