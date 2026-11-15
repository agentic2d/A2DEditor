import type { EditorDocument } from '../../model/src/document';
import type { SessionSnapshot } from './session';
import { coveredVertexIndices } from './mesh-selection-topology';
export function canvasBrushSelection(doc: EditorDocument, state: Pick<SessionSnapshot, 'selection' | 'vertex' | 'topology'>) {
    const meshIds = state.selection.filter((id) => doc.meshes.some((mesh) => mesh.id === id));
    if (!meshIds.length || meshIds.length !== state.selection.length)
        throw new RangeError('Select mesh objects before using the brush.');
    const topology = state.topology;
    let selected: {
        meshId: string;
        indices: number[];
    } | undefined;
    if (topology && meshIds.includes(topology.meshId)) {
        const indices = [
            ...coveredVertexIndices(topology.elements, doc.meshes.find((mesh) => mesh.id === topology.meshId)!.indices),
        ];
        if (indices.length)
            selected = { meshId: topology.meshId, indices };
    }
    if (!selected && state.vertex && meshIds.includes(state.vertex.meshId))
        selected = { meshId: state.vertex.meshId, indices: [state.vertex.index] };
    return {
        meshIds,
        ...(selected
            ? {
                vertices: Object.fromEntries(meshIds.map((id) => [id, id === selected.meshId ? selected.indices : []])),
            }
            : {}),
    };
}
