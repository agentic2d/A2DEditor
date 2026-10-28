import { charArray, numberToChar, _Char___init__impl__6a9atx, concatToString, imul, charSequenceLength, charCodeAt, Char__toInt_impl_vasixd, toByte, floatFromBits, copyOfRange, decodeToString_0, copyOf_1, toRawBits, arrayCopy, encodeToByteArray, setIntLe, } from './runtime.js';
export function fastAtan2(y: number, x: number): number {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    if (ax === 0.0 && ay === 0.0)
        return 0.0;
    const a = ay <= ax ? ay / ax : ax / ay;
    const turned = a > 0.41421357;
    const t = turned ? (a - 1.0) / (a + 1.0) : a;
    const t2 = t * t;
    let r = t *
        (1.0 +
            t2 *
                (-1.0 / 3 +
                    t2 *
                        (1.0 / 5 +
                            t2 * (-1.0 / 7 + t2 * (1.0 / 9 + t2 * (-1.0 / 11 + t2 * (1.0 / 13 - t2 / 15)))))));
    if (turned)
        r = r + 0.7853982;
    if (ay > ax)
        r = 1.5707964 - r;
    if (x < 0.0)
        r = 3.1415927 - r;
    return y < 0.0 ? -r : r;
}
export function decodeAscii(bytes: Int8Array, offset: number, length: number): string {
    const characters = charArray(length);
    let inductionVariable = 0;
    if (inductionVariable < length)
        do {
            const characterIndex = inductionVariable;
            inductionVariable = (inductionVariable + 1) | 0;
            const byteValue = bytes[(offset + characterIndex) | 0]! & 255;
            characters[characterIndex] =
                byteValue <= 127 ? numberToChar(byteValue) : _Char___init__impl__6a9atx(65533);
        } while (inductionVariable < length);
    return concatToString(characters);
}
export function encodeUtf16Be(text: string): Int8Array {
    const encoded = new Int8Array(imul(text.length, 2));
    let inductionVariable = 0;
    const last = (charSequenceLength(text) - 1) | 0;
    if (inductionVariable <= last)
        do {
            const characterIndex = inductionVariable;
            inductionVariable = (inductionVariable + 1) | 0;
            const this_0 = charCodeAt(text, characterIndex);
            const codeUnit = Char__toInt_impl_vasixd(this_0);
            encoded[imul(characterIndex, 2)] = toByte(((codeUnit >>> 8) | 0) & 255);
            encoded[(imul(characterIndex, 2) + 1) | 0] = toByte(codeUnit & 255);
        } while (inductionVariable <= last);
    return encoded;
}
export function decodeUtf16Be(bytes: Int8Array, offset: number, length: number): string {
    const charCount = (length / 2) | 0;
    const characters = charArray(charCount);
    let inductionVariable = 0;
    if (inductionVariable < charCount)
        do {
            const characterIndex = inductionVariable;
            inductionVariable = (inductionVariable + 1) | 0;
            const high = bytes[(offset + imul(characterIndex, 2)) | 0]! & 255;
            const low = bytes[(((offset + imul(characterIndex, 2)) | 0) + 1) | 0]! & 255;
            characters[characterIndex] = numberToChar((high << 8) | low);
        } while (inductionVariable < charCount);
    return concatToString(characters);
}
export class LittleEndianWriter {
    private buffer_1: Int8Array;
    private handedOut_1 = false;
    private position_1 = 0;
    constructor(initialCapacity = 65536) {
        initialCapacity = initialCapacity === undefined ? 65536 : initialCapacity;
        this.buffer_1 = new Int8Array(initialCapacity);
        this.handedOut_1 = false;
        this.position_1 = 0;
    }
    private ensure(additional: number): void {
        const needed = (this.position_1 + additional) | 0;
        if (needed > this.buffer_1.length) {
            let newSize = imul(this.buffer_1.length, 2);
            if (newSize < needed) {
                newSize = needed;
            }
            this.buffer_1 = copyOf_1(this.buffer_1, newSize);
            this.handedOut_1 = false;
        }
        else if (this.handedOut_1) {
            this.buffer_1 = this.buffer_1.slice();
            this.handedOut_1 = false;
        }
    }
    get position(): number {
        return this.position_1;
    }
    toByteArray(): Int8Array {
        if (!(this.position_1 === this.buffer_1.length))
            return copyOf_1(this.buffer_1, this.position_1);
        this.handedOut_1 = true;
        return this.buffer_1;
    }
    zeroPad(count: number): void {
        this.ensure(count);
        this.position_1 = (this.position_1 + count) | 0;
    }
    alignTo(alignment: number): void {
        const remainder = (this.position_1 % alignment) | 0;
        if (!(remainder === 0)) {
            this.zeroPad((alignment - remainder) | 0);
        }
    }
    writeU8(value: number): void {
        this.ensure(1);
        this.buffer_1[this.position_1] = toByte(value);
        this.position_1 = (this.position_1 + 1) | 0;
    }
    writeU16(value: number): void {
        this.ensure(2);
        this.buffer_1[this.position_1] = toByte(value);
        this.buffer_1[(this.position_1 + 1) | 0] = toByte((value >>> 8) | 0);
        this.position_1 = (this.position_1 + 2) | 0;
    }
    writeInt32(value: number): void {
        this.ensure(4);
        this.buffer_1[this.position_1] = toByte(value);
        this.buffer_1[(this.position_1 + 1) | 0] = toByte((value >>> 8) | 0);
        this.buffer_1[(this.position_1 + 2) | 0] = toByte((value >>> 16) | 0);
        this.buffer_1[(this.position_1 + 3) | 0] = toByte((value >>> 24) | 0);
        this.position_1 = (this.position_1 + 4) | 0;
    }
    writeFloat32(value: number): void {
        return this.writeInt32(toRawBits(value));
    }
    writeFloats(values: Float32Array): void {
        this.ensure(imul(values.length, 4));
        let at = this.position_1;
        let inductionVariable = 0;
        const last = values.length;
        while (inductionVariable < last) {
            const value = values[inductionVariable]!;
            inductionVariable = (inductionVariable + 1) | 0;
            setIntLe(this.buffer_1, at, toRawBits(value));
            at = (at + 4) | 0;
        }
        this.position_1 = at;
    }
    writeInts(values: Int32Array): void {
        this.ensure(imul(values.length, 4));
        let at = this.position_1;
        let inductionVariable = 0;
        const last = values.length;
        while (inductionVariable < last) {
            const value = values[inductionVariable]!;
            inductionVariable = (inductionVariable + 1) | 0;
            setIntLe(this.buffer_1, at, value);
            at = (at + 4) | 0;
        }
        this.position_1 = at;
    }
    writeBytes(bytes: Int8Array): void {
        this.ensure(bytes.length);
        const tmp2 = this.buffer_1;
        const destinationOffset = this.position_1;
        const endIndex = bytes.length;
        const tmp = bytes;
        arrayCopy(tmp, tmp2, destinationOffset, 0, endIndex);
        this.position_1 = (this.position_1 + bytes.length) | 0;
    }
    writeFixedString(value: string, width: number): void {
        const encoded = encodeToByteArray(value);
        if (!(encoded.length < width)) {
            const message = 'id "' +
                value +
                '" (' +
                encoded.length +
                ' bytes) does not fit a ' +
                width +
                '-byte record';
            throw new RangeError(String(message));
        }
        this.writeBytes(encoded);
        this.zeroPad((width - encoded.length) | 0);
    }
    patchInt32(offset: number, value: number): void {
        if (this.handedOut_1) {
            this.buffer_1 = this.buffer_1.slice();
            this.handedOut_1 = false;
        }
        this.buffer_1[offset] = toByte(value);
        this.buffer_1[(offset + 1) | 0] = toByte((value >>> 8) | 0);
        this.buffer_1[(offset + 2) | 0] = toByte((value >>> 16) | 0);
        this.buffer_1[(offset + 3) | 0] = toByte((value >>> 24) | 0);
    }
}
export class LittleEndianReader {
    private data_1: Int8Array;
    private position_1: number;
    constructor(data: Int8Array) {
        this.data_1 = data;
        this.position_1 = 0;
    }
    private ensure(count: number): void {
        let tmp;
        if (count >= 0 && this.position_1 >= 0) {
            const this_0 = this.position_1;
            const tmp$ret$0 = this_0 + count;
            tmp = tmp$ret$0 <= this.data_1.length;
        }
        else {
            tmp = false;
        }
        if (!tmp) {
            const message = 'MOC3 read past end at ' +
                this.position_1 +
                ' length ' +
                count +
                ' (size ' +
                this.data_1.length +
                ')';
            throw new RangeError(String(message));
        }
    }
    get_position(): number {
        return this.position_1;
    }
    get_size(): number {
        return this.data_1.length;
    }
    seek(offset: number): void {
        if (!(0 <= offset ? offset <= this.data_1.length : false)) {
            const message = 'MOC3 seek ' + offset + ' is outside 0..' + this.data_1.length;
            throw new RangeError(String(message));
        }
        this.position_1 = offset;
    }
    skip(count: number): void {
        this.ensure(count);
        this.position_1 = (this.position_1 + count) | 0;
    }
    readU8(): number {
        this.ensure(1);
        const value = this.data_1[this.position_1]! & 255;
        this.position_1 = (this.position_1 + 1) | 0;
        return value;
    }
    readU16(): number {
        this.ensure(2);
        const low = this.data_1[this.position_1]! & 255;
        const high = this.data_1[(this.position_1 + 1) | 0]! & 255;
        this.position_1 = (this.position_1 + 2) | 0;
        return (high << 8) | low;
    }
    readInt32(): number {
        this.ensure(4);
        const byte0 = this.data_1[this.position_1]! & 255;
        const byte1 = this.data_1[(this.position_1 + 1) | 0]! & 255;
        const byte2 = this.data_1[(this.position_1 + 2) | 0]! & 255;
        const byte3 = this.data_1[(this.position_1 + 3) | 0]! & 255;
        this.position_1 = (this.position_1 + 4) | 0;
        return byte0 | (byte1 << 8) | (byte2 << 16) | (byte3 << 24);
    }
    readU32(): number {
        return this.readInt32() >>> 0;
    }
    readFloat32(): number {
        const bits = this.readInt32();
        return floatFromBits(bits);
    }
    readBytes(count: number): Int8Array {
        this.ensure(count);
        const out = copyOfRange(this.data_1, this.position_1, (this.position_1 + count) | 0);
        this.position_1 = (this.position_1 + count) | 0;
        return out;
    }
    readFixedString(width: number): string {
        const raw = this.readBytes(width);
        let end = 0;
        while (end < raw.length && !(raw[end] === 0)) {
            end = (end + 1) | 0;
        }
        return decodeToString_0(raw, 0, end);
    }
}
const CRC32_TABLE: Int32Array = (() => {
    let tmp = 0;
    const tmp_0 = new Int32Array(256);
    while (tmp < 256) {
        const tmp_1 = tmp;
        let remainder = tmp_1;
        let inductionVariable = 0;
        if (inductionVariable < 8)
            do {
                inductionVariable = (inductionVariable + 1) | 0;
                let tmp_2;
                if (!((remainder & 1) === 0)) {
                    tmp_2 = ((remainder >>> 1) | 0) ^ -306674912;
                }
                else {
                    tmp_2 = (remainder >>> 1) | 0;
                }
                remainder = tmp_2;
            } while (inductionVariable < 8);
        tmp_0[tmp_1] = remainder;
        tmp = (tmp + 1) | 0;
    }
    return tmp_0;
})();
export class Crc32 {
    private remainder = -1;
    update(bytes: Int8Array | Uint8Array): void {
        let running = this.remainder;
        let inductionVariable = 0;
        const last = bytes.length;
        while (inductionVariable < last) {
            const byteValue = bytes[inductionVariable]!;
            inductionVariable = (inductionVariable + 1) | 0;
            running = CRC32_TABLE[(running ^ byteValue) & 255]! ^ ((running >>> 8) | 0);
        }
        this.remainder = running;
    }
    get value(): number {
        return ~this.remainder >>> 0;
    }
}
export function crc32(bytes: Int8Array | Uint8Array): number {
    const crc = new Crc32();
    crc.update(bytes);
    return crc.value;
}
