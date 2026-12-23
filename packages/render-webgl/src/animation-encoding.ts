function header(tag: string, length: number) {
    const bytes = new Uint8Array(8);
    bytes.set(new TextEncoder().encode(tag));
    new DataView(bytes.buffer).setUint32(4, length, true);
    return bytes;
}
function uint24(value: number) {
    return [value & 255, (value >>> 8) & 255, (value >>> 16) & 255];
}
function imageChunks(data: ArrayBuffer) {
    const view = new DataView(data);
    const tag = (offset: number) => String.fromCharCode(...new Uint8Array(data, offset, 4));
    if (data.byteLength < 12 ||
        tag(0) !== 'RIFF' ||
        tag(8) !== 'WEBP' ||
        view.getUint32(4, true) !== data.byteLength - 8) {
        throw new Error('Invalid WebP frame');
    }
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let found = false;
    for (let pos = 12; pos < data.byteLength;) {
        if (pos + 8 > data.byteLength)
            throw new Error('Missing WebP chunk header');
        const kind = tag(pos);
        const length = view.getUint32(pos + 4, true);
        const next = pos + 8 + length + (length & 1);
        if (next > data.byteLength)
            throw new Error('Truncated WebP chunk');
        if (kind === 'ALPH' || kind === 'VP8 ' || kind === 'VP8L') {
            if (found || (chunks.length && kind !== 'VP8 '))
                throw new Error('Invalid WebP image chunks');
            chunks.push(new Uint8Array(data, pos, next - pos));
            found = kind !== 'ALPH';
        }
        pos = next;
    }
    if (!found)
        throw new Error('Missing WebP image');
    return chunks;
}
export function createAnimatedWebp(size: number, loop: boolean) {
    const dimensions = [...uint24(size - 1), ...uint24(size - 1)];
    const parts: BlobPart[] = [
        'WEBP',
        header('VP8X', 10),
        new Uint8Array([0x12, 0, 0, 0, ...dimensions]),
        header('ANIM', 6),
        new Uint8Array([0, 0, 0, 0, loop ? 0 : 1, 0]),
    ];
    let length = 4 + 18 + 14;
    return {
        append(data: ArrayBuffer, delay: number) {
            const chunks = imageChunks(data);
            const payload = 16 + chunks.reduce((n, c) => n + c.byteLength, 0);
            parts.push(header('ANMF', payload), new Uint8Array([0, 0, 0, 0, 0, 0, ...dimensions, ...uint24(delay), 2]), ...chunks);
            length += 8 + payload;
            return length + 8;
        },
        finish() {
            return new Blob([header('RIFF', length), ...parts], { type: 'image/webp' });
        },
    };
}
