import { connectedBrushDistances } from './brush-connected';
export function connectedSurfaceDistances(surfaces: readonly {
    positions: Float32Array;
    indices: Uint16Array | Uint32Array;
}[], start: readonly number[], radius: number, reaches: (x: number, y: number) => boolean, circle: boolean, from: readonly number[] = start): Float64Array[] {
    const count = surfaces.reduce((n, s) => n + s.positions.length, 0);
    if (count / 2 > 65536)
        throw new RangeError('Brush surface vertex budget');
    const points = new Float32Array(count), indices: number[] = [];
    let offset = 0;
    for (const surface of surfaces) {
        points.set(surface.positions, offset);
        for (const i of surface.indices)
            indices.push(i + offset / 2);
        offset += surface.positions.length;
    }
    const distances = connectedBrushDistances(points, Uint32Array.from(indices), start, radius, reaches, circle, from);
    offset = 0;
    return surfaces.map((s) => {
        const result = distances.slice(offset, offset + s.positions.length / 2);
        offset += s.positions.length / 2;
        return result;
    });
}
