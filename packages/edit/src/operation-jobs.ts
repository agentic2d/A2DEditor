export type JobStatus = 'QUEUED' | 'RUNNING' | 'CANCELLING' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
export interface OperationJob {
    id: string;
    operation: string;
    inputState: string;
    status: JobStatus;
    progress: number;
    message: string;
    result?: unknown;
    error?: string;
}
export class OperationJobs {
    private entries = new Map<string, {
        snapshot: OperationJob;
        controller: AbortController;
    }>();
    private closed = false;
    start(operation: string, inputState: string, action: (context: {
        signal: AbortSignal;
        progress: (value: number, message: string) => void;
        committed: (result: unknown) => void;
    }) => Promise<unknown>) {
        if (this.closed || !operation.trim())
            throw new Error('Job runner unavailable');
        for (const [id, entry] of this.entries)
            if (this.entries.size >= 256 &&
                ['COMPLETED', 'FAILED', 'CANCELLED'].includes(entry.snapshot.status))
                this.entries.delete(id);
        if (this.entries.size >= 256)
            throw new RangeError('Job budget');
        const id = crypto.randomUUID(), controller = new AbortController();
        const snapshot: OperationJob = {
            id,
            operation,
            inputState,
            status: 'QUEUED',
            progress: 0,
            message: 'Queued',
        };
        this.entries.set(id, { snapshot, controller });
        let committed = false, result: unknown;
        void Promise.resolve().then(async () => {
            try {
                controller.signal.throwIfAborted();
                snapshot.status = 'RUNNING';
                snapshot.message = 'Running';
                const output = await action({
                    signal: controller.signal,
                    progress: (value, message) => {
                        controller.signal.throwIfAborted();
                        if (!Number.isFinite(value) || value < 0 || value > 1)
                            throw new RangeError('Invalid job progress');
                        snapshot.progress = Math.max(snapshot.progress, value);
                        snapshot.message = message;
                    },
                    committed: (value) => {
                        committed = true;
                        result = structuredClone(value);
                    },
                });
                controller.signal.throwIfAborted();
                result = structuredClone(output);
                snapshot.status = 'COMPLETED';
            }
            catch (error) {
                snapshot.status = committed
                    ? 'COMPLETED'
                    : controller.signal.aborted
                        ? 'CANCELLED'
                        : 'FAILED';
                if (snapshot.status === 'FAILED')
                    snapshot.error = String(error);
            }
            if (snapshot.status === 'COMPLETED') {
                snapshot.progress = 1;
                snapshot.result = result;
            }
            snapshot.message = snapshot.status;
        });
        return this.read(id);
    }
    read(id: string) {
        const entry = this.entries.get(id);
        if (!entry)
            throw new RangeError('Unknown job');
        return structuredClone(entry.snapshot);
    }
    cancel(id: string) {
        const entry = this.entries.get(id);
        if (!entry)
            throw new RangeError('Unknown job');
        if (['QUEUED', 'RUNNING', 'CANCELLING'].includes(entry.snapshot.status)) {
            entry.snapshot.status = 'CANCELLING';
            entry.controller.abort();
        }
        return this.read(id);
    }
    dispose() {
        this.closed = true;
        for (const entry of this.entries.values())
            entry.controller.abort();
    }
}
