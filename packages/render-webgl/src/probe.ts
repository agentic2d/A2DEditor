export function renderProbe(canvas: HTMLCanvasElement, fraction: number): number[] {
    const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl)
        throw new Error('WebGL2 unavailable');
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(fraction, 0.25, 1 - fraction, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pixel = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (gl.getError() !== gl.NO_ERROR)
        throw new Error('GL probe failed');
    return Array.from(pixel);
}
