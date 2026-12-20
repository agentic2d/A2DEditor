import { prepareSourceMeshes } from '../../../../packages/edit/src/source-mesh-batch';
self.onmessage = ({ data }: MessageEvent<Parameters<typeof prepareSourceMeshes>>) => {
    try {
        self.postMessage({ preview: prepareSourceMeshes(...data) });
    }
    catch (error) {
        self.postMessage({ error: String(error) });
    }
};
