import { A as V, b as L } from "./a2dmatrix44-81yCKhwz.js";
class w {
    static createIdInternal(e) {
        return new w(e);
    }
    getString() {
        return this._id;
    }
    isEqual(e) {
        return typeof e == "string" ? this._id == e : e instanceof w ? this._id == e._id : !1;
    }
    isNotEqual(e) {
        return typeof e == "string" ? this._id != e : e instanceof w ? this._id != e._id : !1;
    }
    constructor(e) {
        this._id = e;
    }
}
var J;
(function (r) {
    r.A2DId = w;
})(J || (J = {}));
class K {
    constructor() {
        this._ids = new Array();
    }
    release() {
        for (let e = 0; e < this._ids.length; ++e)
            this._ids[e] = void 0;
        this._ids = null;
    }
    registerIds(e) {
        for (let t = 0; t < e.length; t++)
            this.registerId(e[t]);
    }
    registerId(e) {
        let t = null;
        if (typeof e == "string") {
            if ((t = this.findId(e)) != null)
                return t;
            t = w.createIdInternal(e), this._ids.push(t);
        }
        else
            return this.registerId(e);
        return t;
    }
    getId(e) {
        return this.registerId(e);
    }
    isExist(e) {
        return typeof e == "string" ? this.findId(e) != null : this.isExist(e);
    }
    findId(e) {
        for (let t = 0; t < this._ids.length; ++t)
            if (this._ids[t].getString() == e)
                return this._ids[t];
        return null;
    }
}
var z;
(function (r) {
    r.A2DIdManager = K;
})(z || (z = {}));
class N {
    constructor(e, t, s, i) {
        this.x = e, this.y = t, this.width = s, this.height = i;
    }
    getCenterX() {
        return this.x + 0.5 * this.width;
    }
    getCenterY() {
        return this.y + 0.5 * this.height;
    }
    getRight() {
        return this.x + this.width;
    }
    getBottom() {
        return this.y + this.height;
    }
    setRect(e) {
        this.x = e.x, this.y = e.y, this.width = e.width, this.height = e.height;
    }
    expand(e, t) {
        this.x -= e, this.y -= t, this.width += e * 2, this.height += t * 2;
    }
}
var T;
(function (r) {
    r.A2DRect = N;
})(T || (T = {}));
const j = (r, e, t) => {
    $.print(r, "[A2D]" + e, t);
}, B = (r, e, t) => {
    j(r, e + `
`, t);
}, k = (r) => {
    console.assert(r);
};
let ee, d, v, te;
ee = (r, ...e) => {
    B(g.LogLevel_Debug, "[D]" + r, e);
}, d = (r, ...e) => {
    B(g.LogLevel_Info, "[I]" + r, e);
}, v = (r, ...e) => {
    B(g.LogLevel_Warning, "[W]" + r, e);
}, te = (r, ...e) => {
    B(g.LogLevel_Error, "[E]" + r, e);
};
class $ {
    static print(e, t, s) {
        if (e < O.getLoggingLevel())
            return;
        const i = O.coreLogFunction;
        if (!i)
            return;
        const n = t.replace(/\{(\d+)\}/g, (l, a) => s[a]);
        i(n);
    }
    static dumpBytes(e, t, s) {
        for (let i = 0; i < s; i++)
            i % 16 == 0 && i > 0 ? this.print(e, `
`) : i % 8 == 0 && i > 0 && this.print(e, "  "), this.print(e, "{0} ", [t[i] & 255]);
        this.print(e, `
`);
    }
    constructor() {
    }
}
var P;
(function (r) {
    r.A2DDebug = $;
})(P || (P = {}));
class G {
    static create() {
        return null;
    }
    static delete(e) {
    }
    initialize(e) {
        this._model = e, e.isBlendModeEnabled() && (this.useHighPrecisionMask(!0), d("This model uses a high-resolution mask because it operates in blend mode."));
    }
    drawModel(e = null) {
        this.getModel() != null && this.doDrawModel(e);
    }
    setMvpMatrix(e) {
        this._mvpMatrix4x4.setMatrix(e.getArray());
    }
    getMvpMatrix() {
        return this._mvpMatrix4x4;
    }
    setModelColor(e, t, s, i) {
        this._modelColor.r = V.clamp(e, 0, 1), this._modelColor.g = V.clamp(t, 0, 1), this._modelColor.b = V.clamp(s, 0, 1), this._modelColor.a = V.clamp(i, 0, 1);
    }
    getModelColor() {
        return JSON.parse(JSON.stringify(this._modelColor));
    }
    getModelColorWithOpacity(e) {
        const t = this.getModelColor();
        return t.a *= e, this.isPremultipliedAlpha() && (t.r *= t.a, t.g *= t.a, t.b *= t.a), t;
    }
    setIsPremultipliedAlpha(e) {
        this._isPremultipliedAlpha = e;
    }
    isPremultipliedAlpha() {
        return this._isPremultipliedAlpha;
    }
    setIsCulling(e) {
        this._isCulling = e;
    }
    isCulling() {
        return this._isCulling;
    }
    setAnisotropy(e) {
        this._anisotropy = e;
    }
    getAnisotropy() {
        return this._anisotropy;
    }
    getModel() {
        return this._model;
    }
    useHighPrecisionMask(e) {
        this._useHighPrecisionMask = e;
    }
    isUsingHighPrecisionMask() {
        return this._useHighPrecisionMask;
    }
    setRenderTargetSize(e, t) {
        this._modelRenderTargetWidth = e, this._modelRenderTargetHeight = t;
    }
    constructor(e, t) {
        this._modelRenderTargetWidth = e, this._modelRenderTargetHeight = t, this._isCulling = !1, this._isPremultipliedAlpha = !1, this._anisotropy = 0, this._model = null, this._modelColor = new W(), this._useHighPrecisionMask = !1, this._mvpMatrix4x4 = new L(), this._mvpMatrix4x4.loadIdentity();
    }
}
var F;
(function (r) {
    r[r.A2DBlendMode_Normal = 0] = "A2DBlendMode_Normal", r[r.A2DBlendMode_Additive = 1] = "A2DBlendMode_Additive", r[r.A2DBlendMode_Multiplicative = 2] = "A2DBlendMode_Multiplicative";
})(F || (F = {}));
var H;
(function (r) {
    r[r.DrawableObjectType_Drawable = 0] = "DrawableObjectType_Drawable", r[r.DrawableObjectType_Offscreen = 1] = "DrawableObjectType_Offscreen";
})(H || (H = {}));
class W {
    constructor(e = 1, t = 1, s = 1, i = 1) {
        this.r = e, this.g = t, this.b = s, this.a = i;
    }
}
class ne {
    constructor(e, t) {
        this._clippingIdList = e, this._clippingIdCount = t, this._allClippedDrawRect = new N(), this._layoutBounds = new N(), this._clippedDrawableIndexList = [], this._clippedOffscreenIndexList = [], this._matrixForMask = new L(), this._matrixForDraw = new L(), this._bufferIndex = 0, this._layoutChannelIndex = 0;
    }
    release() {
        this._layoutBounds != null && (this._layoutBounds = null), this._allClippedDrawRect != null && (this._allClippedDrawRect = null), this._clippedDrawableIndexList != null && (this._clippedDrawableIndexList = null), this._clippedOffscreenIndexList != null && (this._clippedOffscreenIndexList = null);
    }
    addClippedDrawable(e) {
        this._clippedDrawableIndexList.push(e);
    }
    addClippedOffscreen(e) {
        this._clippedOffscreenIndexList.push(e);
    }
}
var U;
(function (r) {
    r.A2DBlendMode = F, r.A2DRenderer = G, r.A2DTextureColor = W;
})(U || (U = {}));
class I {
    static parseJsonObject(e, t) {
        return Object.keys(e).forEach((s) => {
            if (typeof e[s] == "boolean") {
                const i = !!e[s];
                t.put(s, new h(i));
            }
            else if (typeof e[s] == "string") {
                const i = String(e[s]);
                t.put(s, new y(i));
            }
            else if (typeof e[s] == "number") {
                const i = Number(e[s]);
                t.put(s, new b(i));
            }
            else
                e[s] instanceof Array ? t.put(s, I.parseJsonArray(e[s])) : e[s] instanceof Object ? t.put(s, I.parseJsonObject(e[s], new m())) : e[s] == null ? t.put(s, new A()) : t.put(s, e[s]);
        }), t;
    }
    static parseJsonArray(e) {
        const t = new E();
        return Object.keys(e).forEach((s) => {
            if (typeof Number(s) == "number")
                if (typeof e[s] == "boolean") {
                    const n = !!e[s];
                    t.add(new h(n));
                }
                else if (typeof e[s] == "string") {
                    const n = String(e[s]);
                    t.add(new y(n));
                }
                else if (typeof e[s] == "number") {
                    const n = Number(e[s]);
                    t.add(new b(n));
                }
                else
                    e[s] instanceof Array ? t.add(this.parseJsonArray(e[s])) : e[s] instanceof Object ? t.add(this.parseJsonObject(e[s], new m())) : e[s] == null ? t.add(new A()) : t.add(e[s]);
            else if (e[s] instanceof Array)
                t.add(this.parseJsonArray(e[s]));
            else if (e[s] instanceof Object)
                t.add(this.parseJsonObject(e[s], new m()));
            else if (e[s] == null)
                t.add(new A());
            else {
                const n = Array(e[s]);
                for (let l = 0; l < n.length; l++)
                    t.add(n[l]);
            }
        }), t;
    }
}
const M = "Error: type mismatch", re = "Error: index out of bounds";
class o {
    constructor() {
    }
    getRawString(e, t) {
        return this.getString(e, t);
    }
    toInt(e = 0) {
        return e;
    }
    toFloat(e = 0) {
        return e;
    }
    toBoolean(e = !1) {
        return e;
    }
    getSize() {
        return 0;
    }
    getArray(e = null) {
        return e;
    }
    getVector(e = new Array()) {
        return e;
    }
    getMap(e) {
        return e;
    }
    getValueByIndex(e) {
        return o.errorValue.setErrorNotForClientCall(M);
    }
    getValueByString(e) {
        return o.nullValue.setErrorNotForClientCall(M);
    }
    getKeys() {
        return o.dummyKeys;
    }
    isError() {
        return !1;
    }
    isNull() {
        return !1;
    }
    isBool() {
        return !1;
    }
    isFloat() {
        return !1;
    }
    isString() {
        return !1;
    }
    isArray() {
        return !1;
    }
    isMap() {
        return !1;
    }
    equals(e) {
        return !1;
    }
    isStatic() {
        return !1;
    }
    setErrorNotForClientCall(e) {
        return x.errorValue;
    }
    static staticInitializeNotForClientCall() {
        h.trueValue = new h(!0), h.falseValue = new h(!1), o.errorValue = new x("ERROR", !0), o.nullValue = new A(), o.dummyKeys = new Array();
    }
    static staticReleaseNotForClientCall() {
        h.trueValue = null, h.falseValue = null, o.errorValue = null, o.nullValue = null, o.dummyKeys = null;
    }
}
class S {
    constructor(e, t) {
        this._parseCallback = I.parseJsonObject, this._error = null, this._lineCount = 0, this._root = null, e != null && this.parseBytes(e, t, this._parseCallback);
    }
    static create(e, t) {
        const s = new S();
        return s.parseBytes(e, t, s._parseCallback) ? s : (S.delete(s), null);
    }
    static delete(e) {
    }
    getRoot() {
        return this._root;
    }
    static arrayBufferToString(e) {
        const t = new Uint8Array(e);
        let s = "";
        for (let i = 0, n = t.length; i < n; ++i)
            s += "%" + this.pad(t[i].toString(16));
        return s = decodeURIComponent(s), s;
    }
    static pad(e) {
        return e.length < 2 ? "0" + e : e;
    }
    parseBytes(e, t, s) {
        const i = new Array(1), n = S.arrayBufferToString(e);
        if (s == null ? this._root = this.parseValue(n, t, 0, i) : this._root = s(JSON.parse(n), new m()), this._error) {
            let l = "\0";
            return l = "Json parse error : @line " + (this._lineCount + 1) + `
`, this._root = new y(l), d("{0}", this._root.getRawString()), !1;
        }
        else if (this._root == null)
            return this._root = new x(this._error, !1), !1;
        return !0;
    }
    getParseError() {
        return this._error;
    }
    checkEndOfFile() {
        return this._root.getArray()[1].equals("EOF");
    }
    parseValue(e, t, s, i) {
        if (this._error)
            return null;
        let n = null, l = s, a;
        for (; l < t; l++)
            switch (e[l]) {
                case "-":
                case ".":
                case "0":
                case "1":
                case "2":
                case "3":
                case "4":
                case "5":
                case "6":
                case "7":
                case "8":
                case "9": {
                    const c = new Array(1);
                    return a = X(e.slice(l), c), i[0] = e.indexOf(c[0]), new b(a);
                }
                case '"':
                    return new y(this.parseString(e, t, l + 1, i));
                case "[":
                    return n = this.parseArray(e, t, l + 1, i), n;
                case "{":
                    return n = this.parseObject(e, t, l + 1, i), n;
                case "n":
                    return l + 3 < t ? (n = new A(), i[0] = l + 4) : this._error = "parse null", n;
                case "t":
                    return l + 3 < t ? (n = h.trueValue, i[0] = l + 4) : this._error = "parse true", n;
                case "f":
                    return l + 4 < t ? (n = h.falseValue, i[0] = l + 5) : this._error = "illegal ',' position", n;
                case ",":
                    return this._error = "illegal ',' position", null;
                case "]":
                    return i[0] = l, null;
                case `
`:
                    this._lineCount++;
            }
        return this._error = "illegal end of value", null;
    }
    parseString(e, t, s, i) {
        if (this._error)
            return null;
        if (!e)
            return this._error = "string is null", null;
        let n = s, l, a, u = "", c = s;
        for (; n < t; n++)
            switch (l = e[n], l) {
                case '"':
                    return i[0] = n + 1, u += e.substr(c, n - c), u;
                case "//":
                    if (n++, n - 1 > c && (u += e.substr(c, n - c)), c = n + 1, n < t)
                        switch (a = e[n], a) {
                            case "\\":
                                u += "\\";
                                break;
                            case '"':
                                u += '"';
                                break;
                            case "/":
                                u += "/";
                                break;
                            case "b":
                                u += "\b";
                                break;
                            case "f":
                                u += "\f";
                                break;
                            case "n":
                                u += `
`;
                                break;
                            case "r":
                                u += "\r";
                                break;
                            case "t":
                                u += "	";
                                break;
                            case "u":
                                this._error = "parse string/unicord escape not supported";
                                break;
                        }
                    else
                        this._error = "parse string/escape error";
            }
        return this._error = "parse string/illegal end", null;
    }
    parseObject(e, t, s, i) {
        if (this._error)
            return null;
        if (!e)
            return this._error = "buffer is null", null;
        const n = new m();
        let l = "", a = s, u = "";
        const c = Array(1);
        let C = !1;
        for (; a < t; a++) {
            e: for (; a < t; a++)
                switch (u = e[a], u) {
                    case '"':
                        if (l = this.parseString(e, t, a + 1, c), this._error)
                            return null;
                        a = c[0], C = !0;
                        break e;
                    case "}":
                        return i[0] = a + 1, n;
                    case ":":
                        this._error = "illegal ':' position";
                        break;
                    case `
`:
                        this._lineCount++;
                }
            if (!C)
                return this._error = "key not found", null;
            C = !1;
            e: for (; a < t; a++)
                switch (u = e[a], u) {
                    case ":":
                        C = !0, a++;
                        break e;
                    case "}":
                        this._error = "illegal '}' position";
                        break;
                    case `
`:
                        this._lineCount++;
                }
            if (!C)
                return this._error = "':' not found", null;
            const Z = this.parseValue(e, t, a, c);
            if (this._error)
                return null;
            a = c[0], n.put(l, Z);
            e: for (; a < t; a++)
                switch (u = e[a], u) {
                    case ",":
                        break e;
                    case "}":
                        return i[0] = a + 1, n;
                    case `
`:
                        this._lineCount++;
                }
        }
        return this._error = "illegal end of perseObject", null;
    }
    parseArray(e, t, s, i) {
        if (this._error)
            return null;
        if (!e)
            return this._error = "buffer is null", null;
        let n = new E(), l = s, a;
        const u = new Array(1);
        for (; l < t; l++) {
            const c = this.parseValue(e, t, l, u);
            if (this._error)
                return null;
            l = u[0], c && n.add(c);
            e: for (; l < t; l++)
                switch (a = e[l], a) {
                    case ",":
                        break e;
                    case "]":
                        return i[0] = l + 1, n;
                    case `
`:
                        ++this._lineCount;
                }
        }
        return n = void 0, this._error = "illegal end of parseObject", null;
    }
}
class b extends o {
    constructor(e) {
        super(), this._value = e;
    }
    isFloat() {
        return !0;
    }
    getString(e, t) {
        return this._value = parseFloat("\0"), this._stringBuffer = "\0", this._stringBuffer;
    }
    toInt(e = 0) {
        return parseInt(this._value.toString());
    }
    toFloat(e = 0) {
        return this._value;
    }
    equals(e) {
        return typeof e == "number" ? Math.round(e) ? !1 : e == this._value : !1;
    }
}
class h extends o {
    isBool() {
        return !0;
    }
    toBoolean(e = !1) {
        return this._boolValue;
    }
    getString(e, t) {
        return this._stringBuffer = this._boolValue ? "true" : "false", this._stringBuffer;
    }
    equals(e) {
        return typeof e == "boolean" ? e == this._boolValue : !1;
    }
    isStatic() {
        return !0;
    }
    constructor(e) {
        super(), this._boolValue = e;
    }
}
class y extends o {
    constructor(e) {
        super(), this._stringBuffer = e;
    }
    isString() {
        return !0;
    }
    getString(e, t) {
        return this._stringBuffer;
    }
    equals(e) {
        return typeof e == "string" ? this._stringBuffer == e : !1;
    }
}
class x extends y {
    isStatic() {
        return this._isStatic;
    }
    setErrorNotForClientCall(e) {
        return this._stringBuffer = e, this;
    }
    constructor(e, t) {
        typeof e == "string" ? super(e) : super(e), this._isStatic = t;
    }
    isError() {
        return !0;
    }
}
class A extends o {
    isNull() {
        return !0;
    }
    getString(e, t) {
        return this._stringBuffer;
    }
    isStatic() {
        return !0;
    }
    setErrorNotForClientCall(e) {
        return this._stringBuffer = e, x.nullValue;
    }
    constructor() {
        super(), this._stringBuffer = "NullValue";
    }
}
class E extends o {
    constructor() {
        super(), this._array = new Array();
    }
    release() {
        for (let e = 0; e < this._array.length; e++) {
            let t = this._array[e];
            t && !t.isStatic() && (t = void 0, t = null);
        }
    }
    isArray() {
        return !0;
    }
    getValueByIndex(e) {
        if (e < 0 || this._array.length <= e)
            return o.errorValue.setErrorNotForClientCall(re);
        const t = this._array[e];
        return t ?? o.nullValue;
    }
    getValueByString(e) {
        return o.errorValue.setErrorNotForClientCall(M);
    }
    getString(e, t) {
        const s = t + `[
`;
        for (let i = 0; i < this._array.length; i++) {
            const n = this._array[i];
            this._stringBuffer += t + "" + n.getString(t + " ") + `
`;
        }
        return this._stringBuffer = s + t + `]
`, this._stringBuffer;
    }
    add(e) {
        this._array.push(e);
    }
    getVector(e = null) {
        return this._array;
    }
    getSize() {
        return this._array.length;
    }
}
class m extends o {
    constructor() {
        super(), this._map = new Map();
    }
    release() {
        this._map.clear();
    }
    isMap() {
        return !0;
    }
    getValueByString(e) {
        const t = this._map.get(e);
        return t ?? o.nullValue;
    }
    getValueByIndex(e) {
        return o.errorValue.setErrorNotForClientCall(M);
    }
    getString(e, t) {
        this._stringBuffer = t + `{
`;
        for (const s of this._map) {
            const i = s[0], n = s[1];
            this._stringBuffer += t + " " + i + " : " + n.getString(t + "   ") + ` 
`;
        }
        return this._stringBuffer += t + `}
`, this._stringBuffer;
    }
    getMap(e) {
        return this._map;
    }
    put(e, t) {
        this._map.set(e, t);
    }
    getKeys() {
        return this._keys || (this._keys = [...this._map.keys()]), this._keys;
    }
    getSize() {
        return this._keys.length;
    }
}
var q;
(function (r) {
    r.A2DJson = S, r.JsonArray = E, r.JsonBoolean = h, r.JsonError = x, r.JsonFloat = b, r.JsonMap = m, r.JsonNullvalue = A, r.JsonString = y, r.Value = o;
})(q || (q = {}));
function X(r, e) {
    let t = 0;
    for (let i = 1;; i++) {
        const n = r.slice(i - 1, i);
        if (n == "e" || n == "-" || n == "E")
            continue;
        const l = r.substring(0, i), a = Number(l);
        if (isNaN(a))
            break;
        t = i;
    }
    let s = parseFloat(r);
    return isNaN(s) && (s = NaN), e[0] = r.slice(t), s;
}
let f = !1, p = !1, _ = null, D = null;
const Y = Object.freeze({
    vertexOffset: 0,
    vertexStep: 2
});
function Q(r) {
    r && (r = void 0);
}
class O {
    static startUp(e = null) {
        if (f)
            return d("A2DFramework.startUp() is already done."), f;
        if (_ = e, _ != null && A2DCore.Logging.a2dSetLogFunction(_.logFunction), f = !0, f) {
            const t = A2DCore.Version.a2dGetVersion(), s = (t & 4278190080) >> 24, i = (t & 16711680) >> 16, n = t & 65535, l = t;
            d("A2D A2D Core version: {0}.{1}.{2} ({3})", ("00" + s).slice(-2), ("00" + i).slice(-2), ("0000" + n).slice(-4), l);
        }
        return d("A2DFramework.startUp() is complete."), f;
    }
    static cleanUp() {
        f = !1, p = !1, _ = null, D = null;
    }
    static initialize(e = 0) {
        if (k(f), !f) {
            v("A2DFramework is not started.");
            return;
        }
        if (p) {
            v("A2DFramework.initialize() skipped, already initialized.");
            return;
        }
        o.staticInitializeNotForClientCall(), D = new K(), A2DCore.Memory.initializeAmountOfMemory(e), p = !0, d("A2DFramework.initialize() is complete.");
    }
    static dispose() {
        if (k(f), !f) {
            v("A2DFramework is not started.");
            return;
        }
        if (!p) {
            v("A2DFramework.dispose() skipped, not initialized.");
            return;
        }
        o.staticReleaseNotForClientCall(), D.release(), D = null, G.staticRelease(), p = !1, d("A2DFramework.dispose() is complete.");
    }
    static isStarted() {
        return f;
    }
    static isInitialized() {
        return p;
    }
    static coreLogFunction(e) {
        A2DCore.Logging.a2dGetLogFunction() && A2DCore.Logging.a2dGetLogFunction()(e);
    }
    static getLoggingLevel() {
        return _ != null ? _.loggingLevel : g.LogLevel_Off;
    }
    static getIdManager() {
        return D;
    }
    constructor() {
    }
}
class se {
}
var g;
(function (r) {
    r[r.LogLevel_Verbose = 0] = "LogLevel_Verbose", r[r.LogLevel_Debug = 1] = "LogLevel_Debug", r[r.LogLevel_Info = 2] = "LogLevel_Info", r[r.LogLevel_Warning = 3] = "LogLevel_Warning", r[r.LogLevel_Error = 4] = "LogLevel_Error", r[r.LogLevel_Off = 5] = "LogLevel_Off";
})(g || (g = {}));
var R;
(function (r) {
    r.Constant = Y, r.a2dDelete = Q, r.A2DFramework = O;
})(R || (R = {}));
const le = Object.freeze(Object.defineProperty({
    __proto__: null,
    A2DFramework: O,
    get A2DWebFramework() {
        return R;
    },
    Constant: Y,
    get LogLevel() {
        return g;
    },
    Option: se,
    a2dDelete: Q,
    strtod: X
}, Symbol.toStringTag, { value: "Module" }));
export { S as A, Y as C, H as D, g as L, k as a, v as b, O as c, Q as d, ee as e, te as f, $ as g, N as h, W as i, G as j, ne as k, F as l, le as m };
