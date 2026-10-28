import { KOTLIN_COMPOSITE_VERTEX, KOTLIN_COMPOSITE_FRAGMENT } from './compiled-composite-shaders';
export class CompositePass {
    private program: WebGLProgram;
    private vao: WebGLVertexArrayObject;
    private destination: WebGLTexture;
    constructor(private gl: WebGL2RenderingContext) {
        const shaders: WebGLShader[] = [];
        const program = gl.createProgram(), vao = gl.createVertexArray(), destination = gl.createTexture();
        if (!program || !vao || !destination)
            throw new Error('Composite allocation');
        try {
            for (const [type, source] of [
                [gl.VERTEX_SHADER, KOTLIN_COMPOSITE_VERTEX],
                [gl.FRAGMENT_SHADER, KOTLIN_COMPOSITE_FRAGMENT],
            ] as const) {
                const shader = gl.createShader(type)!;
                shaders.push(shader);
                if (type === gl.FRAGMENT_SHADER &&
                    (!source.includes('uniform vec2 screenTexSize;') ||
                        !source.includes('texture(maskTexture, screenUv).a')))
                    throw new Error('Kotlin composite mask coordinate boundary changed');
                gl.shaderSource(shader, type === gl.FRAGMENT_SHADER
                    ? source
                        .replace('uniform vec2 screenTexSize;', 'uniform vec2 screenTexSize; uniform vec4 maskSpace;')
                        .replace('texture(maskTexture, screenUv).a', 'texture(maskTexture, ((screenUv*2.0-1.0)-maskSpace.xy)*maskSpace.zw).a')
                    : source);
                gl.compileShader(shader);
                if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
                    throw new Error(gl.getShaderInfoLog(shader) ?? 'Composite shader');
                gl.attachShader(program, shader);
            }
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS))
                throw new Error(gl.getProgramInfoLog(program) ?? 'Composite program');
        }
        catch (error) {
            gl.deleteProgram(program);
            gl.deleteVertexArray(vao);
            gl.deleteTexture(destination);
            throw error;
        }
        finally {
            for (const s of shaders)
                gl.deleteShader(s);
        }
        this.program = program;
        this.vao = vao;
        this.destination = destination;
    }
    draw(source: WebGLTexture, width: number, height: number, color: number, alpha: number, opacity: number, multiply: readonly number[], screen: readonly number[], mask?: {
        texture: WebGLTexture;
        invert: boolean;
        space?: readonly number[];
    }): void {
        const gl = this.gl;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.destination);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, width, height, 0);
        const blending = gl.isEnabled(gl.BLEND), depth = gl.isEnabled(gl.DEPTH_TEST), culling = gl.isEnabled(gl.CULL_FACE), scissor = gl.isEnabled(gl.SCISSOR_TEST);
        const program = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null, vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
        try {
            gl.disable(gl.BLEND);
            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.CULL_FACE);
            gl.disable(gl.SCISSOR_TEST);
            gl.useProgram(this.program);
            gl.bindVertexArray(this.vao);
            const at = (n: string) => gl.getUniformLocation(this.program, n);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, source);
            gl.uniform1i(at('layerTexture'), 0);
            gl.uniform1i(at('destTexture'), 1);
            gl.uniform1i(at('maskTexture'), 2);
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, mask?.texture ?? null);
            gl.uniform4fv(at('maskSpace'), Float32Array.from(mask?.space ?? [-1, -1, 0.5, 0.5]));
            gl.uniform1i(at('useMask'), mask ? 1 : 0);
            gl.uniform1i(at('invertMask'), mask?.invert ? 1 : 0);
            gl.uniform2f(at('screenTexSize'), width, height);
            gl.uniform1i(at('colorMode'), color);
            gl.uniform1i(at('alphaMode'), alpha);
            gl.uniform1f(at('opacity'), opacity);
            gl.uniform3fv(at('multiplyColor'), Float32Array.from(multiply));
            gl.uniform3fv(at('screenColor'), Float32Array.from(screen));
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        finally {
            gl.bindVertexArray(vao);
            gl.useProgram(program);
            for (const [flag, on] of [
                [gl.BLEND, blending],
                [gl.DEPTH_TEST, depth],
                [gl.CULL_FACE, culling],
                [gl.SCISSOR_TEST, scissor],
            ] as const) {
                if (on)
                    gl.enable(flag);
                else
                    gl.disable(flag);
            }
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, null);
        }
    }
    dispose() {
        this.gl.deleteProgram(this.program);
        this.gl.deleteVertexArray(this.vao);
        this.gl.deleteTexture(this.destination);
    }
}
