import { createAnimatedWebp } from './animation-encoding';
import { createGif } from './gif';
import { maxRenderBytes, type RenderFrame, type RenderReply } from './render-video-options';
let context: OffscreenCanvasRenderingContext2D | null = null;
let gif: ReturnType<typeof createGif> | undefined;
let webp: ReturnType<typeof createAnimatedWebp> | undefined;
const reply = (message: RenderReply) => self.postMessage(message);
self.onmessage = async ({ data }: MessageEvent<RenderFrame>) => {
    const { options: { size, loop, format }, bitmap, delay, last, } = data;
    try {
        context ??= new OffscreenCanvas(size, size).getContext('2d', {
            willReadFrequently: format === 'gif',
        });
        if (!context)
            throw new Error('Canvas unavailable');
        context.globalCompositeOperation = 'copy';
        context.drawImage(bitmap, 0, 0);
        let bytes: number;
        if (format === 'gif') {
            gif ??= createGif(size, loop);
            bytes = gif.append(context.getImageData(0, 0, size, size).data, delay);
        }
        else {
            webp ??= createAnimatedWebp(size, loop);
            const frame = await context.canvas.convertToBlob({ type: 'image/webp', quality: 1 });
            if (frame.type !== 'image/webp')
                return reply({ error: 'webp-unavailable' });
            bytes = webp.append(await frame.arrayBuffer(), delay);
        }
        if (bytes > maxRenderBytes)
            return reply({ error: 'too-large' });
        reply(last ? { blob: (gif ?? webp)!.finish() } : {});
    }
    catch {
        reply({ error: 'encoding' });
    }
    finally {
        bitmap.close();
    }
};
