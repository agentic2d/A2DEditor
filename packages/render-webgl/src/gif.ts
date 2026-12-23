function indexedFrame(rgba: Uint8ClampedArray) {
    const pixels = new Uint8Array(rgba.length / 4);
    const palette = new Uint8Array(256 * 3);
    type Color = {
        rgb: number[];
        count: number;
        index: number;
    };
    const colors = new Map<number, Color>();
    const key = (i: number) => ((rgba[i]! >> 3) << 11) | ((rgba[i + 1]! >> 2) << 5) | (rgba[i + 2]! >> 3);
    for (let i = 0; i < rgba.length; i += 4) {
        if (rgba[i + 3]! < 128)
            continue;
        const id = key(i);
        let color = colors.get(id);
        if (!color) {
            color = { rgb: [0, 0, 0], count: 0, index: 0 };
            colors.set(id, color);
        }
        color.count++;
        for (let c = 0; c < 3; c++)
            color.rgb[c]! += rgba[i + c]!;
    }
    if (!colors.size)
        return { palette, pixels };
    function box(bins: Color[]) {
        const sum = [0, 0, 0];
        const squares = [0, 0, 0];
        let count = 0;
        for (const bin of bins) {
            count += bin.count;
            for (let c = 0; c < 3; c++) {
                sum[c]! += bin.rgb[c]!;
                squares[c]! += bin.rgb[c]! ** 2 / bin.count;
            }
        }
        const mean = sum.map((v) => v / count);
        const error = squares.map((v, c) => v - mean[c]! * sum[c]!);
        const score = bins.length > 1 ? Math.max(...error) : 0;
        return { bins, mean, score, axis: error.indexOf(score) };
    }
    const boxes = [box([...colors.values()])];
    while (boxes.length < 255) {
        let index = 0;
        for (let i = 1; i < boxes.length; i++)
            if (boxes[i]!.score > boxes[index]!.score)
                index = i;
        const { bins, axis, mean, score } = boxes[index]!;
        if (score <= 0)
            break;
        const low: Color[] = [], high: Color[] = [];
        for (const bin of bins)
            (bin.rgb[axis]! <= mean[axis]! * bin.count ? low : high).push(bin);
        boxes[index] = box(low);
        boxes.push(box(high));
    }
    boxes.forEach(({ bins, mean }, i) => {
        palette.set(mean.map(Math.round), (i + 1) * 3);
        for (const bin of bins)
            bin.index = i + 1;
    });
    for (let i = 0; i < rgba.length; i += 4)
        if (rgba[i + 3]! >= 128)
            pixels[i / 4] = colors.get(key(i))!.index;
    return { palette, pixels };
}
function imageData(pixels: Uint8Array) {
    const clear = 256, end = 257;
    const dictionary = new Map<number, number>();
    const output = [8];
    let width = 9, bits = 0, buffer = 0, block = 0;
    function byte(value: number) {
        if (!block || output[block] === 255) {
            block = output.length;
            output.push(0);
        }
        output[block]!++;
        output.push(value & 255);
    }
    function write(code: number) {
        buffer |= code << bits;
        bits += width;
        while (bits >= 8) {
            byte(buffer);
            buffer >>>= 8;
            bits -= 8;
        }
        if (width < 12 && dictionary.size + 258 === 1 << width)
            width++;
    }
    write(clear);
    let prefix = pixels[0]!;
    for (let i = 1; i < pixels.length; i++) {
        const pixel = pixels[i]!;
        const pair = (prefix << 8) | pixel;
        const found = dictionary.get(pair);
        if (found !== undefined) {
            prefix = found;
            continue;
        }
        write(prefix);
        const code = 258 + dictionary.size;
        if (code < 4096)
            dictionary.set(pair, code);
        else {
            write(clear);
            dictionary.clear();
            width = 9;
        }
        prefix = pixel;
    }
    write(prefix);
    write(end);
    if (bits)
        byte(buffer);
    output.push(0);
    return Uint8Array.from(output);
}
function word(value: number) {
    return [value & 255, value >>> 8];
}
export function createGif(size: number, loop: boolean) {
    const dimensions = [...word(size), ...word(size)];
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let length = 1;
    function append(bytes: Uint8Array<ArrayBuffer>) {
        parts.push(bytes);
        length += bytes.length;
    }
    return {
        append(data: Uint8ClampedArray, delay: number) {
            if (data.length !== size * size * 4)
                throw new RangeError('Invalid GIF frame dimensions');
            const { palette, pixels } = indexedFrame(data);
            const first = !parts.length;
            if (first) {
                append(new TextEncoder().encode('GIF89a'));
                append(Uint8Array.of(...dimensions, 0xf7, 0, 0));
                append(palette);
                if (loop) {
                    append(Uint8Array.of(0x21, 0xff, 11));
                    append(new TextEncoder().encode('NETSCAPE2.0'));
                    append(Uint8Array.of(3, 1, 0, 0, 0));
                }
            }
            append(Uint8Array.of(0x21, 0xf9, 4, 0x09, ...word(Math.round(delay / 10)), 0, 0));
            append(Uint8Array.of(0x2c, 0, 0, 0, 0, ...dimensions, first ? 0 : 0x87));
            if (!first)
                append(palette);
            append(imageData(pixels));
            return length;
        },
        finish() {
            return new Blob([...parts, Uint8Array.of(0x3b)], { type: 'image/gif' });
        },
    };
}
