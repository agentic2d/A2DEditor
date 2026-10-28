import { crc32 } from './zip';
const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const encoder = new TextEncoder(), decoder = new TextDecoder();
function chunk(type: string, data: Uint8Array): Uint8Array {
    const out = new Uint8Array(data.length + 12), v = new DataView(out.buffer);
    v.setUint32(0, data.length);
    out.set(encoder.encode(type), 4);
    out.set(data, 8);
    v.setUint32(data.length + 8, crc32(out.subarray(4, data.length + 8)));
    return out;
}
async function transform(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, limit: number): Promise<Uint8Array> {
    const source = new Uint8Array(bytes);
    const reader = new Blob([source]).stream().pipeThrough(stream).getReader();
    const chunks: Uint8Array[] = [];
    let count = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done)
                break;
            count += value.length;
            if (count > limit)
                throw new RangeError('PNG inflation budget');
            chunks.push(value);
        }
        const out = new Uint8Array(count);
        let p = 0;
        for (const c of chunks) {
            out.set(c, p);
            p += c.length;
        }
        return out;
    }
    catch (e) {
        await reader.cancel().catch(() => { });
        throw e;
    }
    finally {
        reader.releaseLock();
    }
}
export async function encodePng(width: number, height: number, rgba: Uint8Array): Promise<Uint8Array> {
    if (!Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1 ||
        width * height > 2048 * 2048 ||
        rgba.length !== width * height * 4)
        throw new RangeError('PNG dimension/data budget');
    const header = new Uint8Array(13), v = new DataView(header.buffer);
    v.setUint32(0, width);
    v.setUint32(4, height);
    header[8] = 8;
    header[9] = 6;
    const raw = new Uint8Array(height * (width * 4 + 1));
    for (let y = 0; y < height; y++)
        raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
    const pieces = [
        sig,
        chunk('IHDR', header),
        chunk('IDAT', await transform(raw, new CompressionStream('deflate'), 32 * 1024 * 1024)),
        chunk('IEND', new Uint8Array()),
    ];
    const out = new Uint8Array(pieces.reduce((n, c) => n + c.length, 0));
    let p = 0;
    for (const c of pieces) {
        out.set(c, p);
        p += c.length;
    }
    return out;
}
export async function decodePng(bytes: Uint8Array): Promise<{
    width: number;
    height: number;
    rgba: Uint8Array;
}> {
    if (bytes.length > 8 * 1024 * 1024 || sig.some((v, i) => bytes[i] !== v))
        throw new RangeError('PNG signature/budget');
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let at = 8, width = 0, height = 0, end = false, seenData = false, closedData = false;
    const data: Uint8Array[] = [];
    while (at < bytes.length) {
        if (at + 12 > bytes.length)
            throw new RangeError('PNG truncated');
        const n = v.getUint32(at), type = decoder.decode(bytes.subarray(at + 4, at + 8));
        if (at + 12 + n > bytes.length)
            throw new RangeError('PNG chunk bounds');
        const payload = bytes.subarray(at + 8, at + 8 + n);
        if (crc32(bytes.subarray(at + 4, at + 8 + n)) !== v.getUint32(at + 8 + n))
            throw new RangeError('PNG CRC');
        if (type === 'IHDR') {
            if (at !== 8 || n !== 13)
                throw new RangeError('PNG IHDR');
            width = v.getUint32(at + 8);
            height = v.getUint32(at + 12);
            if (!width ||
                !height ||
                width * height > 2048 * 2048 ||
                payload[8] !== 8 ||
                payload[9] !== 6 ||
                payload[10] !== 0 ||
                payload[11] !== 0 ||
                payload[12] !== 0)
                throw new RangeError('Only noninterlaced RGBA8 PNG supported');
        }
        else if (!width)
            throw new RangeError('PNG missing IHDR');
        else if (type === 'IDAT') {
            if (closedData)
                throw new RangeError('Noncontiguous IDAT');
            seenData = true;
            data.push(payload);
        }
        else {
            if (seenData)
                closedData = true;
            if (type === 'IEND') {
                if (n || !seenData || at + 12 !== bytes.length)
                    throw new RangeError('PNG IEND');
                end = true;
            }
            else if (type[0] === type[0]?.toUpperCase())
                throw new RangeError('Unsupported critical PNG chunk');
        }
        at += 12 + n;
    }
    if (!end)
        throw new RangeError('PNG missing end');
    const compressed = new Uint8Array(data.reduce((n, c) => n + c.length, 0));
    let pos = 0;
    for (const c of data) {
        compressed.set(c, pos);
        pos += c.length;
    }
    const stride = width * 4, raw = await transform(compressed, new DecompressionStream('deflate'), height * (stride + 1));
    if (raw.length !== height * (stride + 1))
        throw new RangeError('PNG scanline size');
    const rgba = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)]!;
        if (filter > 4)
            throw new RangeError('PNG filter');
        for (let x = 0; x < stride; x++) {
            const idx = y * stride + x, a = x >= 4 ? rgba[idx - 4]! : 0, b = y ? rgba[idx - stride]! : 0, c = x >= 4 && y ? rgba[idx - stride - 4]! : 0;
            let predictor = 0;
            if (filter === 1)
                predictor = a;
            if (filter === 2)
                predictor = b;
            if (filter === 3)
                predictor = Math.floor((a + b) / 2);
            if (filter === 4) {
                const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
                predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
            }
            rgba[idx] = (raw[y * (stride + 1) + x + 1]! + predictor) & 255;
        }
    }
    return { width, height, rgba };
}
