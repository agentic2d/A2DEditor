import type { EditorDocument } from '../../../packages/model/src/document';
import type { BrushJob, BrushResult } from './brush-preview';
export class BrushQueue {
    private worker?: Worker;
    private timer?: number;
    private next?: BrushJob;
    private busy = false;
    private pending?: Extract<BrushResult, {
        document: EditorDocument;
    }>;
    released = false;
    constructor(private source: EditorDocument, private onPreview: (doc: EditorDocument) => void, private onFinish: (result?: BrushResult) => void) { }
    submit(job: BrushJob) {
        if (this.busy) {
            this.next = job;
            return;
        }
        this.busy = true;
        const first = !this.worker;
        if (!this.worker) {
            const worker = new Worker(new URL('./brush-preview.worker.ts', import.meta.url), {
                type: 'module',
            });
            this.worker = worker;
            worker.onerror = (e) => {
                if (this.worker === worker)
                    this.onFinish({ error: e.message });
            };
            worker.onmessage = ({ data }: MessageEvent<BrushResult>) => {
                if (this.worker !== worker)
                    return;
                clearTimeout(this.timer);
                this.busy = false;
                if ('error' in data) {
                    this.onFinish(data);
                    return;
                }
                if ('document' in data)
                    this.pending = data;
                if (!this.released && this.pending)
                    this.onPreview(this.pending.document);
                if (this.next) {
                    const next = this.next;
                    this.next = undefined;
                    this.submit(next);
                }
                else if (this.released)
                    this.onFinish(this.pending);
            };
        }
        this.timer = window.setTimeout(() => this.onFinish({ error: 'Brush preview timed out' }), 15000);
        this.worker.postMessage(first ? { ...job, source: this.source } : job);
    }
    release() {
        this.released = true;
        if (!this.busy)
            this.onFinish(this.pending);
    }
    reset() {
        clearTimeout(this.timer);
        this.worker?.terminate();
        this.worker = undefined;
        this.next = undefined;
        this.pending = undefined;
        this.busy = false;
    }
}
