import { A as d } from "./a2dmatrix44-81yCKhwz.js";
import { g as h, L as r, a as g } from "./a2dframework-DRVXTDy6.js";
class _ {
    static delete(e) {
        e.release(), e = null;
    }
    constructor() {
        this.setBeganMotionHandler = (e) => this._onBeganMotion = e, this.getBeganMotionHandler = () => this._onBeganMotion, this.setFinishedMotionHandler = (e) => this._onFinishedMotion = e, this.getFinishedMotionHandler = () => this._onFinishedMotion, this._fadeInSeconds = -1, this._fadeOutSeconds = -1, this._weight = 1, this._offsetSeconds = 0, this._isLoop = !1, this._isLoopFadeIn = !0, this._previousLoopState = this._isLoop, this._firedEventValues = new Array();
    }
    release() {
        this._weight = 0;
    }
    updateParameters(e, t, i) {
        if (!t.isAvailable() || t.isFinished())
            return;
        this.setupMotionQueueEntry(t, i);
        const s = this.updateFadeWeight(t, i);
        this.doUpdateParameters(e, i, s, t), t.getEndTime() > 0 && t.getEndTime() < i && t.setIsFinished(!0);
    }
    setupMotionQueueEntry(e, t) {
        e == null || e.isStarted() || e.isAvailable() && (e.setIsStarted(!0), e.setStartTime(t - this._offsetSeconds), e.setFadeInStartTime(t), e.getEndTime() < 0 && this.adjustEndTime(e), e._motion._onBeganMotion && e._motion._onBeganMotion(e._motion));
    }
    updateFadeWeight(e, t) {
        e == null && h.print(r.LogLevel_Error, "motionQueueEntry is null.");
        let i = this._weight;
        const s = this._fadeInSeconds == 0 ? 1 : d.getEasingSine((t - e.getFadeInStartTime()) / this._fadeInSeconds), o = this._fadeOutSeconds == 0 || e.getEndTime() < 0 ? 1 : d.getEasingSine((e.getEndTime() - t) / this._fadeOutSeconds);
        return i = i * s * o, e.setState(t, i), g(0 <= i && i <= 1), i;
    }
    setFadeInTime(e) {
        this._fadeInSeconds = e;
    }
    setFadeOutTime(e) {
        this._fadeOutSeconds = e;
    }
    getFadeOutTime() {
        return this._fadeOutSeconds;
    }
    getFadeInTime() {
        return this._fadeInSeconds;
    }
    setWeight(e) {
        this._weight = e;
    }
    getWeight() {
        return this._weight;
    }
    getDuration() {
        return -1;
    }
    getLoopDuration() {
        return -1;
    }
    setOffsetTime(e) {
        this._offsetSeconds = e;
    }
    setLoop(e) {
        this._isLoop = e;
    }
    getLoop() {
        return this._isLoop;
    }
    setLoopFadeIn(e) {
        this._isLoopFadeIn = e;
    }
    getLoopFadeIn() {
        return this._isLoopFadeIn;
    }
    getFiredEvent(e, t) {
        return this._firedEventValues;
    }
    isExistModelOpacity() {
        return !1;
    }
    getModelOpacityIndex() {
        return -1;
    }
    getModelOpacityId(e) {
        return null;
    }
    getModelOpacityValue() {
        return 1;
    }
    adjustEndTime(e) {
        const t = this.getDuration(), i = t <= 0 ? -1 : e.getStartTime() + t;
        e.setEndTime(i);
    }
}
var n;
(function (a) {
    a.AA2DMotion = _;
})(n || (n = {}));
export { _ as A };
