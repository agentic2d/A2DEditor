const staged = new Map<string, {
    width: number;
    height: number;
    rgba: Uint8Array;
}>();
export async function stagePixels(width: number, height: number, rgba: Uint8Array) {
    if (!Number.isSafeInteger(width) ||
        !Number.isSafeInteger(height) ||
        width < 1 ||
        height < 1 ||
        width > 1048576 ||
        height > 1048576 ||
        rgba.length > 4194304 ||
        rgba.length !== width * height * 4)
        throw new RangeError('Invalid staged RGBA dimensions or budget');
    const copy = rgba.slice();
    const digest = await crypto.subtle.digest('SHA-256', copy);
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    const token = `pixels_${hex.slice(0, 24)}_${width}x${height}`;
    staged.delete(token);
    staged.set(token, { width, height, rgba: copy });
    if (staged.size > 8)
        staged.delete(staged.keys().next().value!);
    return token;
}
export function resolvePixels(token: string) {
    const pixels = staged.get(token);
    if (!pixels)
        throw new RangeError('Staged pixels are no longer held; stage the pixels again');
    staged.delete(token);
    staged.set(token, pixels);
    return { ...pixels, rgba: pixels.rgba.slice() };
}
