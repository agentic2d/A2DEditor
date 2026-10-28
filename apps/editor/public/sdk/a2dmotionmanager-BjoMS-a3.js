import { A as f } from "./aa2dmotion-DCvqBIr6.js";
class _ {
    constructor() {
        this._autoDelete = !1, this._motion = null, this._available = !0, this._finished = !1, this._started = !1, this._startTimeSeconds = -1, this._fadeInStartTimeSeconds = 0, this._endTimeSeconds = -1, this._stateTimeSeconds = 0, this._stateWeight = 0, this._lastEventCheckSeconds = 0, this._motionQueueEntryHandle = this, this._fadeOutSeconds = 0, this._isTriggeredFadeOut = !1;
    }
    release() {
        this._autoDelete && this._motion && f.delete(this._motion);
    }
    setFadeOut(t) {
        this._fadeOutSeconds = t, this._isTriggeredFadeOut = !0;
    }
    startFadeOut(t, e) {
        const i = e + t;
        this._isTriggeredFadeOut = !0, (this._endTimeSeconds < 0 || i < this._endTimeSeconds) && (this._endTimeSeconds = i);
    }
    isFinished() {
        return this._finished;
    }
    isStarted() {
        return this._started;
    }
    getStartTime() {
        return this._startTimeSeconds;
    }
    getFadeInStartTime() {
        return this._fadeInStartTimeSeconds;
    }
    getEndTime() {
        return this._endTimeSeconds;
    }
    setStartTime(t) {
        this._startTimeSeconds = t;
    }
    setFadeInStartTime(t) {
        this._fadeInStartTimeSeconds = t;
    }
    setEndTime(t) {
        this._endTimeSeconds = t;
    }
    setIsFinished(t) {
        this._finished = t;
    }
    setIsStarted(t) {
        this._started = t;
    }
    isAvailable() {
        return this._available;
    }
    setIsAvailable(t) {
        this._available = t;
    }
    setState(t, e) {
        this._stateTimeSeconds = t, this._stateWeight = e;
    }
    getStateTime() {
        return this._stateTimeSeconds;
    }
    getStateWeight() {
        return this._stateWeight;
    }
    getLastCheckEventSeconds() {
        return this._lastEventCheckSeconds;
    }
    setLastCheckEventSeconds(t) {
        this._lastEventCheckSeconds = t;
    }
    isTriggeredFadeOut() {
        return this._isTriggeredFadeOut;
    }
    getFadeOutSeconds() {
        return this._fadeOutSeconds;
    }
    getA2DMotion() {
        return this._motion;
    }
}
var h;
(function (o) {
    o.A2DMotionQueueEntry = _;
})(h || (h = {}));
class c {
    constructor() {
        this._userTimeSeconds = 0, this._eventCallBack = null, this._eventCustomData = null, this._motions = new Array();
    }
    release() {
        for (let t = 0; t < this._motions.length; ++t)
            this._motions[t] && (this._motions[t].release(), this._motions[t] = null);
        this._motions = null;
    }
    startMotion(t, e, i) {
        if (t == null)
            return m;
        let n = null;
        for (let s = 0; s < this._motions.length; ++s)
            n = this._motions[s], n?.setFadeOut(n._motion.getFadeOutTime());
        return n = new _(), n._autoDelete = e, n._motion = t, this._motions.push(n), n._motionQueueEntryHandle;
    }
    isFinished() {
        for (let t = 0; t < this._motions.length;) {
            let e = this._motions[t];
            if (e == null) {
                this._motions.splice(t, 1);
                continue;
            }
            if (e._motion == null) {
                e.release(), e = null, this._motions.splice(t, 1);
                continue;
            }
            if (e.isFinished())
                t++;
            else
                return !1;
        }
        return !0;
    }
    isFinishedByHandle(t) {
        for (let e = 0; e < this._motions.length; e++) {
            const i = this._motions[e];
            if (i != null && i._motionQueueEntryHandle == t && !i.isFinished())
                return !1;
        }
        return !0;
    }
    stopAllMotions() {
        for (let t = 0; t < this._motions.length; t++) {
            const e = this._motions[t];
            if (e == null) {
                this._motions.splice(t, 1);
                continue;
            }
            e.release(), this._motions.splice(t, 1);
        }
    }
    getA2DMotionQueueEntries() {
        return this._motions;
    }
    getA2DMotionQueueEntry(t) {
        for (let e = 0; e < this._motions.length; e++) {
            const i = this._motions[e];
            if (i != null && i._motionQueueEntryHandle == t)
                return i;
        }
        return null;
    }
    setEventCallback(t, e = null) {
        this._eventCallBack = t, this._eventCustomData = e;
    }
    doUpdateMotion(t, e) {
        let i = !1;
        for (let n = 0; n < this._motions.length;) {
            let s = this._motions[n];
            if (s == null) {
                this._motions.splice(n, 1);
                continue;
            }
            const r = s._motion;
            if (r == null) {
                s.release(), s = null, this._motions.splice(n, 1);
                continue;
            }
            r.updateParameters(t, s, e), i = !0;
            const a = r.getFiredEvent(s.getLastCheckEventSeconds() - s.getStartTime(), e - s.getStartTime());
            for (let u = 0; u < a.length; ++u)
                this._eventCallBack(this, a[u], this._eventCustomData);
            s.setLastCheckEventSeconds(e), s.isFinished() ? (s.release(), s = null, this._motions.splice(n, 1)) : (s.isTriggeredFadeOut() && s.startFadeOut(s.getFadeOutSeconds(), e), n++);
        }
        return i;
    }
}
const m = -1;
var l;
(function (o) {
    o.A2DMotionQueueManager = c, o.InvalidMotionQueueEntryHandleValue = m;
})(l || (l = {}));
class g extends c {
    constructor() {
        super(), this._currentPriority = 0, this._reservePriority = 0;
    }
    getCurrentPriority() {
        return this._currentPriority;
    }
    getReservePriority() {
        return this._reservePriority;
    }
    setReservePriority(t) {
        this._reservePriority = t;
    }
    startMotionPriority(t, e, i) {
        return i == this._reservePriority && (this._reservePriority = 0), this._currentPriority = i, super.startMotion(t, e);
    }
    updateMotion(t, e) {
        this._userTimeSeconds += e;
        const i = super.doUpdateMotion(t, this._userTimeSeconds);
        return this.isFinished() && (this._currentPriority = 0), i;
    }
    reserveMotion(t) {
        return t <= this._reservePriority || t <= this._currentPriority ? !1 : (this._reservePriority = t, !0);
    }
}
var d;
(function (o) {
    o.A2DMotionManager = g;
})(d || (d = {}));
export { g as A2DMotionManager, d as A2DWebFramework };
