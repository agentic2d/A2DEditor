class _ {
    constructor(t, r) {
        this.x = t, this.y = r, this.x = t ?? 0, this.y = r ?? 0;
    }
    add(t) {
        const r = new _(0, 0);
        return r.x = this.x + t.x, r.y = this.y + t.y, r;
    }
    substract(t) {
        const r = new _(0, 0);
        return r.x = this.x - t.x, r.y = this.y - t.y, r;
    }
    multiply(t) {
        const r = new _(0, 0);
        return r.x = this.x * t.x, r.y = this.y * t.y, r;
    }
    multiplyByScaler(t) {
        return this.multiply(new _(t, t));
    }
    division(t) {
        const r = new _(0, 0);
        return r.x = this.x / t.x, r.y = this.y / t.y, r;
    }
    divisionByScalar(t) {
        return this.division(new _(t, t));
    }
    getLength() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    getDistanceWith(t) {
        return Math.sqrt((this.x - t.x) * (this.x - t.x) + (this.y - t.y) * (this.y - t.y));
    }
    dot(t) {
        return this.x * t.x + this.y * t.y;
    }
    normalize() {
        const t = Math.pow(this.x * this.x + this.y * this.y, 0.5);
        this.x = this.x / t, this.y = this.y / t;
    }
    isEqual(t) {
        return this.x == t.x && this.y == t.y;
    }
    isNotEqual(t) {
        return !this.isEqual(t);
    }
}
var k;
(function (w) {
    w.A2DVector2 = _;
})(k || (k = {}));
class b {
    static {
        this.Epsilon = 1e-5;
    }
    static range(t, r, s) {
        return t < r ? t = r : t > s && (t = s), t;
    }
    static sin(t) {
        return Math.sin(t);
    }
    static cos(t) {
        return Math.cos(t);
    }
    static abs(t) {
        return Math.abs(t);
    }
    static sqrt(t) {
        return Math.sqrt(t);
    }
    static cbrt(t) {
        if (t === 0)
            return t;
        let r = t;
        const s = r < 0;
        s && (r = -r);
        let n;
        return r === 1 / 0 ? n = 1 / 0 : (n = Math.exp(Math.log(r) / 3), n = (r / (n * n) + 2 * n) / 3), s ? -n : n;
    }
    static getEasingSine(t) {
        return t < 0 ? 0 : t > 1 ? 1 : 0.5 - 0.5 * this.cos(t * Math.PI);
    }
    static max(t, r) {
        return t > r ? t : r;
    }
    static min(t, r) {
        return t > r ? r : t;
    }
    static clamp(t, r, s) {
        return t < r ? r : s < t ? s : t;
    }
    static degreesToRadian(t) {
        return t / 180 * Math.PI;
    }
    static radianToDegrees(t) {
        return t * 180 / Math.PI;
    }
    static directionToRadian(t, r) {
        const s = Math.atan2(r.y, r.x), n = Math.atan2(t.y, t.x);
        let i = s - n;
        for (; i < -Math.PI;)
            i += Math.PI * 2;
        for (; i > Math.PI;)
            i -= Math.PI * 2;
        return i;
    }
    static directionToDegrees(t, r) {
        const s = this.directionToRadian(t, r);
        let n = this.radianToDegrees(s);
        return r.x - t.x > 0 && (n = -n), n;
    }
    static radianToDirection(t) {
        const r = new _();
        return r.x = this.sin(t), r.y = this.cos(t), r;
    }
    static quadraticEquation(t, r, s) {
        return this.abs(t) < b.Epsilon ? this.abs(r) < b.Epsilon ? -s : -s / r : -(r + this.sqrt(r * r - 4 * t * s)) / (2 * t);
    }
    static cardanoAlgorithmForBezier(t, r, s, n) {
        if (this.abs(t) < b.Epsilon)
            return this.range(this.quadraticEquation(r, s, n), 0, 1);
        const i = r / t, o = s / t, h = n / t, a = (3 * o - i * i) / 3, y = a / 3, p = (2 * i * i * i - 9 * i * o + 27 * h) / 27, u = p / 2, x = u * u + y * y * y, d = 0.5, e = d + 0.01;
        if (x < 0) {
            const l = -a / 3, g = l * l * l, M = this.sqrt(g), E = -p / (2 * M), F = this.range(E, -1, 1), m = Math.acos(F), N = 2 * this.cbrt(M), v = N * this.cos(m / 3) - i / 3;
            if (this.abs(v - d) < e)
                return this.range(v, 0, 1);
            const S = N * this.cos((m + 2 * Math.PI) / 3) - i / 3;
            if (this.abs(S - d) < e)
                return this.range(S, 0, 1);
            const W = N * this.cos((m + 4 * Math.PI) / 3) - i / 3;
            return this.range(W, 0, 1);
        }
        if (x == 0) {
            let l;
            u < 0 ? l = this.cbrt(-u) : l = -this.cbrt(u);
            const g = 2 * l - i / 3;
            if (this.abs(g - d) < e)
                return this.range(g, 0, 1);
            const M = -l - i / 3;
            return this.range(M, 0, 1);
        }
        const c = this.sqrt(x), q = this.cbrt(c - u), I = this.cbrt(c + u), T = q - I - i / 3;
        return this.range(T, 0, 1);
    }
    static mod(t, r) {
        if (!isFinite(t) || r === 0 || isNaN(t) || isNaN(r))
            return console.warn(`divided: ${t}, divisor: ${r} mod() returns 'NaN'.`), NaN;
        const s = Math.abs(t), n = Math.abs(r);
        let i = s - Math.floor(s / n) * n;
        return i *= Math.sign(t), i;
    }
    constructor() {
    }
}
var R;
(function (w) {
    w.A2DMath = b;
})(R || (R = {}));
class f {
    constructor() {
        this._tr = new Float32Array(16), this.loadIdentity();
    }
    static multiply(t, r, s) {
        const n = new Float32Array([
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ]), i = 4;
        for (let o = 0; o < i; ++o)
            for (let h = 0; h < i; ++h)
                for (let a = 0; a < i; ++a)
                    n[h + o * 4] += t[a + o * 4] * r[h + a * 4];
        for (let o = 0; o < 16; ++o)
            s[o] = n[o];
    }
    loadIdentity() {
        const t = new Float32Array([
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1
        ]);
        this.setMatrix(t);
    }
    setMatrix(t) {
        for (let r = 0; r < 16; ++r)
            this._tr[r] = t[r];
    }
    getArray() {
        return this._tr;
    }
    getScaleX() {
        return this._tr[0];
    }
    getScaleY() {
        return this._tr[5];
    }
    getTranslateX() {
        return this._tr[12];
    }
    getTranslateY() {
        return this._tr[13];
    }
    transformX(t) {
        return this._tr[0] * t + this._tr[12];
    }
    transformY(t) {
        return this._tr[5] * t + this._tr[13];
    }
    invertTransformX(t) {
        return (t - this._tr[12]) / this._tr[0];
    }
    invertTransformY(t) {
        return (t - this._tr[13]) / this._tr[5];
    }
    translateRelative(t, r) {
        const s = new Float32Array([
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            t,
            r,
            0,
            1
        ]);
        f.multiply(s, this._tr, this._tr);
    }
    translate(t, r) {
        this._tr[12] = t, this._tr[13] = r;
    }
    translateX(t) {
        this._tr[12] = t;
    }
    translateY(t) {
        this._tr[13] = t;
    }
    scaleRelative(t, r) {
        const s = new Float32Array([
            t,
            0,
            0,
            0,
            0,
            r,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1
        ]);
        f.multiply(s, this._tr, this._tr);
    }
    scale(t, r) {
        this._tr[0] = t, this._tr[5] = r;
    }
    multiplyByMatrix(t) {
        f.multiply(t.getArray(), this._tr, this._tr);
    }
    getInvert() {
        const t = this._tr[0], r = this._tr[1], s = this._tr[2], n = this._tr[4], i = this._tr[5], o = this._tr[6], h = this._tr[8], a = this._tr[9], y = this._tr[10], p = this._tr[12], u = this._tr[13], x = this._tr[14], d = t * (i * y - a * o) - n * (r * y - a * s) + h * (r * o - i * s), e = new f();
        if (b.abs(d) < b.Epsilon)
            return e.loadIdentity(), e;
        const c = 1 / d, q = (i * y - a * o) * c, I = -(n * y - h * o) * c, T = (n * a - h * i) * c, l = -(r * y - a * s) * c, g = (t * y - h * s) * c, M = -(t * a - h * r) * c, E = (r * o - i * s) * c, F = -(t * o - n * s) * c, m = (t * i - n * r) * c;
        return e._tr[0] = q, e._tr[1] = l, e._tr[2] = E, e._tr[3] = 0, e._tr[4] = I, e._tr[5] = g, e._tr[6] = F, e._tr[7] = 0, e._tr[8] = T, e._tr[9] = M, e._tr[10] = m, e._tr[11] = 0, e._tr[12] = -(q * p + I * u + T * x), e._tr[13] = -(l * p + g * u + M * x), e._tr[14] = -(E * p + F * u + m * x), e._tr[15] = 1, e;
    }
    clone() {
        const t = new f();
        for (let r = 0; r < this._tr.length; r++)
            t._tr[r] = this._tr[r];
        return t;
    }
}
var P;
(function (w) {
    w.A2DMatrix44 = f;
})(P || (P = {}));
const Y = Object.freeze(Object.defineProperty({
    __proto__: null,
    A2DMatrix44: f,
    get A2DWebFramework() {
        return P;
    }
}, Symbol.toStringTag, { value: "Module" }));
export { b as A, _ as a, f as b, Y as c };
