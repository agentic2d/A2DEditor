import { A as I, c as b } from "./a2dframework-DRVXTDy6.js";
import { A as h } from "./aa2dmotion-DCvqBIr6.js";
const O = "FadeInTime", F = "FadeOutTime", B = "Parameters", M = "Id", T = "Value", w = "Blend", k = "Add", D = "Multiply", K = "Overwrite", S = 1;
class i extends h {
    static {
        this.DefaultAdditiveValue = 0;
    }
    static {
        this.DefaultMultiplyValue = 1;
    }
    static create(u, V) {
        const a = new i();
        return a.parse(u, V), a;
    }
    doUpdateParameters(u, V, a, n) {
        for (let d = 0; d < this._parameters.length; ++d) {
            const t = this._parameters[d];
            switch (t.blendType) {
                case l.Additive: {
                    u.addParameterValueById(t.parameterId, t.value, a);
                    break;
                }
                case l.Multiply: {
                    u.multiplyParameterValueById(t.parameterId, t.value, a);
                    break;
                }
                case l.Overwrite: {
                    u.setParameterValueById(t.parameterId, t.value, a);
                    break;
                }
            }
        }
    }
    calculateExpressionParameters(u, V, a, n, d, t) {
        if (!(a == null || n == null) && a.isAvailable())
            for (let m = 0; m < n.length; ++m) {
                const e = n[m];
                if (e.parameterId == null)
                    continue;
                const o = e.overwriteValue = u.getParameterValueById(e.parameterId), p = this.getExpressionParameters();
                let s = -1;
                for (let f = 0; f < p.length; ++f)
                    if (e.parameterId == p[f].parameterId) {
                        s = f;
                        break;
                    }
                if (s < 0) {
                    d == 0 ? (e.additiveValue = i.DefaultAdditiveValue, e.multiplyValue = i.DefaultMultiplyValue, e.overwriteValue = o) : (e.additiveValue = this.calculateValue(e.additiveValue, i.DefaultAdditiveValue, t), e.multiplyValue = this.calculateValue(e.multiplyValue, i.DefaultMultiplyValue, t), e.overwriteValue = this.calculateValue(e.overwriteValue, o, t));
                    continue;
                }
                const c = p[s].value;
                let v, y, g;
                switch (p[s].blendType) {
                    case l.Additive:
                        v = c, y = i.DefaultMultiplyValue, g = o;
                        break;
                    case l.Multiply:
                        v = i.DefaultAdditiveValue, y = c, g = o;
                        break;
                    case l.Overwrite:
                        v = i.DefaultAdditiveValue, y = i.DefaultMultiplyValue, g = c;
                        break;
                    default:
                        return;
                }
                d == 0 ? (e.additiveValue = v, e.multiplyValue = y, e.overwriteValue = g) : (e.additiveValue = e.additiveValue * (1 - t) + v * t, e.multiplyValue = e.multiplyValue * (1 - t) + y * t, e.overwriteValue = e.overwriteValue * (1 - t) + g * t);
            }
    }
    getExpressionParameters() {
        return this._parameters;
    }
    parse(u, V) {
        const a = I.create(u, V);
        if (!a)
            return;
        const n = a.getRoot();
        this.setFadeInTime(n.getValueByString(O).toFloat(S)), this.setFadeOutTime(n.getValueByString(F).toFloat(S));
        const d = n.getValueByString(B).getSize();
        let t = this._parameters.length;
        this._parameters.length += d;
        for (let m = 0; m < d; ++m) {
            const e = n.getValueByString(B).getValueByIndex(m), o = b.getIdManager().getId(e.getValueByString(M).getRawString()), p = e.getValueByString(T).toFloat();
            let s;
            e.getValueByString(w).isNull() || e.getValueByString(w).getString() == k ? s = l.Additive : e.getValueByString(w).getString() == D ? s = l.Multiply : e.getValueByString(w).getString() == K ? s = l.Overwrite : s = l.Additive;
            const c = new P();
            c.parameterId = o, c.blendType = s, c.value = p, this._parameters[t++] = c;
        }
        I.delete(a);
    }
    calculateValue(u, V, a) {
        return u * (1 - a) + V * a;
    }
    constructor() {
        super(), this._parameters = new Array();
    }
}
var l;
(function (r) {
    r[r.Additive = 0] = "Additive", r[r.Multiply = 1] = "Multiply", r[r.Overwrite = 2] = "Overwrite";
})(l || (l = {}));
class P {
}
var A;
(function (r) {
    r.A2DExpressionMotion = i, r.ExpressionBlendType = l, r.ExpressionParameter = P;
})(A || (A = {}));
export { i as A2DExpressionMotion, A as A2DWebFramework, l as ExpressionBlendType, P as ExpressionParameter };
