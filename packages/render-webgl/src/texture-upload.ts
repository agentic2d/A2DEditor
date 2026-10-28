export function uploadTexturePixels(gl: WebGL2RenderingContext, texture: WebGLTexture, width: number, height: number, rgba: Uint8Array | null): void {
    for (let i = 0; i < 8; i++)
        if (gl.getError() === gl.NO_ERROR)
            break;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    const error = gl.getError();
    if (error !== gl.NO_ERROR) {
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.deleteTexture(texture);
        throw new Error(`Texture ${width} x ${height} upload failed: GL error 0x${error.toString(16)}`);
    }
}
