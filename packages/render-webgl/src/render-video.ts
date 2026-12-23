import type { EditorDocument } from '../../model/src/document';
import { createSdkMotionRenderer } from './sdk-motion-renderer';
import { renderTiming, maxRenderFrames, renderSizes, type RenderFrame, type RenderOptions, type RenderReply, } from './render-video-options';
export class RenderVideoError extends Error {
    constructor(readonly code: 'unsupported' | 'webp-unavailable' | 'too-large' | 'encoding') {
        super(code);
    }
}
async function encode(worker: Worker, frame: RenderFrame, signal: AbortSignal) {
    let abort: () => void;
    let timer: number;
    try {
        return await new Promise<Blob | undefined>((resolve, reject) => {
            signal.throwIfAborted();
            abort = () => reject(signal.reason);
            signal.addEventListener('abort', abort, { once: true });
            const fail = () => reject(new RenderVideoError('encoding'));
            timer = window.setTimeout(fail, 30000);
            worker.onerror = worker.onmessageerror = fail;
            worker.onmessage = ({ data }: MessageEvent<RenderReply>) => {
                if ('error' in data)
                    reject(new RenderVideoError(data.error));
                else
                    resolve(data.blob);
            };
            worker.postMessage(frame, [frame.bitmap]);
        });
    }
    finally {
        frame.bitmap.close();
        signal.removeEventListener('abort', abort!);
        window.clearTimeout(timer!);
        worker.onerror = worker.onmessageerror = worker.onmessage = null;
    }
}
export async function renderVideo(doc: EditorDocument, motionId: string, options: RenderOptions, signal: AbortSignal, progress: (completed: number) => void): Promise<Blob> {
    signal.throwIfAborted();
    const motion = doc.authoring?.motions?.find((m) => m.id === motionId);
    if (!motion || !renderSizes.some((s) => s === options.size))
        throw new RangeError('Invalid render request');
    const timing = renderTiming(motion.duration, options.fps, options.format);
    if (timing.count > maxRenderFrames)
        throw new RenderVideoError('too-large');
    if (typeof OffscreenCanvas === 'undefined' ||
        typeof createImageBitmap === 'undefined' ||
        typeof Worker === 'undefined')
        throw new RenderVideoError('unsupported');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = options.size;
    let renderer: Awaited<ReturnType<typeof createSdkMotionRenderer>> | undefined;
    let worker: Worker | undefined;
    try {
        renderer = await createSdkMotionRenderer(doc, motion.id, canvas, signal);
        signal.throwIfAborted();
        worker = new Worker(new URL('./render-video.worker.ts', import.meta.url), { type: 'module' });
        for (let i = 0; i < timing.count; i++) {
            renderer.draw(timing.time(i));
            const bitmap = await createImageBitmap(canvas);
            const last = i + 1 === timing.count;
            const blob = await encode(worker, { options, bitmap, delay: timing.delay(i), last }, signal);
            signal.throwIfAborted();
            progress(i + 1);
            if (last && blob?.size)
                return blob;
        }
        throw new RenderVideoError('encoding');
    }
    finally {
        worker?.terminate();
        renderer?.dispose();
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
