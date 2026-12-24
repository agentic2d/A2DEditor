import { evaluateMotionConstraints } from '../../../../packages/eval/src/motion-constraints';

self.onmessage = ({ data }: MessageEvent<Parameters<typeof evaluateMotionConstraints>>) => {
    try {
        self.postMessage({ report: evaluateMotionConstraints(...data) });
    }
    catch (error) {
        self.postMessage({ error: error instanceof Error ? error.message : String(error) });
    }
};
