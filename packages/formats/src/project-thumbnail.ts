import { decodeZip } from './zip';
import { unwrapA2D } from './envelope';
export const ENTRY = 'thumbnail.png';
export const LONG_EDGE = 256;
const SOURCE_PSD = 'source/original.psd';
const MAX_BYTES = 4 * 1024 * 1024;
type Archive = Blob | Uint8Array | ArrayBuffer;
async function entry(input: Archive, path: string, limit: number): Promise<Uint8Array | null> {
    let bytes = input instanceof Blob
        ? new Uint8Array(await input.arrayBuffer())
        : input instanceof Uint8Array
            ? input
            : new Uint8Array(input);
    if (String.fromCharCode(...bytes.subarray(0, 4)).startsWith('A2D'))
        bytes = unwrapA2D(bytes).zip;
    const files = await decodeZip(bytes, undefined, (name, size) => {
        if (name !== path)
            return false;
        if (size < 1 || size > limit)
            throw new RangeError('Preview entry budget');
        return true;
    });
    return files.get(path) ?? null;
}
export async function read(input: Archive): Promise<Uint8Array | null> {
    try {
        return await entry(input, ENTRY, MAX_BYTES);
    }
    catch {
        return null;
    }
}
export async function readSourcePsd<T>(input: Archive, callback: (bytes: Uint8Array) => T | null | Promise<T | null>): Promise<T | null> {
    try {
        const bytes = await entry(input, SOURCE_PSD, 32 * 1024 * 1024);
        return bytes ? await callback(bytes) : null;
    }
    catch {
        return null;
    }
}
