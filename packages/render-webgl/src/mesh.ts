import { uploadTexturePixels } from './texture-upload';
import { fittedMaskSpace, FITTED_MASK_SIZE } from './mask-space';
import { CompositePass } from './composite-pass';
import { COLOR_MODES, ALPHA_MODES, type PartComposite } from '../../model/src/composite';
import type { MeshAppearance } from '../../model/src/appearance';
export class MeshRenderer {
    private readonly gl: WebGL2RenderingContext;
    private readonly program: WebGLProgram;
    private readonly vertices: WebGLBuffer;
    private readonly indices: WebGLBuffer;
    private readonly vao: WebGLVertexArrayObject;
    private disposed = false;
    private compositePass: CompositePass | null = null;
    private maskTargets: {
        texture: WebGLTexture;
        framebuffer: WebGLFramebuffer;
        width: number;
        height: number;
        space?: readonly [
            number,
            number,
            number,
            number
        ];
    }[] = [];
    private maskDepth = 0;
    private maskTexture: WebGLTexture | null = null;
    private maskPass = false;
    private masked = false;
    private invertMask = false;
    private maskSpace: readonly [
        number,
        number,
        number,
        number
    ] = [-1, -1, 0.5, 0.5];
    private layers: {
        texture: WebGLTexture;
        framebuffer: WebGLFramebuffer;
        previous: WebGLFramebuffer | null;
    }[] = [];
    private background: readonly [
        number,
        number,
        number,
        number
    ] = [0.04, 0.06, 0.1, 1];
    setBackground(rgba: readonly [
        number,
        number,
        number,
        number
    ]): void {
        this.background = rgba;
    }
    clear(): void {
        const gl = this.gl;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(...this.background);
        gl.clear(gl.COLOR_BUFFER_BIT);
    }
    beginLayer(): void {
        const gl = this.gl;
        if (this.layers.length >= 8)
            throw new RangeError('Offscreen nesting budget');
        const texture = gl.createTexture(), framebuffer = gl.createFramebuffer();
        if (!texture || !framebuffer)
            throw new Error('Offscreen allocation');
        const previous = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
        try {
            uploadTexturePixels(gl, texture, this.canvas.width, this.canvas.height, null);
        }
        catch (error) {
            gl.deleteFramebuffer(framebuffer);
            throw error;
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
            throw new Error('Offscreen framebuffer incomplete');
        this.layers.push({ texture, framebuffer, previous });
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindTexture(gl.TEXTURE_2D, null);
    }
    endLayer(opacity: number, multiply: readonly [
        number,
        number,
        number
    ] = [1, 1, 1], screen: readonly [
        number,
        number,
        number
    ] = [0, 0, 0], composite?: PartComposite): void {
        const gl = this.gl, layer = this.layers.pop();
        if (!layer)
            throw new Error('No offscreen layer');
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.previous);
        if ((composite && (composite.color !== 'Normal' || composite.alpha !== 'Over')) ||
            this.masked) {
            try {
                this.compositePass ??= new CompositePass(gl);
                this.compositePass.draw(layer.texture, this.canvas.width, this.canvas.height, COLOR_MODES.indexOf(composite?.color ?? 'Normal'), ALPHA_MODES.indexOf(composite?.alpha ?? 'Over'), opacity, multiply, screen, this.masked && this.maskTexture
                    ? { texture: this.maskTexture, invert: this.invertMask, space: this.maskSpace }
                    : undefined);
            }
            finally {
                gl.deleteFramebuffer(layer.framebuffer);
                gl.deleteTexture(layer.texture);
            }
            return;
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, layer.texture);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE0);
        const previousTexture = this.texture;
        this.texture = layer.texture;
        this.uvBuffer ??= gl.createBuffer();
        gl.bindVertexArray(this.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
        try {
            this.draw(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), new Uint16Array([0, 1, 2, 0, 2, 3]), false, opacity, {
                multiply,
                screen,
                blend: 'normal',
            }, false, true);
        }
        finally {
            this.texture = previousTexture;
            gl.deleteFramebuffer(layer.framebuffer);
            gl.deleteTexture(layer.texture);
        }
    }
    beginMask(bounds?: readonly [
        number,
        number,
        number,
        number
    ]): void {
        const gl = this.gl;
        if (this.disposed)
            throw new Error('Renderer disposed');
        if (this.maskDepth >= 8)
            throw new RangeError('Mask nesting budget');
        let target = this.maskTargets[this.maskDepth];
        if (!target) {
            const texture = gl.createTexture(), framebuffer = gl.createFramebuffer();
            if (!texture || !framebuffer) {
                gl.deleteTexture(texture);
                gl.deleteFramebuffer(framebuffer);
                throw new Error('Mask allocation');
            }
            target = { texture, framebuffer, width: 0, height: 0 };
            this.maskTargets.push(target);
        }
        target.space = fittedMaskSpace(bounds);
        const targetWidth = target.space ? FITTED_MASK_SIZE : this.canvas.width, targetHeight = target.space ? FITTED_MASK_SIZE : this.canvas.height;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, target.texture);
        if (target.width !== targetWidth || target.height !== targetHeight) {
            try {
                uploadTexturePixels(gl, target.texture, targetWidth, targetHeight, null);
            }
            catch (error) {
                gl.deleteFramebuffer(target.framebuffer);
                this.maskTargets.splice(this.maskDepth, 1);
                gl.activeTexture(gl.TEXTURE0);
                throw error;
            }
            target.width = targetWidth;
            target.height = targetHeight;
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
            throw new Error('Mask framebuffer incomplete');
        gl.disable(gl.SCISSOR_TEST);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE0);
        this.maskDepth++;
        this.maskPass = true;
        this.masked = false;
    }
    endMask(invert: boolean): void {
        if (!this.maskDepth)
            throw new Error('No mask pass');
        const gl = this.gl;
        this.maskDepth--;
        this.maskTexture = this.maskTargets[this.maskDepth]!.texture;
        this.maskSpace = this.maskTargets[this.maskDepth]!.space ?? [-1, -1, 0.5, 0.5];
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.maskDepth
            ? this.maskTargets[this.maskDepth - 1]!.framebuffer
            : (this.layers.at(-1)?.framebuffer ?? null));
        this.maskPass = this.maskDepth > 0;
        this.masked = true;
        this.invertMask = invert;
    }
    disableMaskSampling(): void {
        this.masked = false;
    }
    clearMask(): void {
        this.maskDepth = 0;
        this.maskPass = false;
        this.masked = false;
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.layers.at(-1)?.framebuffer ?? null);
    }
    private maskRect: readonly [
        number,
        number,
        number,
        number
    ] | null = null;
    setMask(rect: readonly [
        number,
        number,
        number,
        number
    ] | null): void {
        this.maskRect = rect;
    }
    private uvBuffer: WebGLBuffer | null = null;
    private texture: WebGLTexture | null = null;
    constructor(private readonly canvas: HTMLCanvasElement) {
        const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
        if (!gl)
            throw new Error('WebGL2 unavailable');
        this.gl = gl;
        const shaders: WebGLShader[] = [];
        let program: WebGLProgram | null = null;
        try {
            for (const [type, source] of [
                [
                    gl.VERTEX_SHADER,
                    '#version 300 es\nlayout(location=0) in vec2 position;layout(location=1) in vec2 uv;out vec2 texUV; void main(){texUV=uv;gl_Position=vec4(position,0.,1.);}',
                ],
                [
                    gl.FRAGMENT_SHADER,
                    '#version 300 es\nprecision highp float;in vec2 texUV;uniform sampler2D image;uniform bool textured;uniform bool premultiplied;uniform float opacity;uniform vec3 multiplyColor;uniform vec3 screenColor;uniform sampler2D maskImage;uniform bool masked;uniform bool invertMask;uniform bool maskPass;uniform vec2 viewport;uniform vec4 maskSpace;uniform vec4 drawSpace;out vec4 color;vec2 maskUV(){vec2 world=(gl_FragCoord.xy/viewport)/drawSpace.zw+drawSpace.xy;return (world-maskSpace.xy)*maskSpace.zw;}void main(){color=textured?texture(image,texUV):vec4(0.2,0.8,0.6,1.);if(maskPass){float coverage=masked?texture(maskImage,maskUV()).a:1.;if(masked&&invertMask)coverage=1.-coverage;color=vec4(0.,0.,0.,color.a*coverage);return;}if(premultiplied&&color.a>0.)color.rgb/=color.a;color.rgb*=multiplyColor;color.rgb=color.rgb+screenColor-color.rgb*screenColor;color.rgb*=color.a;color*=opacity;if(masked){float coverage=texture(maskImage,maskUV()).a;color*=invertMask?1.-coverage:coverage;}}',
                ],
            ] as const) {
                const shader = gl.createShader(type);
                if (!shader)
                    throw new Error('Shader allocation failed');
                shaders.push(shader);
                gl.shaderSource(shader, source);
                gl.compileShader(shader);
                if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
                    throw new Error(gl.getShaderInfoLog(shader) || 'Shader compile failed');
            }
            program = gl.createProgram();
            if (!program)
                throw new Error('Program allocation failed');
            shaders.forEach((shader) => gl.attachShader(program!, shader));
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS))
                throw new Error(gl.getProgramInfoLog(program) || 'Link failed');
            this.program = program;
        }
        catch (error) {
            if (program)
                gl.deleteProgram(program);
            throw error;
        }
        finally {
            shaders.forEach((shader) => gl.deleteShader(shader));
        }
        const vertices = gl.createBuffer(), indices = gl.createBuffer(), vao = gl.createVertexArray();
        if (!vertices || !indices || !vao) {
            gl.deleteBuffer(vertices);
            gl.deleteBuffer(indices);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(this.program);
            throw new Error('Buffer allocation failed');
        }
        this.vertices = vertices;
        this.indices = indices;
        this.vao = vao;
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
        gl.bindVertexArray(null);
    }
    clearTexture(): void {
        const gl = this.gl;
        gl.deleteTexture(this.texture);
        this.texture = null;
        gl.deleteBuffer(this.uvBuffer);
        this.uvBuffer = null;
        gl.bindVertexArray(this.vao);
        gl.disableVertexAttribArray(1);
        gl.vertexAttrib2f(1, 0, 0);
        gl.bindVertexArray(null);
    }
    setTexture(width: number, height: number, rgba: Uint8Array, uvs: Float32Array): void {
        if (this.disposed ||
            !Number.isSafeInteger(width) ||
            !Number.isSafeInteger(height) ||
            width < 1 ||
            height < 1 ||
            rgba.length !== width * height * 4 ||
            uvs.length % 2)
            throw new RangeError('Invalid texture');
        const gl = this.gl;
        this.texture ??= gl.createTexture();
        this.uvBuffer ??= gl.createBuffer();
        if (!this.texture || !this.uvBuffer)
            throw new Error('Texture allocation');
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        try {
            uploadTexturePixels(gl, this.texture, width, height, rgba);
        }
        catch (error) {
            this.texture = null;
            throw error;
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        this.setTextureCoordinates(uvs);
    }
    setTextureCoordinates(uvs: Float32Array): void {
        if (this.disposed || !this.texture || !this.uvBuffer || uvs.length % 2)
            throw new RangeError('Invalid texture coordinates');
        const gl = this.gl;
        gl.bindVertexArray(this.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
    }
    draw(positions: Float32Array, indices: Uint16Array, clear = true, opacity = 1, appearance?: Pick<MeshAppearance, 'multiply' | 'screen' | 'blend'>, culling = false, premultiplied = false): void {
        if (this.disposed)
            throw new Error('Renderer disposed');
        if ((!positions.length && indices.length !== 0) ||
            positions.length % 2 ||
            positions.some((v) => !Number.isFinite(v)) ||
            indices.length % 3 ||
            indices.some((i) => i >= positions.length / 2))
            throw new RangeError('Invalid mesh');
        const gl = this.gl;
        if (gl.isContextLost())
            throw new Error('WebGL context lost');
        const activeMask = this.maskPass ? this.maskTargets[this.maskDepth - 1] : undefined;
        gl.viewport(0, 0, activeMask?.width ?? this.canvas.width, activeMask?.height ?? this.canvas.height);
        if (activeMask?.space) {
            const [x, y, sx, sy] = activeMask.space;
            positions = Float32Array.from(positions, (v, i) => i % 2 ? (v - y) * sy * 2 - 1 : (v - x) * sx * 2 - 1);
        }
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        if (culling) {
            gl.enable(gl.CULL_FACE);
            gl.cullFace(gl.BACK);
            gl.frontFace(gl.CCW);
        }
        else
            gl.disable(gl.CULL_FACE);
        gl.clearColor(...this.background);
        gl.disable(gl.SCISSOR_TEST);
        if (clear && !this.maskPass)
            gl.clear(gl.COLOR_BUFFER_BIT);
        if (this.maskRect) {
            const [l, b, r, t] = this.maskRect;
            gl.enable(gl.SCISSOR_TEST);
            gl.scissor(Math.round(((l + 1) * this.canvas.width) / 2), Math.round(((b + 1) * this.canvas.height) / 2), Math.round(((r - l) * this.canvas.width) / 2), Math.round(((t - b) * this.canvas.height) / 2));
        }
        gl.useProgram(this.program);
        gl.uniform1i(gl.getUniformLocation(this.program, 'maskPass'), this.maskPass ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(this.program, 'masked'), this.masked ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(this.program, 'invertMask'), this.invertMask ? 1 : 0);
        gl.uniform4fv(gl.getUniformLocation(this.program, 'maskSpace'), Float32Array.from(this.maskSpace));
        gl.uniform4fv(gl.getUniformLocation(this.program, 'drawSpace'), Float32Array.from(activeMask?.space ?? [-1, -1, 0.5, 0.5]));
        gl.uniform2f(gl.getUniformLocation(this.program, 'viewport'), activeMask?.width ?? this.canvas.width, activeMask?.height ?? this.canvas.height);
        gl.uniform1i(gl.getUniformLocation(this.program, 'maskImage'), 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.masked ? this.maskTexture : null);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(gl.getUniformLocation(this.program, 'opacity'), opacity);
        gl.uniform3fv(gl.getUniformLocation(this.program, 'multiplyColor'), appearance?.multiply ?? [1, 1, 1]);
        gl.uniform3fv(gl.getUniformLocation(this.program, 'screenColor'), appearance?.screen ?? [0, 0, 0]);
        gl.uniform1i(gl.getUniformLocation(this.program, 'premultiplied'), premultiplied ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(this.program, 'textured'), this.texture ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(this.program, 'image'), 0);
        if (this.texture) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.texture);
        }
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(!this.maskPass && appearance?.blend === 'multiplicative' ? gl.DST_COLOR : gl.ONE, !this.maskPass && appearance?.blend === 'additive' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(this.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);
        gl.disable(gl.SCISSOR_TEST);
        const error = gl.getError();
        if (error !== gl.NO_ERROR)
            throw new Error(`Mesh draw failed: ${error}`);
    }
    dispose(): void {
        this.compositePass?.dispose();
        this.compositePass = null;
        if (this.disposed)
            return;
        this.disposed = true;
        const gl = this.gl;
        for (const target of this.maskTargets) {
            gl.deleteTexture(target.texture);
            gl.deleteFramebuffer(target.framebuffer);
        }
        this.maskTargets = [];
        for (const layer of this.layers) {
            gl.deleteTexture(layer.texture);
            gl.deleteFramebuffer(layer.framebuffer);
        }
        this.layers = [];
        gl.deleteTexture(this.texture);
        gl.deleteBuffer(this.uvBuffer);
        gl.deleteBuffer(this.vertices);
        gl.deleteBuffer(this.indices);
        gl.deleteVertexArray(this.vao);
        gl.deleteProgram(this.program);
    }
}
