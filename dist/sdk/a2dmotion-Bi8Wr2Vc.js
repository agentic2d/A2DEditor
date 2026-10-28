import { A as w, a as H, b, c as A, d as nt, e as U, f as at } from "./a2dframework-DRVXTDy6.js";
import { A as P } from "./a2dmatrix44-81yCKhwz.js";
import { u as V } from "./a2darrayutils-CwBGtPUZ.js";
import { A as st } from "./aa2dmotion-DCvqBIr6.js";
var p;
(function (e) {
    e[e.A2DMotionCurveTarget_Model = 0] = "A2DMotionCurveTarget_Model", e[e.A2DMotionCurveTarget_Parameter = 1] = "A2DMotionCurveTarget_Parameter", e[e.A2DMotionCurveTarget_PartOpacity = 2] = "A2DMotionCurveTarget_PartOpacity";
})(p || (p = {}));
var m;
(function (e) {
    e[e.A2DMotionSegmentType_Linear = 0] = "A2DMotionSegmentType_Linear", e[e.A2DMotionSegmentType_Bezier = 1] = "A2DMotionSegmentType_Bezier", e[e.A2DMotionSegmentType_Stepped = 2] = "A2DMotionSegmentType_Stepped", e[e.A2DMotionSegmentType_InverseStepped = 3] = "A2DMotionSegmentType_InverseStepped";
})(m || (m = {}));
class F {
    constructor() {
        this.time = 0, this.value = 0;
    }
}
class K {
    constructor() {
        this.evaluate = null, this.basePointIndex = 0, this.segmentType = 0;
    }
}
class Y {
    constructor() {
        this.type = p.A2DMotionCurveTarget_Model, this.segmentCount = 0, this.baseSegmentIndex = 0, this.fadeInTime = 0, this.fadeOutTime = 0;
    }
}
class Z {
    constructor() {
        this.fireTime = 0;
    }
}
class W {
    constructor() {
        this.duration = 0, this.loop = !1, this.curveCount = 0, this.eventCount = 0, this.fps = 0, this.curves = new Array(), this.segments = new Array(), this.points = new Array(), this.events = new Array();
    }
}
var X;
(function (e) {
    e.A2DMotionCurve = Y, e.A2DMotionCurveTarget = p, e.A2DMotionData = W, e.A2DMotionEvent = Z, e.A2DMotionPoint = F, e.A2DMotionSegment = K, e.A2DMotionSegmentType = m;
})(X || (X = {}));
const v = "Meta", rt = "Duration", ut = "Loop", gt = "AreBeziersRestricted", lt = "CurveCount", mt = "Fps", ct = "TotalSegmentCount", ht = "TotalPointCount", C = "Curves", dt = "Target", _t = "Id", O = "FadeInTime", x = "FadeOutTime", J = "Segments", $ = "UserData", vt = "UserDataCount", pt = "TotalUserDataSize", ft = "Time", St = "Value";
class Q {
    constructor(t, o) {
        this._json = w.create(t, o);
    }
    release() {
        w.delete(this._json);
    }
    getMotionDuration() {
        return this._json.getRoot().getValueByString(v).getValueByString(rt).toFloat();
    }
    isMotionLoop() {
        return this._json.getRoot().getValueByString(v).getValueByString(ut).toBoolean();
    }
    hasConsistency() {
        let t = !0;
        if (!this._json || !this._json.getRoot())
            return !1;
        const o = this._json.getRoot().getValueByString(C).getVector().length;
        let s = 0, i = 0;
        for (let l = 0; l < o; ++l)
            for (let n = 0; n < this.getMotionCurveSegmentCount(l);) {
                switch (n == 0 && (i += 1, n += 2), this.getMotionCurveSegment(l, n)) {
                    case m.A2DMotionSegmentType_Linear:
                        i += 1, n += 3;
                        break;
                    case m.A2DMotionSegmentType_Bezier:
                        i += 3, n += 7;
                        break;
                    case m.A2DMotionSegmentType_Stepped:
                        i += 1, n += 3;
                        break;
                    case m.A2DMotionSegmentType_InverseStepped:
                        i += 1, n += 3;
                        break;
                    default:
                        H(0);
                        break;
                }
                ++s;
            }
        return o != this.getMotionCurveCount() && (b("The number of curves does not match the metadata."), t = !1), s != this.getMotionTotalSegmentCount() && (b("The number of segment does not match the metadata."), t = !1), i != this.getMotionTotalPointCount() && (b("The number of point does not match the metadata."), t = !1), t;
    }
    getEvaluationOptionFlag(t) {
        return L.EvaluationOptionFlag_AreBeziersRistricted == t ? this._json.getRoot().getValueByString(v).getValueByString(gt).toBoolean() : !1;
    }
    getMotionCurveCount() {
        return this._json.getRoot().getValueByString(v).getValueByString(lt).toInt();
    }
    getMotionFps() {
        return this._json.getRoot().getValueByString(v).getValueByString(mt).toFloat();
    }
    getMotionTotalSegmentCount() {
        return this._json.getRoot().getValueByString(v).getValueByString(ct).toInt();
    }
    getMotionTotalPointCount() {
        return this._json.getRoot().getValueByString(v).getValueByString(ht).toInt();
    }
    isExistMotionFadeInTime() {
        return !this._json.getRoot().getValueByString(v).getValueByString(O).isNull();
    }
    isExistMotionFadeOutTime() {
        return !this._json.getRoot().getValueByString(v).getValueByString(x).isNull();
    }
    getMotionFadeInTime() {
        return this._json.getRoot().getValueByString(v).getValueByString(O).toFloat();
    }
    getMotionFadeOutTime() {
        return this._json.getRoot().getValueByString(v).getValueByString(x).toFloat();
    }
    getMotionCurveTarget(t) {
        return this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(dt).getRawString();
    }
    getMotionCurveId(t) {
        return A.getIdManager().getId(this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(_t).getRawString());
    }
    isExistMotionCurveFadeInTime(t) {
        return !this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(O).isNull();
    }
    isExistMotionCurveFadeOutTime(t) {
        return !this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(x).isNull();
    }
    getMotionCurveFadeInTime(t) {
        return this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(O).toFloat();
    }
    getMotionCurveFadeOutTime(t) {
        return this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(x).toFloat();
    }
    getMotionCurveSegmentCount(t) {
        return this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(J).getVector().length;
    }
    getMotionCurveSegment(t, o) {
        return this._json.getRoot().getValueByString(C).getValueByIndex(t).getValueByString(J).getValueByIndex(o).toFloat();
    }
    getEventCount() {
        return this._json.getRoot().getValueByString(v).getValueByString(vt).toInt();
    }
    getTotalEventValueSize() {
        return this._json.getRoot().getValueByString(v).getValueByString(pt).toInt();
    }
    getEventTime(t) {
        return this._json.getRoot().getValueByString($).getValueByIndex(t).getValueByString(ft).toFloat();
    }
    getEventValue(t) {
        return this._json.getRoot().getValueByString($).getValueByIndex(t).getValueByString(St).getRawString();
    }
}
var L;
(function (e) {
    e[e.EvaluationOptionFlag_AreBeziersRistricted = 0] = "EvaluationOptionFlag_AreBeziersRistricted";
})(L || (L = {}));
var q;
(function (e) {
    e.A2DMotionJson = Q;
})(q || (q = {}));
const yt = "EyeBlink", Mt = "LipSync", Dt = "Model", Ct = "Parameter", It = "PartOpacity", E = "Opacity", Tt = !1;
function f(e, t, o) {
    const s = new F();
    return s.time = e.time + (t.time - e.time) * o, s.value = e.value + (t.value - e.value) * o, s;
}
function tt(e, t) {
    let o = (t - e[0].time) / (e[1].time - e[0].time);
    return o < 0 && (o = 0), e[0].value + (e[1].value - e[0].value) * o;
}
function Bt(e, t) {
    let o = (t - e[0].time) / (e[3].time - e[0].time);
    o < 0 && (o = 0);
    const s = f(e[0], e[1], o), i = f(e[1], e[2], o), l = f(e[2], e[3], o), n = f(s, i, o), r = f(i, l, o);
    return f(n, r, o).value;
}
function Vt(e, t) {
    const o = t, s = e[0].time, i = e[3].time, l = e[1].time, n = e[2].time, r = i - 3 * n + 3 * l - s, a = 3 * n - 6 * l + 3 * s, u = 3 * l - 3 * s, S = s - o, M = P.cardanoAlgorithmForBezier(r, a, u, S), R = f(e[0], e[1], M), _ = f(e[1], e[2], M), g = f(e[2], e[3], M), y = f(R, _, M), I = f(_, g, M);
    return f(y, I, M).value;
}
function et(e, t) {
    return e[0].value;
}
function it(e, t) {
    return e[1].value;
}
function z(e, t, o, s, i) {
    const l = e.curves[t];
    let n = -1;
    const r = l.baseSegmentIndex + l.segmentCount;
    let a = 0;
    for (let S = l.baseSegmentIndex; S < r; ++S)
        if (a = e.segments[S].basePointIndex + (e.segments[S].segmentType == m.A2DMotionSegmentType_Bezier ? 3 : 1), e.points[a].time > o) {
            n = S;
            break;
        }
    if (n == -1)
        return s && o < i ? At(e, r - 1, e.segments[l.baseSegmentIndex].basePointIndex, a, o, i) : e.points[a].value;
    const u = e.segments[n];
    return u.evaluate(e.points.slice(u.basePointIndex), o);
}
function At(e, t, o, s, i, l) {
    const n = [
        new F(),
        new F()
    ];
    {
        const r = e.points[s];
        n[0].time = r.time, n[0].value = r.value;
    }
    {
        const r = e.points[o];
        n[1].time = l, n[1].value = r.value;
    }
    switch (e.segments[t].segmentType) {
        case m.A2DMotionSegmentType_Linear:
        case m.A2DMotionSegmentType_Bezier:
        default:
            return tt(n, i);
        case m.A2DMotionSegmentType_Stepped:
            return et(n);
        case m.A2DMotionSegmentType_InverseStepped:
            return it(n);
    }
}
var T;
(function (e) {
    e[e.MotionBehavior_V1 = 0] = "MotionBehavior_V1", e[e.MotionBehavior_V2 = 1] = "MotionBehavior_V2";
})(T || (T = {}));
class N extends st {
    static create(t, o, s, i, l = !1) {
        const n = new N();
        if (n.parse(t, o, l), n._motionData)
            n._sourceFrameRate = n._motionData.fps, n._loopDurationSeconds = n._motionData.duration, n._onFinishedMotion = s, n._onBeganMotion = i;
        else
            return nt(n), null;
        return n;
    }
    doUpdateParameters(t, o, s, i) {
        this._modelCurveIdEyeBlink == null && (this._modelCurveIdEyeBlink = A.getIdManager().getId(yt)), this._modelCurveIdLipSync == null && (this._modelCurveIdLipSync = A.getIdManager().getId(Mt)), this._modelCurveIdOpacity == null && (this._modelCurveIdOpacity = A.getIdManager().getId(E)), this._motionBehavior === T.MotionBehavior_V2 && this._previousLoopState !== this._isLoop && (this.adjustEndTime(i), this._previousLoopState = this._isLoop);
        let l = o - i.getStartTime();
        l < 0 && (l = 0);
        let n = Number.MAX_VALUE, r = Number.MAX_VALUE;
        const a = 64;
        let u = 0, S = 0;
        this._eyeBlinkParameterIds.length > a && U("too many eye blink targets : {0}", this._eyeBlinkParameterIds.length), this._lipSyncParameterIds.length > a && U("too many lip sync targets : {0}", this._lipSyncParameterIds.length);
        const M = this._fadeInSeconds <= 0 ? 1 : P.getEasingSine((o - i.getFadeInStartTime()) / this._fadeInSeconds), R = this._fadeOutSeconds <= 0 || i.getEndTime() < 0 ? 1 : P.getEasingSine((i.getEndTime() - o) / this._fadeOutSeconds);
        let _, g, y, I = l, B = this._motionData.duration;
        const j = this._motionBehavior === T.MotionBehavior_V2 && this._isLoop;
        if (this._isLoop)
            for (this._motionBehavior === T.MotionBehavior_V2 && (B += 1 / this._motionData.fps); I > B;)
                I -= B;
        const h = this._motionData.curves;
        for (g = 0; g < this._motionData.curveCount && h[g].type == p.A2DMotionCurveTarget_Model; ++g)
            _ = z(this._motionData, g, I, j, B), h[g].id == this._modelCurveIdEyeBlink ? r = _ : h[g].id == this._modelCurveIdLipSync ? n = _ : h[g].id == this._modelCurveIdOpacity && (this._modelOpacity = _, t.setModelOapcity(this.getModelOpacityValue()));
        for (; g < this._motionData.curveCount && h[g].type == p.A2DMotionCurveTarget_Parameter; ++g) {
            if (y = t.getParameterIndex(h[g].id), y == -1)
                continue;
            const d = t.getParameterValueByIndex(y);
            if (_ = z(this._motionData, g, I, j, B), r != Number.MAX_VALUE) {
                for (let c = 0; c < this._eyeBlinkParameterIds.length && c < a; ++c)
                    if (this._eyeBlinkParameterIds[c] == h[g].id) {
                        _ *= r, S |= 1 << c;
                        break;
                    }
            }
            if (n != Number.MAX_VALUE) {
                for (let c = 0; c < this._lipSyncParameterIds.length && c < a; ++c)
                    if (this._lipSyncParameterIds[c] == h[g].id) {
                        _ += n, u |= 1 << c;
                        break;
                    }
            }
            t.isRepeat(y) && (_ = t.getParameterRepeatValue(y, _));
            let D;
            if (h[g].fadeInTime < 0 && h[g].fadeOutTime < 0)
                D = d + (_ - d) * s;
            else {
                let c, k;
                h[g].fadeInTime < 0 ? c = M : c = h[g].fadeInTime == 0 ? 1 : P.getEasingSine((o - i.getFadeInStartTime()) / h[g].fadeInTime), h[g].fadeOutTime < 0 ? k = R : k = h[g].fadeOutTime == 0 || i.getEndTime() < 0 ? 1 : P.getEasingSine((i.getEndTime() - o) / h[g].fadeOutTime);
                const ot = this._weight * c * k;
                D = d + (_ - d) * ot;
            }
            t.setParameterValueByIndex(y, D, 1);
        }
        {
            if (r != Number.MAX_VALUE)
                for (let d = 0; d < this._eyeBlinkParameterIds.length && d < a; ++d) {
                    const D = t.getParameterValueById(this._eyeBlinkParameterIds[d]);
                    if (S >> d & 1)
                        continue;
                    const c = D + (r - D) * s;
                    t.setParameterValueById(this._eyeBlinkParameterIds[d], c);
                }
            if (n != Number.MAX_VALUE)
                for (let d = 0; d < this._lipSyncParameterIds.length && d < a; ++d) {
                    const D = t.getParameterValueById(this._lipSyncParameterIds[d]);
                    if (u >> d & 1)
                        continue;
                    const c = D + (n - D) * s;
                    t.setParameterValueById(this._lipSyncParameterIds[d], c);
                }
        }
        for (; g < this._motionData.curveCount && h[g].type == p.A2DMotionCurveTarget_PartOpacity; ++g)
            y = t.getParameterIndex(h[g].id), y != -1 && (_ = z(this._motionData, g, I, j, B), t.setParameterValueByIndex(y, _));
        l >= B && (this._isLoop ? this.updateForNextLoop(i, o, I) : (this._onFinishedMotion && this._onFinishedMotion(this), i.setIsFinished(!0))), this._lastWeight = s;
    }
    setMotionBehavior(t) {
        this._motionBehavior = t;
    }
    getMotionBehavior() {
        return this._motionBehavior;
    }
    getDuration() {
        return this._isLoop ? -1 : this._loopDurationSeconds;
    }
    getLoopDuration() {
        return this._loopDurationSeconds;
    }
    setParameterFadeInTime(t, o) {
        const s = this._motionData.curves;
        for (let i = 0; i < this._motionData.curveCount; ++i)
            if (t == s[i].id) {
                s[i].fadeInTime = o;
                return;
            }
    }
    setParameterFadeOutTime(t, o) {
        const s = this._motionData.curves;
        for (let i = 0; i < this._motionData.curveCount; ++i)
            if (t == s[i].id) {
                s[i].fadeOutTime = o;
                return;
            }
    }
    getParameterFadeInTime(t) {
        const o = this._motionData.curves;
        for (let s = 0; s < this._motionData.curveCount; ++s)
            if (t == o[s].id)
                return o[s].fadeInTime;
        return -1;
    }
    getParameterFadeOutTime(t) {
        const o = this._motionData.curves;
        for (let s = 0; s < this._motionData.curveCount; ++s)
            if (t == o[s].id)
                return o[s].fadeOutTime;
        return -1;
    }
    setEffectIds(t, o) {
        this._eyeBlinkParameterIds = t, this._lipSyncParameterIds = o;
    }
    constructor() {
        super(), this._motionBehavior = T.MotionBehavior_V2, this._sourceFrameRate = 30, this._loopDurationSeconds = -1, this._isLoop = !1, this._isLoopFadeIn = !0, this._lastWeight = 0, this._motionData = null, this._modelCurveIdEyeBlink = null, this._modelCurveIdLipSync = null, this._modelCurveIdOpacity = null, this._eyeBlinkParameterIds = null, this._lipSyncParameterIds = null, this._modelOpacity = 1, this._debugMode = !1;
    }
    release() {
        this._motionData = void 0, this._motionData = null;
    }
    updateForNextLoop(t, o, s) {
        switch (this._motionBehavior) {
            case T.MotionBehavior_V2:
            default:
                t.setStartTime(o - s), this._isLoopFadeIn && t.setFadeInStartTime(o - s), this._onFinishedMotion != null && this._onFinishedMotion(this);
                break;
            case T.MotionBehavior_V1:
                t.setStartTime(o), this._isLoopFadeIn && t.setFadeInStartTime(o);
                break;
        }
    }
    parse(t, o, s = !1) {
        let i = new Q(t, o);
        if (!i) {
            i.release(), i = void 0;
            return;
        }
        if (s && !i.hasConsistency()) {
            i.release(), at("Inconsistent motion3.json.");
            return;
        }
        this._motionData = new W(), this._motionData.duration = i.getMotionDuration(), this._motionData.loop = i.isMotionLoop(), this._motionData.curveCount = i.getMotionCurveCount(), this._motionData.fps = i.getMotionFps(), this._motionData.eventCount = i.getEventCount();
        const l = i.getEvaluationOptionFlag(L.EvaluationOptionFlag_AreBeziersRistricted);
        i.isExistMotionFadeInTime() ? this._fadeInSeconds = i.getMotionFadeInTime() < 0 ? 1 : i.getMotionFadeInTime() : this._fadeInSeconds = 1, i.isExistMotionFadeOutTime() ? this._fadeOutSeconds = i.getMotionFadeOutTime() < 0 ? 1 : i.getMotionFadeOutTime() : this._fadeOutSeconds = 1, V(this._motionData.curves, this._motionData.curveCount, Y, !0), V(this._motionData.segments, i.getMotionTotalSegmentCount(), K, !0), V(this._motionData.points, i.getMotionTotalPointCount(), F, !0), V(this._motionData.events, this._motionData.eventCount, Z, !0);
        let n = 0, r = 0;
        for (let a = 0; a < this._motionData.curveCount; ++a) {
            i.getMotionCurveTarget(a) == Dt ? this._motionData.curves[a].type = p.A2DMotionCurveTarget_Model : i.getMotionCurveTarget(a) == Ct ? this._motionData.curves[a].type = p.A2DMotionCurveTarget_Parameter : i.getMotionCurveTarget(a) == It ? this._motionData.curves[a].type = p.A2DMotionCurveTarget_PartOpacity : b('Warning : Unable to get segment type from Curve! The number of "CurveCount" may be incorrect!'), this._motionData.curves[a].id = i.getMotionCurveId(a), this._motionData.curves[a].baseSegmentIndex = r, this._motionData.curves[a].fadeInTime = i.isExistMotionCurveFadeInTime(a) ? i.getMotionCurveFadeInTime(a) : -1, this._motionData.curves[a].fadeOutTime = i.isExistMotionCurveFadeOutTime(a) ? i.getMotionCurveFadeOutTime(a) : -1;
            for (let u = 0; u < i.getMotionCurveSegmentCount(a);) {
                switch (u == 0 ? (this._motionData.segments[r].basePointIndex = n, this._motionData.points[n].time = i.getMotionCurveSegment(a, u), this._motionData.points[n].value = i.getMotionCurveSegment(a, u + 1), n += 1, u += 2) : this._motionData.segments[r].basePointIndex = n - 1, i.getMotionCurveSegment(a, u)) {
                    case m.A2DMotionSegmentType_Linear: {
                        this._motionData.segments[r].segmentType = m.A2DMotionSegmentType_Linear, this._motionData.segments[r].evaluate = tt, this._motionData.points[n].time = i.getMotionCurveSegment(a, u + 1), this._motionData.points[n].value = i.getMotionCurveSegment(a, u + 2), n += 1, u += 3;
                        break;
                    }
                    case m.A2DMotionSegmentType_Bezier: {
                        this._motionData.segments[r].segmentType = m.A2DMotionSegmentType_Bezier, l || Tt ? this._motionData.segments[r].evaluate = Bt : this._motionData.segments[r].evaluate = Vt, this._motionData.points[n].time = i.getMotionCurveSegment(a, u + 1), this._motionData.points[n].value = i.getMotionCurveSegment(a, u + 2), this._motionData.points[n + 1].time = i.getMotionCurveSegment(a, u + 3), this._motionData.points[n + 1].value = i.getMotionCurveSegment(a, u + 4), this._motionData.points[n + 2].time = i.getMotionCurveSegment(a, u + 5), this._motionData.points[n + 2].value = i.getMotionCurveSegment(a, u + 6), n += 3, u += 7;
                        break;
                    }
                    case m.A2DMotionSegmentType_Stepped: {
                        this._motionData.segments[r].segmentType = m.A2DMotionSegmentType_Stepped, this._motionData.segments[r].evaluate = et, this._motionData.points[n].time = i.getMotionCurveSegment(a, u + 1), this._motionData.points[n].value = i.getMotionCurveSegment(a, u + 2), n += 1, u += 3;
                        break;
                    }
                    case m.A2DMotionSegmentType_InverseStepped: {
                        this._motionData.segments[r].segmentType = m.A2DMotionSegmentType_InverseStepped, this._motionData.segments[r].evaluate = it, this._motionData.points[n].time = i.getMotionCurveSegment(a, u + 1), this._motionData.points[n].value = i.getMotionCurveSegment(a, u + 2), n += 1, u += 3;
                        break;
                    }
                    default: {
                        H(0);
                        break;
                    }
                }
                ++this._motionData.curves[a].segmentCount, ++r;
            }
        }
        for (let a = 0; a < i.getEventCount(); ++a)
            this._motionData.events[a].fireTime = i.getEventTime(a), this._motionData.events[a].value = i.getEventValue(a);
        i.release(), i = void 0, i = null;
    }
    getFiredEvent(t, o) {
        V(this._firedEventValues, 0);
        for (let s = 0; s < this._motionData.eventCount; ++s)
            this._motionData.events[s].fireTime > t && this._motionData.events[s].fireTime <= o && this._firedEventValues.push(this._motionData.events[s].value);
        return this._firedEventValues;
    }
    isExistModelOpacity() {
        for (let t = 0; t < this._motionData.curveCount; t++) {
            const o = this._motionData.curves[t];
            if (o.type == p.A2DMotionCurveTarget_Model && o.id.getString().localeCompare(E) == 0)
                return !0;
        }
        return !1;
    }
    getModelOpacityIndex() {
        if (this.isExistModelOpacity())
            for (let t = 0; t < this._motionData.curveCount; t++) {
                const o = this._motionData.curves[t];
                if (o.type == p.A2DMotionCurveTarget_Model && o.id.getString().localeCompare(E) == 0)
                    return t;
            }
        return -1;
    }
    getModelOpacityId(t) {
        if (t != -1) {
            const o = this._motionData.curves[t];
            if (o.type == p.A2DMotionCurveTarget_Model && o.id.getString().localeCompare(E) == 0)
                return A.getIdManager().getId(o.id.getString());
        }
        return null;
    }
    getModelOpacityValue() {
        return this._modelOpacity;
    }
    setDebugMode(t) {
        this._debugMode = t;
    }
}
var G;
(function (e) {
    e.A2DMotion = N;
})(G || (G = {}));
export { N as A2DMotion, G as A2DWebFramework, T as MotionBehavior };
