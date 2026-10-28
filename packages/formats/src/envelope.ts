export type A2DKind = 'A2DW' | 'A2DR';
export const RUNTIME_IMPORT_ERROR = '导入失败：这是 A2DR 运行时模型，请用播放器或 SDK 播放。';
export function identifyA2D(bytes: Uint8Array): A2DKind {
    const tag = String.fromCharCode(...bytes.subarray(0, 4));
    if (tag !== 'A2DW' && tag !== 'A2DR')
        throw new RangeError('缺少或未知 A2D 四字节标志；旧工程须使用显式迁移入口');
    return tag;
}
export function wrapA2D(zip: Uint8Array, kind: A2DKind): Uint8Array {
    const out = new Uint8Array(zip.length + 4);
    out.set(new TextEncoder().encode(kind));
    out.set(zip, 4);
    return out;
}
export function unwrapA2D(bytes: Uint8Array): {
    kind: A2DKind;
    zip: Uint8Array;
} {
    const kind = identifyA2D(bytes);
    if (bytes.length < 8 || bytes[4] !== 80 || bytes[5] !== 75 || bytes[6] !== 3 || bytes[7] !== 4)
        throw new RangeError('A2D 头后必须紧接独立 ZIP');
    return { kind, zip: bytes.subarray(4) };
}
