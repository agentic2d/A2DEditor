import { b as H } from "./a2dmatrix44-81yCKhwz.js";
import { A2DColorBlend as u, A2DAlphaBlend as b } from "./a2dmodel-AXtrNOIG.js";
import { f as p, b as D, l as y, i as w } from "./a2dframework-DRVXTDy6.js";
class N {
    static copyBuffer(t, e, s) {
        if (e == null || s == null)
            return;
        if (!(t instanceof WebGL2RenderingContext))
            throw new Error("WebGL2RenderingContext is required for buffer copy.");
        const r = t.getParameter(t.FRAMEBUFFER_BINDING);
        t.bindFramebuffer(t.READ_FRAMEBUFFER, e.getRenderTexture()), t.bindFramebuffer(t.DRAW_FRAMEBUFFER, s.getRenderTexture()), t.blitFramebuffer(0, 0, e.getBufferWidth(), e.getBufferHeight(), 0, 0, s.getBufferWidth(), s.getBufferHeight(), t.COLOR_BUFFER_BIT, t.NEAREST), t.bindFramebuffer(t.FRAMEBUFFER, r);
    }
    beginDraw(t = null) {
        if (this._renderTexture == null) {
            console.error("_renderTexture is null");
            return;
        }
        t == null ? this._oldFbo = this._gl.getParameter(this._gl.FRAMEBUFFER_BINDING) : this._oldFbo = t, this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, this._renderTexture);
    }
    endDraw() {
        this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, this._oldFbo);
    }
    clear(t, e, s, r) {
        this._gl.clearColor(t, e, s, r), this._gl.clear(this._gl.COLOR_BUFFER_BIT);
    }
    createRenderTarget(t, e, s, r) {
        this.destroyRenderTarget(), this._colorBuffer = t.createTexture(), t.bindTexture(t.TEXTURE_2D, this._colorBuffer), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, e, s, 0, t.RGBA, t.UNSIGNED_BYTE, null), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.bindTexture(t.TEXTURE_2D, null);
        const a = t.createFramebuffer();
        return a == null ? (p("Failed to create framebuffer"), !1) : (t.bindFramebuffer(t.FRAMEBUFFER, a), t.framebufferTexture2D(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, this._colorBuffer, 0), t.checkFramebufferStatus(t.FRAMEBUFFER) !== t.FRAMEBUFFER_COMPLETE ? (p("Framebuffer is not complete"), t.bindFramebuffer(t.FRAMEBUFFER, r), t.deleteFramebuffer(a), this.destroyRenderTarget(), !1) : (this._renderTexture = a, this._bufferWidth = e, this._bufferHeight = s, this._gl = t, !0));
    }
    destroyRenderTarget() {
        this._colorBuffer && (this._gl.bindTexture(this._gl.TEXTURE_2D, null), this._gl.deleteTexture(this._colorBuffer), this._colorBuffer = null), this._renderTexture && (this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, null), this._gl.deleteFramebuffer(this._renderTexture), this._renderTexture = null);
    }
    getGL() {
        return this._gl;
    }
    getRenderTexture() {
        return this._renderTexture;
    }
    getColorBuffer() {
        return this._colorBuffer;
    }
    getBufferWidth() {
        return this._bufferWidth;
    }
    getBufferHeight() {
        return this._bufferHeight;
    }
    isValid() {
        return this._renderTexture != null;
    }
    getOldFBO() {
        return this._oldFbo;
    }
    constructor() {
        this._gl = null, this._colorBuffer = null, this._renderTexture = null, this._bufferWidth = 0, this._bufferHeight = 0, this._oldFbo = null;
    }
}
var V;
(function (h) {
    h.A2DOffscreenSurface_WebGL = N;
})(V || (V = {}));
const Z = "vertshadersrc.vert", j = "vertshadersrcmasked.vert", K = "vertshadersrcsetupmask.vert", z = "fragshadersrcsetupmask.frag", $ = "fragshadersrcpremultipliedalpha.frag", q = "fragshadersrcmaskpremultipliedalpha.frag", J = "fragshadersrcmaskinvertedpremultipliedalpha.frag", Q = "vertshadersrccopy.vert", tt = "fragshadersrccopy.frag", et = "fragshadersrccolorblend.frag", rt = "fragshadersrcalphablend.frag", at = "vertshadersrcblend.vert", st = "fragshadersrcpremultipliedalphablend.frag", Y = "ColorBlend_", X = "AlphaBlend_";
let R;
const W = new Float32Array([
    -1,
    -1,
    1,
    -1,
    -1,
    1,
    1,
    1
]), it = new Float32Array([
    0,
    0,
    1,
    0,
    0,
    1,
    1,
    1
]), ot = new Float32Array([
    0,
    1,
    1,
    1,
    0,
    0,
    1,
    0
]);
class I {
    async loadShader(t) {
        if (this.assetResolver)
            return this.assetResolver(t);
        const e = await fetch(t);
        if (!e.ok)
            throw new Error(`Shader fetch failed: ${t}`);
        return await e.text();
    }
    async loadShaders() {
        const t = this._shaderPath ?? this._defaultShaderPath, e = [
            { path: t + Z, prop: "_vertShaderSrc" },
            {
                path: t + j,
                prop: "_vertShaderSrcMasked"
            },
            {
                path: t + K,
                prop: "_vertShaderSrcSetupMask"
            },
            {
                path: t + z,
                prop: "_fragShaderSrcSetupMask"
            },
            {
                path: t + $,
                prop: "_fragShaderSrcPremultipliedAlpha"
            },
            {
                path: t + q,
                prop: "_fragShaderSrcMaskPremultipliedAlpha"
            },
            {
                path: t + J,
                prop: "_fragShaderSrcMaskInvertedPremultipliedAlpha"
            },
            { path: t + Q, prop: "_vertShaderSrcCopy" },
            { path: t + tt, prop: "_fragShaderSrcCopy" },
            {
                path: t + et,
                prop: "_fragShaderSrcColorBlend"
            },
            {
                path: t + rt,
                prop: "_fragShaderSrcAlphaBlend"
            },
            { path: t + at, prop: "_vertShaderSrcBlend" },
            { path: t + st, prop: "_fragShaderSrcBlend" }
        ];
        (await Promise.all(e.map((r) => this.loadShader(r.path).then((a) => ({ prop: r.prop, data: a })).catch((a) => (console.error(`Error loading ${r.path} shader:`, a), { prop: r.prop, data: "" }))))).forEach((r) => {
            this[r.prop] = r.data;
        });
    }
    constructor() {
        this.assetResolver = null, this.ready = null, this._shaderSets = new Array(), this._isShaderLoading = !1, this._isShaderLoaded = !1, this._colorBlendMap = new Map(), this._colorBlendValues = new Array();
        const t = Object.keys(u), e = Object.keys(u).map((a) => u[a]);
        for (let a = 0; a < t.length; a++) {
            const o = t[a];
            if (o.includes(Y)) {
                const i = o.slice(Y.length), d = parseInt(e[a].toString());
                this._colorBlendMap.set(d, i), this._colorBlendValues.push(d);
            }
        }
        this._alphaBlendMap = new Map(), this._alphaBlendValues = new Array();
        const s = Object.keys(b), r = Object.keys(b).map((a) => b[a]);
        for (let a = 0; a < s.length; a++) {
            const o = s[a];
            if (o.includes(X)) {
                const i = o.slice(X.length), d = parseInt(r[a].toString());
                this._alphaBlendMap.set(d, i), this._alphaBlendValues.push(d);
            }
        }
        this._blendShaderSetMap = new Map(), this._shaderCount = c.ShaderNames_ShaderCount + 1 + (this._colorBlendValues.length - 3) * (this._alphaBlendValues.length - 1) * 3, this._defaultShaderPath = "../../Framework/Shaders/WebGL/", this._shaderPath = this._defaultShaderPath;
    }
    release() {
        this.releaseShaderProgram();
    }
    setupShaderProgramForDrawable(t, e, s) {
        if (t.isPremultipliedAlpha() || p("NoPremultipliedAlpha is not allowed"), this._shaderSets.length == 0 && this.generateShaders(), this._isShaderLoaded == !1) {
            D("Shader program is not initialized.");
            return;
        }
        let r, a, o, i;
        const d = t.getClippingContextBufferForDrawable() != null, f = e.getDrawableInvertedMaskBit(s), _ = d ? f ? 2 : 1 : 0;
        let l, n = !0;
        if (e.isBlendModeEnabled()) {
            const g = e.getDrawableColorBlend(s), A = e.getDrawableAlphaBlend(s);
            if (g == u.ColorBlend_None || A == b.AlphaBlend_None || g == u.ColorBlend_Normal && A == b.AlphaBlend_Over)
                l = this._shaderSets[c.ShaderNames_NormalPremultipliedAlpha + _], r = this.gl.ONE, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ONE, i = this.gl.ONE_MINUS_SRC_ALPHA;
            else
                switch (g) {
                    case u.ColorBlend_AddCompatible:
                        l = this._shaderSets[c.ShaderNames_AddPremultipliedAlpha + _], r = this.gl.ONE, a = this.gl.ONE, o = this.gl.ZERO, i = this.gl.ONE;
                        break;
                    case u.ColorBlend_MultiplyCompatible:
                        l = this._shaderSets[c.ShaderNames_MultPremultipliedAlpha + _], r = this.gl.DST_COLOR, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ZERO, i = this.gl.ONE;
                        break;
                    default:
                        {
                            const m = t._currentOffscreen != null ? t._currentOffscreen : t.getModelRenderTarget(0);
                            N.copyBuffer(this.gl, m, t.getModelRenderTarget(1));
                            const G = this._blendShaderSetMap.get(this._colorBlendMap.get(g) + this._alphaBlendMap.get(A));
                            l = this._shaderSets[G + _], r = this.gl.ONE, a = this.gl.ZERO, o = this.gl.ONE, i = this.gl.ZERO, n = !1;
                        }
                        break;
                }
        }
        else
            switch (e.getDrawableBlendMode(s)) {
                case y.A2DBlendMode_Normal:
                default:
                    l = this._shaderSets[c.ShaderNames_NormalPremultipliedAlpha + _], r = this.gl.ONE, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ONE, i = this.gl.ONE_MINUS_SRC_ALPHA;
                    break;
                case y.A2DBlendMode_Additive:
                    l = this._shaderSets[c.ShaderNames_AddPremultipliedAlpha + _], r = this.gl.ONE, a = this.gl.ONE, o = this.gl.ZERO, i = this.gl.ONE;
                    break;
                case y.A2DBlendMode_Multiplicative:
                    l = this._shaderSets[c.ShaderNames_MultPremultipliedAlpha + _], r = this.gl.DST_COLOR, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ZERO, i = this.gl.ONE;
                    break;
            }
        this.gl.useProgram(l.shaderProgram), t._bufferData.vertex == null && (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex);
        const T = e.getDrawableVertices(s);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, T, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(l.attributePositionLocation), this.gl.vertexAttribPointer(l.attributePositionLocation, 2, this.gl.FLOAT, !1, 0, 0), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
        const P = e.getDrawableVertexUvs(s);
        if (this.gl.bufferData(this.gl.ARRAY_BUFFER, P, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(l.attributeTexCoordLocation), this.gl.vertexAttribPointer(l.attributeTexCoordLocation, 2, this.gl.FLOAT, !1, 0, 0), d) {
            this.gl.activeTexture(this.gl.TEXTURE1);
            const g = t.getDrawableMaskBuffer(t.getClippingContextBufferForDrawable()._bufferIndex).getColorBuffer();
            this.gl.bindTexture(this.gl.TEXTURE_2D, g), this.gl.uniform1i(l.samplerTexture1Location, 1), this.gl.uniformMatrix4fv(l.uniformClipMatrixLocation, !1, t.getClippingContextBufferForDrawable()._matrixForDraw.getArray());
            const A = t.getClippingContextBufferForDrawable()._layoutChannelIndex, m = t.getClippingContextBufferForDrawable().getClippingManager().getChannelFlagAsColor(A);
            this.gl.uniform4f(l.uniformChannelFlagLocation, m.r, m.g, m.b, m.a), e.isBlendModeEnabled() && this.gl.uniform1f(l.uniformInvertMaskFlagLocation, f ? 1 : 0);
        }
        const x = e.getDrawableTextureIndex(s), F = t.getBindedTextures().get(x);
        this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, F), this.gl.uniform1i(l.samplerTexture0Location, 0);
        const U = t.getMvpMatrix();
        this.gl.uniformMatrix4fv(l.uniformMatrixLocation, !1, U.getArray());
        let S = null;
        if (e.isBlendModeEnabled()) {
            const g = e.getDrawableOpacity(s);
            S = new w(g, g, g, g);
        }
        else
            S = t.getModelColorWithOpacity(e.getDrawableOpacity(s));
        const B = e.getOverrideMultiplyAndScreenColor(), M = B.getDrawableMultiplyColor(s), L = B.getDrawableScreenColor(s);
        if (this.gl.uniform4f(l.uniformBaseColorLocation, S.r, S.g, S.b, S.a), this.gl.uniform4f(l.uniformMultiplyColorLocation, M.r, M.g, M.b, M.a), this.gl.uniform4f(l.uniformScreenColorLocation, L.r, L.g, L.b, L.a), e.isBlendModeEnabled() && (this.gl.activeTexture(this.gl.TEXTURE2), !n)) {
            const g = t.getModelRenderTarget(1).getColorBuffer();
            this.gl.bindTexture(this.gl.TEXTURE_2D, g), this.gl.uniform1i(l.samplerFrameBufferTextureLocation, 2);
        }
        t._bufferData.index == null && (t._bufferData.index = this.gl.createBuffer());
        const E = e.getDrawableVertexIndices(s);
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, t._bufferData.index), this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, E, this.gl.DYNAMIC_DRAW), this.gl.blendFuncSeparate(r, a, o, i);
    }
    setupShaderProgramForOffscreen(t, e, s) {
        if (t.isPremultipliedAlpha() || p("NoPremultipliedAlpha is not allowed"), this._shaderSets.length == 0 && this.generateShaders(), this._isShaderLoaded == !1) {
            D("Shader program is not initialized.");
            return;
        }
        let r, a, o, i;
        const d = s.getOffscreenIndex(), f = t.getClippingContextBufferForOffscreen() != null, _ = e.getOffscreenInvertedMask(d), l = f ? _ ? 2 : 1 : 0;
        let n, T = !0;
        const P = e.getOffscreenColorBlend(d), x = e.getOffscreenAlphaBlend(d);
        if (P == u.ColorBlend_None || x == b.AlphaBlend_None || P == u.ColorBlend_Normal && x == b.AlphaBlend_Over)
            n = this._shaderSets[c.ShaderNames_NormalPremultipliedAlpha + l], r = this.gl.ONE, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ONE, i = this.gl.ONE_MINUS_SRC_ALPHA;
        else
            switch (P) {
                case u.ColorBlend_AddCompatible:
                    n = this._shaderSets[c.ShaderNames_AddPremultipliedAlpha + l], r = this.gl.ONE, a = this.gl.ONE, o = this.gl.ZERO, i = this.gl.ONE;
                    break;
                case u.ColorBlend_MultiplyCompatible:
                    n = this._shaderSets[c.ShaderNames_MultPremultipliedAlpha + l], r = this.gl.DST_COLOR, a = this.gl.ONE_MINUS_SRC_ALPHA, o = this.gl.ZERO, i = this.gl.ONE;
                    break;
                default:
                    {
                        const g = s.getOldOffscreen() != null ? s.getOldOffscreen() : t.getModelRenderTarget(0);
                        N.copyBuffer(this.gl, g, t.getModelRenderTarget(1));
                        const A = this._blendShaderSetMap.get(this._colorBlendMap.get(P) + this._alphaBlendMap.get(x));
                        n = this._shaderSets[A + l], r = this.gl.ONE, a = this.gl.ZERO, o = this.gl.ONE, i = this.gl.ZERO, T = !1;
                    }
                    break;
            }
        this.gl.useProgram(n.shaderProgram), N.copyBuffer(this.gl, s, t.getModelRenderTarget(2)), this.gl.activeTexture(this.gl.TEXTURE0);
        const F = t.getModelRenderTarget(2).getColorBuffer();
        this.gl.bindTexture(this.gl.TEXTURE_2D, F), this.gl.uniform1i(n.samplerTexture0Location, 0);
        const U = new H();
        U.loadIdentity(), this.gl.uniformMatrix4fv(n.uniformMatrixLocation, !1, U.getArray());
        const S = e.getOffscreenOpacity(d), B = new w(S, S, S, S), M = e.getOverrideMultiplyAndScreenColor(), L = M.getOffscreenMultiplyColor(d), E = M.getOffscreenScreenColor(d);
        if (this.gl.uniform4f(n.uniformBaseColorLocation, B.r, B.g, B.b, B.a), this.gl.uniform4f(n.uniformMultiplyColorLocation, L.r, L.g, L.b, L.a), this.gl.uniform4f(n.uniformScreenColorLocation, E.r, E.g, E.b, E.a), this.gl.activeTexture(this.gl.TEXTURE2), !T) {
            const g = t.getModelRenderTarget(1).getColorBuffer();
            this.gl.bindTexture(this.gl.TEXTURE_2D, g), this.gl.uniform1i(n.samplerFrameBufferTextureLocation, 2);
        }
        if (f) {
            this.gl.activeTexture(this.gl.TEXTURE1);
            const g = t.getOffscreenMaskBuffer(t.getClippingContextBufferForOffscreen()._bufferIndex).getColorBuffer();
            this.gl.bindTexture(this.gl.TEXTURE_2D, g), this.gl.uniform1i(n.samplerTexture1Location, 1), this.gl.uniformMatrix4fv(n.uniformClipMatrixLocation, !1, t.getClippingContextBufferForOffscreen()._matrixForDraw.getArray());
            const A = t.getClippingContextBufferForOffscreen()._layoutChannelIndex, m = t.getClippingContextBufferForOffscreen().getClippingManager().getChannelFlagAsColor(A);
            this.gl.uniform4f(n.uniformChannelFlagLocation, m.r, m.g, m.b, m.a), e.isBlendModeEnabled() && this.gl.uniform1f(n.uniformInvertMaskFlagLocation, _ ? 1 : 0);
        }
        t._bufferData.vertex || (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex), this.gl.bufferData(this.gl.ARRAY_BUFFER, W, this.gl.STATIC_DRAW), this.gl.enableVertexAttribArray(n.attributePositionLocation), this.gl.vertexAttribPointer(n.attributePositionLocation, 2, this.gl.FLOAT, !1, Float32Array.BYTES_PER_ELEMENT * 2, 0), t._bufferData.uv || (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv), this.gl.bufferData(this.gl.ARRAY_BUFFER, ot, this.gl.STATIC_DRAW), this.gl.enableVertexAttribArray(n.attributeTexCoordLocation), this.gl.vertexAttribPointer(n.attributeTexCoordLocation, 2, this.gl.FLOAT, !1, Float32Array.BYTES_PER_ELEMENT * 2, 0), this.gl.blendFuncSeparate(r, a, o, i);
    }
    setupShaderProgramForMask(t, e, s) {
        if (t.isPremultipliedAlpha() || p("NoPremultipliedAlpha is not allowed"), this._shaderSets.length == 0 && this.generateShaders(), this._isShaderLoaded == !1) {
            D("Shader program is not initialized.");
            return;
        }
        const r = this._shaderSets[c.ShaderNames_SetupMask];
        this.gl.useProgram(r.shaderProgram), t._bufferData.vertex == null && (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex);
        const a = e.getDrawableVertices(s);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, a, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(r.attributePositionLocation), this.gl.vertexAttribPointer(r.attributePositionLocation, 2, this.gl.FLOAT, !1, 0, 0), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
        const o = e.getDrawableTextureIndex(s), i = t.getBindedTextures().get(o);
        this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, i), this.gl.uniform1i(r.samplerTexture0Location, 0), t._bufferData.uv == null && (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv);
        const d = e.getDrawableVertexUvs(s);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, d, this.gl.DYNAMIC_DRAW), this.gl.enableVertexAttribArray(r.attributeTexCoordLocation), this.gl.vertexAttribPointer(r.attributeTexCoordLocation, 2, this.gl.FLOAT, !1, 0, 0);
        const f = t.getClippingContextBufferForMask()._layoutChannelIndex, _ = t.getClippingContextBufferForMask().getClippingManager().getChannelFlagAsColor(f);
        this.gl.uniform4f(r.uniformChannelFlagLocation, _.r, _.g, _.b, _.a), this.gl.uniformMatrix4fv(r.uniformClipMatrixLocation, !1, t.getClippingContextBufferForMask()._matrixForMask.getArray());
        const l = t.getClippingContextBufferForMask()._layoutBounds;
        this.gl.uniform4f(r.uniformBaseColorLocation, l.x * 2 - 1, l.y * 2 - 1, l.getRight() * 2 - 1, l.getBottom() * 2 - 1);
        const n = this.gl.ZERO, T = this.gl.ONE_MINUS_SRC_COLOR, P = this.gl.ZERO, x = this.gl.ONE_MINUS_SRC_ALPHA;
        t._bufferData.index == null && (t._bufferData.index = this.gl.createBuffer());
        const F = e.getDrawableVertexIndices(s);
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, t._bufferData.index), this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, F, this.gl.DYNAMIC_DRAW), this.gl.blendFuncSeparate(n, T, P, x);
    }
    setupShaderProgramForOffscreenRenderTarget(t) {
        if (this._shaderSets.length == 0 && this.generateShaders(), this._isShaderLoaded == !1) {
            D("Shader program is not initialized.");
            return;
        }
        const e = t.getModelColor();
        e.r *= e.a, e.g *= e.a, e.b *= e.a, this.copyTexture(t, e);
    }
    copyTexture(t, e) {
        const s = this.gl.ONE, r = this.gl.ONE_MINUS_SRC_ALPHA, a = this.gl.ONE, o = this.gl.ONE_MINUS_SRC_ALPHA, i = this._shaderSets[10];
        this.gl.useProgram(i.shaderProgram), this.gl.uniform4f(i.uniformBaseColorLocation, e.r, e.g, e.b, e.a), this.gl.activeTexture(this.gl.TEXTURE0);
        const d = t.getModelRenderTarget(0).getColorBuffer();
        this.gl.bindTexture(this.gl.TEXTURE_2D, d), this.gl.uniform1i(i.samplerTexture0Location, 0), t._bufferData.vertex || (t._bufferData.vertex = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.vertex), this.gl.bufferData(this.gl.ARRAY_BUFFER, W, this.gl.STATIC_DRAW), this.gl.enableVertexAttribArray(i.attributePositionLocation), this.gl.vertexAttribPointer(i.attributePositionLocation, 2, this.gl.FLOAT, !1, Float32Array.BYTES_PER_ELEMENT * 2, 0), t._bufferData.uv || (t._bufferData.uv = this.gl.createBuffer()), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, t._bufferData.uv), this.gl.bufferData(this.gl.ARRAY_BUFFER, it, this.gl.STATIC_DRAW), this.gl.enableVertexAttribArray(i.attributeTexCoordLocation), this.gl.vertexAttribPointer(i.attributeTexCoordLocation, 2, this.gl.FLOAT, !1, Float32Array.BYTES_PER_ELEMENT * 2, 0), this.gl.blendFuncSeparate(s, r, a, o);
    }
    releaseShaderProgram() {
        for (let t = 0; t < this._shaderSets.length; t++)
            this.gl.deleteProgram(this._shaderSets[t].shaderProgram), this._shaderSets[t].shaderProgram = 0, this._shaderSets[t] = void 0, this._shaderSets[t] = null;
    }
    generateShaders() {
        if (!this._isShaderLoading) {
            this._isShaderLoading = !0, this._isShaderLoaded = !1, this._shaderSets.length = this._shaderCount;
            for (let t = 0; t < this._shaderCount; t++)
                this._shaderSets[t] = new k();
            this.ready = this.loadShaders().then(() => {
                this.registerShader(), this.registerBlendShader(), this._isShaderLoading = !1, this._isShaderLoaded = !0;
            }).catch((t) => {
                throw this._isShaderLoading = !1, console.error("Failed to load shaders:", t), t;
            });
        }
    }
    registerShader() {
        const t = this._vertShaderSrc, e = this._vertShaderSrcMasked, s = this._vertShaderSrcSetupMask, r = this._fragShaderSrcSetupMask, a = this._fragShaderSrcPremultipliedAlpha, o = this._fragShaderSrcMaskPremultipliedAlpha, i = this._fragShaderSrcMaskInvertedPremultipliedAlpha;
        this._shaderSets[0].shaderProgram = this.loadShaderProgram(s, r), this._shaderSets[1].shaderProgram = this.loadShaderProgram(t, a), this._shaderSets[2].shaderProgram = this.loadShaderProgram(e, o), this._shaderSets[3].shaderProgram = this.loadShaderProgram(e, i), this._shaderSets[4].shaderProgram = this._shaderSets[1].shaderProgram, this._shaderSets[5].shaderProgram = this._shaderSets[2].shaderProgram, this._shaderSets[6].shaderProgram = this._shaderSets[3].shaderProgram, this._shaderSets[7].shaderProgram = this._shaderSets[1].shaderProgram, this._shaderSets[8].shaderProgram = this._shaderSets[2].shaderProgram, this._shaderSets[9].shaderProgram = this._shaderSets[3].shaderProgram, this._shaderSets[0].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[0].shaderProgram, "a_position"), this._shaderSets[0].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[0].shaderProgram, "a_texCoord"), this._shaderSets[0].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[0].shaderProgram, "s_texture0"), this._shaderSets[0].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[0].shaderProgram, "u_clipMatrix"), this._shaderSets[0].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[0].shaderProgram, "u_channelFlag"), this._shaderSets[0].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[0].shaderProgram, "u_baseColor"), this._shaderSets[1].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[1].shaderProgram, "a_position"), this._shaderSets[1].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[1].shaderProgram, "a_texCoord"), this._shaderSets[1].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[1].shaderProgram, "s_texture0"), this._shaderSets[1].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[1].shaderProgram, "u_matrix"), this._shaderSets[1].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[1].shaderProgram, "u_baseColor"), this._shaderSets[1].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[1].shaderProgram, "u_multiplyColor"), this._shaderSets[1].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[1].shaderProgram, "u_screenColor"), this._shaderSets[2].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[2].shaderProgram, "a_position"), this._shaderSets[2].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[2].shaderProgram, "a_texCoord"), this._shaderSets[2].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "s_texture0"), this._shaderSets[2].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "s_texture1"), this._shaderSets[2].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_matrix"), this._shaderSets[2].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_clipMatrix"), this._shaderSets[2].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_channelFlag"), this._shaderSets[2].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_baseColor"), this._shaderSets[2].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_multiplyColor"), this._shaderSets[2].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[2].shaderProgram, "u_screenColor"), this._shaderSets[3].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[3].shaderProgram, "a_position"), this._shaderSets[3].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[3].shaderProgram, "a_texCoord"), this._shaderSets[3].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "s_texture0"), this._shaderSets[3].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "s_texture1"), this._shaderSets[3].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_matrix"), this._shaderSets[3].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_clipMatrix"), this._shaderSets[3].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_channelFlag"), this._shaderSets[3].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_baseColor"), this._shaderSets[3].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_multiplyColor"), this._shaderSets[3].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[3].shaderProgram, "u_screenColor"), this._shaderSets[4].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[4].shaderProgram, "a_position"), this._shaderSets[4].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[4].shaderProgram, "a_texCoord"), this._shaderSets[4].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[4].shaderProgram, "s_texture0"), this._shaderSets[4].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[4].shaderProgram, "u_matrix"), this._shaderSets[4].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[4].shaderProgram, "u_baseColor"), this._shaderSets[4].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[4].shaderProgram, "u_multiplyColor"), this._shaderSets[4].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[4].shaderProgram, "u_screenColor"), this._shaderSets[5].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[5].shaderProgram, "a_position"), this._shaderSets[5].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[5].shaderProgram, "a_texCoord"), this._shaderSets[5].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "s_texture0"), this._shaderSets[5].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "s_texture1"), this._shaderSets[5].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_matrix"), this._shaderSets[5].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_clipMatrix"), this._shaderSets[5].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_channelFlag"), this._shaderSets[5].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_baseColor"), this._shaderSets[5].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_multiplyColor"), this._shaderSets[5].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[5].shaderProgram, "u_screenColor"), this._shaderSets[6].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[6].shaderProgram, "a_position"), this._shaderSets[6].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[6].shaderProgram, "a_texCoord"), this._shaderSets[6].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "s_texture0"), this._shaderSets[6].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "s_texture1"), this._shaderSets[6].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_matrix"), this._shaderSets[6].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_clipMatrix"), this._shaderSets[6].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_channelFlag"), this._shaderSets[6].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_baseColor"), this._shaderSets[6].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_multiplyColor"), this._shaderSets[6].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[6].shaderProgram, "u_screenColor"), this._shaderSets[7].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[7].shaderProgram, "a_position"), this._shaderSets[7].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[7].shaderProgram, "a_texCoord"), this._shaderSets[7].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[7].shaderProgram, "s_texture0"), this._shaderSets[7].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[7].shaderProgram, "u_matrix"), this._shaderSets[7].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[7].shaderProgram, "u_baseColor"), this._shaderSets[7].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[7].shaderProgram, "u_multiplyColor"), this._shaderSets[7].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[7].shaderProgram, "u_screenColor"), this._shaderSets[8].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[8].shaderProgram, "a_position"), this._shaderSets[8].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[8].shaderProgram, "a_texCoord"), this._shaderSets[8].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "s_texture0"), this._shaderSets[8].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "s_texture1"), this._shaderSets[8].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_matrix"), this._shaderSets[8].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_clipMatrix"), this._shaderSets[8].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_channelFlag"), this._shaderSets[8].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_baseColor"), this._shaderSets[8].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_multiplyColor"), this._shaderSets[8].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[8].shaderProgram, "u_screenColor"), this._shaderSets[9].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[9].shaderProgram, "a_position"), this._shaderSets[9].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[9].shaderProgram, "a_texCoord"), this._shaderSets[9].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "s_texture0"), this._shaderSets[9].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "s_texture1"), this._shaderSets[9].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_matrix"), this._shaderSets[9].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_clipMatrix"), this._shaderSets[9].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_channelFlag"), this._shaderSets[9].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_baseColor"), this._shaderSets[9].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_multiplyColor"), this._shaderSets[9].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[9].shaderProgram, "u_screenColor");
    }
    registerBlendShader() {
        const t = this._vertShaderSrcCopy, e = this._fragShaderSrcCopy, s = this._shaderSets[10];
        s.shaderProgram = this.loadShaderProgram(t, e), s.attributeTexCoordLocation = this.gl.getAttribLocation(s.shaderProgram, "a_texCoord"), s.attributePositionLocation = this.gl.getAttribLocation(s.shaderProgram, "a_position"), s.uniformBaseColorLocation = this.gl.getUniformLocation(s.shaderProgram, "u_baseColor");
        let r = 11;
        for (let a = 0; a < this._colorBlendValues.length; a++) {
            if (this._colorBlendValues[a] == u.ColorBlend_None || this._colorBlendValues[a] == u.ColorBlend_AddCompatible || this._colorBlendValues[a] == u.ColorBlend_MultiplyCompatible)
                continue;
            const o = this._colorBlendValues[a], d = `#define COLOR_BLEND_${this._colorBlendMap.get(o).toUpperCase()}
`;
            for (let f = 0; f < this._alphaBlendValues.length; f++) {
                if (this._alphaBlendValues[f] == b.AlphaBlend_None || this._colorBlendValues[a] == u.ColorBlend_Normal && this._alphaBlendValues[f] == b.AlphaBlend_Over)
                    continue;
                const _ = this._alphaBlendValues[f], n = `#define ALPHA_BLEND_${this._alphaBlendMap.get(_).toUpperCase()}
`;
                this.generateBlendShader(d, n, r), this._blendShaderSetMap.set(this._colorBlendMap.get(this._colorBlendValues[a]) + this._alphaBlendMap.get(this._alphaBlendValues[f]), r), r += C.ShaderType_Count;
            }
        }
    }
    generateBlendShader(t, e, s) {
        for (let r = 0; r < C.ShaderType_Count; r++) {
            let a = "", o = `precision mediump float;
`;
            const i = s + r;
            if (o += t, o += e, o += this._fragShaderSrcColorBlend, o += this._fragShaderSrcAlphaBlend, r == C.ShaderType_Masked || r == C.ShaderType_MaskedInverted) {
                const d = `#define CLIPPING_MASK
`;
                a += d, o += d;
            }
            a += this._vertShaderSrcBlend, o += this._fragShaderSrcBlend, this._shaderSets[i].shaderProgram = this.loadShaderProgram(a, o), this._shaderSets[i].attributePositionLocation = this.gl.getAttribLocation(this._shaderSets[i].shaderProgram, "a_position"), this._shaderSets[i].attributeTexCoordLocation = this.gl.getAttribLocation(this._shaderSets[i].shaderProgram, "a_texCoord"), this._shaderSets[i].samplerTexture0Location = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "s_texture0"), this._shaderSets[i].uniformMatrixLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_matrix"), this._shaderSets[i].uniformBaseColorLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_baseColor"), this._shaderSets[i].uniformMultiplyColorLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_multiplyColor"), this._shaderSets[i].uniformScreenColorLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_screenColor"), this._shaderSets[i].samplerFrameBufferTextureLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "s_blendTexture"), (r == C.ShaderType_Masked || r == C.ShaderType_MaskedInverted) && (this._shaderSets[i].samplerTexture1Location = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "s_texture1"), this._shaderSets[i].uniformClipMatrixLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_clipMatrix"), this._shaderSets[i].uniformChannelFlagLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_channelFlag"), this._shaderSets[i].uniformInvertMaskFlagLocation = this.gl.getUniformLocation(this._shaderSets[i].shaderProgram, "u_invertClippingMask"));
        }
    }
    loadShaderProgram(t, e) {
        let s = this.gl.createProgram(), r = this.compileShaderSource(this.gl.VERTEX_SHADER, t);
        if (!r)
            return p("Vertex shader compile error!"), 0;
        let a = this.compileShaderSource(this.gl.FRAGMENT_SHADER, e);
        return a ? (this.gl.attachShader(s, r), this.gl.attachShader(s, a), this.gl.linkProgram(s), this.gl.getProgramParameter(s, this.gl.LINK_STATUS) ? (this.gl.deleteShader(r), this.gl.deleteShader(a), s) : (p("Failed to link program: {0}", s), this.gl.deleteShader(r), r = 0, this.gl.deleteShader(a), a = 0, s && (this.gl.deleteProgram(s), s = 0), 0)) : (p("Fragment shader compile error!"), 0);
    }
    compileShaderSource(t, e) {
        const s = e, r = this.gl.createShader(t);
        if (this.gl.shaderSource(r, s), this.gl.compileShader(r), !r) {
            const o = this.gl.getShaderInfoLog(r);
            p("Shader compile log: {0} ", o);
        }
        if (!this.gl.getShaderParameter(r, this.gl.COMPILE_STATUS)) {
            const o = this.gl.getShaderInfoLog(r);
            return p("Shader compile log: {0} ", o), this.gl.deleteShader(r), null;
        }
        return r;
    }
    setGl(t) {
        this.gl = t;
    }
    setShaderPath(t) {
        this._shaderPath = t;
    }
    getShaderPath() {
        return this._shaderPath;
    }
}
class v {
    static getInstance() {
        return R == null && (R = new v()), R;
    }
    static deleteInstance() {
        R && (R.release(), R = null);
    }
    constructor() {
        this._shaderMap = new Map();
    }
    release() {
        for (const t of this._shaderMap)
            t[1].release();
        this._shaderMap.clear();
    }
    getShader(t) {
        return this._shaderMap.get(t);
    }
    setGlContext(t) {
        if (!this._shaderMap.has(t)) {
            const e = new I();
            e.setGl(t), this._shaderMap.set(t, e);
        }
    }
}
class k {
}
var c;
(function (h) {
    h[h.ShaderNames_SetupMask = 0] = "ShaderNames_SetupMask", h[h.ShaderNames_NormalPremultipliedAlpha = 1] = "ShaderNames_NormalPremultipliedAlpha", h[h.ShaderNames_NormalMaskedPremultipliedAlpha = 2] = "ShaderNames_NormalMaskedPremultipliedAlpha", h[h.ShaderNames_NomralMaskedInvertedPremultipliedAlpha = 3] = "ShaderNames_NomralMaskedInvertedPremultipliedAlpha", h[h.ShaderNames_AddPremultipliedAlpha = 4] = "ShaderNames_AddPremultipliedAlpha", h[h.ShaderNames_AddMaskedPremultipliedAlpha = 5] = "ShaderNames_AddMaskedPremultipliedAlpha", h[h.ShaderNames_AddMaskedPremultipliedAlphaInverted = 6] = "ShaderNames_AddMaskedPremultipliedAlphaInverted", h[h.ShaderNames_MultPremultipliedAlpha = 7] = "ShaderNames_MultPremultipliedAlpha", h[h.ShaderNames_MultMaskedPremultipliedAlpha = 8] = "ShaderNames_MultMaskedPremultipliedAlpha", h[h.ShaderNames_MultMaskedPremultipliedAlphaInverted = 9] = "ShaderNames_MultMaskedPremultipliedAlphaInverted", h[h.ShaderNames_ShaderCount = 10] = "ShaderNames_ShaderCount";
})(c || (c = {}));
var C;
(function (h) {
    h[h.ShaderType_Normal = 0] = "ShaderType_Normal", h[h.ShaderType_Masked = 1] = "ShaderType_Masked", h[h.ShaderType_MaskedInverted = 2] = "ShaderType_MaskedInverted", h[h.ShaderType_Count = 3] = "ShaderType_Count";
})(C || (C = {}));
var O;
(function (h) {
    h.A2DShaderSet = k, h.A2DShader_WebGL = I, h.A2DShaderManager_WebGL = v, h.ShaderNames = c;
})(O || (O = {}));
const dt = Object.freeze(Object.defineProperty({
    __proto__: null,
    A2DShaderManager_WebGL: v,
    A2DShaderSet: k,
    A2DShader_WebGL: I,
    get A2DWebFramework() {
        return O;
    },
    get ShaderNames() {
        return c;
    },
    get ShaderType() {
        return C;
    }
}, Symbol.toStringTag, { value: "Module" }));
export { N as A, v as a, dt as b };
