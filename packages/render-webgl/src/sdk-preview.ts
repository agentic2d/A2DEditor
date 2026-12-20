import type { PreviewProvider } from '../../edit/src/resources';
import { exportRuntimeArchive } from '../../formats/src/runtime-archive';
export const renderSdkPreview: PreviewProvider = async (snapshot, parameters, signal, options) => {
    if (options?.includeLayerIds ||
        options?.annotateLayerIds ||
        options?.annotateDeformerIds ||
        options?.pointIndices ||
        options?.grid ||
        options?.frame) {
        throw new Error('SDK full-frame preview does not support editor overlays or filtered frames');
    }
    signal.throwIfAborted();
    const bytes = await exportRuntimeArchive(snapshot.document, { geometry: 'native' });
    signal.throwIfAborted();
    const sdkUrl = new URL(`${(import.meta as ImportMeta & {
        env: {
            BASE_URL: string;
        };
    }).env.BASE_URL}sdk/a2d-framework.min.js`, location.href);
    const { loadA2D } = await import(sdkUrl.href);
    const runtime = await loadA2D(bytes, { signal, wasmUrl: new URL('a2d-core.wasm', sdkUrl).href });
    const canvas = document.createElement('canvas');
    const size = options?.targetLongEdge ?? 1024;
    canvas.width = size;
    canvas.height = size;
    const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true });
    try {
        signal.throwIfAborted();
        if (!gl)
            throw new Error('SDK preview requires WebGL2');
        await runtime.framework.createRenderer(gl);
        signal.throwIfAborted();
        const model = runtime.model;
        model.parameters.values.set(model.parameters.defaultValues);
        for (const [id, value] of Object.entries(parameters)) {
            const i = model.parameters.ids.indexOf(id);
            if (i >= 0)
                model.parameters.values[i] = value;
        }
        model.update();
        const bounds = [Infinity, Infinity, -Infinity, -Infinity];
        const d = model.drawables;
        for (let i = 0; i < d.ids.length; i++) {
            if (d.opacities[i] <= 0)
                continue;
            const v = d.vertexPositions[i];
            for (let j = 0; j < v.length; j += 2) {
                bounds[0] = Math.min(bounds[0]!, v[j]);
                bounds[1] = Math.min(bounds[1]!, v[j + 1]);
                bounds[2] = Math.max(bounds[2]!, v[j]);
                bounds[3] = Math.max(bounds[3]!, v[j + 1]);
            }
        }
        if (!bounds.every(Number.isFinite))
            throw new Error('SDK preview has no visible geometry');
        const scale = 1.9 / Math.max(bounds[2]! - bounds[0]!, bounds[3]! - bounds[1]!);
        const matrix = new Float32Array(16);
        matrix[0] = matrix[5] = scale;
        matrix[10] = matrix[15] = 1;
        matrix[12] = (-(bounds[0]! + bounds[2]!) / 2) * scale;
        matrix[13] = (-(bounds[1]! + bounds[3]!) / 2) * scale;
        gl.viewport(0, 0, size, size);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        runtime.framework.draw(matrix);
        gl.finish();
        signal.throwIfAborted();
        return {
            revision: snapshot.revision,
            head: snapshot.head,
            projectId: snapshot.projectId,
            parameters: { ...parameters },
            mimeType: 'image/png',
            data: canvas.toDataURL('image/png').split(',')[1]!,
            width: size,
            height: size,
        };
    }
    finally {
        runtime.dispose();
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }
};
