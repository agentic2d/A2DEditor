import type { EditorKernel } from './kernel';
import { OperationJobs } from './operation-jobs';
import { scanQualityBackground } from './quality-scan-client';
export class QualityJobs {
    private runner = new OperationJobs();
    constructor(private kernel: EditorKernel) { }
    start(mode: 'axes' | 'pairs') {
        const input = this.kernel.inspect();
        return this.runner.start('quality_scan', input.head, async (context) => {
            await new Promise((resolve) => setTimeout(resolve, 0));
            context.signal.throwIfAborted();
            context.progress(0.1, 'Evaluating captured model');
            const quality = await scanQualityBackground(input.document, mode, context);
            context.signal.throwIfAborted();
            return { state: input.head, revision: input.revision, quality };
        });
    }
    read(id: string) {
        const job = this.runner.read(id);
        return { ...job, stale: job.inputState !== this.kernel.inspect().head };
    }
    cancel(id: string) {
        this.runner.cancel(id);
        return this.read(id);
    }
    dispose() {
        this.runner.dispose();
    }
}
const stores = new WeakMap<EditorKernel, QualityJobs>();
export function qualityJobs(kernel: EditorKernel) {
    let jobs = stores.get(kernel);
    if (!jobs) {
        jobs = new QualityJobs(kernel);
        stores.set(kernel, jobs);
    }
    return jobs;
}
