export const renderSizes = [256, 512, 1024] as const;
export type RenderFormat = 'gif' | 'webp';
export interface RenderOptions {
    format: RenderFormat;
    size: number;
    fps: number;
    loop: boolean;
}
export const maxRenderFrames = 1800;
export const maxRenderBytes = 128 * 1024 * 1024;
export const maxFps = (format: RenderFormat) => (format === 'gif' ? 50 : 60);
export function renderTiming(duration: number, fps: number, format: RenderFormat) {
    if (!Number.isFinite(duration) ||
        duration <= 0 ||
        !Number.isInteger(fps) ||
        fps < 1 ||
        fps > maxFps(format))
        throw new RangeError('Invalid render timing');
    const tick = format === 'gif' ? 10 : 1;
    const minDelay = format === 'gif' ? 2 : 1;
    const ticks = Math.max(minDelay, Math.round((duration * 1000) / tick));
    const count = Math.min(Math.floor(ticks / minDelay), Math.max(1, Math.round(duration * fps)));
    const boundary = (i: number) => Math.round((i * ticks) / count);
    return {
        count,
        time: (i: number) => (i * duration) / count,
        delay: (i: number) => tick * (boundary(i + 1) - boundary(i)),
    };
}
export type RenderFrame = {
    options: RenderOptions;
    bitmap: ImageBitmap;
    delay: number;
    last: boolean;
};
export type RenderReply = {
    error: 'too-large' | 'webp-unavailable' | 'encoding';
} | {
    blob?: Blob;
};
