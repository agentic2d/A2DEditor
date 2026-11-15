import { scanQualityAsync } from './quality-scan';
import type { EditorDocument } from '../../model/src/document';
const scope = self as unknown as {
    onmessage: ((event: MessageEvent<{
        document: EditorDocument;
        mode: 'axes' | 'pairs';
    }>) => void) | null;
    postMessage: (value: unknown) => void;
};
scope.onmessage = async ({ data }) => {
    try {
        const result = await scanQualityAsync(data.document, data.mode, {
            signal: new AbortController().signal,
            progress: (value, message) => scope.postMessage({ type: 'progress', value, message }),
        });
        scope.postMessage({ type: 'result', result });
    }
    catch (error) {
        scope.postMessage({ type: 'error', message: String(error) });
    }
};
