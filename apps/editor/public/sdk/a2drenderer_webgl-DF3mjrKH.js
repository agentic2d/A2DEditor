import { NoParentIndex as D } from "./a2dmodel-AXtrNOIG.js";
import { h as V, i as O, b as S, C as R, f as w, j as v, D as p, k as X } from "./a2dframework-DRVXTDy6.js";
import { u as y } from "./a2darrayutils-CwBGtPUZ.js";
import { b as E } from "./a2dmatrix44-81yCKhwz.js";
import { A as L, a as T } from "./a2dshader_webgl-BGJ3--Rm.js";
const I = 4, z = 36, W = 32;
class j {
    constructor(e) {
        this._renderTextureCount = 0, this._clippingMaskBufferSize = 256, this._clippingContextListForMask = new Array(), this._clippingContextListForDraw = new Array(), this._clippingContextListForOffscreen = new Array(), this._tmpBoundsOnModel = new V(), this._tmpMatrix = new E(), this._tmpMatrixForMask = new E(), this._tmpMatrixForDraw = new E(), this._clearedMaskBufferFlags = new Array(), this._clippingContexttConstructor = e, this._channelColors = [
            new O(1, 0, 0, 0),
            new O(0, 1, 0, 0),
            new O(0, 0, 1, 0),
            new O(0, 0, 0, 1)
        ];
    }
    release() {
        for (let e = 0; e < this._clippingContextListForMask.length; e++)
            this._clippingContextListForMask[e] && (this._clippingContextListForMask[e].release(), this._clippingContextListForMask[e] = void 0), this._clippingContextListForMask[e] = null;
        this._clippingContextListForMask = null;
        for (let e = 0; e < this._clippingContextListForDraw.length; e++)
            this._clippingContextListForDraw[e] = null;
        this._clippingContextListForDraw = null;
        for (let e = 0; e < this._channelColors.length; e++)
            this._channelColors[e] = null;
        this._channelColors = null, this._clearedMaskBufferFlags != null && (this._clearedMaskBufferFlags.length = 0), this._clearedMaskBufferFlags = null;
    }
    initializeForDrawable(e, t) {
        t % 1 != 0 && (S("The number of render textures must be specified as an integer. The decimal point is rounded down and corrected to an integer."), t = ~~t), t < 1 && S("The number of render textures must be an integer greater than or equal to 1. Set the number of render textures to 1."), this._renderTextureCount = t < 1 ? 1 : t, this._clearedMaskBufferFlags = new Array(this._renderTextureCount), this._clippingContextListForDraw.length = e.getDrawableCount();
        for (let s = 0; s < e.getDrawableCount(); s++) {
            if (e.getDrawableMaskCounts()[s] <= 0) {
                this._clippingContextListForDraw[s] = null;
                continue;
            }
            let r = this.findSameClip(e.getDrawableMasks()[s], e.getDrawableMaskCounts()[s]);
            r == null && (r = new this._clippingContexttConstructor(this, e.getDrawableMasks()[s], e.getDrawableMaskCounts()[s]), this._clippingContextListForMask.push(r)), r.addClippedDrawable(s), this._clippingContextListForDraw[s] = r;
        }
    }
    initializeForOffscreen(e, t) {
        this._renderTextureCount = t, this._clearedMaskBufferFlags.length = this._renderTextureCount;
        for (let s = 0; s < this._renderTextureCount; ++s)
            this._clearedMaskBufferFlags[s] = !1;
        this._clippingContextListForOffscreen.length = e.getOffscreenCount();
        for (let s = 0; s < e.getOffscreenCount(); ++s) {
            if (e.getOffscreenMaskCounts()[s] <= 0) {
                this._clippingContextListForOffscreen.push(null);
                continue;
            }
            let r = this.findSameClip(e.getOffscreenMasks()[s], e.getOffscreenMaskCounts()[s]);
            r == null && (r = new this._clippingContexttConstructor(this, e.getOffscreenMasks()[s], e.getOffscreenMaskCounts()[s]), this._clippingContextListForMask.push(r)), r.addClippedOffscreen(s), this._clippingContextListForOffscreen[s] = r;
        }
    }
    findSameClip(e, t) {
        for (let s = 0; s < this._clippingContextListForMask.length; s++) {
            const r = this._clippingContextListForMask[s], n = r._clippingIdCount;
            if (n != t)
                continue;
            let a = 0;
            for (let i = 0; i < n; i++) {
                const l = r._clippingIdList[i];
                for (let g = 0; g < n; g++)
                    if (e[g] == l) {
                        a++;
                        break;
                    }
            }
            if (a == n)
                return r;
        }
        return null;
    }
    setupMatrixForHighPrecision(e, t) {
        let s = 0;
        for (let r = 0; r < this._clippingContextListForMask.length; r++) {
            const n = this._clippingContextListForMask[r];
            this.calcClippedDrawableTotalBounds(e, n), n._isUsing && s++;
        }
        if (s > 0) {
            if (this.setupLayoutBounds(0), this._clearedMaskBufferFlags.length != this._renderTextureCount) {
                this._clearedMaskBufferFlags.length = this._renderTextureCount;
                for (let r = 0; r < this._renderTextureCount; r++)
                    this._clearedMaskBufferFlags[r] = !1;
            }
            else
                for (let r = 0; r < this._renderTextureCount; r++)
                    this._clearedMaskBufferFlags[r] = !1;
            for (let r = 0; r < this._clippingContextListForMask.length; r++) {
                const n = this._clippingContextListForMask[r], a = n._allClippedDrawRect, i = n._layoutBounds, l = 0.05;
                let g = 0, f = 0;
                const u = e.getPixelsPerUnit(), _ = n.getClippingManager().getClippingMaskBufferSize(), o = i.width * _, h = i.height * _;
                this._tmpBoundsOnModel.setRect(a), this._tmpBoundsOnModel.width * u > o ? (this._tmpBoundsOnModel.expand(a.width * l, 0), g = i.width / this._tmpBoundsOnModel.width) : g = u / o, this._tmpBoundsOnModel.height * u > h ? (this._tmpBoundsOnModel.expand(0, a.height * l), f = i.height / this._tmpBoundsOnModel.height) : f = u / h, this.createMatrixForMask(t, i, g, f), n._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), n._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
            }
        }
    }
    setupMatrixForOffscreenHighPrecision(e, t, s) {
        let r = 0;
        for (let n = 0; n < this._clippingContextListForMask.length; n++) {
            const a = this._clippingContextListForMask[n];
            this.calcClippedOffscreenTotalBounds(e, a), a._isUsing && r++;
        }
        if (!(r <= 0)) {
            if (this.setupLayoutBounds(0), this._clearedMaskBufferFlags.length != this._renderTextureCount) {
                this._clearedMaskBufferFlags.length = this._renderTextureCount;
                for (let n = 0; n < this._renderTextureCount; ++n)
                    this._clearedMaskBufferFlags[n] = !1;
            }
            else
                for (let n = 0; n < this._renderTextureCount; ++n)
                    this._clearedMaskBufferFlags[n] = !1;
            for (let n = 0; n < this._clippingContextListForMask.length; n++) {
                const a = this._clippingContextListForMask[n], i = a._allClippedDrawRect, l = a._layoutBounds, g = 0.05;
                let f = 0, u = 0;
                const _ = e.getPixelsPerUnit(), o = a.getClippingManager().getClippingMaskBufferSize(), h = l.width * o, c = l.height * o;
                this._tmpBoundsOnModel.setRect(i), this._tmpBoundsOnModel.width * _ > h ? (this._tmpBoundsOnModel.expand(i.width * g, 0), f = l.width / this._tmpBoundsOnModel.width) : f = _ / h, this._tmpBoundsOnModel.height * _ > c ? (this._tmpBoundsOnModel.expand(0, i.height * g), u = l.height / this._tmpBoundsOnModel.height) : u = _ / c, this.createMatrixForMask(t, l, f, u), a._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), a._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
                const d = s.getInvert();
                a._matrixForDraw.multiplyByMatrix(d);
            }
        }
    }
    calcClippedOffscreenTotalBounds(e, t) {
        let s = Number.MAX_VALUE, r = Number.MAX_VALUE, n = -Number.MAX_VALUE, a = -Number.MAX_VALUE;
        const i = t._clippedOffscreenIndexList.length, l = new Array();
        for (let f = 0; f < i; f++) {
            const u = t._clippedOffscreenIndexList[f];
            this.getOffscreenChildDrawableIndexList(e, u, l);
        }
        const g = l.length;
        for (let f = 0; f < g; f++) {
            const u = e.getDrawableVertexCount(l[f]), _ = e.getDrawableVertices(l[f]);
            let o = Number.MAX_VALUE, h = Number.MAX_VALUE, c = -Number.MAX_VALUE, d = -Number.MAX_VALUE;
            const x = u * R.vertexStep;
            for (let M = R.vertexOffset; M < x; M += R.vertexStep) {
                const b = _[M], B = _[M + 1];
                b < o && (o = b), b > c && (c = b), B < h && (h = B), B > d && (d = B);
            }
            o != Number.MAX_VALUE && (o < s && (s = o), h < r && (r = h), c > n && (n = c), d > a && (a = d));
        }
        if (s == Number.MAX_VALUE)
            t._allClippedDrawRect.x = 0, t._allClippedDrawRect.y = 0, t._allClippedDrawRect.width = 0, t._allClippedDrawRect.height = 0, t._isUsing = !1;
        else {
            t._isUsing = !0;
            const f = n - s, u = a - r;
            t._allClippedDrawRect.x = s, t._allClippedDrawRect.y = r, t._allClippedDrawRect.width = f, t._allClippedDrawRect.height = u;
        }
    }
    getOffscreenChildDrawableIndexList(e, t, s) {
        const r = e.getOffscreenOwnerIndices()[t];
        this.getPartChildDrawableIndexList(e, r, s);
    }
    getPartChildDrawableIndexList(e, t, s) {
        const r = e.getPartsHierarchy()[t].childDrawObjects;
        s.push(...r.drawableIndices);
        for (let n = 0; n < r.offscreenIndices.length; ++n)
            this.getOffscreenChildDrawableIndexList(e, r.offscreenIndices[n], s);
    }
    createMatrixForMask(e, t, s, r) {
        this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(-1, -1), this._tmpMatrix.scaleRelative(2, 2), this._tmpMatrix.translateRelative(t.x, t.y), this._tmpMatrix.scaleRelative(s, r), this._tmpMatrix.translateRelative(-this._tmpBoundsOnModel.x, -this._tmpBoundsOnModel.y), this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray()), this._tmpMatrix.loadIdentity(), this._tmpMatrix.translateRelative(t.x, t.y * (e ? -1 : 1)), this._tmpMatrix.scaleRelative(s, r * (e ? -1 : 1)), this._tmpMatrix.translateRelative(-this._tmpBoundsOnModel.x, -this._tmpBoundsOnModel.y), this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray());
    }
    setupLayoutBounds(e) {
        const t = this._renderTextureCount <= 1 ? z : W * this._renderTextureCount;
        if (e <= 0 || e > t) {
            e > t && w(`not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`, e - t, this._renderTextureCount, e);
            for (let g = 0; g < this._clippingContextListForMask.length; g++) {
                const f = this._clippingContextListForMask[g];
                f._layoutChannelIndex = 0, f._layoutBounds.x = 0, f._layoutBounds.y = 0, f._layoutBounds.width = 1, f._layoutBounds.height = 1, f._bufferIndex = 0;
            }
            return;
        }
        const s = this._renderTextureCount <= 1 ? 9 : 8;
        let r = e / this._renderTextureCount;
        const n = e % this._renderTextureCount;
        r = Math.ceil(r);
        let a = r / I;
        const i = r % I;
        a = ~~a;
        let l = 0;
        for (let g = 0; g < this._renderTextureCount; g++)
            for (let f = 0; f < I; f++) {
                let u = a + (f < i ? 1 : 0);
                const _ = i + (a < 1 ? -1 : 0);
                if (f == _ && n > 0 && (u -= g < n ? 0 : 1), u != 0)
                    if (u == 1) {
                        const o = this._clippingContextListForMask[l++];
                        o._layoutChannelIndex = f, o._layoutBounds.x = 0, o._layoutBounds.y = 0, o._layoutBounds.width = 1, o._layoutBounds.height = 1, o._bufferIndex = g;
                    }
                    else if (u == 2)
                        for (let o = 0; o < u; o++) {
                            let h = o % 2;
                            h = ~~h;
                            const c = this._clippingContextListForMask[l++];
                            c._layoutChannelIndex = f, c._layoutBounds.x = h * 0.5, c._layoutBounds.y = 0, c._layoutBounds.width = 0.5, c._layoutBounds.height = 1, c._bufferIndex = g;
                        }
                    else if (u <= 4)
                        for (let o = 0; o < u; o++) {
                            let h = o % 2, c = o / 2;
                            h = ~~h, c = ~~c;
                            const d = this._clippingContextListForMask[l++];
                            d._layoutChannelIndex = f, d._layoutBounds.x = h * 0.5, d._layoutBounds.y = c * 0.5, d._layoutBounds.width = 0.5, d._layoutBounds.height = 0.5, d._bufferIndex = g;
                        }
                    else if (u <= s)
                        for (let o = 0; o < u; o++) {
                            let h = o % 3, c = o / 3;
                            h = ~~h, c = ~~c;
                            const d = this._clippingContextListForMask[l++];
                            d._layoutChannelIndex = f, d._layoutBounds.x = h / 3, d._layoutBounds.y = c / 3, d._layoutBounds.width = 1 / 3, d._layoutBounds.height = 1 / 3, d._bufferIndex = g;
                        }
                    else {
                        w(`not supported mask count : {0}
[Details] render texture count : {1}, mask count : {2}`, e - t, this._renderTextureCount, e);
                        for (let o = 0; o < u; o++) {
                            const h = this._clippingContextListForMask[l++];
                            h._layoutChannelIndex = 0, h._layoutBounds.x = 0, h._layoutBounds.y = 0, h._layoutBounds.width = 1, h._layoutBounds.height = 1, h._bufferIndex = 0;
                        }
                    }
            }
    }
    calcClippedDrawableTotalBounds(e, t) {
        let s = Number.MAX_VALUE, r = Number.MAX_VALUE, n = Number.MIN_VALUE, a = Number.MIN_VALUE;
        const i = t._clippedDrawableIndexList.length;
        for (let l = 0; l < i; l++) {
            const g = t._clippedDrawableIndexList[l], f = e.getDrawableVertexCount(g), u = e.getDrawableVertices(g);
            let _ = Number.MAX_VALUE, o = Number.MAX_VALUE, h = -Number.MAX_VALUE, c = -Number.MAX_VALUE;
            const d = f * R.vertexStep;
            for (let x = R.vertexOffset; x < d; x += R.vertexStep) {
                const M = u[x], b = u[x + 1];
                M < _ && (_ = M), M > h && (h = M), b < o && (o = b), b > c && (c = b);
            }
            if (_ != Number.MAX_VALUE)
                if (_ < s && (s = _), o < r && (r = o), h > n && (n = h), c > a && (a = c), s == Number.MAX_VALUE)
                    t._allClippedDrawRect.x = 0, t._allClippedDrawRect.y = 0, t._allClippedDrawRect.width = 0, t._allClippedDrawRect.height = 0, t._isUsing = !1;
                else {
                    t._isUsing = !0;
                    const x = n - s, M = a - r;
                    t._allClippedDrawRect.x = s, t._allClippedDrawRect.y = r, t._allClippedDrawRect.width = x, t._allClippedDrawRect.height = M;
                }
        }
    }
    getClippingContextListForDraw() {
        return this._clippingContextListForDraw;
    }
    getClippingContextListForOffscreen() {
        return this._clippingContextListForOffscreen;
    }
    getClippingMaskBufferSize() {
        return this._clippingMaskBufferSize;
    }
    getRenderTextureCount() {
        return this._renderTextureCount;
    }
    getChannelFlagAsColor(e) {
        return this._channelColors[e];
    }
    setClippingMaskBufferSize(e) {
        this._clippingMaskBufferSize = e;
    }
}
class H {
    constructor(e = null, t = null, s = !1) {
        this.colorBuffer = e, this.renderTexture = t, this.inUse = s;
    }
    clear() {
        this.colorBuffer = null, this.renderTexture = null, this.inUse = !1;
    }
    getColorBuffer() {
        return this.colorBuffer;
    }
    getRenderTexture() {
        return this.renderTexture;
    }
}
class Y {
    constructor(e) {
        this.gl = e, this.offscreenRenderTargetContainers = new Array(), this.previousActiveRenderTextureMaxCount = 0, this.currentActiveRenderTextureCount = 0, this.hasResetThisFrame = !1, this.width = 0, this.height = 0;
    }
    release() {
        if (this.offscreenRenderTargetContainers != null) {
            for (let e = 0; e < this.offscreenRenderTargetContainers.length; ++e) {
                const t = this.offscreenRenderTargetContainers[e];
                this.gl.deleteTexture(t.colorBuffer), this.gl.deleteFramebuffer(t.renderTexture);
            }
            this.offscreenRenderTargetContainers.length = 0, this.offscreenRenderTargetContainers = null;
        }
    }
}
class m {
    constructor() {
        this._contextManagers = new Map();
    }
    release() {
        if (this._contextManagers != null) {
            for (const e of this._contextManagers.values())
                e.release();
            this._contextManagers.clear(), this._contextManagers = null;
        }
        m._instance = null;
    }
    static getInstance() {
        return this._instance == null && (this._instance = new m()), this._instance;
    }
    getContextManager(e) {
        return this._contextManagers.has(e) || this._contextManagers.set(e, new Y(e)), this._contextManagers.get(e);
    }
    removeContext(e) {
        this._contextManagers.has(e) && (this._contextManagers.get(e).release(), this._contextManagers.delete(e));
    }
    initialize(e, t, s) {
        const r = this.getContextManager(e);
        if (r.offscreenRenderTargetContainers != null) {
            for (let n = 0; n < r.offscreenRenderTargetContainers.length; ++n) {
                const a = r.offscreenRenderTargetContainers[n];
                r.gl.deleteTexture(a.colorBuffer), r.gl.deleteFramebuffer(a.renderTexture), a.clear();
            }
            r.offscreenRenderTargetContainers.length = 0;
        }
        else
            r.offscreenRenderTargetContainers = new Array();
        r.width = t, r.height = s, r.previousActiveRenderTextureMaxCount = 0, r.currentActiveRenderTextureCount = 0, r.hasResetThisFrame = !1;
    }
    beginFrameProcess(e) {
        const t = this.getContextManager(e);
        t.hasResetThisFrame || (t.previousActiveRenderTextureMaxCount = 0, t.hasResetThisFrame = !0);
    }
    endFrameProcess(e) {
        const t = this.getContextManager(e);
        t.hasResetThisFrame = !1;
    }
    getContainerSize(e) {
        const t = this.getContextManager(e);
        return t.offscreenRenderTargetContainers == null ? 0 : t.offscreenRenderTargetContainers.length;
    }
    getOffscreenRenderTargetContainers(e, t, s, r) {
        const n = this.getContextManager(e);
        (n.width != t || n.height != s || n.offscreenRenderTargetContainers == null) && this.initialize(e, t, s), this.updateRenderTargetContainerCount(e);
        const a = this.getUnusedOffscreenRenderTargetContainer(e);
        return a ?? this.createOffscreenRenderTargetContainer(e, t, s, r);
    }
    getUsingRenderTextureState(e, t) {
        const s = this.getContextManager(e);
        for (let r = 0; r < s.offscreenRenderTargetContainers.length; ++r)
            if (s.offscreenRenderTargetContainers[r].renderTexture == t)
                return s.offscreenRenderTargetContainers[r].inUse;
        return !0;
    }
    startUsingRenderTexture(e, t) {
        const s = this.getContextManager(e);
        for (let r = 0; r < s.offscreenRenderTargetContainers.length; ++r)
            if (s.offscreenRenderTargetContainers[r].renderTexture == t) {
                s.offscreenRenderTargetContainers[r].inUse = !0, this.updateRenderTargetContainerCount(e);
                break;
            }
    }
    stopUsingRenderTexture(e, t) {
        const s = this.getContextManager(e);
        for (let r = 0; r < s.offscreenRenderTargetContainers.length; ++r)
            if (s.offscreenRenderTargetContainers[r].renderTexture == t) {
                s.offscreenRenderTargetContainers[r].inUse = !1, s.currentActiveRenderTextureCount--, s.currentActiveRenderTextureCount < 0 && (s.currentActiveRenderTextureCount = 0);
                break;
            }
    }
    stopUsingAllRenderTextures(e) {
        const t = this.getContextManager(e);
        for (let s = 0; s < t.offscreenRenderTargetContainers.length; ++s)
            t.offscreenRenderTargetContainers[s].inUse = !1;
        t.currentActiveRenderTextureCount = 0;
    }
    releaseStaleRenderTextures(e) {
        const t = this.getContextManager(e), s = t.offscreenRenderTargetContainers.length;
        if (t.hasResetThisFrame || s === 0)
            return;
        let r = 0, n = t.previousActiveRenderTextureMaxCount;
        for (let a = s; t.previousActiveRenderTextureMaxCount < a; --a) {
            const i = a - 1;
            if (t.offscreenRenderTargetContainers[i].inUse) {
                let g = !1;
                for (; r < t.previousActiveRenderTextureMaxCount; ++r)
                    if (!t.offscreenRenderTargetContainers[r].inUse) {
                        const f = t.offscreenRenderTargetContainers[r];
                        t.offscreenRenderTargetContainers[r] = t.offscreenRenderTargetContainers[i], t.offscreenRenderTargetContainers[r].inUse = !0, t.offscreenRenderTargetContainers[i] = f, t.offscreenRenderTargetContainers[i].inUse = !1, g = !0;
                        break;
                    }
                if (!g) {
                    n = a;
                    break;
                }
            }
            const l = t.offscreenRenderTargetContainers[i];
            t.gl.bindTexture(t.gl.TEXTURE_2D, null), t.gl.deleteTexture(l.colorBuffer), t.gl.bindFramebuffer(t.gl.FRAMEBUFFER, null), t.gl.deleteFramebuffer(l.renderTexture), l.clear();
        }
        y(t.offscreenRenderTargetContainers, n);
    }
    getPreviousActiveRenderTextureCount(e) {
        return this.getContextManager(e).previousActiveRenderTextureMaxCount;
    }
    getCurrentActiveRenderTextureCount(e) {
        return this.getContextManager(e).currentActiveRenderTextureCount;
    }
    updateRenderTargetContainerCount(e) {
        const t = this.getContextManager(e);
        ++t.currentActiveRenderTextureCount, t.previousActiveRenderTextureMaxCount = t.currentActiveRenderTextureCount > t.previousActiveRenderTextureMaxCount ? t.currentActiveRenderTextureCount : t.previousActiveRenderTextureMaxCount;
    }
    getUnusedOffscreenRenderTargetContainer(e) {
        const t = this.getContextManager(e);
        for (let s = 0; s < t.offscreenRenderTargetContainers.length; ++s) {
            const r = t.offscreenRenderTargetContainers[s];
            if (r.inUse == !1)
                return r.inUse = !0, r;
        }
        return null;
    }
    createOffscreenRenderTargetContainer(e, t, s, r) {
        const n = new L();
        if (!n.createRenderTarget(e, t, s, r))
            return w("Failed to create offscreen render texture."), null;
        const a = new H(n.getColorBuffer(), n.getRenderTexture(), !0);
        return this.getContextManager(e).offscreenRenderTargetContainers.push(a), a;
    }
}
class U extends L {
    initializeOffscreenManager(e, t, s) {
        this._gl = e, this._webGLOffscreenManager = m.getInstance(), this._webGLOffscreenManager.getContainerSize(e) === 0 && this._webGLOffscreenManager.initialize(e, t, s);
    }
    setOffscreenRenderTarget(e, t, s, r) {
        this._webGLOffscreenManager == null && this.initializeOffscreenManager(e, t, s);
        const n = this._webGLOffscreenManager.getOffscreenRenderTargetContainers(e, t, s, r);
        if (n == null) {
            w("Failed to acquire offscreen render texture container.");
            return;
        }
        this._colorBuffer = n.getColorBuffer(), this._renderTexture = n.getRenderTexture(), this._bufferWidth = t, this._bufferHeight = s, this._gl = e, this._renderTexture == null && (this._renderTexture = r, w("Failed to create offscreen render texture."));
    }
    getUsingRenderTextureState() {
        return this._webGLOffscreenManager == null || this._gl == null ? !0 : this._webGLOffscreenManager.getUsingRenderTextureState(this._gl, this._renderTexture);
    }
    startUsingRenderTexture() {
        this._webGLOffscreenManager == null || this._gl == null || this._webGLOffscreenManager.startUsingRenderTexture(this._gl, this._renderTexture);
    }
    stopUsingRenderTexture() {
        this._webGLOffscreenManager == null || this._gl == null || this._webGLOffscreenManager.stopUsingRenderTexture(this._gl, this._renderTexture);
    }
    setOffscreenIndex(e) {
        this._offscreenIndex = e;
    }
    getOffscreenIndex() {
        return this._offscreenIndex;
    }
    setOldOffscreen(e) {
        this._oldOffscreen = e;
    }
    getOldOffscreen() {
        return this._oldOffscreen;
    }
    setParentPartOffscreen(e) {
        this._parentOffscreenRenderTarget = e;
    }
    getParentPartOffscreen() {
        return this._parentOffscreenRenderTarget;
    }
    constructor() {
        super(), this._offscreenIndex = -1, this._parentOffscreenRenderTarget = null, this._oldOffscreen = null, this._webGLOffscreenManager = null;
    }
    release() {
        this._webGLOffscreenManager != null && this._gl != null && this._renderTexture != null && this._webGLOffscreenManager.stopUsingRenderTexture(this._gl, this._renderTexture), this._colorBuffer && this._gl && (this._gl.deleteTexture(this._colorBuffer), this._colorBuffer = null), this._renderTexture && this._gl && (this._gl.deleteFramebuffer(this._renderTexture), this._renderTexture = null), this._webGLOffscreenManager != null && (this._webGLOffscreenManager = null), this._oldOffscreen = null, this._parentOffscreenRenderTarget = null;
    }
}
const F = -1, k = new Uint16Array([
    0,
    1,
    2,
    2,
    1,
    3
]);
class A extends j {
    setGL(e) {
        this.gl = e;
    }
    constructor() {
        super(G);
    }
    setupClippingContext(e, t, s, r, n) {
        let a = 0;
        for (let i = 0; i < this._clippingContextListForMask.length; i++) {
            const l = this._clippingContextListForMask[i];
            switch (n) {
                case p.DrawableObjectType_Drawable:
                default:
                    this.calcClippedDrawableTotalBounds(e, l);
                    break;
                case p.DrawableObjectType_Offscreen:
                    this.calcClippedOffscreenTotalBounds(e, l);
                    break;
            }
            l._isUsing && a++;
        }
        if (!(a <= 0)) {
            switch (this.gl.viewport(0, 0, this._clippingMaskBufferSize, this._clippingMaskBufferSize), n) {
                case p.DrawableObjectType_Drawable:
                default:
                    this._currentMaskBuffer = t.getDrawableMaskBuffer(0);
                    break;
                case p.DrawableObjectType_Offscreen:
                    this._currentMaskBuffer = t.getOffscreenMaskBuffer(0);
                    break;
            }
            if (this._currentMaskBuffer.beginDraw(s), t.preDraw(), this.setupLayoutBounds(a), this._clearedMaskBufferFlags.length != this._renderTextureCount) {
                this._clearedMaskBufferFlags.length = 0, this._clearedMaskBufferFlags = new Array(this._renderTextureCount);
                for (let i = 0; i < this._clearedMaskBufferFlags.length; i++)
                    this._clearedMaskBufferFlags[i] = !1;
            }
            for (let i = 0; i < this._clearedMaskBufferFlags.length; i++)
                this._clearedMaskBufferFlags[i] = !1;
            for (let i = 0; i < this._clippingContextListForMask.length; i++) {
                const l = this._clippingContextListForMask[i], g = l._allClippedDrawRect, f = l._layoutBounds, u = 0.05;
                let _ = 0, o = 0, h;
                switch (n) {
                    case p.DrawableObjectType_Drawable:
                    default:
                        h = t.getDrawableMaskBuffer(l._bufferIndex);
                        break;
                    case p.DrawableObjectType_Offscreen:
                        h = t.getOffscreenMaskBuffer(l._bufferIndex);
                        break;
                }
                if (this._currentMaskBuffer != h && (this._currentMaskBuffer.endDraw(), this._currentMaskBuffer = h, this._currentMaskBuffer.beginDraw(s), t.preDraw()), this._tmpBoundsOnModel.setRect(g), this._tmpBoundsOnModel.expand(g.width * u, g.height * u), _ = f.width / this._tmpBoundsOnModel.width, o = f.height / this._tmpBoundsOnModel.height, this.createMatrixForMask(!1, f, _, o), l._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray()), l._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray()), n == p.DrawableObjectType_Offscreen) {
                    const d = t.getMvpMatrix().getInvert();
                    l._matrixForDraw.multiplyByMatrix(d);
                }
                const c = l._clippingIdCount;
                for (let d = 0; d < c; d++) {
                    const x = l._clippingIdList[d];
                    e.getDrawableDynamicFlagVertexPositionsDidChange(x) && (t.setIsCulling(e.getDrawableCulling(x) != !1), this._clearedMaskBufferFlags[l._bufferIndex] || (this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT), this._clearedMaskBufferFlags[l._bufferIndex] = !0), t.setClippingContextBufferForMask(l), t.drawMeshWebGL(e, x));
                }
            }
            this._currentMaskBuffer.endDraw(), t.setClippingContextBufferForMask(null), this.gl.viewport(r[0], r[1], r[2], r[3]);
        }
    }
    getClippingMaskCount() {
        return this._clippingContextListForMask.length;
    }
}
class G extends X {
    constructor(e, t, s) {
        super(t, s), this._owner = e;
    }
    getClippingManager() {
        return this._owner;
    }
    setGl(e) {
        this._owner.setGL(e);
    }
}
class q {
    setGlEnable(e, t) {
        t ? this.gl.enable(e) : this.gl.disable(e);
    }
    setGlEnableVertexAttribArray(e, t) {
        t ? this.gl.enableVertexAttribArray(e) : this.gl.disableVertexAttribArray(e);
    }
    save() {
        if (this.gl == null) {
            w(`'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`);
            return;
        }
        this._lastArrayBufferBinding = this.gl.getParameter(this.gl.ARRAY_BUFFER_BINDING), this._lastElementArrayBufferBinding = this.gl.getParameter(this.gl.ELEMENT_ARRAY_BUFFER_BINDING), this._lastProgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM), this._lastActiveTexture = this.gl.getParameter(this.gl.ACTIVE_TEXTURE), this.gl.activeTexture(this.gl.TEXTURE1), this._lastTexture1Binding2D = this.gl.getParameter(this.gl.TEXTURE_BINDING_2D), this.gl.activeTexture(this.gl.TEXTURE0), this._lastTexture0Binding2D = this.gl.getParameter(this.gl.TEXTURE_BINDING_2D), this._lastVertexAttribArrayEnabled[0] = this.gl.getVertexAttrib(0, this.gl.VERTEX_ATTRIB_ARRAY_ENABLED), this._lastVertexAttribArrayEnabled[1] = this.gl.getVertexAttrib(1, this.gl.VERTEX_ATTRIB_ARRAY_ENABLED), this._lastVertexAttribArrayEnabled[2] = this.gl.getVertexAttrib(2, this.gl.VERTEX_ATTRIB_ARRAY_ENABLED), this._lastVertexAttribArrayEnabled[3] = this.gl.getVertexAttrib(3, this.gl.VERTEX_ATTRIB_ARRAY_ENABLED), this._lastScissorTest = this.gl.isEnabled(this.gl.SCISSOR_TEST), this._lastStencilTest = this.gl.isEnabled(this.gl.STENCIL_TEST), this._lastDepthTest = this.gl.isEnabled(this.gl.DEPTH_TEST), this._lastCullFace = this.gl.isEnabled(this.gl.CULL_FACE), this._lastBlend = this.gl.isEnabled(this.gl.BLEND), this._lastFrontFace = this.gl.getParameter(this.gl.FRONT_FACE), this._lastColorMask = this.gl.getParameter(this.gl.COLOR_WRITEMASK), this._lastBlending[0] = this.gl.getParameter(this.gl.BLEND_SRC_RGB), this._lastBlending[1] = this.gl.getParameter(this.gl.BLEND_DST_RGB), this._lastBlending[2] = this.gl.getParameter(this.gl.BLEND_SRC_ALPHA), this._lastBlending[3] = this.gl.getParameter(this.gl.BLEND_DST_ALPHA);
    }
    restore() {
        if (this.gl == null) {
            w(`'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`);
            return;
        }
        this.gl.useProgram(this._lastProgram), this.setGlEnableVertexAttribArray(0, this._lastVertexAttribArrayEnabled[0]), this.setGlEnableVertexAttribArray(1, this._lastVertexAttribArrayEnabled[1]), this.setGlEnableVertexAttribArray(2, this._lastVertexAttribArrayEnabled[2]), this.setGlEnableVertexAttribArray(3, this._lastVertexAttribArrayEnabled[3]), this.setGlEnable(this.gl.SCISSOR_TEST, this._lastScissorTest), this.setGlEnable(this.gl.STENCIL_TEST, this._lastStencilTest), this.setGlEnable(this.gl.DEPTH_TEST, this._lastDepthTest), this.setGlEnable(this.gl.CULL_FACE, this._lastCullFace), this.setGlEnable(this.gl.BLEND, this._lastBlend), this.gl.frontFace(this._lastFrontFace), this.gl.colorMask(this._lastColorMask[0], this._lastColorMask[1], this._lastColorMask[2], this._lastColorMask[3]), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this._lastArrayBufferBinding), this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this._lastElementArrayBufferBinding), this.gl.activeTexture(this.gl.TEXTURE1), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture1Binding2D), this.gl.activeTexture(this.gl.TEXTURE0), this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture0Binding2D), this.gl.activeTexture(this._lastActiveTexture), this.gl.blendFuncSeparate(this._lastBlending[0], this._lastBlending[1], this._lastBlending[2], this._lastBlending[3]);
    }
    setGl(e) {
        this.gl = e;
    }
    constructor() {
        this._lastVertexAttribArrayEnabled = new Array(4), this._lastColorMask = new Array(4), this._lastBlending = new Array(4);
    }
}
class N extends v {
    initialize(e, t = 1) {
        e.isUsingMasking() && (this._drawableClippingManager = new A(), this._drawableClippingManager.initializeForDrawable(e, t)), e.isUsingMaskingForOffscreen() && (this._offscreenClippingManager = new A(), this._offscreenClippingManager.initializeForOffscreen(e, t)), y(this._sortedObjectsIndexList, e.getDrawableCount() + (e.getOffscreenCount ? e.getOffscreenCount() : 0), 0, !0), y(this._sortedObjectsTypeList, e.getDrawableCount() + (e.getOffscreenCount ? e.getOffscreenCount() : 0), 0, !0), super.initialize(e);
    }
    setupParentOffscreens(e, t) {
        let s;
        for (let r = 0; r < t; ++r) {
            s = null;
            const n = e.getOffscreenOwnerIndices()[r];
            let a = e.getPartParentPartIndices()[n];
            for (; a != D;) {
                for (let i = 0; i < t; ++i)
                    if (e.getOffscreenOwnerIndices()[this._offscreenList[i].getOffscreenIndex()] == a) {
                        s = this._offscreenList[i];
                        break;
                    }
                if (s != null)
                    break;
                a = e.getPartParentPartIndices()[a];
            }
            this._offscreenList[r].setParentPartOffscreen(s);
        }
    }
    bindTexture(e, t) {
        this._textures.set(e, t);
    }
    getBindedTextures() {
        return this._textures;
    }
    setClippingMaskBufferSize(e) {
        if (!this._model.isUsingMasking())
            return;
        const t = this._drawableClippingManager.getRenderTextureCount();
        this._drawableClippingManager.release(), this._drawableClippingManager = void 0, this._drawableClippingManager = null, this._drawableClippingManager = new A(), this._drawableClippingManager.setClippingMaskBufferSize(e), this._drawableClippingManager.initializeForDrawable(this.getModel(), t);
    }
    getClippingMaskBufferSize() {
        return this._model.isUsingMasking() ? this._drawableClippingManager.getClippingMaskBufferSize() : F;
    }
    getModelRenderTarget(e) {
        return this._modelRenderTargets[e];
    }
    getRenderTextureCount() {
        return this._model.isUsingMasking() ? this._drawableClippingManager.getRenderTextureCount() : F;
    }
    constructor(e, t) {
        super(e, t), this._clippingContextBufferForMask = null, this._clippingContextBufferForDraw = null, this._rendererProfile = new q(), this._textures = new Map(), this._sortedObjectsIndexList = new Array(), this._sortedObjectsTypeList = new Array(), this._bufferData = {
            vertex: WebGLBuffer = null,
            uv: WebGLBuffer = null,
            index: WebGLBuffer = null
        }, this._modelRenderTargets = new Array(), this._drawableMasks = new Array(), this._currentFbo = null, this._drawableClippingManager = null, this._offscreenClippingManager = null, this._offscreenMasks = new Array(), this._offscreenList = new Array();
    }
    release() {
        if (this._drawableClippingManager && (this._drawableClippingManager.release(), this._drawableClippingManager = void 0, this._drawableClippingManager = null), this.gl != null) {
            this.gl.deleteBuffer(this._bufferData.vertex), this._bufferData.vertex = null, this.gl.deleteBuffer(this._bufferData.uv), this._bufferData.uv = null, this.gl.deleteBuffer(this._bufferData.index), this._bufferData.index = null, this._bufferData = null, this._textures = null;
            for (let e = 0; e < this._modelRenderTargets.length; e++)
                this._modelRenderTargets[e] != null && this._modelRenderTargets[e].isValid() && this._modelRenderTargets[e].destroyRenderTarget();
            this._modelRenderTargets.length = 0, this._modelRenderTargets = null;
            for (let e = 0; e < this._drawableMasks.length; e++)
                this._drawableMasks[e] != null && this._drawableMasks[e].isValid() && this._drawableMasks[e].destroyRenderTarget();
            this._drawableMasks.length = 0, this._drawableMasks = null;
            for (let e = 0; e < this._offscreenMasks.length; e++)
                this._offscreenMasks[e] != null && this._offscreenMasks[e].isValid() && this._offscreenMasks[e].destroyRenderTarget();
            this._offscreenMasks.length = 0, this._offscreenMasks = null;
            for (let e = 0; e < this._offscreenList.length; e++)
                this._offscreenList[e] != null && this._offscreenList[e].isValid() && this._offscreenList[e].destroyRenderTarget();
            this._offscreenList.length = 0, this._offscreenList = null, this._offscreenClippingManager = null, this._drawableClippingManager = null, this._clippingContextBufferForMask = null, this._clippingContextBufferForDraw = null, this._rendererProfile = null, this._sortedObjectsIndexList = null, this._sortedObjectsTypeList = null, this._currentFbo = null, this._model = null, this.gl = null;
        }
    }
    loadShaders(e = null) {
        if (this.gl == null) {
            w(`'gl' is null. WebGLRenderingContext is required.
Please call 'CubimRenderer_WebGL.startUp' function.`);
            return;
        }
        if (T.getInstance().getShader(this.gl)._shaderSets.length == 0 || !T.getInstance().getShader(this.gl)._isShaderLoaded) {
            const t = T.getInstance().getShader(this.gl);
            e != null && t.setShaderPath(e), t.generateShaders();
        }
    }
    doDrawModel(e = null) {
        this.loadShaders(e), this.beforeDrawModelRenderTarget();
        const t = this.gl.getParameter(this.gl.FRAMEBUFFER_BINDING), s = this.gl.getParameter(this.gl.VIEWPORT);
        if (this._drawableClippingManager != null) {
            this.preDraw();
            for (let r = 0; r < this._drawableClippingManager.getRenderTextureCount(); ++r)
                (this._drawableMasks[r].getBufferWidth() != this._drawableClippingManager.getClippingMaskBufferSize() || this._drawableMasks[r].getBufferHeight() != this._drawableClippingManager.getClippingMaskBufferSize()) && this._drawableMasks[r].createRenderTarget(this.gl, this._drawableClippingManager.getClippingMaskBufferSize(), this._drawableClippingManager.getClippingMaskBufferSize(), t);
            this.isUsingHighPrecisionMask() ? this._drawableClippingManager.setupMatrixForHighPrecision(this.getModel(), !1) : this._drawableClippingManager.setupClippingContext(this.getModel(), this, t, s, p.DrawableObjectType_Drawable);
        }
        if (this._offscreenClippingManager != null) {
            this.preDraw();
            for (let r = 0; r < this._offscreenClippingManager.getRenderTextureCount(); ++r)
                (this._offscreenMasks[r].getBufferWidth() != this._offscreenClippingManager.getClippingMaskBufferSize() || this._offscreenMasks[r].getBufferHeight() != this._offscreenClippingManager.getClippingMaskBufferSize()) && this._offscreenMasks[r].createRenderTarget(this.gl, this._offscreenClippingManager.getClippingMaskBufferSize(), this._offscreenClippingManager.getClippingMaskBufferSize(), t);
            this.isUsingHighPrecisionMask() ? this._offscreenClippingManager.setupMatrixForOffscreenHighPrecision(this.getModel(), !1, this.getMvpMatrix()) : this._offscreenClippingManager.setupClippingContext(this.getModel(), this, t, s, p.DrawableObjectType_Offscreen);
        }
        this.preDraw(), this.drawObjectLoop(t), this.afterDrawModelRenderTarget();
    }
    drawObjectLoop(e) {
        const t = this.getModel(), s = t.getDrawableCount(), r = t.getOffscreenCount(), n = s + r, a = t.getRenderOrders();
        this._currentOffscreen = null, this._currentFbo = e, this._modelRootFbo = e;
        for (let i = 0; i < n; ++i) {
            const l = a[i];
            i < s ? (this._sortedObjectsIndexList[l] = i, this._sortedObjectsTypeList[l] = p.DrawableObjectType_Drawable) : i < n && (this._sortedObjectsIndexList[l] = i - s, this._sortedObjectsTypeList[l] = p.DrawableObjectType_Offscreen);
        }
        for (let i = 0; i < n; ++i) {
            const l = this._sortedObjectsIndexList[i], g = this._sortedObjectsTypeList[i];
            this.renderObject(l, g);
        }
        for (; this._currentOffscreen != null;)
            this.submitDrawToParentOffscreen(this._currentOffscreen.getOffscreenIndex(), p.DrawableObjectType_Offscreen);
    }
    renderObject(e, t) {
        switch (t) {
            case p.DrawableObjectType_Drawable:
                this.drawDrawable(e, this._modelRootFbo);
                break;
            case p.DrawableObjectType_Offscreen:
                this.addOffscreen(e);
                break;
            default:
                w("Unknown object type: " + t);
                break;
        }
    }
    drawDrawable(e, t) {
        if (!this.getModel().getDrawableDynamicFlagIsVisible(e))
            return;
        this.submitDrawToParentOffscreen(e, p.DrawableObjectType_Drawable);
        const s = this._drawableClippingManager != null ? this._drawableClippingManager.getClippingContextListForDraw()[e] : null;
        if (s != null && this.isUsingHighPrecisionMask()) {
            s._isUsing && (this.gl.viewport(0, 0, this._drawableClippingManager.getClippingMaskBufferSize(), this._drawableClippingManager.getClippingMaskBufferSize()), this.preDraw(), this.getDrawableMaskBuffer(s._bufferIndex).beginDraw(this._currentFbo), this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT));
            {
                const r = s._clippingIdCount;
                for (let n = 0; n < r; n++) {
                    const a = s._clippingIdList[n];
                    this._model.getDrawableDynamicFlagVertexPositionsDidChange(a) && (this.setIsCulling(this._model.getDrawableCulling(a) != !1), this.setClippingContextBufferForMask(s), this.drawMeshWebGL(this._model, a));
                }
                this.getDrawableMaskBuffer(s._bufferIndex).endDraw(), this.setClippingContextBufferForMask(null), this.gl.viewport(0, 0, this._modelRenderTargetWidth, this._modelRenderTargetHeight), this.preDraw();
            }
        }
        this.setClippingContextBufferForDrawable(s), this.setIsCulling(this.getModel().getDrawableCulling(e)), this.drawMeshWebGL(this._model, e);
    }
    drawMeshWebGL(e, t) {
        if (this.isCulling() ? this.gl.enable(this.gl.CULL_FACE) : this.gl.disable(this.gl.CULL_FACE), this.gl.frontFace(this.gl.CCW), this.isGeneratingMask() ? T.getInstance().getShader(this.gl).setupShaderProgramForMask(this, e, t) : T.getInstance().getShader(this.gl).setupShaderProgramForDrawable(this, e, t), !!T.getInstance().getShader(this.gl)._isShaderLoaded) {
            {
                const s = e.getDrawableVertexIndexCount(t);
                this.gl.drawElements(this.gl.TRIANGLES, s, this.gl.UNSIGNED_SHORT, 0);
            }
            this.gl.useProgram(null), this.setClippingContextBufferForDrawable(null), this.setClippingContextBufferForMask(null);
        }
    }
    submitDrawToParentOffscreen(e, t) {
        if (this._currentOffscreen == null || e == F)
            return;
        const s = this.getModel().getOffscreenOwnerIndices()[this._currentOffscreen.getOffscreenIndex()];
        if (s == F)
            return;
        let r = D;
        switch (t) {
            case p.DrawableObjectType_Drawable:
                r = this.getModel().getDrawableParentPartIndex(e);
                break;
            case p.DrawableObjectType_Offscreen:
                r = this.getModel().getPartParentPartIndices()[this.getModel().getOffscreenOwnerIndices()[e]];
                break;
            default:
                return;
        }
        for (; r != D;) {
            if (r == s)
                return;
            r = this.getModel().getPartParentPartIndices()[r];
        }
        this.drawOffscreen(this._currentOffscreen), this.submitDrawToParentOffscreen(e, t);
    }
    addOffscreen(e) {
        if (this._currentOffscreen != null && this._currentOffscreen.getOffscreenIndex() != e) {
            let n = !1;
            const a = this.getModel().getOffscreenOwnerIndices()[e];
            let i = this.getModel().getPartParentPartIndices()[a];
            const l = this._currentOffscreen.getOffscreenIndex(), g = this.getModel().getOffscreenOwnerIndices()[l];
            for (; i != D;) {
                if (i == g) {
                    n = !0;
                    break;
                }
                i = this.getModel().getPartParentPartIndices()[i];
            }
            n || this.submitDrawToParentOffscreen(e, p.DrawableObjectType_Offscreen);
        }
        const t = this._offscreenList[e];
        t.getRenderTexture() == null || t.getBufferWidth() != this._modelRenderTargetWidth || t.getBufferHeight() != this._modelRenderTargetHeight || t.getUsingRenderTextureState() ? t.setOffscreenRenderTarget(this.gl, this._modelRenderTargetWidth, this._modelRenderTargetHeight, this._currentFbo) : t.startUsingRenderTexture();
        const s = t.getParentPartOffscreen();
        t.setOldOffscreen(s);
        let r = null;
        s != null && (r = s.getRenderTexture()), r == null && (r = this._modelRootFbo), t.beginDraw(r), this.gl.viewport(0, 0, this._modelRenderTargetWidth, this._modelRenderTargetHeight), t.clear(0, 0, 0, 0), this._currentOffscreen = t, this._currentFbo = t.getRenderTexture();
    }
    drawOffscreen(e) {
        const t = e.getOffscreenIndex(), s = this._offscreenClippingManager != null ? this._offscreenClippingManager.getClippingContextListForOffscreen()[t] : null;
        if (s != null && this.isUsingHighPrecisionMask()) {
            s._isUsing && (this.gl.viewport(0, 0, this._offscreenClippingManager.getClippingMaskBufferSize(), this._offscreenClippingManager.getClippingMaskBufferSize()), this.preDraw(), this.getOffscreenMaskBuffer(s._bufferIndex).beginDraw(this._currentFbo), this.gl.clearColor(1, 1, 1, 1), this.gl.clear(this.gl.COLOR_BUFFER_BIT));
            {
                const r = s._clippingIdCount;
                for (let n = 0; n < r; n++) {
                    const a = s._clippingIdList[n];
                    this.getModel().getDrawableDynamicFlagVertexPositionsDidChange(a) && (this.setIsCulling(this.getModel().getDrawableCulling(a) != !1), this.setClippingContextBufferForMask(s), this.drawMeshWebGL(this.getModel(), a));
                }
            }
            this.getOffscreenMaskBuffer(s._bufferIndex).endDraw(), this.setClippingContextBufferForMask(null), this.gl.viewport(0, 0, this._modelRenderTargetWidth, this._modelRenderTargetHeight), this.preDraw();
        }
        this.setClippingContextBufferForOffscreen(s), this.setIsCulling(this._model.getOffscreenCulling(t) != !1), this.drawOffscreenWebGL(this.getModel(), e);
    }
    drawOffscreenWebGL(e, t) {
        this.isCulling() ? this.gl.enable(this.gl.CULL_FACE) : this.gl.disable(this.gl.CULL_FACE), this.gl.frontFace(this.gl.CCW), T.getInstance().getShader(this.gl).setupShaderProgramForOffscreen(this, e, t), t.endDraw(), this._currentOffscreen = this._currentOffscreen.getOldOffscreen(), this._currentFbo = t.getOldFBO(), this._currentFbo == null && (this._currentOffscreen = this._modelRenderTargets[0], this._currentFbo = this._modelRenderTargets[0].getRenderTexture(), this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this._currentFbo));
        {
            const s = this.gl.createBuffer();
            this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, s), this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, k, this.gl.STATIC_DRAW), this.gl.drawElements(this.gl.TRIANGLES, k.length, this.gl.UNSIGNED_SHORT, 0), this.gl.deleteBuffer(s);
        }
        t.stopUsingRenderTexture(), this.gl.useProgram(null), this.setClippingContextBufferForMask(null), this.setClippingContextBufferForOffscreen(null);
    }
    saveProfile() {
        this._rendererProfile.save();
    }
    restoreProfile() {
        this._rendererProfile.restore();
    }
    beforeDrawModelRenderTarget() {
        if (this._modelRenderTargets.length != 0) {
            for (let e = 0; e < this._modelRenderTargets.length; ++e)
                (this._modelRenderTargets[e].getBufferWidth() != this._modelRenderTargetWidth || this._modelRenderTargets[e].getBufferHeight() != this._modelRenderTargetHeight) && this._modelRenderTargets[e].createRenderTarget(this.gl, this._modelRenderTargetWidth, this._modelRenderTargetHeight, this._currentFbo);
            this._modelRenderTargets[0].beginDraw(), this._modelRenderTargets[0].clear(0, 0, 0, 0);
        }
    }
    afterDrawModelRenderTarget() {
        if (this._modelRenderTargets.length != 0) {
            if (this._modelRenderTargets[0].endDraw(), T.getInstance().getShader(this.gl).setupShaderProgramForOffscreenRenderTarget(this), T.getInstance().getShader(this.gl)._isShaderLoaded) {
                const e = this.gl.createBuffer();
                this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, e), this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, k, this.gl.STATIC_DRAW), this.gl.drawElements(this.gl.TRIANGLES, k.length, this.gl.UNSIGNED_SHORT, 0), this.gl.deleteBuffer(e);
            }
            this.gl.useProgram(null);
        }
    }
    getOffscreenMaskBuffer(e) {
        return this._offscreenMasks[e];
    }
    static doStaticRelease() {
        T.deleteInstance();
    }
    setRenderState(e, t) {
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, e), this.gl.viewport(t[0], t[1], t[2], t[3]), (this._modelRenderTargetWidth != t[2] || this._modelRenderTargetHeight != t[3]) && (this._modelRenderTargetWidth = t[2], this._modelRenderTargetHeight = t[3]);
    }
    preDraw() {
        if (this.gl.disable(this.gl.SCISSOR_TEST), this.gl.disable(this.gl.STENCIL_TEST), this.gl.disable(this.gl.DEPTH_TEST), this.gl.frontFace(this.gl.CW), this.gl.enable(this.gl.BLEND), this.gl.colorMask(!0, !0, !0, !0), this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null), this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null), this.getAnisotropy() > 0 && this._extension)
            for (let e = 0; e < this._textures.size; ++e)
                this.gl.bindTexture(this.gl.TEXTURE_2D, this._textures.get(e)), this.gl.texParameterf(this.gl.TEXTURE_2D, this._extension.TEXTURE_MAX_ANISOTROPY_EXT, this.getAnisotropy());
    }
    getDrawableMaskBuffer(e) {
        return this._drawableMasks[e];
    }
    setClippingContextBufferForMask(e) {
        this._clippingContextBufferForMask = e;
    }
    getClippingContextBufferForMask() {
        return this._clippingContextBufferForMask;
    }
    setClippingContextBufferForDrawable(e) {
        this._clippingContextBufferForDraw = e;
    }
    getClippingContextBufferForDrawable() {
        return this._clippingContextBufferForDraw;
    }
    setClippingContextBufferForOffscreen(e) {
        this._clippingContextBufferForOffscreen = e;
    }
    getClippingContextBufferForOffscreen() {
        return this._clippingContextBufferForOffscreen;
    }
    isGeneratingMask() {
        return this.getClippingContextBufferForMask() != null;
    }
    startUp(e) {
        if (this.gl = e, this._drawableClippingManager && this._drawableClippingManager.setGL(e), this._offscreenClippingManager && this._offscreenClippingManager.setGL(e), T.getInstance().setGlContext(e), this._rendererProfile.setGl(e), this._extension = this.gl.getExtension("EXT_texture_filter_anisotropic") || this.gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") || this.gl.getExtension("MOZ_EXT_texture_filter_anisotropic"), this._model.isUsingMasking()) {
            this._drawableMasks.length = this._drawableClippingManager.getRenderTextureCount();
            for (let t = 0; t < this._drawableMasks.length; ++t) {
                const s = new L();
                s.createRenderTarget(this.gl, this._drawableClippingManager.getClippingMaskBufferSize(), this._drawableClippingManager.getClippingMaskBufferSize(), this._currentFbo), this._drawableMasks[t] = s;
            }
        }
        if (this._model.isBlendModeEnabled()) {
            this._modelRenderTargets.length = 0;
            const t = 3;
            this._modelRenderTargets.length = t;
            for (let r = 0; r < t; ++r) {
                const n = new U();
                n.createRenderTarget(this.gl, this._modelRenderTargetWidth, this._modelRenderTargetHeight, this._currentFbo), this._modelRenderTargets[r] = n;
            }
            if (this._model.isUsingMaskingForOffscreen()) {
                this._offscreenMasks.length = this._offscreenClippingManager.getRenderTextureCount();
                for (let r = 0; r < this._offscreenMasks.length; ++r) {
                    const n = new L();
                    n.createRenderTarget(this.gl, this._offscreenClippingManager.getClippingMaskBufferSize(), this._offscreenClippingManager.getClippingMaskBufferSize(), this._currentFbo), this._offscreenMasks[r] = n;
                }
            }
            const s = this._model.getOffscreenCount();
            if (s > 0) {
                this._offscreenList = new Array(s);
                for (let r = 0; r < s; ++r) {
                    const n = new U();
                    n.setOffscreenIndex(r), this._offscreenList[r] = n;
                }
                this.setupParentOffscreens(this._model, s);
            }
        }
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this._currentFbo);
    }
}
v.staticRelease = () => {
    N.doStaticRelease();
};
var P;
(function (C) {
    C.A2DClippingContext = G, C.A2DClippingManager_WebGL = A, C.A2DRenderer_WebGL = N;
})(P || (P = {}));
export { G as A2DClippingContext_WebGL, A as A2DClippingManager_WebGL, q as A2DRendererProfile_WebGL, N as A2DRenderer_WebGL, P as A2DWebFramework };
