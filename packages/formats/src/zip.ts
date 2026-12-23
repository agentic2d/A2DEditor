import { crc32, LittleEndianReader, LittleEndianWriter, } from '../../core/src/compiled-reference/binary.js';
export const ZIP_LIMITS = {
    archive: 16 * 1024 * 1024,
    total: 32 * 1024 * 1024,
    file: 8 * 1024 * 1024,
    entries: 128,
    ratio: 200,
};
const decoder = new TextDecoder('utf-8', { fatal: true }), encoder = new TextEncoder();
export function safePath(path: string): void {
    if (!path ||
        path.length > 240 ||
        (!/^[-a-zA-Z0-9_./]+$/.test(path) && !/^[-\p{L}\p{M}\p{N}_./ ()]+\.png$/iu.test(path)) ||
        path.startsWith('/') ||
        path.split('/').some((p) => !p || p.trim() !== p || p === '.' || p === '..'))
        throw new RangeError('Unsafe ZIP path');
}
export { crc32 };
function checkPaths(paths: readonly string[]): void {
    const seen = new Set<string>();
    for (const path of paths) {
        safePath(path);
        const key = path.toLowerCase();
        if (seen.has(key))
            throw new RangeError('Duplicate ZIP path');
        seen.add(key);
    }
    for (const path of seen) {
        const parts = path.split('/');
        for (let i = 1; i < parts.length; i++)
            if (seen.has(parts.slice(0, i).join('/')))
                throw new RangeError('ZIP file/directory conflict');
    }
}
export function encodeZip(files: ReadonlyMap<string, Uint8Array>): Uint8Array {
    const entries = [...files].sort(([a], [b]) => a.localeCompare(b));
    checkPaths(entries.map((e) => e[0]));
    if (!entries.length || entries.length > ZIP_LIMITS.entries)
        throw new RangeError('ZIP entry budget');
    let localSize = 0, centralSize = 0, total = 0;
    for (const [name, data] of entries) {
        const n = encoder.encode(name).length;
        if (data.length > ZIP_LIMITS.file)
            throw new RangeError('ZIP file budget');
        localSize += 30 + n + data.length;
        centralSize += 46 + n;
        total += data.length;
    }
    if (total > ZIP_LIMITS.total || localSize + centralSize + 22 > ZIP_LIMITS.archive)
        throw new RangeError('ZIP archive budget');
    const writer = new LittleEndianWriter(localSize + centralSize + 22);
    const put = (data: Uint8Array): void => {
        writer.writeBytes(new Int8Array(data.buffer, data.byteOffset, data.byteLength));
    };
    const offsets: number[] = [];
    for (const [name, data] of entries) {
        const n = encoder.encode(name);
        offsets.push(writer.position);
        writer.writeInt32(0x04034b50);
        writer.writeU16(20);
        writer.writeU16(0x800);
        writer.zeroPad(4);
        writer.writeU16(33);
        writer.writeInt32(crc32(data));
        writer.writeInt32(data.length);
        writer.writeInt32(data.length);
        writer.writeU16(n.length);
        writer.zeroPad(2);
        put(n);
        put(data);
    }
    for (const [i, [name, data]] of entries.entries()) {
        const n = encoder.encode(name);
        writer.writeInt32(0x02014b50);
        writer.writeU16(20);
        writer.writeU16(20);
        writer.writeU16(0x800);
        writer.zeroPad(4);
        writer.writeU16(33);
        writer.writeInt32(crc32(data));
        writer.writeInt32(data.length);
        writer.writeInt32(data.length);
        writer.writeU16(n.length);
        writer.zeroPad(12);
        writer.writeInt32(offsets[i]!);
        put(n);
    }
    writer.writeInt32(0x06054b50);
    writer.zeroPad(4);
    writer.writeU16(entries.length);
    writer.writeU16(entries.length);
    writer.writeInt32(centralSize);
    writer.writeInt32(localSize);
    writer.zeroPad(2);
    const out = writer.toByteArray();
    return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
}
export async function decodeZip(bytes: Uint8Array, signal?: AbortSignal, select?: (name: string, size: number) => boolean): Promise<Map<string, Uint8Array>> {
    signal?.throwIfAborted();
    if (bytes.length < 22 || bytes.length > ZIP_LIMITS.archive)
        throw new RangeError('ZIP archive budget/truncated');
    const reader = new LittleEndianReader(new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    const u16 = (offset: number): number => {
        reader.seek(offset);
        return reader.readU16();
    };
    const u32 = (offset: number): number => {
        reader.seek(offset);
        return reader.readInt32() >>> 0;
    };
    const need = (at: number, n: number): void => {
        if (at < 0 || n < 0 || at + n > bytes.length)
            throw new RangeError('Truncated ZIP');
    };
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--)
        if (u32(i) === 0x06054b50 && i + 22 + u16(i + 20) === bytes.length) {
            end = i;
            break;
        }
    if (end < 0)
        throw new RangeError('ZIP end missing');
    const count = u16(end + 10), size = u32(end + 12), offset = u32(end + 16);
    if (u16(end + 4) ||
        u16(end + 6) ||
        u16(end + 8) !== count ||
        !count ||
        count > ZIP_LIMITS.entries ||
        offset + size !== end)
        throw new RangeError('Unsupported ZIP directory');
    const records: {
        name: string;
        start: number;
        dataStart: number;
        dataEnd: number;
        packed: number;
        raw: number;
        method: number;
        crc: number;
    }[] = [];
    let cursor = offset, total = 0;
    for (let i = 0; i < count; i++) {
        need(cursor, 46);
        if (u32(cursor) !== 0x02014b50)
            throw new RangeError('Bad ZIP central signature');
        const flags = u16(cursor + 8), method = u16(cursor + 10), crc = u32(cursor + 16), packed = u32(cursor + 20), raw = u32(cursor + 24), n = u16(cursor + 28), extra = u16(cursor + 30), comment = u16(cursor + 32), start = u32(cursor + 42);
        if (flags & ~0x800 || ![0, 8].includes(method) || u16(cursor + 6) > 20 || u16(cursor + 34))
            throw new RangeError('Unsupported ZIP flags/method/version');
        const mode = u32(cursor + 38) >>> 16;
        if ((mode & 0xf000) === 0xa000 || u32(cursor + 38) & 0x10)
            throw new RangeError('ZIP links/directories unsupported');
        need(cursor + 46, n + extra + comment);
        const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + n));
        safePath(name);
        total += raw;
        if (raw > ZIP_LIMITS.file ||
            total > ZIP_LIMITS.total ||
            raw / Math.max(1, packed) > ZIP_LIMITS.ratio)
            throw new RangeError('ZIP decompression budget');
        need(start, 30);
        if (start >= offset ||
            u32(start) !== 0x04034b50 ||
            u16(start + 6) !== flags ||
            u16(start + 8) !== method ||
            u32(start + 14) !== crc ||
            u32(start + 18) !== packed ||
            u32(start + 22) !== raw)
            throw new RangeError('ZIP local/central mismatch');
        const ln = u16(start + 26), le = u16(start + 28), dataStart = start + 30 + ln + le, dataEnd = dataStart + packed;
        need(start + 30, ln + le);
        if (decoder.decode(bytes.subarray(start + 30, start + 30 + ln)) !== name || dataEnd > offset)
            throw new RangeError('ZIP local path/range mismatch');
        records.push({ name, start, dataStart, dataEnd, packed, raw, method, crc });
        cursor += 46 + n + extra + comment;
    }
    if (cursor !== end)
        throw new RangeError('ZIP directory size mismatch');
    checkPaths(records.map((r) => r.name));
    let previous = 0;
    for (const r of [...records].sort((a, b) => a.start - b.start)) {
        if (r.start !== previous)
            throw new RangeError('ZIP overlap/gap/preamble');
        previous = r.dataEnd;
    }
    if (previous !== offset)
        throw new RangeError('ZIP unlisted local bytes');
    const output = new Map<string, Uint8Array>();
    for (const r of records) {
        if (select && !select(r.name, r.raw))
            continue;
        signal?.throwIfAborted();
        let data: Uint8Array;
        const packed = bytes.slice(r.dataStart, r.dataEnd);
        if (r.method === 0) {
            if (r.packed !== r.raw)
                throw new RangeError('STORE size mismatch');
            data = packed;
        }
        else {
            const reader = new Blob([packed])
                .stream()
                .pipeThrough(new DecompressionStream('deflate-raw'))
                .getReader();
            const chunks: Uint8Array[] = [];
            let actual = 0;
            try {
                while (true) {
                    signal?.throwIfAborted();
                    const { value, done } = await reader.read();
                    if (done)
                        break;
                    actual += value.length;
                    if (actual > r.raw || actual > ZIP_LIMITS.file)
                        throw new RangeError('Actual decompression exceeds budget');
                    chunks.push(value);
                }
                if (actual !== r.raw)
                    throw new RangeError('DEFLATE size mismatch');
                data = new Uint8Array(actual);
                let p = 0;
                for (const chunk of chunks) {
                    data.set(chunk, p);
                    p += chunk.length;
                }
            }
            catch (error) {
                await reader.cancel().catch(() => { });
                throw error;
            }
            finally {
                reader.releaseLock();
            }
        }
        if (crc32(data) !== r.crc)
            throw new RangeError('ZIP CRC mismatch');
        output.set(r.name, data);
    }
    return output;
}
