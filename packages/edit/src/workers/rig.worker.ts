import { generateRig } from '../commands/rig-generate';
import type { EditorDocument } from '../../../model/src/document';
self.onmessage = (event: MessageEvent<EditorDocument>) => {
    try {
        self.postMessage({ document: generateRig(event.data) });
    }
    catch (error) {
        self.postMessage({ error: error instanceof Error ? error.message : String(error) });
    }
};
