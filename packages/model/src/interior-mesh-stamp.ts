export interface InteriorStampMesh {
    readonly positions: readonly number[] | Float32Array;
    readonly indices: readonly number[] | Int32Array | Uint32Array;
}
export async function interiorMeshStamp(mesh: InteriorStampMesh): Promise<string> {
    const { positions, indices } = mesh;
    const bytes = new ArrayBuffer(8 + positions.length * 4 + indices.length * 4);
    const view = new DataView(bytes);
    view.setInt32(0, positions.length, false);
    view.setInt32(4, indices.length, false);
    const raw = positions instanceof Float32Array
        ? new Uint32Array(positions.buffer, positions.byteOffset, positions.length)
        : undefined;
    let offset = 8;
    for (let i = 0; i < positions.length; i++, offset += 4) {
        if (raw)
            view.setUint32(offset, raw[i]!, false);
        else
            view.setFloat32(offset, positions[i]!, false);
    }
    for (let i = 0; i < indices.length; i++, offset += 4)
        view.setInt32(offset, indices[i]!, false);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
