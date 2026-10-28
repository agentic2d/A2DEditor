import { i as n, b as A, c as y, a as _, l as P } from "./a2dframework-DRVXTDy6.js";
import { A as M } from "./a2dmatrix44-81yCKhwz.js";
class f {
    constructor(e = !1, r = new n()) {
        this.isOverridden = e, this.color = r;
    }
}
class v {
    constructor(e) {
        this._model = e, this._isOverriddenModelMultiplyColors = !1, this._isOverriddenModelScreenColors = !1, this._userPartScreenColors = [], this._userPartMultiplyColors = [], this._userDrawableScreenColors = [], this._userDrawableMultiplyColors = [], this._userOffscreenScreenColors = [], this._userOffscreenMultiplyColors = [];
    }
    initialize(e, r, t) {
        const s = new f(!1, new n(1, 1, 1, 1)), i = new f(!1, new n(0, 0, 0, 1));
        this._userPartMultiplyColors = new Array(e), this._userPartScreenColors = new Array(e);
        for (let o = 0; o < e; o++)
            this._userPartMultiplyColors[o] = new f(s.isOverridden, new n(s.color.r, s.color.g, s.color.b, s.color.a)), this._userPartScreenColors[o] = new f(i.isOverridden, new n(i.color.r, i.color.g, i.color.b, i.color.a));
        this._userDrawableMultiplyColors = new Array(r), this._userDrawableScreenColors = new Array(r);
        for (let o = 0; o < r; o++)
            this._userDrawableMultiplyColors[o] = new f(s.isOverridden, new n(s.color.r, s.color.g, s.color.b, s.color.a)), this._userDrawableScreenColors[o] = new f(i.isOverridden, new n(i.color.r, i.color.g, i.color.b, i.color.a));
        this._userOffscreenMultiplyColors = new Array(t), this._userOffscreenScreenColors = new Array(t);
        for (let o = 0; o < t; o++)
            this._userOffscreenMultiplyColors[o] = new f(s.isOverridden, new n(s.color.r, s.color.g, s.color.b, s.color.a)), this._userOffscreenScreenColors[o] = new f(i.isOverridden, new n(i.color.r, i.color.g, i.color.b, i.color.a));
    }
    warnIndexOutOfRange(e, r, t) {
        A(`${e}: index is out of range. index=${r}, valid range=[0, ${t}].`);
    }
    isValidPartIndex(e, r) {
        return e < 0 || e >= this._model.getPartCount() ? (this.warnIndexOutOfRange(r, e, this._model.getPartCount() - 1), !1) : !0;
    }
    isValidDrawableIndex(e, r) {
        return e < 0 || e >= this._model.getDrawableCount() ? (this.warnIndexOutOfRange(r, e, this._model.getDrawableCount() - 1), !1) : !0;
    }
    isValidOffscreenIndex(e, r) {
        return e < 0 || e >= this._model.getOffscreenCount() ? (this.warnIndexOutOfRange(r, e, this._model.getOffscreenCount() - 1), !1) : !0;
    }
    setMultiplyColorEnabled(e) {
        this._isOverriddenModelMultiplyColors = e;
    }
    getMultiplyColorEnabled() {
        return this._isOverriddenModelMultiplyColors;
    }
    setScreenColorEnabled(e) {
        this._isOverriddenModelScreenColors = e;
    }
    getScreenColorEnabled() {
        return this._isOverriddenModelScreenColors;
    }
    setPartMultiplyColorEnabled(e, r) {
        this.isValidPartIndex(e, "setPartMultiplyColorEnabled") && this.setPartColorEnabled(e, r, this._userPartMultiplyColors, this._userDrawableMultiplyColors, this._userOffscreenMultiplyColors);
    }
    getPartMultiplyColorEnabled(e) {
        return this.isValidPartIndex(e, "getPartMultiplyColorEnabled") ? this._userPartMultiplyColors[e].isOverridden : !1;
    }
    setPartScreenColorEnabled(e, r) {
        this.isValidPartIndex(e, "setPartScreenColorEnabled") && this.setPartColorEnabled(e, r, this._userPartScreenColors, this._userDrawableScreenColors, this._userOffscreenScreenColors);
    }
    getPartScreenColorEnabled(e) {
        return this.isValidPartIndex(e, "getPartScreenColorEnabled") ? this._userPartScreenColors[e].isOverridden : !1;
    }
    setPartMultiplyColorByTextureColor(e, r) {
        this.isValidPartIndex(e, "setPartMultiplyColorByTextureColor") && this.setPartMultiplyColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setPartMultiplyColorByRGBA(e, r, t, s, i = 1) {
        this.isValidPartIndex(e, "setPartMultiplyColorByRGBA") && this.setPartColor(e, r, t, s, i, this._userPartMultiplyColors, this._userDrawableMultiplyColors, this._userOffscreenMultiplyColors);
    }
    getPartMultiplyColor(e) {
        return this.isValidPartIndex(e, "getPartMultiplyColor") ? this._userPartMultiplyColors[e].color : new n(1, 1, 1, 1);
    }
    setPartScreenColorByTextureColor(e, r) {
        this.isValidPartIndex(e, "setPartScreenColorByTextureColor") && this.setPartScreenColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setPartScreenColorByRGBA(e, r, t, s, i = 1) {
        this.isValidPartIndex(e, "setPartScreenColorByRGBA") && this.setPartColor(e, r, t, s, i, this._userPartScreenColors, this._userDrawableScreenColors, this._userOffscreenScreenColors);
    }
    getPartScreenColor(e) {
        return this.isValidPartIndex(e, "getPartScreenColor") ? this._userPartScreenColors[e].color : new n(0, 0, 0, 1);
    }
    setDrawableMultiplyColorEnabled(e, r) {
        this.isValidDrawableIndex(e, "setDrawableMultiplyColorEnabled") && (this._userDrawableMultiplyColors[e].isOverridden = r);
    }
    getDrawableMultiplyColorEnabled(e) {
        return this.isValidDrawableIndex(e, "getDrawableMultiplyColorEnabled") ? this._userDrawableMultiplyColors[e].isOverridden : !1;
    }
    setDrawableScreenColorEnabled(e, r) {
        this.isValidDrawableIndex(e, "setDrawableScreenColorEnabled") && (this._userDrawableScreenColors[e].isOverridden = r);
    }
    getDrawableScreenColorEnabled(e) {
        return this.isValidDrawableIndex(e, "getDrawableScreenColorEnabled") ? this._userDrawableScreenColors[e].isOverridden : !1;
    }
    setDrawableMultiplyColorByTextureColor(e, r) {
        this.isValidDrawableIndex(e, "setDrawableMultiplyColorByTextureColor") && this.setDrawableMultiplyColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setDrawableMultiplyColorByRGBA(e, r, t, s, i = 1) {
        this.isValidDrawableIndex(e, "setDrawableMultiplyColorByRGBA") && (this._userDrawableMultiplyColors[e].color.r = r, this._userDrawableMultiplyColors[e].color.g = t, this._userDrawableMultiplyColors[e].color.b = s, this._userDrawableMultiplyColors[e].color.a = i);
    }
    getDrawableMultiplyColor(e) {
        return this.isValidDrawableIndex(e, "getDrawableMultiplyColor") ? this.getMultiplyColorEnabled() || this.getDrawableMultiplyColorEnabled(e) ? this._userDrawableMultiplyColors[e].color : this._model.getDrawableMultiplyColor(e) : new n(1, 1, 1, 1);
    }
    setDrawableScreenColorByTextureColor(e, r) {
        this.isValidDrawableIndex(e, "setDrawableScreenColorByTextureColor") && this.setDrawableScreenColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setDrawableScreenColorByRGBA(e, r, t, s, i = 1) {
        this.isValidDrawableIndex(e, "setDrawableScreenColorByRGBA") && (this._userDrawableScreenColors[e].color.r = r, this._userDrawableScreenColors[e].color.g = t, this._userDrawableScreenColors[e].color.b = s, this._userDrawableScreenColors[e].color.a = i);
    }
    getDrawableScreenColor(e) {
        return this.isValidDrawableIndex(e, "getDrawableScreenColor") ? this.getScreenColorEnabled() || this.getDrawableScreenColorEnabled(e) ? this._userDrawableScreenColors[e].color : this._model.getDrawableScreenColor(e) : new n(0, 0, 0, 1);
    }
    setOffscreenMultiplyColorEnabled(e, r) {
        this.isValidOffscreenIndex(e, "setOffscreenMultiplyColorEnabled") && (this._userOffscreenMultiplyColors[e].isOverridden = r);
    }
    getOffscreenMultiplyColorEnabled(e) {
        return this.isValidOffscreenIndex(e, "getOffscreenMultiplyColorEnabled") ? this._userOffscreenMultiplyColors[e].isOverridden : !1;
    }
    setOffscreenScreenColorEnabled(e, r) {
        this.isValidOffscreenIndex(e, "setOffscreenScreenColorEnabled") && (this._userOffscreenScreenColors[e].isOverridden = r);
    }
    getOffscreenScreenColorEnabled(e) {
        return this.isValidOffscreenIndex(e, "getOffscreenScreenColorEnabled") ? this._userOffscreenScreenColors[e].isOverridden : !1;
    }
    setOffscreenMultiplyColorByTextureColor(e, r) {
        this.isValidOffscreenIndex(e, "setOffscreenMultiplyColorByTextureColor") && this.setOffscreenMultiplyColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setOffscreenMultiplyColorByRGBA(e, r, t, s, i = 1) {
        this.isValidOffscreenIndex(e, "setOffscreenMultiplyColorByRGBA") && (this._userOffscreenMultiplyColors[e].color.r = r, this._userOffscreenMultiplyColors[e].color.g = t, this._userOffscreenMultiplyColors[e].color.b = s, this._userOffscreenMultiplyColors[e].color.a = i);
    }
    getOffscreenMultiplyColor(e) {
        return this.isValidOffscreenIndex(e, "getOffscreenMultiplyColor") ? this.getMultiplyColorEnabled() || this.getOffscreenMultiplyColorEnabled(e) ? this._userOffscreenMultiplyColors[e].color : this._model.getOffscreenMultiplyColor(e) : new n(1, 1, 1, 1);
    }
    setOffscreenScreenColorByTextureColor(e, r) {
        this.isValidOffscreenIndex(e, "setOffscreenScreenColorByTextureColor") && this.setOffscreenScreenColorByRGBA(e, r.r, r.g, r.b, r.a);
    }
    setOffscreenScreenColorByRGBA(e, r, t, s, i = 1) {
        this.isValidOffscreenIndex(e, "setOffscreenScreenColorByRGBA") && (this._userOffscreenScreenColors[e].color.r = r, this._userOffscreenScreenColors[e].color.g = t, this._userOffscreenScreenColors[e].color.b = s, this._userOffscreenScreenColors[e].color.a = i);
    }
    getOffscreenScreenColor(e) {
        return this.isValidOffscreenIndex(e, "getOffscreenScreenColor") ? this.getScreenColorEnabled() || this.getOffscreenScreenColorEnabled(e) ? this._userOffscreenScreenColors[e].color : this._model.getOffscreenScreenColor(e) : new n(0, 0, 0, 1);
    }
    setPartColor(e, r, t, s, i, o, a, u) {
        if (o[e].color.r = r, o[e].color.g = t, o[e].color.b = s, o[e].color.a = i, o[e].isOverridden) {
            const d = this._model.getPartOffscreenIndices()[e];
            if (d == p) {
                const c = this._model.getPartsHierarchy();
                if (c && c[e])
                    for (let w = 0; w < c[e].objects.length; ++w) {
                        const O = c[e].objects[w];
                        if (O.objectType === C.A2DModelObjectType_Drawable) {
                            const b = O.objectIndex;
                            a[b].color.r = r, a[b].color.g = t, a[b].color.b = s, a[b].color.a = i;
                        }
                        else {
                            const b = O.objectIndex;
                            this.setPartColor(b, r, t, s, i, o, a, u);
                        }
                    }
            }
            else
                u[d].color.r = r, u[d].color.g = t, u[d].color.b = s, u[d].color.a = i;
        }
    }
    setPartColorEnabled(e, r, t, s, i) {
        t[e].isOverridden = r;
        const a = this._model.getPartOffscreenIndices()[e];
        if (a == p) {
            const u = this._model.getPartsHierarchy();
            if (u && u[e])
                for (let m = 0; m < u[e].objects.length; ++m) {
                    const d = u[e].objects[m];
                    if (d.objectType === C.A2DModelObjectType_Drawable) {
                        const c = d.objectIndex;
                        s[c].isOverridden = r, r && (s[c].color.r = t[e].color.r, s[c].color.g = t[e].color.g, s[c].color.b = t[e].color.b, s[c].color.a = t[e].color.a);
                    }
                    else {
                        const c = d.objectIndex;
                        r && (t[c].color.r = t[e].color.r, t[c].color.g = t[e].color.g, t[c].color.b = t[e].color.b, t[c].color.a = t[e].color.a), this.setPartColorEnabled(c, r, t, s, i);
                    }
                }
        }
        else
            i[a].isOverridden = r, r && (i[a].color.r = t[e].color.r, i[a].color.g = t[e].color.g, i[a].color.b = t[e].color.b, i[a].color.a = t[e].color.a);
    }
}
const D = -1, p = -1;
var h;
(function (l) {
    l[l.ColorBlend_None = -1] = "ColorBlend_None", l[l.ColorBlend_Normal = A2DCore.ColorBlendType_Normal] = "ColorBlend_Normal", l[l.ColorBlend_AddGlow = A2DCore.ColorBlendType_AddGlow] = "ColorBlend_AddGlow", l[l.ColorBlend_Add = A2DCore.ColorBlendType_Add] = "ColorBlend_Add", l[l.ColorBlend_Darken = A2DCore.ColorBlendType_Darken] = "ColorBlend_Darken", l[l.ColorBlend_Multiply = A2DCore.ColorBlendType_Multiply] = "ColorBlend_Multiply", l[l.ColorBlend_ColorBurn = A2DCore.ColorBlendType_ColorBurn] = "ColorBlend_ColorBurn", l[l.ColorBlend_LinearBurn = A2DCore.ColorBlendType_LinearBurn] = "ColorBlend_LinearBurn", l[l.ColorBlend_Lighten = A2DCore.ColorBlendType_Lighten] = "ColorBlend_Lighten", l[l.ColorBlend_Screen = A2DCore.ColorBlendType_Screen] = "ColorBlend_Screen", l[l.ColorBlend_ColorDodge = A2DCore.ColorBlendType_ColorDodge] = "ColorBlend_ColorDodge", l[l.ColorBlend_Overlay = A2DCore.ColorBlendType_Overlay] = "ColorBlend_Overlay", l[l.ColorBlend_SoftLight = A2DCore.ColorBlendType_SoftLight] = "ColorBlend_SoftLight", l[l.ColorBlend_HardLight = A2DCore.ColorBlendType_HardLight] = "ColorBlend_HardLight", l[l.ColorBlend_LinearLight = A2DCore.ColorBlendType_LinearLight] = "ColorBlend_LinearLight", l[l.ColorBlend_Hue = A2DCore.ColorBlendType_Hue] = "ColorBlend_Hue", l[l.ColorBlend_Color = A2DCore.ColorBlendType_Color] = "ColorBlend_Color", l[l.ColorBlend_AddCompatible = A2DCore.ColorBlendType_AddCompatible] = "ColorBlend_AddCompatible", l[l.ColorBlend_MultiplyCompatible = A2DCore.ColorBlendType_MultiplyCompatible] = "ColorBlend_MultiplyCompatible";
})(h || (h = {}));
var g;
(function (l) {
    l[l.AlphaBlend_None = -1] = "AlphaBlend_None", l[l.AlphaBlend_Over = 0] = "AlphaBlend_Over", l[l.AlphaBlend_Atop = 1] = "AlphaBlend_Atop", l[l.AlphaBlend_Out = 2] = "AlphaBlend_Out", l[l.AlphaBlend_ConjointOver = 3] = "AlphaBlend_ConjointOver", l[l.AlphaBlend_DisjointOver = 4] = "AlphaBlend_DisjointOver";
})(g || (g = {}));
var C;
(function (l) {
    l[l.A2DModelObjectType_Drawable = 0] = "A2DModelObjectType_Drawable", l[l.A2DModelObjectType_Parts = 1] = "A2DModelObjectType_Parts";
})(C || (C = {}));
class E {
    constructor(e = !1, r = !1) {
        this.isOverridden = e, this.isParameterRepeated = r;
    }
}
class I {
    constructor(e = !1, r = !1) {
        this.isOverridden = e, this.isCulling = r;
    }
    get isOverwritten() {
        return this.isOverridden;
    }
}
class B {
    constructor(e = !1, r = !1) {
        this.isOverridden = e, this.isCulling = r;
    }
}
class F {
    constructor(e = new Array(), r = new Array()) {
        this.drawableIndices = e, this.offscreenIndices = r;
    }
}
class S {
    constructor(e, r) {
        this.objectIndex = e, this.objectType = r;
    }
}
class R {
    constructor(e = new Array(), r = new F()) {
        this.objects = e, this.childDrawObjects = r;
    }
    getChildObjectCount() {
        return this.objects.length;
    }
}
class j {
    update() {
        this._model.update(), this._model.drawables.resetDynamicFlags();
    }
    getPixelsPerUnit() {
        return this._model == null ? 0 : this._model.canvasinfo.PixelsPerUnit;
    }
    getCanvasWidth() {
        return this._model == null ? 0 : this._model.canvasinfo.CanvasWidth / this._model.canvasinfo.PixelsPerUnit;
    }
    getCanvasHeight() {
        return this._model == null ? 0 : this._model.canvasinfo.CanvasHeight / this._model.canvasinfo.PixelsPerUnit;
    }
    saveParameters() {
        const e = this._model.parameters.count, r = this._savedParameters.length;
        for (let t = 0; t < e; ++t)
            t < r ? this._savedParameters[t] = this._parameterValues[t] : this._savedParameters.push(this._parameterValues[t]);
    }
    getOverrideMultiplyAndScreenColor() {
        return this._overrideMultiplyAndScreenColor;
    }
    getOverrideFlagForModelParameterRepeat() {
        return this._isOverriddenParameterRepeat;
    }
    setOverrideFlagForModelParameterRepeat(e) {
        this._isOverriddenParameterRepeat = e;
    }
    getOverrideFlagForParameterRepeat(e) {
        return this._userParameterRepeatDataList[e].isOverridden;
    }
    setOverrideFlagForParameterRepeat(e, r) {
        this._userParameterRepeatDataList[e].isOverridden = r;
    }
    getRepeatFlagForParameterRepeat(e) {
        return this._userParameterRepeatDataList[e].isParameterRepeated;
    }
    setRepeatFlagForParameterRepeat(e, r) {
        this._userParameterRepeatDataList[e].isParameterRepeated = r;
    }
    getDrawableCulling(e) {
        if (this.getOverrideFlagForModelCullings() || this.getOverrideFlagForDrawableCullings(e))
            return this._userDrawableCullings[e].isCulling;
        const r = this._model.drawables.constantFlags;
        return !A2DCore.Utils.hasIsDoubleSidedBit(r[e]);
    }
    setDrawableCulling(e, r) {
        this._userDrawableCullings[e].isCulling = r;
    }
    getOffscreenCulling(e) {
        if (this.getOverrideFlagForModelCullings() || this.getOverrideFlagForOffscreenCullings(e))
            return this._userOffscreenCullings[e].isCulling;
        const r = this._model.offscreens.constantFlags;
        return !A2DCore.Utils.hasIsDoubleSidedBit(r[e]);
    }
    setOffscreenCulling(e, r) {
        this._userOffscreenCullings[e].isCulling = r;
    }
    getOverrideFlagForModelCullings() {
        return this._isOverriddenCullings;
    }
    setOverrideFlagForModelCullings(e) {
        this._isOverriddenCullings = e;
    }
    getOverrideFlagForDrawableCullings(e) {
        return this._userDrawableCullings[e].isOverridden;
    }
    getOverrideFlagForOffscreenCullings(e) {
        return this._userOffscreenCullings[e].isOverridden;
    }
    setOverrideFlagForDrawableCullings(e, r) {
        this._userDrawableCullings[e].isOverridden = r;
    }
    getModelOapcity() {
        return this._modelOpacity;
    }
    setModelOapcity(e) {
        this._modelOpacity = e;
    }
    getModel() {
        return this._model;
    }
    getPartIndex(e) {
        let r;
        const t = this._model.parts.count;
        for (r = 0; r < t; ++r)
            if (e == this._partIds[r])
                return r;
        return this._notExistPartId.has(e) ? this._notExistPartId.get(e) : (r = t + this._notExistPartId.size, this._notExistPartId.set(e, r), this._notExistPartOpacities.set(r, null), r);
    }
    getPartId(e) {
        const r = this._model.parts.ids[e];
        return y.getIdManager().getId(r);
    }
    getPartCount() {
        return this._model.parts.count;
    }
    getPartOffscreenIndices() {
        return this._model.parts.offscreenIndices;
    }
    getPartParentPartIndices() {
        return this._model.parts.parentIndices;
    }
    setPartOpacityByIndex(e, r) {
        if (this._notExistPartOpacities.has(e)) {
            this._notExistPartOpacities.set(e, r);
            return;
        }
        _(0 <= e && e < this.getPartCount()), this._partOpacities[e] = r;
    }
    setPartOpacityById(e, r) {
        const t = this.getPartIndex(e);
        t < 0 || this.setPartOpacityByIndex(t, r);
    }
    getPartOpacityByIndex(e) {
        return this._notExistPartOpacities.has(e) ? this._notExistPartOpacities.get(e) : (_(0 <= e && e < this.getPartCount()), this._partOpacities[e]);
    }
    getPartOpacityById(e) {
        const r = this.getPartIndex(e);
        return r < 0 ? 0 : this.getPartOpacityByIndex(r);
    }
    getParameterIndex(e) {
        let r;
        const t = this._model.parameters.count;
        for (r = 0; r < t; ++r)
            if (e == this._parameterIds[r])
                return r;
        return this._notExistParameterId.has(e) ? this._notExistParameterId.get(e) : (r = this._model.parameters.count + this._notExistParameterId.size, this._notExistParameterId.set(e, r), this._notExistParameterValues.set(r, null), r);
    }
    getParameterCount() {
        return this._model.parameters.count;
    }
    getParameterType(e) {
        return this._model.parameters.types[e];
    }
    getParameterMaximumValue(e) {
        return this._model.parameters.maximumValues[e];
    }
    getParameterMinimumValue(e) {
        return this._model.parameters.minimumValues[e];
    }
    getParameterDefaultValue(e) {
        return this._model.parameters.defaultValues[e];
    }
    getParameterId(e) {
        return y.getIdManager().getId(this._model.parameters.ids[e]);
    }
    getParameterValueByIndex(e) {
        return this._notExistParameterValues.has(e) ? this._notExistParameterValues.get(e) : (_(0 <= e && e < this.getParameterCount()), this._parameterValues[e]);
    }
    getParameterValueById(e) {
        const r = this.getParameterIndex(e);
        return this.getParameterValueByIndex(r);
    }
    setParameterValueByIndex(e, r, t = 1) {
        if (this._notExistParameterValues.has(e)) {
            this._notExistParameterValues.set(e, t == 1 ? r : this._notExistParameterValues.get(e) * (1 - t) + r * t);
            return;
        }
        _(0 <= e && e < this.getParameterCount()), this.isRepeat(e) ? r = this.getParameterRepeatValue(e, r) : r = this.getParameterClampValue(e, r), this._parameterValues[e] = t == 1 ? r : this._parameterValues[e] = this._parameterValues[e] * (1 - t) + r * t;
    }
    setParameterValueById(e, r, t = 1) {
        const s = this.getParameterIndex(e);
        this.setParameterValueByIndex(s, r, t);
    }
    addParameterValueByIndex(e, r, t = 1) {
        this.setParameterValueByIndex(e, this.getParameterValueByIndex(e) + r * t);
    }
    addParameterValueById(e, r, t = 1) {
        const s = this.getParameterIndex(e);
        this.addParameterValueByIndex(s, r, t);
    }
    isRepeat(e) {
        if (this._notExistParameterValues.has(e))
            return !1;
        _(0 <= e && e < this.getParameterCount());
        let r;
        return this._isOverriddenParameterRepeat || this._userParameterRepeatDataList[e].isOverridden ? r = this._userParameterRepeatDataList[e].isParameterRepeated : r = this._model.parameters.repeats[e] != 0, r;
    }
    getParameterRepeatValue(e, r) {
        if (this._notExistParameterValues.has(e))
            return r;
        _(0 <= e && e < this.getParameterCount());
        const t = this._model.parameters.maximumValues[e], s = this._model.parameters.minimumValues[e], i = t - s;
        if (t < r) {
            const o = M.mod(r - t, i);
            Number.isNaN(o) ? r = t : r = s + o;
        }
        if (r < s) {
            const o = M.mod(s - r, i);
            Number.isNaN(o) ? r = s : r = t - o;
        }
        return r;
    }
    getParameterClampValue(e, r) {
        if (this._notExistParameterValues.has(e))
            return r;
        _(0 <= e && e < this.getParameterCount());
        const t = this._model.parameters.maximumValues[e], s = this._model.parameters.minimumValues[e];
        return M.clamp(r, s, t);
    }
    getParameterRepeats(e) {
        return this._model.parameters.repeats[e] != 0;
    }
    multiplyParameterValueById(e, r, t = 1) {
        const s = this.getParameterIndex(e);
        this.multiplyParameterValueByIndex(s, r, t);
    }
    multiplyParameterValueByIndex(e, r, t = 1) {
        this.setParameterValueByIndex(e, this.getParameterValueByIndex(e) * (1 + (r - 1) * t));
    }
    getDrawableIndex(e) {
        const r = this._model.drawables.count;
        for (let t = 0; t < r; ++t)
            if (this._drawableIds[t] == e)
                return t;
        return -1;
    }
    getDrawableCount() {
        return this._model.drawables.count;
    }
    getDrawableId(e) {
        const r = this._model.drawables.ids;
        return y.getIdManager().getId(r[e]);
    }
    getRenderOrders() {
        return this._model.getRenderOrders();
    }
    getDrawableTextureIndex(e) {
        return this._model.drawables.textureIndices[e];
    }
    getDrawableDynamicFlagVertexPositionsDidChange(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasVertexPositionsDidChangeBit(r[e]);
    }
    getDrawableVertexIndexCount(e) {
        return this._model.drawables.indexCounts[e];
    }
    getDrawableVertexCount(e) {
        return this._model.drawables.vertexCounts[e];
    }
    getDrawableVertices(e) {
        return this.getDrawableVertexPositions(e);
    }
    getDrawableVertexIndices(e) {
        return this._model.drawables.indices[e];
    }
    getDrawableVertexPositions(e) {
        return this._model.drawables.vertexPositions[e];
    }
    getDrawableVertexUvs(e) {
        return this._model.drawables.vertexUvs[e];
    }
    getDrawableOpacity(e) {
        return this._model.drawables.opacities[e];
    }
    getDrawableMultiplyColor(e) {
        this._drawableMultiplyColors == null && (this._drawableMultiplyColors = new Array(this._model.drawables.count), this._drawableMultiplyColors.fill(new n()));
        const r = this._model.drawables.multiplyColors, t = e * 4;
        return this._drawableMultiplyColors[e].r = r[t], this._drawableMultiplyColors[e].g = r[t + 1], this._drawableMultiplyColors[e].b = r[t + 2], this._drawableMultiplyColors[e].a = r[t + 3], this._drawableMultiplyColors[e];
    }
    getDrawableScreenColor(e) {
        this._drawableScreenColors == null && (this._drawableScreenColors = new Array(this._model.drawables.count), this._drawableScreenColors.fill(new n()));
        const r = this._model.drawables.screenColors, t = e * 4;
        return this._drawableScreenColors[e].r = r[t], this._drawableScreenColors[e].g = r[t + 1], this._drawableScreenColors[e].b = r[t + 2], this._drawableScreenColors[e].a = r[t + 3], this._drawableScreenColors[e];
    }
    getOffscreenMultiplyColor(e) {
        this._offscreenMultiplyColors == null && (this._offscreenMultiplyColors = new Array(this._model.offscreens.count), this._offscreenMultiplyColors.fill(new n()));
        const r = this._model.offscreens.multiplyColors, t = e * 4;
        return this._offscreenMultiplyColors[e].r = r[t], this._offscreenMultiplyColors[e].g = r[t + 1], this._offscreenMultiplyColors[e].b = r[t + 2], this._offscreenMultiplyColors[e].a = r[t + 3], this._offscreenMultiplyColors[e];
    }
    getOffscreenScreenColor(e) {
        this._offscreenScreenColors == null && (this._offscreenScreenColors = new Array(this._model.offscreens.count), this._offscreenScreenColors.fill(new n()));
        const r = this._model.offscreens.screenColors, t = e * 4;
        return this._offscreenScreenColors[e].r = r[t], this._offscreenScreenColors[e].g = r[t + 1], this._offscreenScreenColors[e].b = r[t + 2], this._offscreenScreenColors[e].a = r[t + 3], this._offscreenScreenColors[e];
    }
    getDrawableParentPartIndex(e) {
        return this._model.drawables.parentPartIndices[e];
    }
    getDrawableBlendMode(e) {
        const r = this._model.drawables.constantFlags;
        return A2DCore.Utils.hasBlendAdditiveBit(r[e]) ? P.A2DBlendMode_Additive : A2DCore.Utils.hasBlendMultiplicativeBit(r[e]) ? P.A2DBlendMode_Multiplicative : P.A2DBlendMode_Normal;
    }
    getDrawableColorBlend(e) {
        return this._drawableColorBlends[e] == h.ColorBlend_None && (this._drawableColorBlends[e] = this._model.drawables.blendModes[e] & 255), this._drawableColorBlends[e];
    }
    getDrawableAlphaBlend(e) {
        return this._drawableAlphaBlends[e] == g.AlphaBlend_None && (this._drawableAlphaBlends[e] = this._model.drawables.blendModes[e] >> 8 & 255), this._drawableAlphaBlends[e];
    }
    getDrawableInvertedMaskBit(e) {
        const r = this._model.drawables.constantFlags;
        return A2DCore.Utils.hasIsInvertedMaskBit(r[e]);
    }
    getDrawableMasks() {
        return this._model.drawables.masks;
    }
    getDrawableMaskCounts() {
        return this._model.drawables.maskCounts;
    }
    isUsingMasking() {
        for (let e = 0; e < this._model.drawables.count; ++e)
            if (!(this._model.drawables.maskCounts[e] <= 0))
                return !0;
        return !1;
    }
    isUsingMaskingForOffscreen() {
        for (let e = 0; e < this.getOffscreenCount(); ++e)
            if (!(this._model.offscreens.maskCounts[e] <= 0))
                return !0;
        return !1;
    }
    getDrawableDynamicFlagIsVisible(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasIsVisibleBit(r[e]);
    }
    getDrawableDynamicFlagVisibilityDidChange(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasVisibilityDidChangeBit(r[e]);
    }
    getDrawableDynamicFlagOpacityDidChange(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasOpacityDidChangeBit(r[e]);
    }
    getDrawableDynamicFlagRenderOrderDidChange(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasRenderOrderDidChangeBit(r[e]);
    }
    getDrawableDynamicFlagBlendColorDidChange(e) {
        const r = this._model.drawables.dynamicFlags;
        return A2DCore.Utils.hasBlendColorDidChangeBit(r[e]);
    }
    getOffscreenCount() {
        return this._model.offscreens.count;
    }
    getOffscreenColorBlend(e) {
        return this._offscreenColorBlends[e] == h.ColorBlend_None && (this._offscreenColorBlends[e] = this._model.offscreens.blendModes[e] & 255), this._offscreenColorBlends[e];
    }
    getOffscreenAlphaBlend(e) {
        return this._offscreenAlphaBlends[e] == g.AlphaBlend_None && (this._offscreenAlphaBlends[e] = this._model.offscreens.blendModes[e] >> 8 & 255), this._offscreenAlphaBlends[e];
    }
    getOffscreenOwnerIndices() {
        return this._model.offscreens.ownerIndices;
    }
    getOffscreenOpacity(e) {
        return e < 0 || e >= this._model.offscreens.count ? 1 : this._model.offscreens.opacities[e];
    }
    getOffscreenMasks() {
        return this._model.offscreens.masks;
    }
    getOffscreenMaskCounts() {
        return this._model.offscreens.maskCounts;
    }
    getOffscreenInvertedMask(e) {
        const r = this._model.offscreens.constantFlags;
        return A2DCore.Utils.hasIsInvertedMaskBit(r[e]);
    }
    isBlendModeEnabled() {
        return this._isBlendModeEnabled;
    }
    loadParameters() {
        let e = this._model.parameters.count;
        const r = this._savedParameters.length;
        e > r && (e = r);
        for (let t = 0; t < e; ++t)
            this._parameterValues[t] = this._savedParameters[t];
    }
    initialize() {
        _(this._model);
        {
            const r = this._model.parameters.ids, t = this._model.parameters.count;
            this._parameterIds.length = t, this._userParameterRepeatDataList.length = t;
            for (let s = 0; s < t; ++s)
                this._parameterIds[s] = y.getIdManager().getId(r[s]), this._userParameterRepeatDataList[s] = new E(!1, !1);
        }
        const e = this._model.parts.count;
        {
            const r = this._model.parts.ids;
            this._partIds.length = e;
            for (let t = 0; t < e; ++t)
                this._partIds[t] = y.getIdManager().getId(r[t]);
        }
        {
            const r = this._model.drawables.ids, t = this._model.drawables.count;
            this._userDrawableCullings.length = t;
            const s = new B(!1, !1);
            this._userOffscreenCullings.length = this._model.offscreens.count;
            const i = new B(!1, !1);
            for (let a = 0; a < t; ++a)
                this._drawableIds.push(y.getIdManager().getId(r[a])), this._userDrawableCullings[a] = s;
            for (let a = 0; a < this._model.offscreens.count; ++a)
                this._userOffscreenCullings[a] = i;
            if (this.getOffscreenCount() > 0)
                this._isBlendModeEnabled = !0;
            else {
                this._model.drawables.blendModes;
                for (let a = 0; a < t; ++a) {
                    const u = this.getDrawableColorBlend(a), m = this.getDrawableAlphaBlend(a);
                    if (!(u == h.ColorBlend_Normal && m == g.AlphaBlend_Over) && u != h.ColorBlend_AddCompatible && u != h.ColorBlend_MultiplyCompatible) {
                        this._isBlendModeEnabled = !0;
                        break;
                    }
                }
            }
            this.setupPartsHierarchy();
            const o = this.getOffscreenCount();
            this._overrideMultiplyAndScreenColor.initialize(e, t, o);
        }
    }
    getPartsHierarchy() {
        return this._partsHierarchy;
    }
    setupPartsHierarchy() {
        this._partsHierarchy.length = 0;
        const e = this.getPartCount();
        this._partsHierarchy.length = e;
        for (let t = 0; t < e; ++t) {
            const s = new R();
            this._partsHierarchy[t] = s;
        }
        for (let t = 0; t < e; ++t) {
            const s = this.getPartParentPartIndices()[t];
            if (s !== D) {
                for (let i = 0; i < this._partsHierarchy.length; ++i)
                    if (i === s) {
                        const o = new S(t, C.A2DModelObjectType_Parts);
                        this._partsHierarchy[i].objects.push(o);
                        break;
                    }
            }
        }
        const r = this.getDrawableCount();
        for (let t = 0; t < r; ++t) {
            const s = this.getDrawableParentPartIndex(t);
            if (s !== D) {
                for (let i = 0; i < this._partsHierarchy.length; ++i)
                    if (i === s) {
                        const o = new S(t, C.A2DModelObjectType_Drawable);
                        this._partsHierarchy[i].objects.push(o);
                        break;
                    }
            }
        }
        for (let t = 0; t < this._partsHierarchy.length; ++t)
            this.getPartChildDrawObjects(t);
    }
    getPartChildDrawObjects(e) {
        if (this._partsHierarchy[e].getChildObjectCount() < 1)
            return this._partsHierarchy[e].childDrawObjects;
        const r = this._partsHierarchy[e].childDrawObjects;
        if (r.drawableIndices.length !== 0 || r.offscreenIndices.length !== 0)
            return r;
        const t = this._partsHierarchy[e].objects;
        for (let s = 0; s < t.length; ++s) {
            const i = t[s];
            if (i.objectType === C.A2DModelObjectType_Parts) {
                this.getPartChildDrawObjects(i.objectIndex);
                const o = this._partsHierarchy[i.objectIndex].childDrawObjects;
                r.drawableIndices.push(...o.drawableIndices), r.offscreenIndices.push(...o.offscreenIndices);
                const a = this.getOffscreenIndices(), u = a ? a[i.objectIndex] : p;
                u !== p && r.offscreenIndices.push(u);
            }
            else
                i.objectType === C.A2DModelObjectType_Drawable && r.drawableIndices.push(i.objectIndex);
        }
        return r;
    }
    getOffscreenIndices() {
        return this._model.parts.offscreenIndices;
    }
    constructor(e) {
        this._model = e, this._savedParameters = new Array(), this._parameterIds = new Array(), this._drawableIds = new Array(), this._partIds = new Array(), this._isOverriddenParameterRepeat = !0, this._isOverriddenCullings = !1, this._modelOpacity = 1, this._overrideMultiplyAndScreenColor = new v(this), this._isBlendModeEnabled = !1, this._drawableColorBlends = null, this._drawableAlphaBlends = null, this._offscreenColorBlends = null, this._offscreenAlphaBlends = null, this._drawableMultiplyColors = null, this._drawableScreenColors = null, this._offscreenMultiplyColors = null, this._offscreenScreenColors = null, this._userParameterRepeatDataList = new Array(), this._userDrawableCullings = new Array(), this._userOffscreenCullings = new Array(), this._partsHierarchy = new Array(), this._notExistPartId = new Map(), this._notExistParameterId = new Map(), this._notExistParameterValues = new Map(), this._notExistPartOpacities = new Map(), this._drawableColorBlends = new Array(e.drawables.count).fill(h.ColorBlend_None), this._drawableAlphaBlends = new Array(e.drawables.count).fill(g.AlphaBlend_None), this._offscreenColorBlends = new Array(e.offscreens.count).fill(h.ColorBlend_None), this._offscreenAlphaBlends = new Array(e.offscreens.count).fill(g.AlphaBlend_None);
    }
    release() {
        this._model.release(), this._model = null, this._drawableColorBlends = null, this._drawableAlphaBlends = null, this._offscreenColorBlends = null, this._offscreenAlphaBlends = null, this._drawableMultiplyColors = null, this._drawableScreenColors = null, this._offscreenMultiplyColors = null, this._offscreenScreenColors = null;
    }
    get _parameterValues() {
        return this._model.parameters.values;
    }
    get _parameterMaximumValues() {
        return this._model.parameters.maximumValues;
    }
    get _parameterMinimumValues() {
        return this._model.parameters.minimumValues;
    }
    get _partOpacities() {
        return this._model.parts.opacities;
    }
    get _offscreenOpacities() {
        return this._model.offscreens.opacities;
    }
}
var V;
(function (l) {
    l.A2DModel = j;
})(V || (V = {}));
export { g as A2DAlphaBlend, h as A2DColorBlend, j as A2DModel, S as A2DModelObjectInfo, C as A2DModelObjectType, R as A2DModelPartInfo, V as A2DWebFramework, B as CullingData, I as DrawableCullingData, p as NoOffscreenIndex, D as NoParentIndex, E as ParameterRepeatData, F as PartChildDrawObjects };
