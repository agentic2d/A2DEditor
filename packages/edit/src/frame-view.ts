import type { EvaluatedMesh } from '../../eval/src/document';
import { posedSkeletonGeometry } from '../../eval/src/skeleton-posed';
import type { EditorDocument } from '../../model/src/document';
import { deformerGuides } from './deformer-guides';
import { coveredVertexIndices } from './mesh-selection-topology';
import type { SessionSnapshot } from './session';
type View = SessionSnapshot['view'];
type Point = readonly [
    number,
    number
];
type Bounds = {
    left: number;
    right: number;
    bottom: number;
    top: number;
};
type Size = {
    width: number;
    height: number;
};
export const resetView: View = { zoom: 1, pan: [0, 0] };
export const clampZoom = (zoom: number) => Math.max(0.05, Math.min(64, zoom));
function extent() {
    let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
    const point = (x: number, y: number) => {
        if (!Number.isFinite(x) || !Number.isFinite(y))
            return;
        left = Math.min(left, x);
        right = Math.max(right, x);
        bottom = Math.min(bottom, y);
        top = Math.max(top, y);
    };
    function mesh(m: EvaluatedMesh) {
        for (let i = 0; i < m.positions.length; i += 2)
            point(m.positions[i]!, m.positions[i + 1]!);
    }
    return {
        point,
        mesh,
        bounds: (): Bounds | null => (left === Infinity ? null : { left, right, bottom, top }),
    };
}
function centered(box: Bounds, zoom: number): View {
    const x = (box.left + box.right) / 2, y = (box.top + box.bottom) / 2;
    return { zoom, pan: [-x * zoom, -y * zoom] };
}
export function fitModel(meshes: readonly EvaluatedMesh[]): View {
    const all = extent();
    meshes.forEach(all.mesh);
    const box = all.bounds();
    if (!box)
        return resetView;
    const size = Math.max(box.right - box.left, box.top - box.bottom);
    return centered(box, size > 1e-8 ? clampZoom(1.8 / size) : 1);
}
export function zoomAbout(view: View, next: number, anchor: Point = [0, 0]): View {
    const zoom = clampZoom(next), ratio = zoom / view.zoom;
    return {
        zoom,
        pan: [
            anchor[0] + (view.pan[0] - anchor[0]) * ratio,
            anchor[1] + (view.pan[1] - anchor[1]) * ratio,
        ],
    };
}
function selectedBounds(doc: EditorDocument, meshes: readonly EvaluatedMesh[], state: SessionSnapshot) {
    const selected = new Set(state.selection);
    const target = extent();
    for (const m of meshes) {
        const vertex = state.vertex?.meshId === m.id ? state.vertex.index : null;
        const topology = state.topology?.meshId === m.id ? state.topology.elements : undefined;
        if (vertex !== null)
            target.point(m.positions[2 * vertex]!, m.positions[2 * vertex + 1]!);
        else if (topology?.length)
            for (const i of coveredVertexIndices(topology, m.indices))
                target.point(m.positions[2 * i]!, m.positions[2 * i + 1]!);
        else if (selected.has(m.id))
            target.mesh(m);
    }
    const rig = doc.authoring?.nativeCascade;
    if (rig?.deformers.some((n) => selected.has(n.id))) {
        for (const guide of deformerGuides(doc, state.parameters, state.selection, false)) {
            if (!selected.has(guide.id))
                continue;
            for (const point of guide.outline)
                target.point(...point);
            for (const line of guide.lattice)
                for (const point of line)
                    target.point(...point);
        }
    }
    if (doc.authoring?.bones.some((b) => selected.has(b.id))) {
        for (const bone of posedSkeletonGeometry(doc, state.parameters)) {
            if (!selected.has(bone.id))
                continue;
            target.point(...bone.head);
            target.point(...bone.tail);
        }
    }
    if (doc.authoring?.parts?.some((part) => selected.has(part.id))) {
        const parents = new Map(doc.authoring.parts.map((n) => [n.id, n.parentId]));
        const parts = new Map(doc.authoring.appearances?.map((n) => [n.meshId, n.partId]));
        for (const m of meshes) {
            let id = parts.get(m.id);
            while (id && !selected.has(id))
                id = parents.get(id);
            if (id)
                target.mesh(m);
        }
    }
    return target.bounds();
}
export function frameSelection(doc: EditorDocument, meshes: readonly EvaluatedMesh[], state: SessionSnapshot, size: Size): View {
    const box = selectedBounds(doc, meshes, state);
    if (!box)
        return fitModel(meshes);
    const side = Math.min(size.width, size.height);
    if (side <= 0 || !Number.isFinite(side))
        return state.view;
    const pixels = (side * state.view.zoom) / 2;
    const factor = (span: number, limit: number, margin: number) => Math.max(50, limit - Math.min(margin, limit * 0.25)) / Math.max(30, span * pixels);
    const zoom = clampZoom(state.view.zoom *
        Math.min(factor(box.right - box.left, size.width, 120), factor(box.top - box.bottom, size.height, 140)));
    return centered(box, zoom);
}
