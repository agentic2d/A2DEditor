import { A as P, c as G } from "./a2dframework-DRVXTDy6.js";
const m = 1e-3, f = 0.5, B = "FadeInTime", S = "Link", D = "Groups", A = "Id";
class x {
    static create(t, e) {
        const a = P.create(t, e);
        if (!a)
            return null;
        const i = new x(), n = a.getRoot();
        n.getValueByString(B).isNull() || (i._fadeTimeSeconds = n.getValueByString(B).toFloat(f), i._fadeTimeSeconds < 0 && (i._fadeTimeSeconds = f));
        const r = n.getValueByString(D), p = r.getSize();
        i._partGroupCounts.length = p;
        for (let s = 0; s < p; ++s) {
            const o = r.getValueByIndex(s), d = o.getSize();
            let c = 0;
            for (let l = 0; l < d; ++l) {
                const h = o.getValueByIndex(l), I = new u(), C = G.getIdManager().getId(h.getValueByString(A).getRawString());
                if (I.partId = C, !h.getValueByString(S).isNull()) {
                    const y = h.getValueByString(S), V = y.getSize();
                    for (let g = 0; g < V; ++g) {
                        const _ = new u(), w = G.getIdManager().getId(y.getValueByIndex(g).getString());
                        _.partId = w, I.link.push(_);
                    }
                }
                i._partGroups.push(I.clone()), ++c;
            }
            i._partGroupCounts[s] = c;
        }
        return P.delete(a), i;
    }
    static delete(t) {
    }
    updateParameters(t, e) {
        t != this._lastModel && this.reset(t), this._lastModel = t, e < 0 && (e = 0);
        let a = 0;
        for (let i = 0; i < this._partGroupCounts.length; i++) {
            const n = this._partGroupCounts[i];
            this.doFade(t, e, a, n), a += n;
        }
        this.copyPartOpacities(t);
    }
    reset(t) {
        let e = 0;
        for (let a = 0; a < this._partGroupCounts.length; ++a) {
            const i = this._partGroupCounts[a];
            for (let n = e; n < e + i; ++n) {
                this._partGroups[n].initialize(t);
                const r = this._partGroups[n].partIndex, p = this._partGroups[n].parameterIndex;
                if (!(r < 0)) {
                    t.setPartOpacityByIndex(r, n == e ? 1 : 0), t.setParameterValueByIndex(p, n == e ? 1 : 0);
                    for (let s = 0; s < this._partGroups[n].link.length; ++s)
                        this._partGroups[n].link[s].initialize(t);
                }
            }
            e += i;
        }
    }
    copyPartOpacities(t) {
        for (let e = 0; e < this._partGroups.length; ++e) {
            const a = this._partGroups[e];
            if (a.link.length == 0)
                continue;
            const i = this._partGroups[e].partIndex, n = t.getPartOpacityByIndex(i);
            for (let r = 0; r < a.link.length; ++r) {
                const s = a.link[r].partIndex;
                s < 0 || t.setPartOpacityByIndex(s, n);
            }
        }
    }
    doFade(t, e, a, i) {
        let n = -1, r = 1;
        const p = 0.5, s = 0.15;
        for (let o = a; o < a + i; ++o) {
            const d = this._partGroups[o].partIndex, c = this._partGroups[o].parameterIndex;
            if (t.getParameterValueByIndex(c) > m) {
                if (n >= 0)
                    break;
                if (n = o, this._fadeTimeSeconds == 0) {
                    r = 1;
                    continue;
                }
                r = t.getPartOpacityByIndex(d), r += e / this._fadeTimeSeconds, r > 1 && (r = 1);
            }
        }
        n < 0 && (n = 0, r = 1);
        for (let o = a; o < a + i; ++o) {
            const d = this._partGroups[o].partIndex;
            if (n == o)
                t.setPartOpacityByIndex(d, r);
            else {
                let c = t.getPartOpacityByIndex(d), l;
                r < p ? l = r * (p - 1) / p + 1 : l = (1 - r) * p / (1 - p), (1 - l) * (1 - r) > s && (l = 1 - s / (1 - r)), c > l && (c = l), t.setPartOpacityByIndex(d, c);
            }
        }
    }
    constructor() {
        this._fadeTimeSeconds = f, this._lastModel = null, this._partGroups = new Array(), this._partGroupCounts = new Array();
    }
}
class u {
    constructor(t) {
        if (this.parameterIndex = 0, this.partIndex = 0, this.link = new Array(), t != null) {
            this.partId = t.partId, this.link.length = t.link.length;
            for (let e = 0; e < t.link.length; e++)
                this.link[e] = t.link[e].clone();
        }
    }
    assignment(t) {
        this.partId = t.partId;
        let e = this.link.length;
        this.link.length += t.link.length;
        for (const a of t.link)
            this.link[e++] = a.clone();
        return this;
    }
    initialize(t) {
        this.parameterIndex = t.getParameterIndex(this.partId), this.partIndex = t.getPartIndex(this.partId), t.setParameterValueByIndex(this.parameterIndex, 1);
    }
    clone() {
        const t = new u();
        t.partId = this.partId, t.parameterIndex = this.parameterIndex, t.partIndex = this.partIndex, t.link = new Array(), t.link.length = this.link.length;
        for (let e = 0; e < this.link.length; e++)
            t.link[e] = this.link[e].clone();
        return t;
    }
}
var O;
(function (k) {
    k.A2DPose = x, k.PartData = u;
})(O || (O = {}));
export { x as A2DPose, O as A2DWebFramework, u as PartData };
