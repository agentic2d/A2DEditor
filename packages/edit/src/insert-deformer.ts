import { evaluateDocument } from '../../eval/src/document';
import type { DeformerWorld } from '../../eval/src/deformer-cascade';
import type { EditorDocument } from '../../model/src/document';
import type { NativeCascade, CascadeForm } from '../../model/src/native-cascade';
import { bezierBasis, transformBezierControls } from './bezier-warp';
import { placementFrames, placementLocal, type Point } from './deformer-placement';
import { rotationGuideFrame } from './rotation-guide-frame';
type Node = NativeCascade['deformers'][number];
type Pose = Readonly<Record<string, number>>;
function inheritedAngle(origin: Point, parent?: DeformerWorld) {
    const guide = rotationGuideFrame(origin, parent);
    const [x, y] = guide.toScreen([origin[0], origin[1] + 1]);
    return (Math.atan2(guide.pivot[1] - y, x - guide.pivot[0]) * 180) / Math.PI;
}
export function insertDeformer(doc: EditorDocument, cascade: NativeCascade, above: {
    id: string;
    pose: Pose;
}): EditorDocument {
    const added = cascade.deformers.at(-1)!;
    const child = cascade.deformers.find((n) => n.id === above.id);
    if (!child || child === added || child.parentId !== added.parentId)
        throw new RangeError('Invalid deformer insertion');
    const { grid, type } = child;
    const frames = placementFrames(doc, cascade, above.pose);
    const sample = frames.forGrid(grid.axes);
    function conversion({ previous: old, placed: next }: typeof frames.active) {
        function point(p: Point): Point {
            if (!old && added.type === 'warp') {
                const cp = added.grid.cells[0]!.form.controlPoints!;
                return [(p[0] - cp[0]!) / (cp.at(-2)! - cp[0]!), (p[1] - cp[1]!) / (cp.at(-1)! - cp[1]!)];
            }
            const target = old?.apply(...p) ?? p;
            return placementLocal(next, target, p);
        }
        function form(value: CascadeForm, override = false): CascadeForm {
            if (type === 'warp' && value.controlPoints) {
                const controlPoints: number[] = [];
                for (let i = 0; i < value.controlPoints.length; i += 2) {
                    controlPoints.push(...point([value.controlPoints[i]!, value.controlPoints[i + 1]!]));
                }
                return { ...value, controlPoints };
            }
            if (type !== 'rotation' || (override && !value.origin))
                return value;
            const origin = [value.origin?.[0] ?? 0, value.origin?.[1] ?? 0] as const;
            const mapped = point(origin);
            const result = { ...value, origin: mapped };
            if (old?.type === 'warp' && (!override || value.angleDegrees !== undefined)) {
                const difference = inheritedAngle(origin, old) - inheritedAngle(mapped, next) + (added.baseAngle ?? 0);
                const change = difference - 360 * Math.round(difference / 360);
                if (Math.abs(change) > 1e-5)
                    result.angleDegrees = (value.angleDegrees ?? 0) + change;
            }
            return result;
        }
        return { form, point };
    }
    const active = conversion(frames.active);
    const reference = child.blendShapes?.length ? conversion(sample('default')) : active;
    function atCell(index: number) {
        return conversion(sample(grid.cells[index]!.coordinate));
    }
    const remapped: Node = {
        ...child,
        parentId: added.id,
        grid: {
            ...child.grid,
            cells: child.grid.cells.map((cell, i) => ({ ...cell, form: atCell(i).form(cell.form) })),
        },
    };
    if (child.type === 'rotation' && added.type === 'rotation')
        remapped.baseAngle = (child.baseAngle ?? 0) - (added.baseAngle ?? 0);
    if (child.geometryOverrides)
        remapped.geometryOverrides = active.form(child.geometryOverrides, true);
    if (child.blendShapes)
        remapped.blendShapes = child.blendShapes.map((binding) => ({
            ...binding,
            forms: binding.forms.map((form) => (form ? reference.form(form) : null)),
        }));
    cascade.deformers = cascade.deformers.map((n) => (n === child ? remapped : n));
    const authoring = { ...doc.authoring!, nativeCascade: cascade };
    if (authoring.bezierWarps)
        authoring.bezierWarps = authoring.bezierWarps.map((record) => {
            if (record.id !== child.id)
                return record;
            const form = record.blendId
                ? remapped.blendShapes?.find((b) => b.id === record.blendId)?.forms[record.cell]
                : remapped.grid.cells[record.cell]?.form;
            const points = form?.controlPoints;
            if (!points)
                throw new RangeError('Invalid deformer insertion');
            const frame = record.blendId ? reference : atCell(record.cell);
            const state = transformBezierControls(record.state, child.rows!, child.columns!, points, frame.point);
            return { ...record, state, basis: bezierBasis(points) };
        });
    const result = { ...doc, authoring };
    const previous = evaluateDocument(doc, above.pose);
    const after = new Map(evaluateDocument(result, above.pose).map((m) => [m.id, m.positions]));
    for (const mesh of previous) {
        const points = after.get(mesh.id);
        if (!points ||
            points.length !== mesh.positions.length ||
            points.some((v, i) => !(Math.abs(v - mesh.positions[i]!) <= 0.0001)))
            throw new RangeError('Cannot preserve deformer pose');
    }
    return result;
}
