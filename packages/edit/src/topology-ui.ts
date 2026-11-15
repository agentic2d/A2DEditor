import type { EditorDocument } from '../../model/src/document';
import type { MeshElement } from './mesh-selection-topology';
import { uniqueEdges } from './mesh-selection-topology';
import { hitTriangles, pickVertex, screenToCanvas } from './pick';
export interface TopologySelection {
    meshId: string;
    elements: readonly MeshElement[];
}
export function pickMeshElement(positions: Float32Array, indices: Uint16Array, mode: string, rect: {
    left: number;
    top: number;
    width: number;
    height: number;
}, x: number, y: number): MeshElement | null {
    if (mode === 'topology-vertex') {
        const index = pickVertex(positions, rect, x, y);
        return index === null ? null : { kind: 'Vertex', index };
    }
    const point = screenToCanvas(rect, x, y);
    if (mode === 'topology-face') {
        for (let i = indices.length / 3 - 1; i >= 0; i--)
            if (hitTriangles(positions, indices.slice(i * 3, i * 3 + 3), point))
                return { kind: 'Face', triangleIndex: i };
        return null;
    }
    let result: MeshElement | null = null, best = 9 * 9;
    for (const edge of uniqueEdges(indices)) {
        const a = edge.endpointLow * 2, b = edge.endpointHigh * 2;
        const ax = rect.left + ((positions[a]! + 1) * rect.width) / 2, ay = rect.top + ((1 - positions[a + 1]!) * rect.height) / 2;
        const bx = rect.left + ((positions[b]! + 1) * rect.width) / 2, by = rect.top + ((1 - positions[b + 1]!) * rect.height) / 2;
        const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const d = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2;
        if (d <= best) {
            best = d;
            result = edge;
        }
    }
    return result;
}
export function topologyImpact(doc: EditorDocument, meshIds: readonly string[]): string[] {
    const a = doc.authoring, ids = new Set(meshIds);
    return [
        `来源映射：跨全部 ${doc.meshes.filter((m) => ids.has(m.id)).reduce((n, m) => n + m.forms.length, 0)} 个形状同步重映射`,
        `Glue：${a?.glues?.filter((g) => ids.has(g.meshA) || ids.has(g.meshB)).length ?? 0}`,
        `Skin：${a?.skins?.filter((s) => ids.has(s.meshId)).length ?? 0}`,
        'Morph：来源映射依赖由内核保护，拒绝不支持的修改',
        'Pending／原生绑定及其他依赖由内核校验；不支持的组合拒绝提交',
    ];
}
