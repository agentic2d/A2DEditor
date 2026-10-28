export interface PsdThumbnail {
    width: number;
    height: number;
    data: Uint8ClampedArray;
}
export type PsdJpegDecoder = (bytes: Uint8Array) => PsdThumbnail | null;
export function readPsdThumbnail(bytes: Uint8Array, maxSize = 256, decodeJpeg?: PsdJpegDecoder): PsdThumbnail | null {
    try {
        if (!Number.isInteger(maxSize) || maxSize < 1 || maxSize > 0x7fffffff)
            return null;
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        let at = 0;
        const take = (size: number): number => {
            if (!Number.isSafeInteger(size) || size < 0 || size > bytes.length - at)
                throw new RangeError('Truncated PSD');
            const start = at;
            at += size;
            return start;
        };
        const u16 = () => view.getUint16(take(2));
        const u32 = () => view.getUint32(take(4));
        const length = (large: boolean) => {
            if (!large)
                return u32();
            const high = u32();
            const low = u32();
            return high * 0x100000000 + low;
        };
        take(26);
        if (view.getUint32(0) !== 0x38425053)
            return null;
        const version = view.getUint16(4);
        if (version !== 1 && version !== 2)
            return null;
        const channels = view.getUint16(12);
        const height = view.getUint32(14);
        const width = view.getUint32(18);
        const mode = view.getUint16(24);
        const colors = mode === 1 ? 1 : mode === 3 ? 3 : 0;
        if (!width || !height || width > 300000 || height > 300000 || !channels || channels > 56)
            return null;
        take(u32());
        const resourceLength = u32();
        const resourceStart = take(resourceLength);
        if (resourceLength <= 64 * 1024 * 1024) {
            const embedded = readPsdThumbnailResources(bytes.subarray(resourceStart, resourceStart + resourceLength), maxSize, decodeJpeg);
            if (embedded)
                return embedded;
        }
        if (!colors || channels < colors || view.getUint16(22) !== 8)
            return null;
        take(length(version === 2));
        const compression = u16();
        if (compression !== 0 && compression !== 1)
            return null;
        const table = at;
        const stride = version === 2 ? 4 : 2;
        if (compression === 1)
            take(height * channels * stride);
        const scale = Math.min(1, maxSize / Math.max(width, height));
        const outWidth = Math.max(1, Math.trunc(width * scale));
        const outHeight = Math.max(1, Math.trunc(height * scale));
        const data = new Uint8ClampedArray(outWidth * outHeight * 4);
        for (let i = 3; i < data.length; i += 4)
            data[i] = 255;
        const sourceX = Array.from({ length: outWidth }, (_, x) => Math.min(width - 1, Math.trunc((x + 0.5) / scale)));
        for (let channel = 0; channel < colors; channel++) {
            let targetY = 0;
            for (let y = 0; y < height; y++) {
                const entry = table + (channel * height + y) * stride;
                const stored = compression === 0 ? width : stride === 4 ? view.getUint32(entry) : view.getUint16(entry);
                const start = take(stored);
                if (targetY >= outHeight || y !== Math.min(height - 1, Math.trunc((targetY + 0.5) / scale)))
                    continue;
                let row = bytes.subarray(start, start + stored);
                if (compression === 1) {
                    if (width > 16 * 1024 * 1024)
                        return null;
                    row = new Uint8Array(width);
                    let from = start;
                    let to = 0;
                    const end = start + stored;
                    while (from < end) {
                        const count = view.getInt8(from++);
                        if (count === -128)
                            continue;
                        const run = count >= 0 ? count + 1 : 1 - count;
                        if (to + run > width || from + (count >= 0 ? run : 1) > end)
                            return null;
                        if (count >= 0) {
                            row.set(bytes.subarray(from, from + run), to);
                            from += run;
                        }
                        else
                            row.fill(view.getUint8(from++), to, to + run);
                        to += run;
                    }
                    if (to !== width)
                        return null;
                }
                for (let x = 0; x < outWidth; x++) {
                    const source = sourceX[x];
                    if (source === undefined)
                        return null;
                    const value = row[source];
                    if (value === undefined)
                        return null;
                    const base = (targetY * outWidth + x) * 4;
                    if (colors === 1)
                        data.fill(value, base, base + 3);
                    else
                        data[base + channel] = value;
                }
                targetY++;
            }
        }
        return { width: outWidth, height: outHeight, data };
    }
    catch {
        return null;
    }
}
export function readPsdThumbnailResources(bytes: Uint8Array, maxSize = 256, decodeJpeg?: PsdJpegDecoder): PsdThumbnail | null {
    if (!Number.isInteger(maxSize) || maxSize < 1)
        return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let at = 0;
    try {
        while (bytes.length - at >= 12) {
            if (view.getUint32(at) !== 0x3842494d)
                return null;
            const id = view.getUint16(at + 4);
            at += 6;
            const nameLength = bytes[at]!;
            at += (nameLength + 2) & ~1;
            const size = view.getUint32(at);
            at += 4;
            if (size > bytes.length - at)
                return null;
            if ((id === 1036 || id === 1033) && size >= 28) {
                const format = view.getUint32(at);
                const width = view.getUint32(at + 4);
                const height = view.getUint32(at + 8);
                const rowBytes = view.getUint32(at + 12);
                const compressed = view.getUint32(at + 20);
                if (width > 0 &&
                    height > 0 &&
                    width <= 30000 &&
                    height <= 30000 &&
                    view.getUint16(at + 24) === 24 &&
                    view.getUint16(at + 26) === 1) {
                    let image: PsdThumbnail | null = null;
                    if (format === 1 && compressed > 0 && compressed <= size - 28 && decodeJpeg) {
                        try {
                            image = decodeJpeg(bytes.subarray(at + 28, at + 28 + compressed));
                        }
                        catch {
                        }
                    }
                    else if (format === 0 && rowBytes >= width * 3 && rowBytes * height <= size - 28) {
                        const scale = Math.min(1, maxSize / Math.max(width, height));
                        const w = Math.max(1, Math.trunc(width * scale));
                        const h = Math.max(1, Math.trunc(height * scale));
                        const data = new Uint8ClampedArray(w * h * 4);
                        for (let y = 0; y < h; y++)
                            for (let x = 0; x < w; x++) {
                                const source = at +
                                    28 +
                                    Math.min(height - 1, Math.floor((y + 0.5) / scale)) * rowBytes +
                                    Math.min(width - 1, Math.floor((x + 0.5) / scale)) * 3;
                                const target = (y * w + x) * 4;
                                data[target] = bytes[source + (id === 1033 ? 2 : 0)]!;
                                data[target + 1] = bytes[source + 1]!;
                                data[target + 2] = bytes[source + (id === 1033 ? 0 : 2)]!;
                                data[target + 3] = 255;
                            }
                        return { width: w, height: h, data };
                    }
                    if (image)
                        return fitPsdThumbnail(image, maxSize);
                }
            }
            at += size + (size & 1);
        }
    }
    catch {
        return null;
    }
    return null;
}
export function fitPsdThumbnail(image: PsdThumbnail, maxSize: number): PsdThumbnail {
    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
    const width = Math.max(1, Math.trunc(image.width * scale));
    const height = Math.max(1, Math.trunc(image.height * scale));
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
            const source = (Math.min(image.height - 1, Math.floor((y + 0.5) / scale)) * image.width +
                Math.min(image.width - 1, Math.floor((x + 0.5) / scale))) *
                4;
            const target = (y * width + x) * 4;
            data[target] = image.data[source]!;
            data[target + 1] = image.data[source + 1]!;
            data[target + 2] = image.data[source + 2]!;
            data[target + 3] = 255;
        }
    return { width, height, data };
}
export async function readPsdThumbnailBrowser(bytes: Uint8Array, maxSize = 256): Promise<PsdThumbnail | null> {
    const payloads: Uint8Array[] = [];
    const fallback = readPsdThumbnail(bytes, maxSize, (jpeg) => {
        payloads.push(jpeg);
        return null;
    });
    for (const jpeg of payloads) {
        let bitmap: ImageBitmap | undefined;
        try {
            bitmap = await createImageBitmap(new Blob([new Uint8Array(jpeg)], { type: 'image/jpeg' }));
            const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
            const context = canvas.getContext('2d');
            if (!context)
                continue;
            context.drawImage(bitmap, 0, 0);
            const image = context.getImageData(0, 0, bitmap.width, bitmap.height);
            return fitPsdThumbnail({ width: image.width, height: image.height, data: image.data }, maxSize);
        }
        catch {
        }
        finally {
            bitmap?.close();
        }
    }
    return fallback;
}
