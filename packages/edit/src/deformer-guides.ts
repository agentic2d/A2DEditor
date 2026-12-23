import type { EditorDocument } from '../../model/src/document';
import type { NativeCascade } from '../../model/src/native-cascade';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigNodes } from '../../eval/src/native-rig-geometry';
import { buildDeformerCascade } from '../../eval/src/deformer-cascade';
import { defaultHandleLength, rotationGuideFrame, rotationTip } from './rotation-guide-frame';
type Point = readonly [
    number,
    number
];
type Guide = {
    id: string;
    kind: 'warp' | 'rotation';
    outline: Point[];
    lattice: Point[][];
    area: number;
};
export function visibleCanvasGuideIds(rig: NativeCascade, selection: readonly string[], showAll: boolean) {
    const byId = new Map(rig.deformers.map((n) => [n.id, n]));
    const ids = new Set<string>();
    if (showAll || !selection.length) {
        for (const node of rig.deformers) {
            const parent = node.parentId ? byId.get(node.parentId) : undefined;
            if (showAll || !parent || parent.type !== node.type || parent.visible === false)
                ids.add(node.id);
        }
    }
    else {
        const bindings = new Map(rig.bindings.map((b) => [b.meshId, b.parentId]));
        for (const selected of selection) {
            let id = byId.has(selected) ? selected : bindings.get(selected);
            while (id && !ids.has(id)) {
                ids.add(id);
                id = byId.get(id)?.parentId;
            }
        }
    }
    for (const id of ids)
        if (byId.get(id)?.visible === false)
            ids.delete(id);
    return ids;
}
export function deformerGuides(doc: EditorDocument, pose: Readonly<Record<string, number>>, selection: readonly string[], showAll: boolean): Guide[] {
    const rig = doc.authoring?.nativeCascade;
    if (!rig)
        return [];
    const ids = visibleCanvasGuideIds(rig, selection, showAll);
    if (!ids.size)
        return [];
    const { nodes } = evaluateNativeRigNodes(documentCascadeRig(doc, pose, false)!, pose);
    const worlds = buildDeformerCascade(nodes);
    const guides: Guide[] = [];
    for (const [index, node] of nodes.entries()) {
        if (!ids.has(node.id))
            continue;
        const parent = node.parentId ? worlds.get(node.parentId) : undefined;
        if (node.type === 'rotation') {
            const { ox, oy, angleDegrees, scale } = node.transform;
            const origin = [ox, oy] as const;
            const frame = rotationGuideFrame(origin, parent);
            const length = rig.deformers[index]!.handleLength ?? defaultHandleLength;
            const tip = frame.toScreen(rotationTip(origin, angleDegrees, length * scale));
            guides.push({
                id: node.id,
                kind: node.type,
                outline: [frame.pivot, tip],
                lattice: [],
                area: Infinity,
            });
            continue;
        }
        const { cols, rows, controlPoints: cp } = node;
        const points: Point[] = [];
        let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
        for (let i = 0; i < cp.length; i += 2) {
            const [x, y] = parent?.apply(cp[i]!, cp[i + 1]!) ?? [cp[i]!, cp[i + 1]!];
            points.push([x, -y]);
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
        }
        const at = (r: number, c: number) => points[r * (cols + 1) + c]!;
        const outline: Point[] = [];
        for (let c = 0; c < cols; c++)
            outline.push(at(0, c));
        for (let r = 0; r < rows; r++)
            outline.push(at(r, cols));
        for (let c = cols; c > 0; c--)
            outline.push(at(rows, c));
        for (let r = rows; r > 0; r--)
            outline.push(at(r, 0));
        outline.push(at(0, 0));
        const lattice: Point[][] = [];
        if (selection.includes(node.id)) {
            for (let r = 1; r < rows; r++)
                lattice.push(Array.from({ length: cols + 1 }, (_, c) => at(r, c)));
            for (let c = 1; c < cols; c++)
                lattice.push(Array.from({ length: rows + 1 }, (_, r) => at(r, c)));
        }
        guides.push({
            id: node.id,
            kind: node.type,
            outline,
            lattice,
            area: (right - left) * (bottom - top),
        });
    }
    return guides.reverse().sort((a, b) => b.area - a.area);
}
