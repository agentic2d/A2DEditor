export type MeshSelectMode = 'Vertex' | 'Edge' | 'Face';
export type Edge = {
    kind: 'Edge';
    endpointLow: number;
    endpointHigh: number;
};
export type MeshElement = {
    kind: 'Vertex';
    index: number;
} | Edge | {
    kind: 'Face';
    triangleIndex: number;
};
export function edgeOf(vertexA: number, vertexB: number): Edge {
    return {
        kind: 'Edge',
        endpointLow: Math.min(vertexA, vertexB),
        endpointHigh: Math.max(vertexA, vertexB),
    };
}
const edgeKey = (edge: Edge) => `${edge.endpointLow}:${edge.endpointHigh}`;
type Indices = ArrayLike<number>;
export function uniqueEdges(triangleIndices: Indices): Edge[] {
    const edges = new Map<string, Edge>();
    const triangleCount = Math.floor(triangleIndices.length / 3);
    for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex++) {
        for (const edge of edgesOfTriangle(triangleIndices, triangleIndex))
            edges.set(edgeKey(edge), edge);
    }
    return [...edges.values()];
}
export function edgesOfTriangle(triangleIndices: Indices, triangleIndex: number): Edge[] {
    const cornerA = triangleIndices[triangleIndex * 3]!;
    const cornerB = triangleIndices[triangleIndex * 3 + 1]!;
    const cornerC = triangleIndices[triangleIndex * 3 + 2]!;
    return [edgeOf(cornerA, cornerB), edgeOf(cornerB, cornerC), edgeOf(cornerC, cornerA)];
}
export function verticesOfTriangle(triangleIndices: Indices, triangleIndex: number): Set<number> {
    return new Set([
        triangleIndices[triangleIndex * 3]!,
        triangleIndices[triangleIndex * 3 + 1]!,
        triangleIndices[triangleIndex * 3 + 2]!,
    ]);
}
export function coveredVertexIndices(elements: Iterable<MeshElement>, triangleIndices: Indices): Set<number> {
    const vertices = new Set<number>();
    for (const element of elements) {
        if (element.kind === 'Vertex')
            vertices.add(element.index);
        else if (element.kind === 'Edge') {
            vertices.add(element.endpointLow);
            vertices.add(element.endpointHigh);
        }
        else
            for (const vertexIndex of verticesOfTriangle(triangleIndices, element.triangleIndex))
                vertices.add(vertexIndex);
    }
    return vertices;
}
export function edgesWithBothEndpointsSelected(triangleIndices: Indices, selectedVertexIndices: ReadonlySet<number>): Edge[] {
    return uniqueEdges(triangleIndices).filter((edge) => selectedVertexIndices.has(edge.endpointLow) && selectedVertexIndices.has(edge.endpointHigh));
}
export function facesWithAllVerticesSelected(triangleIndices: Indices, selectedVertexIndices: ReadonlySet<number>): Set<number> {
    const faces = new Set<number>();
    const triangleCount = Math.floor(triangleIndices.length / 3);
    for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex++) {
        if ([...verticesOfTriangle(triangleIndices, triangleIndex)].every((vertexIndex) => selectedVertexIndices.has(vertexIndex)))
            faces.add(triangleIndex);
    }
    return faces;
}
export function facesWithAllEdgesSelected(triangleIndices: Indices, selectedEdges: Iterable<Edge>): Set<number> {
    const edges = new Set([...selectedEdges].map(edgeKey));
    const faces = new Set<number>();
    const triangleCount = Math.floor(triangleIndices.length / 3);
    for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex++) {
        if (edgesOfTriangle(triangleIndices, triangleIndex).every((edge) => edges.has(edgeKey(edge))))
            faces.add(triangleIndex);
    }
    return faces;
}
export function buildVertexAdjacency(vertexCount: number, triangleIndices: Indices): number[][] {
    const neighborSets = Array.from({ length: vertexCount }, () => new Set<number>());
    function connect(vertexA: number, vertexB: number) {
        if (vertexA >= 0 &&
            vertexA < vertexCount &&
            vertexB >= 0 &&
            vertexB < vertexCount &&
            vertexA !== vertexB) {
            neighborSets[vertexA]!.add(vertexB);
            neighborSets[vertexB]!.add(vertexA);
        }
    }
    const triangleCount = Math.floor(triangleIndices.length / 3);
    for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex++) {
        const cornerA = triangleIndices[triangleIndex * 3]!;
        const cornerB = triangleIndices[triangleIndex * 3 + 1]!;
        const cornerC = triangleIndices[triangleIndex * 3 + 2]!;
        connect(cornerA, cornerB);
        connect(cornerB, cornerC);
        connect(cornerC, cornerA);
    }
    return neighborSets.map((neighbors) => [...neighbors]);
}
export function connectedVertices(adjacency: readonly (readonly number[])[], seedVertexIndex: number): Set<number> {
    if (seedVertexIndex < 0 || seedVertexIndex >= adjacency.length)
        return new Set();
    const reached = new Set([seedVertexIndex]);
    const frontier = [seedVertexIndex];
    for (let cursor = 0; cursor < frontier.length; cursor++) {
        const vertexIndex = frontier[cursor]!;
        for (const neighbor of adjacency[vertexIndex]!)
            if (!reached.has(neighbor)) {
                reached.add(neighbor);
                frontier.push(neighbor);
            }
    }
    return reached;
}
export function selectionIslands(adjacency: readonly (readonly number[])[], vertexIndices: ReadonlySet<number>): Set<number>[] {
    const unvisited = new Set([...vertexIndices].filter((vertexIndex) => vertexIndex >= 0 && vertexIndex < adjacency.length));
    const islands: Set<number>[] = [];
    while (unvisited.size) {
        const seed = unvisited.values().next().value!;
        const island = new Set([seed]);
        const frontier = [seed];
        unvisited.delete(seed);
        for (let cursor = 0; cursor < frontier.length; cursor++) {
            const vertexIndex = frontier[cursor]!;
            for (const neighbor of adjacency[vertexIndex]!)
                if (unvisited.delete(neighbor)) {
                    island.add(neighbor);
                    frontier.push(neighbor);
                }
        }
        islands.push(island);
    }
    return islands;
}
export function edgeUses(triangleIndices: Indices): Map<string, number[]> {
    const uses = new Map<string, number[]>();
    for (let ordinal = 0; ordinal < Math.floor(triangleIndices.length / 3); ordinal++) {
        for (let slot = 0; slot < 3; slot++) {
            const a = triangleIndices[ordinal * 3 + slot]!;
            const b = triangleIndices[ordinal * 3 + ((slot + 1) % 3)]!;
            const key = edgeKey(edgeOf(a, b));
            if (!uses.has(key))
                uses.set(key, []);
            uses.get(key)!.push(ordinal);
        }
    }
    return uses;
}
export function rimLoops(triangleIndices: Indices, keptTriangle: (ordinal: number) => boolean): number[][] {
    const triangleCount = Math.ceil(triangleIndices.length / 3);
    const uses = edgeUses(triangleIndices);
    const outgoing = new Map<number, number[]>();
    for (let ordinal = 0; ordinal < triangleCount; ordinal++) {
        if (!keptTriangle(ordinal))
            continue;
        for (let slot = 0; slot < 3; slot++) {
            const from = triangleIndices[ordinal * 3 + slot];
            const to = triangleIndices[ordinal * 3 + ((slot + 1) % 3)];
            if (from === undefined || to === undefined)
                throw new RangeError('Incomplete kept triangle');
            const usedBy = uses.get(edgeKey(edgeOf(from, to)));
            if (!usedBy || usedBy.length < 2 || usedBy.every(keptTriangle))
                continue;
            if (!outgoing.has(to))
                outgoing.set(to, []);
            outgoing.get(to)!.push(from);
        }
    }
    const closed: number[][] = [];
    const open: number[][] = [];
    let budget = [...outgoing.values()].reduce((sum, successors) => sum + successors.length, 0) + 1;
    while (budget-- > 0) {
        const start = [...outgoing].find(([, successors]) => successors.length > 0)?.[0];
        if (start === undefined)
            break;
        const walk: number[] = [];
        let current = start;
        let closedLoop = false;
        while (true) {
            walk.push(current);
            const successors = outgoing.get(current);
            if (!successors?.length)
                break;
            const next = successors.pop()!;
            if (next === start) {
                closedLoop = true;
                break;
            }
            current = next;
            if (walk.length > triangleCount + 1)
                break;
        }
        if (walk.length)
            (closedLoop ? closed : open).push(walk);
    }
    return [...closed, ...open];
}
