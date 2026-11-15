import type { EditorDocument } from '../../model/src/document';
import { scanQualityAsync, type scanQuality } from './quality-scan';
export function scanQualityBackground(document: EditorDocument, mode: 'axes' | 'pairs', context: {
    signal: AbortSignal;
    progress: (value: number, message: string) => void;
}): Promise<ReturnType<typeof scanQuality>> {
    if (typeof Worker === 'undefined')
        return scanQualityAsync(document, mode, context);
    context.signal.throwIfAborted();
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL('./quality-scan.worker.ts', import.meta.url), {
            type: 'module',
        });
        const cleanup = () => {
            worker.terminate();
            context.signal.removeEventListener('abort', abort);
        };
        const abort = () => {
            cleanup();
            reject(context.signal.reason ?? new DOMException('Cancelled', 'AbortError'));
        };
        context.signal.addEventListener('abort', abort, { once: true });
        worker.onerror = (event) => {
            cleanup();
            reject(new Error(event.message));
        };
        worker.onmessage = ({ data }) => {
            if (data.type === 'progress') {
                try {
                    context.progress(data.value, data.message);
                }
                catch (error) {
                    cleanup();
                    reject(error);
                }
                return;
            }
            cleanup();
            if (data.type === 'result')
                resolve(data.result);
            else
                reject(new Error(data.message));
        };
        try {
            worker.postMessage({ document, mode });
        }
        catch (error) {
            cleanup();
            reject(error);
        }
    });
}
