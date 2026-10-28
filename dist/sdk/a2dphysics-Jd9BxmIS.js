import { a as l, A as m } from "./a2dmatrix44-81yCKhwz.js";
import { u as v } from "./a2darrayutils-CwBGtPUZ.js";
import { A as K, c as Q } from "./a2dframework-DRVXTDy6.js";
var b;
(function (e) {
    e[e.A2DPhysicsTargetType_Parameter = 0] = "A2DPhysicsTargetType_Parameter";
})(b || (b = {}));
var C;
(function (e) {
    e[e.A2DPhysicsSource_X = 0] = "A2DPhysicsSource_X", e[e.A2DPhysicsSource_Y = 1] = "A2DPhysicsSource_Y", e[e.A2DPhysicsSource_Angle = 2] = "A2DPhysicsSource_Angle";
})(C || (C = {}));
class dt {
    constructor() {
        this.gravity = new l(0, 0), this.wind = new l(0, 0);
    }
}
class W {
}
class Y {
}
class ht {
    constructor() {
        this.initialPosition = new l(0, 0), this.position = new l(0, 0), this.lastPosition = new l(0, 0), this.lastGravity = new l(0, 0), this.force = new l(0, 0), this.velocity = new l(0, 0);
    }
}
class mt {
    constructor() {
        this.normalizationPosition = new Y(), this.normalizationAngle = new Y();
    }
}
class Vt {
    constructor() {
        this.source = new W();
    }
}
class _t {
    constructor() {
        this.destination = new W(), this.translationScale = new l(0, 0);
    }
}
class Rt {
    constructor() {
        this.settings = new Array(), this.inputs = new Array(), this.outputs = new Array(), this.particles = new Array(), this.gravity = new l(0, 0), this.wind = new l(0, 0), this.fps = 0;
    }
}
var U;
(function (e) {
    e.A2DPhysicsInput = Vt, e.A2DPhysicsNormalization = Y, e.A2DPhysicsOutput = _t, e.A2DPhysicsParameter = W, e.A2DPhysicsParticle = ht, e.A2DPhysicsRig = Rt, e.A2DPhysicsSource = C, e.A2DPhysicsSubRig = mt, e.A2DPhysicsTargetType = b, e.PhysicsJsonEffectiveForces = dt;
})(U || (U = {}));
const j = "Position", F = "X", J = "Y", G = "Angle", Z = "Type", k = "Id", f = "Meta", M = "EffectiveForces", Bt = "TotalInputCount", Pt = "TotalOutputCount", It = "PhysicsSettingCount", tt = "Gravity", et = "Wind", ft = "VertexCount", Ct = "Fps", _ = "PhysicsSettings", T = "Normalization", it = "Minimum", st = "Maximum", nt = "Default", at = "Reflect", ot = "Weight", z = "Input", wt = "Source", w = "Output", At = "Scale", Ot = "VertexIndex", vt = "Destination", A = "Vertices", Tt = "Mobility", Dt = "Delay", jt = "Radius", zt = "Acceleration";
class xt {
    constructor(t, a) {
        this._json = K.create(t, a);
    }
    release() {
        K.delete(this._json);
    }
    getGravity() {
        const t = new l(0, 0);
        return t.x = this._json.getRoot().getValueByString(f).getValueByString(M).getValueByString(tt).getValueByString(F).toFloat(), t.y = this._json.getRoot().getValueByString(f).getValueByString(M).getValueByString(tt).getValueByString(J).toFloat(), t;
    }
    getWind() {
        const t = new l(0, 0);
        return t.x = this._json.getRoot().getValueByString(f).getValueByString(M).getValueByString(et).getValueByString(F).toFloat(), t.y = this._json.getRoot().getValueByString(f).getValueByString(M).getValueByString(et).getValueByString(J).toFloat(), t;
    }
    getFps() {
        return this._json.getRoot().getValueByString(f).getValueByString(Ct).toFloat(0);
    }
    getSubRigCount() {
        return this._json.getRoot().getValueByString(f).getValueByString(It).toInt();
    }
    getTotalInputCount() {
        return this._json.getRoot().getValueByString(f).getValueByString(Bt).toInt();
    }
    getTotalOutputCount() {
        return this._json.getRoot().getValueByString(f).getValueByString(Pt).toInt();
    }
    getVertexCount() {
        return this._json.getRoot().getValueByString(f).getValueByString(ft).toInt();
    }
    getNormalizationPositionMinimumValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(j).getValueByString(it).toFloat();
    }
    getNormalizationPositionMaximumValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(j).getValueByString(st).toFloat();
    }
    getNormalizationPositionDefaultValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(j).getValueByString(nt).toFloat();
    }
    getNormalizationAngleMinimumValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(G).getValueByString(it).toFloat();
    }
    getNormalizationAngleMaximumValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(G).getValueByString(st).toFloat();
    }
    getNormalizationAngleDefaultValue(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(T).getValueByString(G).getValueByString(nt).toFloat();
    }
    getInputCount(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(z).getVector().length;
    }
    getInputWeight(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(z).getValueByIndex(a).getValueByString(ot).toFloat();
    }
    getInputReflect(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(z).getValueByIndex(a).getValueByString(at).toBoolean();
    }
    getInputType(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(z).getValueByIndex(a).getValueByString(Z).getRawString();
    }
    getInputSourceId(t, a) {
        return Q.getIdManager().getId(this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(z).getValueByIndex(a).getValueByString(wt).getValueByString(k).getRawString());
    }
    getOutputCount(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getVector().length;
    }
    getOutputVertexIndex(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(Ot).toInt();
    }
    getOutputAngleScale(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(At).toFloat();
    }
    getOutputWeight(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(ot).toFloat();
    }
    getOutputDestinationId(t, a) {
        return Q.getIdManager().getId(this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(vt).getValueByString(k).getRawString());
    }
    getOutputType(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(Z).getRawString();
    }
    getOutputReflect(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(w).getValueByIndex(a).getValueByString(at).toBoolean();
    }
    getParticleCount(t) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getVector().length;
    }
    getParticleMobility(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(Tt).toFloat();
    }
    getParticleDelay(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(Dt).toFloat();
    }
    getParticleAcceleration(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(zt).toFloat();
    }
    getParticleRadius(t, a) {
        return this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(jt).toFloat();
    }
    getParticlePosition(t, a) {
        const n = new l(0, 0);
        return n.x = this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(j).getValueByString(F).toFloat(), n.y = this._json.getRoot().getValueByString(_).getValueByIndex(t).getValueByString(A).getValueByIndex(a).getValueByString(j).getValueByString(J).toFloat(), n;
    }
}
var rt;
(function (e) {
    e.A2DPhysicsJson = xt;
})(rt || (rt = {}));
const ut = "X", gt = "Y", lt = "Angle", bt = 5, E = 100, ct = 1e-3, Mt = 5;
class L {
    static create(t, a) {
        const n = new L();
        return n.parse(t, a), n._physicsRig.gravity.y = 0, n;
    }
    static delete(t) {
        t != null && (t.release(), t = null);
    }
    parse(t, a) {
        this._physicsRig = new Rt();
        let n = new xt(t, a);
        this._physicsRig.gravity = n.getGravity(), this._physicsRig.wind = n.getWind(), this._physicsRig.subRigCount = n.getSubRigCount(), this._physicsRig.fps = n.getFps(), v(this._physicsRig.settings, this._physicsRig.subRigCount, mt, !0), v(this._physicsRig.inputs, n.getTotalInputCount(), Vt, !0), v(this._physicsRig.outputs, n.getTotalOutputCount(), _t, !0), v(this._physicsRig.particles, n.getVertexCount(), ht, !0), this._currentRigOutputs.length = 0, this._previousRigOutputs.length = 0;
        let g = 0, s = 0, c = 0, p = this._currentRigOutputs.length, u = this._previousRigOutputs.length;
        this._currentRigOutputs.length += this._physicsRig.settings.length, this._previousRigOutputs.length += this._physicsRig.settings.length;
        for (let i = 0; i < this._physicsRig.settings.length; ++i) {
            this._physicsRig.settings[i].normalizationPosition.minimum = n.getNormalizationPositionMinimumValue(i), this._physicsRig.settings[i].normalizationPosition.maximum = n.getNormalizationPositionMaximumValue(i), this._physicsRig.settings[i].normalizationPosition.defalut = n.getNormalizationPositionDefaultValue(i), this._physicsRig.settings[i].normalizationAngle.minimum = n.getNormalizationAngleMinimumValue(i), this._physicsRig.settings[i].normalizationAngle.maximum = n.getNormalizationAngleMaximumValue(i), this._physicsRig.settings[i].normalizationAngle.defalut = n.getNormalizationAngleDefaultValue(i), this._physicsRig.settings[i].inputCount = n.getInputCount(i), this._physicsRig.settings[i].baseInputIndex = g;
            for (let o = 0; o < this._physicsRig.settings[i].inputCount; ++o)
                this._physicsRig.inputs[g + o].sourceParameterIndex = -1, this._physicsRig.inputs[g + o].weight = n.getInputWeight(i, o), this._physicsRig.inputs[g + o].reflect = n.getInputReflect(i, o), n.getInputType(i, o) == ut ? (this._physicsRig.inputs[g + o].type = C.A2DPhysicsSource_X, this._physicsRig.inputs[g + o].getNormalizedParameterValue = Ft) : n.getInputType(i, o) == gt ? (this._physicsRig.inputs[g + o].type = C.A2DPhysicsSource_Y, this._physicsRig.inputs[g + o].getNormalizedParameterValue = Jt) : n.getInputType(i, o) == lt && (this._physicsRig.inputs[g + o].type = C.A2DPhysicsSource_Angle, this._physicsRig.inputs[g + o].getNormalizedParameterValue = Gt), this._physicsRig.inputs[g + o].source.targetType = b.A2DPhysicsTargetType_Parameter, this._physicsRig.inputs[g + o].source.id = n.getInputSourceId(i, o);
            g += this._physicsRig.settings[i].inputCount, this._physicsRig.settings[i].outputCount = n.getOutputCount(i), this._physicsRig.settings[i].baseOutputIndex = s;
            const y = new pt();
            v(y.outputs, this._physicsRig.settings[i].outputCount, null, !0);
            const V = new pt();
            v(V.outputs, this._physicsRig.settings[i].outputCount, null, !0);
            for (let o = 0; o < this._physicsRig.settings[i].outputCount; ++o)
                y.outputs[o] = 0, V.outputs[o] = 0, this._physicsRig.outputs[s + o].destinationParameterIndex = -1, this._physicsRig.outputs[s + o].vertexIndex = n.getOutputVertexIndex(i, o), this._physicsRig.outputs[s + o].angleScale = n.getOutputAngleScale(i, o), this._physicsRig.outputs[s + o].weight = n.getOutputWeight(i, o), this._physicsRig.outputs[s + o].destination.targetType = b.A2DPhysicsTargetType_Parameter, this._physicsRig.outputs[s + o].destination.id = n.getOutputDestinationId(i, o), n.getOutputType(i, o) == ut ? (this._physicsRig.outputs[s + o].type = C.A2DPhysicsSource_X, this._physicsRig.outputs[s + o].getValue = Xt, this._physicsRig.outputs[s + o].getScale = $t) : n.getOutputType(i, o) == gt ? (this._physicsRig.outputs[s + o].type = C.A2DPhysicsSource_Y, this._physicsRig.outputs[s + o].getValue = Yt, this._physicsRig.outputs[s + o].getScale = qt) : n.getOutputType(i, o) == lt && (this._physicsRig.outputs[s + o].type = C.A2DPhysicsSource_Angle, this._physicsRig.outputs[s + o].getValue = Et, this._physicsRig.outputs[s + o].getScale = Ht), this._physicsRig.outputs[s + o].reflect = n.getOutputReflect(i, o);
            this._currentRigOutputs[p++] = y, this._previousRigOutputs[u++] = V, s += this._physicsRig.settings[i].outputCount, this._physicsRig.settings[i].particleCount = n.getParticleCount(i), this._physicsRig.settings[i].baseParticleIndex = c;
            for (let o = 0; o < this._physicsRig.settings[i].particleCount; ++o)
                this._physicsRig.particles[c + o].mobility = n.getParticleMobility(i, o), this._physicsRig.particles[c + o].delay = n.getParticleDelay(i, o), this._physicsRig.particles[c + o].acceleration = n.getParticleAcceleration(i, o), this._physicsRig.particles[c + o].radius = n.getParticleRadius(i, o), this._physicsRig.particles[c + o].position = n.getParticlePosition(i, o);
            c += this._physicsRig.settings[i].particleCount;
        }
        this.initialize(), n.release(), n = void 0, n = null;
    }
    stabilization(t) {
        let a, n, g, s;
        const c = new l();
        let p, u, i, y;
        const V = t.getModel().parameters.values, o = t.getModel().parameters.maximumValues, S = t.getModel().parameters.minimumValues, P = t.getModel().parameters.defaultValues;
        (this._parameterCaches?.length ?? 0) < t.getParameterCount() && (this._parameterCaches = new Float32Array(t.getParameterCount())), (this._parameterInputCaches?.length ?? 0) < t.getParameterCount() && (this._parameterInputCaches = new Float32Array(t.getParameterCount()));
        for (let R = 0; R < t.getParameterCount(); ++R)
            this._parameterCaches[R] = V[R], this._parameterInputCaches[R] = V[R];
        for (let R = 0; R < this._physicsRig.subRigCount; ++R) {
            a = { angle: 0 }, c.x = 0, c.y = 0, p = this._physicsRig.settings[R], u = this._physicsRig.inputs.slice(p.baseInputIndex), i = this._physicsRig.outputs.slice(p.baseOutputIndex), y = this._physicsRig.particles.slice(p.baseParticleIndex);
            for (let r = 0; r < p.inputCount; ++r)
                n = u[r].weight / E, u[r].sourceParameterIndex == -1 && (u[r].sourceParameterIndex = t.getParameterIndex(u[r].source.id)), u[r].getNormalizedParameterValue(c, a, V[u[r].sourceParameterIndex], S[u[r].sourceParameterIndex], o[u[r].sourceParameterIndex], P[u[r].sourceParameterIndex], p.normalizationPosition, p.normalizationAngle, u[r].reflect, n), this._parameterCaches[u[r].sourceParameterIndex] = V[u[r].sourceParameterIndex];
            g = m.degreesToRadian(-a.angle), c.x = c.x * m.cos(g) - c.y * m.sin(g), c.y = c.x * m.sin(g) + c.y * m.cos(g), Qt(y, p.particleCount, c, a.angle, this._options.wind, ct * p.normalizationPosition.maximum);
            for (let r = 0; r < p.outputCount; ++r) {
                const d = i[r].vertexIndex;
                if (i[r].destinationParameterIndex == -1 && (i[r].destinationParameterIndex = t.getParameterIndex(i[r].destination.id)), d < 1 || d >= p.particleCount)
                    continue;
                let I = new l();
                I = y[d].position.substract(y[d - 1].position), s = i[r].getValue(I, y, d, i[r].reflect, this._options.gravity), this._currentRigOutputs[R].outputs[r] = s, this._previousRigOutputs[R].outputs[r] = s;
                const x = i[r].destinationParameterIndex, h = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(JSON.stringify(V.subarray(x))) : V.slice(x);
                X(h, S[x], o[x], s, i[r]);
                for (let B = x, O = 0; B < this._parameterCaches.length; B++, O++)
                    V[B] = this._parameterCaches[B] = h[O];
            }
        }
    }
    evaluate(t, a) {
        let n, g, s, c;
        const p = new l();
        let u, i, y, V;
        if (0 >= a)
            return;
        const o = t.getModel().parameters.values, S = t.getModel().parameters.maximumValues, P = t.getModel().parameters.minimumValues, R = t.getModel().parameters.defaultValues;
        let r;
        if (this._currentRemainTime += a, this._currentRemainTime > Mt && (this._currentRemainTime = 0), (this._parameterCaches?.length ?? 0) < t.getParameterCount() && (this._parameterCaches = new Float32Array(t.getParameterCount())), (this._parameterInputCaches?.length ?? 0) < t.getParameterCount()) {
            this._parameterInputCaches = new Float32Array(t.getParameterCount());
            for (let I = 0; I < t.getParameterCount(); ++I)
                this._parameterInputCaches[I] = o[I];
        }
        for (this._physicsRig.fps > 0 ? r = 1 / this._physicsRig.fps : r = a; this._currentRemainTime >= r;) {
            for (let x = 0; x < this._physicsRig.subRigCount; ++x) {
                u = this._physicsRig.settings[x], y = this._physicsRig.outputs.slice(u.baseOutputIndex);
                for (let h = 0; h < u.outputCount; ++h)
                    this._previousRigOutputs[x].outputs[h] = this._currentRigOutputs[x].outputs[h];
            }
            const I = r / this._currentRemainTime;
            for (let x = 0; x < t.getParameterCount(); ++x)
                this._parameterCaches[x] = this._parameterInputCaches[x] * (1 - I) + o[x] * I, this._parameterInputCaches[x] = this._parameterCaches[x];
            for (let x = 0; x < this._physicsRig.subRigCount; ++x) {
                n = { angle: 0 }, p.x = 0, p.y = 0, u = this._physicsRig.settings[x], i = this._physicsRig.inputs.slice(u.baseInputIndex), y = this._physicsRig.outputs.slice(u.baseOutputIndex), V = this._physicsRig.particles.slice(u.baseParticleIndex);
                for (let h = 0; h < u.inputCount; ++h)
                    g = i[h].weight / E, i[h].sourceParameterIndex == -1 && (i[h].sourceParameterIndex = t.getParameterIndex(i[h].source.id)), i[h].getNormalizedParameterValue(p, n, this._parameterCaches[i[h].sourceParameterIndex], P[i[h].sourceParameterIndex], S[i[h].sourceParameterIndex], R[i[h].sourceParameterIndex], u.normalizationPosition, u.normalizationAngle, i[h].reflect, g);
                s = m.degreesToRadian(-n.angle), p.x = p.x * m.cos(s) - p.y * m.sin(s), p.y = p.x * m.sin(s) + p.y * m.cos(s), Kt(V, u.particleCount, p, n.angle, this._options.wind, ct * u.normalizationPosition.maximum, r, bt);
                for (let h = 0; h < u.outputCount; ++h) {
                    const B = y[h].vertexIndex;
                    if (y[h].destinationParameterIndex == -1 && (y[h].destinationParameterIndex = t.getParameterIndex(y[h].destination.id)), B < 1 || B >= u.particleCount)
                        continue;
                    const O = new l();
                    O.x = V[B].position.x - V[B - 1].position.x, O.y = V[B].position.y - V[B - 1].position.y, c = y[h].getValue(O, V, B, y[h].reflect, this._options.gravity), this._currentRigOutputs[x].outputs[h] = c;
                    const D = y[h].destinationParameterIndex, q = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(JSON.stringify(this._parameterCaches.subarray(D))) : this._parameterCaches.slice(D);
                    X(q, P[D], S[D], c, y[h]);
                    for (let N = D, H = 0; N < this._parameterCaches.length; N++, H++)
                        this._parameterCaches[N] = q[H];
                }
            }
            this._currentRemainTime -= r;
        }
        const d = this._currentRemainTime / r;
        this.interpolate(t, d);
    }
    interpolate(t, a) {
        let n, g;
        const s = t.getModel().parameters.values, c = t.getModel().parameters.maximumValues, p = t.getModel().parameters.minimumValues;
        for (let u = 0; u < this._physicsRig.subRigCount; ++u) {
            g = this._physicsRig.settings[u], n = this._physicsRig.outputs.slice(g.baseOutputIndex);
            for (let i = 0; i < g.outputCount; ++i) {
                if (n[i].destinationParameterIndex == -1)
                    continue;
                const y = n[i].destinationParameterIndex, V = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(JSON.stringify(s.subarray(y))) : s.slice(y);
                X(V, p[y], c[y], this._previousRigOutputs[u].outputs[i] * (1 - a) + this._currentRigOutputs[u].outputs[i] * a, n[i]);
                for (let o = y, S = 0; o < s.length; o++, S++)
                    s[o] = V[S];
            }
        }
    }
    setOptions(t) {
        this._options = t;
    }
    getOption() {
        return this._options;
    }
    constructor() {
        this._physicsRig = null, this._options = new St(), this._options.gravity.y = -1, this._options.gravity.x = 0, this._options.wind.x = 0, this._options.wind.y = 0, this._currentRigOutputs = new Array(), this._previousRigOutputs = new Array(), this._currentRemainTime = 0, this._parameterCaches = null, this._parameterInputCaches = null;
    }
    release() {
        this._physicsRig = void 0, this._physicsRig = null;
    }
    initialize() {
        let t, a, n;
        for (let g = 0; g < this._physicsRig.subRigCount; ++g) {
            a = this._physicsRig.settings[g], t = this._physicsRig.particles.slice(a.baseParticleIndex), t[0].initialPosition = new l(0, 0), t[0].lastPosition = new l(t[0].initialPosition.x, t[0].initialPosition.y), t[0].lastGravity = new l(0, -1), t[0].lastGravity.y *= -1, t[0].velocity = new l(0, 0), t[0].force = new l(0, 0);
            for (let s = 1; s < a.particleCount; ++s)
                n = new l(0, 0), n.y = t[s].radius, t[s].initialPosition = new l(t[s - 1].initialPosition.x + n.x, t[s - 1].initialPosition.y + n.y), t[s].position = new l(t[s].initialPosition.x, t[s].initialPosition.y), t[s].lastPosition = new l(t[s].initialPosition.x, t[s].initialPosition.y), t[s].lastGravity = new l(0, -1), t[s].lastGravity.y *= -1, t[s].velocity = new l(0, 0), t[s].force = new l(0, 0);
        }
    }
}
class St {
    constructor() {
        this.gravity = new l(0, 0), this.wind = new l(0, 0);
    }
}
class pt {
    constructor() {
        this.outputs = new Array(0);
    }
}
function Nt(e) {
    let t = 0;
    return e > 0 ? t = 1 : e < 0 && (t = -1), t;
}
function Ft(e, t, a, n, g, s, c, p, u, i) {
    e.x += $(a, n, g, s, c.minimum, c.maximum, c.defalut, u) * i;
}
function Jt(e, t, a, n, g, s, c, p, u, i) {
    e.y += $(a, n, g, s, c.minimum, c.maximum, c.defalut, u) * i;
}
function Gt(e, t, a, n, g, s, c, p, u, i) {
    t.angle += $(a, n, g, s, p.minimum, p.maximum, p.defalut, u) * i;
}
function Xt(e, t, a, n, g) {
    let s = e.x;
    return n && (s *= -1), s;
}
function Yt(e, t, a, n, g) {
    let s = e.y;
    return n && (s *= -1), s;
}
function Et(e, t, a, n, g) {
    let s;
    return a >= 2 ? g = t[a - 1].position.substract(t[a - 2].position) : g = g.multiplyByScaler(-1), s = m.directionToRadian(g, e), n && (s *= -1), s;
}
function Wt(e, t) {
    const a = m.max(e, t), n = m.min(e, t);
    return m.abs(a - n);
}
function Lt(e, t) {
    return m.min(e, t) + Wt(e, t) / 2;
}
function $t(e, t) {
    return JSON.parse(JSON.stringify(e.x));
}
function qt(e, t) {
    return JSON.parse(JSON.stringify(e.y));
}
function Ht(e, t) {
    return JSON.parse(JSON.stringify(t));
}
function Kt(e, t, a, n, g, s, c, p) {
    let u, i, y = new l(0, 0), V = new l(0, 0), o = new l(0, 0), S = new l(0, 0);
    e[0].position = new l(a.x, a.y);
    const P = m.degreesToRadian(n), R = m.radianToDirection(P);
    R.normalize();
    for (let r = 1; r < t; ++r)
        e[r].force = R.multiplyByScaler(e[r].acceleration).add(g), e[r].lastPosition = new l(e[r].position.x, e[r].position.y), u = e[r].delay * c * 30, y = e[r].position.substract(e[r - 1].position), i = m.directionToRadian(e[r].lastGravity, R) / p, y.x = m.cos(i) * y.x - y.y * m.sin(i), y.y = m.sin(i) * y.x + y.y * m.cos(i), e[r].position = e[r - 1].position.add(y), V = e[r].velocity.multiplyByScaler(u), o = e[r].force.multiplyByScaler(u).multiplyByScaler(u), e[r].position = e[r].position.add(V).add(o), S = e[r].position.substract(e[r - 1].position), S.normalize(), e[r].position = e[r - 1].position.add(S.multiplyByScaler(e[r].radius)), m.abs(e[r].position.x) < s && (e[r].position.x = 0), u != 0 && (e[r].velocity = e[r].position.substract(e[r].lastPosition), e[r].velocity = e[r].velocity.divisionByScalar(u), e[r].velocity = e[r].velocity.multiplyByScaler(e[r].mobility)), e[r].force = new l(0, 0), e[r].lastGravity = new l(R.x, R.y);
}
function Qt(e, t, a, n, g, s) {
    let c = new l(0, 0);
    e[0].position = new l(a.x, a.y);
    const p = m.degreesToRadian(n), u = m.radianToDirection(p);
    u.normalize();
    for (let i = 1; i < t; ++i)
        e[i].force = u.multiplyByScaler(e[i].acceleration).add(g), e[i].lastPosition = new l(e[i].position.x, e[i].position.y), e[i].velocity = new l(0, 0), c = e[i].force, c.normalize(), c = c.multiplyByScaler(e[i].radius), e[i].position = e[i - 1].position.add(c), m.abs(e[i].position.x) < s && (e[i].position.x = 0), e[i].force = new l(0, 0), e[i].lastGravity = new l(u.x, u.y);
}
function X(e, t, a, n, g) {
    let s;
    const c = g.getScale(g.translationScale, g.angleScale);
    s = n * c, s < t ? (s < g.valueBelowMinimum && (g.valueBelowMinimum = s), s = t) : s > a && (s > g.valueExceededMaximum && (g.valueExceededMaximum = s), s = a);
    const p = g.weight / E;
    p >= 1 || (s = e[0] * (1 - p) + s * p), e[0] = s;
}
function $(e, t, a, n, g, s, c, p) {
    let u = 0;
    const i = m.max(a, t);
    i < e && (e = i);
    const y = m.min(a, t);
    y > e && (e = y);
    const V = m.min(g, s), o = m.max(g, s), S = c, P = Lt(y, i), R = e - P;
    switch (Nt(R)) {
        case 1: {
            const r = o - S, d = i - P;
            d != 0 && (u = R * (r / d), u += S);
            break;
        }
        case -1: {
            const r = V - S, d = y - P;
            d != 0 && (u = R * (r / d), u += S);
            break;
        }
        case 0: {
            u = S;
            break;
        }
    }
    return p ? u : u * -1;
}
var yt;
(function (e) {
    e.A2DPhysics = L, e.Options = St;
})(yt || (yt = {}));
export { L as A2DPhysics, yt as A2DWebFramework, St as Options, pt as PhysicsOutput };
