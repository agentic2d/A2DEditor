import type { EditorDocument } from '../../model/src/document';
import { sampleMotion } from '../../eval/src/motion';
import { exportRuntimeArchive } from '../../formats/src/runtime-archive';
export async function loadSdkRuntime(doc: EditorDocument, signal: AbortSignal) {
    signal.throwIfAborted();
    const bytes = await exportRuntimeArchive(doc, { geometry: 'native' });
    signal.throwIfAborted();
    const sdkUrl = new URL(`${(import.meta as ImportMeta & {
        env: {
            BASE_URL: string;
        };
    }).env.BASE_URL}sdk/a2d-framework.min.js`, location.href);
    const { loadA2D } = await import(sdkUrl.href);
    signal.throwIfAborted();
    return loadA2D(bytes, { signal, wasmUrl: new URL('a2d-core.wasm', sdkUrl).href });
}
export async function createSdkMotionRenderer(doc: EditorDocument, motionId: string, canvas: HTMLCanvasElement, signal: AbortSignal) {
    const runtime = await loadSdkRuntime(doc, signal);
    try {
        signal.throwIfAborted();
        const gl = canvas.getContext('webgl2', { premultipliedAlpha: true });
        if (!gl)
            throw new Error('SDK playback requires WebGL2');
        await runtime.framework.createRenderer(gl);
        signal.throwIfAborted();
        const model = runtime.model;
        model.parameters.values.set(model.parameters.defaultValues);
        model.update();
        const bounds = [Infinity, Infinity, -Infinity, -Infinity];
        for (const vertices of model.drawables.vertexPositions as Float32Array[]) {
            for (let i = 0; i < vertices.length; i += 2) {
                bounds[0] = Math.min(bounds[0]!, vertices[i]!);
                bounds[1] = Math.min(bounds[1]!, vertices[i + 1]!);
                bounds[2] = Math.max(bounds[2]!, vertices[i]!);
                bounds[3] = Math.max(bounds[3]!, vertices[i + 1]!);
            }
        }
        const span = Math.max(bounds[2]! - bounds[0]!, bounds[3]! - bounds[1]!);
        if (!Number.isFinite(span) || span <= 0)
            throw new Error('SDK playback has no geometry');
        const matrix = new Float32Array(16);
        matrix[0] = matrix[5] = 1.9 / span;
        matrix[10] = matrix[15] = 1;
        matrix[12] = (-(bounds[0]! + bounds[2]!) * matrix[0]!) / 2;
        matrix[13] = (-(bounds[1]! + bounds[3]!) * matrix[5]!) / 2;
        return {
            dispose: () => runtime.dispose(),
            draw(time: number) {
                signal.throwIfAborted();
                if (gl.isContextLost())
                    throw new Error('SDK playback context lost');
                model.parameters.values.set(model.parameters.defaultValues);
                for (const [id, value] of Object.entries(sampleMotion(doc, motionId, time))) {
                    const index = model.parameters.ids.indexOf(id);
                    if (index >= 0)
                        model.parameters.values[index] = value;
                }
                model.update();
                gl.viewport(0, 0, canvas.width, canvas.height);
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);
                runtime.framework.draw(matrix);
            },
        };
    }
    catch (error) {
        runtime.dispose();
        throw error;
    }
}
