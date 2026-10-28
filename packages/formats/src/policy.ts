export const FIRST_MOC_TARGET = 'Cubism30' as const;
export const FIRST_MOC_WIRE_VERSION = 1;
export interface PsdHeader {
    version: number;
    channels: number;
    width: number;
    height: number;
    depth: number;
    colorMode: number;
}
export function inspectPsdHeader(bytes: Uint8Array): PsdHeader {
    if (bytes.length < 26)
        throw new RangeError('Truncated PSD header');
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (v.getUint32(0, false) !== 0x38425053)
        throw new RangeError('Invalid PSD signature');
    if (v.getUint16(4, false) !== 1)
        throw new RangeError('PSB/non-PSD1 not supported');
    for (let i = 6; i < 12; i++)
        if (bytes[i] !== 0)
            throw new RangeError('Invalid PSD reserved bytes');
    const header = {
        version: 1,
        channels: v.getUint16(12, false),
        height: v.getUint32(14, false),
        width: v.getUint32(18, false),
        depth: v.getUint16(22, false),
        colorMode: v.getUint16(24, false),
    };
    if (header.depth !== 8 || header.colorMode !== 3)
        throw new RangeError('First PSD subset requires RGB8');
    if (header.channels < 3 || header.channels > 56)
        throw new RangeError('Invalid PSD channel count');
    if (!header.width ||
        !header.height ||
        header.width > 16384 ||
        header.height > 16384 ||
        header.width * header.height > 64 * 1024 * 1024)
        throw new RangeError('PSD image budget exceeded');
    return header;
}
