import type { EditorDocument } from '../../model/src/document';
import type { SessionSnapshot } from './session';
import { buildVertexAdjacency, connectedVertices, coveredVertexIndices, uniqueEdges, type MeshElement, } from './mesh-selection-topology';
export type SelectionAction = 'all' | 'none' | 'invert' | 'linked';
const identity = (e: MeshElement) => e.kind === 'Vertex'
    ? e.index
    : e.kind === 'Face'
        ? e.triangleIndex
        : e.endpointLow + ':' + e.endpointHigh;
export function toolSelection(doc: EditorDocument, state: Pick<SessionSnapshot, 'tool' | 'selection' | 'topology'>, visibleIds: readonly string[], action: SelectionAction) {
    if (!state.tool.startsWith('topology-')) {
        const selected = new Set(state.selection);
        return {
            selection: action === 'none' ? [] : visibleIds.filter((id) => action === 'all' || !selected.has(id)),
            vertex: null,
            topology: null,
        };
    }
    const mesh = doc.meshes.find((m) => state.topology ? m.id === state.topology.meshId : state.selection.includes(m.id));
    if (!mesh || action === 'none')
        return { vertex: null, topology: null };
    const count = mesh.forms[0]!.length / 2;
    const elements: MeshElement[] = state.tool === 'topology-edge'
        ? uniqueEdges(mesh.indices)
        : state.tool === 'topology-face'
            ? Array.from({ length: mesh.indices.length / 3 }, (_, triangleIndex) => ({
                kind: 'Face',
                triangleIndex,
            }))
            : Array.from({ length: count }, (_, index) => ({ kind: 'Vertex', index }));
    const current = state.topology?.elements ?? [];
    const selected = new Set(current.map(identity));
    let result = elements;
    if (action === 'invert')
        result = elements.filter((e) => !selected.has(identity(e)));
    if (action === 'linked') {
        const adjacency = buildVertexAdjacency(count, mesh.indices);
        const reached = new Set<number>();
        for (const seed of coveredVertexIndices(current, mesh.indices)) {
            if (!reached.has(seed))
                for (const vertex of connectedVertices(adjacency, seed))
                    reached.add(vertex);
        }
        result = elements.filter((e) => reached.has(e.kind === 'Vertex'
            ? e.index
            : e.kind === 'Edge'
                ? e.endpointLow
                : mesh.indices[e.triangleIndex * 3]!));
    }
    return { vertex: null, topology: result.length ? { meshId: mesh.id, elements: result } : null };
}
