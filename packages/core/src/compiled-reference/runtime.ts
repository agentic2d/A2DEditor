export const imul = Math.imul;
export const numberToChar = (value: number): number => value & 0xffff;
export const _Char___init__impl__6a9atx = numberToChar;
export const Char__toInt_impl_vasixd = numberToChar;
export const charSequenceLength = (value: string): number => value.length;
export const charCodeAt = (value: string, index: number): number => value.charCodeAt(index);
export const toByte = (value: number): number => (value << 24) >> 24;
export const charArray = (length: number): Uint16Array => new Uint16Array(length);
export function concatToString(value: Uint16Array): string {
    let result = '';
    for (let offset = 0; offset < value.length; offset += 8192) {
        result += String.fromCharCode(...value.subarray(offset, offset + 8192));
    }
    return result;
}
export function copyOf_1(value: Int8Array, size: number): Int8Array {
    const output = new Int8Array(size);
    output.set(value.subarray(0, size));
    return output;
}
export function arrayCopy(source: Int8Array, destination: Int8Array, destinationOffset: number, startIndex: number, endIndex: number): void {
    if (startIndex < 0 ||
        endIndex > source.length ||
        startIndex > endIndex ||
        destinationOffset < 0 ||
        destinationOffset + endIndex - startIndex > destination.length) {
        throw new RangeError('Invalid byte-array copy range');
    }
    destination.set(source.subarray(startIndex, endIndex), destinationOffset);
}
const floatScratch = new DataView(new ArrayBuffer(4));
export function toRawBits(value: number): number {
    floatScratch.setFloat32(0, value, true);
    return floatScratch.getInt32(0, true);
}
export function encodeToByteArray(value: string): Int8Array {
    const encoded = new TextEncoder().encode(value);
    return new Int8Array(encoded.buffer, encoded.byteOffset, encoded.byteLength);
}
export function setIntLe(bytes: Int8Array, at: number, value: number): void {
    bytes[at] = value;
    bytes[at + 1] = value >>> 8;
    bytes[at + 2] = value >>> 16;
    bytes[at + 3] = value >>> 24;
}
export function floatFromBits(value: number): number {
    floatScratch.setInt32(0, value, true);
    return floatScratch.getFloat32(0, true);
}
export function copyOfRange(value: Int8Array, start: number, end: number): Int8Array {
    return value.slice(start, end);
}
export function decodeToString_0(value: Int8Array, start: number, end: number): string {
    return new TextDecoder().decode(value.subarray(start, end));
}
