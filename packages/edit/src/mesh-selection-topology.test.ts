import { describe, expect, it } from 'vitest';
import * as topology from './mesh-selection-topology';
describe('MeshTopology.kt port', () => {
    const triangleIndices = new Uint16Array([0, 1, 2, 2, 1, 3]);
    it('canonicalizes shared edges in first-encounter order', () => {
        expect(topology.uniqueEdges(triangleIndices)).toEqual([
            [0, 1],
            [1, 2],
            [0, 2],
            [1, 3],
            [2, 3],
        ].map(([a, b]) => topology.edgeOf(a!, b!)));
        expect(topology.verticesOfTriangle(triangleIndices, 1)).toEqual(new Set([2, 1, 3]));
    });
    it('derives only fully covered edges and faces using value equality', () => {
        const selectedVertexIndices = new Set([0, 1, 2]);
        const edges = topology.edgesWithBothEndpointsSelected(triangleIndices, selectedVertexIndices);
        expect(edges).toHaveLength(3);
        expect(topology.facesWithAllVerticesSelected(triangleIndices, selectedVertexIndices)).toEqual(new Set([0]));
        expect(topology.facesWithAllEdgesSelected(triangleIndices, edges.map((edge) => ({ ...edge })))).toEqual(new Set([0]));
        expect(topology.coveredVertexIndices([{ kind: 'Vertex', index: 4 }, topology.edgeOf(1, 0), { kind: 'Face', triangleIndex: 1 }], triangleIndices)).toEqual(new Set([0, 1, 2, 3, 4]));
    });
    it('ignores invalid connections and incomplete trailing triangles', () => {
        expect(topology.buildVertexAdjacency(3, [0, 0, 1, -1, 1, 2, 99])).toEqual([[1], [0, 2], [1]]);
        expect(topology.uniqueEdges([0, 1])).toEqual([]);
    });
    it('walks linked vertices but separates the selected induced subgraph', () => {
        const adjacency = topology.buildVertexAdjacency(5, triangleIndices);
        expect(topology.connectedVertices(adjacency, 0)).toEqual(new Set([0, 1, 2, 3]));
        expect(topology.connectedVertices(adjacency, -1)).toEqual(new Set());
        expect(topology.selectionIslands(adjacency, new Set([3, 0, 4, -1, 9]))).toEqual([
            new Set([3]),
            new Set([0]),
            new Set([4]),
        ]);
        expect(topology.selectionIslands(adjacency, new Set([3, 1, 0]))).toEqual([new Set([3, 1, 0])]);
    });
});
describe('MeshTopology removal rims', () => {
    it('retains repeated degenerate edge uses', () => {
        expect([...topology.edgeUses([0, 0, 1])]).toEqual([
            ['0:0', [0]],
            ['0:1', [0, 0]],
        ]);
    });
    it('returns short open walks rather than hiding unfillable holes', () => {
        expect(topology.rimLoops([0, 1, 2, 2, 1, 3], (ordinal) => ordinal === 0)).toEqual([[2, 1]]);
        expect(topology.rimLoops([0, 1, 2], () => true)).toEqual([]);
        expect(topology.rimLoops([0, 1, 2], () => false)).toEqual([]);
        expect(() => topology.rimLoops([0, 1], () => true)).toThrow('Incomplete kept triangle');
    });
});
