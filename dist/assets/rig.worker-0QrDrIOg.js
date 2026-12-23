(function () {
    "use strict";
    const Nt = Math.fround;
    class af {
        constructor(i, s, h) {
            if (this.angleDegrees = i, this.pivotX = s, this.pivotY = h, ![i, s, h].every(Number.isFinite))
                throw new RangeError("Head coordinate space requires finite anatomy");
            const o = Nt(Nt(i * Nt(Math.PI)) / 180);
            this.cosine = Nt(Math.cos(o)), this.sine = Nt(Math.sin(o));
        }
        angleDegrees;
        pivotX;
        pivotY;
        cosine;
        sine;
        toAligned(i, s) { const h = Nt(i - this.pivotX), o = Nt(s - this.pivotY); return [Nt(Nt(this.pivotX + Nt(this.cosine * h)) + Nt(this.sine * o)), Nt(Nt(this.pivotY - Nt(this.sine * h)) + Nt(this.cosine * o))]; }
        toCanvas(i, s) { const h = Nt(i - this.pivotX), o = Nt(s - this.pivotY); return [Nt(Nt(this.pivotX + Nt(this.cosine * h)) - Nt(this.sine * o)), Nt(Nt(this.pivotY + Nt(this.sine * h)) + Nt(this.cosine * o))]; }
        boundsToAligned(i) { const s = [[i.left, i.top], [i.right, i.top], [i.right, i.bottom], [i.left, i.bottom]].map(([h, o]) => this.toAligned(h, o)); return { left: Math.min(...s.map(h => h[0])), top: Math.min(...s.map(h => h[1])), right: Math.max(...s.map(h => h[0])), bottom: Math.max(...s.map(h => h[1])) }; }
    }
    const Bo = n => [(n.left + n.right) / 2, (n.top + n.bottom) / 2];
    function $o(n) {
        if (!n.length)
            throw new RangeError("Missing anatomical bounds");
        const i = { left: Math.min(...n.map(s => s.bounds.left)), top: Math.min(...n.map(s => s.bounds.top)), right: Math.max(...n.map(s => s.bounds.right)), bottom: Math.max(...n.map(s => s.bounds.bottom)) };
        if (!Object.values(i).every(Number.isFinite) || i.right <= i.left || i.bottom <= i.top)
            throw new RangeError("Degenerate anatomical bounds");
        return i;
    }
    function el(n) {
        const i = n.filter(g => g.role === "FACE"), s = $o(i), h = Bo(s), o = Math.fround, l = n.filter(g => (g.opaquePixels ?? 1) > 0), d = g => { const w = Math.max(1, o(g.reduce((m, p) => m + (p.opaquePixels ?? 1), 0))); return [0, 1].map(m => o(o(g.reduce((p, A) => { const M = m === 0 ? A.centroidX ?? Bo(A.bounds)[0] : A.centroidY ?? Bo(A.bounds)[1]; return p + o(M * (A.opaquePixels ?? 1)); }, 0)) / w)); }, u = o(s.right - s.left), $ = [];
        for (const [g, w] of [["EYEWHITE", 6], ["IRIDES", 5], ["EYELASH", 4], ["EYEBROW", 3], ["CLOSED_EYE", 2], ["EAR", 1]]) {
            const m = l.filter(B => B.role === g);
            if (m.length < 2)
                continue;
            const p = m.filter(B => B.side && B.side !== "NONE"), A = p.filter(B => B.side === "LEFT"), M = p.filter(B => B.side === "RIGHT");
            let z;
            if (A.length && M.length)
                z = [d(A), d(M)];
            else {
                if (p.length)
                    continue;
                {
                    const B = m.map(V => [V.centroidX ?? Bo(V.bounds)[0], V.centroidY ?? Bo(V.bounds)[1]]).sort((V, J) => V[0] - J[0]);
                    z = [B[0], B.at(-1)];
                }
            }
            z.sort((B, V) => B[0] - V[0]);
            const _e = o(z[1][0] - z[0][0]);
            if (_e < o(u * o(.08)))
                continue;
            const Q = o(Math.atan2(o(z[1][1] - z[0][1]), _e) * 180 / Math.PI);
            Math.abs(Q) > 45 || $.push({ degrees: Q, weight: o(w * Math.max(.2, Math.min(1, o(_e / Math.max(u, 1))))) });
        }
        if (!$.length) {
            const g = l.filter(m => ["EYEWHITE", "IRIDES", "EYELASH", "CLOSED_EYE", "EYEBROW"].includes(m.role)), w = l.filter(m => ["MOUTH", "TEETH", "TONGUE", "NOSE"].includes(m.role));
            if (g.length && w.length) {
                const m = d(g), p = d(w), A = o(p[1] - m[1]);
                if (A >= o(o(s.bottom - s.top) * o(.08))) {
                    const M = o(Math.atan2(-o(p[0] - m[0]), A) * 180 / Math.PI);
                    Math.abs(M) <= 45 && $.push({ degrees: M, weight: 1 });
                }
            }
        }
        let f = 0;
        if ($.length) {
            $.sort((A, M) => A.degrees - M.degrees);
            const g = o(o($.reduce((A, M) => A + M.weight, 0)) * .5);
            let w = 0;
            const m = $.find(A => (w = o(w + A.weight), w >= g)).degrees, p = $.filter(A => Math.abs(o(A.degrees - m)) <= 12);
            f = o(o(p.reduce((A, M) => A + o(M.degrees * M.weight), 0)) / Math.max(o(1e-4), o(p.reduce((A, M) => A + M.weight, 0)))), Math.abs(f) < .25 && (f = 0), f = Math.max(-45, Math.min(45, f));
        }
        return new af(Math.max(-45, Math.min(45, f)), ...h);
    }
    function nf(n) {
        const i = n.filter(s => s.role === "TOPWEAR");
        if (!i.length)
            throw new RangeError("Body rig requires semantic TOPWEAR torso anatomy");
        return $o(i);
    }
    const { abs: Os, max: qs, sign: B_, tanh: rl } = Math, Fa = (n, i, s) => Math.max(i, Math.min(s, n));
    class Xi {
        constructor(i, s, h, o) { this.left = i, this.top = s, this.right = h, this.bottom = o; }
        left;
        top;
        right;
        bottom;
        get width() { return this.right - this.left; }
        get height() { return this.bottom - this.top; }
        get centerX() { return (this.left + this.right) / 2; }
        get centerY() { return (this.top + this.bottom) / 2; }
        static from(i) { return new Xi(i.left, i.top, i.right, i.bottom); }
    }
    const sf = { faceTurn: 11.2, faceTurnBase: 2, faceTilt: 6.2, faceLift: 1.8, faceArch: 4, faceCorner: 100, faceOutsideFollow: 1.8, yawEase: 32, pitchEase: 22, featurePlane: 5, headShellTurn: .9, headShellCrown: .4, headShellTilt: .8, faceContour: 1.8, faceLeanDown: 12, faceLeanUp: 8, displacementShift: 5.5, displacementNarrow: 15, displacementTilt: 5, displacementTwist: 3, eyeFarShrink: 8.5, eyeNearGrow: 1.2, eyeShift: 2, eyeTilt: 8, eyeLidCurve: 3, eyeTiltStretch: 7, irisShift: 5.5, irisKeepWidth: 5, irisTilt: 3.5, gazeX: 10, gazeY: 8.5, blinkDepth: 38, blinkCorner: 34, eyelashSquash: 88, irisJellyStretch: 11, irisJellySquash: 4.5, browLift: 12, browFarShrink: 10.5, browNearGrow: 1.8, browShift: 1.8, browTilt: 10.5, mouthSmile: 10.5, mouthSmileBase: 1.8, mouthFormWiden: 7, mouthClosedNarrow: 8, mouthSeam: 48, teethFade: 15, mouthShift: 5.8, mouthCornerLag: 8.5, mouthNearLag: 3.5, mouthTurnArch: 6, mouthTilt: 13, noseShift: 10.5, noseTilt: 10, earFade: 48, earFarShrink: 28, earShift: 3.5, frontHairTurn: 2, frontHairTilt: .6, frontHairPerspective: 10, backHairTurn: 1.8, frontHairSway: 12, frontHairCurl: 3, backHairSway: 10, backHairCurl: 2.5, hairRollHold: 80, turnDegrees: 12, armSwingDegrees: 4, hipShift: 2.5, turnFade: .5, sink: 3.5, rise: 1.2, kneesIn: 35, kneesInRest: 10, openShorten: 1.5, openWiden: 2, standStretch: 1.5, standNarrow: 1.5, leanDegrees: 28, leanBackDegrees: 12, pelvisShare: 30, headGrow: 15, chestGrow: 8, bodyShrink: 6, legShrink: 10, bodyZDegrees: 3, breathLift: 3, breathWiden: 2.5, torsoDepth: 70, turnCameraDistance: 3, leanCameraDistance: 9 };
    class r1 {
        constructor(i, s, h, o, l, d, u, $, f, g) { this.face = i, this.centerX = s, this.centerY = h, this.radiusX = o, this.radiusY = l, this.eyeLineY = d, this.noseLineY = u, this.mouthLineY = $, this.chinX = f, this.chinY = g; }
        face;
        centerX;
        centerY;
        radiusX;
        radiusY;
        eyeLineY;
        noseLineY;
        mouthLineY;
        chinX;
        chinY;
        static from(i) { const s = el(i), h = i.filter(J => (J.opaquePixels ?? 1) > 0).map(J => ({ ...J, bounds: s.boundsToAligned(J.bounds) })), o = Xi.from(s.boundsToAligned($o(i.filter(J => J.role === "FACE")))), l = J => { const ve = h.filter(G => J.includes(G.role)); return ve.length ? Xi.from($o(ve)) : void 0; }, d = ["EYEWHITE", "EYELASH", "EYE_CLOSE"], u = h.filter(J => d.includes(J.role)), $ = u.length ? u : h.filter(J => J.role === "IRIDES"), f = [...new Set($.map(J => J.side))].map(J => { const ve = Xi.from($o([...$.filter(G => G.side === J), ...h.filter(G => G.role === "IRIDES" && G.side === J)])); return new Xi(ve.left - 4, ve.top - 4, ve.right + 4, ve.bottom + 4); }), g = f.length ? Xi.from($o(f.map(J => ({ role: "EYE", bounds: J })))) : void 0, w = f.filter(J => J.centerX < o.centerX).sort((J, ve) => J.centerX - ve.centerX)[0], m = f.filter(J => J.centerX > o.centerX).sort((J, ve) => ve.centerX - J.centerX)[0], p = w && m ? (w.centerX + m.centerX) / 2 : g?.centerX ?? o.centerX, A = g?.centerY ?? o.top + o.height * .38, M = l(["NOSE"]), z = l(["MOUTH", "TOOTH_T", "TOOTH_B", "TONGUE"]), _e = z?.centerY ?? o.top + o.height * .7, Q = M?.centerY ?? A + (_e - A) * .52, B = Fa(M ? p * .72 + M.centerX * .28 : z ? p * .82 + z.centerX * .18 : p, o.left + o.width * .3, o.right - o.width * .3), V = Fa(A + (_e - A) * .38, o.top + o.height * .3, o.top + o.height * .58); return new r1(o, B, V, qs(1, B - o.left, o.right - B), qs(1, V - o.top, o.bottom - V), A, Q, _e, z ? B * .68 + z.centerX * .32 : B, o.bottom); }
        tuning = sf;
        surfacePoint(i, s, h, o, l) {
            if (h == 0 && o == 0)
                return [i, s];
            const d = this.artisticYaw(h, l), u = this.artisticPitch(o, l), $ = Os(d), f = d == 0 ? 0 : B_(d), g = (i - this.centerX) / this.radiusX, w = (s - this.centerY) / this.radiusY, m = Fa(g, -1, 1), p = Fa(w, -1.2, 1.2), A = m * f, M = Fa((w + .15) / 1.15, 0, 1), z = Math.pow(qs(0, 1 - m * m), 1.3), _e = qs(0, 1 - p * .72 * (p * .72)), Q = (this.tuning.faceTurnBase + this.perspectiveRollProfile(A) * this.tuning.faceTurn) / 100;
            let B = d * this.radiusX * Q * (.9 + _e * .1), V = -u * this.radiusY * this.tuning.faceLift / 100;
            V += u * p * this.radiusY * this.tuning.faceTilt / 100 * (.78 + z * .22), V += -u * z * this.radiusY * this.tuning.faceArch / 100;
            const J = d * u * this.tuning.faceCorner / 100;
            B += J * this.radiusX * z * (.012 + M * .018), V += J * this.radiusY * m * z * .028, V += -$ * u * this.tuning.faceCorner / 100 * this.radiusY * z * (.007 + M * .008);
            const ve = qs(0, Os(g) - 1), G = qs(0, Os(w) - 1), te = Fa(1 - ve * .62 - G * .38, .24, 1), W = d * this.radiusX * this.tuning.faceOutsideFollow / 100, le = -u * this.radiusY * this.tuning.faceOutsideFollow / 100;
            return B = B * te + W * (1 - te), V = V * te + le * (1 - te), [i + B, s + V];
        }
        featureOffset(i, s, h, o, l, d, u) {
            if (l == 0 && d == 0)
                return [0, 0];
            const $ = this.artisticYaw(l, u), f = this.artisticPitch(d, u), g = Os($), w = $ == 0 ? 0 : B_($), m = s.left + h * s.width, p = m < this.centerX - this.radiusX * .025 ? -1 : m > this.centerX + this.radiusX * .025 ? 1 : s.centerX < this.centerX ? -1 : 1, A = w != 0 && p * w > 0, M = (h - .5) * 2, z = qs(0, 1 - M * M), _e = $ * f * this.tuning.featurePlane / 100;
            switch (i) {
                case "EYE": {
                    const Q = Math.pow(g, 1.35), B = A ? 1 - this.tuning.eyeFarShrink / 100 * Q : 1 + this.tuning.eyeNearGrow / 100 * Q, V = w * g * this.radiusX * this.tuning.eyeShift / 100 + (h - .5) * s.width * (B - 1);
                    let J = _e * (m + V - this.centerX);
                    return J += -f * s.height * (this.tuning.eyeTilt + z * this.tuning.eyeLidCurve) / 100, J += f * (o - .5) * s.height * this.tuning.eyeTiltStretch / 100, [V, J];
                }
                case "IRIS": {
                    const Q = (A ? this.tuning.irisKeepWidth : this.tuning.irisKeepWidth / 5) / 100 * g, B = (h - .5) * s.width * Q - w * s.width * g * this.tuning.irisShift / 100, V = -f * s.height * this.tuning.irisTilt / 100;
                    return [B, V];
                }
                case "BROW": {
                    const Q = A ? 1 - g * this.tuning.browFarShrink / 100 : 1 + g * this.tuning.browNearGrow / 100, B = w * g * this.radiusX * this.tuning.browShift / 100 + (h - .5) * s.width * (Q - 1);
                    let V = _e * (m + B - this.centerX);
                    return V += -f * s.height * (this.tuning.browTilt / 100 - z * .025), [B, V];
                }
                case "NOSE": {
                    const Q = .58 + o * .52;
                    let B = w * g * this.radiusX * this.tuning.noseShift / 100 * Q;
                    B += w * g * s.width * z * (o - .28) * .055;
                    let V = -f * s.height * (this.tuning.noseTilt / 100 + o * .19);
                    return V += g * g * s.height * z * .045, B += $ * f * this.radiusX * (.018 + o * .014), V += -g * f * s.height * o * .055, [B, V];
                }
                case "MOUTH": {
                    const Q = M * w, B = Fa((Q + 1) * .5, 0, 1), V = Math.pow(Os(M), 1.35) * (this.tuning.mouthNearLag + B * (this.tuning.mouthCornerLag - this.tuning.mouthNearLag)) / 100;
                    let J = w * g * this.radiusX * this.tuning.mouthShift / 100 - w * g * s.width * V;
                    J += $ * f * s.width * (.028 + M * .018);
                    let ve = _e * (m + J - this.centerX);
                    return ve += z * s.height * g * this.tuning.mouthTurnArch / 100, ve += -f * s.height * (this.tuning.mouthTilt / 100 + o * .12), ve += -g * f * z * s.height * .075, [J, ve];
                }
                case "EAR": {
                    const Q = A ? 1 - g * this.tuning.earFarShrink / 100 : 1 + g * .025, B = -w * g * this.radiusX * this.tuning.earShift / 100 + (h - .5) * s.width * (Q - 1), V = -f * s.height * .055 + $ * f * M * s.height * .022;
                    return [B, V];
                }
            }
        }
        earOpacity(i, s, h) { const o = this.artisticYaw(s, h); return o == 0 || Os(i.centerX - this.centerX) < this.radiusX * .08 ? 1 : B_(i.centerX - this.centerX) * B_(o) > 0 ? Fa(1 - Os(o) * this.tuning.earFade / 100, 0, 1) : 1; }
        artisticYaw(i, s) { return Fa(rl(i / this.tuning.yawEase) * Fa(s, 0, 4), -4.6, 4.6); }
        artisticPitch(i, s) { return Fa(rl(i / this.tuning.pitchEase) * Fa(s, 0, 4), -4.4, 4.4); }
        perspectiveRollProfile(i) { const s = Fa(i, -1, 1), h = -.72, o = .08; return s < h ? this.smoothStep((s + 1) / (h + 1)) : s <= o ? 1 : 1 - this.smoothStep((s - o) / (1 - o)); }
        smoothStep(i) { const s = Fa(i, 0, 1); return s * s * (3 - 2 * s); }
    }
    function of(n, i) {
        const s = n.filter(p => p.role === "LEGWEAR" || p.role === "FOOTWEAR");
        if (!s.length)
            return [];
        const h = p => ({ left: Math.min(...p.map(A => A.bounds.left)), right: Math.max(...p.map(A => A.bounds.right)), top: Math.min(...p.map(A => A.bounds.top)), bottom: Math.max(...p.map(A => A.bounds.bottom)) }), o = h(s), l = n.filter(p => p.role === "BOTTOMWEAR"), d = h(n.filter(p => ["TOPWEAR", "BOTTOMWEAR"].includes(p.role))), u = (l.length ? h(l).top + (h(l).bottom - h(l).top) * .2 : d.top + (d.bottom - d.top) * .62) + i.length * .12;
        if (o.bottom < i.waistY + i.length || o.bottom - 1 <= u + 10)
            throw new RangeError("Standing rig requires leg anatomy extending below the hips");
        const $ = s.filter(p => p.role === "FOOTWEAR"), f = $.length ? h($) : void 0, g = Math.max(u + 10, Math.min(o.bottom - 1, f ? f.top + (f.bottom - f.top) * .3 : o.bottom - (o.bottom - u) * .08)), w = ["LEFT", "RIGHT"], m = w.map(p => s.filter(A => A.side === p));
        return w.map((p, A) => { const M = m.every(Q => Q.length) ? h(m[A]) : void 0, z = M ? (M.left + M.right) / 2 : o.left + (o.right - o.left) * (A === 0 ? .75 : .25), _e = z + (i.centerX - z) * .1; return { hipX: _e, hipY: u, kneeX: (_e + z) / 2, kneeY: (u + g) / 2, ankleX: z, ankleY: g, floorY: o.bottom }; });
    }
    const Wo = (n, i, s) => Math.max(i, Math.min(s, n)), Go = n => { const i = Wo(n, 0, 1); return i * i * (3 - 2 * i); }, tl = (n, i, s) => [n[0] + (i[0] - n[0]) * s, n[1] + (i[1] - n[1]) * s], W_ = n => { const i = Math.max(1, Math.hypot(n.kneeX - n.hipX, n.kneeY - n.hipY)), s = Math.max(1, Math.hypot(n.ankleX - n.kneeX, n.ankleY - n.kneeY)); return { thigh: i, shin: s, reach: i + s }; };
    function _f(n, i, s, h, o, l, d) { const { thigh: u, shin: $, reach: f } = W_(n), g = n.ankleX - n.hipX, w = n.ankleY - n.hipY, m = ((n.kneeX - n.hipX) * -w + (n.kneeY - n.hipY) * g) / Math.max(1e-6, Math.hypot(g, w)), p = o - s, A = l - h, M = Math.max(1e-6, Math.hypot(p, A)), z = Math.max(1, M / (f - 1e-6)), _e = u * z, Q = $ * z, B = p / M, V = A / M, J = -V, ve = B, G = Wo(M, Math.abs(_e - Q) + 1e-6, _e + Q - 1e-6), te = (_e * _e - Q * Q + G * G) / (2 * G), W = Math.sqrt(Math.max(0, _e * _e - te * te)), le = Math.sign((i - n.hipX) * J) || 1, xe = Math.sin(d * Math.PI / 180) * le, Ke = W <= Math.abs(m) ? Math.sign(m) * W : m + (-m * xe + Math.sqrt((m * xe) ** 2 - (m * m - W * W))) * xe; return [s + B * te + J * Ke, h + V * te + ve * Ke]; }
    function al(n, i, s, h, o, l) { const d = i[0] - n[0], u = i[1] - n[1], $ = Math.max(1e-6, Math.hypot(d, u)), f = h[0] - s[0], g = h[1] - s[1], w = Math.max(1e-6, Math.hypot(f, g)), m = ((o - n[0]) * d + (l - n[1]) * u) / ($ * $), p = ((o - n[0]) * -u + (l - n[1]) * d) / $; return [s[0] + m * f - p * g / w, s[1] + m * g + p * f / w]; }
    function nl(n, i, s) {
        const h = (V, J) => n.length ? n.reduce((ve, G) => ve + V(G), 0) / n.length : J, o = h(V => V.hipX, i.centerX), l = h(V => V.hipY, i.waistY + i.length * .22), d = h(V => W_(V).reach, i.length * 1.7), u = s.lift * d, $ = s.tilt * Math.PI / 180, f = Math.cos($), g = Math.sin($), w = V => (J, ve) => [o + (J - o) * f - (ve - l) * g + s.shift * d, l + (J - o) * g + (ve - l) * f + (s.drop - s.rise - s.lift) * d + V], m = V => n.every(J => { const ve = w(V)(J.hipX, J.hipY), G = W_(J); return Math.hypot(J.ankleX - ve[0], J.ankleY - u - ve[1]) <= Wo(Math.hypot(J.ankleX - J.hipX, J.ankleY - J.hipY) / G.reach, .5, 1) * G.reach + s.rise * d + 1e-6; });
        let p = 0;
        if (!m(0)) {
            let V = 0, J = d * .25;
            for (let ve = 0; ve < 40; ve++) {
                const G = (V + J) / 2;
                m(G) ? J = G : V = G;
            }
            p = J;
        }
        const A = w(p), M = n.map(V => { const J = A(V.hipX, V.hipY), ve = [V.ankleX, V.ankleY - u]; return { h: J, a: ve, k: _f(V, o, ...J, ...ve, s.kneeIn) }; }), z = n.length ? Math.max(...n.map(V => V.hipY)) : l, _e = (V, J) => J <= V.hipY ? V.hipX : J < V.kneeY ? V.hipX + (V.kneeX - V.hipX) * Wo((J - V.hipY) / Math.max(1, V.kneeY - V.hipY), 0, 1) : J < V.ankleY ? V.kneeX + (V.ankleX - V.kneeX) * Wo((J - V.kneeY) / Math.max(1, V.ankleY - V.kneeY), 0, 1) : V.ankleX, Q = (V, J, ve) => {
            const G = n[V], te = M[V], W = [[G.hipX, G.hipY], [G.kneeX, G.kneeY], [G.ankleX, G.ankleY], [G.ankleX, Math.max(G.floorY, G.ankleY + 1)]];
            let le = 1 / 0, xe = 0, Ke = 0;
            for (let D = 0; D < 3; D++) {
                const Ie = W[D], Ce = W[D + 1], Ue = Ce[0] - Ie[0], $r = Ce[1] - Ie[1], Br = Math.max(1e-6, Math.hypot(Ue, $r));
                let Dr = ((J - Ie[0]) * Ue + (ve - Ie[1]) * $r) / (Br * Br);
                D > 0 && (Dr = Math.max(0, Dr)), D < 2 && (Dr = Math.min(1, Dr));
                const Ar = Math.hypot(J - Ie[0] - Ue * Dr, ve - Ie[1] - $r * Dr);
                Ar < le - 1e-9 && (le = Ar, xe = Ke + Dr * Br), Ke += Br;
            }
            const ce = W_(G), Qe = Go((xe + d * .05) / (2 * d * .05)), Ge = Go((xe - ce.thigh + d * .07) / (2 * d * .07)), oe = Go((xe - ce.reach + d * .025) / (2 * d * .025)), ye = [[1 - Qe, A(J, ve)], [Qe - Ge, al([G.hipX, G.hipY], [G.kneeX, G.kneeY], te.h, te.k, J, ve)], [Ge - oe, al([G.kneeX, G.kneeY], [G.ankleX, G.ankleY], te.k, te.a, J, ve)], [oe, [J, ve - u]]], ae = [0, 0];
            for (const [D, Ie] of ye)
                D > 0 && (ae[0] += D * Ie[0], ae[1] += D * Ie[1]);
            return ae;
        };
        return { pelvis: A, legPoint: (V, J) => {
                if (!n.length)
                    return [V, J];
                const ve = A(V, J), G = Go((J - z) / (.05 * d));
                if (G <= 0)
                    return ve;
                let te;
                if (n.length === 1)
                    te = Q(0, V, J);
                else {
                    const W = n[0].hipX <= n[1].hipX ? 0 : 1, le = 1 - W, xe = _e(n[W], J), Ke = _e(n[le], J), ce = Math.max(1, Math.abs(Ke - xe) / 2), Qe = Go(((V - (xe + Ke) / 2) / (ce * .6) + 1) / 2), Ge = { i: W }, oe = { i: le };
                    te = tl(Q(Ge.i, V, J), Q(oe.i, V, J), Qe);
                }
                return G >= 1 ? te : tl(ve, te, G);
            } };
    }
    const Bi = n => { const i = Math.max(0, Math.min(1, n)); return i * i * (3 - 2 * i); };
    function il(n, i, s, h, o) {
        const l = s / 10, d = h / 10, u = o.centerX, $ = o.waistY, f = o.length;
        let g = n, w = i;
        const m = $ - i;
        if (l !== 0) {
            const Q = 12 * l * Math.PI / 180 * Bi((m + f * .5) / (f * .5));
            if (Q !== 0) {
                const B = o.halfWidth * 1.1, V = Bi((o.shoulderY + f * .05 - i) / (f * .2)), J = B * (.7 + (.15 - .7) * V), ve = (n - u) / B, G = 3 * f, te = o.shoulderY - f * .5, W = (le, xe) => (G - le) / (G - xe);
                if (Math.abs(ve) < 1) {
                    const le = Math.sqrt(1 - ve * ve), xe = B * ve * Math.cos(Q) + J * le * Math.sin(Q), Ke = -B * ve * Math.sin(Q) + J * le * Math.cos(Q), ce = W(J * le, Ke);
                    g = u + xe * ce, w = te + (i - te) * ce;
                }
                else {
                    const le = Math.sign(ve), xe = W(0, -le * B * Math.sin(Q));
                    g = u + (le * B * Math.cos(Q) + n - u - le * B) * xe, w = te + (i - te) * xe;
                }
            }
        }
        const p = f * .35, A = m <= -p ? 0 : m >= p ? m : (m + p) * (m + p) / (4 * p), M = Bi(m / f), z = d < 0 ? -.015 * -d : .015 * d, _e = d < 0 ? .02 * -d : -.015 * d;
        return w -= z * A, g += (g - u) * _e * M, [g, w];
    }
    function sl(n, i, s, h, o, l, d, u) {
        const $ = o.length, f = o.waistY, g = o.centerX, w = Math.max(-1, Math.min(1, h / 10)), m = xe => xe <= 0 ? 0 : xe >= 1 ? xe - .5 : xe * xe * xe * (1 - xe * .5), p = xe => u === void 0 || xe >= u ? xe : u - (u - xe) * (1 - .1 * w), A = f - i, M = f - l, z = 1 + .15 * w, _e = 1 + .08 * w, Q = 1 - .06 * w, B = (Q - 1) * 2 * $ * .35 * m((A + $ * .35) / (2 * $ * .35)) + (z - Q) * $ * .1 * m((A - M) / ($ * .1)), V = 1 + (_e - 1) * Bi(A / $) + (z - _e) * Bi((A - M) / ($ * .1));
        if (n = g + (n - g) * V, i = (i >= f ? p(i) : i + p(f) - f) - B, s === 0)
            return [n, i, V];
        const J = s / 10, ve = (xe, Ke) => {
            const ce = o.halfWidth * 1.1, Qe = (xe - g) / ce, Ge = Bi((o.shoulderY + $ * .05 - Ke) / ($ * .2)), oe = Math.abs(Qe) >= 1 ? 0 : ce * (.7 + (.15 - .7) * Ge) * Math.sqrt(1 - Qe * Qe), ye = J * (J > 0 ? 28 : 12) * Math.PI / 180, ae = Math.max(f, d), D = ae - Ke, Ie = gn => ye * (.3 + .7 * Bi((gn - (ae - f) + $ * .6) / (2 * $ * .6))), Ce = D / 24;
            let Ue = 0, $r = 0;
            for (let gn = 0; gn < 24; gn++) {
                const jt = Ie((gn + .5) * Ce);
                Ue += Math.cos(jt) * Ce, $r += Math.sin(jt) * Ce;
            }
            const Br = ce * .7 * .5, Dr = Ie(D), Ar = ae - (Ue - (oe - Br) * Math.sin(Dr)), Ft = Br + $r + (oe - Br) * Math.cos(Dr), ur = 9 * $, We = o.shoulderY - $ * .5, Wr = (ur - oe) / (ur - Ft);
            return [g + (xe - g) * Wr, We + (Ar - We) * Wr, Wr];
        }, G = Bi((l - i) / ($ * .1)), te = ve(n, i);
        if (G === 0)
            return [te[0], te[1], V * te[2]];
        const W = ve(g, l), le = [W[0] + (n - g) * W[2], W[1] - (l - i) * W[2]];
        return [te[0] + (le[0] - te[0]) * G, te[1] + (le[1] - te[1]) * G, V * (te[2] + (W[2] - te[2]) * G)];
    }
    function hf(n, i, s, h, o, l, d, u, $, f, g) { const w = sl(s, d.shoulderY, h, o, d, u, $, f), m = w[2] * (1 - .06 * Math.max(-1, Math.min(1, o / 10))), p = (n - s) * m, A = (i - d.shoulderY) * m, M = l === 0 ? w : g(w[0], w[1]), z = 4 * l / 10 * Math.PI / 180; return [M[0] + p * Math.cos(z) - A * Math.sin(z), M[1] + p * Math.sin(z) + A * Math.cos(z)]; }
    function lf(...n) { const i = sl(...n); return [i[0], i[1]]; }
    function ol(n, i, s, h) { const o = Math.fround, l = o(s / 30), d = o(h / 30), u = o(Math.max(0, o(1 - o(o(o(n - .5) * 2) ** 2)))), $ = o(o(n - .5) * 2); return [o(n + o(o(o(l * .9) * u) * .01)), o(o(i - o(o(o(o(d * .4) * u) * o(1 - i)) * .01)) + o(o(o(o(l * d) * $) * .8) * .01))]; }
    function ff(n, i, s, h, o, l) { const d = Math.fround, [u, $, f, g] = o, [w, m, p, A] = l, M = Ge => Math.max(0, Math.min(1, Ge)), z = d(u + d(n * f)), _e = d($ + d(i * g)), Q = d(w + d(p * .5)), B = d(m + d(A * .92)), V = M(d(d(B - _e) / Math.max(d(A * .75), 1))), J = d(d(V * V) * d(3 - d(2 * V))), ve = d(d(d(d(s / 10) * 3) * d(Math.PI)) / 180), G = d(Math.cos(ve)), te = d(Math.sin(ve)), W = d(z - Q), le = d(_e - B); let xe = d(z + d(d(d(d(W * G) - d(le * te)) - W) * J)), Ke = d(_e + d(d(d(d(W * te) + d(le * G)) - le) * J)); const ce = d(m + d(A * .28)), Qe = M(d(1 - d(Math.abs(d(_e - ce)) / Math.max(d(A * .65), 1)))); return xe = d(xe + d(d(d(d(W * h) * Qe) * 2.5) / 100)), Ke = d(Ke - d(d(d(d(h * Qe) * A) * 3) / 100)), [d(d(xe - u) / Math.max(f, 1)), d(d(Ke - $) / Math.max(g, 1))]; }
    const _l = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function hl(n) {
        if (!Array.isArray(n) || n.some(s => typeof s != "string"))
            throw new RangeError("Expected tag strings");
        const i = [...new Set(n.map(s => (() => { const h = s.normalize("NFKC").trim().replace(/\s+/g, " "); return _l.has(h.toLowerCase()) ? h.toLowerCase() : h; })()))];
        if (i.some(s => !s || s.length > 48 || /[,\p{Cc}]/u.test(s)))
            throw new RangeError("Invalid layer tags");
        return i;
    }
    function vf(n) {
        if (Array.isArray(n) && n.includes("left") && n.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(hl(n)) !== JSON.stringify(n))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const ll = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]];
    function uf(n) { const i = hl(n), s = ll.filter(([, d]) => d.every(u => i.includes(u))), h = Math.max(0, ...s.map(([, d]) => d.length)), o = s.filter(([, d]) => d.length === h).map(([d]) => d), l = i.includes("left") && !i.includes("right") ? "LEFT" : i.includes("right") && !i.includes("left") ? "RIGHT" : "NONE"; return { tag: o.length === 1 ? o[0] : "UNKNOWN", side: l, candidates: o, ambiguous: o.length > 1, user: i.filter(d => !_l.has(d)) }; }
    const t1 = ll.map(([n]) => n);
    function fl(n) {
        if (!n || Object.keys(n).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(n.type) || ![...t1, "UNKNOWN"].includes(n.role) || !["LEFT", "RIGHT", "NONE"].includes(n.side) || typeof n.parameter != "string" || !Number.isSafeInteger(n.switch_id) || n.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function cf(n, i) {
        if (!n || Object.keys(n).filter(h => h !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof n.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const s = new Set(i.map(h => h.id));
        for (const h of [n.layerIds, n.referenceLayerIds, n.refreshLayerIds])
            if (!Array.isArray(h) || new Set(h).size !== h.length || h.some(o => !s.has(o)))
                throw new RangeError("Invalid generation layer IDs");
        if (!n.pendingClassifications || typeof n.pendingClassifications != "object" || Array.isArray(n.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [h, o] of Object.entries(n.pendingClassifications)) {
            if (!n.generated || !n.layerIds.includes(h) || n.referenceLayerIds.includes(h))
                throw new RangeError("Pending classification requires generated layer");
            fl(o);
        }
        if (n.refreshLayerIds.some(h => !n.generated || !n.layerIds.includes(h) || n.referenceLayerIds.includes(h)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    [...t1, ...t1.map(n => n.toLowerCase())];
    function La(n, i) {
        const s = n.authoring, h = s?.layers.find(l => l.id === i);
        if (!h)
            throw new RangeError(`Layer not found: ${i}`);
        const o = uf(h.tags ?? []);
        return s?.generation?.pendingClassifications[i] ?? h.classificationOverride ?? { type: "PRESET", role: o.tag ?? "UNKNOWN", side: o.side, parameter: "", switch_id: 0 };
    }
    const df = new Set(["FACE", "FACE_DETAIL", "FRONT_HAIR", "BACK_HAIR", "HEADWEAR", "IRIDES", "EYEBROW", "EYEWHITE", "EYELASH", "EYE_CLOSE", "EYEWEAR", "EARS", "EARWEAR", "NOSE", "MOUTH", "MOUTH_OPEN", "MOUTH_CLOSE", "TOOTH_T", "TOOTH_B", "TONGUE"]), kf = new Set(["NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR"]);
    function gf(n) {
        const i = n.authoring;
        if (!i)
            return n;
        const s = i.layers.filter(oe => oe.meshId && La(n, oe.id).type === "PRESET"), o = s.some(oe => La(n, oe.id).role === "FACE") ? s.filter(oe => df.has(La(n, oe.id).role)) : [], l = s.filter(oe => kf.has(La(n, oe.id).role));
        if (!o.length && !l.length)
            return n;
        if (i.nativeCascade || i.bones.length)
            throw new RangeError("Head/body generation cannot replace an authored cascade or skeleton");
        const d = s.map(oe => { const ae = n.meshes.find(Ue => Ue.id === oe.meshId).forms[0], D = Array.from(ae).filter((Ue, $r) => $r % 2 === 0), Ie = Array.from(ae).filter((Ue, $r) => $r % 2 === 1), Ce = La(n, oe.id); return { role: Ce.role, side: Ce.side, bounds: { left: Math.min(...D), right: Math.max(...D), top: Math.min(...Ie), bottom: Math.max(...Ie) } }; }), u = o.length ? el(d) : void 0, $ = o.length ? r1.from(d) : void 0, f = l.length ? nf(d) : void 0, g = f ? { centerX: (f.left + f.right) / 2, waistY: f.bottom, length: f.bottom - f.top } : void 0, w = g ? of(d, g) : [], m = new Set([...o, ...l].map(oe => oe.meshId)), p = n.meshes.filter(oe => m.has(oe.id)), A = p.flatMap(oe => Array.from(oe.forms[0]).filter((ye, ae) => ae % 2 === 0)), M = p.flatMap(oe => Array.from(oe.forms[0]).filter((ye, ae) => ae % 2 === 1)), z = Math.min(...A), _e = Math.min(...M), Q = Math.max(Math.max(...A) - z, 1), B = Math.max(Math.max(...M) - _e, 1), V = [z, _e, Q, B], J = [...n.parameters], ve = (oe, ye, ae = 0) => {
            if (J.some(D => D.id === oe))
                throw new RangeError(`Generated parameter collision: ${oe}`);
            return J.push({ id: oe, name: oe, min: ye[0], max: ye.at(-1), defaultValue: ae }), { parameterId: oe, keys: ye };
        };
        function G(oe, ye) { const ae = oe.reduce((D, Ie) => D * Ie.keys.length, 1); return { axes: oe, cells: Array.from({ length: ae }, (D, Ie) => { const Ce = oe.map(Ue => { const $r = Ie % Ue.keys.length; return Ie = Math.floor(Ie / Ue.keys.length), $r; }); return { coordinate: Ce, form: ye(oe.map((Ue, $r) => Ue.keys[Ce[$r]])) }; }) }; }
        const te = (oe, ye, ae) => Array.from({ length: (oe + 1) * (ye + 1) }, (D, Ie) => ae(Ie % (oe + 1) / oe, Math.floor(Ie / (oe + 1)) / ye)).flat(), W = "rig:follow:", le = [{ id: W + "frame", parentId: null, type: "warp", columns: 1, rows: 1, bilinear: !0, grid: G([], () => ({ controlPoints: te(1, 1, (oe, ye) => [z + oe * Q, _e + ye * B]) })) }];
        if (f && l.length && le.push({ id: W + "torso", parentId: W + "frame", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: G([ve("ParamBodyAngleX", [-10, 0, 10]), ve("ParamBodyAngleY", [-10, 0, 10])], oe => ({ controlPoints: te(4, 6, (ye, ae) => { let D = il(z + ye * Q, _e + ae * B, oe[0], oe[1], { centerX: (f.left + f.right) / 2, shoulderY: f.top, waistY: f.bottom, length: Math.max(1, f.bottom - f.top), halfWidth: Math.max(1, (f.right - f.left) / 2) }); return w.length && (D = nl(w, g, { shift: .025 * oe[0] / 10, drop: .035 * Math.max(0, -oe[1] / 10), rise: .012 * Math.max(0, oe[1] / 10), kneeIn: 10 + 35 * Math.max(0, -oe[1] / 10), lift: 0, tilt: 0 }).pelvis(...D)), [(D[0] - z) / Q, (D[1] - _e) / B]; }) })) }), f && l.length && le.push({ id: W + "lean", parentId: W + "torso", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: G([ve("ParamBodyLean", [-10, 0, 10]), ve("ParamBodyProportion", [-10, 0, 10])], oe => ({ controlPoints: te(4, 6, (ye, ae) => { const D = Math.max(1, f.bottom - f.top), Ie = lf(z + ye * Q, _e + ae * B, oe[0], oe[1], { centerX: (f.left + f.right) / 2, shoulderY: f.top, waistY: f.bottom, length: D, halfWidth: Math.max(1, (f.right - f.left) / 2) }, Math.max(_e, f.top - D * .12), f.bottom); return [(Ie[0] - z) / Q, (Ie[1] - _e) / B]; }) })) }), le.push({ id: W + "secondary", parentId: W + (f && l.length ? "lean" : "frame"), type: "warp", columns: 4, rows: 6, bilinear: !0, grid: G([ve("ParamBodyAngleZ", [-10, 0, 10]), ve("ParamBreath", [0, .5, 1])], oe => ({ controlPoints: te(4, 6, (ye, ae) => ff(ye, ae, oe[0], oe[1], V, [f?.left ?? z, f?.top ?? _e, f ? f.right - f.left : Q, f ? f.bottom - f.top : B])) })) }), o.length) {
            const oe = [(u.pivotX - z) / Q, (u.pivotY - _e) / B];
            le.push({ id: W + "headRotation", parentId: W + "secondary", type: "rotation", baseAngle: 0, grid: G([ve("ParamAngleZ", [-30, 0, 30])], ye => ({ origin: oe, angleDegrees: ye[0], scale: 1 })) }), le.push({ id: W + "headContainer", parentId: W + "headRotation", type: "warp", columns: 4, rows: 5, bilinear: !0, grid: G([ve("ParamAngleX", [-30, 0, 30]), ve("ParamAngleY", [-30, 0, 30])], ye => ({ controlPoints: te(4, 5, (ae, D) => { const Ie = u, Ce = Ie.toAligned(z + ae * Q, _e + D * B), Ue = ol((Ce[0] - z) / Q, (Ce[1] - _e) / B, ye[0], ye[1]), $r = ol((Ce[0] - z) / Q, (Ce[1] - _e) / B, 0, 0), Br = Ie.toCanvas(Ce[0] + (Ue[0] - $r[0]) * Q, Ce[1] + (Ue[1] - $r[1]) * B); return [(Br[0] - z) / Q - oe[0], (Br[1] - _e) / B - oe[1]]; }) })) });
        }
        const xe = new Map, Ke = { EYEWHITE: "EYE", EYELASH: "EYE", EYE_CLOSE: "EYE", EYEWEAR: "EYE", IRIDES: "IRIS", EYEBROW: "BROW", NOSE: "NOSE", MOUTH: "MOUTH", TOOTH_T: "MOUTH", TOOTH_B: "MOUTH", MOUTH_OPEN: "MOUTH", MOUTH_CLOSE: "MOUTH", TONGUE: "MOUTH", EARS: "EAR", EARWEAR: "EAR" };
        for (const oe of o) {
            const ye = La(n, oe.id).role;
            if (!["FACE", "FACE_DETAIL", ...Object.keys(Ke)].includes(ye))
                continue;
            const ae = W + "face:" + oe.id, D = Ke[ye], Ie = d[s.indexOf(oe)], Ce = d.filter(We => Ke[We.role] === D && We.side === Ie.side), Ue = Ce.length ? { left: Math.min(...Ce.map(We => We.bounds.left)), top: Math.min(...Ce.map(We => We.bounds.top)), right: Math.max(...Ce.map(We => We.bounds.right)), bottom: Math.max(...Ce.map(We => We.bounds.bottom)) } : Ie.bounds, $r = u.boundsToAligned(Ue), Br = D === "IRIS" ? .28 : D === "BROW" || D === "MOUTH" ? .22 : D === "NOSE" ? .3 : D === "EAR" ? .12 : .18, Dr = ($r.right - $r.left) * Br, Ar = ($r.bottom - $r.top) * Br, Ft = new Xi($r.left - Dr, $r.top - Ar, $r.right + Dr, $r.bottom + Ar), ur = ["ParamAngleX", "ParamAngleY"].map(We => ({ parameterId: We, keys: [-30, 0, 30] }));
            le.push({ id: ae, parentId: W + "headContainer", type: "warp", columns: 8, rows: 8, bilinear: !0, grid: G(ur, We => ({ controlPoints: te(8, 8, (Wr, gn) => { const jt = z + Wr * Q, Nn = _e + gn * B, $i = u.toAligned(jt, Nn), lt = $.surfacePoint($i[0], $i[1], We[0], We[1], 1), _t = D ? $.featureOffset(D, Ft, ($i[0] - Ft.left) / Ft.width, ($i[1] - Ft.top) / Ft.height, We[0], We[1], 1) : [0, 0], Ts = u.toCanvas(lt[0] + _t[0], lt[1] + _t[1]); return [(Ts[0] - z) / Q, (Ts[1] - _e) / B]; }) })), ...D === "EAR" ? { channelGrids: { opacity: { axes: [ur[0]], cells: [-30, 0, 30].map((We, Wr) => ({ coordinate: [Wr], form: { kind: "Scalar", value: $.earOpacity(Ft, We, 1) } })) } } } : {} }), xe.set(oe.meshId, ae);
        }
        const ce = new Map;
        for (const oe of ["LEFT", "RIGHT"]) {
            const ye = l.filter(Ce => La(n, Ce.id).role === "HANDWEAR" && La(n, Ce.id).side === oe);
            if (!ye.length)
                continue;
            if (!f || !g)
                throw new RangeError("Arms require torso anatomy");
            const ae = { ...g, shoulderY: f.top, halfWidth: (f.right - f.left) / 2 }, D = ae.centerX + (oe === "LEFT" ? -1 : 1) * ae.halfWidth * .9, Ie = W + "arm:" + oe;
            le.push({ id: Ie, parentId: W + "frame", type: "warp", columns: 1, rows: 1, bilinear: !0, grid: G([{ parameterId: "ParamBodyAngleX", keys: [-10, 0, 10] }, { parameterId: "ParamBodyLean", keys: [-10, 0, 10] }, { parameterId: "ParamBodyProportion", keys: [-10, 0, 10] }], Ce => ({ controlPoints: te(1, 1, (Ue, $r) => { const Br = hf(z + Ue * Q, _e + $r * B, D, Ce[1], Ce[2], Ce[0], ae, f.top - ae.length * .08, w[0]?.hipY ?? f.bottom, w.length ? Math.max(...w.map(Dr => Dr.ankleY)) : void 0, (Dr, Ar) => { let Ft = il(Dr, Ar, Ce[0], 0, ae); return w.length && (Ft = nl(w, g, { shift: Ce[0] / 10 * .025, tilt: 0, drop: 0, rise: 0, kneeIn: 0, lift: 0 }).pelvis(Ft[0], Ft[1])), Ft; }); return [(Br[0] - z) / Q, (Br[1] - _e) / B]; }) })) });
            for (const Ce of ye)
                ce.set(Ce.meshId, Ie);
        }
        if (l.some(oe => La(n, oe.id).role === "HANDWEAR" && !ce.has(oe.meshId)))
            throw new RangeError("Arms require explicit LEFT/RIGHT side");
        const Qe = new Set(o.map(oe => oe.meshId)), Ge = oe => Float32Array.from(oe, (ye, ae) => (ye - (ae % 2 ? _e : z)) / (ae % 2 ? B : Q));
        return { ...n, parameters: J, meshes: n.meshes.map(oe => m.has(oe.id) ? { ...oe, parentId: null, forms: oe.forms.map(Ge) } : oe), authoring: { ...i, nativeCascade: { coordinateSpace: "cubism-y-down", deformers: le, bindings: p.map(oe => ({ meshId: oe.id, parentId: xe.get(oe.id) ?? ce.get(oe.id) ?? W + (Qe.has(oe.id) ? "headContainer" : "secondary") })) } } };
    }
    function $f(n, i, s) {
        const h = Math.fround, [o, l, d, u] = i.map(h);
        if (![o, l, d, u].every(Number.isFinite) || d <= 0 || u <= 0)
            throw new RangeError("Invalid hair frame");
        const $ = Math.min(d, u), f = h(h($ * h(s ? .12 : .1)) / Math.max(d, h(1e-4))), g = h(h($ * h(s ? .03 : .025)) / Math.max(u, h(1e-4)));
        return [-1, 0, 1].map(w => {
            const m = new Float32Array(n.length);
            for (let p = 0; p < n.length; p += 2) {
                const A = h(h(n[p] - o) / d), M = h(h(n[p + 1] - l) / u), z = h(h(M * M) * M), _e = h(A + h(h(w * f) * z)), Q = h(M - h(h(h(w * w) * g) * z));
                m[p] = h(_e - A), m[p + 1] = h(Q - M);
            }
            return m;
        });
    }
    function pf(n, i, s) {
        const h = [...n.authoring?.warps ?? []], o = [...n.authoring?.hairPhysics ?? []];
        for (const l of [!0, !1]) {
            const d = i.filter(M => l ? M.classificationOverride?.role === "FRONT_HAIR" : M.classificationOverride?.role === "BACK_HAIR");
            if (!d.length)
                continue;
            const u = l ? "ParamHairFront" : "ParamHairBack", $ = l ? "generated-hair-front-physics" : "generated-hair-back-physics";
            if (h.some(M => M.id === $) || o.some(M => M.id === $))
                throw new RangeError("Generated hair physics ID collision");
            for (const M of [{ id: u, min: -1, max: 1, defaultValue: 0 }, { id: "ParamAngleX", min: -30, max: 30, defaultValue: 0 }, { id: "ParamAngleZ", min: -30, max: 30, defaultValue: 0 }, { id: "ParamBodyAngleX", min: -10, max: 10, defaultValue: 0 }, { id: "ParamBodyAngleZ", min: -10, max: 10, defaultValue: 0 }]) {
                const z = s.find(_e => _e.id === M.id) ?? n.parameters.find(_e => _e.id === M.id);
                if (z && (z.min !== M.min || z.max !== M.max || z.defaultValue !== 0))
                    throw new RangeError(`Incompatible hair parameter ${M.id}`);
                z || s.push(M);
            }
            const f = Math.min(...d.map(M => M.bounds[0])), g = Math.min(...d.map(M => M.bounds[1])), w = Math.max(...d.map(M => M.bounds[0] + M.bounds[2])) - f, m = Math.max(...d.map(M => M.bounds[1] + M.bounds[3])) - g, p = new Float32Array(Array.from({ length: 50 }, (M, z) => z % 2 ? g + Math.floor(z / 10) * m / 4 : f + Math.floor(z / 2) % 5 * w / 4)), A = $f(p, [f, g, w, m], l).map(M => Array.from(M, (z, _e) => p[_e] + z * (_e % 2 ? m : w)));
            h.push({ id: $, parentId: null, meshIds: d.map(M => M.meshId), bounds: [f, g, w, m], rows: 4, cols: 4, bilinear: !1, axes: [{ parameterId: u, keys: [-1, 0, 1] }], forms: A }), o.push({ id: $, output: u, inputs: [{ parameterId: "ParamAngleX", weight: 60, type: "X", reflect: !1 }, { parameterId: "ParamAngleZ", weight: 60, type: "Angle", reflect: !1 }, { parameterId: "ParamBodyAngleX", weight: 40, type: "X", reflect: !1 }, { parameterId: "ParamBodyAngleZ", weight: 40, type: "Angle", reflect: !1 }], normalization: { position: [-10, 0, 10], angle: l ? [-10, 0, 10] : [-30, 0, 30] }, vertices: [{ x: 0, y: 0, mobility: 0, delay: 0, acceleration: 0, radius: 0 }, { x: 0, y: l ? 7.9 : 15, mobility: l ? .77 : .95, delay: l ? 1.45 : .8, acceleration: l ? .8 : 1.5, radius: l ? 7.9 : 15 }], vertexIndex: 1, scale: l ? 1.522 : 2.061, weight: 100, reflect: !1, angleScale: l ? 10 : 30 });
        }
        return { warps: h, hairPhysics: o };
    }
    const Ee = Math.fround;
    function wf(n, i, s, h, o) { const l = Math.max(-1, Math.min(1, Ee(Ee(n - Ee(h[0] + Ee(h[2] / 2))) / Math.max(Ee(h[2] * .5), 1e-4)))), d = Math.max(0, Ee(1 - Ee(l * l))), u = Ee(h[1] + Ee(Ee(h[3] * 34) / 100)), $ = Ee(u + Ee(Math.max(1.5, Ee(Ee(h[3] * 38) / 100)) * d)), f = Math.max(.015, Math.min(.55, Ee(1.2 / Math.max(s[3], 1)))); return [n, Ee($ + Ee(Ee(i - o) * f))]; }
    function mf(n, i, s, h, o) {
        const l = Ee(s[0] + Ee(s[2] / 2)), d = Ee(Ee(n - l) / Math.max(Ee(s[2] * .5), 1e-4));
        o = Math.max(0, Math.min(1, o)), h = Math.max(-1, Math.min(1, h));
        const u = Ee(Ee(o * o) * Ee(3 - Ee(2 * o))), $ = Ee(Ee(Ee(1 - .08) + Ee(u * .08)) + Ee(Ee(h * 7) / 100)), f = Ee(s[1] + Ee(Ee(s[3] * 48) / 100)), g = Math.max(.018, Math.min(.12, Ee(1.25 / Math.max(s[3], 1)))), w = Ee(g + Ee(u * Ee(1 - g))), m = [0, .1, .14, .14, .14, .1, 0].map((J, ve) => [Ee(ve / 6), Ee(J)]), p = Math.max(0, Math.min(1, Ee(Ee(d + 1) * .5))), A = p <= .5 ? 0 : 3, M = (J, ve) => { const G = Ee(1 - J); return Ee(Ee(Ee(Ee(Ee(G * G) * G) * m[A][ve]) + Ee(Ee(Ee(Ee(3 * G) * G) * J) * m[A + 1][ve])) + Ee(Ee(Ee(Ee(Ee(3 * G) * J) * J) * m[A + 2][ve]) + Ee(Ee(Ee(J * J) * J) * m[A + 3][ve]))); };
        let z = 0, _e = 1;
        for (let J = 0; J < 20; J++) {
            const ve = Ee(Ee(z + _e) * .5);
            M(ve, 0) < p ? z = ve : _e = ve;
        }
        const Q = Ee(Ee(M(Ee(Ee(z + _e) * .5), 1) * s[3]) * Ee(1 - u)), B = Math.min(1.35, Ee(Math.pow(Math.abs(d), 1.55))), V = Ee(Ee(Ee(Ee(-h * s[3]) * Ee(1.8 + Ee(B * 10.5))) / 100) * Ee(.72 + Ee(u * .28)));
        return [Ee(l + Ee(Ee(n - l) * $)), Ee(Ee(Ee(f + Ee(Ee(i - f) * w)) + V) + Q)];
    }
    function yf(n, i, s, h) {
        const o = [];
        for (const l of h === "blink" ? [0, 1] : [-1, 0, 1])
            for (const d of h === "blink" ? [0] : [0, 1]) {
                const u = new Float32Array(n.length);
                for (let $ = 0; $ < n.length; $ += 2) {
                    const f = Ee(n[$]), g = Ee(n[$ + 1]), w = h === "blink" ? wf(f, g, i, i, Ee(i[1] + Ee(i[3] / 2))) : mf(f, g, i, l, d);
                    u[$] = Ee(Ee(Ee(Ee(w[0] - f) / Math.max(s[2], 1e-4)) * (h === "blink" ? Ee(1 - l) : 1)) * s[2]), u[$ + 1] = Ee(Ee(Ee(Ee(w[1] - g) / Math.max(s[3], 1e-4)) * (h === "blink" ? Ee(1 - l) : 1)) * s[3]);
                }
                o.push(u);
            }
        return o;
    }
    function xf(n) {
        const i = n.rigPhysics;
        if (i === void 0)
            return;
        const s = (d, u) => {
            if (!d || typeof d != "object" || Array.isArray(d) || Object.keys(d).some($ => !u.includes($)))
                throw new RangeError("Invalid physics fields");
        }, h = d => {
            if (typeof d != "number" || !Number.isFinite(d) || !Number.isFinite(Math.fround(d)) || Math.abs(d) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (s(i, ["version", "fps", "groups"]), i.version !== 1 || i.fps !== null && (!Number.isFinite(i.fps) || i.fps < 1 || i.fps > 240) || !Array.isArray(i.groups) || i.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const o = new Set, l = new Set(n.parameters.map(d => d.id));
        for (const d of i.groups) {
            if (s(d, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof d.id != "string" || !d.id.trim() || d.id.length > 256 || o.has(d.id) || typeof d.name != "string" || !d.name.trim() || d.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (o.add(d.id), !Array.isArray(d.segments) || d.segments.length < 1 || d.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const $ of d.segments) {
                if (s($, ["length", "mobility", "delay", "acceleration"]), Object.values($).forEach(h), !($.length > 0) || !($.delay > 0) || $.mobility < 0 || $.mobility > 1 || $.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys($).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const u = d.normalization;
            if (s(u, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(u).forEach(h), Object.keys(u).length !== 6 || !(u.positionMin < u.positionMax) || u.positionDefault < u.positionMin || u.positionDefault > u.positionMax || !(u.angleMin < u.angleMax) || u.angleDefault < u.angleMin || u.angleDefault > u.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [$, f] of [[d.inputs, !1], [d.outputs, !0]]) {
                if (!Array.isArray($) || $.length > 64)
                    throw new RangeError("Physics link budget");
                const g = new Set;
                for (const w of $) {
                    if (s(w, f ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !l.has(w.parameter) || g.has(w.parameter) || !Number.isFinite(w.weight) || w.weight < 0 || w.weight > 100 || !["x", "angle"].includes(w.type) || typeof w.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (g.add(w.parameter), f) {
                        const m = w;
                        if (!Number.isInteger(m.vertex) || m.vertex < 1 || m.vertex > d.segments.length || !Number.isFinite(m.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function bf(n) {
        const i = n.viewAssets;
        if (i) {
            if (Object.keys(i).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const s of [i.references, i.materials]) {
                if (!Array.isArray(s) || s.length > 256)
                    throw new RangeError("View asset budget");
                const h = new Set;
                for (const o of s) {
                    if (Object.keys(o).some(l => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(l)) || o.flipX !== void 0 && typeof o.flipX != "boolean" || o.flipY !== void 0 && typeof o.flipY != "boolean" || o.pins !== void 0 && (!Array.isArray(o.pins) || o.pins.length > 256 || o.pins.some(l => !l || typeof l != "object" || !Object.keys(l).length || Object.entries(l).some(([d, u]) => !n.parameters.some($ => $.id === d && u >= $.min && u <= $.max) || !Number.isFinite(u)))) || !o.id?.trim() || h.has(o.id) || !n.textures?.some(l => l.id === o.textureId) || !Number.isFinite(o.rotation) || !Number.isFinite(o.opacity) || o.opacity < 0 || o.opacity > 1 || !o.rect || Object.keys(o.rect).sort().join() !== "height,left,top,width" || !Object.values(o.rect).every(Number.isFinite) || o.rect.width <= 0 || o.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    h.add(o.id);
                }
            }
        }
    }
    function If(n) {
        const i = n.deformPaths ?? [];
        if (!Array.isArray(i) || i.length > 4096)
            throw new RangeError("Path budget");
        const s = new Set;
        for (const h of i) {
            const o = n.meshes.find(l => l.id === h.drawableId);
            if (!o || !h.id?.trim() || s.has(h.id) || Object.keys(h).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(h.width) || h.width < 0 || !Number.isFinite(h.hardness) || h.hardness < 0 || h.hardness > 100 || ![2, 3].includes(h.editLevel) || typeof h.closed != "boolean" || !Array.isArray(h.points) || h.points.length < (h.closed ? 3 : 2) || h.points.length > 128)
                throw new RangeError("Invalid deform path");
            s.add(h.id);
            for (const l of h.points) {
                if (Object.keys(l).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof l.corner != "boolean" || ![l.a, l.b, l.c].every(u => Number.isInteger(u) && u >= 0 && u < o.forms[0].length / 2) || ![l.wa, l.wb, l.wc].every(Number.isFinite) || Math.abs(l.wa + l.wb + l.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let d = !1;
                for (let u = 0; u < o.indices.length; u += 3)
                    o.indices[u] === l.a && o.indices[u + 1] === l.b && o.indices[u + 2] === l.c && (d = !0);
                if (!d)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function vl(n, i) {
        const s = [], h = new Set;
        for (; i !== null;) {
            if (h.has(i))
                throw new RangeError("Material folder cycle");
            h.add(i);
            const o = n.folders.find(l => l.id === i);
            if (!o)
                throw new RangeError("Missing material folder");
            s.push(o), i = o.parentId;
        }
        return s;
    }
    function ul(n) {
        if (!n || typeof n != "object" || Object.keys(n).some(d => !["folders", "items"].includes(d)) || !Array.isArray(n.folders) || !Array.isArray(n.items) || n.folders.length > 4096 || n.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(n)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const d of [...n.folders, ...n.items])
            if (d.tags !== void 0 && (!Array.isArray(d.tags) || d.tags.length > 32 || new Set(d.tags).size !== d.tags.length || d.tags.some(u => typeof u != "string" || !u || u.length > 64 || /[\s,;#]/u.test(u) || [...u].some($ => $.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const i = new Set, s = d => typeof d == "string" && d.length > 0 && d.length <= 1024 && ![...d].some(u => u.charCodeAt(0) < 32 || u.charCodeAt(0) === 127);
        for (const d of [...n.folders, ...n.items]) {
            if (!d || typeof d != "object" || !s(d.id) || !s(d.name) || i.has(d.id))
                throw new RangeError("Invalid material metadata");
            i.add(d.id);
        }
        const h = d => s(d) && ![".", ".."].includes(d) && !/[\\/:]/.test(d), o = new Set;
        for (const d of n.folders) {
            if (Object.keys(d).some($ => !["id", "name", "parentId", "tags"].includes($)) || !h(d.name) || d.parentId !== null && !s(d.parentId))
                throw new RangeError("Invalid material folder");
            const u = JSON.stringify([d.parentId, d.name]);
            if (o.has(u))
                throw new RangeError("Duplicate material folder");
            o.add(u), vl(n, d.id);
        }
        const l = new Set;
        for (const d of n.items) {
            if (Object.keys(d).some(g => !["id", "name", "folderId", "path", "tags", "placement"].includes(g)) || !h(d.name) || d.folderId !== null && !s(d.folderId) || !s(d.path) || d.path.includes("\\") || d.path.includes(":") || d.path.split("/").some(g => !g || g === "." || g === ".."))
                throw new RangeError("Invalid material path");
            const u = d.path.split("/"), $ = u.pop(), f = vl(n, d.folderId).reverse().map(g => g.name).join("/");
            if (u.join("/") !== f || $.replace(/\.[^.]+$/, "") !== d.name || l.has(d.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (d.placement != null) {
                const g = d.placement;
                if (Object.keys(g).sort().join(",") !== "height,left,top,width" || !Object.values(g).every(Number.isFinite) || g.width <= 0 || g.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            l.add(d.path);
        }
    }
    function Ef(n) {
        if (!n || Object.keys(n).some(i => !["anchors", "head", "roll"].includes(i)) || !Array.isArray(n.anchors) || n.anchors.length !== 6 || !Array.isArray(n.head) || n.head.length !== 4 || ![...n.anchors, ...n.head].every(Number.isFinite) || n.anchors[2] <= n.anchors[0] || n.anchors[3] <= n.anchors[1] || n.roll !== void 0 && !Number.isFinite(n.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function Af(n) {
        const i = n.authoring?.swingAuthors;
        if (i === void 0)
            return;
        if (!Array.isArray(i))
            throw new RangeError("Invalid swing authors");
        const s = new Set, h = (l, d) => {
            if (!l || Object.keys(l).sort().join() !== [...d].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, o = l => {
            if (!Array.isArray(l) || l.some(d => typeof d != "string" || !d.trim()) || new Set(l).size !== l.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const l of i) {
            if (h(l, ["id", "name", "targets", "motions", "journal"]), typeof l.id != "string" || !l.id.trim() || s.has(l.id) || typeof l.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (s.add(l.id), o(l.targets), !l.targets.length || !Array.isArray(l.motions) || !l.motions.length || l.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const d = new Set;
            for (const u of l.motions) {
                if (h(u, ["config", "parameterIds", "generatedIds"]), o(u.parameterIds), o(u.generatedIds), !u.generatedIds.length || d.has(u.config.kind))
                    throw new RangeError("Invalid swing author direction");
                d.add(u.config.kind);
                for (const $ of u.generatedIds) {
                    const f = n.authoring?.swings?.find(g => g.id === $);
                    if (!f || f.authorGroup !== l.id || JSON.stringify(f.swingAuthor) !== JSON.stringify(u.config) || JSON.stringify(f.swingNative?.parameterIds) !== JSON.stringify(u.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(l.journal))
                throw new RangeError("Invalid swing author journal");
            for (const u of l.journal)
                h(u, ["added", "removed"]), o(u.added), o(u.removed);
        }
    }
    function Mf(n) {
        const i = n.authoring?.hairPhysics;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 32)
            throw new RangeError("Hair physics budget");
        const s = new Set;
        for (const h of i) {
            if (!h || typeof h.id != "string" || !h.id || s.has(h.id) || !n.parameters.some(o => o.id === h.output) || !Array.isArray(h.inputs) || h.inputs.length !== 4 || h.inputs.some(o => !n.parameters.some(l => l.id === o.parameterId) || !Number.isFinite(o.weight) || o.weight < 0 || o.weight > 100 || !["X", "Angle"].includes(o.type) || typeof o.reflect != "boolean") || !h.normalization || [h.normalization.position, h.normalization.angle].some(o => !Array.isArray(o) || o.length !== 3 || !o.every(Number.isFinite) || !(o[0] < o[1] && o[1] < o[2])) || !Array.isArray(h.vertices) || h.vertices.length !== 2 || h.vertices.some(o => ![o.x, o.y, o.mobility, o.delay, o.acceleration, o.radius].every(Number.isFinite) || o.mobility < 0 || o.mobility > 1 || o.radius < 0 || o.delay < 0) || h.vertexIndex !== 1 || ![h.scale, h.weight, h.angleScale].every(Number.isFinite) || typeof h.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            s.add(h.id);
        }
    }
    function zf(n) {
        const i = Float32Array.from(n);
        for (let s = 0; s < i.length; s++)
            if (!Number.isFinite(i[s]) || s > 0 && i[s] <= i[s - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return i;
    }
    const Nf = 1e6;
    function Zt(n) {
        const i = new Set;
        let s = 1;
        return { axes: n.map(o => {
                if (!o.parameterId || i.has(o.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                i.add(o.parameterId);
                const l = zf(o.keys);
                if (!l.length)
                    throw new RangeError("Grid axis must have keys");
                if (s *= l.length, !Number.isSafeInteger(s) || s > Nf)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: o.parameterId, keys: l };
            }), cellCount: s };
    }
    function Uo(n) { return structuredClone({ schemaVersion: 1, parameters: n.parameters, rotations: n.rotations, ...n.authoring?.nativeCascade ? { nativeCascade: n.authoring.nativeCascade } : {}, meshes: n.meshes.map(i => ({ id: i.id, parentId: i.parentId, ...i.textureId !== void 0 ? { textureId: i.textureId } : {}, ...i.uvs ? { uvs: Array.from(i.uvs) } : {}, grid: i.grid.axes.map(s => ({ parameterId: s.parameterId, keys: Array.from(s.keys) })), forms: i.forms.map(s => Array.from(s)), indices: Array.from(i.indices) })) }); }
    function a1(n) {
        if (!n || n.schemaVersion !== 1 || !Array.isArray(n.meshes) || n.meshes.length > 256 || Object.keys(n).some(o => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(o)))
            throw new RangeError("Invalid generated rig");
        const i = n.meshes.map(o => {
            if (!o || Object.keys(o).some(l => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(l)) || !Array.isArray(o.grid) || o.grid.length > 4 || o.grid.some(l => !l || Object.keys(l).sort().join() !== "keys,parameterId" || typeof l.parameterId != "string" || !Array.isArray(l.keys) || l.keys.length > 256 || l.keys.some(d => typeof d != "number" || !Number.isFinite(d))) || !Array.isArray(o.indices) || o.indices.length > 393216 || o.indices.some(l => !Number.isInteger(l) || l < 0 || l > 65535) || !Array.isArray(o.forms) || o.forms.length > 256 || o.forms.some(l => !Array.isArray(l) || l.length > 131072 || l.some(d => typeof d != "number" || !Number.isFinite(d))) || o.uvs !== void 0 && (!Array.isArray(o.uvs) || o.uvs.some(l => typeof l != "number" || !Number.isFinite(l))))
                throw new RangeError("Invalid generated mesh");
            return { ...o, grid: Zt(o.grid), forms: o.forms.map(l => new Float32Array(l)), indices: new Uint16Array(o.indices), uvs: o.uvs ? new Float32Array(o.uvs) : void 0 };
        }), s = { schemaVersion: 1, parameters: structuredClone(n.parameters), rotations: structuredClone(n.rotations), meshes: i, ...n.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(n.nativeCascade) } } : {} }, h = [...new Set(s.meshes.flatMap(o => o.textureId === void 0 ? [] : [o.textureId]))];
        return n1({ ...s, textures: h.map(o => ({ id: o, width: 1, height: 1, rgba: new Uint8Array(4) })) }), s;
    }
    function jf(n) {
        if (n !== void 0) {
            if (!n || Object.keys(n).some(i => !["baseline", "generation", "version", "issues"].includes(i)) || n.version !== 1 || !Number.isSafeInteger(n.generation) || n.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (n.issues !== void 0 && (!Array.isArray(n.issues) || n.issues.length > 4096 || n.issues.some(i => !i || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(i.kind) || typeof i.target != "string" || i.field !== void 0 && typeof i.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            a1(n.baseline);
        }
    }
    function cl(n, i) { return n.authoring?.objectChannelOverrides?.find(s => s.target.kind === i.kind && s.target.id === i.id)?.channels; }
    function Rf(n) {
        const i = n.authoring?.objectChannelOverrides;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 768)
            throw new RangeError("Override budget");
        const s = (o, l) => {
            if (!o || typeof o != "object" || Array.isArray(o) || Object.keys(o).some(d => !l.includes(d)))
                throw new RangeError("Invalid override fields");
        }, h = new Set;
        for (const o of i) {
            s(o, ["target", "channels"]), s(o.target, ["kind", "id"]);
            const { kind: l, id: d } = o.target, u = l === "mesh" ? n.meshes : l === "part" ? n.authoring?.parts : l === "glue" ? n.authoring?.glues : void 0;
            if (typeof d != "string" || !u?.some(f => f.id === d))
                throw new RangeError("Missing override target");
            const $ = `${l}:${d}`;
            if (h.has($))
                throw new RangeError("Duplicate override target");
            h.add($), s(o.channels, l === "glue" ? ["intensity"] : l === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [f, g] of Object.entries(o.channels))
                if (f === "positions") {
                    const w = n.meshes.find(m => m.id === d)?.forms[0]?.length ?? 0;
                    if (l !== "mesh" || !Array.isArray(g) || g.length !== w || w < 6 || w > 131072 || w % 2 || Array.from(g).some(m => typeof m != "number" || !Number.isFinite(Math.fround(m))))
                        throw new RangeError("Invalid override positions");
                }
                else if (f === "visible" || f === "culling" || f === "invertMask") {
                    if (typeof g != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (f === "multiply" || f === "screen") {
                    if (!Array.isArray(g) || g.length !== 3 || g.some(w => !Number.isFinite(w) || w < 0 || w > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof g != "number" || !Number.isFinite(g) || f !== "drawOrder" && (g < 0 || g > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function Cf(n) {
        const i = n.authoring?.objectBlendShapes;
        if (i === void 0)
            return;
        const s = () => { throw new RangeError("Invalid object blend shape"); }, h = (f, g, w = []) => { (!f || typeof f != "object" || Array.isArray(f) || g.some(m => !(m in f)) || Object.keys(f).some(m => ![...g, ...w].includes(m))) && s(); }, o = f => typeof f == "number" && Number.isFinite(f), l = f => o(f) && f >= 0 && f <= 1, d = f => n.parameters.find(g => g.id === f) ?? s();
        (!Array.isArray(i) || i.length > 1024) && s();
        const u = new Set;
        let $ = 0;
        for (const f of i) {
            h(f, ["id", "target", "binding"]), (typeof f.id != "string" || !f.id.length || f.id.length > 256 || u.has(f.id)) && s(), u.add(f.id), h(f.target, ["kind", "id"]);
            const { kind: g, id: w } = f.target;
            typeof w != "string" && s();
            const m = n.meshes.find(M => M.id === w);
            (g === "mesh" ? m : g === "part" ? n.authoring?.parts?.find(M => M.id === w) : g === "glue" && n.authoring?.glues?.find(M => M.id === w)) || s();
            const p = f.binding;
            h(p, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const A = d(p.parameterId);
            (!Array.isArray(p.keys) || p.keys.length < 2 || p.keys.length > 64 || p.keys.some((M, z) => !o(M) || M < A.min || M > A.max || z > 0 && M <= p.keys[z - 1]) || !Number.isInteger(p.neutralIndex) || p.neutralIndex < 0 || p.neutralIndex >= p.keys.length || !Array.isArray(p.forms) || p.forms.length !== p.keys.length || p.forms[p.neutralIndex] !== null) && s();
            for (const M of p.forms)
                if (M !== null) {
                    h(M, [], g === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : g === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(M).length || s();
                    for (const z of ["opacity", "intensity"])
                        M[z] !== void 0 && !l(M[z]) && s();
                    M.drawOrder !== void 0 && (!o(M.drawOrder) || Math.abs(M.drawOrder) > 1e6) && s();
                    for (const z of ["multiply", "screen"])
                        M[z] !== void 0 && (!Array.isArray(M[z]) || M[z].length !== 3 || !M[z].every(l)) && s();
                    M.positions !== void 0 && (!Array.isArray(M.positions) || M.positions.length !== m.forms[0].length || !M.positions.every(o)) && s(), $ += (M.positions?.length ?? 0) + 9, $ > 1e6 && s();
                }
            if (p.limits !== void 0) {
                (!Array.isArray(p.limits) || p.limits.length > 64) && s();
                const M = new Set;
                for (const z of p.limits) {
                    h(z, ["parameterId", "points"]);
                    const _e = d(z.parameterId);
                    M.has(z.parameterId) && s(), M.add(z.parameterId), (!Array.isArray(z.points) || !z.points.length || z.points.length > 64) && s(), z.points.forEach((Q, B) => { h(Q, ["value", "weight"]), (!o(Q.value) || Q.value < _e.min || Q.value > _e.max || !l(Q.weight) || B > 0 && Q.value <= z.points[B - 1].value) && s(); });
                }
            }
        }
    }
    function dl(n) {
        const i = n.authoring?.nativeCascade;
        if (!i)
            return;
        const s = (f, g, w = []) => {
            if (!f || typeof f != "object" || Array.isArray(f) || g.some(m => !(m in f)) || Object.keys(f).some(m => ![...g, ...w].includes(m)))
                throw new RangeError(`Invalid native cascade fields: expected ${g.join(",")}; got ${Object.keys(f ?? {}).join(",")}`);
        };
        if (s(i, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), i.coordinateSpace !== "cubism-y-down" || !Array.isArray(i.deformers) || i.deformers.length > 256 || !Array.isArray(i.bindings) || i.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const h = new Set;
        let o = 0;
        for (const f of i.deformers) {
            if (s(f, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "handleLength", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof f.id != "string" || !f.id || f.id.length > 128 || h.has(f.id) || !["warp", "rotation"].includes(f.type))
                throw new RangeError("Native cascade node");
            if (f.partId != null && !n.authoring?.parts?.some(p => p.id === f.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const p of ["enabled", "visible"])
                if (f[p] !== void 0 && typeof f[p] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (h.add(f.id), f.parentId !== null && typeof f.parentId != "string")
                throw new RangeError("Native parent ID");
            if (f.baseAngle !== void 0 && !Number.isFinite(f.baseAngle))
                throw new RangeError("Native base angle");
            if (f.handleLength !== void 0 && (f.type !== "rotation" || typeof f.handleLength != "number" || !Number.isFinite(Math.fround(f.handleLength)) || f.handleLength < 1e-4))
                throw new RangeError("Invalid rotation placement");
            if (f.type === "warp" && (!Number.isInteger(f.rows) || !Number.isInteger(f.columns) || f.rows < 1 || f.columns < 1 || f.rows > 64 || f.columns > 64 || typeof f.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in f) {
                const p = f.geometryOverrides;
                s(p, [], f.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const A = z => typeof z == "number" && Number.isFinite(z) && Number.isFinite(Math.fround(z)), M = (z, _e) => {
                    if (!Array.isArray(z) || z.length !== _e || Object.keys(z).length !== _e)
                        return !1;
                    for (let Q = 0; Q < _e; Q++)
                        if (!Object.prototype.hasOwnProperty.call(z, Q) || !A(z[Q]))
                            return !1;
                    return !0;
                };
                if (!p || "origin" in p && !M(p.origin, 2) || "angleDegrees" in p && !A(p.angleDegrees) || "scale" in p && (!A(p.scale) || p.scale < 0) || "controlPoints" in p && !M(p.controlPoints, 2 * (f.rows + 1) * (f.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (f.channelOverrides) {
                s(f.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const p = f.channelOverrides;
                if (p.opacity !== void 0 && (!Number.isFinite(p.opacity) || p.opacity < 0 || p.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const A of ["multiplyColor", "screenColor"])
                    if (p[A] !== void 0 && (!Array.isArray(p[A]) || p[A].length !== 4 || p[A].some(M => !Number.isFinite(M) || M < 0 || M > 1)))
                        throw new RangeError("Native override color");
                for (const A of ["reflectX", "reflectY"])
                    if (p[A] !== void 0 && (f.type !== "rotation" || typeof p[A] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (f.channelGrids !== void 0) {
                s(f.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [p, A] of Object.entries(f.channelGrids)) {
                    if (s(A, ["axes", "cells"]), !Array.isArray(A.axes) || A.axes.length > 8 || !Array.isArray(A.cells))
                        throw new RangeError("Native channel grid");
                    let M = 1;
                    const z = new Set;
                    for (const B of A.axes) {
                        s(B, ["parameterId", "keys"]);
                        const V = n.parameters.find(J => J.id === B.parameterId);
                        if (!V || z.has(B.parameterId) || !Array.isArray(B.keys) || !B.keys.length || B.keys.some((J, ve) => typeof J != "number" || !Number.isFinite(Math.fround(J)) || J < V.min || J > V.max || Math.fround(J) < V.min || Math.fround(J) > V.max || ve > 0 && Math.fround(J) <= Math.fround(B.keys[ve - 1])))
                            throw new RangeError("Native channel axis");
                        if (z.add(B.parameterId), M *= B.keys.length, !Number.isSafeInteger(M) || M > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (o += M, o > 262144 || A.cells.length > M)
                        throw new RangeError("Native channel global budget");
                    const _e = new Set, Q = B => typeof B == "number" && Number.isFinite(B) && B >= 0 && B <= 1;
                    for (const B of A.cells) {
                        if (s(B, ["coordinate", "form"]), !Array.isArray(B.coordinate) || B.coordinate.length !== A.axes.length || B.coordinate.some((V, J) => !Number.isInteger(V) || V < 0 || V >= A.axes[J].keys.length) || _e.has(B.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (_e.add(B.coordinate.join(",")), p === "reflectX" || p === "reflectY") {
                            if (s(B.form, ["kind", "flag"]), B.form.kind !== "Flag" || typeof B.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (p === "opacity") {
                            if (s(B.form, ["kind", "value"]), B.form.kind !== "Scalar" || !Q(B.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (s(B.form, ["kind", "color"]), B.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (s(B.form.color, ["red", "green", "blue"]), !Object.values(B.form.color).every(Q))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (s(f.grid, ["axes", "cells"]), !Array.isArray(f.grid.axes) || !Array.isArray(f.grid.cells) || f.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let g = 1;
            const w = new Set;
            for (const p of f.grid.axes) {
                s(p, ["parameterId", "keys"]);
                const A = n.parameters.find(M => M.id === p.parameterId);
                if (!A || w.has(p.parameterId) || !Array.isArray(p.keys) || !p.keys.length || p.keys.some((M, z) => !Number.isFinite(M) || M < A.min || M > A.max || z > 0 && M <= p.keys[z - 1]))
                    throw new RangeError("Native axis");
                w.add(p.parameterId), g *= p.keys.length;
            }
            if (!Number.isSafeInteger(g) || g > 65536 || g !== f.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const m = new Set;
            for (const p of f.grid.cells) {
                if (s(p, ["coordinate", "form"]), !Array.isArray(p.coordinate) || p.coordinate.length !== f.grid.axes.length || p.coordinate.some((M, z) => !Number.isInteger(M) || M < 0 || M >= f.grid.axes[z].keys.length) || m.has(p.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                m.add(p.coordinate.join(",")), s(p.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const A = p.form;
                for (const M of ["angleDegrees", "scale", "opacity"])
                    if (A[M] !== void 0 && (!Number.isFinite(A[M]) || M === "opacity" && (A[M] < 0 || A[M] > 1)))
                        throw new RangeError("Native scalar");
                for (const M of ["reflectX", "reflectY"])
                    if (A[M] !== void 0 && typeof A[M] != "boolean")
                        throw new RangeError("Native flag");
                for (const [M, z] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", f.type === "warp" ? 2 * (f.rows + 1) * (f.columns + 1) : 0]]) {
                    const _e = A[M];
                    if (_e !== void 0 && (!Array.isArray(_e) || _e.length !== z || _e.some(Q => !Number.isFinite(Q))))
                        throw new RangeError("Native vector");
                    if ((M === "multiplyColor" || M === "screenColor") && _e?.some(Q => Q < 0 || Q > 1))
                        throw new RangeError("Native color range");
                    o += _e?.length ?? 0;
                }
                if (f.type === "warp" && !A.controlPoints)
                    throw new RangeError("Missing native control points");
                if (o > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const f of i.deformers) {
            if (f.blendShapes === void 0)
                continue;
            if (!Array.isArray(f.blendShapes) || f.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const g = new Set;
            for (const w of f.blendShapes) {
                if (s(w, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !n.parameters.find(p => p.id === w.parameterId) || typeof w.id != "string" || !w.id || g.has(w.id) || !Array.isArray(w.keys) || !Array.isArray(w.forms) || w.keys.length > 64 || w.keys.length !== w.forms.length || !Number.isInteger(w.neutralIndex) || w.neutralIndex < 0 || w.neutralIndex >= w.keys.length || w.keys[w.neutralIndex] !== 0 || w.keys.some((p, A) => !Number.isFinite(p) || A > 0 && p <= w.keys[A - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (g.add(w.id), w.forms[w.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const p of w.forms) {
                    if (p === null)
                        continue;
                    const A = { ...f, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: p }] } };
                    delete A.blendShapes, dl({ ...n, authoring: { ...n.authoring, nativeCascade: { ...i, deformers: [{ ...A, parentId: null }], bindings: [] } } });
                }
                if (w.limits !== void 0) {
                    if (!Array.isArray(w.limits) || w.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const p of w.limits) {
                        if (s(p, ["parameterId", "points"]), !n.parameters.some(A => A.id === p.parameterId) || !Array.isArray(p.points) || !p.points.length || p.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let A = 0; A < p.points.length; A++) {
                            const M = p.points[A];
                            if (s(M, ["value", "weight"]), !Number.isFinite(M.value) || !Number.isFinite(M.weight) || M.weight < 0 || M.weight > 1 || A > 0 && M.value <= p.points[A - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const l = new Set, d = new Set, u = f => {
            if (d.has(f))
                return;
            const g = i.deformers.find(w => w.id === f);
            if (!g)
                throw new RangeError("Missing native parent");
            if (l.has(f))
                throw new RangeError("Native cascade cycle");
            l.add(f), g.parentId !== null && u(g.parentId), l.delete(f), d.add(f);
        };
        for (const f of i.deformers)
            u(f.id);
        const $ = new Set;
        for (const f of i.bindings) {
            if (s(f, ["meshId", "parentId"], ["skinPose"]), f.skinPose !== void 0 && (!f.skinPose || typeof f.skinPose != "object" || Array.isArray(f.skinPose) || Object.entries(f.skinPose).some(([w, m]) => { const p = n.parameters.find(A => A.id === w); return !p || typeof m != "number" || !Number.isFinite(m) || m < p.min || m > p.max; })))
                throw new RangeError("Invalid skin bind pose");
            const g = n.meshes.find(w => w.id === f.meshId);
            if (!g || $.has(f.meshId) || f.parentId !== null && !h.has(f.parentId))
                throw new RangeError("Native binding");
            if ($.add(f.meshId), g.parentId !== null || n.authoring?.warps?.some(w => w.meshIds.includes(g.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function kl(n) {
        const i = n.authoring;
        if (!i)
            return;
        const s = new Set, h = f => {
            if (typeof f != "string" || !f || f.length > 64 || s.has(f))
                throw new RangeError("Invalid deformation id");
            s.add(f);
        }, o = (f, g) => {
            if (Object.keys(f).sort().join("|") !== g.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, l = i.warps ?? [], d = i.glues ?? [], u = i.swings ?? [], $ = i.modelPresets ?? [];
        if (![l, d, u, $].every(f => Array.isArray(f) && f.length <= 128))
            throw new RangeError("Deformation budget");
        for (const f of l) {
            if (h(f.id), o(f, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(f.cols) || !Number.isInteger(f.rows) || f.cols < 1 || f.rows < 1 || f.cols > 32 || f.rows > 32 || typeof f.bilinear != "boolean" || !Array.isArray(f.bounds) || f.bounds.length !== 4 || f.bounds.some(w => !Number.isFinite(w)) || f.bounds[2] <= 0 || f.bounds[3] <= 0 || !Array.isArray(f.meshIds) || !f.meshIds.length || new Set(f.meshIds).size !== f.meshIds.length || f.meshIds.some(w => !n.meshes.some(m => m.id === w)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(f.axes) || f.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (f.axes.some(w => !w || !Array.isArray(w.keys) || Object.keys(w).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const g = Zt(f.axes);
            if (g.cellCount > 256 || f.axes.some(w => !n.parameters.some(m => m.id === w.parameterId && w.keys.every(p => p >= m.min && p <= m.max))) || !Array.isArray(f.forms) || f.forms.length !== g.cellCount || f.forms.some(w => !Array.isArray(w) || w.length !== (f.cols + 1) * (f.rows + 1) * 2 || w.some(m => !Number.isFinite(m))))
                throw new RangeError("Invalid warp forms");
        }
        for (const f of l) {
            if (f.parentId !== null && typeof f.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const g = new Set([f.id]);
            let w = f.parentId;
            for (; w !== null;) {
                const m = l.find(p => p.id === w);
                if (!m || g.has(w) || f.meshIds.some(p => !m.meshIds.includes(p)))
                    throw new RangeError("Invalid warp hierarchy");
                if (g.size >= 32)
                    throw new RangeError("Warp nesting budget");
                g.add(w), w = m.parentId;
            }
        }
        for (const f of n.meshes) {
            const g = l.filter(w => w.meshIds.includes(f.id));
            if (g.filter(w => !g.some(m => m.parentId === w.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const f of d) {
            h(f.id), o(f, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const g = n.meshes.find(p => p.id === f.meshA), w = n.meshes.find(p => p.id === f.meshB);
            if (!g || !w || g === w || !Number.isFinite(f.intensity) || f.intensity < 0 || f.intensity > 1 || !Array.isArray(f.pairs) || !f.pairs.length || f.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const m = new Set;
            for (const p of f.pairs) {
                if (o(p, ["a", "b", "weightA", "weightB"]), !Number.isInteger(p.a) || !Number.isInteger(p.b) || p.a < 0 || p.b < 0 || p.a >= g.forms[0].length / 2 || p.b >= w.forms[0].length / 2 || ![p.weightA, p.weightB].every(A => Number.isFinite(A) && A >= 0 && A <= 1) || m.has(`${p.a}:${p.b}`))
                    throw new RangeError("Invalid glue pair");
                m.add(`${p.a}:${p.b}`);
            }
        }
        for (const f of u) {
            if (h(f.id), f.authorGroup !== void 0 && (typeof f.authorGroup != "string" || !f.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (o(f, ["id", "warpId", "parameterId", "amplitude", "axis", ...f.swingNative ? ["swingNative"] : [], ...f.swingAuthor ? ["swingAuthor"] : [], ...f.authorGroup !== void 0 ? ["authorGroup"] : []]), !l.some(g => g.id === f.warpId) || !n.parameters.some(g => g.id === f.parameterId && g.min < g.max) || !Number.isFinite(f.amplitude) || Math.abs(f.amplitude) > 10 || !["x", "y"].includes(f.axis))
                throw new RangeError("Invalid swing");
        }
        for (const f of u) {
            if (f.swingAuthor !== void 0) {
                const m = f.swingAuthor;
                if (!m || typeof m != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(m.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: p, ...A } = f;
                if (kl({ ...n, authoring: { ...i, swings: [{ ...A, swingNative: { ...f.swingNative, shape: { ...m, fulcrum: m.fulcrum === "AUTO" ? "TOP" : m.fulcrum } } }] } }), !f.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!f.swingNative)
                continue;
            const g = f.swingNative;
            o(g, ["shape", "parameterIds", "scale"]);
            const w = g.shape;
            if (o(w, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), o(w.placement, ["tilt", "x", "y"]), w.version !== 1 || !["LATERAL", "VERTICAL"].includes(w.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(w.fulcrum) || typeof w.flip != "boolean" || !Number.isInteger(w.segments) || w.segments < 1 || w.segments > 3 || ![w.magnitude, w.lift, w.softness, w.zoom, w.parallel].every(m => Number.isFinite(m) && m >= 0 && m <= 1) || !Object.values(w.placement).every(m => Number.isFinite(m)) || Math.abs(w.placement.tilt) > 75 || Math.abs(w.placement.x) > 1 || Math.abs(w.placement.y) > 1 || !Array.isArray(g.parameterIds) || g.parameterIds.length !== w.segments || !g.parameterIds.every(m => n.parameters.some(p => p.id === m && p.min < p.max)) || !Array.isArray(g.scale) || g.scale.length !== 2 || !g.scale.every(m => Number.isFinite(m) && m > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const f of $) {
            if (h(f.id), o(f, ["id", "name", "parameters"]), typeof f.name != "string" || !f.name || f.name.length > 120 || !f.parameters || typeof f.parameters != "object" || Array.isArray(f.parameters) || Object.keys(f.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [g, w] of Object.entries(f.parameters)) {
                const m = n.parameters.find(p => p.id === g);
                if (!m || !Number.isFinite(w) || w < m.min || w > m.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function Sf(n) {
        const i = n.authoring?.parameterSprings;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 32)
            throw new RangeError("Spring budget");
        const s = new Set, h = new Set;
        for (const o of i) {
            if (!o || typeof o != "object" || Object.keys(o).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof o.id != "string" || !o.id || o.id.length > 64 || s.has(o.id) || h.has(o.output) || !n.parameters.some(l => l.id === o.input) || !n.parameters.some(l => l.id === o.output) || o.input === o.output || !Number.isFinite(o.stiffness) || o.stiffness < .01 || o.stiffness > 400 || !Number.isFinite(o.damping) || o.damping < 0 || o.damping > 40 || !Number.isFinite(o.gain) || Math.abs(o.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            s.add(o.id), h.add(o.output);
        }
        if (i.some(o => h.has(o.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const Of = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function qf(n) {
        const i = n.authoring?.vertexGroups;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 1024)
            throw new RangeError("Vertex group budget");
        const s = new Set;
        let h = 0;
        for (const o of i) {
            if (!o || Object.keys(o).some(u => !["meshId", "name", "kind", "weights"].includes(u)) || typeof o.name != "string" || !o.name.trim() || o.name.length > 256 || !Of.includes(o.kind))
                throw new RangeError("Invalid vertex group");
            const l = n.meshes.find(u => u.id === o.meshId), d = JSON.stringify([o.meshId, o.name]);
            if (!l || s.has(d) || !Array.isArray(o.weights) || o.weights.length !== l.forms[0].length / 2 || o.weights.some(u => typeof u != "number" || !Number.isFinite(u) || u < 0 || u > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (s.add(d), h += o.weights.length, h > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function Tf(n, i) {
        const s = (o, l) => {
            if (!o || typeof o != "object" || Array.isArray(o) || Object.keys(o).some(d => !l.includes(d)))
                throw new RangeError("Invalid expression fields");
        };
        if (s(n, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof n.id != "string" || !n.id.length || n.id.length > 256 || typeof n.name != "string" || !n.name.length || n.name.length > 256 || ![n.fadeIn, n.fadeOut].every(o => Number.isFinite(o) && o >= 0) || !Array.isArray(n.parameters) || n.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const h = new Set;
        for (const o of n.parameters) {
            if (s(o, ["parameterId", "value", "blend"]), h.has(o.parameterId) || !i.parameters.some(l => l.id === o.parameterId) || !Number.isFinite(o.value) || !["Add", "Multiply", "Overwrite"].includes(o.blend))
                throw new RangeError("Invalid expression parameter");
            h.add(o.parameterId);
        }
    }
    function Ff(n) {
        const i = n.authoring?.expressions ?? [];
        if (!Array.isArray(i) || i.length > 128)
            throw new RangeError("Expression budget");
        const s = new Set;
        for (const h of i) {
            if (Tf(h, n), s.has(h.id))
                throw new RangeError("Duplicate expression");
            s.add(h.id);
        }
    }
    function Lf(n) {
        const i = n.authoring?.motions ?? [];
        if (!Array.isArray(i) || i.length > 128)
            throw new RangeError("Motion budget");
        const s = new Set;
        let h = 0;
        const o = (l, d) => {
            if (!l || typeof l != "object" || Array.isArray(l) || Object.keys(l).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const l of i) {
            if (o(l, ["id", "name", "duration", "loop", "curves", ...l.fps !== void 0 ? ["fps"] : [], ...l.events !== void 0 ? ["events"] : [], ...l.fadeIn !== void 0 ? ["fadeIn"] : [], ...l.fadeOut !== void 0 ? ["fadeOut"] : []]), l.fps !== void 0 && (!Number.isFinite(l.fps) || l.fps < 1 || l.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const u of [l.fadeIn, l.fadeOut])
                if (u !== void 0 && (!Number.isFinite(u) || u < 0 || u > 3600))
                    throw new RangeError("Invalid fade");
            if (l.events !== void 0) {
                if (!Array.isArray(l.events) || l.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let u = -1, $ = 0;
                for (const f of l.events) {
                    if (o(f, ["time", "value"]), !Number.isFinite(f.time) || f.time < 0 || f.time > l.duration || f.time < u || typeof f.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (u = f.time, $ += new TextEncoder().encode(f.value).length, $ > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof l.id != "string" || !l.id || l.id.length > 240 || s.has(l.id) || typeof l.name != "string" || !l.name || !Number.isFinite(l.duration) || l.duration <= 0 || l.duration > 3600 || typeof l.loop != "boolean" || !Array.isArray(l.curves) || l.curves.length > 256)
                throw new RangeError("Invalid motion");
            s.add(l.id);
            const d = new Set;
            for (const u of l.curves) {
                o(u, ["parameterId", "keys", ...u.fadeIn !== void 0 ? ["fadeIn"] : [], ...u.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const g of [u.fadeIn, u.fadeOut])
                    if (g !== void 0 && (!Number.isFinite(g) || g < -1 || g > 3600))
                        throw new RangeError("Invalid curve fade");
                const $ = n.parameters.find(g => g.id === u.parameterId);
                if (!$ || d.has(u.parameterId) || !Array.isArray(u.keys) || !u.keys.length || u.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                d.add(u.parameterId);
                let f = -1;
                for (const g of u.keys) {
                    if (o(g, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++h > 65536 || !Number.isFinite(g.time) || g.time < 0 || g.time > l.duration || g.time <= f || !Number.isFinite(g.value) || g.value < $.min || g.value > $.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(g.interpolation))
                        throw new RangeError("Invalid motion key");
                    f = g.time;
                    for (const w of [g.outHandle, g.inHandle])
                        if (!Array.isArray(w) || w.length !== 2 || !w.every(Number.isFinite) || w[0] < 0 || w[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function Pf(n) {
        const i = n.authoring?.masks ?? [];
        if (!Array.isArray(i) || i.length > 256)
            throw new RangeError("Mask budget");
        const s = new Set;
        for (const d of i) {
            if (!d || Object.keys(d).sort().join("|") !== "culling|invert|maskedBy|meshId" || s.has(d.meshId) || !n.meshes.some(u => u.id === d.meshId) || !Array.isArray(d.maskedBy) || d.maskedBy.length > 64 || new Set(d.maskedBy).size !== d.maskedBy.length || typeof d.invert != "boolean" || typeof d.culling != "boolean")
                throw new RangeError("Invalid mask");
            s.add(d.meshId);
            for (const u of d.maskedBy)
                if (u === d.meshId || !n.meshes.some($ => $.id === u))
                    throw new RangeError("Invalid mask reference");
        }
        const h = new Map(i.map(d => [d.meshId, d])), o = new Map;
        function l(d, u) {
            if (u.has(d))
                throw new RangeError("Cyclic masks");
            const $ = o.get(d);
            if ($ !== void 0)
                return $;
            u.add(d);
            let f = 0;
            for (const g of h.get(d)?.maskedBy ?? [])
                f = Math.max(f, 1 + l(g, u));
            if (u.delete(d), f > 8)
                throw new RangeError("Mask nesting budget");
            return o.set(d, f), f;
        }
        for (const d of i)
            l(d.meshId, new Set);
    }
    const Df = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], Hf = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function Yf(n) {
        const i = n.authoring;
        if (!i)
            return;
        const s = i.parts ?? [], h = i.appearances ?? [];
        if (!Array.isArray(s) || !Array.isArray(h) || s.length > 256 || h.length > 256)
            throw new RangeError("Appearance budget");
        const o = (m, p) => {
            if (!m || typeof m != "object" || Array.isArray(m) || Object.keys(m).sort().join("|") !== p.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, l = m => typeof m == "number" && Number.isFinite(m) && m >= 0 && m <= 1, d = new Set([...n.parameters, ...n.rotations, ...n.meshes, ...n.textures ?? [], ...i.bones, ...i.layers, ...i.chains ?? [], ...i.poses ?? []].map(m => m.id));
        for (const m of s) {
            if (m.composite && (!m.offscreen || Object.keys(m.composite).some(p => !["alpha", "color", "maskedBy", "invertMask"].includes(p)) || !Df.includes(m.composite.color) || !Hf.includes(m.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (m.composite?.maskedBy && (!Array.isArray(m.composite.maskedBy) || m.composite.maskedBy.length > 64 || new Set(m.composite.maskedBy).size !== m.composite.maskedBy.length || m.composite.maskedBy.some(p => !n.meshes.some(A => A.id === p))))
                throw new RangeError("Invalid Part mask sources");
            if (m.composite?.invertMask !== void 0 && typeof m.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (m.offscreen !== void 0 && typeof m.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (o(m, m.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...m.composite ? ["composite"] : [], ...m.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...m.groupMode !== void 0 ? ["groupMode"] : [], ...m.enabled !== void 0 ? ["enabled"] : [], ...m.composite ? ["composite"] : [], ...m.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof m.id != "string" || !m.id || m.id.length > 240 || d.has(m.id) || typeof m.name != "string" || typeof m.visible != "boolean" || !l(m.opacity) || m.drawOrder !== void 0 && (typeof m.drawOrder != "number" || !Number.isFinite(m.drawOrder)))
                throw new RangeError("Invalid part");
            d.add(m.id);
        }
        for (const m of s) {
            const p = new Set([m.id]);
            let A = m.parentId;
            for (; A !== null;) {
                const M = s.find(z => z.id === A);
                if (!M || p.has(A))
                    throw new RangeError("Part cycle or missing parent");
                p.add(A), A = M.parentId;
            }
        }
        const u = i.partForms ?? [];
        if (!Array.isArray(u) || u.length > 256)
            throw new RangeError("Part animation budget");
        const $ = new Set;
        for (const m of u) {
            if (o(m, ["partId", "axes", "forms"]), !s.some(p => p.id === m.partId) || $.has(m.partId) || !Array.isArray(m.axes) || m.axes.length > 4 || !Array.isArray(m.forms) || m.forms.length > 256)
                throw new RangeError("Invalid part animation");
            $.add(m.partId);
            for (const p of m.axes) {
                o(p, ["parameterId", "keys"]);
                const A = n.parameters.find(M => M.id === p.parameterId);
                if (!A || !Array.isArray(p.keys) || !p.keys.length || p.keys.length > 32 || p.keys.some(M => typeof M != "number" || !Number.isFinite(M) || M < A.min || M > A.max))
                    throw new RangeError("Invalid part axis");
            }
            if (Zt(m.axes).cellCount !== m.forms.length)
                throw new RangeError("Part form coverage");
            for (const p of m.forms) {
                o(p, ["opacity", ...p.multiply !== void 0 ? ["multiply"] : [], ...p.screen !== void 0 ? ["screen"] : []]);
                for (const A of [p.multiply, p.screen])
                    if (A !== void 0 && (!Array.isArray(A) || A.length !== 3 || !A.every(l)))
                        throw new RangeError("Invalid part RGB");
                if (!l(p.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const f = new Set, g = i.appearanceForms ?? [];
        if (!Array.isArray(g) || g.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const m of g) {
            if (o(m, ["meshId", "axes", "forms"]), !n.meshes.some(p => p.id === m.meshId) || f.has(m.meshId) || !Array.isArray(m.axes) || m.axes.length > 4 || !Array.isArray(m.forms) || m.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            f.add(m.meshId);
            for (const p of m.axes) {
                o(p, ["parameterId", "keys"]);
                const A = n.parameters.find(M => M.id === p.parameterId);
                if (!A || !Array.isArray(p.keys) || !p.keys.length || p.keys.length > 32 || p.keys.some(M => typeof M != "number" || !Number.isFinite(M) || M < A.min || M > A.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (Zt(m.axes).cellCount !== m.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const p of m.forms) {
                if (o(p, ["opacity", "drawOrder", "multiply", "screen"]), !l(p.opacity) || !Number.isFinite(p.drawOrder) || Math.abs(p.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const A of [p.multiply, p.screen])
                    if (!Array.isArray(A) || A.length !== 3 || !A.every(l))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const w = new Set;
        for (const m of h) {
            if (o(m, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !n.meshes.some(p => p.id === m.meshId) || w.has(m.meshId) || m.partId !== null && !s.some(p => p.id === m.partId) || typeof m.visible != "boolean" || !l(m.opacity) || typeof m.drawOrder != "number" || !Number.isFinite(m.drawOrder) || Math.abs(m.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(m.blend))
                throw new RangeError("Invalid mesh appearance");
            w.add(m.meshId);
            for (const p of [m.multiply, m.screen])
                if (!Array.isArray(p) || p.length !== 3 || !p.every(l))
                    throw new RangeError("Invalid RGB color");
        }
    }
    const Xf = 32;
    function Bf(n, i) { return i.parentId === n.id && Math.hypot(i.head[0] - n.tail[0], i.head[1] - n.tail[1]) <= 1e-5; }
    function Wf(n) { return new Set([...n.parameters, ...n.rotations, ...n.meshes, ...n.textures ?? [], ...n.authoring?.bones ?? [], ...n.authoring?.layers ?? []].map(i => i.id)); }
    function Gf(n) {
        const i = n.authoring;
        if (!i)
            return;
        const s = i.chains ?? [], h = i.skins ?? [], o = i.poses ?? [];
        if (!Array.isArray(s) || !Array.isArray(h) || !Array.isArray(o) || s.length > 256 || h.length > 256 || o.length > 128)
            throw new RangeError("Skeleton collection budget");
        const l = Wf(n), d = f => {
            if (typeof f != "string" || !f || f.length > 240 || l.has(f))
                throw new RangeError("Skeleton duplicate ID");
            l.add(f);
        }, u = (f, g) => {
            if (!f || typeof f != "object" || Array.isArray(f) || Object.keys(f).sort().join("|") !== g.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const f of s) {
            if (u(f, ["id", "name", "boneIds", "bend"]), d(f.id), typeof f.name != "string" || !Array.isArray(f.boneIds) || f.boneIds.length < 2 || f.boneIds.length > Xf || ![1, -1].includes(f.bend) || new Set(f.boneIds).size !== f.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let g = 0; g < f.boneIds.length; g++) {
                const w = i.bones.find(m => m.id === f.boneIds[g]);
                if (!w)
                    throw new RangeError("Missing chain bone");
                if (g) {
                    const m = i.bones.find(p => p.id === f.boneIds[g - 1]);
                    if (!Bf(m, w))
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(f.boneIds.map(g => i.bones.find(w => w.id === g).parameterId)).size !== f.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const $ = new Set;
        for (const f of h) {
            if (u(f, f.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), f.mode !== void 0 && !["linear", "joint-angle"].includes(f.mode))
                throw new RangeError("Unknown skin mode");
            const g = n.meshes.find(w => w.id === f.meshId);
            if (!g || $.has(f.meshId) || !Array.isArray(f.vertices) || f.vertices.length !== g.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if ($.add(f.meshId), i.bones.some(w => w.drawableIds.includes(f.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const w of f.vertices) {
                if (!Array.isArray(w) || w.length > 4)
                    throw new RangeError("At most four influences");
                const m = new Set;
                let p = 0;
                for (const A of w) {
                    if (u(A, ["boneId", "weight"]), !i.bones.some(M => M.id === A.boneId) || m.has(A.boneId) || !Number.isFinite(A.weight) || A.weight <= 0 || A.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    m.add(A.boneId), p += A.weight;
                }
                if (f.mode === "joint-angle" && w.length > 1 && (w.length !== 2 || i.bones.find(A => A.id === w[1].boneId)?.parentId !== w[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (w.length && Math.abs(p - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const f of o) {
            if (u(f, ["id", "name", "values"]), d(f.id), typeof f.name != "string" || !f.values || typeof f.values != "object" || Array.isArray(f.values) || Object.keys(f.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [g, w] of Object.entries(f.values)) {
                const m = i.bones.find(A => A.id === g), p = n.parameters.find(A => A.id === m?.parameterId);
                if (!m || !p || typeof w != "number" || !Number.isFinite(w) || w < p.min || w > p.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function Uf(n) {
        const i = n.authoring;
        if (!i)
            return;
        if (i.bezierWarps !== void 0) {
            if (!Array.isArray(i.bezierWarps) || i.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const $ = new Set;
            for (const f of i.bezierWarps) {
                const g = f.state, w = i.nativeCascade?.deformers.find(p => p.id === f.id), m = `${f.id}:${f.blendId ?? "base"}:${f.cell}`;
                if (!w || w.type !== "warp" || !Number.isInteger(f.cell) || !(f.blendId ? w.blendShapes?.find(p => p.id === f.blendId)?.forms[f.cell] : w.grid.cells[f.cell]) || $.has(m) || !g || ![g.rows, g.columns].every(p => Number.isInteger(p) && p >= 1 && p <= 16) || !Array.isArray(g.anchors) || g.anchors.length !== (g.rows + 1) * (g.columns + 1) || !g.handles)
                    throw new RangeError("Invalid Bezier record");
                if (g.residual && g.residual.some(p => !Number.isFinite(p)))
                    throw new RangeError("Invalid Bezier residual");
                $.add(m);
                for (const p of [...g.anchors, ...Object.values(g.handles)])
                    if (!Array.isArray(p) || p.length !== 2 || p.some(A => !Number.isFinite(A)))
                        throw new RangeError("Invalid Bezier point");
                for (let p = 0; p <= g.rows; p++)
                    for (let A = 0; A <= g.columns; A++)
                        for (const M of ["left", "right", "top", "bottom"])
                            if (!g.handles[`${p}:${A}:${M}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (qf(n), i.skeletonCalibration && Ef(i.skeletonCalibration), i.skeletonEnabled !== void 0 && typeof i.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const s = ($, f, g = []) => {
            if (!$ || typeof $ != "object" || Array.isArray($) || f.some(w => !(w in $)) || Object.keys($).some(w => ![...f, ...g].includes(w)))
                throw new RangeError("Invalid authoring fields");
        };
        if (s(i, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), jf(i.regeneration), i.generation !== void 0 && cf(i.generation, i.layers), dl(n), Sf(n), kl(n), Af(n), s(i.canvas, ["width", "height"]), !Array.isArray(i.layers) || !Array.isArray(i.bones))
            throw new RangeError("Authoring arrays required");
        for (const $ of i.layers)
            s($, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const $ of i.layers)
            $.classificationOverride !== void 0 && fl($.classificationOverride), $.tags !== void 0 && vf($.tags);
        for (const $ of i.bones) {
            if (s($, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), $.deformerId !== void 0 && (typeof $.deformerId != "string" || !i.nativeCascade?.deformers.some(f => f.id === $.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if ($.role !== void 0 && (typeof $.role != "string" || !$.role))
                throw new RangeError("Invalid bone role");
            if ($.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes($.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray($.drawableIds) || $.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(i.canvas.width) || !Number.isInteger(i.canvas.height) || i.canvas.width < 1 || i.canvas.height < 1 || i.canvas.width * i.canvas.height > 16777216 || i.layers.length > 256 || i.bones.length > 256)
            throw new RangeError("Authoring budget");
        const h = new Set, o = new Set([...n.parameters, ...n.rotations, ...n.meshes, ...n.textures ?? []].map($ => $.id)), l = $ => {
            if (typeof $ != "string" || !$ || $.length > 240 || o.has($))
                throw new RangeError("Authoring duplicate ID");
            o.add($);
        };
        function d($) {
            const f = new Map($.map(g => [g.id, g]));
            for (const g of $) {
                const w = new Set([g.id]);
                let m = g.parentId;
                for (; m !== null;) {
                    if (w.has(m) || !f.has(m))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    w.add(m), m = f.get(m).parentId;
                }
            }
        }
        for (const $ of i.layers) {
            if (l($.id), $.meshId) {
                if (h.has($.meshId))
                    throw new RangeError("Duplicate layer mesh");
                h.add($.meshId);
            }
            if (typeof $.name != "string" || typeof $.visible != "boolean" || !["group", "raster"].includes($.kind) || !Number.isFinite($.opacity) || $.opacity < 0 || $.opacity > 1 || $.bounds.length !== 4 || !$.bounds.every(Number.isFinite) || $.bounds[2] < $.bounds[0] || $.bounds[3] < $.bounds[1])
                throw new RangeError("Invalid source layer");
            if ($.parentId !== null && !i.layers.some(f => f.id === $.parentId && f.kind === "group"))
                throw new RangeError("Invalid layer group");
            if ($.textureId && !n.textures?.some(f => f.id === $.textureId) || $.meshId && !n.meshes.some(f => f.id === $.meshId))
                throw new RangeError("Missing layer resource");
        }
        Gf(n), Yf(n), Cf(n), Rf(n), Mf(n), Pf(n), Ff(n), Lf(n), d(i.layers), d(i.bones);
        const u = new Set;
        for (const $ of i.bones) {
            if ($.ikTarget && (Object.keys($.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite($.ikTarget.x) || !Number.isFinite($.ikTarget.y) || typeof $.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if ($.ik && (Object.keys($.ik).some(g => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(g)) || !Number.isInteger($.ik.chainLength) || $.ik.chainLength < 1 || $.ik.chainLength > 32 || !Number.isInteger($.ik.iterations) || $.ik.iterations < 1 || $.ik.iterations > 256 || !Number.isFinite($.ik.tolerance) || $.ik.tolerance < 1e-8 || $.ik.tolerance > 1 || ![-1, 0, 1].includes($.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            l($.id);
            const f = n.parameters.find(g => g.id === $.parameterId);
            if (!f || f.min < $.minAngle || f.max > $.maxAngle || typeof $.name != "string" || $.head.length !== 2 || $.tail.length !== 2 || ![...$.head, ...$.tail, $.minAngle, $.maxAngle, $.direction].every(g => Number.isFinite(Math.fround(g))) || $.minAngle >= $.maxAngle || Math.hypot($.tail[0] - $.head[0], $.tail[1] - $.head[1]) < 1e-8 || Math.abs($.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const g of $.drawableIds) {
                if (u.has(g) || !n.meshes.some(w => w.id === g))
                    throw new RangeError("Invalid or duplicate bone binding");
                u.add(g);
            }
        }
    }
    function n1(n) {
        if (xf(n), n.materialLibrary !== void 0 && ul(n.materialLibrary), n.parameters.length > 256 || n.rotations.length > 256 || n.meshes.length > 256 || (n.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (n.materialLibrary !== void 0 && ul(n.materialLibrary), Uf(n), If(n), bf(n), n.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const i = new Set, s = new Map, h = u => {
            if (typeof u != "string" || !u || u.length > 256 || i.has(u))
                throw new RangeError("Duplicate/empty ID");
            i.add(u);
        };
        for (const u of n.parameters) {
            if (h(u.id), u.kind !== void 0 && !["normal", "blend_shape"].includes(u.kind))
                throw new RangeError("Invalid parameter kind");
            if (u.repeat !== void 0 && typeof u.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (u.kind === "blend_shape" && (n.meshes.some($ => $.grid.axes.some(f => f.parameterId === u.id)) || n.rotations.some($ => $.angleParameterId === u.id) || n.authoring?.bones.some($ => $.parameterId === u.id) || n.authoring?.appearanceForms?.some($ => $.axes.some(f => f.parameterId === u.id)) || n.authoring?.partForms?.some($ => $.axes.some(f => f.parameterId === u.id)) || n.p1Effects?.physics?.input === u.id || n.p1Effects?.physics?.output === u.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (u.name !== void 0 && (typeof u.name != "string" || !u.name.trim() || u.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![u.min, u.max, u.defaultValue].every($ => Number.isFinite(Math.fround($))) || u.min >= u.max || u.defaultValue < u.min || u.defaultValue > u.max)
                throw new RangeError("Invalid parameter range");
            s.set(u.id, u);
        }
        const o = new Map;
        for (const u of n.textures ?? []) {
            if (h(u.id), !Number.isInteger(u.width) || !Number.isInteger(u.height) || u.width < 1 || u.height < 1 || u.width * u.height > 2048 * 2048 || u.rgba.length !== u.width * u.height * 4)
                throw new RangeError("Invalid texture");
            o.set(u.id, u);
        }
        if (n.p1Effects) {
            const u = n.p1Effects.maskRect;
            if (u && (!Array.isArray(u) || u.length !== 4 || u.some(f => !Number.isFinite(f)) || u[0] >= u[2] || u[1] >= u[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const $ = n.p1Effects.physics;
            if ($ && (!s.has($.input) || !s.has($.output) || $.input === $.output))
                throw new RangeError("Invalid physics references");
        }
        const l = new Map(n.rotations.map(u => [u.id, u]));
        for (const u of n.rotations)
            if (h(u.id), typeof u.transform.flipX != "boolean" || typeof u.transform.flipY != "boolean" || u.angleParameterId !== null && !s.has(u.angleParameterId) || u.angleParameterId === null && u.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(u.degreesPerUnit)) || ![u.transform.angleDegrees, u.transform.scale, u.transform.ox, u.transform.oy].every($ => Number.isFinite(Math.fround($))))
                throw new RangeError("Invalid rotation reference/value");
        const d = u => {
            const $ = new Set;
            for (; u !== null;) {
                if ($.has(u))
                    throw new RangeError("Cyclic parent");
                $.add(u);
                const f = l.get(u);
                if (!f)
                    throw new RangeError("Missing parent");
                u = f.parentId;
            }
        };
        for (const u of n.rotations)
            d(u.id);
        for (const u of n.meshes) {
            h(u.id), d(u.parentId);
            let $ = 1;
            const f = new Set;
            for (const w of u.grid.axes) {
                if (!s.has(w.parameterId) || f.has(w.parameterId) || !w.keys.length)
                    throw new RangeError("Invalid grid axis");
                f.add(w.parameterId);
                for (let m = 0; m < w.keys.length; m++)
                    if (!Number.isFinite(w.keys[m]) || m > 0 && w.keys[m] <= w.keys[m - 1])
                        throw new RangeError("Invalid keys");
                $ *= w.keys.length;
            }
            if ($ !== u.grid.cellCount || $ > 1e6 || u.forms.length !== $)
                throw new RangeError("Invalid grid size");
            const g = u.forms[0]?.length ?? 0;
            if (g !== 0 && g < 6 || g > 131072 || g % 2 || u.forms.some(w => w.length !== g || w.some(m => !Number.isFinite(m))))
                throw new RangeError("Invalid forms");
            if (u.textureId !== void 0 && (!o.has(u.textureId) || !u.uvs || u.uvs.length !== g || u.uvs.some(w => !Number.isFinite(w))))
                throw new RangeError("Invalid texture reference/UV");
            if (u.textureId === void 0 && u.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!u.indices.length && g !== 0 || u.indices.length > 196608 || u.indices.length % 3 || u.indices.some(w => w >= g / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function Kf(n, i, s, h = !1, o = "reject") {
        if (o !== "reject" && o !== "remove" && o !== "cascade")
            throw new RangeError("Unsupported empty glue policy");
        const l = n.authoring?.glues;
        if (!l)
            return n;
        const d = new Set, u = { ...n, authoring: { ...n.authoring, glues: l.map($ => {
                    if ($.meshA !== i && $.meshB !== i)
                        return $;
                    const f = [], g = new Map;
                    for (const w of $.pairs) {
                        const m = $.meshA === i ? s[w.a] : [w.a], p = $.meshB === i ? s[w.b] : [w.b];
                        if ((!m.length || !p.length) && !h)
                            throw new RangeError("Cannot delete a vertex participating in a glue pair without drop-pairs policy");
                        for (const A of m)
                            for (const M of p) {
                                const z = `${A}:${M}`, _e = g.get(z);
                                if (_e) {
                                    if (_e.weightA !== w.weightA || _e.weightB !== w.weightB)
                                        throw new RangeError("Conflicting seam pair weights after remap");
                                    continue;
                                }
                                if (f.length >= 4096)
                                    throw new RangeError("Seam pair budget exceeded");
                                g.set(z, w), f.push({ ...w, a: A, b: M });
                            }
                    }
                    if (!f.length) {
                        if (!h || o !== "remove" && o !== "cascade")
                            throw new RangeError("Seam edit would empty glue; remove glue explicitly first");
                        const w = n.authoring;
                        if (o === "remove" && (w.objectBlendShapes?.some(m => m.target.kind === "glue" && m.target.id === $.id) || w.objectChannelOverrides?.some(m => m.target.kind === "glue" && m.target.id === $.id)))
                            throw new RangeError("Cannot remove referenced empty glue");
                        return d.add($.id), null;
                    }
                    return { ...$, pairs: f };
                }).filter($ => $ !== null) } };
        if (o === "cascade" && d.size) {
            const $ = u.authoring;
            return { ...u, authoring: { ...$, ...$.objectBlendShapes ? { objectBlendShapes: $.objectBlendShapes.filter(f => f.target.kind !== "glue" || !d.has(f.target.id)) } : {}, ...$.objectChannelOverrides ? { objectChannelOverrides: $.objectChannelOverrides.filter(f => f.target.kind !== "glue" || !d.has(f.target.id)) } : {} } };
        }
        return u;
    }
    function Jf(n, i, s, h, o = !0) {
        const l = n.meshes.find(g => g.id === i);
        if (!l || h.length !== s.forms[0].length / 2)
            throw new RangeError("Invalid provenance size");
        const d = l.forms[0].length / 2;
        for (const g of h)
            if (!g.length || g.some(w => !Number.isInteger(w.index) || w.index < 0 || w.index >= d || !Number.isFinite(w.weight) || w.weight <= 0) || Math.abs(g.reduce((w, m) => w + m.weight, 0) - 1) > 1e-9)
                throw new RangeError("Invalid vertex provenance");
        const u = g => h.flatMap(w => [0, 1].map(m => w.reduce((p, A) => p + g[A.index * 2 + m] * A.weight, 0))), $ = n.authoring, f = { ...n, meshes: n.meshes.map(g => g.id === i ? s : g), ...$ ? { authoring: { ...$, ...$.objectBlendShapes ? { objectBlendShapes: $.objectBlendShapes.map(g => g.target.kind !== "mesh" || g.target.id !== i ? g : { ...g, binding: { ...g.binding, forms: g.binding.forms.map(w => w?.positions ? { ...w, positions: u(w.positions) } : w) } }) } : {}, ...$.objectChannelOverrides ? { objectChannelOverrides: $.objectChannelOverrides.map(g => g.target.kind !== "mesh" || g.target.id !== i || !g.channels.positions ? g : { ...g, channels: { ...g.channels, positions: u(g.channels.positions) } }) } : {}, ...$.skins ? { skins: $.skins.map(g => g.meshId !== i ? g : { ...g, vertices: h.map(w => {
                                const m = new Map;
                                for (const { index: p, weight: A } of w)
                                    for (const M of g.vertices[p])
                                        m.set(M.boneId, (m.get(M.boneId) ?? 0) + M.weight * A);
                                return Array.from(m, ([p, A]) => ({ boneId: p, weight: A })).filter(p => p.weight > 0);
                            }) }) } : {}, ...$.vertexGroups ? { vertexGroups: $.vertexGroups.map(g => g.meshId !== i ? g : { ...g, weights: h.map(w => w.reduce((m, p) => m + g.weights[p.index] * p.weight, 0)) }) } : {} } } : {} };
        return o && n1(f), f;
    }
    function Zf(n, i, s, h, o) {
        const l = s.slice();
        for (const d of o) {
            if (!Number.isInteger(d) || d < 0)
                throw new RangeError("Invalid vertex index");
            const u = d * 2;
            if (!(u + 1 >= i.length || u + 1 >= l.length))
                if (!n)
                    l[u] = i[u], l[u + 1] = -i[u + 1];
                else {
                    if (!n.inverse)
                        throw new RangeError("Parent mapping has no inverse");
                    const $ = n.inverse(i[u], -i[u + 1], [l[u], l[u + 1]], !0);
                    l[u] = $.local[0], l[u + 1] = $.local[1];
                }
        }
        return l;
    }
    function Qf(n) { const i = new Set, s = l => { l && i.add(l); }, h = l => l.axes.forEach(d => s(d.parameterId)); n.rotations.forEach(l => s(l.angleParameterId)), n.meshes.forEach(l => h(l.grid)); const o = n.authoring; return o?.bones.forEach(l => s(l.parameterId)), o?.warps?.forEach(h), o?.swings?.forEach(l => { s(l.parameterId), l.swingNative?.parameterIds.forEach(s); }), o?.modelPresets?.forEach(l => Object.keys(l.parameters).forEach(s)), o?.motions?.forEach(l => l.curves.forEach(d => s(d.parameterId))), o?.parameterSprings?.forEach(l => { s(l.input), s(l.output); }), o?.nativeCascade?.deformers.forEach(l => h(l.grid)), o?.nativeCascade?.deformers.forEach(l => { l.blendShapes?.forEach(d => { s(d.parameterId), d.limits?.forEach(u => s(u.parameterId)); }); }), o?.appearanceForms?.forEach(l => h(l)), o?.partForms?.forEach(l => h(l)), o?.objectBlendShapes?.forEach(l => { s(l.binding.parameterId), l.binding.limits?.forEach(d => s(d.parameterId)); }), o?.hairPhysics?.forEach(l => { s(l.output), l.inputs.forEach(d => s(d.parameterId)); }), s(n.p1Effects?.physics?.input), s(n.p1Effects?.physics?.output), i; }
    const Vf = [1, 0, 0, 1, 0, 0];
    function ev(n, i) { const [s, h, o, l, d, u] = n, [$, f, g, w, m, p] = i; return [s * $ + o * f, h * $ + l * f, s * g + o * w, h * g + l * w, s * m + o * p + d, h * m + l * p + u]; }
    function gl(n, i, s) { return [n[0] * i + n[2] * s + n[4], n[1] * i + n[3] * s + n[5]]; }
    function rv(n) {
        const [i, s, h, o, l, d] = n, u = i * o - s * h, $ = Math.max(Math.abs(i), Math.abs(s), Math.abs(h), Math.abs(o));
        if (!n.every(Number.isFinite) || !$ || Math.abs(u) <= 1e-12 * $ * $)
            throw new RangeError("Singular transform");
        return [o / u, -s / u, -h / u, i / u, (h * d - o * l) / u, (s * l - i * d) / u];
    }
    const Wi = .001, tv = .0015;
    function av(n, i) {
        const s = i, h = n.length;
        if (h === 0)
            return { index: 0, fraction: 0 };
        const o = n[0];
        if (h === 1)
            return s > o - Wi && s < o + Wi ? { index: 0, fraction: 0 } : null;
        if (s < o - Wi || s >= n[h - 1] + Wi)
            return null;
        if (s < o + Wi)
            return { index: 0, fraction: 0 };
        let l = 1;
        for (; l < h && n[l] + Wi <= s;)
            l++;
        if (s <= n[l] - Wi) {
            const d = n[l] - n[l - 1];
            return { index: l - 1, fraction: d >= tv ? (s - n[l - 1]) / d : 0 };
        }
        return { index: l, fraction: 0 };
    }
    const $l = Math.fround;
    function Kn(n, i) {
        let s = [{ linearIndex: 0, weight: 1 }], h = 1;
        for (const o of n.axes) {
            const l = i[o.parameterId];
            if (l === void 0)
                throw new RangeError(`Missing parameter: ${o.parameterId}`);
            const d = av(o.keys, l);
            if (!d)
                return null;
            if (d.fraction > 0) {
                const u = [];
                for (const $ of s)
                    u.push({ linearIndex: $.linearIndex + d.index * h, weight: $.weight * (1 - d.fraction) }), u.push({ linearIndex: $.linearIndex + (d.index + 1) * h, weight: $.weight * d.fraction });
                s = u;
            }
            else
                s = s.map(u => ({ linearIndex: u.linearIndex + d.index * h, weight: u.weight }));
            h *= o.keys.length;
        }
        return s;
    }
    function Ko(n, i, s) {
        if (i.length !== n.cellCount || !i.length)
            throw new RangeError("Incomplete dense forms");
        const h = i[0].length;
        if (h % 2 || i.some(d => d.length !== h || d.some(u => !Number.isFinite(u))))
            throw new RangeError("Invalid position form");
        const o = Kn(n, s);
        if (!o)
            return null;
        const l = new Float32Array(h);
        for (const d of o) {
            const u = i[d.linearIndex];
            if (!u)
                throw new RangeError("Missing selected cell");
            for (let $ = 0; $ < h; $++)
                l[$] = $l(l[$] + $l(u[$] * d.weight));
        }
        if (l.some(d => !Number.isFinite(d)))
            throw new RangeError("Position sampling overflow");
        return l;
    }
    const pl = new WeakMap;
    function Jo(n) {
        const i = pl.get(n);
        if (i)
            return i;
        const s = new Map;
        for (const h of n.cells) {
            let o = 0, l = 1;
            if (n.axes.forEach((d, u) => { o = o + Math.imul(h.coordinate[u] ?? 0, l) | 0, l = Math.imul(l, d.keys.length); }), s.has(o))
                throw new RangeError(`keyform grid has two cells at linear index ${o}`);
            s.set(o, h);
        }
        return pl.set(n, s), s;
    }
    function nv(n, i) { return i1({ axes: n }, i)?.[0]?.linearIndex ?? null; }
    function i1(n, i) {
        const s = Object.create(null);
        for (const h of n.axes)
            s[h.parameterId] = i(h.parameterId);
        return Kn({ axes: n.axes }, s);
    }
    function iv(n, i, s, h, o = null) { return sv(n, i, h, o) ?? s; }
    function sv(n, i, s, h = null) {
        if (h?.kind === "Scalar")
            return h.value;
        const o = n.get(i);
        if (!o)
            return null;
        const l = i1(o, s);
        if (!l)
            return null;
        const d = Jo(o);
        let u = 0, $ = !1;
        for (const f of l) {
            const g = d.get(f.linearIndex)?.form;
            g?.kind === "Scalar" && ($ = !0, u += g.value * f.weight);
        }
        return $ ? u : null;
    }
    function ov(n, i, s, h, o = null) {
        if (o?.kind === "Color")
            return o.color;
        const l = n.get(i);
        if (!l)
            return s;
        const d = i1(l, h);
        if (!d)
            return s;
        const u = Jo(l);
        let $ = 0, f = 0, g = 0, w = !1;
        for (const m of d) {
            const p = u.get(m.linearIndex)?.form;
            if (p?.kind !== "Color")
                continue;
            w = !0;
            const A = p.color;
            $ += A.red * m.weight, f += A.green * m.weight, g += A.blue * m.weight;
        }
        return w ? { red: $, green: f, blue: g } : s;
    }
    function wl(n, i, s, h, o = null) {
        if (o?.kind === "Flag")
            return o.flag;
        const l = n.get(i);
        if (!l)
            return s;
        const d = nv(l.axes, h);
        if (d === null)
            return s;
        const u = Jo(l).get(d)?.form;
        return u?.kind === "Flag" ? u.flag : s;
    }
    function _v(n, i) {
        if (!n)
            return null;
        const s = Kn({ axes: n.axes }, Object.fromEntries(n.axes.map(l => [l.parameterId, i(l.parameterId)])));
        if (!s)
            return null;
        const h = Jo(n);
        let o = null;
        for (const l of s) {
            const d = h.get(l.linearIndex)?.form;
            if (d) {
                o ??= new Float32Array(d.controlPoints.length);
                for (let u = 0; u < o.length; u++)
                    o[u] = o[u] + l.weight * d.controlPoints[u];
            }
        }
        return o;
    }
    function hv(n, i) {
        if (!n)
            return null;
        const s = Kn({ axes: n.axes }, Object.fromEntries(n.axes.map(f => [f.parameterId, i(f.parameterId)])));
        if (!s)
            return null;
        const h = Jo(n);
        let o = 0, l = 0, d = 0, u = 0, $ = !1;
        for (const f of s) {
            const g = h.get(f.linearIndex)?.form;
            g && ($ = !0, o += f.weight * g.originX, l += f.weight * g.originY, d += f.weight * g.angle, u += f.weight * g.scale);
        }
        return $ ? { originX: o, originY: l, angle: d, scale: u } : null;
    }
    const Zr = Math.imul, Gi = n => n | 0;
    function ml(n, i, s, h, o, l, d, u) {
        if (o < 0 || l < 0 || o >= 1 || l >= 1)
            return !1;
        const $ = i + 1 | 0, f = i * o, g = s * l, w = f - Gi(f), m = g - Gi(g), p = Zr(Gi(g), $) + Gi(f) | 0, A = Zr(p, 2), M = Zr(p + 1 | 0, 2), z = Zr(p + $ | 0, 2), _e = Zr((p + $ | 0) + 1 | 0, 2);
        if (h) {
            const Q = 1 - m;
            d[u] = n[M] * w * Q + n[A] * (1 - w) * Q + n[z] * (1 - w) * m + n[_e] * w * m, d[u + 1 | 0] = Q * n[M + 1 | 0] * w + n[A + 1 | 0] * (1 - w) * Q + (1 - w) * n[z + 1 | 0] * m + w * n[_e + 1 | 0] * m;
        }
        else if (w + m <= 1)
            d[u] = n[M] * w + n[A] * (1 - w - m) + n[z] * m, d[u + 1 | 0] = (1 - w - m) * n[A + 1 | 0] + n[M + 1 | 0] * w + n[z + 1 | 0] * m;
        else {
            const Q = w - 1 + m;
            d[u] = n[z] * (1 - w) + n[_e] * Q + n[M] * (1 - m), d[u + 1 | 0] = Q * n[_e + 1 | 0] + (1 - w) * n[z + 1 | 0] + (1 - m) * n[M + 1 | 0];
        }
        return !0;
    }
    function yl(n, i, s, h, o, l, d) {
        const u = i + 1 | 0, $ = Zr(s, u), f = n[0], g = n[1], w = n[Zr(i, 2)], m = n[Zr(i, 2) + 1 | 0], p = n[Zr($, 2)], A = n[Zr($, 2) + 1 | 0], M = n[Zr(i + $ | 0, 2)], z = n[Zr(i + $ | 0, 2) + 1 | 0], _e = i * h, Q = s * o, B = (M - f + (w - p)) * .5, V = (M - f - (w - p)) * .5, J = (z - g + (m - A)) * .5, ve = (z - g - (m - A)) * .5, G = (f + w + p + M) * .25 - (M - f) * .5, te = (g + m + A + z) * .25 - (z - g) * .5;
        if (h <= -2 || h >= 3 || o <= -2 || o >= 3) {
            l[d] = B * h + G + V * o, l[d + 1 | 0] = ve * o + J * h + te;
            return;
        }
        let W = 0, le = 0, xe = 0, Ke = 0, ce = 0, Qe = 0, Ge = 0, oe = 0, ye = 0, ae = 0;
        if (h <= 0)
            if (W = (h + 2) * .5, ye = G - 2 * B, ae = te - 2 * J, o <= 0)
                Ge = f, oe = g, le = (o + 2) * .5, ce = G - 2 * V, xe = ye - 2 * V, Qe = te - 2 * ve, Ke = ae - 2 * ve;
            else if (o < 1) {
                let D = Gi(Q), Ie, Ce;
                s === D ? (D = s - 1 | 0, Ce = s, Ie = s) : (Ce = D + 1 | 0, Ie = D + 1 | 0), le = Q - D;
                const Ue = D / s;
                ce = n[Zr(Zr(D, u), 2)], Qe = n[Zr(Zr(D, u), 2) + 1 | 0], Ge = n[Zr(Zr(Ce, u), 2)], oe = n[Zr(Zr(Ce, u), 2) + 1 | 0], xe = Ue * V + ye, Ke = Ue * ve + ae, ye = Ie / s * V + ye, ae = Ie / s * ve + ae;
            }
            else
                ce = p, Qe = A, le = (o - 1) * .5, xe = ye + V, Ke = ae + ve, ye = 3 * V + ye, Ge = 3 * V + G, ae = 3 * ve + ae, oe = 3 * ve + te;
        else if (h < 1)
            if (o <= 0) {
                let D = Gi(_e), Ie, Ce, Ue;
                i === D ? (D = i - 1 | 0, Ie = w, Ce = m, Ue = i) : (Ie = n[Zr(D + 1 | 0, 2)], Ce = n[Zr(D + 1 | 0, 2) + 1 | 0], Ue = D + 1 | 0), oe = Ce, le = (o + 2) * .5, W = _e - D;
                const $r = D / i;
                ye = n[Zr(D, 2)], ae = n[Zr(D, 2) + 1 | 0], Ge = Ie, xe = $r * B + G - 2 * V, Ke = $r * J + te - 2 * ve, ce = Ue / i * B + G - 2 * V, Qe = Ue / i * J + te - 2 * ve;
            }
            else if (o >= 1) {
                let D = Gi(_e), Ie, Ce;
                i === D ? (D = i - 1 | 0, Ce = i, Ie = i) : (Ce = D + 1 | 0, Ie = D + 1 | 0), le = (o - 1) * .5, W = _e - D;
                const Ue = D / i;
                xe = n[Zr(D + $ | 0, 2)], Ke = n[Zr(D + $ | 0, 2) + 1 | 0], ce = n[Zr($ + Ce | 0, 2)], Qe = n[Zr($ + Ce | 0, 2) + 1 | 0], Ge = Ie / i * B + G + 3 * V, ye = Ue * B + G + 3 * V, ae = Ue * J + te + 3 * ve, oe = Ie / i * J + te + 3 * ve;
            }
            else {
                l[d] = G + B * h + V * o, l[d + 1 | 0] = te + ve * o + J * h;
                return;
            }
        else if (W = (h - 1) * .5, Ge = 3 * B + G, oe = 3 * J + te, o <= 0)
            ye = w, ae = m, le = (o + 2) * .5, xe = G + B - 2 * V, ce = Ge - 2 * V, Qe = oe - 2 * ve, Ke = te + J - 2 * ve;
        else if (o < 1) {
            let D = Gi(Q), Ie, Ce;
            s === D ? (D = s - 1 | 0, Ce = s, Ie = s) : (Ce = D + 1 | 0, Ie = D + 1 | 0), le = Q - D, xe = n[Zr(Zr(D, u) + i | 0, 2)], Ke = n[Zr(Zr(D, u) + i | 0, 2) + 1 | 0], ye = n[Zr(Zr(Ce, u) + i | 0, 2)], ae = n[Zr(Zr(Ce, u) + i | 0, 2) + 1 | 0];
            const Ue = D / s;
            ce = Ue * V + Ge, Qe = Ue * ve + oe, Ge = Ie / s * V + Ge, oe = Ie / s * ve + oe;
        }
        else
            xe = M, Ke = z, le = (o - 1) * .5, ce = Ge + V, Qe = oe + ve, ye = G + B + 3 * V, Ge = 3 * V + Ge, ae = te + J + 3 * ve, oe = 3 * ve + oe;
        W + le <= 1 ? (l[d] = (ce - xe) * W + xe + (ye - xe) * le, l[d + 1 | 0] = (Qe - Ke) * W + Ke + (ae - Ke) * le) : (l[d] = (ye - Ge) * (1 - W) + Ge + (ce - Ge) * (1 - le), l[d + 1 | 0] = (1 - W) * (ae - oe) + oe + (1 - le) * (Qe - oe));
    }
    const xl = Math.imul;
    function Ui(n, i, s, h, o, l, d, u) { ml(n, i, s, h, o, l, d, u) || yl(n, i, s, o, l, d, u); }
    function lv(n, i, s, h, o, l) {
        var d = s1(n.cp), u = h[o], $ = h[o + 1 | 0], f = u, g = $, w = 34028235e31, m = 0;
        if (m < 20)
            e: do {
                m = m + 1 | 0, Ui(n.cp, n.cols, n.rows, n.bilinear, u, $, l, 0);
                var p = l[0] - i, A = l[1] - s, M = p * p + A * A;
                if (M < w && (w = M, f = u, g = $), M <= d)
                    break e;
                Ui(n.cp, n.cols, n.rows, n.bilinear, u + 1e-4, $, l, 0);
                var z = (l[0] - (p + i)) / 1e-4, _e = (l[1] - (A + s)) / 1e-4;
                Ui(n.cp, n.cols, n.rows, n.bilinear, u, $ + 1e-4, l, 0);
                var Q = (l[0] - (p + i)) / 1e-4, B = (l[1] - (A + s)) / 1e-4, V = z * B - Q * _e;
                if (Math.abs(V) < 1e-12)
                    break e;
                var J = (-p * B + Q * A) / V, ve = (-A * z + _e * p) / V, G = J * J + ve * ve, te = Math.sqrt(G);
                if (te > .5) {
                    var W = .5 / te;
                    J = J * W, ve = ve * W;
                }
                u = u + J, $ = $ + ve;
            } while (m < 20);
        h[o] = f, h[o + 1 | 0] = g;
    }
    function fv(n, i, s, h, o, l, d) {
        var u = h[o], $ = h[o + 1 | 0], f = u, g = $, w = 34028235e31, m = 0;
        if (m < 24)
            e: do {
                m = m + 1 | 0, Ui(n.cp, n.cols, n.rows, n.bilinear, u, $, d, 0);
                var p = d[0] - i, A = d[1] - s, M = p * p + A * A;
                if (M < w && (w = M, f = u, g = $), M <= l)
                    break e;
                Ui(n.cp, n.cols, n.rows, n.bilinear, u + 1e-4, $, d, 0);
                var z = (d[0] - (p + i)) / 1e-4, _e = (d[1] - (A + s)) / 1e-4;
                Ui(n.cp, n.cols, n.rows, n.bilinear, u, $ + 1e-4, d, 0);
                var Q = (d[0] - (p + i)) / 1e-4, B = (d[1] - (A + s)) / 1e-4, V = z * B - Q * _e;
                if (Math.abs(V) < 1e-12)
                    break e;
                u = u + (-p * B + Q * A) / V, $ = $ + (-A * z + _e * p) / V;
            } while (m < 24);
        h[o] = f, h[o + 1 | 0] = g;
    }
    function s1(n) {
        var i = 34028235e31, s = -34028235e31, h = 34028235e31, o = -34028235e31, l = n.length / 2 | 0, d = 0;
        if (d < l)
            do {
                var u = d;
                d = d + 1 | 0;
                var $ = n[xl(u, 2)], f = n[xl(u, 2) + 1 | 0], g = i;
                i = Math.min(g, $);
                var w = s;
                s = Math.max(w, $);
                var m = h;
                h = Math.min(m, f);
                var p = o;
                o = Math.max(p, f);
            } while (d < l);
        var A = s - i, M = o - h, z = Math.max(A, M), _e = 1e-5 * z, Q = Math.max(_e, 1e-6);
        return Q * Q;
    }
    function vv(n, i, s, h, o, l) {
        if (!Number.isInteger(i) || !Number.isInteger(s) || i < 1 || s < 1 || n.length !== 2 * (i + 1) * (s + 1) || [...n, ...o, ...l].some(f => !Number.isFinite(f)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(l);
        lv({ cp: n, cols: i, rows: s, bilinear: h }, Math.fround(o[0]), Math.fround(o[1]), d, 0, new Float32Array(8));
        const u = new Float32Array(2);
        Ui(n, i, s, h, d[0], d[1], u, 0);
        const $ = Math.hypot(u[0] - o[0], u[1] - o[1]);
        return { local: d, residual: $, converged: $ * $ <= s1(n) };
    }
    function uv(n, i, s, h, o, l) {
        if (!Number.isInteger(i) || !Number.isInteger(s) || i < 1 || s < 1 || n.length !== 2 * (i + 1) * (s + 1) || [...n, ...o, ...l].some(g => !Number.isFinite(g)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(l), u = s1(n);
        fv({ cp: n, cols: i, rows: s, bilinear: h }, Math.fround(o[0]), Math.fround(o[1]), d, 0, u, new Float32Array(8));
        const $ = new Float32Array(2);
        Ui(n, i, s, h, d[0], d[1], $, 0);
        const f = Math.hypot($[0] - o[0], $[1] - o[1]);
        return { local: d, residual: f, converged: f * f <= u };
    }
    const dt = Math.fround;
    function bl(n) {
        const { angleDegrees: i, scale: s, flipX: h, flipY: o, ox: l, oy: d } = n;
        if (![i, s, l, d].every(p => Number.isFinite(dt(p))))
            throw new RangeError("Invalid rotation");
        const u = dt(dt(dt(i) * dt(3.1415927)) / dt(180)), $ = dt(Math.sin(u)), f = dt(Math.cos(u)), g = dt(s), w = h ? -1 : 1, m = o ? -1 : 1;
        return { c12: dt(dt(f * g) * w), c13: dt(dt(m * f) * g), c14: dt(dt(w * g) * $), c15: dt(dt(-$ * g) * m), ox: dt(l), oy: dt(d) };
    }
    function Il(n, i, s) { return i = dt(i), s = dt(s), [dt(dt(dt(n.c15 * s) + dt(n.c12 * i)) + n.ox), dt(dt(dt(s * n.c13) + dt(i * n.c14)) + n.oy)]; }
    const tt = Math.fround, Zo = tt(3.1415927);
    function cv(n, i) {
        const s = new Float32Array(n.controlPoints);
        if (!Number.isInteger(n.cols) || !Number.isInteger(n.rows) || n.cols < 1 || n.rows < 1 || s.length !== 2 * (n.cols + 1) * (n.rows + 1) || s.some(h => !Number.isFinite(h)))
            throw new RangeError("Invalid cascade lattice");
        if (i)
            for (let h = 0; h < s.length; h += 2) {
                const o = i.apply(s[h], s[h + 1]);
                s[h] = o[0], s[h + 1] = o[1];
            }
        return { type: "warp", accY: i?.accY ?? 1, inverse(h, o, l, d = !1) { const u = (d ? uv : vv)(s, n.cols, n.rows, n.bilinear, [h, o], l); return { ...u, local: [u.local[0], u.local[1]] }; }, apply(h, o) { const l = new Float32Array(2); return ml(s, n.cols, n.rows, n.bilinear, tt(h), tt(o), l, 0) || yl(s, n.cols, n.rows, tt(h), tt(o), l, 0), [l[0], l[1]]; } };
    }
    function dv(n, i) {
        const s = n.transform;
        let h = tt(s.ox), o = tt(s.oy), l = tt(s.angleDegrees);
        const d = tt((i?.accY ?? 1) * tt(s.scale));
        if (i) {
            const $ = tt(i.type === "rotation" ? -10 : -.1), f = i.apply(h, o);
            let g = 0, w = 0, m = tt(1);
            for (let A = 0; A < 10; A++) {
                let M = i.apply(h, tt(o + tt($ * m)));
                if (g = tt(M[0] - f[0]), w = tt(M[1] - f[1]), g !== 0 || w !== 0 || (M = i.apply(h, tt(o - tt($ * m))), g = tt(f[0] - M[0]), w = tt(f[1] - M[1]), g !== 0 || w !== 0))
                    break;
                m = tt(m * tt(.1));
            }
            let p = tt(tt(Math.atan2($, 0)) - tt(Math.atan2(w, g)));
            for (; p > Zo;)
                p = tt(p - tt(2 * Zo));
            for (; p < -Zo;)
                p = tt(p + tt(2 * Zo));
            l = tt(l - tt(tt(p * 180) / Zo)), h = f[0], o = f[1];
        }
        const u = bl({ ...s, angleDegrees: l, scale: d, ox: h, oy: o });
        return { type: "rotation", accY: d, apply: ($, f) => Il(u, $, f), inverse($, f, g) {
                const w = u.c12 * u.c13 - u.c15 * u.c14;
                if (Math.abs(w) < 1e-12)
                    return { local: g, residual: Math.hypot($ - u.ox, f - u.oy), converged: !1 };
                const m = $ - u.ox, p = f - u.oy, A = [tt((m * u.c13 - u.c15 * p) / w), tt((u.c12 * p - u.c14 * m) / w)], M = Il(u, ...A);
                return { local: A, residual: Math.hypot(M[0] - $, M[1] - f), converged: !0 };
            } };
    }
    function kv(n) {
        const i = new Map(n.map(l => [l.id, l]));
        if (i.size !== n.length)
            throw new RangeError("Duplicate cascade ID");
        const s = new Map, h = new Set, o = l => {
            const d = s.get(l);
            if (d)
                return d;
            const u = i.get(l);
            if (!u)
                throw new RangeError("Missing cascade parent");
            if (h.has(l))
                throw new RangeError("Cyclic cascade");
            h.add(l);
            const $ = u.parentId === null ? void 0 : o(u.parentId), f = u.type === "warp" ? cv(u, $) : dv(u, $);
            return h.delete(l), s.set(l, f), f;
        };
        for (const l of n)
            o(l.id);
        return s;
    }
    function El(n) {
        const i = Zt(n.axes), s = Array(i.cellCount);
        for (const h of n.cells) {
            if (h.coordinate.length !== i.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let o = 0;
            for (let l = 0; l < h.coordinate.length; l++) {
                const d = h.coordinate[l];
                if (!Number.isInteger(d) || d < 0 || d >= i.axes[l].keys.length)
                    throw new RangeError("Rig coordinate");
                o += d * i.axes.slice(0, l).reduce((u, $) => u * $.keys.length, 1);
            }
            if (s[o] !== void 0)
                throw new RangeError("Duplicate rig cell");
            s[o] = h.form;
        }
        for (let h = 0; h < s.length; h++)
            if (s[h] === void 0)
                throw new RangeError("Incomplete rig grid");
        return s;
    }
    function gv(n, i = {}) {
        const s = {};
        for (const o of n.parameters) {
            const l = i[o.id] ?? o.default;
            if (!Number.isFinite(l))
                throw new RangeError("Invalid rig parameter");
            s[o.id] = Math.fround(Math.max(o.minimum, Math.min(o.maximum, l)));
        }
        return { nodes: n.deformers.map(o => {
                const l = El(o.grid), d = Zt(o.grid.axes), u = w => ({ axes: d.axes, cells: o.grid.cells.map(m => ({ coordinate: m.coordinate, form: w(m.form) })) }), $ = w => s[w] ?? 0;
                if (o.type === "warp") {
                    const w = _v(u(m => ({ controlPoints: Float32Array.from(m.controlPoints ?? []) })), $);
                    if (!w)
                        throw new RangeError("Missing warp form");
                    return { id: o.id, parentId: o.parentId, type: "warp", cols: o.columns, rows: o.rows, bilinear: o.bilinear ?? !1, controlPoints: w };
                }
                const f = hv(u(w => ({ originX: w.origin?.[0] ?? 0, originY: w.origin?.[1] ?? 0, angle: w.angleDegrees ?? 0, scale: w.scale ?? 1 })), $);
                if (!f)
                    throw new RangeError("Missing rotation form");
                let g = 0;
                for (let w = 0; w < d.axes.length; w++) {
                    const m = d.axes[w], p = s[m.parameterId];
                    let A = 0;
                    for (; A + 1 < m.keys.length && m.keys[A + 1] <= p;)
                        A++;
                    g += A * d.axes.slice(0, w).reduce((M, z) => M * z.keys.length, 1);
                }
                return { id: o.id, parentId: o.parentId, type: "rotation", transform: { ox: f.originX, oy: f.originY, angleDegrees: Math.fround((o.baseAngle ?? 0) + f.angle), scale: f.scale, flipX: l[g].reflectX ?? !1, flipY: l[g].reflectY ?? !1 } };
            }), values: s };
    }
    function $v(n, i = {}) { const { nodes: s, values: h } = gv(n, i); return { worlds: kv(s), values: h }; }
    function pv(n, i, s, h) {
        const o = new Map;
        for (const f of [i, s])
            for (const g of f.grid.axes) {
                const w = o.get(g.parameterId) ?? [];
                for (const m of g.keys)
                    w.some(p => Math.abs(p - m) < .001) || w.push(m);
                o.set(g.parameterId, w);
            }
        const l = Zt([...o].map(([f, g]) => ({ parameterId: f, keys: g.sort((w, m) => w - m) })));
        if (l.cellCount > 4096)
            throw new RangeError("Native regeneration form budget");
        const d = (f, g) => {
            const w = Zt(f.grid.axes), m = El(f.grid), p = { ...g };
            for (const z of w.axes)
                p[z.parameterId] = Math.min(z.keys.at(-1), Math.max(z.keys[0], g[z.parameterId]));
            const A = z => {
                const _e = Ko(w, m.map(Q => { const B = z(Q); return new Float32Array(B.length % 2 ? [...B, 0] : B); }), p);
                if (!_e)
                    throw new RangeError("Native regeneration sampling failed");
                return Array.from(_e).slice(0, z(m[0]).length);
            }, M = z => A(_e => [z(_e)])[0];
            return { origin: A(z => z.origin ?? [0, 0]), angleDegrees: M(z => z.angleDegrees ?? 0), scale: M(z => z.scale ?? 1), ...f.type === "warp" ? { controlPoints: A(z => z.controlPoints) } : {}, opacity: M(z => z.opacity ?? 1), multiplyColor: A(z => z.multiplyColor ?? [1, 1, 1, 1]), screenColor: A(z => z.screenColor ?? [0, 0, 0, 0]), reflectX: Kn(w, p).every(z => z.weight <= 0 || m[z.linearIndex].reflectX === !0), reflectY: Kn(w, p).every(z => z.weight <= 0 || m[z.linearIndex].reflectY === !0) };
        }, u = Array.from({ length: l.cellCount }, (f, g) => {
            let w = g;
            const m = [], p = {};
            for (const Q of l.axes) {
                const B = w % Q.keys.length;
                m.push(B), p[Q.parameterId] = Q.keys[B], w = Math.floor(w / Q.keys.length);
            }
            const A = d(n, p), M = d(i, p), z = d(s, p), _e = { origin: M.origin, scale: M.scale, angleDegrees: Math.fround(M.angleDegrees + Math.fround(z.angleDegrees - A.angleDegrees)), reflectX: h(A.reflectX, M.reflectX, z.reflectX, s.id, "reflectX"), reflectY: h(A.reflectY, M.reflectY, z.reflectY, s.id, "reflectY"), opacity: h(A.opacity, M.opacity, z.opacity, s.id, "opacity"), multiplyColor: h(A.multiplyColor, M.multiplyColor, z.multiplyColor, s.id, "multiplyColor"), screenColor: h(A.screenColor, M.screenColor, z.screenColor, s.id, "screenColor"), ...i.type === "warp" ? { controlPoints: M.controlPoints.map((Q, B) => Math.fround(Q + Math.fround(z.controlPoints[B] - A.controlPoints[B]))) } : {} };
            return { coordinate: m, form: Object.fromEntries(Object.entries(_e).filter(([, Q]) => Q !== void 0)) };
        }), $ = { ...i, grid: { axes: l.axes.map(f => ({ parameterId: f.parameterId, keys: Array.from(f.keys) })), cells: u }, channelOverrides: h(n.channelOverrides, i.channelOverrides, s.channelOverrides, s.id, "channelOverrides"), geometryOverrides: h(n.geometryOverrides, i.geometryOverrides, s.geometryOverrides, s.id, "geometryOverrides"), blendShapes: h(n.blendShapes, i.blendShapes, s.blendShapes, s.id, "blendShapes") };
        return Object.fromEntries(Object.entries($).filter(([, f]) => f !== void 0));
    }
    function wv(n, i, s) {
        if (s <= 0)
            return [];
        var h = n.keys;
        if (h.length < 2)
            return [];
        for (var o = 0; (o + 1 | 0) < h.length && h[o + 1 | 0] <= i;)
            o = o + 1 | 0;
        var l = (o + 1 | 0) < h.length ? h[o + 1 | 0] - h[o] : 0, d = i <= h[0] || (o + 1 | 0) >= h.length ? 0 : l > 0 ? (i - h[o]) / l : 0, u = [], $ = (1 - d) * s;
        o !== n.neutralIndex && $ > 0 && u.push({ index: o, weight: $ });
        var f = d * s;
        return d > 0 && (o + 1 | 0) !== n.neutralIndex && f > 0 && u.push({ index: o + 1 | 0, weight: f }), u;
    }
    function mv(n, i) {
        var s = 1;
        e: for (const p of n) {
            var h = p.points;
            if (h.length === 0)
                continue e;
            var o = i(p.parameterId), l;
            if (o <= h[0].value)
                l = h[0].weight;
            else if (o >= h[h.length - 1].value)
                l = h[h.length - 1].weight;
            else {
                for (var d = 0; (d + 1 | 0) < h.length && h[d + 1 | 0].value <= o;)
                    d = d + 1 | 0;
                var u = h[d], $ = h[d + 1 | 0], f = $.value - u.value, g;
                if (f > 0) {
                    var w = (o - u.value) / f;
                    g = u.weight + w * ($.weight - u.weight);
                }
                else
                    g = u.weight;
                l = g;
            }
            var m = l;
            m < s && (s = m);
        }
        return s;
    }
    function Al(n, i, s) { return wv(n, i, mv(n.limits ?? [], h => s[h])); }
    const o1 = (n, i) => n[i] ?? (i === "angleDegrees" ? 0 : 1), _1 = (n, i, s) => n[i] ?? Array(s).fill(i === "multiplyColor" ? 1 : 0);
    function yv(n, i, s, h) {
        if (!n.blendShapes?.length)
            return i;
        const o = Zt(n.grid.axes), l = n.grid.cells, d = Array(o.cellCount);
        for (const g of l) {
            let w = 0, m = 1;
            for (let p = 0; p < g.coordinate.length; p++)
                w += g.coordinate[p] * m, m *= o.axes[p].keys.length;
            d[w] = g.form;
        }
        const u = g => Ko(o, d.map(w => Float32Array.of(o1(w, g), 0)), h)[0], $ = (g, w) => Ko(o, d.map(m => Float32Array.from(_1(m, g, w))), h), f = { ...i };
        for (const g of n.blendShapes)
            for (const w of Al(g, s[g.parameterId], s)) {
                const m = g.forms[w.index];
                if (m) {
                    for (const p of ["opacity", "angleDegrees", "scale"]) {
                        if (n.type === "warp" && p !== "opacity")
                            continue;
                        const A = (o1(m, p) - u(p)) * w.weight;
                        f[p] = (f[p] ?? o1(i, p)) + A;
                    }
                    for (const [p, A] of [["origin", 2], ["controlPoints", n.type === "warp" ? 2 * (n.rows + 1) * (n.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (n.type === "warp" && p === "origin" || n.type === "rotation" && p === "controlPoints")
                            continue;
                        const M = $(p, A), z = _1(m, p, A), _e = _1(f, p, A);
                        f[p] = Array.from({ length: A }, (Q, B) => p.endsWith("Color") && B === 3 ? _e[B] : _e[B] + (z[B] - M[B]) * w.weight);
                    }
                }
            }
        f.opacity = Math.max(0, Math.min(1, f.opacity ?? 1));
        for (const g of ["multiplyColor", "screenColor"])
            f[g] && (f[g] = f[g].map(w => Math.max(0, Math.min(1, w))));
        return f;
    }
    function xv(n, i) {
        return Object.fromEntries(n.parameters.map(s => {
            const h = i[s.id] ?? s.defaultValue;
            if (!Number.isFinite(h))
                throw new RangeError("Invalid object blend input");
            return [s.id, Math.fround(Math.max(s.min, Math.min(s.max, h)))];
        }));
    }
    function bv(n, i, s, h = !0) {
        const o = n.authoring, l = void 0, d = o?.appearances?.find(f => f.meshId === i.id), u = { opacity: l?.opacity ?? d?.opacity ?? 1, multiply: d?.multiply ?? [1, 1, 1], screen: d?.screen ?? [0, 0, 0] };
        {
            const f = n.meshes.find(w => w.id === i.id), g = Ko(f.grid, f.forms, s);
            if (!g)
                throw new RangeError("Missing object blend mesh reference");
            u.positions = Array.from(g), u.drawOrder = d?.drawOrder ?? 0;
        }
        const $ = o?.appearanceForms?.find(f => f.meshId === i.id);
        if ($) {
            const f = Kn(Zt($.axes), s);
            if (!f)
                throw new RangeError("Missing object blend channel reference");
            let g = 0, w = 0;
            const m = [0, 0, 0], p = [0, 0, 0];
            for (const A of f) {
                const M = $.forms[A.linearIndex];
                g += A.weight * M.opacity, "drawOrder" in M && (w += A.weight * M.drawOrder);
                for (let z = 0; z < 3; z++)
                    m[z] += A.weight * (M.multiply?.[z] ?? 1), p[z] += A.weight * (M.screen?.[z] ?? 0);
            }
            u.opacity = u.opacity * g, u.multiply = m, u.screen = p, u.drawOrder = w;
        }
        return h ? { ...u, ...cl(n, i) } : u;
    }
    function Iv(n, i) { return bv(n, i, Object.fromEntries(n.parameters.map(s => [s.id, s.defaultValue])), !1); }
    function Ev(n, i, s, h) {
        for (const o of ["opacity", "drawOrder", "intensity"])
            i[o] !== void 0 && (n[o] = (n[o] ?? 0) + h * (i[o] - s[o]));
        for (const o of ["positions", "multiply", "screen"])
            i[o] !== void 0 && (n[o] = i[o].map((l, d) => (n[o]?.[d] ?? 0) + h * (l - s[o][d])));
    }
    function Av(n, i, s) {
        const h = n.authoring?.objectBlendShapes?.filter(u => u.target.kind === i.kind && u.target.id === i.id), o = {};
        if (!h?.length)
            return o;
        const l = xv(n, s), d = Iv(n, i);
        for (const u of h) {
            const $ = { ...u.binding, id: u.id, forms: u.binding.forms.map(() => null) };
            for (const f of Al($, l[$.parameterId], l)) {
                const g = u.binding.forms[f.index];
                g && Ev(o, g, d, f.weight);
            }
        }
        return o;
    }
    function Ml(n) { return !n.geometryOverrides && !n.channelOverrides ? n : { ...n, grid: { ...n.grid, cells: n.grid.cells.map(i => ({ ...i, form: { ...i.form, ...n.geometryOverrides, ...n.channelOverrides } })) } }; }
    function Mv(n, i, s) {
        const h = Ml(n), o = Zt(n.grid.axes), l = Kn(o, i);
        if (!l)
            throw new RangeError("Native pose out of grid");
        const d = g => { let w = g; const m = o.axes.map(p => { const A = w % p.keys.length; return w = Math.floor(w / p.keys.length), A; }); return h.grid.cells.find(p => p.coordinate.every((A, M) => A === m[M])).form; }, u = (g, w, m) => Array.from({ length: w }, (p, A) => l.reduce((M, z) => M + (d(z.linearIndex)[g]?.[A] ?? m) * z.weight, 0)), $ = d(l[0].linearIndex), f = { opacity: l.reduce((g, w) => g + (d(w.linearIndex).opacity ?? 1) * w.weight, 0), multiplyColor: u("multiplyColor", 4, 1), screenColor: u("screenColor", 4, 0), ...n.type === "warp" ? { controlPoints: u("controlPoints", 2 * (n.rows + 1) * (n.columns + 1), 0) } : { origin: u("origin", 2, 0), angleDegrees: l.reduce((g, w) => g + (d(w.linearIndex).angleDegrees ?? 0) * w.weight, 0), scale: l.reduce((g, w) => g + (d(w.linearIndex).scale ?? 1) * w.weight, 0), reflectX: $.reflectX ?? !1, reflectY: $.reflectY ?? !1 } };
        return { ...n, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: yv(n, f, i, s) }] } };
    }
    function zv(n, i = {}, s = !0) { return Nv(n, i, s)?.rig ?? null; }
    function Nv(n, i, s) {
        const h = n.authoring?.nativeCascade;
        if (!h)
            return null;
        const o = Object.fromEntries(n.parameters.map(u => [u.id, u.defaultValue])), l = Object.fromEntries(n.parameters.map(u => [u.id, Math.fround(Math.min(u.max, Math.max(u.min, i[u.id] ?? u.defaultValue)))]));
        return { rig: { parameters: n.parameters.map(u => ({ id: u.id, minimum: u.min, maximum: u.max, default: u.defaultValue })), deformers: h.deformers.map(u => {
                    let $ = u;
                    if (u.channelGrids) {
                        const f = new Map(Object.entries(u.channelGrids).map(([w, m]) => [w, { axes: Zt(m.axes).axes, cells: m.cells }])), g = w => l[w] ?? 0;
                        $ = { ...u, grid: { ...u.grid, cells: u.grid.cells.map(w => { const m = { ...w.form, ...u.channelOverrides }, p = (A, M) => { const z = ov(f, A, { red: M[0], green: M[1], blue: M[2] }, g); return [z.red, z.green, z.blue]; }; return { ...w, form: { ...w.form, opacity: iv(f, "opacity", m.opacity ?? 1, g), reflectX: wl(f, "reflectX", m.reflectX ?? !1, g), reflectY: wl(f, "reflectY", m.reflectY ?? !1, g), multiplyColor: p("multiplyColor", m.multiplyColor ?? [1, 1, 1]), screenColor: p("screenColor", m.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                    }
                    return $.blendShapes?.length ? Mv($, l, o) : Ml($);
                }), drawables: s ? h.bindings.map(u => {
                    const $ = n.meshes.find(g => g.id === u.meshId), f = cl(n, { kind: "mesh", id: $.id })?.positions;
                    return { id: $.id, parentId: u.parentId, positions: Array.from(Av(n, { kind: "mesh", id: $.id }, l).positions ?? Array($.forms[0].length).fill(0)), grid: { axes: $.grid.axes.map(g => ({ parameterId: g.parameterId, keys: Array.from(g.keys) })), cells: $.forms.map((g, w) => {
                                const m = [];
                                for (const p of $.grid.axes)
                                    m.push(w % p.keys.length), w = Math.floor(w / p.keys.length);
                                return { coordinate: m, form: { vertexOffsets: f ?? Array.from(g) } };
                            }) } };
                }) : [] }, values: l };
    }
    const Va = (n, i) => { const s = h => ArrayBuffer.isView(h) ? Array.from(h) : h; return JSON.stringify(n, (h, o) => s(o)) === JSON.stringify(i, (h, o) => s(o)); };
    function jv(n, i, s, h) { return Va(s, n) ? i : (Va(i, n) || Va(s, i) || h(), s); }
    function G_(n) {
        if (n1(n), n.meshes.some(i => i.forms.length > 4096))
            throw new RangeError("Regeneration form budget");
    }
    function zl(n, i, s) {
        if (i === null)
            return Vf;
        const h = n.rotations.find(d => d.id === i);
        if (!h)
            throw new RangeError("Regeneration parent missing");
        const o = { ...h.transform };
        h.angleParameterId && (o.angleDegrees += (s[h.angleParameterId] ?? 0) * h.degreesPerUnit);
        const l = bl(o);
        return ev(zl(n, h.parentId, s), [l.c12, l.c14, l.c15, l.c13, l.ox, l.oy]);
    }
    function h1(n, i, s) {
        const h = n.authoring?.nativeCascade?.bindings.find(d => d.meshId === i.id);
        if (h) {
            const d = h.parentId === null ? void 0 : $v(zv(n, s), s).worlds.get(h.parentId);
            return { forward: (u, $) => d ? d.apply(u, $) : [u, $], backward: (u, $, f) => {
                    if (!d)
                        return [u, $];
                    if (!d.inverse)
                        throw new RangeError("Native parent inverse missing");
                    const g = Zf(d, Float32Array.of(u, -$), Float32Array.from(f), Float32Array.of(u, -$), new Set([0])), w = d.apply(g[0], g[1]);
                    if (Math.hypot(w[0] - u, w[1] - $) > .001)
                        throw new RangeError("Native residual inverse did not converge");
                    return [g[0], g[1]];
                } };
        }
        const o = zl(n, i.parentId, s), l = rv(o);
        return { forward: (d, u) => gl(o, d, u), backward: (d, u) => gl(l, d, u) };
    }
    function Rv(n) {
        const i = new Map;
        for (const h of n)
            for (const o of h.axes) {
                const l = i.get(o.parameterId) ?? [];
                for (const d of o.keys)
                    l.some(u => Math.abs(u - d) < Wi) || l.push(d);
                i.set(o.parameterId, l);
            }
        const s = Zt([...i].map(([h, o]) => ({ parameterId: h, keys: o.sort((l, d) => l - d) })));
        if (s.cellCount > 4096)
            throw new RangeError("Regeneration union grid budget");
        return s;
    }
    function l1(n, i) {
        const s = { ...i };
        for (const o of n.grid.axes)
            s[o.parameterId] = Math.min(o.keys.at(-1), Math.max(o.keys[0], i[o.parameterId]));
        const h = Ko(n.grid, n.forms, s);
        if (!h)
            throw new RangeError("Regeneration mesh sampling failed");
        return h;
    }
    function Cv(n, i, s) {
        const h = { ...s };
        for (const o of n.axes)
            h[o.parameterId] = o.keys[i % o.keys.length], i = Math.floor(i / o.keys.length);
        return h;
    }
    function U_(n, i) { return Va(n.indices, i.indices) && Va(n.uvs, i.uvs) && n.forms[0].length === i.forms[0].length; }
    function Sv(n, i) {
        if (U_(n, i))
            return Array.from({ length: i.forms[0].length / 2 }, (h, o) => ({ indices: [o], weights: [1] }));
        if (!n.uvs || !i.uvs || n.textureId !== i.textureId)
            throw new RangeError("Regeneration needs shared texture UV correspondence");
        if (i.uvs.length / 2 * n.indices.length > 4e6)
            throw new RangeError("Regeneration correspondence budget");
        const s = n.uvs;
        return Array.from({ length: i.uvs.length / 2 }, (h, o) => {
            const l = i.uvs[o * 2], d = i.uvs[o * 2 + 1];
            for (let u = 0; u < n.indices.length; u += 3) {
                const $ = Array.from(n.indices.slice(u, u + 3)), [f, g, w] = $, m = s[f * 2], p = s[f * 2 + 1], A = s[g * 2], M = s[g * 2 + 1], z = s[w * 2], _e = s[w * 2 + 1], Q = (M - _e) * (m - z) + (z - A) * (p - _e);
                if (Math.abs(Q) < 1e-12)
                    continue;
                const B = ((M - _e) * (l - z) + (z - A) * (d - _e)) / Q, V = ((_e - p) * (l - z) + (m - z) * (d - _e)) / Q, J = 1 - B - V;
                if (Math.min(B, V, J) >= -1e-6)
                    return { indices: $, weights: [B, V, J] };
            }
            throw new RangeError("Regeneration UV lies outside generated source");
        });
    }
    function Ov(n, i) {
        return Float32Array.from({ length: i.length * 2 }, (s, h) => {
            const o = i[Math.floor(h / 2)];
            let l = 0;
            for (let d = 0; d < o.indices.length; d++)
                l += n[o.indices[d] * 2 + h % 2] * Math.fround(o.weights[d]);
            return l;
        });
    }
    function Nl(n, i, s = !1, h = {}) {
        G_(n);
        const o = { ...a1(i), textures: n.textures };
        G_(o);
        const l = [];
        if (s) {
            if (Object.keys(h).length)
                throw new RangeError("Seed cannot remap topology");
            if (n.authoring?.regeneration)
                throw new RangeError("Regeneration already initialized");
            if (!Va(Uo(n), Uo(o)))
                throw new RangeError("Seed must match current generated document before edits");
            return { document: jl(n, i, 0), issues: l };
        }
        const d = n.authoring?.regeneration;
        if (!d)
            throw new RangeError("Seed regeneration before authoring");
        const u = { ...a1(d.baseline), textures: n.textures };
        G_(u);
        for (const [G, te] of Object.entries(h)) {
            if (!Array.isArray(te) || te.some(Qe => !Array.isArray(Qe) || !Qe.length || Qe.some(Ge => !Ge || !Number.isInteger(Ge.index) || !Number.isFinite(Ge.weight) || Ge.weight <= 0)))
                throw new RangeError("Invalid vertex provenance");
            const W = u.meshes.find(Qe => Qe.id === G), le = o.meshes.find(Qe => Qe.id === G), xe = n.meshes.find(Qe => Qe.id === G);
            if (!W || !le || !xe || xe.forms.some(Qe => Qe.length !== W.forms[0].length))
                throw new RangeError("Provenance requires matching baseline and authored topology");
            const Ke = Array.from({ length: W.forms[0].length / 2 }, (Qe, Ge) => te.flatMap((oe, ye) => oe.length === 1 && oe[0].index === Ge ? [ye] : [])), ce = (Qe, Ge) => { const oe = Ge.forms.map(ye => new Float32Array(te.flatMap(ae => [0, 1].map(D => ae.reduce((Ie, Ce) => Ie + ye[Ce.index * 2 + D] * Ce.weight, 0))))); return Jf(Kf(Qe, G, Ke), G, { ...Ge, forms: oe, indices: le.indices, ...le.uvs ? { uvs: le.uvs } : {} }, te); };
            n = ce(n, xe), u.meshes = ce(u, W).meshes;
        }
        const $ = (G, te, W, le, xe) => jv(G, te, W, () => l.push({ kind: "CONFLICT", target: le, field: xe })), f = (G, te, W, le) => {
            const xe = [];
            for (const Ke of new Set([...te.map(ce => ce.id), ...W.map(ce => ce.id)])) {
                const ce = G.find(oe => oe.id === Ke), Qe = te.find(oe => oe.id === Ke), Ge = W.find(oe => oe.id === Ke);
                ce ? Ge ? Qe ? xe.push(le(ce, Qe, Ge)) : Va(ce, Ge) || (xe.push(Ge), l.push({ kind: "REMOVED_EDITED", target: Ke })) : Qe && l.push({ kind: "AUTHORED_DELETED", target: Ke }) : Qe && Ge ? xe.push($(void 0, Qe, Ge, Ke, "added")) : xe.push(Ge ?? Qe);
            }
            return xe;
        }, g = f(u.rotations, o.rotations, n.rotations, (G, te, W) => ({ ...W, parentId: $(G.parentId, te.parentId, W.parentId, W.id, "parent"), degreesPerUnit: $(G.degreesPerUnit, te.degreesPerUnit, W.degreesPerUnit, W.id, "degreesPerUnit"), transform: Object.fromEntries(Object.keys(W.transform).map(le => { const xe = le; return [xe, $(G.transform[xe], te.transform[xe], W.transform[xe], W.id, xe)]; })) })), w = f(u.parameters, o.parameters, n.parameters, (G, te, W) => $(G, te, W, W.id, "definition")), m = u.authoring?.nativeCascade, p = o.authoring?.nativeCascade, A = n.authoring?.nativeCascade, M = m || p || A ? { coordinateSpace: "cubism-y-down", deformers: f(m?.deformers ?? [], p?.deformers ?? [], A?.deformers ?? [], (G, te, W) => Va(W, G) ? te : Va(te, G) ? W : W.type !== G.type || te.type !== G.type || W.parentId !== G.parentId ? (l.push({ kind: "CONFLICT", target: W.id, field: "kind or authored parent; authored deformer retained" }), W) : te.parentId !== G.parentId || te.rows !== G.rows || te.columns !== G.columns ? (l.push({ kind: "CONFLICT", target: W.id, field: "generated frame owns reframed geometry; authored channels retained" }), { ...te, ...W.channelOverrides ? { channelOverrides: W.channelOverrides } : {}, ...W.blendShapes ? { blendShapes: W.blendShapes } : {} }) : pv(G, te, W, $)), bindings: f((m?.bindings ?? []).map(G => ({ ...G, id: G.meshId })), (p?.bindings ?? []).map(G => ({ ...G, id: G.meshId })), (A?.bindings ?? []).map(G => ({ ...G, id: G.meshId })), (G, te, W) => ({ ...W, parentId: $(G.parentId, te.parentId, W.parentId, W.id, "native parent") })).map(({ meshId: G, parentId: te }) => ({ meshId: G, parentId: te })) } : void 0, _e = Object.entries(n.authoring ?? {}).filter(([G, te]) => !["canvas", "layers", "bones", "regeneration", "nativeCascade"].includes(G) && te !== void 0).length > 0 || !!n.p1Effects || !!n.authoring?.layers.length || !!n.authoring?.bones.length;
        if (_e) {
            for (const G of n.rotations)
                g.some(te => te.id === G.id) || (g.push(G), l.push({ kind: "ASSOCIATION_KEPT", target: G.id }));
            for (const G of A?.deformers ?? [])
                M && !M.deformers.some(te => te.id === G.id) && (M.deformers.push(G), l.push({ kind: "ASSOCIATION_KEPT", target: G.id }));
        }
        const Q = [], B = f(u.meshes, o.meshes, n.meshes, (G, te, W) => {
            if (!U_(G, te) && _e)
                return l.push({ kind: "CONFLICT", target: W.id, field: "source rebuild retained: authored associations require explicit migration" }), W;
            if (Va(W, G))
                return te;
            if (Va(te, G) && Va(u.rotations, g) && Va(u.authoring?.nativeCascade, M))
                return W;
            if (!U_(G, W) || W.parentId !== G.parentId)
                return l.push({ kind: "CONFLICT", target: W.id, field: U_(G, W) ? "authored reparent retained" : "authored topology retained" }), { ...W, textureId: $(G.textureId, te.textureId, W.textureId, W.id, "texture") };
            const le = { ...W, parentId: te.parentId, textureId: $(G.textureId, te.textureId, W.textureId, W.id, "texture"), ...te.uvs ? { uvs: te.uvs } : {}, indices: te.indices, grid: Rv([te.grid, W.grid, ...[u, o, n].flatMap(Ke => {
                        const ce = [];
                        for (const Qe of Ke.rotations)
                            if (Qe.angleParameterId) {
                                const Ge = Ke.parameters.find(oe => oe.id === Qe.angleParameterId);
                                ce.push(Zt([{ parameterId: Ge.id, keys: [Ge.min, Ge.defaultValue, Ge.max].filter((oe, ye, ae) => ae.indexOf(oe) === ye).sort((oe, ye) => oe - ye) }]));
                            }
                        for (const Qe of Ke.authoring?.nativeCascade?.deformers ?? [])
                            ce.push(Zt(Qe.grid.axes));
                        return ce;
                    })]), forms: te.forms }, xe = { ...n, parameters: w, rotations: g, meshes: [le], ...n.authoring ? { authoring: { ...n.authoring, nativeCascade: M } } : M ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: M } } : {} };
            try {
                const Ke = Sv(G, te), ce = Object.fromEntries(w.map(Qe => [Qe.id, Qe.defaultValue]));
                return le.forms = Array.from({ length: le.grid.cellCount }, (Qe, Ge) => {
                    const oe = Cv(le.grid, Ge, ce), ye = l1(G, oe), ae = l1(W, oe), D = l1(te, oe);
                    if (!ye || !ae || !D)
                        throw new RangeError("Regeneration grid sampling outside supported keys");
                    const Ie = h1(u, G, oe), Ce = h1(n, W, oe), Ue = h1(xe, le, oe), $r = new Float32Array(ye.length);
                    for (let Ar = 0; Ar < ye.length; Ar += 2) {
                        const Ft = Ie.forward(ye[Ar], ye[Ar + 1]), ur = Ce.forward(ae[Ar], ae[Ar + 1]);
                        $r[Ar] = Math.fround(ur[0] - Ft[0]), $r[Ar + 1] = Math.fround(ur[1] - Ft[1]);
                    }
                    const Br = Ov($r, Ke), Dr = new Float32Array(D.length);
                    for (let Ar = 0; Ar < D.length; Ar += 2) {
                        const Ft = Ue.forward(D[Ar], D[Ar + 1]), ur = Ue.backward(Ft[0] + Br[Ar], Ft[1] + Br[Ar + 1], [D[Ar], D[Ar + 1]]);
                        Dr[Ar] = ur[0], Dr[Ar + 1] = ur[1];
                    }
                    return Dr;
                }), le;
            }
            catch (Ke) {
                return l.push({ kind: "CONFLICT", target: W.id, field: `geometry retained: ${Ke instanceof Error ? Ke.message : String(Ke)}` }), W;
            }
        });
        if (_e)
            for (const G of n.meshes)
                B.some(te => te.id === G.id) || (B.push(G), l.push({ kind: "ASSOCIATION_KEPT", target: G.id }));
        const V = Qf({ ...n, rotations: g, meshes: B, authoring: n.authoring ? { ...n.authoring, nativeCascade: M } : void 0 });
        for (const G of [...n.parameters, ...u.parameters])
            V.has(G.id) && !w.some(te => te.id === G.id) && (w.push(G), l.push({ kind: "RETIRED_KEPT", target: G.id }));
        Q.push(...B);
        const J = (G, te) => {
            for (const W of te)
                W.parentId !== null && !G.has(W.parentId) && (l.push({ kind: "REPARENTED", target: W.id, field: W.parentId }), W.parentId = null);
        };
        if (J(new Set(g.map(G => G.id)), [...g, ...Q]), M) {
            const G = new Set(M.deformers.map(te => te.id));
            J(G, M.deformers), M.bindings = M.bindings.filter(te => B.some(W => W.id === te.meshId));
            for (const te of M.bindings)
                te.parentId !== null && !G.has(te.parentId) && (l.push({ kind: "REPARENTED", target: te.meshId, field: te.parentId }), te.parentId = null);
        }
        const ve = jl({ ...n, parameters: w, rotations: g, meshes: B, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...n.authoring, ...M ? { nativeCascade: M } : {} } }, Uo(o), d.generation + 1);
        return ve.authoring.regeneration.issues = structuredClone(l), G_(ve), { document: ve, issues: l };
    }
    function jl(n, i, s) { return { ...n, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...n.authoring, regeneration: { version: 1, generation: s, baseline: structuredClone(i) } } }; }
    function qv(n, i, s, h, o, l = 4.5, d = 11) {
        const u = Math.fround;
        return [-1, 0, 1].map($ => {
            const f = new Float32Array(n.length), g = u(1 - u(u($ * u(l)) / 100)), w = u(1 + u(u($ * u(d)) / 100));
            for (let m = 0; m < n.length; m += 2) {
                const p = u(n[m]), A = u(n[m + 1]), M = u(u(i) + u(u(p - u(i)) * g)), z = u(u(s) + u(u(A - u(s)) * w));
                f[m] = u(u(M - p) / Math.max(u(h), u(1e-4))), f[m + 1] = u(u(z - A) / Math.max(u(o), u(1e-4)));
            }
            return f;
        });
    }
    function Tv(n, i, s = 8) {
        if (!n)
            throw new RangeError("Iris centroid requires source raster texture");
        if (i[2] - i[0] !== n.width || i[3] - i[1] !== n.height)
            throw new RangeError("Iris centroid requires unscaled source raster");
        let h = 0, o = 0, l = 0;
        for (let u = 0; u < n.height; u++)
            for (let $ = 0; $ < n.width; $++)
                n.rgba[(u * n.width + $) * 4 + 3] < s || (h++, o += $, l += u);
        const d = Math.fround;
        return h ? [d(i[0] + d(d(o) / h)), d(i[1] + d(d(l) / h))] : [d(d(i[0] + i[2]) / 2), d(d(i[1] + i[3]) / 2)];
    }
    function Fv(n, i, s, h = 12) {
        const o = Math.fround;
        return [-1, 0, 1].map(l => {
            const d = new Float32Array(n * 2), u = o(o(o(o(-l * o(i)) * o(h)) / 100) / o(s));
            for (let $ = 1; $ < d.length; $ += 2)
                d[$] = u;
            return d;
        });
    }
    const Lv = (function () {
        const n = {};
        return (function () { typeof n != "object" && (Object.defineProperty(Object.prototype, "__magic__", { get: function () { return this; }, configurable: !0 }), __magic__.globalThis = __magic__, delete Object.prototype.__magic__); })(), typeof Math.imul > "u" && (Math.imul = function (s, h) { return (s & 4294901760) * (h & 65535) + (s & 65535) * (h | 0) | 0; }), typeof ArrayBuffer.isView > "u" && (ArrayBuffer.isView = function (i) { return i != null && i.__proto__ != null && i.__proto__.__proto__ === Int8Array.prototype.__proto__; }), typeof Array.prototype.fill > "u" && Object.defineProperty(Array.prototype, "fill", { value: function (i) {
                if (this == null)
                    throw new TypeError("this is null or not defined");
                for (var s = Object(this), h = s.length >>> 0, o = arguments[1], l = o >> 0, d = l < 0 ? Math.max(h + l, 0) : Math.min(l, h), u = arguments[2], $ = u === void 0 ? h : u >> 0, f = $ < 0 ? Math.max(h + $, 0) : Math.min($, h); d < f;)
                    s[d] = i, d++;
                return s;
            } }), [Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (i) { typeof i.prototype.fill > "u" && Object.defineProperty(i.prototype, "fill", { value: Array.prototype.fill }); }), typeof Math.clz32 > "u" && (Math.clz32 = (function (i, s) { return function (h) { var o = h >>> 0; return o === 0 ? 32 : 31 - (i(o) / s | 0) | 0; }; })(Math.log, Math.LN2)), typeof Math.hypot > "u" && (Math.hypot = function () {
            for (var i = 0, s = arguments.length, h = 0; h < s; h++) {
                if (arguments[h] === 1 / 0 || arguments[h] === -1 / 0)
                    return 1 / 0;
                i += arguments[h] * arguments[h];
            }
            return Math.sqrt(i);
        }), (function (i) { n["kotlin-kotlin-stdlib"] = i(typeof n["kotlin-kotlin-stdlib"] > "u" ? {} : n["kotlin-kotlin-stdlib"]); })(function (i) {
            var s = Math.imul, h = ArrayBuffer.isView, o = Math.clz32;
            Qt(d, "CharSequence"), Qt(u, "Comparable"), Pe($, "Number"), Pe(Or), Pe(r_, "Char", de, de, [u]), Qt(ot, "Collection"), Qt(oa, "List", de, de, [ot]), Qt(en, "Entry"), Qt(rn, "Map"), Qt(Pa, "Set", de, de, [ot]), nn(k1), Pe(qr, "Enum", de, de, [u]), nn(Jn), Pe(Ir, "Long", de, $, [u]), Qt(Zn, "FunctionAdapter"), Qt(Ks, "Comparator"), ti(No, "Unit"), Pe(Me, "AbstractCollection", de, de, [ot]), Pe(ba, "AbstractMutableCollection", de, Me, [ot]), Pe(Fn, "IteratorImpl"), Pe(ai, "ListIteratorImpl", de, Fn), Pe(Ca, "AbstractMutableList", de, ba, [oa, ot]), Pe(Be, "AbstractMap", de, de, [rn]), Pe(ga, "AbstractMutableMap", de, Be, [rn]), Pe(Ha, "AbstractMutableSet", de, ba, [Pa, ot]), nn(Zs), Qt(ms, "RandomAccess"), Pe(Ur, "ArrayList", Ei, Ca, [oa, ot, ms]), Pe(ha, "HashMap", Oo, ga, [rn]), Pe(xn, "HashMapKeys", de, Ha, [Pa, ot]), Pe(Rt, "HashMapValues", de, ba, [ot]), Pe(Pt, "HashMapEntrySetBase", de, Ha, [Pa, ot]), Pe(Pn, "HashMapEntrySet", de, Pt), Pe(Dn), Pe(ta, "HashMapKeysDefault", de, Ha), Pe(Yr), Pe(Et, "HashMapValuesDefault", de, ba), Pe(Ya, "HashSet", Ni, Ha, [Pa, ot]), nn(qh), Pe(on, "Itr"), Pe(q_, "KeysItr", de, on), Pe(_n, "ValuesItr", de, on), Pe(ro, "EntriesItr", de, on), Pe(fi, "EntryRef", de, de, [en]);
            function l(e) {
                var r;
                e: {
                    var v;
                    if (cr(e, ot) ? v = e.isEmpty_y1axqb_k$() : v = !1, v) {
                        r = !0;
                        break e;
                    }
                    for (var b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                        var j = b.next_20eer_k$(), q = j, ie;
                        if (q != null && cr(q, en) ? ie = this.containsOtherEntry_yvdc55_k$(q) : ie = !1, !ie) {
                            r = !1;
                            break e;
                        }
                    }
                    r = !0;
                }
                return r;
            }
            Qt(Th, "InternalMap"), Pe(pt, "InternalHashMap", ds, de, [Th]), Pe(Ci, "LinkedHashMap", T_, ha, [rn]), Pe(Wa, "LinkedHashSet", to, Ya, [Pa, ot]), Pe(Fi, "Exception", Gh, Error), Pe(la, "RuntimeException", Xh, Fi), Pe(Si, "UnsupportedOperationException", Ga, la), Pe(Oi, "IllegalStateException", no, la), Pe(qi, "IllegalArgumentException", Vr, la), Pe(_, "NoSuchElementException", Ut, la), Pe(E, "IndexOutOfBoundsException", k, la), Pe(O, "ArithmeticException", R, la), Pe(H, "ConcurrentModificationException", L, la), Pe(K, "NoWhenBranchMatchedException", X, la), Pe(Z, "NullPointerException", U, la), Pe(he, "ClassCastException", re, la), Pe(ge, "KClassImpl"), Pe(ke, "PrimitiveKClassImpl", de, ge), ti(we, "NothingKClassImpl", de, ge), Pe(Re, "StringBuilder", me, de, [d]), Pe(Ne, "AbstractIterator"), Pe(Se, "IteratorImpl"), Pe(nr, "ListIteratorImpl", de, Se), nn(Le), Pe(ze, "AbstractList", de, Me, [oa]), Pe(He), Pe(Ye), nn(Ve), Pe(tr, "AbstractSet", de, Me, [Pa]), Pe(Xe, de, de, tr), Pe(Fe, de, de, Me), nn(sr), nn(Cr), Pe(ar, "ArrayDeque", pr, Ca), ti(gr, "EmptyList", de, de, [oa, ms]), ti(Rr, "EmptyIterator"), Pe(Xr, "IndexedValue"), Pe(ut, "IndexingIterable"), Pe(Ct, "IndexingIterator"), Qt(ct, "MapWithDefault", de, de, [rn]), Pe(St, "IntIterator"), Pe(Ot), Pe(At, "ReversedListReadOnly", de, ze), Pe(Mt), Pe(qt, "FilteringSequence"), Pe(Ht), Pe(aa, "FlatteningSequence"), Pe($a, "DistinctSequence"), Pe(pa, "DistinctIterator", de, Ne), ti(yt, "EmptySet", de, de, [Pa]), ti(va, "NaturalOrderComparator", de, de, [Ks]), Pe(zt, "EnumEntriesList", de, ze, [oa, ms]), nn(Xn), Pe(sa, "IntProgression"), Qt(Za, "ClosedRange"), Pe($t, "IntRange", de, sa, [Za]), Pe(Ta, "IntProgressionIterator", de, St), nn(hn), Qt(Kt, "ClosedFloatingPointRange", de, de, [Za]), Pe(Ma, "ClosedFloatRange", de, de, [Kt]), Pe(za, "Pair"), Pe(Qa, "Triple");
            function d() { }
            function u() { }
            function $() { }
            function f(e) { return te(e, Dh(e.length)); }
            function g(e, r, v, b, j, q, ie) { return r = r === de ? ", " : r, v = v === de ? "" : v, b = b === de ? "" : b, j = j === de ? -1 : j, q = q === de ? "..." : q, ie = ie === de ? null : ie, W(e, me(), r, v, b, j, q, ie).toString(); }
            function w(e, r, v, b, j, q, ie) { return r = r === de ? ", " : r, v = v === de ? "" : v, b = b === de ? "" : b, j = j === de ? -1 : j, q = q === de ? "..." : q, ie = ie === de ? null : ie, le(e, me(), r, v, b, j, q, ie).toString(); }
            function m(e, r, v, b, j, q, ie) { return r = r === de ? ", " : r, v = v === de ? "" : v, b = b === de ? "" : b, j = j === de ? -1 : j, q = q === de ? "..." : q, ie = ie === de ? null : ie, xe(e, me(), r, v, b, j, q, ie).toString(); }
            function p(e) { return new $t(0, Ke(e)); }
            function A(e) {
                switch (e.length) {
                    case 0: return Lr();
                    case 1: return bi(e[0]);
                    default: return J(e);
                }
            }
            function M(e) {
                if (e.length === 0)
                    throw a("Array is empty.");
                return e[ce(e)];
            }
            function z(e) { return new $t(0, ce(e)); }
            function _e(e) {
                if (e.length === 0)
                    throw a("Array is empty.");
                return e[0];
            }
            function Q(e) { var r = mh(e); return fs(r), ls(r); }
            function B(e) {
                if (e.length === 0)
                    return e;
                var r = new Int32Array(e.length), v = Ke(e), b = 0;
                if (b <= v)
                    do {
                        var j = b;
                        b = b + 1 | 0, r[v - j | 0] = e[j];
                    } while (j !== v);
                return r;
            }
            function V(e) {
                for (var r = 0, v = 0, b = 0, j = e.length; b < j;) {
                    var q = e[b];
                    b = b + 1 | 0, r = r + q, v = v + 1 | 0;
                }
                return v === 0 ? NaN : r / v;
            }
            function J(e) {
                for (var r = Xt(e.length), v = 0, b = e.length; v < b;) {
                    var j = e[v];
                    v = v + 1 | 0, r.add_utx5q5_k$(j);
                }
                return r;
            }
            function ve(e, r) { return 0 <= r && r <= (e.length - 1 | 0) ? e[r] : null; }
            function G(e) { return e.length - 1 | 0; }
            function te(e, r) {
                for (var v = 0, b = e.length; v < b;) {
                    var j = e[v];
                    v = v + 1 | 0, r.add_utx5q5_k$(j);
                }
                return r;
            }
            function W(e, r, v, b, j, q, ie, pe) {
                v = v === de ? ", " : v, b = b === de ? "" : b, j = j === de ? "" : j, q = q === de ? -1 : q, ie = ie === de ? "..." : ie, pe = pe === de ? null : pe, r.append_jgojdo_k$(b);
                var je = 0, De = 0, or = e.length;
                e: for (; De < or;) {
                    var vr = e[De];
                    if (De = De + 1 | 0, je = je + 1 | 0, je > 1 && r.append_jgojdo_k$(v), q < 0 || je <= q)
                        pe != null ? r.append_jgojdo_k$(pe(vr)) : r.append_jgojdo_k$(vr.toString());
                    else
                        break e;
                }
                return q >= 0 && je > q && r.append_jgojdo_k$(ie), r.append_jgojdo_k$(j), r;
            }
            function le(e, r, v, b, j, q, ie, pe) {
                v = v === de ? ", " : v, b = b === de ? "" : b, j = j === de ? "" : j, q = q === de ? -1 : q, ie = ie === de ? "..." : ie, pe = pe === de ? null : pe, r.append_jgojdo_k$(b);
                var je = 0, De = 0, or = e.length;
                e: for (; De < or;) {
                    var vr = e[De];
                    if (De = De + 1 | 0, je = je + 1 | 0, je > 1 && r.append_jgojdo_k$(v), q < 0 || je <= q)
                        pe != null ? r.append_jgojdo_k$(pe(vr)) : r.append_jgojdo_k$(vr.toString());
                    else
                        break e;
                }
                return q >= 0 && je > q && r.append_jgojdo_k$(ie), r.append_jgojdo_k$(j), r;
            }
            function xe(e, r, v, b, j, q, ie, pe) {
                v = v === de ? ", " : v, b = b === de ? "" : b, j = j === de ? "" : j, q = q === de ? -1 : q, ie = ie === de ? "..." : ie, pe = pe === de ? null : pe, r.append_jgojdo_k$(b);
                var je = 0, De = 0, or = e.length;
                e: for (; De < or;) {
                    var vr = e[De];
                    if (De = De + 1 | 0, je = je + 1 | 0, je > 1 && r.append_jgojdo_k$(v), q < 0 || je <= q)
                        ln(r, vr, pe);
                    else
                        break e;
                }
                return q >= 0 && je > q && r.append_jgojdo_k$(ie), r.append_jgojdo_k$(j), r;
            }
            function Ke(e) { return e.length - 1 | 0; }
            function ce(e) { return e.length - 1 | 0; }
            function Qe(e, r) {
                if (r == null) {
                    var v = 0, b = e.length - 1 | 0;
                    if (v <= b)
                        do {
                            var j = v;
                            if (v = v + 1 | 0, e[j] == null)
                                return j;
                        } while (v <= b);
                }
                else {
                    var q = 0, ie = e.length - 1 | 0;
                    if (q <= ie)
                        do {
                            var pe = q;
                            if (q = q + 1 | 0, at(r, e[pe]))
                                return pe;
                        } while (q <= ie);
                }
                return -1;
            }
            function Ge(e, r, v, b, j, q, ie) { return r = r === de ? ", " : r, v = v === de ? "" : v, b = b === de ? "" : b, j = j === de ? -1 : j, q = q === de ? "..." : q, ie = ie === de ? null : ie, oe(e, me(), r, v, b, j, q, ie).toString(); }
            function oe(e, r, v, b, j, q, ie, pe) {
                v = v === de ? ", " : v, b = b === de ? "" : b, j = j === de ? "" : j, q = q === de ? -1 : q, ie = ie === de ? "..." : ie, pe = pe === de ? null : pe, r.append_jgojdo_k$(b);
                var je = 0, De = e.iterator_jk1svi_k$();
                e: for (; De.hasNext_bitz1p_k$();) {
                    var or = De.next_20eer_k$();
                    if (je = je + 1 | 0, je > 1 && r.append_jgojdo_k$(v), q < 0 || je <= q)
                        ln(r, or, pe);
                    else
                        break e;
                }
                return q >= 0 && je > q && r.append_jgojdo_k$(ie), r.append_jgojdo_k$(j), r;
            }
            function ye(e) {
                if (cr(e, ot)) {
                    var r;
                    switch (e.get_size_woubt6_k$()) {
                        case 0:
                            r = Lr();
                            break;
                        case 1:
                            var v;
                            cr(e, oa) ? v = e.get_c1px32_k$(0) : v = e.iterator_jk1svi_k$().next_20eer_k$(), r = bi(v);
                            break;
                        default:
                            r = jt(e);
                            break;
                    }
                    return r;
                }
                return Kr(lt(e));
            }
            function ae(e, r) { var v = Xt(e.get_size_woubt6_k$() + 1 | 0); return v.addAll_h3ej1q_k$(e), v.add_utx5q5_k$(r), v; }
            function D(e) {
                for (var r = Ds(e.get_size_woubt6_k$()), v = 0, b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$(), q = v;
                    v = q + 1 | 0, r[q] = j;
                }
                return r;
            }
            function Ie(e) {
                if (cr(e, ot)) {
                    if (e.get_size_woubt6_k$() <= 1)
                        return ye(e);
                    var r = sn(e), v = hs(r) ? r : Lt();
                    return fs(v), ls(v);
                }
                var b = lt(e);
                return Eh(b), b;
            }
            function Ce(e) {
                var r;
                switch (e.get_size_woubt6_k$()) {
                    case 0: throw a("List is empty.");
                    case 1:
                        r = e.get_c1px32_k$(0);
                        break;
                    default: throw Bt("List has more than one element.");
                }
                return r;
            }
            function Ue(e) { return new ut(v1(e)); }
            function $r(e) {
                if (e.isEmpty_y1axqb_k$())
                    throw a("List is empty.");
                return e.get_c1px32_k$(br(e));
            }
            function Br(e, r) {
                if (cr(r, ot)) {
                    var v = Xt(e.get_size_woubt6_k$() + r.get_size_woubt6_k$() | 0);
                    return v.addAll_h3ej1q_k$(e), v.addAll_h3ej1q_k$(r), v;
                }
                else {
                    var b = Fr(e);
                    return wt(b, r), b;
                }
            }
            function Dr(e) { return ye(K_(e)); }
            function Ar(e, r) {
                for (var v = e.iterator_jk1svi_k$(), b = r.iterator_jk1svi_k$(), j = kt(e, 10), q = kt(r, 10), ie = Math.min(j, q), pe = Xt(ie); v.hasNext_bitz1p_k$() && b.hasNext_bitz1p_k$();) {
                    var je = v.next_20eer_k$(), De = b.next_20eer_k$(), or = bs(je, De);
                    pe.add_utx5q5_k$(or);
                }
                return pe;
            }
            function Ft(e) {
                if (e.isEmpty_y1axqb_k$())
                    throw a("List is empty.");
                return e.get_c1px32_k$(0);
            }
            function ur(e) {
                for (var r = 0, v = 0, b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$();
                    r = r + j, v = v + 1 | 0, Mh(v);
                }
                return v === 0 ? NaN : r / v;
            }
            function We(e) {
                var r;
                e: {
                    var v = e.iterator_jk1svi_k$();
                    if (!v.hasNext_bitz1p_k$()) {
                        r = Lr();
                        break e;
                    }
                    for (var b = Ei(), j = v.next_20eer_k$(); v.hasNext_bitz1p_k$();) {
                        var q = v.next_20eer_k$(), ie = j, pe = bs(ie, q);
                        b.add_utx5q5_k$(pe), j = q;
                    }
                    r = b;
                }
                return r;
            }
            function Wr(e) {
                for (var r = new Int32Array(e.get_size_woubt6_k$()), v = 0, b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$(), q = v;
                    v = q + 1 | 0, r[q] = j;
                }
                return r;
            }
            function gn(e) {
                if (cr(e, ot)) {
                    var r;
                    switch (e.get_size_woubt6_k$()) {
                        case 0:
                            r = Ka();
                            break;
                        case 1:
                            var v;
                            cr(e, oa) ? v = e.get_c1px32_k$(0) : v = e.iterator_jk1svi_k$().next_20eer_k$(), r = jo(v);
                            break;
                        default:
                            r = $n(e, Dh(e.get_size_woubt6_k$()));
                            break;
                    }
                    return r;
                }
                return wa($n(e, to()));
            }
            function jt(e) { return Fr(e); }
            function Nn(e, r) {
                if (!(r >= 0)) {
                    var v = "Requested element count " + r + " is less than zero.";
                    throw Bt(ka(v));
                }
                if (r === 0)
                    return ye(e);
                var b;
                if (cr(e, ot)) {
                    var j = e.get_size_woubt6_k$() - r | 0;
                    if (j <= 0)
                        return Lr();
                    if (j === 1)
                        return bi(Ts(e));
                    if (b = Xt(j), cr(e, oa)) {
                        if (cr(e, ms)) {
                            var q = r, ie = e.get_size_woubt6_k$();
                            if (q < ie)
                                do {
                                    var pe = q;
                                    q = q + 1 | 0, b.add_utx5q5_k$(e.get_c1px32_k$(pe));
                                } while (q < ie);
                        }
                        else
                            for (var je = e.listIterator_70e65o_k$(r); je.hasNext_bitz1p_k$();) {
                                var De = je.next_20eer_k$();
                                b.add_utx5q5_k$(De);
                            }
                        return b;
                    }
                }
                else
                    b = Ei();
                for (var or = 0, vr = e.iterator_jk1svi_k$(); vr.hasNext_bitz1p_k$();) {
                    var Ze = vr.next_20eer_k$();
                    or >= r ? b.add_utx5q5_k$(Ze) : or = or + 1 | 0;
                }
                return Kr(b);
            }
            function $i(e) { return new Or(e); }
            function lt(e) { return cr(e, ot) ? jt(e) : $n(e, Ei()); }
            function _t(e, r) {
                if (cr(e, ot)) {
                    if (e.get_size_woubt6_k$() <= 1)
                        return ye(e);
                    var v = sn(e), b = hs(v) ? v : Lt();
                    return p_(b, r), ls(b);
                }
                var j = lt(e);
                return Ro(j, r), j;
            }
            function Ts(e) {
                if (cr(e, oa))
                    return $r(e);
                var r = e.iterator_jk1svi_k$();
                if (!r.hasNext_bitz1p_k$())
                    throw a("Collection is empty.");
                for (var v = r.next_20eer_k$(); r.hasNext_bitz1p_k$();)
                    v = r.next_20eer_k$();
                return v;
            }
            function f1(e) {
                var r;
                if (cr(e, ot) ? r = e.get_size_woubt6_k$() <= 1 : r = !1, r)
                    return ye(e);
                var v = lt(e);
                return xh(v), v;
            }
            function $n(e, r) {
                for (var v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$();
                    r.add_utx5q5_k$(b);
                }
                return r;
            }
            function K_(e) { var r; return cr(e, ot) ? r = ws(e) : r = $n(e, to()), r; }
            function v1(e) { return function () { return e.iterator_jk1svi_k$(); }; }
            function Or(e) { this.$this_asSequence_1 = e; }
            I(Or).iterator_jk1svi_k$ = function () { return this.$this_asSequence_1.iterator_jk1svi_k$(); };
            function Fs(e, r) { return r <= -2147483648 ? ia().EMPTY_1 : os(e, r - 1 | 0); }
            function u1(e, r) { return xs(r > 0, r), An.fromClosedRange_y6bqsv_k$(e.first_1, e.last_1, e.step_1 > 0 ? r : -r | 0); }
            function Ls(e, r) { return e < r ? r : e; }
            function J_(e, r, v) {
                if (r > v)
                    throw Bt("Cannot coerce value to an empty range: maximum " + v + " is less than minimum " + r + ".");
                return e < r ? r : e > v ? v : e;
            }
            function Qo(e, r) {
                if (r.isEmpty_y1axqb_k$())
                    throw Bt("Cannot coerce value to an empty range: " + ka(r) + ".");
                return r.lessThanOrEquals_r7k2jg_k$(e, r.get_start_iypx6h_k$()) && !r.lessThanOrEquals_r7k2jg_k$(r.get_start_iypx6h_k$(), e) ? r.get_start_iypx6h_k$() : r.lessThanOrEquals_r7k2jg_k$(r.get_endInclusive_r07xpi_k$(), e) && !r.lessThanOrEquals_r7k2jg_k$(e, r.get_endInclusive_r07xpi_k$()) ? r.get_endInclusive_r07xpi_k$() : e;
            }
            function da(e, r) {
                if (cr(r, Kt))
                    return Qo(e, r);
                if (r.isEmpty_y1axqb_k$())
                    throw Bt("Cannot coerce value to an empty range: " + ka(r) + ".");
                return e < r.get_start_iypx6h_k$() ? r.get_start_iypx6h_k$() : e > r.get_endInclusive_r07xpi_k$() ? r.get_endInclusive_r07xpi_k$() : e;
            }
            function pn(e, r) { return e < r ? r : e; }
            function Vo(e, r, v) {
                if (r > v)
                    throw Bt("Cannot coerce value to an empty range: maximum " + v + " is less than minimum " + r + ".");
                return e < r ? r : e > v ? v : e;
            }
            function Z_(e) { return An.fromClosedRange_y6bqsv_k$(e.last_1, e.first_1, -e.step_1 | 0); }
            function Q_(e, r) { return e > r ? r : e; }
            function Ps(e, r) { return e < r ? r : e; }
            function c1(e, r) { return e > r ? r : e; }
            function d1(e) { return jn(e, Ki); }
            function wn(e, r) { return new qt(e, !0, r); }
            function po(e, r) { return new aa(e, r, fa()); }
            function jn(e, r) { return new $a(e, r); }
            function Ki(e) { return e; }
            function V_(e) { return e; }
            function Ji(e) { return e; }
            function e_(e) { return String.fromCharCode(e); }
            function r_() { }
            function oa() { }
            function ot() { }
            function en() { }
            function rn() { }
            function Pa() { }
            function k1() { }
            function qr(e, r) { this.name_1 = e, this.ordinal_1 = r; }
            I(qr).compareTo_30rs7w_k$ = function (e) { return Bs(this.ordinal_1, e.ordinal_1); }, I(qr).compareTo_hpufkf_k$ = function (e) { return this.compareTo_30rs7w_k$(e instanceof qr ? e : Lt()); }, I(qr).equals = function (e) { return this === e; }, I(qr).hashCode = function () { return as(this); }, I(qr).toString = function () { return this.name_1; };
            function Yt(e) { var r = e == null ? null : ka(e); return r ?? "null"; }
            function Jn() { pi = this, this.MIN_VALUE_1 = new Ir(0, -2147483648), this.MAX_VALUE_1 = new Ir(-1, 2147483647), this.SIZE_BYTES_1 = 8, this.SIZE_BITS_1 = 64; }
            var pi;
            function Na() { return pi == null && new Jn, pi; }
            function Ir(e, r) { Na(), $.call(this), this.low_1 = e, this.high_1 = r; }
            I(Ir).compareTo_222nlo_k$ = function (e) { return Ys(this, e); }, I(Ir).compareTo_hpufkf_k$ = function (e) { return this.compareTo_222nlo_k$(e instanceof Ir ? e : Lt()); }, I(Ir).toString = function () { return Cn(this, 10); }, I(Ir).equals = function (e) { var r; return e instanceof Ir ? r = xa(this, e) : r = !1, r; }, I(Ir).hashCode = function () { return lh(this); }, I(Ir).valueOf = function () { return ei(this); };
            function wo(e) { var r; return e < 0 ? r = -e : r = e, r; }
            function Zn() { }
            function Ds(e) { var r = "BooleanArray", v = Hs(Array(e), !1); return v.$type$ = r, v; }
            function Hs(e, r) {
                var v = 0, b = e.length - 1 | 0;
                if (v <= b)
                    do {
                        var j = v;
                        v = v + 1 | 0, e[j] = r;
                    } while (j !== b);
                return e;
            }
            function mo(e) { var r = "LongArray", v = Hs(Array(e), new Ir(0, 0)); return v.$type$ = r, v; }
            function g1(e) { var r = "BooleanArray", v = e.slice(); return v.$type$ = r, v; }
            function Qn() { return Vi(), Zi; }
            var Zi;
            function Qi() { return Vi(), eh; }
            var eh;
            function yo() { return Vi(), wi; }
            var wi;
            function Vn() { return Vi(), rh; }
            var rh;
            function th() { return Vi(), t_; }
            var t_;
            function xo(e) { return Vi(), (e | 0) === e ? $h(e) : (Qi()[0] = e, s(yo()[th()], 31) + yo()[Vn()] | 0); }
            var bo;
            function Vi() { bo || (bo = !0, Zi = new ArrayBuffer(8), eh = new Float64Array(Qn()), new Float32Array(Qn()), wi = new Int32Array(Qn()), Qi()[0] = -1, rh = yo()[0] !== 0 ? 1 : 0, t_ = 1 - Vn() | 0); }
            function Rn() { return Gr(), ah; }
            var ah;
            function Io() { return Gr(), nh; }
            var nh;
            function a_() { return Gr(), ih; }
            var ih;
            function sh() { return Gr(), oh; }
            var oh;
            function tn() { return Gr(), n_; }
            var n_;
            function _h() { return Gr(), hh; }
            var hh;
            function Ys(e, r) {
                if (Gr(), xa(e, r))
                    return 0;
                var v = Da(e), b = Da(r);
                return v && !b ? -1 : !v && b ? 1 : Da(rs(e, r)) ? -1 : 1;
            }
            function es(e) { return Gr(), e.low_1; }
            function ei(e) { return Gr(), e.high_1 * 4294967296 + $1(e); }
            function Cn(e, r) {
                if (Gr(), On(e))
                    return "0";
                if (Da(e))
                    if (xa(e, tn())) {
                        var v = Sn(r), b = ja(e, v), j = es(rs(an(b, v), e)), q = Cn(b, r);
                        return q + j.toString(r);
                    }
                    else
                        return "-" + Cn(Gt(e), r);
                for (var ie = 9, pe = Xs(Math.pow(r, ie)), je = e, De = "";;) {
                    var or = ja(je, pe), vr = es(rs(je, an(or, pe))), Ze = vr.toString(r);
                    if (je = or, On(je))
                        return Ze + De;
                    for (; Ze.length < ie;)
                        Ze = "0" + Ze;
                    De = Ze + De;
                }
            }
            function xa(e, r) { return Gr(), e.high_1 === r.high_1 && e.low_1 === r.low_1; }
            function lh(e) { return Gr(), e.low_1 ^ e.high_1; }
            function Sn(e) { return Gr(), new Ir(e, e < 0 ? -1 : 0); }
            function Da(e) { return Gr(), e.high_1 < 0; }
            function rs(e, r) { return Gr(), mi(e, Gt(r)); }
            function $1(e) { return Gr(), e.low_1 >= 0 ? e.low_1 : 4294967296 + e.low_1; }
            function On(e) { return Gr(), e.high_1 === 0 && e.low_1 === 0; }
            function an(e, r) {
                if (Gr(), On(e))
                    return Rn();
                if (On(r))
                    return Rn();
                if (xa(e, tn()))
                    return fh(r) ? tn() : Rn();
                if (xa(r, tn()))
                    return fh(e) ? tn() : Rn();
                if (Da(e)) {
                    var v;
                    return Da(r) ? v = an(Gt(e), Gt(r)) : v = Gt(an(Gt(e), r)), v;
                }
                else if (Da(r))
                    return Gt(an(e, Gt(r)));
                if (mn(e, _h()) && mn(r, _h()))
                    return Xs(ei(e) * ei(r));
                var b = e.high_1 >>> 16 | 0, j = e.high_1 & 65535, q = e.low_1 >>> 16 | 0, ie = e.low_1 & 65535, pe = r.high_1 >>> 16 | 0, je = r.high_1 & 65535, De = r.low_1 >>> 16 | 0, or = r.low_1 & 65535, vr = 0, Ze = 0, Sr = 0, Jt = 0;
                return Jt = Jt + s(ie, or) | 0, Sr = Sr + (Jt >>> 16 | 0) | 0, Jt = Jt & 65535, Sr = Sr + s(q, or) | 0, Ze = Ze + (Sr >>> 16 | 0) | 0, Sr = Sr & 65535, Sr = Sr + s(ie, De) | 0, Ze = Ze + (Sr >>> 16 | 0) | 0, Sr = Sr & 65535, Ze = Ze + s(j, or) | 0, vr = vr + (Ze >>> 16 | 0) | 0, Ze = Ze & 65535, Ze = Ze + s(q, De) | 0, vr = vr + (Ze >>> 16 | 0) | 0, Ze = Ze & 65535, Ze = Ze + s(ie, je) | 0, vr = vr + (Ze >>> 16 | 0) | 0, Ze = Ze & 65535, vr = vr + (((s(b, or) + s(j, De) | 0) + s(q, je) | 0) + s(ie, pe) | 0) | 0, vr = vr & 65535, new Ir(Sr << 16 | Jt, vr << 16 | Ze);
            }
            function Gt(e) { return Gr(), mi(ts(e), new Ir(1, 0)); }
            function Xs(e) {
                if (Gr(), w_(e))
                    return Rn();
                if (e <= -9223372036854776e3)
                    return tn();
                if (e + 1 >= 9223372036854776e3)
                    return sh();
                if (e < 0)
                    return Gt(Xs(-e));
                var r = 4294967296, v = e % r | 0, b = e / r | 0;
                return new Ir(v, b);
            }
            function mi(e, r) { Gr(); var v = e.high_1 >>> 16 | 0, b = e.high_1 & 65535, j = e.low_1 >>> 16 | 0, q = e.low_1 & 65535, ie = r.high_1 >>> 16 | 0, pe = r.high_1 & 65535, je = r.low_1 >>> 16 | 0, De = r.low_1 & 65535, or = 0, vr = 0, Ze = 0, Sr = 0; return Sr = Sr + (q + De | 0) | 0, Ze = Ze + (Sr >>> 16 | 0) | 0, Sr = Sr & 65535, Ze = Ze + (j + je | 0) | 0, vr = vr + (Ze >>> 16 | 0) | 0, Ze = Ze & 65535, vr = vr + (b + pe | 0) | 0, or = or + (vr >>> 16 | 0) | 0, vr = vr & 65535, or = or + (v + ie | 0) | 0, or = or & 65535, new Ir(Ze << 16 | Sr, or << 16 | vr); }
            function fh(e) { return Gr(), (e.low_1 & 1) === 1; }
            function mn(e, r) { return Gr(), Ys(e, r) < 0; }
            function ts(e) { return Gr(), new Ir(~e.low_1, ~e.high_1); }
            function ja(e, r) {
                if (Gr(), On(r))
                    throw Uh("division by zero");
                if (On(e))
                    return Rn();
                if (xa(e, tn())) {
                    if (xa(r, Io()) || xa(r, a_()))
                        return tn();
                    if (xa(r, tn()))
                        return Io();
                    var v = Eo(e, 1), b = i_(ja(v, r), 1);
                    if (xa(b, Rn()))
                        return Da(r) ? Io() : a_();
                    var j = rs(e, an(r, b));
                    return mi(b, ja(j, r));
                }
                else if (xa(r, tn()))
                    return Rn();
                if (Da(e)) {
                    var q;
                    return Da(r) ? q = ja(Gt(e), Gt(r)) : q = Gt(ja(Gt(e), r)), q;
                }
                else if (Da(r))
                    return Gt(ja(e, Gt(r)));
                for (var ie = Rn(), pe = e; qn(pe, r);) {
                    for (var je = ei(pe) / ei(r), De = Math.max(1, Math.floor(je)), or = Math.ceil(Math.log(De) / Math.LN2), vr = or <= 48 ? 1 : Math.pow(2, or - 48), Ze = Xs(De), Sr = an(Ze, r); Da(Sr) || p1(Sr, pe);)
                        De = De - vr, Ze = Xs(De), Sr = an(Ze, r);
                    On(Ze) && (Ze = Io()), ie = mi(ie, Ze), pe = rs(pe, Sr);
                }
                return ie;
            }
            function Eo(e, r) { Gr(); var v = r & 63; return v === 0 ? e : v < 32 ? new Ir(e.low_1 >>> v | 0 | e.high_1 << (32 - v | 0), e.high_1 >> v) : new Ir(e.high_1 >> (v - 32 | 0), e.high_1 >= 0 ? 0 : -1); }
            function i_(e, r) { Gr(); var v = r & 63; return v === 0 ? e : v < 32 ? new Ir(e.low_1 << v, e.high_1 << v | (e.low_1 >>> (32 - v | 0) | 0)) : new Ir(0, e.low_1 << (v - 32 | 0)); }
            function p1(e, r) { return Gr(), Ys(e, r) > 0; }
            function qn(e, r) { return Gr(), Ys(e, r) >= 0; }
            function s_(e, r) { return Gr(), new Ir(e.low_1 & r.low_1, e.high_1 & r.high_1); }
            function vh(e, r) { return Gr(), new Ir(e.low_1 | r.low_1, e.high_1 | r.high_1); }
            function o_(e, r) { return Gr(), new Ir(e.low_1 ^ r.low_1, e.high_1 ^ r.high_1); }
            function w1(e, r) {
                Gr();
                var v = r & 63;
                if (v === 0)
                    return e;
                if (v < 32)
                    return new Ir(e.low_1 >>> v | 0 | e.high_1 << (32 - v | 0), e.high_1 >>> v | 0);
                var b;
                return v === 32 ? b = new Ir(e.high_1, 0) : b = new Ir(e.high_1 >>> (v - 32 | 0) | 0, 0), b;
            }
            function uh(e) { return Gr(), rt(e) && e.$type$ === "LongArray"; }
            function m1(e) { return Gr(), e != null ? uh(e) : !1; }
            var Ao;
            function Gr() {
                if (!Ao) {
                    Ao = !0, ah = Sn(0), nh = Sn(1), ih = Sn(-1), oh = new Ir(-1, 2147483647), n_ = new Ir(0, -2147483648), hh = Sn(16777216);
                    var e = Array;
                    new ke(e, "LongArray", m1);
                }
            }
            function y1(e) {
                var r = e;
                if (r == null)
                    return 0;
                var v = 1, b = 0, j = r.length;
                if (b < j)
                    do {
                        var q = b;
                        b = b + 1 | 0, v = s(v, 31) + ra(r[q]) | 0;
                    } while (b < j);
                return v;
            }
            function x1(e, r) {
                var v = e, b = r;
                if (v === b)
                    return !0;
                if (v == null || b == null || !ph(b) || v.length != b.length)
                    return !1;
                var j = 0, q = v.length;
                if (j < q)
                    do {
                        var ie = j;
                        if (j = j + 1 | 0, !at(v[ie], b[ie]))
                            return !1;
                    } while (j < q);
                return !0;
            }
            function b1(e) { return m(e, ", ", "[", "]", de, de, I1); }
            function I1(e) { return ka(e); }
            function Bs(e, r) {
                var v;
                switch (typeof e) {
                    case "number":
                        var b;
                        typeof r == "number" ? b = ch(e, r) : r instanceof Ir ? b = ch(e, ei(r)) : b = __(e, r), v = b;
                        break;
                    case "string":
                    case "boolean":
                    case "bigint":
                        v = __(e, r);
                        break;
                    default:
                        v = E1(e, r);
                        break;
                }
                return v;
            }
            function ch(e, r) {
                var v;
                if (e < r)
                    v = -1;
                else if (e > r)
                    v = 1;
                else if (e === r) {
                    var b;
                    if (e !== 0)
                        b = 0;
                    else {
                        var j = 1 / e, q;
                        j === 1 / r ? q = 0 : j < 0 ? q = -1 : q = 1, b = q;
                    }
                    v = b;
                }
                else
                    e !== e ? v = r !== r ? 0 : 1 : v = -1;
                return v;
            }
            function __(e, r) { return e < r ? -1 : e > r ? 1 : 0; }
            function E1(e, r) { return e.compareTo_hpufkf_k$(r); }
            function as(e) { return h_(e); }
            function h_(e) {
                if (!("kotlinHashCodeValue$" in e)) {
                    var r = l_(), v = new Object;
                    v.value = r, v.enumerable = !1, Object.defineProperty(e, "kotlinHashCodeValue$", v);
                }
                return e.kotlinHashCodeValue$;
            }
            function l_() { return Math.random() * 4294967296 | 0; }
            function ra(e) {
                if (e == null)
                    return 0;
                var r = typeof e, v;
                switch (r) {
                    case "object":
                        v = typeof e.hashCode == "function" ? e.hashCode() : h_(e);
                        break;
                    case "function":
                        v = _s(e) ? Mo(e) : h_(e);
                        break;
                    case "number":
                        v = xo(e);
                        break;
                    case "boolean":
                        v = Ws(e);
                        break;
                    case "string":
                        v = dh(String(e));
                        break;
                    case "bigint":
                        v = A1(e);
                        break;
                    case "symbol":
                        v = M1(e);
                        break;
                    default:
                        v = (function () { throw new Error("Unexpected typeof `" + r + "`"); })();
                        break;
                }
                return v;
            }
            function at(e, r) {
                if (e == null)
                    return r == null;
                if (r == null)
                    return !1;
                if (typeof e == "object" && typeof e.equals == "function")
                    return e.equals(r);
                if (e !== e)
                    return r !== r;
                if (typeof e == "number" && typeof r == "number") {
                    var v;
                    if (e === r) {
                        var b;
                        if (e !== 0)
                            b = !0;
                        else {
                            var j = 1 / e;
                            b = j === 1 / r;
                        }
                        v = b;
                    }
                    else
                        v = !1;
                    return v;
                }
                if (_s(e) && _s(r)) {
                    if (e === r)
                        return !0;
                    if (e.$id != r.$id || e.$flags != r.$flags || e.$arity != r.$arity)
                        return !1;
                    if (e.$bound == null && r.$bound == null || e.$bound === r.$bound)
                        return !0;
                    if (!rt(e.$bound) || !rt(r.$bound))
                        return !1;
                    var q = e.$bound, ie = r.$bound;
                    return x1(q, ie);
                }
                return e === r;
            }
            function ka(e) { var r; return e == null ? r = "null" : ph(e) ? r = "[...]" : typeof e.toString != "function" ? r = ns(e) : r = e.toString(), r; }
            function Tr(e) { return e = e === de ? null : e, Object.create(e); }
            function Mo(e) {
                var r = e.$flags;
                r = s(31, r) + ra(e.$id) | 0;
                var v = s(31, r), b = e.$arity;
                r = v + (b ?? -1) | 0;
                var j = e.$bound;
                if (j != null && rt(j)) {
                    var q = j;
                    r = s(31, r) + y1(q) | 0;
                }
                return r;
            }
            function Ws(e) { return e ? 1231 : 1237; }
            function dh(e) {
                var r = 0, v = e.length, b = 0, j = v - 1 | 0;
                if (b <= j)
                    do {
                        var q = b;
                        b = b + 1 | 0;
                        var ie = e.charCodeAt(q);
                        r = s(r, 31) + ie | 0;
                    } while (q !== j);
                return r;
            }
            function A1(e) {
                var r = BigInt(32), v = BigInt(4294967295), b = wo(e), j = 0, q;
                e < 0 ? q = -1 : q = 1;
                var ie = q;
                e: for (;;) {
                    if (b == 0)
                        break e;
                    var pe = b & v, je = Number(pe);
                    j = s(31, j) + je | 0, b = b >> r;
                }
                return s(j, ie);
            }
            function M1(e) {
                var r = f_(e) ? v_() : u_(), v = r.get(e);
                if (v !== de)
                    return v;
                var b = l_();
                return r.set(e, b), b;
            }
            function ns(e) { return Object.prototype.toString.call(e); }
            function f_(e) { return Symbol.keyFor(e) != de; }
            function v_() { return c_ === de && (c_ = new Map), c_; }
            function u_() { return d_ === de && (d_ = new WeakMap), d_; }
            var c_, d_;
            function Hr(e, r) { Error.captureStackTrace != null ? Error.captureStackTrace(e, r) : e.stack = new Error().stack; }
            function I(e) { return e.prototype; }
            function ri(e, r) {
                var v;
                if (k_(e)) {
                    var b;
                    if (k_(r))
                        b = e;
                    else {
                        var j = null;
                        b = j ?? de;
                    }
                    v = b;
                }
                else
                    v = e ?? de;
                return v;
            }
            function k_(e) { return e === de; }
            function yi(e, r, v) { is(e, "message", ri(r, v)), is(e, "cause", v), is(e, "name", Object.getPrototypeOf(e).constructor.name); }
            function is(e, r, v) { Object.defineProperty(e, r, { configurable: !0, writable: !0, value: v }); }
            function kh() { throw X(); }
            function gh() { throw U(); }
            function Lt() { throw re(); }
            function _a(e) { var r; return e == null ? gh() : r = e, r; }
            function Gs(e, r, v, b, j, q) { var ie = de; return { kind: e, simpleName: r, associatedObjectKey: b, associatedObjects: j, suspendArity: q, $kClass$: ie, defaultConstructor: v }; }
            function Pe(e, r, v, b, j, q, ie, pe) { var je = "class"; xi(je, e, r, v, b, j, q, ie, pe); }
            function xi(e, r, v, b, j, q, ie, pe, je) {
                j != null && (r.prototype = Object.create(j.prototype), r.prototype.constructor = r);
                var De = Gs(e, v, b, pe, je, ie);
                r.$metadata$ = De;
                var or = r.prototype;
                if (q != null)
                    for (var vr = 0, Ze = q.length; vr < Ze;) {
                        var Sr = q[vr];
                        vr = vr + 1 | 0, Object.assign(or, Sr.prototype), or[Sr.Symbol] = !0;
                    }
                e === "interface" && (r.Symbol = z1());
            }
            function z1() { return "#__interface_" + N1(); }
            function N1() { return ss === de && (ss = 0), ss = ss + 1 | 0, ss; }
            var ss;
            function ti(e, r, v, b, j, q, ie, pe) { var je = "object"; xi(je, e, r, v, b, j, q, ie, pe); }
            function Qt(e, r, v, b, j, q, ie, pe) { var je = "interface"; xi(je, e, r, v, b, j, q, ie, pe); }
            function nn(e, r, v, b) { ti(e, "Companion", de, r, v, b, de, de); }
            function j1(e) { return e << 24 >> 24; }
            function $h(e) { var r; return e instanceof Ir ? r = es(e) : r = R1(e), r; }
            function R1(e) { var r; return e > 2147483647 ? r = 2147483647 : e < -2147483648 ? r = -2147483648 : r = e | 0, r; }
            function os(e, r) { return new $t(e, r); }
            function C1(e, r, v, b, j, q) { return e.callableName = j, e.$flags = v, e.$arity = r, e.$id = b, e.$bound = q, e; }
            function ph(e) { return rt(e) || h(e); }
            function _s(e) { return typeof e == "function" && e.$flags != null && e.$arity != null; }
            function rt(e) { return Array.isArray(e); }
            function cr(e, r) { return e[r.Symbol] === !0; }
            function hs(e) { var r; return rt(e) ? r = !e.$type$ : r = !1, r; }
            function g_(e) { var r; return typeof e == "number" ? r = !0 : r = e instanceof Ir, r; }
            function zo(e) { var r = typeof e; return r === "string" || r === "boolean" || g_(e) || cr(e, u); }
            function wh(e) { return typeof e == "string" || cr(e, d); }
            var de;
            function ls(e) { return new Ur(e); }
            function $_(e, r) {
                if (!(r >= 0)) {
                    var v = "Invalid new array size: " + r + ".";
                    throw Bt(ka(v));
                }
                var b = e.length, j;
                if (r < 16 || b < 16)
                    j = se(e, new Int32Array(r));
                else if (r > b) {
                    var q = new Int32Array(r);
                    q.set(e), j = q;
                }
                else
                    j = e.slice(0, r);
                return j;
            }
            function mh(e) { return [].slice.call(e); }
            function fs(e) { e.length > 1 && So(e); }
            function p_(e, r) { e.length > 1 && Ai(e, r); }
            function Us(e, r, v, b) { v = v === de ? 0 : v, b = b === de ? e.length : b, qe.checkRangeIndexes_mmy49x_k$(v, b, e.length), e.fill(r, v, b); }
            function yh(e, r) {
                if (!(r >= 0)) {
                    var v = "Invalid new array size: " + r + ".";
                    throw Bt(ka(v));
                }
                return fe(e, r, null);
            }
            function xh(e) {
                var r = (e.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
                if (r < 0)
                    return Ra;
                var v = br(e), b = 0;
                if (b <= r)
                    do {
                        var j = b;
                        b = b + 1 | 0;
                        var q = e.get_c1px32_k$(j);
                        e.set_82063s_k$(j, e.get_c1px32_k$(v)), e.set_82063s_k$(v, q), v = v - 1 | 0;
                    } while (j !== r);
            }
            function Ks() { }
            function bh(e) {
                for (var r = T_(), v = e.sourceIterator_2zqxcn_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$(), j = e.keyOf_d1fr09_k$(b), q = r.get_wei43m_k$(j), ie = (q == null && !r.containsKey_aw81wo_k$(j) ? 0 : q) + 1 | 0;
                    r.put_4fpzoq_k$(j, ie);
                }
                return r;
            }
            function w_(e) { return e !== e; }
            function S1(e) { return !Js(e) && !m_(e); }
            function O1(e) { return !vs(e) && !w_(e); }
            function Ih(e) { var r; return e === 0 ? r = 0 : r = 1 << (31 - o(e) | 0), r; }
            function Js(e) { return e === 1 / 0 || e === -1 / 0; }
            function m_(e) { return e !== e; }
            function vs(e) { return e === 1 / 0 || e === -1 / 0; }
            function No() { }
            I(No).toString = function () { return "kotlin.Unit"; };
            var Ra;
            function y_(e) { return Pr(e); }
            function q1(e, r) { return r; }
            function T1(e, r) { return Array(r); }
            function Eh(e) { Ah(e, ea()); }
            function bi(e) { var r = [e]; return new Ur(r); }
            function jo(e) { return Oa([e]); }
            function Ro(e, r) { Ah(e, r); }
            function Qr(e, r, v, b, j) {
                qe.checkRangeIndexes_mmy49x_k$(b, j, e.length);
                var q = j - b | 0;
                if (qe.checkRangeIndexes_mmy49x_k$(v, v + q | 0, r.length), h(r) && h(e)) {
                    var ie = e.subarray(b, j);
                    r.set(ie, v);
                }
                else if (e !== r || v <= b) {
                    var pe = 0;
                    if (pe < q)
                        do {
                            var je = pe;
                            pe = pe + 1 | 0, r[v + je | 0] = e[b + je | 0];
                        } while (pe < q);
                }
                else {
                    var De = q - 1 | 0;
                    if (0 <= De)
                        do {
                            var or = De;
                            De = De + -1 | 0, r[v + or | 0] = e[b + or | 0];
                        } while (0 <= De);
                }
            }
            function Ii(e) { return e; }
            function Ah(e, r) {
                if (e.get_size_woubt6_k$() <= 1)
                    return Ra;
                var v = sn(e);
                Ai(v, r);
                var b = 0, j = v.length;
                if (b < j)
                    do {
                        var q = b;
                        b = b + 1 | 0, e.set_82063s_k$(q, v[q]);
                    } while (b < j);
            }
            function sn(e) { var r; return e.toArray !== void 0 ? r = e.toArray() : r = y_(e), r; }
            function Mh(e) { return e < 0 && Jr(), e; }
            function Tn(e) { return e < 0 && st(), e; }
            function ba() { Me.call(this); }
            I(ba).remove_cedx0m_k$ = function (e) {
                this.checkIsMutable_jn1ih0_k$();
                for (var r = this.iterator_jk1svi_k$(); r.hasNext_bitz1p_k$();)
                    if (at(r.next_20eer_k$(), e))
                        return r.remove_ldkf9o_k$(), !0;
                return !1;
            }, I(ba).addAll_h3ej1q_k$ = function (e) {
                this.checkIsMutable_jn1ih0_k$();
                for (var r = !1, v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$();
                    this.add_utx5q5_k$(b) && (r = !0);
                }
                return r;
            }, I(ba).toJSON = function () { return this.toArray(); }, I(ba).checkIsMutable_jn1ih0_k$ = function () { };
            function Fn(e) { this.$this_1 = e, this.index_1 = 0, this.last_1 = -1; }
            I(Fn).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, I(Fn).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw Ut();
                var e = this, r = this.index_1;
                return this.index_1 = r + 1 | 0, e.last_1 = r, this.$this_1.get_c1px32_k$(this.last_1);
            }, I(Fn).remove_ldkf9o_k$ = function () {
                if (this.last_1 === -1) {
                    var e = "Call next() or previous() before removing element from the iterator.";
                    throw io(ka(e));
                }
                this.$this_1.removeAt_6niowx_k$(this.last_1), this.index_1 = this.last_1, this.last_1 = -1;
            };
            function ai(e, r) { this.$this_2 = e, Fn.call(this, e), qe.checkPositionIndex_w4k0on_k$(r, this.$this_2.get_size_woubt6_k$()), this.index_1 = r; }
            I(ai).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, I(ai).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw Ut();
                var e = this;
                return this.index_1 = this.index_1 - 1 | 0, e.last_1 = this.index_1, this.$this_2.get_c1px32_k$(this.last_1);
            };
            function Ca() { ba.call(this), this.modCount_1 = 0; }
            I(Ca).add_utx5q5_k$ = function (e) { return this.checkIsMutable_jn1ih0_k$(), this.add_dl6gt3_k$(this.get_size_woubt6_k$(), e), !0; }, I(Ca).addAll_h0epyi_k$ = function (e, r) {
                qe.checkPositionIndex_w4k0on_k$(e, this.get_size_woubt6_k$()), this.checkIsMutable_jn1ih0_k$();
                for (var v = e, b = !1, j = r.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                    var q = j.next_20eer_k$(), ie = v;
                    v = ie + 1 | 0, this.add_dl6gt3_k$(ie, q), b = !0;
                }
                return b;
            }, I(Ca).iterator_jk1svi_k$ = function () { return new Fn(this); }, I(Ca).contains_aljjnj_k$ = function (e) { return this.indexOf_si1fv9_k$(e) >= 0; }, I(Ca).indexOf_si1fv9_k$ = function (e) {
                var r;
                e: {
                    for (var v = 0, b = this.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                        var j = b.next_20eer_k$();
                        if (at(j, e)) {
                            r = v;
                            break e;
                        }
                        v = v + 1 | 0;
                    }
                    r = -1;
                }
                return r;
            }, I(Ca).listIterator_70e65o_k$ = function (e) { return new ai(this, e); }, I(Ca).equals = function (e) { return e === this ? !0 : e != null && cr(e, oa) ? qe.orderedEquals_jt170c_k$(this, e) : !1; }, I(Ca).hashCode = function () { return qe.orderedHashCode_srkix_k$(this); };
            function ga() { Be.call(this), this.keysView_1 = null, this.valuesView_1 = null; }
            I(ga).createKeysView_aa1bmb_k$ = function () { return new ta(this); }, I(ga).createValuesView_4isqvv_k$ = function () { return new Et(this); }, I(ga).get_keys_wop4xp_k$ = function () {
                var e = this.keysView_1, r;
                if (e == null) {
                    var v = this.createKeysView_aa1bmb_k$();
                    this.keysView_1 = v, r = v;
                }
                else
                    r = e;
                return r;
            }, I(ga).get_values_ksazhn_k$ = function () {
                var e = this.valuesView_1, r;
                if (e == null) {
                    var v = this.createValuesView_4isqvv_k$();
                    this.valuesView_1 = v, r = v;
                }
                else
                    r = e;
                return r;
            }, I(ga).remove_gppy8k_k$ = function (e) {
                this.checkIsMutable_jn1ih0_k$();
                for (var r = this.get_entries_p20ztl_k$().iterator_jk1svi_k$(); r.hasNext_bitz1p_k$();) {
                    var v = r.next_20eer_k$(), b = v.get_key_18j28a_k$();
                    if (at(e, b)) {
                        var j = v.get_value_j01efc_k$();
                        return r.remove_ldkf9o_k$(), j;
                    }
                }
                return null;
            }, I(ga).checkIsMutable_jn1ih0_k$ = function () { };
            function Ha() { ba.call(this); }
            I(Ha).equals = function (e) { return e === this ? !0 : e != null && cr(e, Pa) ? hr.setEquals_mjzluv_k$(this, e) : !1; }, I(Ha).hashCode = function () { return hr.unorderedHashCode_8c2ypq_k$(this); };
            function zh(e) {
                if (!(e >= 0)) {
                    var r = "capacity must be non-negative.";
                    throw Bt(ka(r));
                }
                return Array(e);
            }
            function Nh(e, r, v) { e.fill(null, r, v); }
            function jh(e, r) { return yh(e, r); }
            function Rh(e, r) { e[r] = null; }
            function Zs() { x_ = this; var e = this, r = Xt(0); r.isReadOnly_1 = !0, e.Empty_1 = r; }
            var x_;
            function Ch() { return x_ == null && new Zs, x_; }
            function F1(e) { var r = []; return Ur.call(e, r), e; }
            function Ei() { return F1(Tr(I(Ur))); }
            function Sh(e, r) {
                var v = [];
                if (Ur.call(r, v), !(e >= 0)) {
                    var b = "Negative initial capacity: " + e;
                    throw Bt(ka(b));
                }
                return r;
            }
            function Xt(e) { return Sh(e, Tr(I(Ur))); }
            function Ia(e, r) { var v = sn(e); return Ur.call(r, v), r; }
            function Fr(e) { return Ia(e, Tr(I(Ur))); }
            function ft(e, r) { var v = e.get_size_woubt6_k$(); return e.array_1.length = e.get_size_woubt6_k$() + r | 0, v; }
            function Ln(e, r) { return qe.checkElementIndex_s0yg86_k$(r, e.get_size_woubt6_k$()), r; }
            function yn(e, r) { return qe.checkPositionIndex_w4k0on_k$(r, e.get_size_woubt6_k$()), r; }
            function Ur(e) { Ch(), Ca.call(this), this.array_1 = e, this.isReadOnly_1 = !1; }
            I(Ur).get_size_woubt6_k$ = function () { return this.array_1.length; }, I(Ur).get_c1px32_k$ = function (e) { return this.array_1[Ln(this, e)]; }, I(Ur).set_82063s_k$ = function (e, r) { this.checkIsMutable_jn1ih0_k$(), Ln(this, e); var v = this.array_1[e]; return this.array_1[e] = r, v; }, I(Ur).add_utx5q5_k$ = function (e) { return this.checkIsMutable_jn1ih0_k$(), this.array_1.push(e), this.modCount_1 = this.modCount_1 + 1 | 0, !0; }, I(Ur).add_dl6gt3_k$ = function (e, r) { this.checkIsMutable_jn1ih0_k$(), this.array_1.splice(yn(this, e), 0, r), this.modCount_1 = this.modCount_1 + 1 | 0; }, I(Ur).addAll_h3ej1q_k$ = function (e) {
                if (this.checkIsMutable_jn1ih0_k$(), e.isEmpty_y1axqb_k$())
                    return !1;
                for (var r = ft(this, e.get_size_woubt6_k$()), v = 0, b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$(), q = v;
                    v = q + 1 | 0;
                    var ie = Tn(q);
                    this.array_1[r + ie | 0] = j;
                }
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, I(Ur).addAll_h0epyi_k$ = function (e, r) {
                if (this.checkIsMutable_jn1ih0_k$(), yn(this, e), e === this.get_size_woubt6_k$())
                    return this.addAll_h3ej1q_k$(r);
                if (r.isEmpty_y1axqb_k$())
                    return !1;
                var v = this.array_1.splice(e);
                this.addAll_h3ej1q_k$(r);
                var b = ft(this, v.length), j = v.length, q = 0;
                if (q < j)
                    do {
                        var ie = q;
                        q = q + 1 | 0, this.array_1[b + ie | 0] = v[ie];
                    } while (q < j);
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, I(Ur).removeAt_6niowx_k$ = function (e) { this.checkIsMutable_jn1ih0_k$(), Ln(this, e), this.modCount_1 = this.modCount_1 + 1 | 0; var r; return e === br(this) ? r = this.array_1.pop() : r = this.array_1.splice(e, 1)[0], r; }, I(Ur).remove_cedx0m_k$ = function (e) {
                this.checkIsMutable_jn1ih0_k$();
                var r = 0, v = this.array_1.length - 1 | 0;
                if (r <= v)
                    do {
                        var b = r;
                        if (r = r + 1 | 0, at(this.array_1[b], e))
                            return this.array_1.splice(b, 1), this.modCount_1 = this.modCount_1 + 1 | 0, !0;
                    } while (r <= v);
                return !1;
            }, I(Ur).indexOf_si1fv9_k$ = function (e) { return Qe(this.array_1, e); }, I(Ur).toString = function () { return b1(this.array_1); }, I(Ur).toArray_jjyjqa_k$ = function () { return [].slice.call(this.array_1); }, I(Ur).toArray = function () { return this.toArray_jjyjqa_k$(); }, I(Ur).checkIsMutable_jn1ih0_k$ = function () {
                if (this.isReadOnly_1)
                    throw Ga();
            };
            var Co;
            function Ai(e, r) {
                if (us()) {
                    var v = Mi(r);
                    e.sort(v);
                }
                else
                    cs(e, 0, G(e), r);
            }
            function So(e) {
                if (us()) {
                    var r = ni;
                    e.sort(r);
                }
                else
                    cs(e, 0, G(e), ea());
            }
            function us() {
                var e = Co;
                if (e != null)
                    return e;
                Co = !1;
                var r = [], v = 0;
                if (v < 600)
                    do {
                        var b = v;
                        v = v + 1 | 0, r.push(b);
                    } while (v < 600);
                var j = zi;
                r.sort(j);
                var q = 1, ie = r.length;
                if (q < ie)
                    do {
                        var pe = q;
                        q = q + 1 | 0;
                        var je = r[pe - 1 | 0], De = r[pe];
                        if ((je & 3) === (De & 3) && je >= De)
                            return !1;
                    } while (q < ie);
                return Co = !0, !0;
            }
            function cs(e, r, v, b) {
                var j = e.length, q = Array(j), ie = b_(e, q, r, v, b);
                if (ie !== e) {
                    var pe = r;
                    if (pe <= v)
                        do {
                            var je = pe;
                            pe = pe + 1 | 0, e[je] = ie[je];
                        } while (je !== v);
                }
            }
            function b_(e, r, v, b, j) {
                if (v === b)
                    return e;
                var q = (v + b | 0) / 2 | 0, ie = b_(e, r, v, q, j), pe = b_(e, r, q + 1 | 0, b, j), je = ie === r ? e : r, De = v, or = q + 1 | 0, vr = v;
                if (vr <= b)
                    do {
                        var Ze = vr;
                        if (vr = vr + 1 | 0, De <= q && or <= b) {
                            var Sr = ie[De], Jt = pe[or];
                            j.compare(Sr, Jt) <= 0 ? (je[Ze] = Sr, De = De + 1 | 0) : (je[Ze] = Jt, or = or + 1 | 0);
                        }
                        else
                            De <= q ? (je[Ze] = ie[De], De = De + 1 | 0) : (je[Ze] = pe[or], or = or + 1 | 0);
                    } while (Ze !== b);
                return je;
            }
            function Mi(e) { return function (r, v) { return e.compare(r, v); }; }
            function ni(e, r) { return Bs(e, r); }
            function zi(e, r) { return (e & 3) - (r & 3) | 0; }
            function I_(e, r) { return ga.call(r), ha.call(r), r.internalMap_1 = e, r; }
            function ii(e) { return I_(ds(), e), e; }
            function Oo() { return ii(Tr(I(ha))); }
            function si(e, r, v) { return I_(gs(e, r), v), v; }
            function E_(e, r) { return si(e, 1, r), r; }
            I(ha).containsKey_aw81wo_k$ = function (e) { return this.internalMap_1.contains_vbgn2f_k$(e); }, I(ha).containsValue_yf2ykl_k$ = function (e) { return this.internalMap_1.containsValue_yf2ykl_k$(e); }, I(ha).createKeysView_aa1bmb_k$ = function () { return new xn(this.internalMap_1); }, I(ha).createValuesView_4isqvv_k$ = function () { return new Rt(this.internalMap_1); }, I(ha).get_entries_p20ztl_k$ = function () {
                var e = this.entriesView_1, r;
                if (e == null) {
                    var v = new Pn(this.internalMap_1);
                    this.entriesView_1 = v, r = v;
                }
                else
                    r = e;
                return r;
            }, I(ha).get_wei43m_k$ = function (e) { return this.internalMap_1.get_wei43m_k$(e); }, I(ha).put_4fpzoq_k$ = function (e, r) { return this.internalMap_1.put_4fpzoq_k$(e, r); }, I(ha).remove_gppy8k_k$ = function (e) { return this.internalMap_1.remove_gppy8k_k$(e); }, I(ha).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function ha() { this.entriesView_1 = null; }
            function xn(e) { Ha.call(this), this.backing_1 = e; }
            I(xn).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, I(xn).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, I(xn).contains_aljjnj_k$ = function (e) { return this.backing_1.contains_vbgn2f_k$(e); }, I(xn).add_utx5q5_k$ = function (e) { throw Ga(); }, I(xn).addAll_h3ej1q_k$ = function (e) { throw Ga(); }, I(xn).remove_cedx0m_k$ = function (e) { return this.backing_1.removeKey_ijmwbh_k$(e); }, I(xn).iterator_jk1svi_k$ = function () { return this.backing_1.keysIterator_mjslfm_k$(); }, I(xn).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Rt(e) { ba.call(this), this.backing_1 = e; }
            I(Rt).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, I(Rt).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, I(Rt).contains_m22g8e_k$ = function (e) { return this.backing_1.containsValue_yf2ykl_k$(e); }, I(Rt).contains_aljjnj_k$ = function (e) { return this.contains_m22g8e_k$(e); }, I(Rt).add_sqnzo4_k$ = function (e) { throw Ga(); }, I(Rt).add_utx5q5_k$ = function (e) { return this.add_sqnzo4_k$(e); }, I(Rt).addAll_h3ejgd_k$ = function (e) { throw Ga(); }, I(Rt).addAll_h3ej1q_k$ = function (e) { return this.addAll_h3ejgd_k$(e); }, I(Rt).iterator_jk1svi_k$ = function () { return this.backing_1.valuesIterator_3ptos0_k$(); }, I(Rt).remove_xv0fr_k$ = function (e) { return this.backing_1.removeValue_ccp5hc_k$(e); }, I(Rt).remove_cedx0m_k$ = function (e) { return this.remove_xv0fr_k$(e); }, I(Rt).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Pn(e) { Pt.call(this, e); }
            I(Pn).iterator_jk1svi_k$ = function () { return this.backing_1.entriesIterator_or017i_k$(); };
            function Pt(e) { Ha.call(this), this.backing_1 = e; }
            I(Pt).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, I(Pt).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, I(Pt).contains_pftbw2_k$ = function (e) { return this.backing_1.containsEntry_jg6xfi_k$(e); }, I(Pt).contains_aljjnj_k$ = function (e) { return e != null && cr(e, en) ? this.contains_pftbw2_k$(e != null && cr(e, en) ? e : Lt()) : !1; }, I(Pt).add_k8z7xs_k$ = function (e) { throw Ga(); }, I(Pt).add_utx5q5_k$ = function (e) { return this.add_k8z7xs_k$(e != null && cr(e, en) ? e : Lt()); }, I(Pt).addAll_h3ej1q_k$ = function (e) { throw Ga(); }, I(Pt).remove_z40ynn_k$ = function (e) { return this.backing_1.removeEntry_dxtz15_k$(e); }, I(Pt).remove_cedx0m_k$ = function (e) { return e != null && cr(e, en) ? this.remove_z40ynn_k$(e != null && cr(e, en) ? e : Lt()) : !1; }, I(Pt).containsAll_bwkf3g_k$ = function (e) { return this.backing_1.containsAllEntries_m9iqdx_k$(e); }, I(Pt).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Dn(e) { this.$entryIterator_1 = e; }
            I(Dn).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, I(Dn).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); }, I(Dn).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function ta(e) { Ha.call(this), this.backingMap_1 = e; }
            I(ta).add_b330zt_k$ = function (e) { throw L_("Add is not supported on keys"); }, I(ta).add_utx5q5_k$ = function (e) { return this.add_b330zt_k$(e); }, I(ta).contains_vbgn2f_k$ = function (e) { return this.backingMap_1.containsKey_aw81wo_k$(e); }, I(ta).contains_aljjnj_k$ = function (e) { return this.contains_vbgn2f_k$(e); }, I(ta).iterator_jk1svi_k$ = function () { var e = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new Dn(e); }, I(ta).remove_gppy8k_k$ = function (e) { return this.checkIsMutable_jn1ih0_k$(), this.backingMap_1.containsKey_aw81wo_k$(e) ? (this.backingMap_1.remove_gppy8k_k$(e), !0) : !1; }, I(ta).remove_cedx0m_k$ = function (e) { return this.remove_gppy8k_k$(e); }, I(ta).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, I(ta).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function Yr(e) { this.$entryIterator_1 = e; }
            I(Yr).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, I(Yr).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); }, I(Yr).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function Et(e) { ba.call(this), this.backingMap_1 = e; }
            I(Et).add_sqnzo4_k$ = function (e) { throw L_("Add is not supported on values"); }, I(Et).add_utx5q5_k$ = function (e) { return this.add_sqnzo4_k$(e); }, I(Et).contains_m22g8e_k$ = function (e) { return this.backingMap_1.containsValue_yf2ykl_k$(e); }, I(Et).contains_aljjnj_k$ = function (e) { return this.contains_m22g8e_k$(e); }, I(Et).iterator_jk1svi_k$ = function () { var e = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new Yr(e); }, I(Et).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, I(Et).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function ht(e, r) { return Ha.call(r), Ya.call(r), r.internalMap_1 = e, r; }
            function A_(e) { return ht(ds(), e), e; }
            function Ni() { return A_(Tr(I(Ya))); }
            function Qs(e, r) {
                ht(ks(e.get_size_woubt6_k$()), r);
                for (var v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$();
                    r.internalMap_1.put_4fpzoq_k$(b, !0);
                }
                return r;
            }
            function M_(e, r, v) { return ht(gs(e, r), v), v; }
            function Hn(e, r) { return M_(e, 1, r), r; }
            function z_(e) { return Hn(e, Tr(I(Ya))); }
            I(Ya).add_utx5q5_k$ = function (e) { return this.internalMap_1.put_4fpzoq_k$(e, !0) == null; }, I(Ya).contains_aljjnj_k$ = function (e) { return this.internalMap_1.contains_vbgn2f_k$(e); }, I(Ya).isEmpty_y1axqb_k$ = function () { return this.internalMap_1.get_size_woubt6_k$() === 0; }, I(Ya).iterator_jk1svi_k$ = function () { return this.internalMap_1.keysIterator_mjslfm_k$(); }, I(Ya).remove_cedx0m_k$ = function (e) { return this.internalMap_1.remove_gppy8k_k$(e) != null; }, I(Ya).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function Ya() { }
            function N_(e, r) { return Ih(s(Ls(r, 1), 3)); }
            function j_(e, r) { return o(r) + 1 | 0; }
            function R_(e) {
                if (e.map_1.modCount_1 !== e.expectedModCount_1)
                    throw Y("The backing map has been modified after this entry was obtained.");
            }
            function C_(e) { return oi(8, e), e; }
            function ds() { return C_(Tr(I(pt))); }
            function oi(e, r) { return pt.call(r, zh(e), null, new Int32Array(e), new Int32Array(N_(eo, e)), 2, 0), r; }
            function ks(e) { return oi(e, Tr(I(pt))); }
            function S_(e, r, v) { return oi(e, v), v; }
            function gs(e, r) { return S_(e, r, Tr(I(pt))); }
            function ji(e) { return e.keysArray_1.length; }
            function bn(e) { return e.hashArray_1.length; }
            function In(e) { e.modCount_1 = e.modCount_1 + 1 | 0; }
            function Ea(e, r) { Xa(e, r) ? _i(e, !0) : Ba(e, e.length_1 + r | 0); }
            function Xa(e, r) { var v = ji(e) - e.length_1 | 0, b = e.length_1 - e.get_size_woubt6_k$() | 0; return v < r && (b + v | 0) >= r && b >= (ji(e) / 4 | 0); }
            function Ba(e, r) {
                if (r < 0)
                    throw Bh("too many elements");
                if (r > ji(e)) {
                    var v = qe.newCapacity_k5ozfy_k$(ji(e), r);
                    e.keysArray_1 = jh(e.keysArray_1, v);
                    var b = e, j = e.valuesArray_1;
                    b.valuesArray_1 = j == null ? null : jh(j, v), e.presenceArray_1 = $_(e.presenceArray_1, v);
                    var q = N_(eo, v);
                    q > bn(e) && hi(e, q);
                }
            }
            function O_(e) {
                var r = e.valuesArray_1;
                if (r != null)
                    return r;
                var v = zh(ji(e));
                return e.valuesArray_1 = v, v;
            }
            function Vs(e, r) { return r == null ? 0 : s(ra(r), -1640531527) >>> e.hashShift_1 | 0; }
            function _i(e, r) {
                for (var v = 0, b = 0, j = e.valuesArray_1; v < e.length_1;) {
                    var q = e.presenceArray_1[v];
                    q >= 0 && (e.keysArray_1[b] = e.keysArray_1[v], j != null && (j[b] = j[v]), r && (e.presenceArray_1[b] = q, e.hashArray_1[q] = b + 1 | 0), b = b + 1 | 0), v = v + 1 | 0;
                }
                Nh(e.keysArray_1, b, e.length_1), j == null || Nh(j, b, e.length_1), e.length_1 = b;
            }
            function hi(e, r) {
                In(e), e.length_1 > e._size_1 && _i(e, !1), e.hashArray_1 = new Int32Array(r), e.hashShift_1 = j_(eo, r);
                for (var v = 0; v < e.length_1;) {
                    var b = v;
                    if (v = b + 1 | 0, !Yn(e, b))
                        throw io("This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?");
                }
            }
            function Yn(e, r) {
                for (var v = Vs(e, e.keysArray_1[r]), b = e.maxProbeDistance_1;;) {
                    var j = e.hashArray_1[v];
                    if (j === 0)
                        return e.hashArray_1[v] = r + 1 | 0, e.presenceArray_1[r] = v, !0;
                    if (b = b - 1 | 0, b < 0)
                        return !1;
                    var q = v;
                    v = q - 1 | 0, q === 0 && (v = bn(e) - 1 | 0);
                }
            }
            function $s(e, r) {
                for (var v = Vs(e, r), b = e.maxProbeDistance_1;;) {
                    var j = e.hashArray_1[v];
                    if (j === 0)
                        return -1;
                    if (at(e.keysArray_1[j - 1 | 0], r))
                        return j - 1 | 0;
                    if (b = b - 1 | 0, b < 0)
                        return -1;
                    var q = v;
                    v = q - 1 | 0, q === 0 && (v = bn(e) - 1 | 0);
                }
            }
            function li(e, r) {
                var v = e.length_1;
                e: for (;;) {
                    if (v = v - 1 | 0, !(v >= 0))
                        break e;
                    if (e.presenceArray_1[v] >= 0 && at(_a(e.valuesArray_1)[v], r))
                        return v;
                }
                return -1;
            }
            function Oh(e, r) {
                e.checkIsMutable_h5js84_k$();
                e: for (;;)
                    for (var v = Vs(e, r), b = Q_(s(e.maxProbeDistance_1, 2), bn(e) / 2 | 0), j = 0;;) {
                        var q = e.hashArray_1[v];
                        if (q === 0) {
                            if (e.length_1 >= ji(e)) {
                                Ea(e, 1);
                                continue e;
                            }
                            var ie = e.length_1;
                            e.length_1 = ie + 1 | 0;
                            var pe = ie;
                            return e.keysArray_1[pe] = r, e.presenceArray_1[pe] = v, e.hashArray_1[v] = pe + 1 | 0, e._size_1 = e._size_1 + 1 | 0, In(e), j > e.maxProbeDistance_1 && (e.maxProbeDistance_1 = j), pe;
                        }
                        if (at(e.keysArray_1[q - 1 | 0], r))
                            return -q | 0;
                        if (j = j + 1 | 0, j > b) {
                            hi(e, s(bn(e), 2));
                            continue e;
                        }
                        var je = v;
                        v = je - 1 | 0, je === 0 && (v = bn(e) - 1 | 0);
                    }
            }
            function Ri(e, r) { Rh(e.keysArray_1, r); var v = e.valuesArray_1; v == null || Rh(v, r), L1(e, e.presenceArray_1[r]), e.presenceArray_1[r] = -1, e._size_1 = e._size_1 - 1 | 0, In(e); }
            function L1(e, r) {
                for (var v = r, b = r, j = 0;;) {
                    var q = v;
                    v = q - 1 | 0, q === 0 && (v = bn(e) - 1 | 0);
                    var ie = e.hashArray_1[v];
                    if (j = j + 1 | 0, j > e.maxProbeDistance_1 || ie === 0)
                        return e.hashArray_1[b] = 0, Ra;
                    var pe = Vs(e, e.keysArray_1[ie - 1 | 0]);
                    ((pe - v | 0) & (bn(e) - 1 | 0)) >= j && (e.hashArray_1[b] = ie, e.presenceArray_1[ie - 1 | 0] = b, b = v, j = 0);
                }
            }
            function qo(e, r) { return e._size_1 === r.get_size_woubt6_k$() && e.containsAllEntries_m9iqdx_k$(r.get_entries_p20ztl_k$()); }
            function qh() { this.MAGIC_1 = -1640531527, this.INITIAL_CAPACITY_1 = 8, this.INITIAL_MAX_PROBE_DISTANCE_1 = 2, this.TOMBSTONE_1 = -1; }
            var eo;
            function on(e) { this.map_1 = e, this.index_1 = 0, this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1, this.initNext_evzkid_k$(); }
            I(on).initNext_evzkid_k$ = function () {
                for (; this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0;)
                    this.index_1 = this.index_1 + 1 | 0;
            }, I(on).hasNext_bitz1p_k$ = function () { return this.index_1 < this.map_1.length_1; }, I(on).remove_ldkf9o_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.lastIndex_1 === -1) {
                    var e = "Call next() before removing element from the iterator.";
                    throw io(ka(e));
                }
                this.map_1.checkIsMutable_h5js84_k$(), Ri(this.map_1, this.lastIndex_1), this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1;
            }, I(on).checkForComodification_o4dljl_k$ = function () {
                if (this.map_1.modCount_1 !== this.expectedModCount_1)
                    throw L();
            };
            function q_(e) { on.call(this, e); }
            I(q_).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw Ut();
                var e = this, r = this.index_1;
                this.index_1 = r + 1 | 0, e.lastIndex_1 = r;
                var v = this.map_1.keysArray_1[this.lastIndex_1];
                return this.initNext_evzkid_k$(), v;
            };
            function _n(e) { on.call(this, e); }
            I(_n).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw Ut();
                var e = this, r = this.index_1;
                this.index_1 = r + 1 | 0, e.lastIndex_1 = r;
                var v = _a(this.map_1.valuesArray_1)[this.lastIndex_1];
                return this.initNext_evzkid_k$(), v;
            };
            function ro(e) { on.call(this, e); }
            I(ro).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw Ut();
                var e = this, r = this.index_1;
                this.index_1 = r + 1 | 0, e.lastIndex_1 = r;
                var v = new fi(this.map_1, this.lastIndex_1);
                return this.initNext_evzkid_k$(), v;
            }, I(ro).nextHashCode_b13whm_k$ = function () {
                if (this.index_1 >= this.map_1.length_1)
                    throw Ut();
                var e = this, r = this.index_1;
                this.index_1 = r + 1 | 0, e.lastIndex_1 = r;
                var v = this.map_1.keysArray_1[this.lastIndex_1], b = v == null ? null : ra(v), j = b ?? 0, q = _a(this.map_1.valuesArray_1)[this.lastIndex_1], ie = q == null ? null : ra(q), pe = j ^ (ie ?? 0);
                return this.initNext_evzkid_k$(), pe;
            }, I(ro).nextAppendString_konuli_k$ = function (e) {
                if (this.index_1 >= this.map_1.length_1)
                    throw Ut();
                var r = this, v = this.index_1;
                this.index_1 = v + 1 | 0, r.lastIndex_1 = v;
                var b = this.map_1.keysArray_1[this.lastIndex_1];
                at(b, this.map_1) ? e.append_22ad7x_k$("(this Map)") : e.append_t8pm91_k$(b), e.append_58al37_k$(61);
                var j = _a(this.map_1.valuesArray_1)[this.lastIndex_1];
                at(j, this.map_1) ? e.append_22ad7x_k$("(this Map)") : e.append_t8pm91_k$(j), this.initNext_evzkid_k$();
            };
            function fi(e, r) { this.map_1 = e, this.index_1 = r, this.expectedModCount_1 = this.map_1.modCount_1; }
            I(fi).get_key_18j28a_k$ = function () { return R_(this), this.map_1.keysArray_1[this.index_1]; }, I(fi).get_value_j01efc_k$ = function () { return R_(this), _a(this.map_1.valuesArray_1)[this.index_1]; }, I(fi).equals = function (e) { var r, v; return e != null && cr(e, en) ? v = at(e.get_key_18j28a_k$(), this.get_key_18j28a_k$()) : v = !1, v ? r = at(e.get_value_j01efc_k$(), this.get_value_j01efc_k$()) : r = !1, r; }, I(fi).hashCode = function () { var e = this.get_key_18j28a_k$(), r = e == null ? null : ra(e), v = r ?? 0, b = this.get_value_j01efc_k$(), j = b == null ? null : ra(b); return v ^ (j ?? 0); }, I(fi).toString = function () { return Yt(this.get_key_18j28a_k$()) + "=" + Yt(this.get_value_j01efc_k$()); };
            function pt(e, r, v, b, j, q) { this.keysArray_1 = e, this.valuesArray_1 = r, this.presenceArray_1 = v, this.hashArray_1 = b, this.maxProbeDistance_1 = j, this.length_1 = q, this.hashShift_1 = j_(eo, bn(this)), this.modCount_1 = 0, this._size_1 = 0, this.isReadOnly_1 = !1; }
            I(pt).get_size_woubt6_k$ = function () { return this._size_1; }, I(pt).containsValue_yf2ykl_k$ = function (e) { return li(this, e) >= 0; }, I(pt).get_wei43m_k$ = function (e) { var r = $s(this, e); return r < 0 ? null : _a(this.valuesArray_1)[r]; }, I(pt).contains_vbgn2f_k$ = function (e) { return $s(this, e) >= 0; }, I(pt).put_4fpzoq_k$ = function (e, r) {
                var v = Oh(this, e), b = O_(this);
                if (v < 0) {
                    var j = b[(-v | 0) - 1 | 0];
                    return b[(-v | 0) - 1 | 0] = r, j;
                }
                else
                    return b[v] = r, null;
            }, I(pt).remove_gppy8k_k$ = function (e) {
                this.checkIsMutable_h5js84_k$();
                var r = $s(this, e);
                if (r < 0)
                    return null;
                var v = _a(this.valuesArray_1)[r];
                return Ri(this, r), v;
            }, I(pt).equals = function (e) {
                var r;
                if (e === this)
                    r = !0;
                else {
                    var v;
                    e != null && cr(e, rn) ? v = qo(this, e) : v = !1, r = v;
                }
                return r;
            }, I(pt).hashCode = function () {
                for (var e = 0, r = this.entriesIterator_or017i_k$(); r.hasNext_bitz1p_k$();)
                    e = e + r.nextHashCode_b13whm_k$() | 0;
                return e;
            }, I(pt).toString = function () {
                var e = $e(2 + s(this._size_1, 3) | 0);
                e.append_22ad7x_k$("{");
                for (var r = 0, v = this.entriesIterator_or017i_k$(); v.hasNext_bitz1p_k$();)
                    r > 0 && e.append_22ad7x_k$(", "), v.nextAppendString_konuli_k$(e), r = r + 1 | 0;
                return e.append_22ad7x_k$("}"), e.toString();
            }, I(pt).checkIsMutable_h5js84_k$ = function () {
                if (this.isReadOnly_1)
                    throw Ga();
            }, I(pt).removeKey_ijmwbh_k$ = function (e) { this.checkIsMutable_h5js84_k$(); var r = $s(this, e); return r < 0 ? !1 : (Ri(this, r), !0); }, I(pt).containsEntry_jg6xfi_k$ = function (e) { var r = $s(this, e.get_key_18j28a_k$()); return r < 0 ? !1 : at(_a(this.valuesArray_1)[r], e.get_value_j01efc_k$()); }, I(pt).containsOtherEntry_yvdc55_k$ = function (e) { return this.containsEntry_jg6xfi_k$(cr(e, en) ? e : Lt()); }, I(pt).removeEntry_dxtz15_k$ = function (e) { this.checkIsMutable_h5js84_k$(); var r = $s(this, e.get_key_18j28a_k$()); return r < 0 || !at(_a(this.valuesArray_1)[r], e.get_value_j01efc_k$()) ? !1 : (Ri(this, r), !0); }, I(pt).removeValue_ccp5hc_k$ = function (e) { this.checkIsMutable_h5js84_k$(); var r = li(this, e); return r < 0 ? !1 : (Ri(this, r), !0); }, I(pt).keysIterator_mjslfm_k$ = function () { return new q_(this); }, I(pt).valuesIterator_3ptos0_k$ = function () { return new _n(this); }, I(pt).entriesIterator_or017i_k$ = function () { return new ro(this); };
            function Th() { }
            function ps(e) { return ii(e), Ci.call(e), e; }
            function T_() { return ps(Tr(I(Ci))); }
            function P1(e, r) { return E_(e, r), Ci.call(r), r; }
            function Fh(e) { return P1(e, Tr(I(Ci))); }
            I(Ci).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function Ci() { }
            function Lh(e) { return A_(e), Wa.call(e), e; }
            function to() { return Lh(Tr(I(Wa))); }
            function D1(e, r) { return Qs(e, r), Wa.call(r), r; }
            function ws(e) { return D1(e, Tr(I(Wa))); }
            function vi(e, r, v) { return M_(e, r, v), Wa.call(v), v; }
            function Ph(e, r) { return vi(e, 1, r), r; }
            function Dh(e) { return Ph(e, Tr(I(Wa))); }
            I(Wa).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function Wa() { }
            function ms() { }
            function F_(e) { return Sa(e), Si.call(e), e; }
            function Ga() { var e = F_(Tr(I(Si))); return Hr(e, Ga), e; }
            function Hh(e, r) { return Ua(e, r), Si.call(r), r; }
            function L_(e) { var r = Hh(e, Tr(I(Si))); return Hr(r, L_), r; }
            function Si() { Hr(this, Si); }
            function ao(e) { return Sa(e), Oi.call(e), e; }
            function no() { var e = ao(Tr(I(Oi))); return Hr(e, no), e; }
            function H1(e, r) { return Ua(e, r), Oi.call(r), r; }
            function io(e) { var r = H1(e, Tr(I(Oi))); return Hr(r, io), r; }
            function Oi() { Hr(this, Oi); }
            function so(e) { return Sa(e), qi.call(e), e; }
            function Vr() { var e = so(Tr(I(qi))); return Hr(e, Vr), e; }
            function Yh(e, r) { return Ua(e, r), qi.call(r), r; }
            function Bt(e) { var r = Yh(e, Tr(I(qi))); return Hr(r, Bt), r; }
            function qi() { Hr(this, qi); }
            function Sa(e) { return Wh(e), la.call(e), e; }
            function Xh() { var e = Sa(Tr(I(la))); return Hr(e, Xh), e; }
            function Ua(e, r) { return Ti(e, r), la.call(r), r; }
            function Bh(e) { var r = Ua(e, Tr(I(la))); return Hr(r, Bh), r; }
            function la() { Hr(this, la); }
            function Wh(e) { return yi(e), Fi.call(e), e; }
            function Gh() { var e = Wh(Tr(I(Fi))); return Hr(e, Gh), e; }
            function Ti(e, r) { return yi(r, e), Fi.call(r), r; }
            function Uh(e) { var r = Ti(e, Tr(I(Fi))); return Hr(r, Uh), r; }
            function Fi() { Hr(this, Fi); }
            function ys(e) { return Sa(e), _.call(e), e; }
            function Ut() { var e = ys(Tr(I(_))); return Hr(e, Ut), e; }
            function t(e, r) { return Ua(e, r), _.call(r), r; }
            function a(e) { var r = t(e, Tr(I(_))); return Hr(r, a), r; }
            function _() { Hr(this, _); }
            function c(e) { return Sa(e), E.call(e), e; }
            function k() { var e = c(Tr(I(E))); return Hr(e, k), e; }
            function y(e, r) { return Ua(e, r), E.call(r), r; }
            function x(e) { var r = y(e, Tr(I(E))); return Hr(r, x), r; }
            function E() { Hr(this, E); }
            function N(e) { return Sa(e), O.call(e), e; }
            function R() { var e = N(Tr(I(O))); return Hr(e, R), e; }
            function T(e, r) { return Ua(e, r), O.call(r), r; }
            function S(e) { var r = T(e, Tr(I(O))); return Hr(r, S), r; }
            function O() { Hr(this, O); }
            function C(e) { return Sa(e), H.call(e), e; }
            function L() { var e = C(Tr(I(H))); return Hr(e, L), e; }
            function P(e, r) { return Ua(e, r), H.call(r), r; }
            function Y(e) { var r = P(e, Tr(I(H))); return Hr(r, Y), r; }
            function H() { Hr(this, H); }
            function F(e) { return Sa(e), K.call(e), e; }
            function X() { var e = F(Tr(I(K))); return Hr(e, X), e; }
            function K() { Hr(this, K); }
            function ee(e) { return Sa(e), Z.call(e), e; }
            function U() { var e = ee(Tr(I(Z))); return Hr(e, U), e; }
            function Z() { Hr(this, Z); }
            function ne(e) { return Sa(e), he.call(e), e; }
            function re() { var e = ne(Tr(I(he))); return Hr(e, re), e; }
            function he() { Hr(this, he); }
            function se(e, r) {
                for (var v = e.length, b = r.length, j = 0, q = r; j < v && j < b;) {
                    var ie = j, pe = j;
                    j = pe + 1 | 0, q[ie] = e[pe];
                }
                return r;
            }
            function fe(e, r, v) {
                var b = e.slice(0, r);
                e.$type$ !== void 0 && (b.$type$ = e.$type$);
                var j = e.length;
                if (r > j)
                    for (b.length = r; j < r;) {
                        var q = j;
                        j = q + 1 | 0, b[q] = v;
                    }
                return b;
            }
            function ue(e) {
                if (e % .5 !== 0)
                    return Math.round(e);
                var r = Math.floor(e), v;
                return r % 2 === 0 ? v = r : v = Math.ceil(e), v;
            }
            function ke(e, r, v) { ge.call(this), this.jClass_1 = e, this.givenSimpleName_1 = r, this.isInstanceFunction_1 = v; }
            I(ke).get_jClass_i6cf5d_k$ = function () { return this.jClass_1; }, I(ke).equals = function (e) { return e instanceof ke ? I(ge).equals.call(this, e) && this.givenSimpleName_1 === e.givenSimpleName_1 : !1; }, I(ke).get_simpleName_r6f8py_k$ = function () { return this.givenSimpleName_1; };
            function ge() { }
            I(ge).equals = function (e) { var r; return e instanceof we ? r = !1 : e instanceof ge ? r = at(this.get_jClass_i6cf5d_k$(), e.get_jClass_i6cf5d_k$()) : r = !1, r; }, I(ge).hashCode = function () { var e = this.get_simpleName_r6f8py_k$(), r = e == null ? null : dh(e); return r ?? 0; }, I(ge).toString = function () { return "class " + this.get_simpleName_r6f8py_k$(); };
            function we() { }
            function Ae(e, r) { return be(r), r; }
            function $e(e) { return Ae(e, Tr(I(Re))); }
            function be(e) { return Re.call(e, ""), e; }
            function me() { return be(Tr(I(Re))); }
            function Re(e) { this.string_1 = e; }
            I(Re).append_58al37_k$ = function (e) { return this.string_1 = this.string_1 + e_(e), this; }, I(Re).append_jgojdo_k$ = function (e) { return this.string_1 = this.string_1 + Yt(e), this; }, I(Re).append_t8pm91_k$ = function (e) { return this.string_1 = this.string_1 + Yt(e), this; }, I(Re).append_22ad7x_k$ = function (e) { var r = this, v = this.string_1; return r.string_1 = v + (e ?? "null"), this; }, I(Re).toString = function () { return this.string_1; };
            function Oe(e) { return function (r) { return r === e ? "(this Collection)" : Yt(r); }; }
            function Me() { }
            I(Me).contains_aljjnj_k$ = function (e) {
                var r;
                e: {
                    var v;
                    if (cr(this, ot) ? v = this.isEmpty_y1axqb_k$() : v = !1, v) {
                        r = !1;
                        break e;
                    }
                    for (var b = this.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                        var j = b.next_20eer_k$();
                        if (at(j, e)) {
                            r = !0;
                            break e;
                        }
                    }
                    r = !1;
                }
                return r;
            }, I(Me).containsAll_bwkf3g_k$ = function (e) {
                var r;
                e: {
                    var v;
                    if (cr(e, ot) ? v = e.isEmpty_y1axqb_k$() : v = !1, v) {
                        r = !0;
                        break e;
                    }
                    for (var b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                        var j = b.next_20eer_k$();
                        if (!this.contains_aljjnj_k$(j)) {
                            r = !1;
                            break e;
                        }
                    }
                    r = !0;
                }
                return r;
            }, I(Me).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, I(Me).toString = function () { return Ge(this, ", ", "[", "]", de, de, Oe(this)); }, I(Me).toArray = function () { return y_(this); };
            function Te(e) { return e.state_1 = 3, e.computeNext_o8do8q_k$(), e.state_1 === 1; }
            function Ne() { this.state_1 = 0, this.nextValue_1 = null; }
            I(Ne).hasNext_bitz1p_k$ = function () {
                var e;
                switch (this.state_1) {
                    case 2:
                        e = !1;
                        break;
                    case 1:
                        e = !0;
                        break;
                    case 0:
                        e = Te(this);
                        break;
                    default: throw Bt("hasNext called when the iterator is in the FAILED state.");
                }
                return e;
            }, I(Ne).next_20eer_k$ = function () {
                if (this.state_1 === 1)
                    return this.state_1 = 0, this.nextValue_1;
                if (this.state_1 === 2 || !Te(this))
                    throw Ut();
                return this.state_1 = 0, this.nextValue_1;
            }, I(Ne).setNext_vbbbu2_k$ = function (e) { this.nextValue_1 = e, this.state_1 = 1; }, I(Ne).done_wskjm6_k$ = function () { this.state_1 = 2; };
            function Se(e) { this.$this_1 = e, this.index_1 = 0; }
            I(Se).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, I(Se).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw Ut();
                var e = this.index_1;
                return this.index_1 = e + 1 | 0, this.$this_1.get_c1px32_k$(e);
            };
            function nr(e, r) { this.$this_2 = e, Se.call(this, e), qe.checkPositionIndex_w4k0on_k$(r, this.$this_2.get_size_woubt6_k$()), this.index_1 = r; }
            I(nr).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, I(nr).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw Ut();
                return this.index_1 = this.index_1 - 1 | 0, this.$this_2.get_c1px32_k$(this.index_1);
            };
            function Le() { this.maxArraySize_1 = 2147483639; }
            I(Le).checkElementIndex_s0yg86_k$ = function (e, r) {
                if (e < 0 || e >= r)
                    throw x("index: " + e + ", size: " + r);
            }, I(Le).checkPositionIndex_w4k0on_k$ = function (e, r) {
                if (e < 0 || e > r)
                    throw x("index: " + e + ", size: " + r);
            }, I(Le).checkRangeIndexes_mmy49x_k$ = function (e, r, v) {
                if (e < 0 || r > v)
                    throw x("fromIndex: " + e + ", toIndex: " + r + ", size: " + v);
                if (e > r)
                    throw Bt("fromIndex: " + e + " > toIndex: " + r);
            }, I(Le).newCapacity_k5ozfy_k$ = function (e, r) { var v = e + (e >> 1) | 0; return (v - r | 0) < 0 && (v = r), (v - 2147483639 | 0) > 0 && (v = r > 2147483639 ? 2147483647 : 2147483639), v; }, I(Le).orderedHashCode_srkix_k$ = function (e) {
                for (var r = 1, v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$(), j = s(31, r), q = b == null ? null : ra(b);
                    r = j + (q ?? 0) | 0;
                }
                return r;
            }, I(Le).orderedEquals_jt170c_k$ = function (e, r) {
                if (e.get_size_woubt6_k$() !== r.get_size_woubt6_k$())
                    return !1;
                for (var v = r.iterator_jk1svi_k$(), b = e.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$(), q = v.next_20eer_k$();
                    if (!at(j, q))
                        return !1;
                }
                return !0;
            };
            var qe;
            function ze() { Me.call(this); }
            I(ze).iterator_jk1svi_k$ = function () { return new Se(this); }, I(ze).indexOf_si1fv9_k$ = function (e) {
                var r;
                e: {
                    for (var v = 0, b = this.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                        var j = b.next_20eer_k$();
                        if (at(j, e)) {
                            r = v;
                            break e;
                        }
                        v = v + 1 | 0;
                    }
                    r = -1;
                }
                return r;
            }, I(ze).listIterator_70e65o_k$ = function (e) { return new nr(this, e); }, I(ze).equals = function (e) { return e === this ? !0 : e != null && cr(e, oa) ? qe.orderedEquals_jt170c_k$(this, e) : !1; }, I(ze).hashCode = function () { return qe.orderedHashCode_srkix_k$(this); };
            function He(e) { this.$entryIterator_1 = e; }
            I(He).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, I(He).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); };
            function Ye(e) { this.$entryIterator_1 = e; }
            I(Ye).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, I(Ye).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); };
            function _r(e, r) { return er(e, r.get_key_18j28a_k$()) + "=" + er(e, r.get_value_j01efc_k$()); }
            function er(e, r) { return r === e ? "(this Map)" : Yt(r); }
            function rr(e, r) {
                var v = e.get_entries_p20ztl_k$(), b;
                e: {
                    for (var j = v.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                        var q = j.next_20eer_k$();
                        if (at(q.get_key_18j28a_k$(), r)) {
                            b = q;
                            break e;
                        }
                    }
                    b = null;
                }
                return b;
            }
            function Ve() { }
            function Xe(e) { this.this$0__1 = e, tr.call(this); }
            I(Xe).contains_vbgn2f_k$ = function (e) { return this.this$0__1.containsKey_aw81wo_k$(e); }, I(Xe).contains_aljjnj_k$ = function (e) { return this.contains_vbgn2f_k$(e); }, I(Xe).iterator_jk1svi_k$ = function () { var e = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new He(e); }, I(Xe).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function Je(e) { return function (r) { return _r(e, r); }; }
            function Fe(e) { this.this$0__1 = e, Me.call(this); }
            I(Fe).contains_m22g8e_k$ = function (e) { return this.this$0__1.containsValue_yf2ykl_k$(e); }, I(Fe).contains_aljjnj_k$ = function (e) { return this.contains_m22g8e_k$(e); }, I(Fe).iterator_jk1svi_k$ = function () { var e = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new Ye(e); }, I(Fe).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function Be() { this._keys_1 = null, this._values_1 = null; }
            I(Be).containsKey_aw81wo_k$ = function (e) { return rr(this, e) != null; }, I(Be).containsValue_yf2ykl_k$ = function (e) {
                var r = this.get_entries_p20ztl_k$(), v;
                e: {
                    var b;
                    if (cr(r, ot) ? b = r.isEmpty_y1axqb_k$() : b = !1, b) {
                        v = !1;
                        break e;
                    }
                    for (var j = r.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                        var q = j.next_20eer_k$();
                        if (at(q.get_value_j01efc_k$(), e)) {
                            v = !0;
                            break e;
                        }
                    }
                    v = !1;
                }
                return v;
            }, I(Be).containsEntry_50dpfo_k$ = function (e) {
                if (!(e != null && cr(e, en)))
                    return !1;
                var r = e.get_key_18j28a_k$(), v = e.get_value_j01efc_k$(), b = (cr(this, rn) ? this : Lt()).get_wei43m_k$(r);
                if (!at(v, b))
                    return !1;
                var j;
                return b == null ? j = !(cr(this, rn) ? this : Lt()).containsKey_aw81wo_k$(r) : j = !1, !j;
            }, I(Be).equals = function (e) {
                if (e === this)
                    return !0;
                if (!(e != null && cr(e, rn)) || this.get_size_woubt6_k$() !== e.get_size_woubt6_k$())
                    return !1;
                var r = e.get_entries_p20ztl_k$(), v;
                e: {
                    var b;
                    if (cr(r, ot) ? b = r.isEmpty_y1axqb_k$() : b = !1, b) {
                        v = !0;
                        break e;
                    }
                    for (var j = r.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                        var q = j.next_20eer_k$();
                        if (!this.containsEntry_50dpfo_k$(q)) {
                            v = !1;
                            break e;
                        }
                    }
                    v = !0;
                }
                return v;
            }, I(Be).get_wei43m_k$ = function (e) { var r = rr(this, e); return r == null ? null : r.get_value_j01efc_k$(); }, I(Be).hashCode = function () { return ra(this.get_entries_p20ztl_k$()); }, I(Be).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, I(Be).get_size_woubt6_k$ = function () { return this.get_entries_p20ztl_k$().get_size_woubt6_k$(); }, I(Be).get_keys_wop4xp_k$ = function () {
                if (this._keys_1 == null) {
                    var e = this;
                    e._keys_1 = new Xe(this);
                }
                return _a(this._keys_1);
            }, I(Be).toString = function () { var e = this.get_entries_p20ztl_k$(); return Ge(e, ", ", "{", "}", de, de, Je(this)); }, I(Be).get_values_ksazhn_k$ = function () {
                if (this._values_1 == null) {
                    var e = this;
                    e._values_1 = new Fe(this);
                }
                return _a(this._values_1);
            };
            function sr() { }
            I(sr).unorderedHashCode_8c2ypq_k$ = function (e) {
                for (var r = 0, v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$(), j = r, q = b == null ? null : ra(b);
                    r = j + (q ?? 0) | 0;
                }
                return r;
            }, I(sr).setEquals_mjzluv_k$ = function (e, r) { return e.get_size_woubt6_k$() !== r.get_size_woubt6_k$() ? !1 : e.containsAll_bwkf3g_k$(r); };
            var hr;
            function tr() { Me.call(this); }
            I(tr).equals = function (e) { return e === this ? !0 : e != null && cr(e, Pa) ? hr.setEquals_mjzluv_k$(this, e) : !1; }, I(tr).hashCode = function () { return hr.unorderedHashCode_8c2ypq_k$(this); };
            function lr(e) { return Ca.call(e), ar.call(e), e.elementData_1 = Nr().emptyElementData_1, e; }
            function pr() { return lr(Tr(I(ar))); }
            function fr(e, r) {
                if (r < 0)
                    throw io("Deque is too big.");
                if (r <= e.elementData_1.length)
                    return Ra;
                if (e.elementData_1 === Nr().emptyElementData_1) {
                    var v = e, b = Ls(r, 10);
                    return v.elementData_1 = Array(b), Ra;
                }
                var j = qe.newCapacity_k5ozfy_k$(e.elementData_1.length, r);
                dr(e, j);
            }
            function dr(e, r) { var v = Array(r), b = e.elementData_1, j = e.head_1, q = e.elementData_1.length; Qr(b, v, 0, j, q); var ie = e.elementData_1, pe = e.elementData_1.length - e.head_1 | 0, je = e.head_1; Qr(ie, v, pe, 0, je), e.head_1 = 0, e.elementData_1 = v; }
            function ir(e, r) { return r >= e.elementData_1.length ? r - e.elementData_1.length | 0 : r; }
            function Mr(e, r) { return r < 0 ? r + e.elementData_1.length | 0 : r; }
            function wr(e, r) { return r === G(e.elementData_1) ? 0 : r + 1 | 0; }
            function mr(e, r) { return r === 0 ? G(e.elementData_1) : r - 1 | 0; }
            function kr(e, r, v) {
                var b = v.iterator_jk1svi_k$(), j = r, q = e.elementData_1.length;
                if (j < q)
                    e: do {
                        var ie = j;
                        if (j = j + 1 | 0, !b.hasNext_bitz1p_k$())
                            break e;
                        e.elementData_1[ie] = b.next_20eer_k$();
                    } while (j < q);
                var pe = 0, je = e.head_1;
                if (pe < je)
                    e: do {
                        var De = pe;
                        if (pe = pe + 1 | 0, !b.hasNext_bitz1p_k$())
                            break e;
                        e.elementData_1[De] = b.next_20eer_k$();
                    } while (pe < je);
                e.size_1 = e.size_1 + v.get_size_woubt6_k$() | 0;
            }
            function yr(e, r, v) { r < v ? Us(e.elementData_1, null, r, v) : (Us(e.elementData_1, null, r, e.elementData_1.length), Us(e.elementData_1, null, 0, v)); }
            function xr(e) { e.modCount_1 = e.modCount_1 + 1 | 0; }
            function Cr() { zr = this; var e = this; e.emptyElementData_1 = [], this.defaultMinCapacity_1 = 10; }
            var zr;
            function Nr() { return zr == null && new Cr, zr; }
            I(ar).get_size_woubt6_k$ = function () { return this.size_1; }, I(ar).isEmpty_y1axqb_k$ = function () { return this.size_1 === 0; }, I(ar).addFirst_7io6zl_k$ = function (e) { xr(this), fr(this, this.size_1 + 1 | 0), this.head_1 = mr(this, this.head_1), this.elementData_1[this.head_1] = e, this.size_1 = this.size_1 + 1 | 0; }, I(ar).addLast_gaaijb_k$ = function (e) { xr(this), fr(this, this.size_1 + 1 | 0); var r = this.elementData_1, v = this.size_1; r[ir(this, this.head_1 + v | 0)] = e, this.size_1 = this.size_1 + 1 | 0; }, I(ar).removeFirst_58pi0k_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw a("ArrayDeque is empty.");
                xr(this);
                var e = this.head_1, r = this.elementData_1[e];
                return this.elementData_1[this.head_1] = null, this.head_1 = wr(this, this.head_1), this.size_1 = this.size_1 - 1 | 0, r;
            }, I(ar).removeLast_i5wx8a_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw a("ArrayDeque is empty.");
                xr(this);
                var e = br(this), r = ir(this, this.head_1 + e | 0), v = this.elementData_1[r];
                return this.elementData_1[r] = null, this.size_1 = this.size_1 - 1 | 0, v;
            }, I(ar).add_utx5q5_k$ = function (e) { return this.addLast_gaaijb_k$(e), !0; }, I(ar).add_dl6gt3_k$ = function (e, r) {
                if (qe.checkPositionIndex_w4k0on_k$(e, this.size_1), e === this.size_1)
                    return this.addLast_gaaijb_k$(r), Ra;
                if (e === 0)
                    return this.addFirst_7io6zl_k$(r), Ra;
                xr(this), fr(this, this.size_1 + 1 | 0);
                var v = ir(this, this.head_1 + e | 0);
                if (e < (this.size_1 + 1 | 0) >> 1) {
                    var b = mr(this, v), j = mr(this, this.head_1);
                    if (b >= this.head_1) {
                        this.elementData_1[j] = this.elementData_1[this.head_1];
                        var q = this.elementData_1, ie = this.elementData_1, pe = this.head_1, je = this.head_1 + 1 | 0, De = b + 1 | 0;
                        Qr(q, ie, pe, je, De);
                    }
                    else {
                        var or = this.elementData_1, vr = this.elementData_1, Ze = this.head_1 - 1 | 0, Sr = this.head_1, Jt = this.elementData_1.length;
                        Qr(or, vr, Ze, Sr, Jt), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var fn = this.elementData_1, ma = this.elementData_1, vn = b + 1 | 0;
                        Qr(fn, ma, 0, 1, vn);
                    }
                    this.elementData_1[b] = r, this.head_1 = j;
                }
                else {
                    var ci = this.size_1, ya = ir(this, this.head_1 + ci | 0);
                    if (v < ya) {
                        var un = this.elementData_1, Mn = this.elementData_1, zn = v + 1 | 0;
                        Qr(un, Mn, zn, v, ya);
                    }
                    else {
                        var cn = this.elementData_1, di = this.elementData_1;
                        Qr(cn, di, 1, 0, ya), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var Pi = this.elementData_1, Bn = this.elementData_1, dn = v + 1 | 0, Wn = this.elementData_1.length - 1 | 0;
                        Qr(Pi, Bn, dn, v, Wn);
                    }
                    this.elementData_1[v] = r;
                }
                this.size_1 = this.size_1 + 1 | 0;
            }, I(ar).addAll_h3ej1q_k$ = function (e) {
                if (e.isEmpty_y1axqb_k$())
                    return !1;
                xr(this), fr(this, this.size_1 + e.get_size_woubt6_k$() | 0);
                var r = this.size_1, v = ir(this, this.head_1 + r | 0);
                return kr(this, v, e), !0;
            }, I(ar).addAll_h0epyi_k$ = function (e, r) {
                if (qe.checkPositionIndex_w4k0on_k$(e, this.size_1), r.isEmpty_y1axqb_k$())
                    return !1;
                if (e === this.size_1)
                    return this.addAll_h3ej1q_k$(r);
                xr(this), fr(this, this.size_1 + r.get_size_woubt6_k$() | 0);
                var v = this.size_1, b = ir(this, this.head_1 + v | 0), j = ir(this, this.head_1 + e | 0), q = r.get_size_woubt6_k$();
                if (e < (this.size_1 + 1 | 0) >> 1) {
                    var ie = this.head_1 - q | 0;
                    if (j >= this.head_1)
                        if (ie >= 0) {
                            var pe = this.elementData_1, je = this.elementData_1, De = ie, or = this.head_1;
                            Qr(pe, je, De, or, j);
                        }
                        else {
                            ie = ie + this.elementData_1.length | 0;
                            var vr = j - this.head_1 | 0, Ze = this.elementData_1.length - ie | 0;
                            if (Ze >= vr) {
                                var Sr = this.elementData_1, Jt = this.elementData_1, fn = ie, ma = this.head_1;
                                Qr(Sr, Jt, fn, ma, j);
                            }
                            else {
                                var vn = this.elementData_1, ci = this.elementData_1, ya = ie, un = this.head_1, Mn = this.head_1 + Ze | 0;
                                Qr(vn, ci, ya, un, Mn);
                                var zn = this.elementData_1, cn = this.elementData_1, di = this.head_1 + Ze | 0;
                                Qr(zn, cn, 0, di, j);
                            }
                        }
                    else {
                        var Pi = this.elementData_1, Bn = this.elementData_1, dn = ie, Wn = this.head_1, oo = this.elementData_1.length;
                        if (Qr(Pi, Bn, dn, Wn, oo), q >= j) {
                            var Is = this.elementData_1, _o = this.elementData_1, ho = this.elementData_1.length - q | 0;
                            Qr(Is, _o, ho, 0, j);
                        }
                        else {
                            var ki = this.elementData_1, Es = this.elementData_1, Di = this.elementData_1.length - q | 0;
                            Qr(ki, Es, Di, 0, q);
                            var lo = this.elementData_1, To = this.elementData_1;
                            Qr(lo, To, 0, q, j);
                        }
                    }
                    this.head_1 = ie, kr(this, Mr(this, j - q | 0), r);
                }
                else {
                    var Gn = j + q | 0;
                    if (j < b)
                        if ((b + q | 0) <= this.elementData_1.length) {
                            var gi = this.elementData_1, Hi = this.elementData_1;
                            Qr(gi, Hi, Gn, j, b);
                        }
                        else if (Gn >= this.elementData_1.length) {
                            var Un = this.elementData_1, As = this.elementData_1, fo = Gn - this.elementData_1.length | 0;
                            Qr(Un, As, fo, j, b);
                        }
                        else {
                            var vo = (b + q | 0) - this.elementData_1.length | 0, uo = this.elementData_1, Fo = this.elementData_1, kn = b - vo | 0;
                            Qr(uo, Fo, 0, kn, b);
                            var co = this.elementData_1, Ms = this.elementData_1, P_ = b - vo | 0;
                            Qr(co, Ms, Gn, j, P_);
                        }
                    else {
                        var D_ = this.elementData_1, Lo = this.elementData_1;
                        if (Qr(D_, Lo, q, 0, b), Gn >= this.elementData_1.length) {
                            var zs = this.elementData_1, Ns = this.elementData_1, js = Gn - this.elementData_1.length | 0, Rs = this.elementData_1.length;
                            Qr(zs, Ns, js, j, Rs);
                        }
                        else {
                            var Yi = this.elementData_1, Cs = this.elementData_1, Po = this.elementData_1.length - q | 0, Do = this.elementData_1.length;
                            Qr(Yi, Cs, 0, Po, Do);
                            var Ho = this.elementData_1, Y1 = this.elementData_1, Kh = this.elementData_1.length - q | 0;
                            Qr(Ho, Y1, Gn, j, Kh);
                        }
                    }
                    kr(this, j, r);
                }
                return !0;
            }, I(ar).get_c1px32_k$ = function (e) { qe.checkElementIndex_s0yg86_k$(e, this.size_1); var r = ir(this, this.head_1 + e | 0); return this.elementData_1[r]; }, I(ar).set_82063s_k$ = function (e, r) { qe.checkElementIndex_s0yg86_k$(e, this.size_1); var v = ir(this, this.head_1 + e | 0), b = this.elementData_1[v]; return this.elementData_1[v] = r, b; }, I(ar).contains_aljjnj_k$ = function (e) { return this.indexOf_si1fv9_k$(e) !== -1; }, I(ar).indexOf_si1fv9_k$ = function (e) {
                var r = this.size_1, v = ir(this, this.head_1 + r | 0);
                if (this.head_1 < v) {
                    var b = this.head_1;
                    if (b < v)
                        do {
                            var j = b;
                            if (b = b + 1 | 0, at(e, this.elementData_1[j]))
                                return j - this.head_1 | 0;
                        } while (b < v);
                }
                else {
                    var q;
                    if (this.isEmpty_y1axqb_k$() ? q = !1 : q = this.head_1 >= v, q) {
                        var ie = this.head_1, pe = this.elementData_1.length;
                        if (ie < pe)
                            do {
                                var je = ie;
                                if (ie = ie + 1 | 0, at(e, this.elementData_1[je]))
                                    return je - this.head_1 | 0;
                            } while (ie < pe);
                        var De = 0;
                        if (De < v)
                            do {
                                var or = De;
                                if (De = De + 1 | 0, at(e, this.elementData_1[or]))
                                    return (or + this.elementData_1.length | 0) - this.head_1 | 0;
                            } while (De < v);
                    }
                }
                return -1;
            }, I(ar).remove_cedx0m_k$ = function (e) { var r = this.indexOf_si1fv9_k$(e); return r === -1 ? !1 : (this.removeAt_6niowx_k$(r), !0); }, I(ar).removeAt_6niowx_k$ = function (e) {
                if (qe.checkElementIndex_s0yg86_k$(e, this.size_1), e === br(this))
                    return this.removeLast_i5wx8a_k$();
                if (e === 0)
                    return this.removeFirst_58pi0k_k$();
                xr(this);
                var r = ir(this, this.head_1 + e | 0), v = this.elementData_1[r];
                if (e < this.size_1 >> 1) {
                    if (r >= this.head_1) {
                        var b = this.elementData_1, j = this.elementData_1, q = this.head_1 + 1 | 0, ie = this.head_1;
                        Qr(b, j, q, ie, r);
                    }
                    else {
                        var pe = this.elementData_1, je = this.elementData_1;
                        Qr(pe, je, 1, 0, r), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var De = this.elementData_1, or = this.elementData_1, vr = this.head_1 + 1 | 0, Ze = this.head_1, Sr = this.elementData_1.length - 1 | 0;
                        Qr(De, or, vr, Ze, Sr);
                    }
                    this.elementData_1[this.head_1] = null, this.head_1 = wr(this, this.head_1);
                }
                else {
                    var Jt = br(this), fn = ir(this, this.head_1 + Jt | 0);
                    if (r <= fn) {
                        var ma = this.elementData_1, vn = this.elementData_1, ci = r + 1 | 0, ya = fn + 1 | 0;
                        Qr(ma, vn, r, ci, ya);
                    }
                    else {
                        var un = this.elementData_1, Mn = this.elementData_1, zn = r + 1 | 0, cn = this.elementData_1.length;
                        Qr(un, Mn, r, zn, cn), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var di = this.elementData_1, Pi = this.elementData_1, Bn = fn + 1 | 0;
                        Qr(di, Pi, 0, 1, Bn);
                    }
                    this.elementData_1[fn] = null;
                }
                return this.size_1 = this.size_1 - 1 | 0, v;
            }, I(ar).clear_j9egeb_k$ = function () {
                if (!this.isEmpty_y1axqb_k$()) {
                    xr(this);
                    var e = this.size_1, r = ir(this, this.head_1 + e | 0);
                    yr(this, this.head_1, r);
                }
                this.head_1 = 0, this.size_1 = 0;
            }, I(ar).toArray_6cwqme_k$ = function (e) {
                var r = e.length >= this.size_1 ? e : T1(e, this.size_1), v = hs(r) ? r : Lt(), b = this.size_1, j = ir(this, this.head_1 + b | 0);
                if (this.head_1 < j) {
                    var q = this.elementData_1, ie = this.head_1;
                    Qr(q, v, 0, ie, j);
                }
                else if (!this.isEmpty_y1axqb_k$()) {
                    var pe = this.elementData_1, je = this.head_1, De = this.elementData_1.length;
                    Qr(pe, v, 0, je, De);
                    var or = this.elementData_1, vr = this.elementData_1.length - this.head_1 | 0;
                    Qr(or, v, vr, 0, j);
                }
                var Ze = q1(this.size_1, v);
                return hs(Ze) ? Ze : Lt();
            }, I(ar).toArray_jjyjqa_k$ = function () { var e = this.size_1, r = Array(e); return this.toArray_6cwqme_k$(r); }, I(ar).toArray = function () { return this.toArray_jjyjqa_k$(); };
            function ar() { Nr(), this.head_1 = 0, this.size_1 = 0; }
            function Pr(e) {
                if (e.isEmpty_y1axqb_k$())
                    return [];
                for (var r = e.get_size_woubt6_k$(), v = Array(r), b = e.iterator_jk1svi_k$(), j = 0; b.hasNext_bitz1p_k$();) {
                    var q = j;
                    j = q + 1 | 0, v[q] = b.next_20eer_k$();
                }
                return v;
            }
            function jr(e) { return e.length > 0 ? ls(e) : Lr(); }
            function Lr() { return Er(); }
            function br(e) { return e.get_size_woubt6_k$() - 1 | 0; }
            function nt(e) { return os(0, e.get_size_woubt6_k$() - 1 | 0); }
            function gr() { et = this, this.serialVersionUID_1 = new Ir(-1478467534, -1720727600); }
            I(gr).equals = function (e) { var r; return e != null && cr(e, oa) ? r = e.isEmpty_y1axqb_k$() : r = !1, r; }, I(gr).hashCode = function () { return 1; }, I(gr).toString = function () { return "[]"; }, I(gr).get_size_woubt6_k$ = function () { return 0; }, I(gr).isEmpty_y1axqb_k$ = function () { return !0; }, I(gr).contains_a7ux40_k$ = function (e) { return !1; }, I(gr).contains_aljjnj_k$ = function (e) { return !1; }, I(gr).get_c1px32_k$ = function (e) { throw x("Empty list doesn't contain element at index " + e + "."); }, I(gr).indexOf_31ms1i_k$ = function (e) { return -1; }, I(gr).indexOf_si1fv9_k$ = function (e) { return -1; }, I(gr).iterator_jk1svi_k$ = function () { return it; }, I(gr).listIterator_70e65o_k$ = function (e) {
                if (e !== 0)
                    throw x("Index: " + e);
                return it;
            };
            var et;
            function Er() { return et == null && new gr, et; }
            function Rr() { }
            I(Rr).hasNext_bitz1p_k$ = function () { return !1; }, I(Rr).hasPrevious_qh0629_k$ = function () { return !1; }, I(Rr).next_20eer_k$ = function () { throw Ut(); }, I(Rr).previous_l2dfd5_k$ = function () { throw Ut(); };
            var it;
            function Kr(e) {
                switch (e.get_size_woubt6_k$()) {
                    case 0: return Lr();
                    case 1: return bi(e.get_c1px32_k$(0));
                    default: return e;
                }
            }
            function Jr() { throw S("Count overflow has happened."); }
            function st() { throw S("Index overflow has happened."); }
            function Xr(e, r) { this.index_1 = e, this.value_1 = r; }
            I(Xr).component1_7eebsc_k$ = function () { return this.index_1; }, I(Xr).component2_7eebsb_k$ = function () { return this.value_1; }, I(Xr).toString = function () { return "IndexedValue(index=" + this.index_1 + ", value=" + Yt(this.value_1) + ")"; }, I(Xr).hashCode = function () { var e = this.index_1; return e = s(e, 31) + (this.value_1 == null ? 0 : ra(this.value_1)) | 0, e; }, I(Xr).equals = function (e) { return this === e ? !0 : !(!(e instanceof Xr) || this.index_1 !== e.index_1 || !at(this.value_1, e.value_1)); };
            function vt(e) {
                for (var r = Ei(), v = e.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var b = v.next_20eer_k$();
                    wt(r, b);
                }
                return r;
            }
            function ut(e) { this.iteratorFactory_1 = e; }
            I(ut).iterator_jk1svi_k$ = function () { return new Ct(this.iteratorFactory_1()); };
            function kt(e, r) { var v; return cr(e, ot) ? v = e.get_size_woubt6_k$() : v = r, v; }
            function Ct(e) { this.iterator_1 = e, this.index_1 = 0; }
            I(Ct).hasNext_bitz1p_k$ = function () { return this.iterator_1.hasNext_bitz1p_k$(); }, I(Ct).next_20eer_k$ = function () { var e = this.index_1; return this.index_1 = e + 1 | 0, new Xr(Tn(e), this.iterator_1.next_20eer_k$()); };
            function xt(e, r) {
                if (cr(e, ct))
                    return e.getOrImplicitDefault_figf1n_k$(r);
                var v;
                e: {
                    var b = e.get_wei43m_k$(r);
                    if (b == null && !e.containsKey_aw81wo_k$(r))
                        throw a("Key " + Yt(r) + " is missing in the map.");
                    v = b;
                    break e;
                }
                return v;
            }
            function ct() { }
            function bt(e, r) { return xt(e, r); }
            function wt(e, r) {
                if (cr(r, ot))
                    return e.addAll_h3ej1q_k$(r);
                for (var v = !1, b = r.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var j = b.next_20eer_k$();
                    e.add_utx5q5_k$(j) && (v = !0);
                }
                return v;
            }
            function St() { }
            I(St).next_20eer_k$ = function () { return this.nextInt_ujorgc_k$(); };
            function mt(e) { return new At(e); }
            function Ot(e, r) { this.this$0__1 = e, this.delegateIterator_1 = e.delegate_1.listIterator_70e65o_k$(gt(e, r)); }
            I(Ot).hasNext_bitz1p_k$ = function () { return this.delegateIterator_1.hasPrevious_qh0629_k$(); }, I(Ot).hasPrevious_qh0629_k$ = function () { return this.delegateIterator_1.hasNext_bitz1p_k$(); }, I(Ot).next_20eer_k$ = function () { return this.delegateIterator_1.previous_l2dfd5_k$(); }, I(Ot).previous_l2dfd5_k$ = function () { return this.delegateIterator_1.next_20eer_k$(); };
            function At(e) { ze.call(this), this.delegate_1 = e; }
            I(At).get_size_woubt6_k$ = function () { return this.delegate_1.get_size_woubt6_k$(); }, I(At).get_c1px32_k$ = function (e) { return this.delegate_1.get_c1px32_k$(Tt(this, e)); }, I(At).iterator_jk1svi_k$ = function () { return this.listIterator_70e65o_k$(0); }, I(At).listIterator_70e65o_k$ = function (e) { return new Ot(this, e); };
            function Tt(e, r) {
                var v;
                if (0 <= r && r <= br(e))
                    v = br(e) - r | 0;
                else
                    throw x("Element index " + r + " must be in range [" + os(0, br(e)).toString() + "].");
                return v;
            }
            function gt(e, r) {
                var v;
                if (0 <= r && r <= e.get_size_woubt6_k$())
                    v = e.get_size_woubt6_k$() - r | 0;
                else
                    throw x("Position index " + r + " must be in range [" + os(0, e.get_size_woubt6_k$()).toString() + "].");
                return v;
            }
            function fa() { return C1(function (e) { return e.iterator_jk1svi_k$(); }, 1, 0, 0, "iterator"); }
            function Dt(e) {
                for (; e.iterator_1.hasNext_bitz1p_k$();) {
                    var r = e.iterator_1.next_20eer_k$();
                    if (e.this$0__1.predicate_1(r) === e.this$0__1.sendWhen_1)
                        return e.nextItem_1 = r, e.nextState_1 = 1, Ra;
                }
                e.nextState_1 = 0;
            }
            function Mt(e) { this.this$0__1 = e, this.iterator_1 = e.sequence_1.iterator_jk1svi_k$(), this.nextState_1 = -1, this.nextItem_1 = null; }
            I(Mt).next_20eer_k$ = function () {
                if (this.nextState_1 === -1 && Dt(this), this.nextState_1 === 0)
                    throw Ut();
                var e = this.nextItem_1;
                return this.nextItem_1 = null, this.nextState_1 = -1, e;
            }, I(Mt).hasNext_bitz1p_k$ = function () { return this.nextState_1 === -1 && Dt(this), this.nextState_1 === 1; };
            function qt(e, r, v) { r = r === de ? !0 : r, this.sequence_1 = e, this.sendWhen_1 = r, this.predicate_1 = v; }
            I(qt).iterator_jk1svi_k$ = function () { return new Mt(this); };
            function Wt(e) {
                var r = e.itemIterator_1;
                if (r != null && r.hasNext_bitz1p_k$())
                    return e.state_1 = 1, !0;
                for (; e.iterator_1.hasNext_bitz1p_k$();) {
                    var v = e.iterator_1.next_20eer_k$(), b = e.this$0__1.iterator_1(e.this$0__1.transformer_1(v));
                    if (b.hasNext_bitz1p_k$())
                        return e.itemIterator_1 = b, e.state_1 = 1, !0;
                }
                return e.state_1 = 2, e.itemIterator_1 = null, !1;
            }
            function Ht(e) { this.this$0__1 = e, this.iterator_1 = e.sequence_1.iterator_jk1svi_k$(), this.itemIterator_1 = null, this.state_1 = 0; }
            I(Ht).next_20eer_k$ = function () {
                if (this.state_1 === 2 || this.state_1 === 0 && !Wt(this))
                    throw Ut();
                return this.state_1 = 0, _a(this.itemIterator_1).next_20eer_k$();
            }, I(Ht).hasNext_bitz1p_k$ = function () { return this.state_1 === 1 ? !0 : this.state_1 === 2 ? !1 : Wt(this); };
            function aa(e, r, v) { this.sequence_1 = e, this.transformer_1 = r, this.iterator_1 = v; }
            I(aa).iterator_jk1svi_k$ = function () { return new Ht(this); };
            function $a(e, r) { this.source_1 = e, this.keySelector_1 = r; }
            I($a).iterator_jk1svi_k$ = function () { return new pa(this.source_1.iterator_jk1svi_k$(), this.keySelector_1); };
            function pa(e, r) { Ne.call(this), this.source_1 = e, this.keySelector_1 = r, this.observed_1 = Ni(); }
            I(pa).computeNext_o8do8q_k$ = function () {
                for (; this.source_1.hasNext_bitz1p_k$();) {
                    var e = this.source_1.next_20eer_k$(), r = this.keySelector_1(e);
                    if (this.observed_1.add_utx5q5_k$(r))
                        return this.setNext_vbbbu2_k$(e), Ra;
                }
                this.done_wskjm6_k$();
            };
            function Ka() { return na(); }
            function Oa(e) { return te(e, z_(e.length)); }
            function wa(e) {
                switch (e.get_size_woubt6_k$()) {
                    case 0: return Ka();
                    case 1: return jo(e.iterator_jk1svi_k$().next_20eer_k$());
                    default: return e;
                }
            }
            function yt() { Vt = this, this.serialVersionUID_1 = new Ir(1993859828, 793161749); }
            I(yt).equals = function (e) { var r; return e != null && cr(e, Pa) ? r = e.isEmpty_y1axqb_k$() : r = !1, r; }, I(yt).hashCode = function () { return 0; }, I(yt).toString = function () { return "[]"; }, I(yt).get_size_woubt6_k$ = function () { return 0; }, I(yt).isEmpty_y1axqb_k$ = function () { return !0; }, I(yt).contains_a7ux40_k$ = function (e) { return !1; }, I(yt).contains_aljjnj_k$ = function (e) { return !1; }, I(yt).containsAll_4yme17_k$ = function (e) { return e.isEmpty_y1axqb_k$(); }, I(yt).containsAll_bwkf3g_k$ = function (e) { return this.containsAll_4yme17_k$(e); }, I(yt).iterator_jk1svi_k$ = function () { return it; };
            var Vt;
            function na() { return Vt == null && new yt, Vt; }
            function Aa(e, r) { return e == null ? r == null ? 0 : -1 : r == null ? 1 : Bs(e != null && zo(e) ? e : Lt(), r); }
            function ea() { var e = qa; return cr(e, Ks) ? e : Lt(); }
            function va() { }
            I(va).compare_ftmrut_k$ = function (e, r) { return Bs(e, r); }, I(va).compare = function (e, r) { var v = e != null && zo(e) ? e : Lt(); return this.compare_ftmrut_k$(v, r != null && zo(r) ? r : Lt()); };
            var qa;
            function zt(e) { ze.call(this), this.entries_1 = e; }
            I(zt).get_size_woubt6_k$ = function () { return this.entries_1.length; }, I(zt).get_c1px32_k$ = function (e) { return qe.checkElementIndex_s0yg86_k$(e, this.entries_1.length), this.entries_1[e]; }, I(zt).contains_qvgeh3_k$ = function (e) {
                if (e === null)
                    return !1;
                var r = ve(this.entries_1, e.ordinal_1);
                return r === e;
            }, I(zt).contains_aljjnj_k$ = function (e) { return e instanceof qr ? this.contains_qvgeh3_k$(e instanceof qr ? e : Lt()) : !1; }, I(zt).indexOf_cbd19f_k$ = function (e) {
                if (e === null)
                    return -1;
                var r = e.ordinal_1, v = ve(this.entries_1, r);
                return v === e ? r : -1;
            }, I(zt).indexOf_si1fv9_k$ = function (e) { return e instanceof qr ? this.indexOf_cbd19f_k$(e instanceof qr ? e : Lt()) : -1; };
            function Ja(e) { return new zt(e); }
            function ui(e, r, v) {
                var b;
                if (v > 0)
                    b = e >= r ? r : r - ua(r, e, v) | 0;
                else if (v < 0)
                    b = e <= r ? r : r + ua(e, r, -v | 0) | 0;
                else
                    throw Bt("Step is zero.");
                return b;
            }
            function ua(e, r, v) { return En(En(e, v) - En(r, v) | 0, v); }
            function En(e, r) { var v = e % r | 0; return v >= 0 ? v : v + r | 0; }
            function Xn() { It = this, this.EMPTY_1 = new $t(1, 0); }
            var It;
            function ia() { return It == null && new Xn, It; }
            function $t(e, r) { ia(), sa.call(this, e, r, 1); }
            I($t).get_start_iypx6h_k$ = function () { return this.first_1; }, I($t).get_endInclusive_r07xpi_k$ = function () { return this.last_1; }, I($t).isEmpty_y1axqb_k$ = function () { return this.first_1 > this.last_1; }, I($t).equals = function (e) { var r; return e instanceof $t ? r = this.isEmpty_y1axqb_k$() && e.isEmpty_y1axqb_k$() || this.first_1 === e.first_1 && this.last_1 === e.last_1 : r = !1, r; }, I($t).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : s(31, this.first_1) + this.last_1 | 0; }, I($t).toString = function () { return "" + this.first_1 + ".." + this.last_1; };
            function Ta(e, r, v) { St.call(this), this.step_1 = v, this.finalElement_1 = r, this.hasNext_1 = this.step_1 > 0 ? e <= r : e >= r, this.next_1 = this.hasNext_1 ? e : this.finalElement_1; }
            I(Ta).hasNext_bitz1p_k$ = function () { return this.hasNext_1; }, I(Ta).nextInt_ujorgc_k$ = function () {
                var e = this.next_1;
                if (e === this.finalElement_1) {
                    if (!this.hasNext_1)
                        throw Ut();
                    this.hasNext_1 = !1;
                }
                else
                    this.next_1 = this.next_1 + this.step_1 | 0;
                return e;
            };
            function hn() { }
            I(hn).fromClosedRange_y6bqsv_k$ = function (e, r, v) { return new sa(e, r, v); };
            var An;
            function sa(e, r, v) {
                if (v === 0)
                    throw Bt("Step must be non-zero.");
                if (v === -2147483648)
                    throw Bt("Step must be greater than Int.MIN_VALUE to avoid overflow on negation.");
                this.first_1 = e, this.last_1 = ui(e, r, v), this.step_1 = v;
            }
            I(sa).iterator_jk1svi_k$ = function () { return new Ta(this.first_1, this.last_1, this.step_1); }, I(sa).isEmpty_y1axqb_k$ = function () { return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1; }, I(sa).equals = function (e) { var r; return e instanceof sa ? r = this.isEmpty_y1axqb_k$() && e.isEmpty_y1axqb_k$() || this.first_1 === e.first_1 && this.last_1 === e.last_1 && this.step_1 === e.step_1 : r = !1, r; }, I(sa).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : s(31, s(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0; }, I(sa).toString = function () { return this.step_1 > 0 ? "" + this.first_1 + ".." + this.last_1 + " step " + this.step_1 : "" + this.first_1 + " downTo " + this.last_1 + " step " + (-this.step_1 | 0); };
            function Za() { }
            function Kt() { }
            function Li(e, r) { return new Ma(e, r); }
            function xs(e, r) {
                if (!e)
                    throw Bt("Step must be positive, was: " + ka(r) + ".");
            }
            function Ma(e, r) { this._start_1 = e, this._endInclusive_1 = r; }
            I(Ma).get_start_iypx6h_k$ = function () { return this._start_1; }, I(Ma).get_endInclusive_r07xpi_k$ = function () { return this._endInclusive_1; }, I(Ma).lessThanOrEquals_wu9zzw_k$ = function (e, r) { return e <= r; }, I(Ma).lessThanOrEquals_r7k2jg_k$ = function (e, r) { var v = typeof e == "number" ? e : Lt(); return this.lessThanOrEquals_wu9zzw_k$(v, typeof r == "number" ? r : Lt()); }, I(Ma).isEmpty_y1axqb_k$ = function () { return !(this._start_1 <= this._endInclusive_1); }, I(Ma).equals = function (e) { var r; return e instanceof Ma ? r = this.isEmpty_y1axqb_k$() && e.isEmpty_y1axqb_k$() || this._start_1 === e._start_1 && this._endInclusive_1 === e._endInclusive_1 : r = !1, r; }, I(Ma).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : s(31, xo(this._start_1)) + xo(this._endInclusive_1) | 0; }, I(Ma).toString = function () { return "" + this._start_1 + ".." + this._endInclusive_1; };
            function ln(e, r, v) { v != null ? e.append_jgojdo_k$(v(r)) : r == null || wh(r) ? e.append_jgojdo_k$(r) : r instanceof r_ ? e.append_58al37_k$(r.value_1) : e.append_jgojdo_k$(ka(r)); }
            function za(e, r) { this.first_1 = e, this.second_1 = r; }
            I(za).toString = function () { return "(" + Yt(this.first_1) + ", " + Yt(this.second_1) + ")"; }, I(za).component1_7eebsc_k$ = function () { return this.first_1; }, I(za).component2_7eebsb_k$ = function () { return this.second_1; }, I(za).hashCode = function () { var e = this.first_1 == null ? 0 : ra(this.first_1); return e = s(e, 31) + (this.second_1 == null ? 0 : ra(this.second_1)) | 0, e; }, I(za).equals = function (e) { return this === e ? !0 : !(!(e instanceof za) || !at(this.first_1, e.first_1) || !at(this.second_1, e.second_1)); };
            function bs(e, r) { return new za(e, r); }
            function Qa(e, r, v) { this.first_1 = e, this.second_1 = r, this.third_1 = v; }
            return I(Qa).toString = function () { return "(" + Yt(this.first_1) + ", " + Yt(this.second_1) + ", " + Yt(this.third_1) + ")"; }, I(Qa).component1_7eebsc_k$ = function () { return this.first_1; }, I(Qa).component2_7eebsb_k$ = function () { return this.second_1; }, I(Qa).component3_7eebsa_k$ = function () { return this.third_1; }, I(Qa).hashCode = function () { var e = this.first_1 == null ? 0 : ra(this.first_1); return e = s(e, 31) + (this.second_1 == null ? 0 : ra(this.second_1)) | 0, e = s(e, 31) + (this.third_1 == null ? 0 : ra(this.third_1)) | 0, e; }, I(Qa).equals = function (e) { return this === e ? !0 : !(!(e instanceof Qa) || !at(this.first_1, e.first_1) || !at(this.second_1, e.second_1) || !at(this.third_1, e.third_1)); }, I(pt).containsAllEntries_m9iqdx_k$ = l, Ra = new No, Co = null, eo = new qh, qe = new Le, hr = new sr, it = new Rr, qa = new va, An = new hn, i.$_$ = i.$_$ || {}, i.$_$.a = de, i.$_$.b = Ra, i.$_$.c = pr, i.$_$.d = Xt, i.$_$.e = Ei, i.$_$.f = Oo, i.$_$.g = Ni, i.$_$.h = Fh, i.$_$.i = T_, i.$_$.j = to, i.$_$.k = Bt, i.$_$.l = Ut, i.$_$.m = ot, i.$_$.n = rn, i.$_$.o = wt, i.$_$.p = Qr, i.$_$.q = mt, i.$_$.r = $i, i.$_$.s = V, i.$_$.t = ur, i.$_$.u = Mh, i.$_$.v = Tn, i.$_$.w = kt, i.$_$.x = $_, i.$_$.y = Dr, i.$_$.z = Nn, i.$_$.a1 = bh, i.$_$.b1 = Lr, i.$_$.c1 = Ft, i.$_$.d1 = _e, i.$_$.e1 = vt, i.$_$.f1 = bt, i.$_$.g1 = p, i.$_$.h1 = z, i.$_$.i1 = nt, i.$_$.j1 = w, i.$_$.k1 = g, i.$_$.l1 = Ge, i.$_$.m1 = br, i.$_$.n1 = $r, i.$_$.o1 = M, i.$_$.p1 = bi, i.$_$.q1 = jr, i.$_$.r1 = Ii, i.$_$.s1 = Br, i.$_$.t1 = ae, i.$_$.u1 = B, i.$_$.v1 = f1, i.$_$.w1 = Ce, i.$_$.x1 = _t, i.$_$.y1 = Q, i.$_$.z1 = Ie, i.$_$.a2 = D, i.$_$.b2 = Wr, i.$_$.c2 = A, i.$_$.d2 = ye, i.$_$.e2 = jt, i.$_$.f2 = lt, i.$_$.g2 = f, i.$_$.h2 = gn, i.$_$.i2 = Ue, i.$_$.j2 = We, i.$_$.k2 = Ar, i.$_$.l2 = Aa, i.$_$.m2 = Ja, i.$_$.n2 = mi, i.$_$.o2 = s_, i.$_$.p2 = vh, i.$_$.q2 = o_, i.$_$.r2 = Ys, i.$_$.s2 = es, i.$_$.t2 = xa, i.$_$.u2 = Sn, i.$_$.v2 = an, i.$_$.w2 = i_, i.$_$.x2 = w1, i.$_$.y2 = Eo, i.$_$.z2 = rs, i.$_$.a3 = ei, i.$_$.b3 = Zn, i.$_$.c3 = g1, i.$_$.d3 = Ds, i.$_$.e3 = Bs, i.$_$.f3 = at, i.$_$.g3 = xo, i.$_$.h3 = ra, i.$_$.i3 = Pe, i.$_$.j3 = nn, i.$_$.k3 = ti, i.$_$.l3 = cr, i.$_$.m3 = mo, i.$_$.n3 = os, i.$_$.o3 = $h, i.$_$.p3 = I, i.$_$.q3 = j1, i.$_$.r3 = ka, i.$_$.s3 = ue, i.$_$.t3 = pn, i.$_$.u3 = Ls, i.$_$.v3 = Ps, i.$_$.w3 = c1, i.$_$.x3 = Q_, i.$_$.y3 = Vo, i.$_$.z3 = J_, i.$_$.a4 = da, i.$_$.b4 = Qo, i.$_$.c4 = Li, i.$_$.d4 = Z_, i.$_$.e4 = u1, i.$_$.f4 = Fs, i.$_$.g4 = d1, i.$_$.h4 = wn, i.$_$.i4 = po, i.$_$.j4 = Ks, i.$_$.k4 = qr, i.$_$.l4 = Ir, i.$_$.m4 = Lt, i.$_$.n4 = Qa, i.$_$.o4 = O1, i.$_$.p4 = S1, i.$_$.q4 = kh, i.$_$.r4 = bs, i;
        }), (function (i) {
            {
                if (typeof n["kotlin-kotlin-stdlib"] > "u")
                    throw new Error("Error loading module 'umamo-reference'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'umamo-reference'.");
                n["umamo-reference"] = i(typeof n["umamo-reference"] > "u" ? {} : n["umamo-reference"], n["kotlin-kotlin-stdlib"]);
            }
        })(function (i, s) {
            var h = Math.imul, o = Math.hypot, l = s.$_$.p3, d = s.$_$.k3, u = s.$_$.g2, $ = s.$_$.b, f = s.$_$.z1, g = s.$_$.i3, w = s.$_$.q3, m = s.$_$.r3, p = s.$_$.k, A = s.$_$.k1, M = s.$_$.j1, z = s.$_$.a, _e = s.$_$.l1, Q = s.$_$.l4, B = s.$_$.v2, V = s.$_$.x2, J = s.$_$.s2, ve = s.$_$.t2, G = s.$_$.m3, te = s.$_$.b1, W = s.$_$.h3, le = s.$_$.f3, xe = s.$_$.z3, Ke = s.$_$.k2, ce = s.$_$.w, Qe = s.$_$.r1, Ge = s.$_$.u3, oe = s.$_$.h, ye = s.$_$.r4, ae = s.$_$.e, D = s.$_$.d, Ie = s.$_$.i1, Ce = s.$_$.e3, Ue = s.$_$.v, $r = s.$_$.a4, Br = s.$_$.q4, Dr = s.$_$.p1, Ar = s.$_$.s1, Ft = s.$_$.i2, ur = s.$_$.m, We = s.$_$.l3, Wr = s.$_$.o, gn = s.$_$.w1, jt = s.$_$.q1, Nn = s.$_$.c1, $i = s.$_$.t, lt = s.$_$.l, _t = s.$_$.t3, Ts = s.$_$.y, f1 = s.$_$.j2, $n = s.$_$.m1, K_ = s.$_$.f4, v1 = s.$_$.e4, Or = s.$_$.o3, Fs = s.$_$.n1, u1 = s.$_$.d4, Ls = s.$_$.b2, J_ = s.$_$.g1, Qo = s.$_$.h2, da = s.$_$.y3, pn = s.$_$.e2, Vo = s.$_$.a1, Z_ = s.$_$.c2, Q_ = s.$_$.a2, Ps = s.$_$.g, c1 = s.$_$.m4, d1 = s.$_$.n, wn = s.$_$.f, po = s.$_$.j, jn = s.$_$.e1, Ki = s.$_$.z, V_ = s.$_$.x1, Ji = s.$_$.d3, e_ = s.$_$.o1, r_ = s.$_$.i, oa = s.$_$.r, ot = s.$_$.i4, en = s.$_$.h4, rn = s.$_$.g4, Pa = s.$_$.q, k1 = s.$_$.f2, qr = s.$_$.u2, Yt = s.$_$.w2, Jn = s.$_$.o2, pi = s.$_$.p2, Na = s.$_$.g3, Ir = s.$_$.p4, wo = s.$_$.b4, Zn = s.$_$.a3, Ds = s.$_$.b3, Hs = s.$_$.j4, mo = s.$_$.l2, g1 = s.$_$.q2, Qn = s.$_$.r2, Zi = s.$_$.x3, Qi = s.$_$.c4, eh = s.$_$.w3, yo = s.$_$.m2, wi = s.$_$.k4, Vn = s.$_$.j3, rh = s.$_$.n3, th = s.$_$.p, t_ = s.$_$.v1, xo = s.$_$.t1, bo = s.$_$.c3, Vi = s.$_$.d1, Rn = s.$_$.y1, ah = s.$_$.h1, Io = s.$_$.o4, nh = s.$_$.y2, a_ = s.$_$.c, ih = s.$_$.s3, sh = s.$_$.d2, oh = s.$_$.u, tn = s.$_$.f1, n_ = s.$_$.s, _h = s.$_$.n4, hh = s.$_$.u1, Ys = s.$_$.v3, es = s.$_$.x, ei = s.$_$.z2, Cn = s.$_$.n2;
            d(xa, "Math"), g(Sn, "ReferenceSortedSet"), g(On, "Candidates"), g(an, "Poisson"), g(Gt, "Structured"), g(mn, "Result"), g(ts, "Cubic"), g(ja, "Domain"), g(Eo, "SolidAlphaMask"), g(qn, "BandedMesh"), g(Ws, "EdgeIndex"), g(ns, "FillCandidate"), g(I, "sam$kotlin_Comparator$0", z, z, [Hs, Ds]), g(ri, "sam$kotlin_Comparator$0", z, z, [Hs, Ds]), g(_a), g(xi), g(Qt), d(_s, "AdaptiveMeshGenerator"), g(cr, "Result"), d(g_, "AlphaEdgePreprocessor"), g(wh, "ReducedAlpha"), d(ls, "MeshResolution"), d(fs, "MeshWrap"), g(vs, "MeshFillAlgorithm", z, wi), g(Ro, "MeshEdgeMode", z, wi), Vn(Qr), g(Ii, "PoissonFillParameters", Ii), Vn(Ah), g(sn, "LatticeFillParameters", sn), Vn(Mh), g(Tn, "PavingFillParameters", Tn), d(ba, "MeshFillRanges"), Vn(Ca), g(ga, "MeshFillParameters", ga), d(Xt, "EdgeBandBuilder"), g(Fr, "Point"), g(ft, "Triangle"), g(Ln, "Edge"), g(yn, "LocalMesh"), Vn(b_), g(Mi, "SegmentGrid"), g(Hn, "SegmentIndex"), g(ds, "Kind", z, wi), g(oi, "Region"), g(ks, "Layout"), g(S_, "Options"), g(gs, "SizingField"), g(In, "LatticeTriangle"), g(_i, "RightTriangle"), g(hi, "LatticeEdge"), g(li, "EquilateralTriangle"), g(_n, "RowStep"), d(so, "StructuredMeshFill"), g(Yh, "AlphaAnalysis"), g(Bt, "AlphaContour"), g(Sa, "AlphaMask"), Vn(Xh), g(Ua, "ContourPointBuffer", Ua), Vn(Gh), g(Ti, "IntStack", Ti), g(ys, "LayerBounds");
            function xa() { this.PI_1 = 3.141592653589793; }
            l(xa).toRadians_sjqwz3_k$ = function (t) { return t * (3.141592653589793 / 180); };
            var lh;
            function Sn(t) { this.entries_1 = u(t); }
            l(Sn).plusAssign_b6hx6c_k$ = function (t) { this.entries_1.add_utx5q5_k$(t); }, l(Sn).toList_edfyo7_k$ = function () { return f(this.entries_1); };
            function Da(t) { return new Sn(t.slice()); }
            function rs(t, a, _, c, k, y) {
                for (var x = rt, E = 0, N = _.length, R = new Int8Array(N); E < N;) {
                    var T = E;
                    R[T] = w(_[T]), E = E + 1 | 0;
                }
                var S = x.generate$default_jgojso_k$(t, a, R, 1, c, c, 0, T1().get_c1px32_k$(k), c / 3, O1().get_c1px32_k$(y)), O;
                e: if (S == null) {
                    var C = "Required value was null.";
                    throw p(m(C));
                }
                else {
                    O = S;
                    break e;
                }
                var L = O, P = A(L.positions_1, ","), Y = M(L.indices_1, ",");
                return '{"positions":[' + P + '],"indices":[' + Y + '],"boundaryLoops":[' + _e(L.boundaryLoops_1, ",", z, z, z, z, $1) + "]}";
            }
            function $1(t) { return "[" + M(t, ",") + "]"; }
            function On(t, a, _) { this.points_1 = t, this.spacing_1 = a, this.unit_1 = _; }
            function an(t, a, _) { this.parameters_1 = t, this.spacing_1 = a, this.unit_1 = _; }
            function Gt(t, a, _, c) { this.kind_1 = t, this.options_1 = a, this.spacing_1 = _, this.unit_1 = c; }
            function Xs(t, a) {
                for (var _ = 16; _ < h(a, 2);)
                    _ = _ << 1;
                return _;
            }
            function mi(t, a, _, c) {
                for (var k = B(a, new Q(2135587861, -1640531527)), y = J(V(k, 32)) & (_.length - 1 | 0); c[y] >= 0 && !ve(_[y], a);)
                    y = (y + 1 | 0) & (_.length - 1 | 0);
                return y;
            }
            function fh(t) {
                var a = t.keys_1, _ = t.ids_1;
                t.keys_1 = G(h(a.length, 2));
                for (var c = t, k = 0, y = t.keys_1.length, x = new Int32Array(y); k < y;)
                    x[k] = -1, k = k + 1 | 0;
                c.ids_1 = x;
                var E = 0, N = a.length - 1 | 0;
                if (E <= N)
                    do {
                        var R = E;
                        if (E = E + 1 | 0, _[R] >= 0) {
                            var T = mi(t, a[R], t.keys_1, t.ids_1);
                            t.keys_1[T] = a[R], t.ids_1[T] = _[R];
                        }
                    } while (E <= N);
            }
            function mn(t, a, _, c, k, y) { c = c === z ? te() : c, k = k === z ? te() : k, y = y === z ? te() : y, this.positions_1 = t, this.indices_1 = a, this.boundaryLoops_1 = _, this.middleLoops_1 = c, this.innerLoops_1 = k, this.spinePaths_1 = y; }
            l(mn).copy_pjdeho_k$ = function (t, a, _, c, k, y) { return new mn(t, a, _, c, k, y); }, l(mn).copy$default_321fji_k$ = function (t, a, _, c, k, y, x) { return t = t === z ? this.positions_1 : t, a = a === z ? this.indices_1 : a, _ = _ === z ? this.boundaryLoops_1 : _, c = c === z ? this.middleLoops_1 : c, k = k === z ? this.innerLoops_1 : k, y = y === z ? this.spinePaths_1 : y, x === z ? this.copy_pjdeho_k$(t, a, _, c, k, y) : x.copy_pjdeho_k$.call(this, t, a, _, c, k, y); }, l(mn).toString = function () { return "Result(positions=" + m(this.positions_1) + ", indices=" + m(this.indices_1) + ", boundaryLoops=" + m(this.boundaryLoops_1) + ", middleLoops=" + m(this.middleLoops_1) + ", innerLoops=" + m(this.innerLoops_1) + ", spinePaths=" + m(this.spinePaths_1) + ")"; }, l(mn).hashCode = function () { var t = W(this.positions_1); return t = h(t, 31) + W(this.indices_1) | 0, t = h(t, 31) + W(this.boundaryLoops_1) | 0, t = h(t, 31) + W(this.middleLoops_1) | 0, t = h(t, 31) + W(this.innerLoops_1) | 0, t = h(t, 31) + W(this.spinePaths_1) | 0, t; }, l(mn).equals = function (t) { return this === t ? !0 : !(!(t instanceof mn) || !le(this.positions_1, t.positions_1) || !le(this.indices_1, t.indices_1) || !le(this.boundaryLoops_1, t.boundaryLoops_1) || !le(this.middleLoops_1, t.middleLoops_1) || !le(this.innerLoops_1, t.innerLoops_1) || !le(this.spinePaths_1, t.spinePaths_1)); };
            function ts(t, a, _, c) { this.p0__1 = t, this.c1__1 = a, this.c2__1 = _, this.p1__1 = c; }
            l(ts).toString = function () { return "Cubic(p0=" + this.p0__1.toString() + ", c1=" + this.c1__1.toString() + ", c2=" + this.c2__1.toString() + ", p1=" + this.p1__1.toString() + ")"; }, l(ts).hashCode = function () { var t = this.p0__1.hashCode(); return t = h(t, 31) + this.c1__1.hashCode() | 0, t = h(t, 31) + this.c2__1.hashCode() | 0, t = h(t, 31) + this.p1__1.hashCode() | 0, t; }, l(ts).equals = function (t) { return this === t ? !0 : !(!(t instanceof ts) || !this.p0__1.equals(t.p0__1) || !this.c1__1.equals(t.c1__1) || !this.c2__1.equals(t.c2__1) || !this.p1__1.equals(t.p1__1)); };
            function ja(t, a, _) { this.raw_1 = t, this.guides_1 = a, this.interleaved_1 = _; }
            l(ja).toString = function () { return "Domain(raw=" + m(this.raw_1) + ", guides=" + m(this.guides_1) + ", interleaved=" + m(this.interleaved_1) + ")"; }, l(ja).hashCode = function () { var t = W(this.raw_1); return t = h(t, 31) + W(this.guides_1) | 0, t = h(t, 31) + W(this.interleaved_1) | 0, t; }, l(ja).equals = function (t) { return this === t ? !0 : !(!(t instanceof ja) || !le(this.raw_1, t.raw_1) || !le(this.guides_1, t.guides_1) || !le(this.interleaved_1, t.interleaved_1)); };
            function Eo(t, a, _) { this.width_1 = t, this.height_1 = a, this.rgba_1 = _; }
            l(Eo).isSolid_2dxgyn_k$ = function (t, a) { return (0 <= t ? t < this.width_1 : !1) && (0 <= a ? a < this.height_1 : !1) && (this.rgba_1[h(h(a, this.width_1) + t | 0, 4) + 3 | 0] & 255) !== 0; };
            function i_(t, a, _, c, k, y, x, E, N, R, T, S, O, C, L) {
                L = L === z ? 0 : L;
                var P = xe(k, 1, 255), Y = zo.process_qf7m5l_k$(a, _, c, P), H = Y == null ? null : Y.rgba_1, F = H ?? new Int8Array(c.length), X = 0, K = h(a, _);
                if (X < K)
                    do {
                        var ee = X;
                        X = X + 1 | 0;
                        var U = h(ee, 4) + 3 | 0, Z = c[U] & 255;
                        if (Z < P)
                            F[U] = 0;
                        else {
                            var ne = Y == null ? null : Y.hardThreshold_1;
                            Z >= (ne ?? P) && (F[U] = -1);
                        }
                    } while (X < K);
                L > 0 && Us().close_kdh6em_k$(a, _, F, L);
                var re = qi(a, _, F, 1, .35), he;
                if (re == null)
                    return null;
                he = re;
                var se = he, fe = qi(a, _, F, 1, 1), ue = fe == null ? null : fe.contours_1, ke;
                if (ue == null)
                    return null;
                ke = ue;
                for (var ge = ke, we = Ke(se.contours_1, ge), Ae = Ge(Qe(ce(we, 10)), 16), $e = oe(Ae), be = we.iterator_jk1svi_k$(); be.hasNext_bitz1p_k$();) {
                    var me = be.next_20eer_k$(), Re = me.component1_7eebsc_k$(), Oe = me.component2_7eebsb_k$(), Me = ye(Re.points_1, Oe.points_1);
                    $e.put_4fpzoq_k$(Me.first_1, Me.second_1);
                }
                for (var Te = $e, Ne = se.contours_1, Se = ae(), nr = Ne.iterator_jk1svi_k$(); nr.hasNext_bitz1p_k$();) {
                    var Le = nr.next_20eer_k$();
                    !Le.isHole_1 && Le.points_1.length >= 6 && Se.add_utx5q5_k$(Le);
                }
                var qe = Se;
                if (qe.isEmpty_y1axqb_k$())
                    return null;
                for (var ze = D(ce(qe, 10)), He = qe.iterator_jk1svi_k$(); He.hasNext_bitz1p_k$();) {
                    var Ye = He.next_20eer_k$(), _r = Hr(rt, Ye.points_1);
                    ze.add_utx5q5_k$(_r);
                }
                var er = ze, rr = Ie(er), Ve;
                e: {
                    var Xe = rr.iterator_jk1svi_k$();
                    if (!Xe.hasNext_bitz1p_k$()) {
                        Ve = null;
                        break e;
                    }
                    var Je = Xe.next_20eer_k$();
                    if (!Xe.hasNext_bitz1p_k$()) {
                        Ve = Je;
                        break e;
                    }
                    var Fe = Je, Be = er.get_c1px32_k$(Fe);
                    do {
                        var sr = Xe.next_20eer_k$(), hr = er.get_c1px32_k$(sr);
                        Ce(Be, hr) < 0 && (Je = sr, Be = hr);
                    } while (Xe.hasNext_bitz1p_k$());
                    Ve = Je;
                }
                var tr = Ve, lr;
                if (tr == null)
                    return null;
                lr = tr;
                for (var pr = lr, fr = 6 * C * C, dr = 24 * C * C, ir = er.get_c1px32_k$(pr) * 2e-4, Mr = Math.min(dr, ir), wr = Math.max(fr, Mr), mr = ae(), kr = 0, yr = qe.iterator_jk1svi_k$(); yr.hasNext_bitz1p_k$();) {
                    var xr = yr.next_20eer_k$(), Cr = kr;
                    kr = Cr + 1 | 0;
                    var zr = Ue(Cr);
                    (zr === pr || er.get_c1px32_k$(zr) >= wr) && mr.add_utx5q5_k$(xr);
                }
                var Nr = mr;
                if (Nr.isEmpty_y1axqb_k$())
                    return null;
                for (var ar = new Eo(a, _, F), Pr = a * _ / (1200 * .8660254037844386), jr = Math.sqrt(Pr), Lr = 6 * C, br = Math.max(Lr, y), nt = 6 * C, gr = Math.max(nt, x), et = Math.max(gr, jr), Er = D(ce(Nr, 10)), Rr = Nr.iterator_jk1svi_k$(); Rr.hasNext_bitz1p_k$();) {
                    var it = Rr.next_20eer_k$(), Kr = it.points_1;
                    Er.add_utx5q5_k$(Kr);
                }
                for (var Jr = Er, st = 0, Xr = Jr.get_size_woubt6_k$(), vt = Array(Xr); st < Xr;)
                    vt[st] = ae(), st = st + 1 | 0;
                for (var ut = vt, kt = se.contours_1, Ct = ae(), xt = kt.iterator_jk1svi_k$(); xt.hasNext_bitz1p_k$();) {
                    var ct = xt.next_20eer_k$();
                    ct.isHole_1 && ct.points_1.length >= 6 && (C <= 1 || Hr(rt, ct.points_1) >= 2 * C * C) && Ct.add_utx5q5_k$(ct);
                }
                var bt = Ct.iterator_jk1svi_k$();
                e: for (; bt.hasNext_bitz1p_k$();) {
                    var wt = bt.next_20eer_k$(), St = new Fr(wt.points_1[0], wt.points_1[1]), mt = Ie(Jr), Ot = ae(), At = mt.first_1, Tt = mt.last_1;
                    if (At <= Tt)
                        do {
                            var gt = At;
                            At = At + 1 | 0;
                            var fa = gt;
                            zi(St, o_(rt, Jr.get_c1px32_k$(fa))) && Ot.add_utx5q5_k$(gt);
                        } while (gt !== Tt);
                    var Dt;
                    r: {
                        var Mt = Ot.iterator_jk1svi_k$();
                        if (!Mt.hasNext_bitz1p_k$()) {
                            Dt = null;
                            break r;
                        }
                        var qt = Mt.next_20eer_k$();
                        if (!Mt.hasNext_bitz1p_k$()) {
                            Dt = qt;
                            break r;
                        }
                        var Wt = qt, Ht = Hr(rt, Jr.get_c1px32_k$(Wt));
                        do {
                            var aa = Mt.next_20eer_k$(), $a = Hr(rt, Jr.get_c1px32_k$(aa));
                            Ce(Ht, $a) > 0 && (qt = aa, Ht = $a);
                        } while (Mt.hasNext_bitz1p_k$());
                        Dt = qt;
                    }
                    var pa = Dt, Ka;
                    if (pa == null)
                        continue e;
                    Ka = pa;
                    var Oa = Ka, wa = ut[Oa], yt = wt.points_1;
                    wa.add_utx5q5_k$(yt);
                }
                var Vt;
                switch (T.ordinal_1) {
                    case 0:
                        Vt = new an(O.poisson_1, et, C);
                        break;
                    case 2:
                        Vt = new On(M1(t, ar, et), et, C);
                        break;
                    case 1:
                        Vt = new Gt(H1(), k_(O.quadtree_1), et, C);
                        break;
                    case 3:
                        Vt = new Gt(io(), k_(O.fractal_1), et, C);
                        break;
                    case 4:
                        var na = O.paving_1;
                        Vt = new Gt(Oi(), new S_(f_(rt, na.edgeRatio_1), v_(rt, na.gradation_1), z, $r(na.maxRows_1, ai().maxRows_1)), et, C);
                        break;
                    default:
                        Br();
                        break;
                }
                var Aa = Vt, ea = ae(), va = ae(), qa = ae(), zt = ae(), Ja = ae(), ui = ae(), ua = ae(), En = Ie(Jr), Xn = D(ce(En, 10)), It = En.first_1, ia = En.last_1;
                if (It <= ia)
                    do {
                        var $t = It;
                        It = It + 1 | 0;
                        for (var Ta = $t, hn = Ar(Dr(Jr.get_c1px32_k$(Ta)), ut[Ta]), An = D(ce(hn, 10)), sa = 0, Za = hn.iterator_jk1svi_k$(); Za.hasNext_bitz1p_k$();) {
                            var Kt = Za.next_20eer_k$(), Li = sa;
                            sa = Li + 1 | 0;
                            var xs = Ue(Li), Ma = Co(o_(rt, Kt), xs === 0);
                            An.add_utx5q5_k$(Ma);
                        }
                        for (var ln = An, za = D(ce(hn, 10)), bs = 0, Qa = hn.iterator_jk1svi_k$(); Qa.hasNext_bitz1p_k$();) {
                            var e = Qa.next_20eer_k$(), r = bs;
                            bs = r + 1 | 0;
                            var v = Ue(r), b = Ia, j = rt, q = Te.get_wei43m_k$(e), ie = b.orientInterleaved_y4fxqo_k$(b1(j, q ?? e, br, C), v === 0);
                            za.add_utx5q5_k$(ie);
                        }
                        for (var pe = za, je = pe, De = D(ce(je, 10)), or = je.iterator_jk1svi_k$(); or.hasNext_bitz1p_k$();) {
                            var vr = or.next_20eer_k$(), Ze = Ia.stations_q0n09y_k$(vr);
                            De.add_utx5q5_k$(Ze);
                        }
                        var Sr = De;
                        if (!ni(Sr)) {
                            Sr = ln;
                            for (var Jt = D(ce(ln, 10)), fn = ln.iterator_jk1svi_k$(); fn.hasNext_bitz1p_k$();) {
                                var ma = fn.next_20eer_k$(), vn = Ia.interleave_sjs30i_k$(ma);
                                Jt.add_utx5q5_k$(vn);
                            }
                            pe = Jt;
                        }
                        var ci = new ja(ln, Sr, pe);
                        Xn.add_utx5q5_k$(ci);
                    } while ($t !== ia);
                for (var ya = Xn, un = D(ce(ya, 10)), Mn = 0, zn = ya.iterator_jk1svi_k$(); zn.hasNext_bitz1p_k$();) {
                    var cn = zn.next_20eer_k$(), di = Mn;
                    Mn = di + 1 | 0;
                    var Pi = Ue(di), Bn = Ft(ya), dn;
                    e: {
                        var Wn;
                        if (We(Bn, ur) ? Wn = Bn.isEmpty_y1axqb_k$() : Wn = !1, Wn) {
                            dn = !1;
                            break e;
                        }
                        for (var oo = Bn.iterator_jk1svi_k$(); oo.hasNext_bitz1p_k$();) {
                            var Is = oo.next_20eer_k$(), _o = Is.component1_7eebsc_k$(), ho = Is.component2_7eebsb_k$(), ki;
                            if (_o !== Pi) {
                                var Es = cn.guides_1, Di;
                                r: {
                                    var lo;
                                    if (We(Es, ur) ? lo = Es.isEmpty_y1axqb_k$() : lo = !1, lo) {
                                        Di = !1;
                                        break r;
                                    }
                                    for (var To = Es.iterator_jk1svi_k$(); To.hasNext_bitz1p_k$();) {
                                        var Gn = To.next_20eer_k$(), gi = Ar(ho.raw_1, ho.guides_1), Hi;
                                        t: {
                                            var Un;
                                            if (We(gi, ur) ? Un = gi.isEmpty_y1axqb_k$() : Un = !1, Un) {
                                                Hi = !1;
                                                break t;
                                            }
                                            for (var As = gi.iterator_jk1svi_k$(); As.hasNext_bitz1p_k$();) {
                                                var fo = As.next_20eer_k$();
                                                if (So(Gn, fo)) {
                                                    Hi = !0;
                                                    break t;
                                                }
                                            }
                                            Hi = !1;
                                        }
                                        if (Hi) {
                                            Di = !0;
                                            break r;
                                        }
                                    }
                                    Di = !1;
                                }
                                ki = Di;
                            }
                            else
                                ki = !1;
                            if (ki) {
                                dn = !0;
                                break e;
                            }
                        }
                        dn = !1;
                    }
                    var vo = dn, uo;
                    if (vo) {
                        for (var Fo = cn.raw_1, kn = D(ce(Fo, 10)), co = Fo.iterator_jk1svi_k$(); co.hasNext_bitz1p_k$();) {
                            var Ms = co.next_20eer_k$(), P_ = Ia.interleave_sjs30i_k$(Ms);
                            kn.add_utx5q5_k$(P_);
                        }
                        uo = new ja(cn.raw_1, cn.raw_1, kn);
                    }
                    else
                        uo = cn;
                    var D_ = uo;
                    un.add_utx5q5_k$(D_);
                }
                for (var Lo = un, zs = Lo.iterator_jk1svi_k$(), Ns = 0; zs.hasNext_bitz1p_k$();) {
                    var js = Ns;
                    Ns = Ns + 1 | 0;
                    for (var Rs = zs.next_20eer_k$(), Yi = Rs.raw_1, Cs = Rs.guides_1, Po = ae(), Do = 0, Ho = Lo.iterator_jk1svi_k$(); Ho.hasNext_bitz1p_k$();) {
                        var Y1 = Ho.next_20eer_k$(), Kh = Do;
                        Do = Kh + 1 | 0, Ue(Kh) !== js && Po.add_utx5q5_k$(Y1);
                    }
                    for (var ko = Po, Cl = ae(), Sl = ko.iterator_jk1svi_k$(); Sl.hasNext_bitz1p_k$();) {
                        var Ol = Sl.next_20eer_k$(), Hv = Ar(Ol.raw_1, Ol.guides_1);
                        Wr(Cl, Hv);
                    }
                    var H_ = Cl, ca = null;
                    if (Yi.get_size_woubt6_k$() === 1) {
                        var ql = new Float64Array([1, .5, .25, 0]), Jh = 0, Yv = ql.length;
                        e: for (; Jh < Yv;) {
                            var X1 = ql[Jh];
                            Jh = Jh + 1 | 0;
                            var Tl = X1 < .5 ? .25 : 1, B1 = vh(t, gn(Yi), H_, br, X1, Tl, S, C);
                            if (B1 != null && yi(ko, ua, B1)) {
                                ca = B1;
                                break e;
                            }
                            if (S) {
                                var W1 = vh(t, gn(Yi), H_, br, X1, Tl, !1, C);
                                if (W1 != null && yi(ko, ua, W1)) {
                                    ca = W1;
                                    break e;
                                }
                            }
                        }
                    }
                    if (ca == null && !N.equals(Zs())) {
                        var Fl = new Float64Array([1, .6, .35]), Zh = 0, Xv = Fl.length;
                        e: for (; Zh < Xv;) {
                            var Bv = Fl[Zh];
                            Zh = Zh + 1 | 0;
                            var G1 = m1(t, Rs, Aa, R * Bv, N, H_);
                            if (G1 != null && yi(ko, ua, G1)) {
                                ca = G1;
                                break e;
                            }
                        }
                    }
                    var Ll = new Float64Array([1, .5, .25, .125, .0625]), Qh = 0, Wv = Ll.length;
                    e: for (; Qh < Wv;) {
                        var Pl = Ll[Qh];
                        if (Qh = Qh + 1 | 0, ca != null)
                            break e;
                        var U1 = uh(t, Cs, Aa, Pl, H_, E, S);
                        if (U1 != null && yi(ko, ua, U1))
                            ca = U1;
                        else if (S) {
                            var K1 = uh(t, Cs, Aa, Pl, H_, E, !1);
                            K1 != null && yi(ko, ua, K1) && (ca = K1);
                        }
                    }
                    if (ca == null) {
                        var Dl = jt([Cs, Yi]).iterator_jk1svi_k$();
                        e: for (; Dl.hasNext_bitz1p_k$();) {
                            for (var J1 = Dl.next_20eer_k$(), Z1 = { _v: 0 }, Hl = D(ce(J1, 10)), Yl = J1.iterator_jk1svi_k$(); Yl.hasNext_bitz1p_k$();) {
                                for (var Xl = Yl.next_20eer_k$(), Vh = 0, Bl = Xl.get_size_woubt6_k$(), Wl = new Int32Array(Bl); Vh < Bl;) {
                                    var Gl = Vh;
                                    Wl[Gl] = Z1._v + Gl | 0, Vh = Vh + 1 | 0;
                                }
                                Z1._v = Z1._v + Xl.get_size_woubt6_k$() | 0, Hl.add_utx5q5_k$(Wl);
                            }
                            var Gv = Hl, Ul = (S ? jt([!0, !1]) : Dr(!1)).iterator_jk1svi_k$();
                            r: for (; Ul.hasNext_bitz1p_k$();) {
                                var Uv = Ul.next_20eer_k$(), Kl = Ao(t, J1, Aa, Uv), Jl;
                                if (Kl == null)
                                    continue r;
                                Jl = Kl;
                                var Kv = Jl, Zl = new qn(Kv, Gv, te(), te());
                                if (yi(ko, ua, Zl, !0)) {
                                    ca = Zl;
                                    break r;
                                }
                            }
                            if (ca != null)
                                break e;
                        }
                    }
                    if (ca == null)
                        return null;
                    var Jv = ca;
                    ua.add_utx5q5_k$(Jv);
                    var go = ea.get_size_woubt6_k$(), Zv = ca.mesh_1.points_1;
                    Wr(ea, Zv);
                    for (var Ql = ca.mesh_1.triangles_1, Vl = D(ce(Ql, 10)), ef = Ql.iterator_jk1svi_k$(); ef.hasNext_bitz1p_k$();) {
                        var Q1 = ef.next_20eer_k$(), Qv = new ft(Q1.a_1 + go | 0, Q1.b_1 + go | 0, Q1.c_1 + go | 0);
                        Vl.add_utx5q5_k$(Qv);
                    }
                    Wr(va, Vl);
                    var Vv = is(go, ca.boundaries_1);
                    Wr(qa, Vv);
                    var eu = is(go, ca.middle_1);
                    Wr(zt, eu);
                    var ru = is(go, ca.inner_1);
                    Wr(Ja, ru);
                    var tu = is(go, ca.spines_1);
                    Wr(ui, tu);
                }
                if (va.isEmpty_y1axqb_k$() || ea.get_size_woubt6_k$() >= 65535)
                    return null;
                var V1 = new Float32Array(h(ea.get_size_woubt6_k$(), 2)), Y_ = 0, rf = ea.get_size_woubt6_k$() - 1 | 0;
                if (Y_ <= rf)
                    do {
                        var e1 = Y_;
                        Y_ = Y_ + 1 | 0, V1[h(e1, 2)] = ea.get_c1px32_k$(e1).x_1, V1[h(e1, 2) + 1 | 0] = ea.get_c1px32_k$(e1).y_1;
                    } while (Y_ <= rf);
                var Yo = new Int32Array(h(va.get_size_woubt6_k$(), 3)), X_ = 0, tf = va.get_size_woubt6_k$() - 1 | 0;
                if (X_ <= tf)
                    do {
                        var Xo = X_;
                        X_ = X_ + 1 | 0;
                        var Ss = va.get_c1px32_k$(Xo);
                        Yo[h(Xo, 3)] = Ss.a_1, ht(ea.get_c1px32_k$(Ss.a_1), ea.get_c1px32_k$(Ss.b_1), ea.get_c1px32_k$(Ss.c_1)) < 0 ? (Yo[h(Xo, 3) + 1 | 0] = Ss.b_1, Yo[h(Xo, 3) + 2 | 0] = Ss.c_1) : (Yo[h(Xo, 3) + 1 | 0] = Ss.c_1, Yo[h(Xo, 3) + 2 | 0] = Ss.b_1);
                    } while (X_ <= tf);
                return new mn(V1, Yo, qa, zt, Ja, ui);
            }
            function p1(t, a, _) {
                for (var c = _, k = 0, y = a.positions_1.length, x = new Float32Array(y); k < y;) {
                    var E = k;
                    x[E] = a.positions_1[E] * c, k = k + 1 | 0;
                }
                return a.copy$default_321fji_k$(x);
            }
            function qn(t, a, _, c, k) { k = k === z ? te() : k, this.mesh_1 = t, this.boundaries_1 = a, this.middle_1 = _, this.inner_1 = c, this.spines_1 = k; }
            l(qn).toString = function () { return "BandedMesh(mesh=" + this.mesh_1.toString() + ", boundaries=" + m(this.boundaries_1) + ", middle=" + m(this.middle_1) + ", inner=" + m(this.inner_1) + ", spines=" + m(this.spines_1) + ")"; }, l(qn).hashCode = function () { var t = this.mesh_1.hashCode(); return t = h(t, 31) + W(this.boundaries_1) | 0, t = h(t, 31) + W(this.middle_1) | 0, t = h(t, 31) + W(this.inner_1) | 0, t = h(t, 31) + W(this.spines_1) | 0, t; }, l(qn).equals = function (t) { return this === t ? !0 : !(!(t instanceof qn) || !this.mesh_1.equals(t.mesh_1) || !le(this.boundaries_1, t.boundaries_1) || !le(this.middle_1, t.middle_1) || !le(this.inner_1, t.inner_1) || !le(this.spines_1, t.spines_1)); };
            function s_(t, a, _, c) {
                c = c === z ? !1 : c;
                var k;
                e: {
                    var y;
                    if (We(a, ur) ? y = a.isEmpty_y1axqb_k$() : y = !1, y) {
                        k = !1;
                        break e;
                    }
                    for (var x = a.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                        var E = x.next_20eer_k$(), N;
                        r: {
                            var R;
                            if (We(_, ur) ? R = _.isEmpty_y1axqb_k$() : R = !1, R) {
                                N = !1;
                                break r;
                            }
                            for (var T = _.iterator_jk1svi_k$(); T.hasNext_bitz1p_k$();) {
                                var S = T.next_20eer_k$(), O;
                                if (!c)
                                    O = So(E, S);
                                else {
                                    var C = Ie(E), L;
                                    t: {
                                        var P;
                                        if (We(C, ur) ? P = C.isEmpty_y1axqb_k$() : P = !1, P) {
                                            L = !1;
                                            break t;
                                        }
                                        var Y = C.first_1, H = C.last_1;
                                        if (Y <= H)
                                            do {
                                                var F = Y;
                                                Y = Y + 1 | 0;
                                                var X = F, K = Ie(S), ee;
                                                a: {
                                                    var U;
                                                    if (We(K, ur) ? U = K.isEmpty_y1axqb_k$() : U = !1, U) {
                                                        ee = !1;
                                                        break a;
                                                    }
                                                    var Z = K.first_1, ne = K.last_1;
                                                    if (Z <= ne)
                                                        do {
                                                            var re = Z;
                                                            Z = Z + 1 | 0;
                                                            var he = re;
                                                            if (ha(E.get_c1px32_k$(X), E.get_c1px32_k$((X + 1 | 0) % E.get_size_woubt6_k$() | 0), S.get_c1px32_k$(he), S.get_c1px32_k$((he + 1 | 0) % S.get_size_woubt6_k$() | 0))) {
                                                                ee = !0;
                                                                break a;
                                                            }
                                                        } while (re !== ne);
                                                    ee = !1;
                                                }
                                                if (ee) {
                                                    L = !0;
                                                    break t;
                                                }
                                            } while (F !== H);
                                        L = !1;
                                    }
                                    O = L;
                                }
                                if (O) {
                                    N = !0;
                                    break r;
                                }
                            }
                            N = !1;
                        }
                        if (N) {
                            k = !0;
                            break e;
                        }
                    }
                    k = !1;
                }
                if (k)
                    return !0;
                var se, fe = Nn(a), ue;
                e: {
                    var ke;
                    if (We(fe, ur) ? ke = fe.isEmpty_y1axqb_k$() : ke = !1, ke) {
                        ue = !1;
                        break e;
                    }
                    for (var ge = fe.iterator_jk1svi_k$(); ge.hasNext_bitz1p_k$();) {
                        var we = ge.next_20eer_k$();
                        if (kh(we, _)) {
                            ue = !0;
                            break e;
                        }
                    }
                    ue = !1;
                }
                if (ue)
                    se = !0;
                else {
                    var Ae = Nn(_), $e;
                    e: {
                        var be;
                        if (We(Ae, ur) ? be = Ae.isEmpty_y1axqb_k$() : be = !1, be) {
                            $e = !1;
                            break e;
                        }
                        for (var me = Ae.iterator_jk1svi_k$(); me.hasNext_bitz1p_k$();) {
                            var Re = me.next_20eer_k$();
                            if (kh(Re, a)) {
                                $e = !0;
                                break e;
                            }
                        }
                        $e = !1;
                    }
                    se = $e;
                }
                return se;
            }
            function vh(t, a, _, c, k, y, x, E) {
                for (var N = D(ce(a, 10)), R = a.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var T = R.next_20eer_k$(), S = T.x_1;
                    N.add_utx5q5_k$(S);
                }
                for (var O = $i(N), C = D(ce(a, 10)), L = a.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var P = L.next_20eer_k$(), Y = P.y_1;
                    C.add_utx5q5_k$(Y);
                }
                for (var H = $i(C), F = 0, X = a.iterator_jk1svi_k$(); X.hasNext_bitz1p_k$();) {
                    var K = X.next_20eer_k$(), ee = F;
                    F = ee + (K.x_1 - O) * (K.x_1 - O);
                }
                for (var U = F, Z = 0, ne = a.iterator_jk1svi_k$(); ne.hasNext_bitz1p_k$();) {
                    var re = ne.next_20eer_k$(), he = Z;
                    Z = he + (re.y_1 - H) * (re.y_1 - H);
                }
                for (var se = Z, fe = 0, ue = a.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                    var ke = ue.next_20eer_k$(), ge = fe;
                    fe = ge + (ke.x_1 - O) * (ke.y_1 - H);
                }
                var we = fe, Ae = 2 * we, $e = U - se, be = Math.atan2(Ae, $e) * .5, me, Re = Math.sin(be);
                if (Math.abs(Re) < .08)
                    me = 0;
                else {
                    var Oe = Math.cos(be);
                    Math.abs(Oe) < .08 ? me = 3.141592653589793 * .5 : me = be;
                }
                for (var Me = me, Te = Math.cos(Me), Ne = Math.sin(Me), Se = D(ce(a, 10)), nr = a.iterator_jk1svi_k$(); nr.hasNext_bitz1p_k$();) {
                    var Le = nr.next_20eer_k$(), qe = new Fr(Le.x_1 * Te + Le.y_1 * Ne, -Le.x_1 * Ne + Le.y_1 * Te);
                    Se.add_utx5q5_k$(qe);
                }
                var ze = Se, He = ze.iterator_jk1svi_k$();
                if (!He.hasNext_bitz1p_k$())
                    throw lt();
                for (var Ye = He.next_20eer_k$().x_1; He.hasNext_bitz1p_k$();) {
                    var _r = He.next_20eer_k$().x_1, er = Ye;
                    Ye = Math.min(er, _r);
                }
                var rr = Ye, Ve = ze.iterator_jk1svi_k$();
                if (!Ve.hasNext_bitz1p_k$())
                    throw lt();
                for (var Xe = Ve.next_20eer_k$().x_1; Ve.hasNext_bitz1p_k$();) {
                    var Je = Ve.next_20eer_k$().x_1, Fe = Xe;
                    Xe = Math.max(Fe, Je);
                }
                var Be = Xe, sr = Be - rr, hr = Pn(a), tr = Math.abs(hr) / (2 * _t(sr, 1e-8));
                if (tr <= 0 || sr < tr * 7 || tr > c * .45)
                    return null;
                for (var lr = D(ce(ze, 10)), pr = ze.iterator_jk1svi_k$(); pr.hasNext_bitz1p_k$();) {
                    var fr = pr.next_20eer_k$(), dr = fr.x_1;
                    lr.add_utx5q5_k$(dr);
                }
                var ir = f(Ts(lr)), Mr = f1(ir), wr;
                e: {
                    var mr;
                    if (We(Mr, ur) ? mr = Mr.isEmpty_y1axqb_k$() : mr = !1, mr) {
                        wr = !1;
                        break e;
                    }
                    for (var kr = Mr.iterator_jk1svi_k$(); kr.hasNext_bitz1p_k$();) {
                        var yr = kr.next_20eer_k$(), xr = yr.component1_7eebsc_k$(), Cr = yr.component2_7eebsb_k$(), zr;
                        if (Cr - xr <= 1e-6)
                            zr = !1;
                        else {
                            var Nr = gh(ze, (xr + Cr) * .5), ar;
                            if (Nr.get_size_woubt6_k$() < 2 || (Nr.get_size_woubt6_k$() % 2 | 0) !== 0)
                                ar = !0;
                            else {
                                var Pr = v1(K_(1, $n(Nr)), 2), jr;
                                r: {
                                    var Lr;
                                    if (We(Pr, ur) ? Lr = Pr.isEmpty_y1axqb_k$() : Lr = !1, Lr) {
                                        jr = !1;
                                        break r;
                                    }
                                    var br = Pr.first_1, nt = Pr.last_1, gr = Pr.step_1;
                                    if (gr > 0 && br <= nt || gr < 0 && nt <= br)
                                        do {
                                            var et = br;
                                            br = br + gr | 0;
                                            var Er = et;
                                            if (Nr.get_c1px32_k$(Er + 1 | 0) - Nr.get_c1px32_k$(Er) > .75 * E) {
                                                jr = !0;
                                                break r;
                                            }
                                        } while (et !== nt);
                                    jr = !1;
                                }
                                ar = jr;
                            }
                            zr = ar;
                        }
                        if (zr) {
                            wr = !0;
                            break e;
                        }
                    }
                    wr = !1;
                }
                if (wr)
                    return null;
                var Rr = a.iterator_jk1svi_k$();
                if (!Rr.hasNext_bitz1p_k$())
                    throw lt();
                var it = Rr.next_20eer_k$(), Kr;
                e: {
                    var Jr = _.iterator_jk1svi_k$();
                    if (!Jr.hasNext_bitz1p_k$()) {
                        Kr = null;
                        break e;
                    }
                    for (var st = Jr.next_20eer_k$(), Xr = si(it, st), vt = Math.sqrt(Xr); Jr.hasNext_bitz1p_k$();) {
                        var ut = Jr.next_20eer_k$(), kt = si(it, ut), Ct = Math.sqrt(kt), xt = vt;
                        vt = Math.min(xt, Ct);
                    }
                    Kr = vt;
                }
                for (var ct = Kr, bt = ct ?? 1 / 0; Rr.hasNext_bitz1p_k$();) {
                    var wt = Rr.next_20eer_k$(), St;
                    e: {
                        var mt = _.iterator_jk1svi_k$();
                        if (!mt.hasNext_bitz1p_k$()) {
                            St = null;
                            break e;
                        }
                        for (var Ot = mt.next_20eer_k$(), At = si(wt, Ot), Tt = Math.sqrt(At); mt.hasNext_bitz1p_k$();) {
                            var gt = mt.next_20eer_k$(), fa = si(wt, gt), Dt = Math.sqrt(fa), Mt = Tt;
                            Tt = Math.min(Mt, Dt);
                        }
                        St = Tt;
                    }
                    var qt = St, Wt = qt ?? 1 / 0, Ht = bt;
                    bt = Math.min(Ht, Wt);
                }
                var aa = bt, $a = 6 * E, pa = c * .16, Ka = Math.min($a, pa), Oa = aa * .24, wa = Math.min(Ka, Oa) * k, yt = c * .5, Vt = 3 * E, na = (tr + wa * 2) * 1.25, Aa = Math.max(Vt, na), ea = Math.min(yt, Aa) * y, va = sr / ea, qa = Math.ceil(va), zt = xe(Or(qa), 2, 480), Ja = zt + 1 | 0, ui = D(Ja), ua = 0;
                if (ua < Ja)
                    do {
                        var En = ua;
                        ua = ua + 1 | 0;
                        var Xn = rr + sr * En / zt;
                        ui.add_utx5q5_k$(Xn);
                    } while (ua < Ja);
                var It = ui, ia = new Float64Array(It.get_size_woubt6_k$()), $t = new Float64Array(It.get_size_woubt6_k$()), Ta = 0, hn = It.get_size_woubt6_k$() - 1 | 0;
                if (Ta <= hn)
                    do {
                        var An = Ta;
                        Ta = Ta + 1 | 0;
                        var sa = gh(ze, It.get_c1px32_k$(An));
                        if (sa.isEmpty_y1axqb_k$())
                            return null;
                        ia[An] = Nn(sa), $t[An] = Fs(sa);
                    } while (Ta <= hn);
                var Za = 0;
                if (Za < zt)
                    do {
                        var Kt = Za;
                        Za = Za + 1 | 0;
                        var Li = 0, xs = 0, Ma = ze.iterator_jk1svi_k$();
                        e: for (; Ma.hasNext_bitz1p_k$();) {
                            var ln = Ma.next_20eer_k$();
                            if (ln.x_1 < It.get_c1px32_k$(Kt) || ln.x_1 > It.get_c1px32_k$(Kt + 1 | 0))
                                continue e;
                            var za = (ln.x_1 - It.get_c1px32_k$(Kt)) / (It.get_c1px32_k$(Kt + 1 | 0) - It.get_c1px32_k$(Kt)), bs = Li, Qa = ia[Kt] * (1 - za) + ia[Kt + 1 | 0] * za - ln.y_1;
                            Li = Math.max(bs, Qa);
                            var e = xs, r = ln.y_1 - $t[Kt] * (1 - za) - $t[Kt + 1 | 0] * za;
                            xs = Math.max(e, r);
                        }
                        ia[Kt] = ia[Kt] - Li;
                        var v = Kt + 1 | 0;
                        ia[v] = ia[v] - Li, $t[Kt] = $t[Kt] + xs;
                        var b = Kt + 1 | 0;
                        $t[b] = $t[b] + xs;
                    } while (Za < zt);
                var j = ae(), q = 0, ie = It.get_size_woubt6_k$() - 1 | 0;
                if (q <= ie)
                    do {
                        var pe = q;
                        q = q + 1 | 0;
                        for (var je = (ia[pe] + $t[pe]) * .5, De = ($t[pe] - ia[pe]) * .5 + wa, or = .25 * E, vr = Math.max(De, or), Ze = jt([-1, 1]).iterator_jk1svi_k$(); Ze.hasNext_bitz1p_k$();) {
                            var Sr = Ze.next_20eer_k$(), Jt = je + vr * Sr, fn = Ur(new Fr(It.get_c1px32_k$(pe) * Te - Jt * Ne, It.get_c1px32_k$(pe) * Ne + Jt * Te));
                            j.add_utx5q5_k$(fn);
                        }
                    } while (q <= ie);
                var ma = ae(), vn = 0;
                if (vn < zt)
                    do {
                        var ci = vn;
                        vn = vn + 1 | 0;
                        var ya = h(ci, 2), un = ya + 2 | 0, Mn = un + 1 | 0, zn = ya + 1 | 0;
                        if ((ci % 2 | 0) === 0) {
                            var cn = new ft(ya, un, Mn);
                            ma.add_utx5q5_k$(cn);
                            var di = new ft(ya, Mn, zn);
                            ma.add_utx5q5_k$(di);
                        }
                        else {
                            var Pi = new ft(ya, un, zn);
                            ma.add_utx5q5_k$(Pi);
                            var Bn = new ft(un, Mn, zn);
                            ma.add_utx5q5_k$(Bn);
                        }
                    } while (vn < zt);
                var dn;
                e: {
                    var Wn;
                    if (We(ma, ur) ? Wn = ma.isEmpty_y1axqb_k$() : Wn = !1, Wn) {
                        dn = !1;
                        break e;
                    }
                    for (var oo = ma.iterator_jk1svi_k$(); oo.hasNext_bitz1p_k$();) {
                        var Is = oo.next_20eer_k$();
                        if (ht(j.get_c1px32_k$(Is.a_1), j.get_c1px32_k$(Is.b_1), j.get_c1px32_k$(Is.c_1)) <= 1e-5) {
                            dn = !0;
                            break e;
                        }
                    }
                    dn = !1;
                }
                if (dn)
                    return null;
                var _o = Ie(It), ho = D(ce(_o, 10)), ki = _o.first_1, Es = _o.last_1;
                if (ki <= Es)
                    do {
                        var Di = ki;
                        ki = ki + 1 | 0;
                        var lo = Di, To = h(lo, 2);
                        ho.add_utx5q5_k$(To);
                    } while (Di !== Es);
                var Gn = ho, gi = u1(Ie(It)), Hi = D(ce(gi, 10)), Un = gi.first_1, As = gi.last_1, fo = gi.step_1;
                if (fo > 0 && Un <= As || fo < 0 && As <= Un)
                    do {
                        var vo = Un;
                        Un = Un + fo | 0;
                        var uo = vo, Fo = h(uo, 2) + 1 | 0;
                        Hi.add_utx5q5_k$(Fo);
                    } while (vo !== As);
                for (var kn = Ls(Ar(Gn, Hi)), co = D(kn.length), Ms = 0, P_ = kn.length; Ms < P_;) {
                    var D_ = kn[Ms];
                    Ms = Ms + 1 | 0;
                    var Lo = j.get_c1px32_k$(D_);
                    co.add_utx5q5_k$(Lo);
                }
                if (!ni(Dr(co)))
                    return null;
                if (x) {
                    var zs = J_(kn), Ns = D(ce(zs, 10)), js = zs.first_1, Rs = zs.last_1;
                    if (js <= Rs)
                        do {
                            var Yi = js;
                            js = js + 1 | 0;
                            var Cs = Yi, Po = ta(kn[Cs], kn[(Cs + 1 | 0) % kn.length | 0]);
                            Ns.add_utx5q5_k$(Po);
                        } while (Yi !== Rs);
                    var Do = Qo(Ns), Ho = j.get_size_woubt6_k$();
                    if (!l_(t, j, ma, Do, Lt(Ho)))
                        return null;
                }
                return new qn(new yn(j, ma), Dr(kn), te(), te());
            }
            function o_(t, a) {
                var _ = a.length / 2 | 0, c = D(_), k = 0;
                if (k < _)
                    do {
                        var y = k;
                        k = k + 1 | 0;
                        var x = new Fr(a[h(y, 2)], a[h(y, 2) + 1 | 0]);
                        c.add_utx5q5_k$(x);
                    } while (k < _);
                return c;
            }
            function w1(t, a, _, c) {
                var k = Ie(a), y = D(ce(k, 10)), x = k.first_1, E = k.last_1;
                if (x <= E)
                    do {
                        var N = x;
                        x = x + 1 | 0;
                        for (var R = N, T = a.get_c1px32_k$(((R + a.get_size_woubt6_k$() | 0) - 1 | 0) % a.get_size_woubt6_k$() | 0), S = a.get_c1px32_k$(R), O = a.get_c1px32_k$((R + 1 | 0) % a.get_size_woubt6_k$() | 0), C = _t(Yr(T, S), 1e-8), L = _t(Yr(S, O), 1e-8), P = -(S.y_1 - T.y_1) / C - (O.y_1 - S.y_1) / L, Y = (S.x_1 - T.x_1) / C + (O.x_1 - S.x_1) / L, H = o(P, Y), F = _t(H, 1e-8), X = ae(), K = c.iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                            var ee = K.next_20eer_k$();
                            ee !== a && X.add_utx5q5_k$(ee);
                        }
                        var U;
                        e: {
                            var Z = X.iterator_jk1svi_k$();
                            if (!Z.hasNext_bitz1p_k$()) {
                                U = null;
                                break e;
                            }
                            for (var ne = Z.next_20eer_k$(), re = si(S, ne), he = Math.sqrt(re); Z.hasNext_bitz1p_k$();) {
                                var se = Z.next_20eer_k$(), fe = si(S, se), ue = Math.sqrt(fe), ke = he;
                                he = Math.min(ke, ue);
                            }
                            U = he;
                        }
                        var ge = U, we = ge ?? 1 / 0, Ae = Math.min(C, L), $e = Math.min(Ae, we) * .3, be = da(_, -$e, $e), me = Ur(new Fr(S.x_1 + P / F * be, S.y_1 + Y / F * be));
                        y.add_utx5q5_k$(me);
                    } while (N !== E);
                return y;
            }
            function uh(t, a, _, c, k, y, x) {
                var E = y * c, N;
                if (E > 1e-4) {
                    for (var R = D(ce(a, 10)), T = a.iterator_jk1svi_k$(); T.hasNext_bitz1p_k$();) {
                        var S = T.next_20eer_k$(), O = w1(rt, S, -E, Ar(a, k));
                        R.add_utx5q5_k$(O);
                    }
                    N = R;
                }
                else
                    N = a;
                var C = N;
                if (!ni(C))
                    return null;
                var L = Ao(t, C, _, x), P;
                if (L == null)
                    return null;
                P = L;
                for (var Y = P, H = { _v: 0 }, F = D(ce(C, 10)), X = C.iterator_jk1svi_k$(); X.hasNext_bitz1p_k$();) {
                    for (var K = X.next_20eer_k$(), ee = 0, U = K.get_size_woubt6_k$(), Z = new Int32Array(U); ee < U;) {
                        var ne = ee;
                        Z[ne] = H._v + ne | 0, ee = ee + 1 | 0;
                    }
                    H._v = H._v + K.get_size_woubt6_k$() | 0, F.add_utx5q5_k$(Z);
                }
                var re = F;
                return new qn(Y, re, te(), te());
            }
            function m1(t, a, _, c, k, y) {
                var x = Ia.build_hz8kn9_k$(a.interleaved_1, k, c, y), E;
                if (x == null)
                    return null;
                E = x;
                for (var N = E, R = Ia.rowStaggered_et5rm9_k$(k), T = D(ce(N, 10)), S = N.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                    var O = S.next_20eer_k$(), C = Fs(O);
                    T.add_utx5q5_k$(C);
                }
                var L = Ao(t, T, _, !1), P;
                if (L == null)
                    return null;
                P = L;
                for (var Y = P, H = pn(Y.points_1), F = pn(Y.triangles_1), X = { _v: 0 }, K = D(ce(N, 10)), ee = N.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                    for (var U = ee.next_20eer_k$(), Z = 0, ne = Fs(U).get_size_woubt6_k$(), re = new Int32Array(ne); Z < ne;) {
                        var he = Z;
                        re[he] = X._v + he | 0, Z = Z + 1 | 0;
                    }
                    X._v = X._v + re.length | 0, K.add_utx5q5_k$(re);
                }
                for (var se = K, fe = D(ce(N, 10)), ue = 0, ke = N.iterator_jk1svi_k$(); ke.hasNext_bitz1p_k$();) {
                    var ge = ke.next_20eer_k$(), we = ue;
                    ue = we + 1 | 0;
                    var Ae = Ue(we), $e = Ie(ge), be = D(ce($e, 10)), me = $e.first_1, Re = $e.last_1;
                    if (me <= Re)
                        do {
                            var Oe = me;
                            me = me + 1 | 0;
                            var Me = Oe, Te;
                            if (Me === $n(ge))
                                Te = se.get_c1px32_k$(Ae);
                            else {
                                for (var Ne = 0, Se = ge.get_c1px32_k$(Me).get_size_woubt6_k$(), nr = new Int32Array(Se); Ne < Se;) {
                                    var Le = Ne;
                                    H.add_utx5q5_k$(ge.get_c1px32_k$(Me).get_c1px32_k$(Le)), nr[Le] = $n(H), Ne = Ne + 1 | 0;
                                }
                                Te = nr;
                            }
                            var qe = Te;
                            be.add_utx5q5_k$(qe);
                        } while (Oe !== Re);
                    fe.add_utx5q5_k$(be);
                }
                for (var ze = fe, He = ze.iterator_jk1svi_k$(); He.hasNext_bitz1p_k$();) {
                    var Ye = He.next_20eer_k$(), _r = Ia.stripTriangles_rmzodi_k$(Ye, R);
                    Wr(F, _r);
                }
                var er;
                e: {
                    var rr;
                    if (We(F, ur) ? rr = F.isEmpty_y1axqb_k$() : rr = !1, rr) {
                        er = !1;
                        break e;
                    }
                    for (var Ve = F.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                        var Xe = Ve.next_20eer_k$(), Je = ht(H.get_c1px32_k$(Xe.a_1), H.get_c1px32_k$(Xe.b_1), H.get_c1px32_k$(Xe.c_1));
                        if (Math.abs(Je) <= 1e-8) {
                            er = !0;
                            break e;
                        }
                    }
                    er = !1;
                }
                if (er)
                    return null;
                for (var Fe = D(ce(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                    var sr = Be.next_20eer_k$(), hr = Nn(sr);
                    Fe.add_utx5q5_k$(hr);
                }
                for (var tr = Fe, lr = ae(), pr = F.iterator_jk1svi_k$(); pr.hasNext_bitz1p_k$();) {
                    var fr = pr.next_20eer_k$(), dr = Pt(fr);
                    Wr(lr, dr);
                }
                for (var ir = new _a(lr), Mr = Vo(ir), wr = ae(), mr = tr.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                    var kr = mr.next_20eer_k$(), yr = J_(kr), xr = D(ce(yr, 10)), Cr = yr.first_1, zr = yr.last_1;
                    if (Cr <= zr)
                        do {
                            var Nr = Cr;
                            Cr = Cr + 1 | 0;
                            var ar = Nr, Pr = ta(kr[ar], kr[(ar + 1 | 0) % kr.length | 0]);
                            xr.add_utx5q5_k$(Pr);
                        } while (Nr !== zr);
                    var jr = xr;
                    Wr(wr, jr);
                }
                var Lr = Qo(wr), br;
                e: {
                    if (Mr.isEmpty_y1axqb_k$()) {
                        br = !1;
                        break e;
                    }
                    for (var nt = Mr.get_entries_p20ztl_k$().iterator_jk1svi_k$(); nt.hasNext_bitz1p_k$();) {
                        var gr = nt.next_20eer_k$(), et = gr.get_key_18j28a_k$(), Er = gr.get_value_j01efc_k$();
                        if (Er !== (Lr.contains_aljjnj_k$(et) ? 1 : 2)) {
                            br = !0;
                            break e;
                        }
                    }
                    br = !1;
                }
                if (br)
                    return null;
                var Rr;
                if (k.equals(Ch())) {
                    for (var it = D(ce(ze, 10)), Kr = ze.iterator_jk1svi_k$(); Kr.hasNext_bitz1p_k$();) {
                        var Jr = Kr.next_20eer_k$(), st = Jr.get_c1px32_k$(1);
                        it.add_utx5q5_k$(st);
                    }
                    Rr = it;
                }
                else
                    Rr = te();
                var Xr = Rr;
                return new qn(new yn(H, F), tr, Xr, se);
            }
            function Ao(t, a, _, c) { var k; return _ instanceof On ? k = as(t, a, _.points_1, _.spacing_1, c, z, _.unit_1) : _ instanceof an ? k = ni(a) ? as(t, a, c_(t, a, _.parameters_1, _.spacing_1, _.unit_1), _.spacing_1, c, z, _.unit_1) : null : _ instanceof Gt ? k = Gr(t, a, _, c) : Br(), k; }
            function Gr(t, a, _, c) {
                if (!ni(a))
                    return null;
                for (var k = Vr.layout_wrt6m0_k$(_.kind_1, a, _.spacing_1, _.options_1), y = _.options_1.edgeRatio_1, x = Math.ceil(y), E = Or(x) + 2 | 0, N = Math.max(4, E), R = ae(), T = a.iterator_jk1svi_k$(); T.hasNext_bitz1p_k$();) {
                    var S = T.next_20eer_k$(), O = Ie(S), C = D(ce(O, 10)), L = O.first_1, P = O.last_1;
                    if (L <= P)
                        do {
                            var Y = L;
                            L = L + 1 | 0;
                            var H = Y, F = Yr(S.get_c1px32_k$(H), S.get_c1px32_k$((H + 1 | 0) % S.get_size_woubt6_k$() | 0));
                            C.add_utx5q5_k$(F);
                        } while (Y !== P);
                    var X = C;
                    Wr(R, X);
                }
                var K = f(R), ee = K.get_c1px32_k$(K.get_size_woubt6_k$() / 2 | 0);
                if (k == null)
                    return Gs(a, k, _, c);
                for (var U = 0, Z = a.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                    var ne = Z.next_20eer_k$(), re = U;
                    U = re + ne.get_size_woubt6_k$() | 0;
                }
                for (var he = U, se = pn(k.points_1), fe = pn(k.triangles_1), ue = k.regions_1.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                    for (var ke = ue.next_20eer_k$(), ge = ke.loops_1, we = D(ce(ge, 10)), Ae = ge.iterator_jk1svi_k$(); Ae.hasNext_bitz1p_k$();) {
                        for (var $e = Ae.next_20eer_k$(), be = D($e.length), me = 0, Re = $e.length; me < Re;) {
                            var Oe = $e[me];
                            me = me + 1 | 0;
                            var Me = se.get_c1px32_k$(Oe);
                            be.add_utx5q5_k$(Me);
                        }
                        we.add_utx5q5_k$(be);
                    }
                    for (var Te = we, Ne = ke.loops_1, Se = ae(), nr = Ne.iterator_jk1svi_k$(); nr.hasNext_bitz1p_k$();) {
                        var Le = nr.next_20eer_k$(), qe = Z_(Le);
                        Wr(Se, qe);
                    }
                    for (var ze = Se, He = D(ce(ze, 10)), Ye = ze.iterator_jk1svi_k$(); Ye.hasNext_bitz1p_k$();) {
                        var _r = Ye.next_20eer_k$(), er = c && _r < he;
                        He.add_utx5q5_k$(er);
                    }
                    var rr = Q_(He), Ve = ke.candidates_1, Xe = Ve, Je;
                    e: {
                        for (var Fe = 0, Be = rr.length; Fe < Be;) {
                            var sr = rr[Fe];
                            if (Fe = Fe + 1 | 0, sr) {
                                Je = !0;
                                break e;
                            }
                        }
                        Je = !1;
                    }
                    var hr = as(t, Te, Xe, ke.spacing_1, Je, rr, _.unit_1), tr;
                    if (hr == null)
                        return Gs(a, k, _, c);
                    tr = hr;
                    var lr = tr, pr = 0;
                    if (pr < 3)
                        e: do {
                            pr = pr + 1 | 0;
                            var fr = lr, dr = ke.spacing_1 * .8660254037844386, ir = y1(t, fr, N, dr, ee, Pe(ze, he));
                            if (ir.isEmpty_y1axqb_k$())
                                break e;
                            Ve = Ar(Ve, ir);
                            var Mr = Ve, wr;
                            r: {
                                for (var mr = 0, kr = rr.length; mr < kr;) {
                                    var yr = rr[mr];
                                    if (mr = mr + 1 | 0, yr) {
                                        wr = !0;
                                        break r;
                                    }
                                }
                                wr = !1;
                            }
                            var xr = as(t, Te, Mr, ke.spacing_1, wr, rr, _.unit_1), Cr;
                            if (xr == null)
                                break e;
                            Cr = xr, lr = Cr;
                        } while (pr < 3);
                    for (var zr = new Int32Array(lr.points_1.get_size_woubt6_k$()), Nr = 0, ar = ke.loops_1.iterator_jk1svi_k$(); ar.hasNext_bitz1p_k$();)
                        for (var Pr = ar.next_20eer_k$(), jr = 0, Lr = Pr.length; jr < Lr;) {
                            var br = Pr[jr];
                            jr = jr + 1 | 0;
                            var nt = Nr;
                            Nr = nt + 1 | 0, zr[nt] = br;
                        }
                    var gr = Nr, et = lr.points_1.get_size_woubt6_k$();
                    if (gr < et)
                        do {
                            var Er = gr;
                            gr = gr + 1 | 0;
                            var Rr = lr.points_1.get_c1px32_k$(Er);
                            se.add_utx5q5_k$(Rr), zr[Er] = $n(se);
                        } while (gr < et);
                    for (var it = lr.triangles_1, Kr = D(ce(it, 10)), Jr = it.iterator_jk1svi_k$(); Jr.hasNext_bitz1p_k$();) {
                        var st = Jr.next_20eer_k$(), Xr = new ft(zr[st.a_1], zr[st.b_1], zr[st.c_1]);
                        Kr.add_utx5q5_k$(Xr);
                    }
                    Wr(fe, Kr);
                }
                var vt;
                e: {
                    var ut;
                    if (We(fe, ur) ? ut = fe.isEmpty_y1axqb_k$() : ut = !1, ut) {
                        vt = !1;
                        break e;
                    }
                    for (var kt = fe.iterator_jk1svi_k$(); kt.hasNext_bitz1p_k$();) {
                        var Ct = kt.next_20eer_k$(), xt = ht(se.get_c1px32_k$(Ct.a_1), se.get_c1px32_k$(Ct.b_1), se.get_c1px32_k$(Ct.c_1));
                        if (Math.abs(xt) <= 1e-8) {
                            vt = !0;
                            break e;
                        }
                    }
                    vt = !1;
                }
                if (vt)
                    return Gs(a, k, _, c);
                for (var ct = 0, bt = Ps(), wt = a.iterator_jk1svi_k$(); wt.hasNext_bitz1p_k$();) {
                    var St = wt.next_20eer_k$(), mt = 0, Ot = St.get_size_woubt6_k$() - 1 | 0;
                    if (mt <= Ot)
                        do {
                            var At = mt;
                            mt = mt + 1 | 0;
                            var Tt = ta(ct + At | 0, ct + ((At + 1 | 0) % St.get_size_woubt6_k$() | 0) | 0);
                            bt.add_utx5q5_k$(Tt);
                        } while (mt <= Ot);
                    ct = ct + St.get_size_woubt6_k$() | 0;
                }
                for (var gt = ae(), fa = fe.iterator_jk1svi_k$(); fa.hasNext_bitz1p_k$();) {
                    var Dt = fa.next_20eer_k$(), Mt = Pt(Dt);
                    Wr(gt, Mt);
                }
                var qt = new xi(gt), Wt = Vo(qt), Ht, aa;
                e: {
                    if (Wt.isEmpty_y1axqb_k$()) {
                        aa = !1;
                        break e;
                    }
                    for (var $a = Wt.get_entries_p20ztl_k$().iterator_jk1svi_k$(); $a.hasNext_bitz1p_k$();) {
                        var pa = $a.next_20eer_k$(), Ka = pa.get_key_18j28a_k$(), Oa = pa.get_value_j01efc_k$();
                        if (Oa !== (bt.contains_aljjnj_k$(Ka) ? 1 : 2)) {
                            aa = !0;
                            break e;
                        }
                    }
                    aa = !1;
                }
                if (aa)
                    Ht = !0;
                else {
                    var wa;
                    e: {
                        var yt;
                        if (We(bt, ur) ? yt = bt.isEmpty_y1axqb_k$() : yt = !1, yt) {
                            wa = !1;
                            break e;
                        }
                        for (var Vt = bt.iterator_jk1svi_k$(); Vt.hasNext_bitz1p_k$();) {
                            var na = Vt.next_20eer_k$();
                            if (!(We(Wt, d1) ? Wt : c1()).containsKey_aw81wo_k$(na)) {
                                wa = !0;
                                break e;
                            }
                        }
                        wa = !1;
                    }
                    Ht = wa;
                }
                return Ht || ((se.get_size_woubt6_k$() - Wt.get_size_woubt6_k$() | 0) + fe.get_size_woubt6_k$() | 0) !== (2 - a.get_size_woubt6_k$() | 0) ? Gs(a, k, _, c) : new yn(se, fe);
            }
            function y1(t, a, _, c, k, y) {
                for (var x = wn(), E = a.triangles_1.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();)
                    for (var N = E.next_20eer_k$(), R = new Int32Array([N.a_1, N.b_1, N.c_1]), T = 0, S = R.length; T < S;) {
                        var O = R[T];
                        T = T + 1 | 0;
                        var C = x.get_wei43m_k$(O), L;
                        if (C == null) {
                            var P = po();
                            x.put_4fpzoq_k$(O, P), L = P;
                        }
                        else
                            L = C;
                        var Y = L, H = jt([N.a_1, N.b_1, N.c_1]);
                        Wr(Y, H);
                    }
                for (var F = ae(), X = x.get_entries_p20ztl_k$().iterator_jk1svi_k$(); X.hasNext_bitz1p_k$();) {
                    var K = X.next_20eer_k$(), ee;
                    e: {
                        var U = K.get_key_18j28a_k$(), Z = K.get_value_j01efc_k$();
                        if (y(U)) {
                            ee = null;
                            break e;
                        }
                        for (var ne = ae(), re = Z.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                            var he = re.next_20eer_k$();
                            y(he) && ne.add_utx5q5_k$(he);
                        }
                        var se = ne;
                        if (se.get_size_woubt6_k$() <= _) {
                            ee = null;
                            break e;
                        }
                        for (var fe = 0, ue = se.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                            var ke = ue.next_20eer_k$(), ge = fe;
                            fe = ge + a.points_1.get_c1px32_k$(ke).x_1;
                        }
                        for (var we = fe / se.get_size_woubt6_k$(), Ae = 0, $e = se.iterator_jk1svi_k$(); $e.hasNext_bitz1p_k$();) {
                            var be = $e.next_20eer_k$(), me = Ae;
                            Ae = me + a.points_1.get_c1px32_k$(be).y_1;
                        }
                        var Re = Ae, Oe = new Fr(we, Re / se.get_size_woubt6_k$()), Me = Yr(Oe, a.points_1.get_c1px32_k$(U)), Te = Me * .5, Ne = Math.min(c, Te);
                        if (Ne < k) {
                            ee = null;
                            break e;
                        }
                        ee = Rt(Oe, a.points_1.get_c1px32_k$(U), Ne / Me);
                    }
                    var Se = ee;
                    Se == null || F.add_utx5q5_k$(Se);
                }
                return F;
            }
            function x1(t, a) {
                for (var _ = jn(a), c = 0, k = D(ce(a, 10)), y = a.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                    var x = y.next_20eer_k$(), E = x.get_size_woubt6_k$(), N = D(E), R = 0;
                    if (R < E)
                        do {
                            var T = R;
                            R = R + 1 | 0;
                            var S = c + T | 0;
                            N.add_utx5q5_k$(S);
                        } while (R < E);
                    c = c + x.get_size_woubt6_k$() | 0, k.add_utx5q5_k$(N);
                }
                for (var O = k, C = pn(Nn(O)), L = Ki(O, 1), P = z1(_), Y = new I(P), H = V_(L, Y).iterator_jk1svi_k$(); H.hasNext_bitz1p_k$();) {
                    var F = H.next_20eer_k$(), X;
                    e: {
                        var K = F.iterator_jk1svi_k$();
                        if (!K.hasNext_bitz1p_k$())
                            throw lt();
                        var ee = K.next_20eer_k$();
                        if (!K.hasNext_bitz1p_k$()) {
                            X = ee;
                            break e;
                        }
                        var U = ee, Z = _.get_c1px32_k$(U).x_1;
                        do {
                            var ne = K.next_20eer_k$(), re = _.get_c1px32_k$(ne).x_1;
                            Ce(Z, re) < 0 && (ee = ne, Z = re);
                        } while (K.hasNext_bitz1p_k$());
                        X = ee;
                    }
                    var he = X, se = _.get_c1px32_k$(he), fe = Ts(C), ue = N1(se, _), ke = new I(ue), ge = V_(fe, ke), we;
                    e: {
                        for (var Ae = ge.iterator_jk1svi_k$(); Ae.hasNext_bitz1p_k$();) {
                            var $e = Ae.next_20eer_k$(), be = _.get_c1px32_k$($e), me;
                            if (Ai(Rt(se, be, .5), a)) {
                                var Re = Ar(O, Dr(C)), Oe;
                                r: {
                                    var Me;
                                    if (We(Re, ur) ? Me = Re.isEmpty_y1axqb_k$() : Me = !1, Me) {
                                        Oe = !0;
                                        break r;
                                    }
                                    for (var Te = Re.iterator_jk1svi_k$(); Te.hasNext_bitz1p_k$();) {
                                        var Ne = Te.next_20eer_k$(), Se = Ie(Ne), nr;
                                        t: {
                                            var Le;
                                            if (We(Se, ur) ? Le = Se.isEmpty_y1axqb_k$() : Le = !1, Le) {
                                                nr = !0;
                                                break t;
                                            }
                                            var qe = Se.first_1, ze = Se.last_1;
                                            if (qe <= ze)
                                                do {
                                                    var He = qe;
                                                    qe = qe + 1 | 0;
                                                    var Ye = He, _r = Ne.get_c1px32_k$(Ye), er = Ne.get_c1px32_k$((Ye + 1 | 0) % Ne.get_size_woubt6_k$() | 0);
                                                    if (!(!ha(se, be, _.get_c1px32_k$(_r), _.get_c1px32_k$(er)) && (_r === he || _r === $e || !ii(_.get_c1px32_k$(_r), se, be)) && (er === he || er === $e || !ii(_.get_c1px32_k$(er), se, be)))) {
                                                        nr = !1;
                                                        break t;
                                                    }
                                                } while (He !== ze);
                                            nr = !0;
                                        }
                                        if (!nr) {
                                            Oe = !1;
                                            break r;
                                        }
                                    }
                                    Oe = !0;
                                }
                                me = Oe;
                            }
                            else
                                me = !1;
                            if (me) {
                                we = $e;
                                break e;
                            }
                        }
                        we = null;
                    }
                    var rr = we, Ve;
                    if (rr == null)
                        return null;
                    Ve = rr;
                    var Xe = Ve, Je = C.indexOf_si1fv9_k$(Xe), Fe = F.indexOf_si1fv9_k$(he), Be = F.get_size_woubt6_k$(), sr = D(Be), hr = 0;
                    if (hr < Be)
                        do {
                            var tr = hr;
                            hr = hr + 1 | 0;
                            var lr = F.get_c1px32_k$((Fe + tr | 0) % F.get_size_woubt6_k$() | 0);
                            sr.add_utx5q5_k$(lr);
                        } while (hr < Be);
                    var pr = Ar(sr, jt([he, Xe]));
                    C.addAll_h0epyi_k$(Je + 1 | 0, pr);
                }
                return C;
            }
            function b1(t, a, _, c) {
                var k = a.length / 2 | 0, y = D(k), x = 0;
                if (x < k)
                    do {
                        var E = x;
                        x = x + 1 | 0;
                        var N = new Fr(a[h(E, 2)], a[h(E, 2) + 1 | 0]);
                        y.add_utx5q5_k$(N);
                    } while (x < k);
                var R = y, T = 0;
                if (T < 2)
                    do
                        T = T + 1 | 0, R = I1(rt, R);
                    while (T < 2);
                for (var S = new Float64Array([1, .55, .25, 0]), O = 0, C = S.length; O < C;) {
                    var L = S[O];
                    O = O + 1 | 0;
                    var P = Bs(t, R, _, L, c), Y = Ie(P), H;
                    e: {
                        var F;
                        if (We(Y, ur) ? F = Y.isEmpty_y1axqb_k$() : F = !1, F) {
                            H = !1;
                            break e;
                        }
                        var X = Y.first_1, K = Y.last_1;
                        if (X <= K)
                            do {
                                var ee = X;
                                X = X + 1 | 0;
                                var U = ee;
                                if (Yr(P.get_c1px32_k$(U), P.get_c1px32_k$((U + 1 | 0) % P.get_size_woubt6_k$() | 0)) < .075) {
                                    H = !0;
                                    break e;
                                }
                            } while (ee !== K);
                        H = !1;
                    }
                    var Z = H;
                    if (P.get_size_woubt6_k$() >= 6 && !Z && !E_(P))
                        return P;
                }
                return Ia.interleave_sjs30i_k$(o_(t, a));
            }
            function I1(t, a) {
                if (a.get_size_woubt6_k$() < 3)
                    return a;
                var _ = a.get_size_woubt6_k$(), c = D(_), k = 0;
                if (k < _)
                    do {
                        var y = k;
                        k = k + 1 | 0;
                        var x = a.get_c1px32_k$(((y - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), E = a.get_c1px32_k$(y), N = a.get_c1px32_k$((y + 1 | 0) % a.get_size_woubt6_k$() | 0), R = E.x_1 - x.x_1, T = E.y_1 - x.y_1, S = N.x_1 - E.x_1, O = N.y_1 - E.y_1, C = o(R, T), L = _t(C, 1e-8), P = o(S, O), Y = _t(P, 1e-8), H = da((R * S + T * O) / (L * Y), -1, 1), F = Math.acos(H) / 3.141592653589793, X = (x.x_1 + E.x_1 * 2 + N.x_1) * .25, K = (x.y_1 + E.y_1 * 2 + N.y_1) * .25, ee = X - E.x_1, U = K - E.y_1, Z = o(ee, U), ne = .55 * (1 - F * .62), re;
                        Z > ne && Z > 1e-8 ? re = ne / Z : re = 1;
                        var he = re, se = new Fr(E.x_1 + ee * he, E.y_1 + U * he);
                        c.add_utx5q5_k$(se);
                    } while (k < _);
                return c;
            }
            function Bs(t, a, _, c, k) {
                if (a.get_size_woubt6_k$() < 3)
                    return te();
                var y = a.get_size_woubt6_k$(), x = D(y), E = 0;
                if (E < y)
                    do {
                        var N = E;
                        E = E + 1 | 0;
                        var R = a.get_c1px32_k$(((N - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), T = a.get_c1px32_k$((N + 1 | 0) % a.get_size_woubt6_k$() | 0), S = T.x_1 - R.x_1, O = T.y_1 - R.y_1, C = o(S, O), L = _t(C, 1e-8), P = new Fr((T.x_1 - R.x_1) / L, (T.y_1 - R.y_1) / L);
                        x.add_utx5q5_k$(P);
                    } while (E < y);
                for (var Y = x, H = 0, F = a.get_size_woubt6_k$(), X = new Float64Array(F); H < F;) {
                    var K = H, ee = a.get_c1px32_k$(((K - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), U = a.get_c1px32_k$(K), Z = a.get_c1px32_k$((K + 1 | 0) % a.get_size_woubt6_k$() | 0), ne = U.x_1 - ee.x_1, re = U.y_1 - ee.y_1, he = Z.x_1 - U.x_1, se = Z.y_1 - U.y_1, fe = o(ne, re), ue = _t(fe, 1e-8), ke = o(he, se), ge = _t(ke, 1e-8), we = da((ne * he + re * se) / (ue * ge), -1, 1), Ae = Math.acos(we), $e = Ae / 3.141592653589793;
                    X[K] = Math.min(ue, ge) * .24 * (1 - $e * .8) * c, H = H + 1 | 0;
                }
                for (var be = X, me = 10 * k, Re = 3.5 * k, Oe = _ * .14, Me = Math.max(Re, Oe), Te = Math.min(me, Me), Ne = 0, Se = a.get_size_woubt6_k$(), nr = new Float64Array(Se); Ne < Se;) {
                    var Le = Ne;
                    nr[Le] = ch(rt, a, Le, Te), Ne = Ne + 1 | 0;
                }
                for (var qe = nr, ze = 0, He = a.get_size_woubt6_k$(), Ye = Ji(He); ze < He;) {
                    var _r = ze;
                    Ye[_r] = qe[_r] >= 1.2, ze = ze + 1 | 0;
                }
                var er = Ye, rr = a.get_size_woubt6_k$(), Ve = D(rr), Xe = 0;
                if (Xe < rr)
                    do {
                        var Je = Xe;
                        Xe = Xe + 1 | 0;
                        var Fe = (Je + 1 | 0) % a.get_size_woubt6_k$() | 0, Be = a.get_c1px32_k$(Fe).x_1 - a.get_c1px32_k$(Je).x_1, sr = a.get_c1px32_k$(Fe).y_1 - a.get_c1px32_k$(Je).y_1, hr = o(Be, sr), tr = be[Je], lr = hr / 3, pr = Math.min(tr, lr), fr = be[Fe], dr = hr / 3, ir = Math.min(fr, dr), Mr = er[Je] ? ss(a.get_c1px32_k$(Je), a.get_c1px32_k$(Fe)) : Y.get_c1px32_k$(Je), wr = er[Fe] ? ss(a.get_c1px32_k$(Je), a.get_c1px32_k$(Fe)) : Y.get_c1px32_k$(Fe), mr = new ts(a.get_c1px32_k$(Je), new Fr(a.get_c1px32_k$(Je).x_1 + Mr.x_1 * pr, a.get_c1px32_k$(Je).y_1 + Mr.y_1 * pr), new Fr(a.get_c1px32_k$(Fe).x_1 - wr.x_1 * ir, a.get_c1px32_k$(Fe).y_1 - wr.y_1 * ir), a.get_c1px32_k$(Fe));
                        Ve.add_utx5q5_k$(mr);
                    } while (Xe < rr);
                for (var kr = Ve, yr = ae(), xr = new Int32Array(kr.get_size_woubt6_k$()), Cr = kr.iterator_jk1svi_k$(), zr = 0; Cr.hasNext_bitz1p_k$();) {
                    var Nr = zr;
                    zr = zr + 1 | 0;
                    var ar = Cr.next_20eer_k$();
                    xr[Nr] = yr.get_size_woubt6_k$();
                    var Pr = Yr(ar.p0__1, ar.c1__1) + Yr(ar.c1__1, ar.c2__1) + Yr(ar.c2__1, ar.p1__1), jr = 1.25 * k, Lr = 3 * k, br = _ * .08, nt = Math.min(Lr, br), gr = Math.max(jr, nt), et = Pr / gr, Er = Math.ceil(et), Rr = xe(Or(Er), 6, 128), it = 0;
                    if (it < Rr)
                        do {
                            var Kr = it;
                            it = it + 1 | 0;
                            var Jr = d_(t, ar, Kr / Rr);
                            yr.add_utx5q5_k$(Jr);
                        } while (it < Rr);
                }
                if (yr.get_size_woubt6_k$() < 3)
                    return te();
                for (var st = 0, Xr = yr.get_size_woubt6_k$(), vt = new Float64Array(Xr); st < Xr;) {
                    var ut = st, kt = yr.get_c1px32_k$(((ut - 1 | 0) + yr.get_size_woubt6_k$() | 0) % yr.get_size_woubt6_k$() | 0), Ct = yr.get_c1px32_k$(ut), xt = yr.get_c1px32_k$((ut + 1 | 0) % yr.get_size_woubt6_k$() | 0), ct = Ct.x_1 - kt.x_1, bt = Ct.y_1 - kt.y_1, wt = xt.x_1 - Ct.x_1, St = xt.y_1 - Ct.y_1, mt = o(ct, bt), Ot = _t(mt, 1e-8), At = o(wt, St), Tt = _t(At, 1e-8), gt = da((ct * wt + bt * St) / (Ot * Tt), -1, 1), fa = Math.acos(gt), Dt = (Ot + Tt) * .5, Mt = fa / Dt, qt;
                    if (Mt <= 1e-7)
                        qt = _;
                    else {
                        var Wt = 6.8 * k / Mt;
                        qt = Math.sqrt(Wt);
                    }
                    var Ht = qt, aa = 3.5 * k, $a = _ / 12, pa = Math.max(aa, $a), Ka = da(Ht, pa, _);
                    vt[ut] = da(_ / Ka, 1, 12), st = st + 1 | 0;
                }
                var Oa = vt, wa = new Float64Array(yr.get_size_woubt6_k$() + 1 | 0), yt = 0, Vt = yr.get_size_woubt6_k$() - 1 | 0;
                if (yt <= Vt)
                    do {
                        var na = yt;
                        yt = yt + 1 | 0;
                        var Aa = (na + 1 | 0) % yr.get_size_woubt6_k$() | 0, ea = (Oa[na] + Oa[Aa]) * .5;
                        wa[na + 1 | 0] = wa[na] + Yr(yr.get_c1px32_k$(na), yr.get_c1px32_k$(Aa)) * ea;
                    } while (yt <= Vt);
                var va = Da([0]), qa = 0, zt = a.get_size_woubt6_k$() - 1 | 0;
                if (qa <= zt)
                    do {
                        var Ja = qa;
                        qa = qa + 1 | 0, qe[Ja] >= .7 && va.plusAssign_b6hx6c_k$(xr[Ja]);
                    } while (qa <= zt);
                return __(t, yr, wa, va.toList_edfyo7_k$(), _);
            }
            function ch(t, a, _, c) {
                for (var k = _, y = 0, x = 0; y < c && x < (a.get_size_woubt6_k$() - 1 | 0);) {
                    var E = ((k - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0;
                    y = y + Yr(a.get_c1px32_k$(k), a.get_c1px32_k$(E)), k = E, x = x + 1 | 0;
                }
                var N = _, R = 0;
                for (x = 0; R < c && x < (a.get_size_woubt6_k$() - 1 | 0);) {
                    var T = (N + 1 | 0) % a.get_size_woubt6_k$() | 0;
                    R = R + Yr(a.get_c1px32_k$(N), a.get_c1px32_k$(T)), N = T, x = x + 1 | 0;
                }
                var S = a.get_c1px32_k$(_), O = S.x_1 - a.get_c1px32_k$(k).x_1, C = S.y_1 - a.get_c1px32_k$(k).y_1, L = a.get_c1px32_k$(N).x_1 - S.x_1, P = a.get_c1px32_k$(N).y_1 - S.y_1, Y = o(O, C), H = _t(Y, 1e-8), F = o(L, P), X = _t(F, 1e-8), K = da((O * L + C * P) / (H * X), -1, 1);
                return Math.acos(K);
            }
            function __(t, a, _, c, k) {
                var y = e_(_);
                if (y <= 1e-8)
                    return te();
                var x = ae(), E = 0, N = 0, R = c.get_size_woubt6_k$() - 1 | 0;
                if (N <= R)
                    do {
                        var T = N;
                        N = N + 1 | 0;
                        var S = c.get_c1px32_k$(T), O = c.get_c1px32_k$((T + 1 | 0) % c.get_size_woubt6_k$() | 0), C = _[S], L = O > S ? _[O] : y + _[O], P = _t(L - C, 1e-8), Y = P / k, H = Math.ceil(Y), F = Ge(Or(H), c.get_size_woubt6_k$() === 1 ? 3 : 1);
                        E = E + F | 0;
                        var X = 0, K = h(F, 2);
                        if (X < K)
                            do {
                                var ee = X;
                                X = X + 1 | 0;
                                var U = C + P * ee / h(F, 2), Z = E1(t, a, _, U);
                                x.add_utx5q5_k$(Z);
                            } while (X < K);
                    } while (N <= R);
                if (E > 480 && c.get_size_woubt6_k$() < 480) {
                    var ne = E / 480, re = Math.max(1.1, ne);
                    return __(t, a, _, c, k * re);
                }
                return x;
            }
            function E1(t, a, _, c) {
                for (var k = e_(_), y = (c % k + k) % k, x = 0, E = a.get_size_woubt6_k$() - 1 | 0; x < E;) {
                    var N = ((x + E | 0) + 1 | 0) >>> 1 | 0;
                    _[N] <= y ? x = N : E = N - 1 | 0;
                }
                var R = (x + 1 | 0) % a.get_size_woubt6_k$() | 0, T = _t(_[x + 1 | 0] - _[x], 1e-8);
                return Rt(a.get_c1px32_k$(x), a.get_c1px32_k$(R), (y - _[x]) / T);
            }
            function as(t, a, _, c, k, y, x) {
                if (y = y === z ? null : y, x = x === z ? 1 : x, !ni(a))
                    return null;
                var E = pn(jn(a)), N = x1(t, a), R;
                if (N == null)
                    return null;
                R = N;
                for (var T = R, S = D(ce(T, 10)), O = T.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                    var C = O.next_20eer_k$(), L = E.get_c1px32_k$(C);
                    S.add_utx5q5_k$(L);
                }
                var P = at(t, S), Y;
                if (P == null)
                    Y = null;
                else {
                    for (var H = D(ce(P, 10)), F = P.iterator_jk1svi_k$(); F.hasNext_bitz1p_k$();) {
                        var X = F.next_20eer_k$(), K = new ft(T.get_c1px32_k$(X.a_1), T.get_c1px32_k$(X.b_1), T.get_c1px32_k$(X.c_1));
                        H.add_utx5q5_k$(K);
                    }
                    Y = H;
                }
                var ee = Y, U = ee == null ? null : pn(ee), Z;
                if (U == null)
                    return null;
                Z = U;
                for (var ne = Z, re = 0, he = po(), se = a.iterator_jk1svi_k$(); se.hasNext_bitz1p_k$();) {
                    var fe = se.next_20eer_k$(), ue = 0, ke = fe.get_size_woubt6_k$() - 1 | 0;
                    if (ue <= ke)
                        do {
                            var ge = ue;
                            ue = ue + 1 | 0;
                            var we = ta(re + ge | 0, re + ((ge + 1 | 0) % fe.get_size_woubt6_k$() | 0) | 0);
                            he.add_utx5q5_k$(we);
                        } while (ue <= ke);
                    re = re + fe.get_size_woubt6_k$() | 0;
                }
                for (var Ae = _.iterator_jk1svi_k$(); Ae.hasNext_bitz1p_k$();) {
                    var $e = Ae.next_20eer_k$(), be;
                    if (Ai($e, a)) {
                        var me;
                        e: {
                            var Re;
                            if (We(a, ur) ? Re = a.isEmpty_y1axqb_k$() : Re = !1, Re) {
                                me = !0;
                                break e;
                            }
                            for (var Oe = a.iterator_jk1svi_k$(); Oe.hasNext_bitz1p_k$();) {
                                var Me = Oe.next_20eer_k$();
                                if (!(si($e, Me) > x * x)) {
                                    me = !1;
                                    break e;
                                }
                            }
                            me = !0;
                        }
                        be = me;
                    }
                    else
                        be = !1;
                    be && ka(t, $e, E, ne);
                }
                for (var Te = 0, Ne = a.iterator_jk1svi_k$(); Ne.hasNext_bitz1p_k$();) {
                    var Se = Ne.next_20eer_k$(), nr = Te;
                    Te = nr + Se.get_size_woubt6_k$() | 0;
                }
                var Le = Te, qe = ti(Le, y);
                Tr(t, E, ne, he, qe, k);
                var ze = 512, He = 0;
                if (He < 4)
                    e: do {
                        if (He = He + 1 | 0, ze <= 0)
                            break e;
                        var Ye = h_(t, E, ne, he, c, ze);
                        if (Ye === 0)
                            break e;
                        ze = ze - Ye | 0, Tr(t, E, ne, he, qe, k);
                    } while (He < 4);
                if (k && !l_(t, E, ne, he, qe))
                    return null;
                var _r;
                e: {
                    var er;
                    if (We(ne, ur) ? er = ne.isEmpty_y1axqb_k$() : er = !1, er) {
                        _r = !1;
                        break e;
                    }
                    for (var rr = ne.iterator_jk1svi_k$(); rr.hasNext_bitz1p_k$();) {
                        var Ve = rr.next_20eer_k$(), Xe = ht(E.get_c1px32_k$(Ve.a_1), E.get_c1px32_k$(Ve.b_1), E.get_c1px32_k$(Ve.c_1));
                        if (Math.abs(Xe) <= 1e-8) {
                            _r = !0;
                            break e;
                        }
                    }
                    _r = !1;
                }
                if (_r)
                    return null;
                for (var Je = ae(), Fe = ne.iterator_jk1svi_k$(); Fe.hasNext_bitz1p_k$();) {
                    var Be = Fe.next_20eer_k$(), sr = Pt(Be);
                    Wr(Je, sr);
                }
                for (var hr = new Qt(Je), tr = Vo(hr), lr, pr = r_(), fr = tr.get_entries_p20ztl_k$().iterator_jk1svi_k$(); fr.hasNext_bitz1p_k$();) {
                    var dr = fr.next_20eer_k$();
                    dr.get_value_j01efc_k$() === 1 && pr.put_4fpzoq_k$(dr.get_key_18j28a_k$(), dr.get_value_j01efc_k$());
                }
                if (!le(pr.get_keys_wop4xp_k$(), he))
                    lr = !0;
                else {
                    var ir = tr.get_values_ksazhn_k$(), Mr;
                    e: {
                        var wr;
                        if (We(ir, ur) ? wr = ir.isEmpty_y1axqb_k$() : wr = !1, wr) {
                            Mr = !1;
                            break e;
                        }
                        for (var mr = ir.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                            var kr = mr.next_20eer_k$();
                            if (!(1 <= kr && kr <= 2)) {
                                Mr = !0;
                                break e;
                            }
                        }
                        Mr = !1;
                    }
                    lr = Mr;
                }
                return lr || ((E.get_size_woubt6_k$() - tr.get_size_woubt6_k$() | 0) + ne.get_size_woubt6_k$() | 0) !== (2 - a.get_size_woubt6_k$() | 0) ? null : new yn(E, ne);
            }
            function h_(t, a, _, c, k, y) {
                if (y <= 0)
                    return 0;
                var x = k * k * 1.72 * 1.72, E = 0;
                e: for (; E < y;) {
                    var N = oa(_), R = ot(N, nn), T = rn(en(R, j1(c))), S;
                    r: {
                        var O = T.iterator_jk1svi_k$();
                        if (!O.hasNext_bitz1p_k$()) {
                            S = null;
                            break r;
                        }
                        var C = O.next_20eer_k$();
                        if (!O.hasNext_bitz1p_k$()) {
                            S = C;
                            break r;
                        }
                        var L = C, P = Et(a.get_c1px32_k$(L.low_1), a.get_c1px32_k$(L.high_1));
                        do {
                            var Y = O.next_20eer_k$(), H = Et(a.get_c1px32_k$(Y.low_1), a.get_c1px32_k$(Y.high_1));
                            Ce(P, H) < 0 && (C = Y, P = H);
                        } while (O.hasNext_bitz1p_k$());
                        S = C;
                    }
                    var F = S, X;
                    if (F == null)
                        break e;
                    X = F;
                    var K = X, ee = Et(a.get_c1px32_k$(K.low_1), a.get_c1px32_k$(K.high_1));
                    if (ee <= x)
                        break e;
                    var U = Rt(a.get_c1px32_k$(K.low_1), a.get_c1px32_k$(K.high_1), .5);
                    if (!ka(t, U, a, _))
                        break e;
                    E = E + 1 | 0;
                }
                return E;
            }
            function l_(t, a, _, c, k) {
                for (;;) {
                    var y = oa(_), x = ot(y, $h), E;
                    e: {
                        for (var N = x.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                            var R = N.next_20eer_k$();
                            if (k(R.low_1) && k(R.high_1) && !c.contains_aljjnj_k$(R)) {
                                E = R;
                                break e;
                            }
                        }
                        E = null;
                    }
                    var T = E, S;
                    if (T == null)
                        return !0;
                    S = T;
                    var O = S;
                    if (!ra(t, O, a, _))
                        return !1;
                }
            }
            function ra(t, a, _, c) {
                var k = Ur(Rt(_.get_c1px32_k$(a.low_1), _.get_c1px32_k$(a.high_1), .5)), y;
                e: {
                    var x;
                    if (We(_, ur) ? x = _.isEmpty_y1axqb_k$() : x = !1, x) {
                        y = !1;
                        break e;
                    }
                    for (var E = _.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                        var N = E.next_20eer_k$();
                        if (Et(N, k) < 1e-8) {
                            y = !0;
                            break e;
                        }
                    }
                    y = !1;
                }
                if (y)
                    return !1;
                var R = Ie(c), T = ae(), S = R.first_1, O = R.last_1;
                if (S <= O)
                    do {
                        var C = S;
                        S = S + 1 | 0;
                        var L = C;
                        Pt(c.get_c1px32_k$(L)).contains_aljjnj_k$(a) && T.add_utx5q5_k$(C);
                    } while (C !== O);
                var P = T;
                if (P.isEmpty_y1axqb_k$())
                    return !1;
                for (var Y = _.get_size_woubt6_k$(), H = ae(), F = P.iterator_jk1svi_k$(); F.hasNext_bitz1p_k$();) {
                    var X = F.next_20eer_k$(), K = Dn(c.get_c1px32_k$(X), a), ee = jt([new ft(a.low_1, Y, K), new ft(Y, a.high_1, K)]);
                    Wr(H, ee);
                }
                var U = H;
                _.add_utx5q5_k$(k);
                var Z;
                e: {
                    var ne;
                    if (We(U, ur) ? ne = U.isEmpty_y1axqb_k$() : ne = !1, ne) {
                        Z = !1;
                        break e;
                    }
                    for (var re = U.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                        var he = re.next_20eer_k$(), se = ht(_.get_c1px32_k$(he.a_1), _.get_c1px32_k$(he.b_1), _.get_c1px32_k$(he.c_1));
                        if (Math.abs(se) < 1e-5) {
                            Z = !0;
                            break e;
                        }
                    }
                    Z = !1;
                }
                if (Z)
                    return _.removeAt_6niowx_k$(Y), !1;
                for (var fe = Pa(P).iterator_jk1svi_k$(); fe.hasNext_bitz1p_k$();) {
                    var ue = fe.next_20eer_k$();
                    c.removeAt_6niowx_k$(ue);
                }
                return Wr(c, U), !0;
            }
            function at(t, a) {
                if (a.get_size_woubt6_k$() < 3)
                    return null;
                var _ = Pn(a) >= 0 ? 1 : -1, c = k1(Ie(a)), k = ae(), y = h(a.get_size_woubt6_k$(), a.get_size_woubt6_k$()), x = 0;
                e: for (;;) {
                    var E;
                    if (c.get_size_woubt6_k$() > 3) {
                        var N = y;
                        y = N - 1 | 0, E = N > 0;
                    }
                    else
                        E = !1;
                    if (!E)
                        break e;
                    var R = !1, T = 0, S = c.get_size_woubt6_k$() - 1 | 0;
                    if (T <= S)
                        r: do {
                            var O = T;
                            T = T + 1 | 0;
                            var C = (x + O | 0) % c.get_size_woubt6_k$() | 0, L = c.get_c1px32_k$(((C - 1 | 0) + c.get_size_woubt6_k$() | 0) % c.get_size_woubt6_k$() | 0), P = c.get_c1px32_k$(C), Y = c.get_c1px32_k$((C + 1 | 0) % c.get_size_woubt6_k$() | 0);
                            if (ht(a.get_c1px32_k$(L), a.get_c1px32_k$(P), a.get_c1px32_k$(Y)) * _ <= 1e-8)
                                continue r;
                            var H = !1, F = c.iterator_jk1svi_k$();
                            t: for (; F.hasNext_bitz1p_k$();) {
                                var X = F.next_20eer_k$();
                                if (a.get_c1px32_k$(X).equals(a.get_c1px32_k$(L)) || a.get_c1px32_k$(X).equals(a.get_c1px32_k$(P)) || a.get_c1px32_k$(X).equals(a.get_c1px32_k$(Y)))
                                    continue t;
                                if (I_(a.get_c1px32_k$(X), a.get_c1px32_k$(L), a.get_c1px32_k$(P), a.get_c1px32_k$(Y))) {
                                    H = !0;
                                    break t;
                                }
                            }
                            if (H)
                                continue r;
                            var K = new ft(L, P, Y);
                            k.add_utx5q5_k$(K), c.removeAt_6niowx_k$(C), x = ((C - 1 | 0) + c.get_size_woubt6_k$() | 0) % c.get_size_woubt6_k$() | 0, R = !0;
                            break r;
                        } while (T <= S);
                    if (!R)
                        return null;
                }
                var ee;
                if (c.get_size_woubt6_k$() === 3) {
                    var U = ht(a.get_c1px32_k$(c.get_c1px32_k$(0)), a.get_c1px32_k$(c.get_c1px32_k$(1)), a.get_c1px32_k$(c.get_c1px32_k$(2)));
                    ee = Math.abs(U) > 1e-8;
                }
                else
                    ee = !1;
                if (ee) {
                    var Z = new ft(c.get_c1px32_k$(0), c.get_c1px32_k$(1), c.get_c1px32_k$(2));
                    k.add_utx5q5_k$(Z);
                }
                var ne;
                return k.isEmpty_y1axqb_k$() ? ne = null : ne = k, ne;
            }
            function ka(t, a, _, c) {
                var k = Ur(a), y;
                e: {
                    var x;
                    if (We(_, ur) ? x = _.isEmpty_y1axqb_k$() : x = !1, x) {
                        y = !1;
                        break e;
                    }
                    for (var E = _.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                        var N = E.next_20eer_k$();
                        if (Et(N, k) < 1e-8) {
                            y = !0;
                            break e;
                        }
                    }
                    y = !1;
                }
                if (y)
                    return !1;
                var R;
                e: {
                    for (var T = 0, S = c.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                        var O = S.next_20eer_k$();
                        if (I_(k, _.get_c1px32_k$(O.a_1), _.get_c1px32_k$(O.b_1), _.get_c1px32_k$(O.c_1))) {
                            R = T;
                            break e;
                        }
                        T = T + 1 | 0;
                    }
                    R = -1;
                }
                var C = R;
                if (C < 0)
                    return !1;
                var L = c.get_c1px32_k$(C), P = Pt(L), Y;
                e: {
                    for (var H = P.iterator_jk1svi_k$(); H.hasNext_bitz1p_k$();) {
                        var F = H.next_20eer_k$();
                        if (ii(k, _.get_c1px32_k$(F.low_1), _.get_c1px32_k$(F.high_1))) {
                            Y = F;
                            break e;
                        }
                    }
                    Y = null;
                }
                var X = Y, K = _.get_size_woubt6_k$();
                if (X == null) {
                    var ee;
                    e: {
                        var U;
                        if (We(P, ur) ? U = P.isEmpty_y1axqb_k$() : U = !1, U) {
                            ee = !1;
                            break e;
                        }
                        for (var Z = P.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                            var ne = Z.next_20eer_k$(), re = ht(_.get_c1px32_k$(ne.low_1), _.get_c1px32_k$(ne.high_1), k);
                            if (Math.abs(re) < 1e-5) {
                                ee = !0;
                                break e;
                            }
                        }
                        ee = !1;
                    }
                    if (ee)
                        return !1;
                    _.add_utx5q5_k$(k), c.removeAt_6niowx_k$(C);
                    var he = new ft(L.a_1, L.b_1, K);
                    c.add_utx5q5_k$(he);
                    var se = new ft(L.b_1, L.c_1, K);
                    c.add_utx5q5_k$(se);
                    var fe = new ft(L.c_1, L.a_1, K);
                    return c.add_utx5q5_k$(fe), !0;
                }
                var ue = Ie(c), ke = ae(), ge = ue.first_1, we = ue.last_1;
                if (ge <= we)
                    do {
                        var Ae = ge;
                        ge = ge + 1 | 0;
                        var $e = Ae;
                        Pt(c.get_c1px32_k$($e)).contains_aljjnj_k$(X) && ke.add_utx5q5_k$(Ae);
                    } while (Ae !== we);
                for (var be = ke, me = D(ce(be, 10)), Re = be.iterator_jk1svi_k$(); Re.hasNext_bitz1p_k$();) {
                    var Oe = Re.next_20eer_k$(), Me = c.get_c1px32_k$(Oe);
                    me.add_utx5q5_k$(Me);
                }
                var Te = me, Ne;
                e: {
                    var Se;
                    if (We(Te, ur) ? Se = Te.isEmpty_y1axqb_k$() : Se = !1, Se) {
                        Ne = !1;
                        break e;
                    }
                    for (var nr = Te.iterator_jk1svi_k$(); nr.hasNext_bitz1p_k$();) {
                        var Le = nr.next_20eer_k$(), qe = _.get_c1px32_k$(Dn(Le, X)), ze, He = ht(_.get_c1px32_k$(X.low_1), k, qe);
                        if (Math.abs(He) < 1e-5)
                            ze = !0;
                        else {
                            var Ye = ht(k, _.get_c1px32_k$(X.high_1), qe);
                            ze = Math.abs(Ye) < 1e-5;
                        }
                        if (ze) {
                            Ne = !0;
                            break e;
                        }
                    }
                    Ne = !1;
                }
                if (Ne)
                    return !1;
                _.add_utx5q5_k$(k);
                for (var _r = Pa(be).iterator_jk1svi_k$(); _r.hasNext_bitz1p_k$();) {
                    var er = _r.next_20eer_k$();
                    c.removeAt_6niowx_k$(er);
                }
                for (var rr = Te.iterator_jk1svi_k$(); rr.hasNext_bitz1p_k$();) {
                    var Ve = rr.next_20eer_k$(), Xe = Dn(Ve, X), Je = new ft(X.low_1, K, Xe);
                    c.add_utx5q5_k$(Je);
                    var Fe = new ft(K, X.high_1, Xe);
                    c.add_utx5q5_k$(Fe);
                }
                return !0;
            }
            function Tr(t, a, _, c, k, y) {
                var x;
                k === z ? x = R1 : x = k, k = x, y = y === z ? !1 : y;
                for (var E = xe(h(_.get_size_woubt6_k$(), 2), 32, 512), N = new Ws(c.get_size_woubt6_k$()), R = c.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var T = R.next_20eer_k$();
                    N.add_47dnct_k$(Mo(t, T.low_1, T.high_1));
                }
                var S = 0;
                if (S < E)
                    do {
                        S = S + 1 | 0;
                        var O = _.get_size_woubt6_k$(), C = new Ws(h(O, 3)), L = new Int32Array(h(O, 3)), P = new Int32Array(h(O, 3)), Y = new Int32Array(h(O, 3)), H = new Int32Array(h(O, 3)), F = new Int32Array(h(O, 3)), X = 0;
                        if (X < O)
                            do {
                                var K = X;
                                X = X + 1 | 0;
                                var ee = _.get_c1px32_k$(K), U = 0;
                                if (U < 3)
                                    do {
                                        var Z = U;
                                        U = U + 1 | 0;
                                        var ne;
                                        switch (Z) {
                                            case 0:
                                                ne = ee.a_1;
                                                break;
                                            case 1:
                                                ne = ee.b_1;
                                                break;
                                            default:
                                                ne = ee.c_1;
                                                break;
                                        }
                                        var re;
                                        switch (Z) {
                                            case 0:
                                                re = ee.b_1;
                                                break;
                                            case 1:
                                                re = ee.c_1;
                                                break;
                                            default:
                                                re = ee.a_1;
                                                break;
                                        }
                                        var he = ne, se = re, fe = Math.min(he, se), ue = ne, ke = re, ge = Math.max(ue, ke), we = C.add_47dnct_k$(Mo(rt, fe, ge));
                                        F[we] === 0 ? (L[we] = fe, P[we] = ge, Y[we] = K) : F[we] === 1 && (H[we] = K), F[we] = F[we] + 1 | 0;
                                    } while (U < 3);
                            } while (X < O);
                        var Ae = Ji(O), $e = 0, be = 0, me = C.size_1;
                        if (be < me)
                            e: do {
                                var Re = be;
                                if (be = be + 1 | 0, F[Re] !== 2 || N.contains_f9h079_k$(Mo(rt, L[Re], P[Re])))
                                    continue e;
                                var Oe = new Ln(L[Re], P[Re]), Me = Y[Re], Te = H[Re];
                                if (Ae[Me] || Ae[Te])
                                    continue e;
                                var Ne = Dn(_.get_c1px32_k$(Me), Oe), Se = Dn(_.get_c1px32_k$(Te), Oe);
                                if (Ne === Se)
                                    continue e;
                                var nr = rt, Le = Math.min(Ne, Se), qe = Math.max(Ne, Se), ze = Mo(nr, Le, qe);
                                if (N.contains_f9h079_k$(ze) || C.contains_f9h079_k$(ze))
                                    continue e;
                                var He, Ye;
                                if (y ? Ye = k(Math.min(Ne, Se)) : Ye = !1, Ye ? He = k(Math.max(Ne, Se)) : He = !1, He || !dh(rt, Oe, Ne, Se, a))
                                    continue e;
                                var _r = y && k(Oe.low_1) && k(Oe.high_1);
                                if (!_r && !A1(rt, a.get_c1px32_k$(Se), Oe.low_1, Oe.high_1, Ne, a))
                                    continue e;
                                _.set_82063s_k$(Me, new ft(Ne, Se, Oe.low_1)), _.set_82063s_k$(Te, new ft(Se, Ne, Oe.high_1)), Ae[Me] = !0, Ae[Te] = !0, $e = $e + 1 | 0;
                            } while (be < me);
                        if ($e === 0)
                            return $;
                    } while (S < E);
            }
            function Mo(t, a, _) { return pi(Yt(qr(a), 32), Jn(qr(_), new Q(-1, 0))); }
            function Ws(t) {
                this.keys_1 = G(Xs(this, t));
                for (var a = this, _ = 0, c = this.keys_1.length, k = new Int32Array(c); _ < c;)
                    k[_] = -1, _ = _ + 1 | 0;
                a.ids_1 = k, this.size_1 = 0;
            }
            l(Ws).add_47dnct_k$ = function (t) {
                h(this.size_1 + 1 | 0, 2) > this.keys_1.length && fh(this);
                var a = mi(this, t, this.keys_1, this.ids_1);
                if (this.ids_1[a] >= 0)
                    return this.ids_1[a];
                this.keys_1[a] = t, this.ids_1[a] = this.size_1;
                var _ = this.size_1;
                return this.size_1 = _ + 1 | 0, _;
            }, l(Ws).contains_f9h079_k$ = function (t) { return this.ids_1[mi(this, t, this.keys_1, this.ids_1)] >= 0; };
            function dh(t, a, _, c, k) { var y = ht(k.get_c1px32_k$(a.low_1), k.get_c1px32_k$(a.high_1), k.get_c1px32_k$(_)), x = ht(k.get_c1px32_k$(a.low_1), k.get_c1px32_k$(a.high_1), k.get_c1px32_k$(c)), E = ht(k.get_c1px32_k$(_), k.get_c1px32_k$(c), k.get_c1px32_k$(a.low_1)), N = ht(k.get_c1px32_k$(_), k.get_c1px32_k$(c), k.get_c1px32_k$(a.high_1)); return y * x < -1e-8 && E * N < -1e-8; }
            function A1(t, a, _, c, k, y) {
                var x = y.get_c1px32_k$(_), E = y.get_c1px32_k$(c), N = y.get_c1px32_k$(k), R = 2 * (x.x_1 * (E.y_1 - N.y_1) + E.x_1 * (N.y_1 - x.y_1) + N.x_1 * (x.y_1 - E.y_1));
                if (Math.abs(R) < 1e-8)
                    return !1;
                var T = x.x_1 * x.x_1 + x.y_1 * x.y_1, S = E.x_1 * E.x_1 + E.y_1 * E.y_1, O = N.x_1 * N.x_1 + N.y_1 * N.y_1, C = (T * (E.y_1 - N.y_1) + S * (N.y_1 - x.y_1) + O * (x.y_1 - E.y_1)) / R, L = (T * (N.x_1 - E.x_1) + S * (x.x_1 - N.x_1) + O * (E.x_1 - x.x_1)) / R, P = Et(new Fr(C, L), x), Y = Et(new Fr(C, L), a), H = P * 1e-10;
                return Y < P - Math.max(1e-7, H);
            }
            function M1(t, a, _) {
                for (var c = ae(), k = _ * .8660254037844386, y = 0, x = a.height_1 * .5, E = k * .5, N = Math.min(x, E); N < a.height_1;) {
                    for (var R = _ * .5 + ((y & 1) === 0 ? 0 : _ * .5); R < a.width_1;) {
                        var T = R, S = Math.floor(T), O = Or(S), C = N, L = Math.floor(C);
                        if (a.isSolid_2dxgyn_k$(O, Or(L))) {
                            var P = new Fr(R, N);
                            c.add_utx5q5_k$(P);
                        }
                        R = R + _;
                    }
                    y = y + 1 | 0, N = N + k;
                }
                return c;
            }
            function ns(t, a, _) { this.point_1 = t, this.radius_1 = a, this.priority_1 = _; }
            l(ns).toString = function () { return "FillCandidate(point=" + this.point_1.toString() + ", radius=" + this.radius_1 + ", priority=" + this.priority_1 + ")"; }, l(ns).hashCode = function () { var t = this.point_1.hashCode(); return t = h(t, 31) + Na(this.radius_1) | 0, t = h(t, 31) + Na(this.priority_1) | 0, t; }, l(ns).equals = function (t) { return this === t ? !0 : !(!(t instanceof ns) || !this.point_1.equals(t.point_1) || !le(this.radius_1, t.radius_1) || !le(this.priority_1, t.priority_1)); };
            function f_(t, a) { var _; Ir(a) ? _ = a : _ = null; var c = _; return wo(c ?? 2, ai().edgeRatio_1); }
            function v_(t, a) { var _; Ir(a) ? _ = a : _ = null; var c = _; return wo(c ?? 1, ai().gradation_1); }
            function u_(t, a, _, c) { var k = (h(a, 521288629) + h(_, 1597334677) | 0) + h(c, 73244475) | 0; return k = h(k ^ (k >>> 16 | 0), 73244475), k = h(k ^ (k >>> 16 | 0), 73244475), Zn(Jn(qr(k ^ (k >>> 16 | 0)), new Q(-1, 0))) / 4294967296; }
            function c_(t, a, _, c, k) {
                for (var y = ae(), x = a.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var E = x.next_20eer_k$(), N = Ie(E), R = D(ce(N, 10)), T = N.first_1, S = N.last_1;
                    if (T <= S)
                        do {
                            var O = T;
                            T = T + 1 | 0;
                            var C = O, L = Yr(E.get_c1px32_k$(C), E.get_c1px32_k$((C + 1 | 0) % E.get_size_woubt6_k$() | 0));
                            R.add_utx5q5_k$(L);
                        } while (O !== S);
                    var P = R;
                    Wr(y, P);
                }
                var Y = f(y), H = _t(Y.get_c1px32_k$(Y.get_size_woubt6_k$() / 2 | 0), 2 * k), F = H * f_(t, _.edgeRatio_1), X = 4 * k, K = 4 * k, ee = Math.max(K, c), U = da(F, X, ee), Z = v_(t, _.gradation_1), ne = _.jitter_1, re;
                Ir(ne) ? re = ne : re = null;
                var he = re, se = wo(he ?? .45, ai().jitter_1), fe = U * .8660254037844386, ue = new Hn(a, U), ke = jn(a), ge = U * .72, we = ae(), Ae = ke.iterator_jk1svi_k$();
                if (!Ae.hasNext_bitz1p_k$())
                    throw lt();
                for (var $e = Ae.next_20eer_k$().y_1; Ae.hasNext_bitz1p_k$();) {
                    var be = Ae.next_20eer_k$().y_1, me = $e;
                    $e = Math.min(me, be);
                }
                var Re = $e / ge, Oe = Math.floor(Re), Me = Or(Oe), Te = ke.iterator_jk1svi_k$();
                if (!Te.hasNext_bitz1p_k$())
                    throw lt();
                for (var Ne = Te.next_20eer_k$().y_1; Te.hasNext_bitz1p_k$();) {
                    var Se = Te.next_20eer_k$().y_1, nr = Ne;
                    Ne = Math.max(nr, Se);
                }
                var Le = Ne / ge, qe = Math.ceil(Le), ze = Or(qe);
                if (Me <= ze)
                    do {
                        var He = Me;
                        Me = Me + 1 | 0;
                        var Ye = ke.iterator_jk1svi_k$();
                        if (!Ye.hasNext_bitz1p_k$())
                            throw lt();
                        for (var _r = Ye.next_20eer_k$().x_1; Ye.hasNext_bitz1p_k$();) {
                            var er = Ye.next_20eer_k$().x_1, rr = _r;
                            _r = Math.min(rr, er);
                        }
                        var Ve = _r / ge, Xe = Math.floor(Ve), Je = Or(Xe), Fe = ke.iterator_jk1svi_k$();
                        if (!Fe.hasNext_bitz1p_k$())
                            throw lt();
                        for (var Be = Fe.next_20eer_k$().x_1; Fe.hasNext_bitz1p_k$();) {
                            var sr = Fe.next_20eer_k$().x_1, hr = Be;
                            Be = Math.max(hr, sr);
                        }
                        var tr = Be / ge, lr = Math.ceil(tr), pr = Or(lr);
                        if (Je <= pr)
                            e: do {
                                var fr = Je;
                                Je = Je + 1 | 0;
                                var dr = (fr + .5 + (u_(t, fr, He, 1) - .5) * se) * ge, ir = (He + .5 + (u_(t, fr, He, 2) - .5) * se) * ge, Mr = new Fr(dr, ir);
                                if (!Ai(Mr, a))
                                    continue e;
                                var wr = ue.distance_enor6e_k$(Mr);
                                if (wr < fe * .8)
                                    continue e;
                                var mr = wr - fe, kr = U + Z * Math.max(0, mr), yr = Math.max(U, c), xr = da(kr, U, yr), Cr = new ns(Mr, xr, u_(t, fr, He, 3));
                                we.add_utx5q5_k$(Cr);
                            } while (fr !== pr);
                    } while (He !== ze);
                var zr = U / 1.4142135623730951, Nr = Math.max(U, c) / zr, ar = Math.ceil(Nr), Pr = Or(ar) + 1 | 0, jr = ae(), Lr = wn(), br = C1, nt = new ri(br), gr = ph(nt), et = new ri(gr), Er = V_(we, et).iterator_jk1svi_k$();
                e: for (; Er.hasNext_bitz1p_k$();) {
                    var Rr = Er.next_20eer_k$();
                    if (jr.get_size_woubt6_k$() >= 1200)
                        break e;
                    var it = Rr.point_1.x_1 / zr, Kr = Math.floor(it), Jr = Or(Kr), st = Rr.point_1.y_1 / zr, Xr = Math.floor(st), vt = Or(Xr), ut = !0, kt = -Pr | 0;
                    if (kt <= Pr)
                        do {
                            var Ct = kt;
                            kt = kt + 1 | 0;
                            var xt = -Pr | 0;
                            if (xt <= Pr)
                                do {
                                    var ct = xt;
                                    xt = xt + 1 | 0;
                                    for (var bt = Lr.get_wei43m_k$(os(Jr + ct | 0, vt + Ct | 0)), wt = (bt ?? te()).iterator_jk1svi_k$(); wt.hasNext_bitz1p_k$();) {
                                        var St = wt.next_20eer_k$(), mt = jr.get_c1px32_k$(St), Ot = (Rr.radius_1 + mt.radius_1) * .5;
                                        Et(Rr.point_1, mt.point_1) < Ot * Ot && (ut = !1);
                                    }
                                } while (ct !== Pr);
                        } while (Ct !== Pr);
                    if (!ut)
                        continue e;
                    var At = os(Jr, vt), Tt = Lr.get_wei43m_k$(At), gt;
                    if (Tt == null) {
                        var fa = ae();
                        Lr.put_4fpzoq_k$(At, fa), gt = fa;
                    }
                    else
                        gt = Tt;
                    var Dt = gt, Mt = jr.get_size_woubt6_k$();
                    Dt.add_utx5q5_k$(Mt), jr.add_utx5q5_k$(Rr);
                }
                for (var qt = D(ce(jr, 10)), Wt = jr.iterator_jk1svi_k$(); Wt.hasNext_bitz1p_k$();) {
                    var Ht = Wt.next_20eer_k$(), aa = Ht.point_1;
                    qt.add_utx5q5_k$(aa);
                }
                return qt;
            }
            function d_(t, a, _) { var c = 1 - _, k = c * c * c, y = 3 * c * c * _, x = 3 * c * _ * _, E = _ * _ * _; return new Fr(a.p0__1.x_1 * k + a.c1__1.x_1 * y + a.c2__1.x_1 * x + a.p1__1.x_1 * E, a.p0__1.y_1 * k + a.c1__1.y_1 * y + a.c2__1.y_1 * x + a.p1__1.y_1 * E); }
            function Hr(t, a) {
                var _ = 0, c = a.length / 2 | 0, k = 0;
                if (k < c)
                    do {
                        var y = k;
                        k = k + 1 | 0;
                        var x = (y + 1 | 0) % c | 0;
                        _ = _ + (a[h(y, 2)] * a[h(x, 2) + 1 | 0] - a[h(x, 2)] * a[h(y, 2) + 1 | 0]);
                    } while (k < c);
                var E = _;
                return Math.abs(E) * .5;
            }
            function I(t) { this.function_1 = t; }
            l(I).compare_bczr_k$ = function (t, a) { return this.function_1(t, a); }, l(I).compare = function (t, a) { return this.compare_bczr_k$(t, a); }, l(I).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, l(I).equals = function (t) {
                var a;
                if (t != null && We(t, Hs)) {
                    var _;
                    t != null && We(t, Ds) ? _ = le(this.getFunctionDelegate_jtodtf_k$(), t.getFunctionDelegate_jtodtf_k$()) : _ = !1, a = _;
                }
                else
                    a = !1;
                return a;
            }, l(I).hashCode = function () { return W(this.getFunctionDelegate_jtodtf_k$()); };
            function ri(t) { this.function_1 = t; }
            l(ri).compare_bczr_k$ = function (t, a) { return this.function_1(t, a); }, l(ri).compare = function (t, a) { return this.compare_bczr_k$(t, a); }, l(ri).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, l(ri).equals = function (t) {
                var a;
                if (t != null && We(t, Hs)) {
                    var _;
                    t != null && We(t, Ds) ? _ = le(this.getFunctionDelegate_jtodtf_k$(), t.getFunctionDelegate_jtodtf_k$()) : _ = !1, a = _;
                }
                else
                    a = !1;
                return a;
            }, l(ri).hashCode = function () { return W(this.getFunctionDelegate_jtodtf_k$()); };
            function k_(t) { var a = f_(rt, t.edgeRatio_1), _ = v_(rt, t.gradation_1), c = lh, k = t.angle_1, y; Ir(k) ? y = k : y = null; var x = y; return new S_(a, _, c.toRadians_sjqwz3_k$(wo(x ?? 0, ai().angle_1))); }
            function yi(t, a, _, c) {
                c = c === z ? !1 : c;
                for (var k = _.boundaries_1, y = D(ce(k, 10)), x = k.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    for (var E = x.next_20eer_k$(), N = D(E.length), R = 0, T = E.length; R < T;) {
                        var S = E[R];
                        R = R + 1 | 0;
                        var O = _.mesh_1.points_1.get_c1px32_k$(S);
                        N.add_utx5q5_k$(O);
                    }
                    y.add_utx5q5_k$(N);
                }
                var C = y, L, P;
                e: {
                    var Y;
                    if (We(t, ur) ? Y = t.isEmpty_y1axqb_k$() : Y = !1, Y) {
                        P = !0;
                        break e;
                    }
                    for (var H = t.iterator_jk1svi_k$(); H.hasNext_bitz1p_k$();) {
                        var F = H.next_20eer_k$();
                        if (s_(rt, C, F.raw_1, c) || s_(rt, C, F.guides_1, c)) {
                            P = !1;
                            break e;
                        }
                    }
                    P = !0;
                }
                if (P) {
                    var X;
                    e: {
                        var K;
                        if (We(a, ur) ? K = a.isEmpty_y1axqb_k$() : K = !1, K) {
                            X = !0;
                            break e;
                        }
                        for (var ee = a.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                            for (var U = ee.next_20eer_k$(), Z = rt, ne = U.boundaries_1, re = D(ce(ne, 10)), he = ne.iterator_jk1svi_k$(); he.hasNext_bitz1p_k$();) {
                                for (var se = he.next_20eer_k$(), fe = D(se.length), ue = 0, ke = se.length; ue < ke;) {
                                    var ge = se[ue];
                                    ue = ue + 1 | 0;
                                    var we = U.mesh_1.points_1.get_c1px32_k$(ge);
                                    fe.add_utx5q5_k$(we);
                                }
                                re.add_utx5q5_k$(fe);
                            }
                            if (s_(Z, C, re, c)) {
                                X = !1;
                                break e;
                            }
                        }
                        X = !0;
                    }
                    L = X;
                }
                else
                    L = !1;
                return L;
            }
            function is(t, a) {
                for (var _ = D(ce(a, 10)), c = a.iterator_jk1svi_k$(); c.hasNext_bitz1p_k$();) {
                    for (var k = c.next_20eer_k$(), y = 0, x = k.length, E = new Int32Array(x); y < x;) {
                        var N = y;
                        E[N] = k[N] + t | 0, y = y + 1 | 0;
                    }
                    _.add_utx5q5_k$(E);
                }
                return _;
            }
            function kh(t, a) {
                var _;
                if (Ai(t, a)) {
                    var c;
                    e: {
                        var k;
                        if (We(a, ur) ? k = a.isEmpty_y1axqb_k$() : k = !1, k) {
                            c = !0;
                            break e;
                        }
                        for (var y = a.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                            var x = y.next_20eer_k$();
                            if (!(si(t, x) > 1e-12)) {
                                c = !1;
                                break e;
                            }
                        }
                        c = !0;
                    }
                    _ = c;
                }
                else
                    _ = !1;
                return _;
            }
            function gh(t, a) {
                var _ = ae(), c = 0, k = t.get_size_woubt6_k$() - 1 | 0;
                if (c <= k)
                    e: do {
                        var y = c;
                        c = c + 1 | 0;
                        var x = t.get_c1px32_k$(y), E = t.get_c1px32_k$((y + 1 | 0) % t.get_size_woubt6_k$() | 0), N, R = x.x_1, T = E.x_1;
                        if (a < Math.min(R, T) - 1e-7)
                            N = !0;
                        else {
                            var S = x.x_1, O = E.x_1;
                            N = a > Math.max(S, O) + 1e-7;
                        }
                        if (N)
                            continue e;
                        var C = x.x_1 - E.x_1;
                        if (Math.abs(C) < 1e-8) {
                            var L = x.y_1;
                            _.add_utx5q5_k$(L);
                            var P = E.y_1;
                            _.add_utx5q5_k$(P);
                        }
                        else {
                            var Y = x.y_1 + da((a - x.x_1) / (E.x_1 - x.x_1), 0, 1) * (E.y_1 - x.y_1);
                            _.add_utx5q5_k$(Y);
                        }
                    } while (c <= k);
                for (var H = ae(), F = f(_).iterator_jk1svi_k$(); F.hasNext_bitz1p_k$();) {
                    var X = F.next_20eer_k$();
                    (H.isEmpty_y1axqb_k$() || X - Fs(H) > 1e-6) && H.add_utx5q5_k$(X);
                }
                return H;
            }
            function Lt(t) { return function (a) { return a < t; }; }
            function _a(t) { this.$this_1 = t; }
            l(_a).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, l(_a).keyOf_qdhuon_k$ = function (t) { return t; }, l(_a).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function Gs(t, a, _, c) { var k = rt, y = a == null ? null : a.interior_1, x = y ?? te(), E = as(k, t, x, _.spacing_1, c, z, _.unit_1); return E ?? as(rt, t, te(), _.spacing_1, c, z, _.unit_1); }
            function Pe(t, a) { return function (_) { return _ < t.get_size_woubt6_k$() && t.get_c1px32_k$(_) < a; }; }
            function xi(t) { this.$this_1 = t; }
            l(xi).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, l(xi).keyOf_qdhuon_k$ = function (t) { return t; }, l(xi).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function z1(t) {
                return function (a, _) {
                    var c = _.iterator_jk1svi_k$();
                    if (!c.hasNext_bitz1p_k$())
                        throw lt();
                    for (var k = c.next_20eer_k$(), y = t.get_c1px32_k$(k).x_1; c.hasNext_bitz1p_k$();) {
                        var x = c.next_20eer_k$(), E = t.get_c1px32_k$(x).x_1, N = y;
                        y = Math.max(N, E);
                    }
                    var R = y, T = a.iterator_jk1svi_k$();
                    if (!T.hasNext_bitz1p_k$())
                        throw lt();
                    for (var S = T.next_20eer_k$(), O = t.get_c1px32_k$(S).x_1; T.hasNext_bitz1p_k$();) {
                        var C = T.next_20eer_k$(), L = t.get_c1px32_k$(C).x_1, P = O;
                        O = Math.max(P, L);
                    }
                    var Y = O;
                    return mo(R, Y);
                };
            }
            function N1(t, a) { return function (_, c) { var k = Et(t, a.get_c1px32_k$(_)), y = Et(t, a.get_c1px32_k$(c)); return mo(k, y); }; }
            function ss(t, a) { var _ = a.x_1 - t.x_1, c = a.y_1 - t.y_1, k = o(_, c), y = _t(k, 1e-8); return new Fr((a.x_1 - t.x_1) / y, (a.y_1 - t.y_1) / y); }
            function ti(t, a) { return function (_) { return _ < t && (a == null || a[_]); }; }
            function Qt(t) { this.$this_1 = t; }
            l(Qt).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, l(Qt).keyOf_qdhuon_k$ = function (t) { return t; }, l(Qt).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function nn(t) { return oa(Pt(t)); }
            function j1(t) { return function (a) { return !t.contains_aljjnj_k$(a); }; }
            function $h(t) { return oa(Pt(t)); }
            function R1(t) { return !1; }
            function os(t, a) { return g1(Yt(qr(t), 32), Jn(qr(a), new Q(-1, 0))); }
            function C1(t, a) { var _ = t.radius_1, c = a.radius_1; return mo(_, c); }
            function ph(t) {
                return function (a, _) {
                    var c = t.compare(a, _), k;
                    if (c !== 0)
                        k = c;
                    else {
                        var y = a.priority_1, x = _.priority_1;
                        k = mo(y, x);
                    }
                    return k;
                };
            }
            function _s() { this.FILTER_PASSES_1 = 2, this.FILTER_MAX_OFFSET_1 = .55, this.CURVE_CHORD_ERROR_1 = .85, this.MAX_CONTOUR_FAN_1 = 4, this.POISSON_RIM_TOLERANCE_1 = .8, this.SQRT3_2__1 = .8660254037844386, this.FAN_REPAIR_PASSES_1 = 3, this.CORNER_TURN_1 = 1.2, this.MAX_CURVE_DENSITY_1 = 12, this.MAX_BOUNDARY_POINTS_PER_LOOP_1 = 480, this.MAX_QUALITY_REFINEMENT_POINTS_1 = 512, this.MAX_INTERIOR_SAMPLES_1 = 1200, this.MAX_INTERNAL_EDGE_FACTOR_1 = 1.72; }
            l(_s).generate_3vrhsf_k$ = function (t, a, _, c, k, y, x, E, N, R, T, S, O, C, L) {
                var P, Y, H, F, X, K;
                if (t <= 0 || a <= 0)
                    K = !0;
                else {
                    var ee = qr(t), U = B(ee, qr(a)), Z = B(U, qr(4));
                    K = Qn(Z, qr(_.length)) > 0;
                }
                if (K ? X = !0 : X = !Ir(k), X ? F = !0 : F = !Ir(y), F ? H = !0 : H = !Ir(x), H ? Y = !0 : Y = !Ir(N), Y ? P = !0 : P = N < 0, P)
                    return null;
                var ne = Ir(C) && C > 1 ? C : 1, re = $_.reduce_harxjw_k$(t, a, _, ne > 1 ? O / ne : O);
                if (re != null) {
                    var he = O / re.scale_1, se = i_(rt, re.width_1, re.height_1, re.rgba_1, c, k * he, y * he, x * he, E, N * he, R, T, S, he, Us().radius_skxq5c_k$(L, he));
                    return se == null ? null : p1(rt, se, re.scale_1);
                }
                var fe;
                ne > 1 ? fe = Math.max(1, O) : fe = 1;
                var ue = fe;
                return i_(this, t, a, _, c, k * ue, y * ue, x * ue, E, N * ue, R, T, S, ue, Us().radius_skxq5c_k$(L, ue));
            }, l(_s).generate$default_jgojso_k$ = function (t, a, _, c, k, y, x, E, N, R, T, S, O, C, L, P) {
                y = y === z ? k * 1.35 : y;
                var Y;
                if (x === z) {
                    var H = k * .1, F = Math.max(.8, H);
                    Y = Math.min(2.75, F);
                }
                else
                    Y = x;
                return x = Y, E = E === z ? Zs() : E, N = N === z ? 10 : N, R = R === z ? Ha() : R, T = T === z ? !1 : T, S = S === z ? new ga : S, O = O === z ? 1 : O, C = C === z ? 1 : C, L = L === z ? 0 : L, P === z ? this.generate_3vrhsf_k$(t, a, _, c, k, y, x, E, N, R, T, S, O, C, L) : P.generate_3vrhsf_k$.call(this, t, a, _, c, k, y, x, E, N, R, T, S, O, C, L);
            };
            var rt;
            function cr(t, a, _) { this.rgba_1 = t, this.hardThreshold_1 = a, this.opaquePixels_1 = _; }
            l(cr).toString = function () { return "Result(rgba=" + m(this.rgba_1) + ", hardThreshold=" + this.hardThreshold_1 + ", opaquePixels=" + this.opaquePixels_1 + ")"; }, l(cr).hashCode = function () { var t = W(this.rgba_1); return t = h(t, 31) + this.hardThreshold_1 | 0, t = h(t, 31) + this.opaquePixels_1 | 0, t; }, l(cr).equals = function (t) { return this === t ? !0 : !(!(t instanceof cr) || !le(this.rgba_1, t.rgba_1) || this.hardThreshold_1 !== t.hardThreshold_1 || this.opaquePixels_1 !== t.opaquePixels_1); };
            function hs(t, a, _, c) { return t[h(h(c, a) + _ | 0, 4) + 3 | 0] & 255; }
            function g_() { }
            l(g_).process_qf7m5l_k$ = function (t, a, _, c) {
                if (t <= 0 || a <= 0)
                    return null;
                var k = h(t, a), y = new Int8Array(k), x = new Int8Array(k), E = 0;
                if (E < a)
                    do {
                        var N = E;
                        E = E + 1 | 0;
                        var R = 0;
                        if (R < t)
                            do {
                                var T = R;
                                R = R + 1 | 0;
                                var S = T - 1 | 0, O = Math.max(0, S), C = hs(_, t, O, N), L = hs(_, t, T, N), P = hs(_, t, Zi(T + 1 | 0, t - 1 | 0), N);
                                y[h(N, t) + T | 0] = w((((C + h(L, 2) | 0) + P | 0) + 2 | 0) / 4 | 0);
                            } while (R < t);
                    } while (E < a);
                var Y = new Int32Array(256), H = 0, F = 0;
                if (F < a)
                    do {
                        var X = F;
                        F = F + 1 | 0;
                        var K = X - 1 | 0, ee = Math.max(0, K), U = Zi(X + 1 | 0, a - 1 | 0), Z = 0;
                        if (Z < t)
                            do {
                                var ne = Z;
                                Z = Z + 1 | 0;
                                var re = ((((y[h(ee, t) + ne | 0] & 255) + h(y[h(X, t) + ne | 0] & 255, 2) | 0) + (y[h(U, t) + ne | 0] & 255) | 0) + 2 | 0) / 4 | 0;
                                x[h(X, t) + ne | 0] = w(re), re > 0 && (Y[re] = Y[re] + 1 | 0, H = H + 1 | 0);
                            } while (Z < t);
                    } while (F < a);
                if (H === 0)
                    return null;
                var he = H * .95, se = Math.ceil(he), fe = Ge(Or(se), 1), ue = 0, ke = 255, ge = 1;
                if (ge <= 255)
                    e: do {
                        var we = ge;
                        if (ge = ge + 1 | 0, ue = ue + Y[we] | 0, ue >= fe) {
                            ke = we;
                            break e;
                        }
                    } while (ge <= 255);
                var Ae = xe(c, 1, 255), $e = Or(ke * .45 + .5), be = Math.max(Ae, $e), me = new Int8Array(h(k, 4)), Re = 0, Oe = 0;
                if (Oe < k)
                    do {
                        var Me = Oe;
                        Oe = Oe + 1 | 0, (x[Me] & 255) >= be && (me[h(Me, 4) + 3 | 0] = -1, Re = Re + 1 | 0);
                    } while (Oe < k);
                return Re === 0 ? null : new cr(me, be, Re);
            };
            var zo;
            function wh(t, a, _, c) { this.width_1 = t, this.height_1 = a, this.rgba_1 = _, this.scale_1 = c; }
            function de(t, a, _) {
                var c = new Int32Array(h(a + 1 | 0, 2)), k = 0;
                if (k < a)
                    do {
                        var y = k;
                        k = k + 1 | 0;
                        var x = y * t, E = Math.floor(x), N = xe(Or(E), 0, _ - 1 | 0), R = (y + 1 | 0) * t, T = Math.ceil(R), S = xe(Or(T), N + 1 | 0, _);
                        c[h(y, 2)] = N, c[h(y, 2) + 1 | 0] = S;
                    } while (k < a);
                return c;
            }
            function ls() { this.REFERENCE_SIDE_1 = 2048, this.MIN_REDUCTION_1 = 1.05, this.MAX_DETAIL_1 = 4, this.MAX_WORKING_PIXELS_1 = 1048576; }
            l(ls).reduce_harxjw_k$ = function (t, a, _, c) {
                if (!Ir(c) || c < 1.05 || t <= 0 || a <= 0)
                    return null;
                var k = c, y = t / k, x = Math.ceil(y), E = Or(x), N = Math.max(1, E), R = a / k, T = Math.ceil(R), S = Or(T), O = Math.max(1, S), C = de(k, N, t), L = de(k, O, a), P = new Int8Array(h(N, a)), Y = 0;
                if (Y < a)
                    do {
                        var H = Y;
                        Y = Y + 1 | 0;
                        var F = h(H, t), X = 0;
                        if (X < N)
                            do {
                                var K = X;
                                X = X + 1 | 0;
                                var ee = 0, U = C[h(K, 2)], Z = C[h(K, 2) + 1 | 0];
                                if (U < Z)
                                    e: do {
                                        var ne = U;
                                        U = U + 1 | 0;
                                        var re = _[h(F + ne | 0, 4) + 3 | 0] & 255;
                                        if (re > ee && (ee = re, ee === 255))
                                            break e;
                                    } while (U < Z);
                                P[h(H, N) + K | 0] = w(ee);
                            } while (X < N);
                    } while (Y < a);
                var he = new Int8Array(h(h(N, O), 4)), se = 0;
                if (se < O)
                    do {
                        var fe = se;
                        se = se + 1 | 0;
                        var ue = L[h(fe, 2)], ke = L[h(fe, 2) + 1 | 0], ge = 0;
                        if (ge < N)
                            do {
                                var we = ge;
                                ge = ge + 1 | 0;
                                var Ae = 0, $e = ue;
                                if ($e < ke)
                                    e: do {
                                        var be = $e;
                                        $e = $e + 1 | 0;
                                        var me = P[h(be, N) + we | 0] & 255;
                                        if (me > Ae && (Ae = me, Ae === 255))
                                            break e;
                                    } while ($e < ke);
                                he[h(h(fe, N) + we | 0, 4) + 3 | 0] = w(Ae);
                            } while (ge < N);
                    } while (se < O);
                return new wh(N, O, he, k);
            };
            var $_;
            function mh(t, a, _, c) { return (a[c] + c * c - (a[_] + _ * _)) / (2 * (c - _ | 0)); }
            function fs() { p_ = this, this.range_1 = Qi(0, 64), this.INF_1 = 536870911; }
            l(fs).radius_skxq5c_k$ = function (t, a) { return !Ir(t) || t <= 0 ? 0 : eh(t, this.range_1.get_endInclusive_r07xpi_k$()) * a / 2; }, l(fs).close_kdh6em_k$ = function (t, a, _, c) {
                if (!(c >= .5) || t <= 0 || a <= 0)
                    return !1;
                var k = Math.ceil(c), y = Or(k) + 1 | 0, x = t + h(y, 2) | 0, E = a + h(y, 2) | 0, N = Ji(h(x, E)), R = !1, T = 0;
                if (T < a)
                    do {
                        var S = T;
                        T = T + 1 | 0;
                        var O = h(S + y | 0, x) + y | 0, C = 0;
                        if (C < t)
                            do {
                                var L = C;
                                C = C + 1 | 0, _[h(h(S, t) + L | 0, 4) + 3 | 0] !== 0 && (N[O + L | 0] = !0, R = !0);
                            } while (C < t);
                    } while (T < a);
                if (!R)
                    return !1;
                for (var P = c * c, Y = this.squaredDistance_tnqrzu_k$(x, E, N), H = 0, F = h(x, E), X = Ji(F); H < F;) {
                    var K = H;
                    X[K] = Y[K] > P, H = H + 1 | 0;
                }
                var ee = X, U = this.squaredDistance_tnqrzu_k$(x, E, ee), Z = !1, ne = 0;
                if (ne < a)
                    do {
                        var re = ne;
                        ne = ne + 1 | 0;
                        var he = h(re + y | 0, x) + y | 0, se = 0;
                        if (se < t)
                            do {
                                var fe = se;
                                se = se + 1 | 0;
                                var ue = h(h(re, t) + fe | 0, 4) + 3 | 0;
                                _[ue] === 0 && U[he + fe | 0] > P && (_[ue] = -1, Z = !0);
                            } while (se < t);
                    } while (ne < a);
                return Z;
            }, l(fs).squaredDistance_tnqrzu_k$ = function (t, a, _) {
                var c = new Int32Array(h(t, a)), k = 0;
                if (k < t)
                    do {
                        var y = k;
                        k = k + 1 | 0;
                        var x = -1, E = 0;
                        if (E < a)
                            do {
                                var N = E;
                                E = E + 1 | 0;
                                var R = h(N, t) + y | 0;
                                _[R] && (x = N), c[R] = x < 0 ? 536870911 : N - x | 0;
                            } while (E < a);
                        x = -1;
                        var T = a - 1 | 0;
                        if (0 <= T)
                            do {
                                var S = T;
                                T = T + -1 | 0;
                                var O = h(S, t) + y | 0;
                                _[O] && (x = S), x >= 0 && (x - S | 0) < c[O] && (c[O] = x - S | 0);
                            } while (0 <= T);
                        var C = 0;
                        if (C < a)
                            do {
                                var L = C;
                                C = C + 1 | 0;
                                var P = h(L, t) + y | 0, Y = c[P];
                                c[P] = Y >= 536870911 ? 536870911 : h(Y, Y);
                            } while (C < a);
                    } while (k < t);
                var H = new Int32Array(t), F = new Int32Array(t), X = new Float64Array(t + 1 | 0), K = 0;
                if (K < a)
                    e: do {
                        var ee = K;
                        K = K + 1 | 0;
                        var U = h(ee, t), Z = 0;
                        if (Z < t)
                            do {
                                var ne = Z;
                                Z = Z + 1 | 0, H[ne] = c[U + ne | 0];
                            } while (Z < t);
                        var re = -1, he = 0;
                        if (he < t)
                            r: do {
                                var se = he;
                                if (he = he + 1 | 0, H[se] >= 536870911)
                                    continue r;
                                if (re < 0) {
                                    re = 0, F[0] = se, X[0] = -1 / 0, X[1] = 1 / 0;
                                    continue r;
                                }
                                var fe = mh(this, H, F[re], se);
                                t: for (; fe <= X[re];) {
                                    if (re = re - 1 | 0, re < 0)
                                        break t;
                                    fe = mh(this, H, F[re], se);
                                }
                                re < 0 ? (re = 0, F[0] = se, X[0] = -1 / 0) : (re = re + 1 | 0, F[re] = se, X[re] = fe), X[re + 1 | 0] = 1 / 0;
                            } while (he < t);
                        if (re < 0)
                            continue e;
                        var ue = 0, ke = 0;
                        if (ke < t)
                            do {
                                var ge = ke;
                                for (ke = ke + 1 | 0; X[ue + 1 | 0] < ge;)
                                    ue = ue + 1 | 0;
                                var we = ge - F[ue] | 0, Ae = U + ge | 0, $e = h(we, we) + H[F[ue]] | 0, be = Math.max(0, $e);
                                c[Ae] = Zi(be, 536870911);
                            } while (ke < t);
                    } while (K < a);
                return c;
            };
            var p_;
            function Us() { return p_ == null && new fs, p_; }
            var yh, xh, Ks, bh, w_;
            function S1() { return [Ha(), zh(), Nh(), jh(), Rh()]; }
            function O1() { return m_ == null && (m_ = yo(S1())), m_; }
            var Ih;
            function Js() {
                if (Ih)
                    return $;
                Ih = !0, yh = new vs("GRADED_POISSON", 0), xh = new vs("ADAPTIVE_QUADTREE", 1), Ks = new vs("SIMPLE_TRIANGLES", 2), bh = new vs("TRIANGLE_FRACTAL", 3), w_ = new vs("CONTOUR_PAVING", 4);
            }
            var m_;
            function vs(t, a) { wi.call(this, t, a); }
            var No, Ra, y_;
            function q1() { return [Zs(), x_(), Ch()]; }
            function T1() { return jo == null && (jo = yo(q1())), jo; }
            var Eh;
            function bi() {
                if (Eh)
                    return $;
                Eh = !0, No = new Ro("SINGLE", 0), Ra = new Ro("DOUBLE", 1), y_ = new Ro("TRIPLE", 2);
            }
            var jo;
            function Ro(t, a) { wi.call(this, t, a); }
            function Qr() { }
            function Ii(t, a, _) { t = t === z ? 2 : t, a = a === z ? 1 : a, _ = _ === z ? .45 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.jitter_1 = _; }
            l(Ii).toString = function () { return "PoissonFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", jitter=" + this.jitter_1 + ")"; }, l(Ii).hashCode = function () { var t = Na(this.edgeRatio_1); return t = h(t, 31) + Na(this.gradation_1) | 0, t = h(t, 31) + Na(this.jitter_1) | 0, t; }, l(Ii).equals = function (t) { return this === t ? !0 : !(!(t instanceof Ii) || !le(this.edgeRatio_1, t.edgeRatio_1) || !le(this.gradation_1, t.gradation_1) || !le(this.jitter_1, t.jitter_1)); };
            function Ah() { }
            function sn(t, a, _) { t = t === z ? 2 : t, a = a === z ? 1 : a, _ = _ === z ? 0 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.angle_1 = _; }
            l(sn).toString = function () { return "LatticeFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", angle=" + this.angle_1 + ")"; }, l(sn).hashCode = function () { var t = Na(this.edgeRatio_1); return t = h(t, 31) + Na(this.gradation_1) | 0, t = h(t, 31) + Na(this.angle_1) | 0, t; }, l(sn).equals = function (t) { return this === t ? !0 : !(!(t instanceof sn) || !le(this.edgeRatio_1, t.edgeRatio_1) || !le(this.gradation_1, t.gradation_1) || !le(this.angle_1, t.angle_1)); };
            function Mh() { }
            function Tn(t, a, _) { t = t === z ? 2 : t, a = a === z ? 1 : a, _ = _ === z ? 12 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.maxRows_1 = _; }
            l(Tn).toString = function () { return "PavingFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", maxRows=" + this.maxRows_1 + ")"; }, l(Tn).hashCode = function () { var t = Na(this.edgeRatio_1); return t = h(t, 31) + Na(this.gradation_1) | 0, t = h(t, 31) + this.maxRows_1 | 0, t; }, l(Tn).equals = function (t) { return this === t ? !0 : !(!(t instanceof Tn) || !le(this.edgeRatio_1, t.edgeRatio_1) || !le(this.gradation_1, t.gradation_1) || this.maxRows_1 !== t.maxRows_1); };
            function ba() { Fn = this, this.edgeRatio_1 = Qi(1, 4), this.gradation_1 = Qi(.25, 4), this.jitter_1 = Qi(0, 1), this.angle_1 = Qi(0, 90), this.maxRows_1 = rh(0, 24); }
            var Fn;
            function ai() { return Fn == null && new ba, Fn; }
            function Ca() { }
            function ga(t, a, _, c) { t = t === z ? new Ii : t, a = a === z ? new sn : a, _ = _ === z ? new sn(z, 2) : _, c = c === z ? new Tn : c, this.poisson_1 = t, this.quadtree_1 = a, this.fractal_1 = _, this.paving_1 = c; }
            l(ga).toString = function () { return "MeshFillParameters(poisson=" + this.poisson_1.toString() + ", quadtree=" + this.quadtree_1.toString() + ", fractal=" + this.fractal_1.toString() + ", paving=" + this.paving_1.toString() + ")"; }, l(ga).hashCode = function () { var t = this.poisson_1.hashCode(); return t = h(t, 31) + this.quadtree_1.hashCode() | 0, t = h(t, 31) + this.fractal_1.hashCode() | 0, t = h(t, 31) + this.paving_1.hashCode() | 0, t; }, l(ga).equals = function (t) { return this === t ? !0 : !(!(t instanceof ga) || !this.poisson_1.equals(t.poisson_1) || !this.quadtree_1.equals(t.quadtree_1) || !this.fractal_1.equals(t.fractal_1) || !this.paving_1.equals(t.paving_1)); };
            function Ha() { return Js(), yh; }
            function zh() { return Js(), xh; }
            function Nh() { return Js(), Ks; }
            function jh() { return Js(), bh; }
            function Rh() { return Js(), w_; }
            function Zs() { return bi(), No; }
            function x_() { return bi(), Ra; }
            function Ch() { return bi(), y_; }
            function F1(t, a, _, c) {
                var k = a.length, y = a.slice(), x = _.slice(), E = 0;
                if (E < k)
                    e: do {
                        var N = E;
                        if (E = E + 1 | 0, !c[N])
                            continue e;
                        var R = ((N - 1 | 0) + k | 0) % k | 0, T = (N + 1 | 0) % k | 0, S = a[R] + a[N] * 2 + a[T], O = _[R] + _[N] * 2 + _[T], C = o(S, O);
                        C > 1e-9 && (y[N] = S / C, x[N] = O / C);
                    } while (E < k);
                var L = y.length, P = y;
                th(P, a, 0, 0, L);
                var Y = x.length, H = x;
                th(H, _, 0, 0, Y);
            }
            function Ei(t, a, _, c) {
                for (var k = jn(a), y = { _v: 0 }, x = D(ce(a, 10)), E = a.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                    for (var N = E.next_20eer_k$(), R = 0, T = N.get_size_woubt6_k$(), S = new Int32Array(T); R < T;) {
                        var O = R;
                        S[O] = y._v + O | 0, R = R + 1 | 0;
                    }
                    y._v = y._v + N.get_size_woubt6_k$() | 0, x.add_utx5q5_k$(S);
                }
                var C = x, L = new Int32Array(k.get_size_woubt6_k$()), P = 0, Y = a.get_size_woubt6_k$() - 1 | 0;
                if (P <= Y)
                    do {
                        var H = P;
                        P = P + 1 | 0;
                        var F = 0, X = C.get_c1px32_k$(H).length - 1 | 0;
                        if (F <= X)
                            do {
                                var K = F;
                                F = F + 1 | 0, L[C.get_c1px32_k$(H)[K]] = h(K, 2) + (_[H] ? 1 : 0) | 0;
                            } while (F <= X);
                    } while (P <= Y);
                for (var ee = po(), U = t.stripTriangles_rmzodi_k$(C, _).iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                    var Z = U.next_20eer_k$(), ne = k.get_c1px32_k$(Z.a_1), re = k.get_c1px32_k$(Z.b_1), he = k.get_c1px32_k$(Z.c_1), se = Et(ne, re), fe = Et(re, he), ue = Et(he, ne), ke = Math.max(fe, ue), ge = Math.max(se, ke), we = ht(ne, re, he), Ae = ge * c;
                    if (we <= Math.max(1e-8, Ae)) {
                        var $e = L[Z.a_1];
                        ee.add_utx5q5_k$($e);
                        var be = L[Z.b_1];
                        ee.add_utx5q5_k$(be);
                        var me = L[Z.c_1];
                        ee.add_utx5q5_k$(me);
                    }
                }
                return ee;
            }
            function Sh(t, a) {
                for (var _ = Ji(t), c = a.iterator_jk1svi_k$(); c.hasNext_bitz1p_k$();) {
                    var k = c.next_20eer_k$(), y = -3;
                    if (y <= 3)
                        do {
                            var x = y;
                            y = y + 1 | 0, _[(((k + x | 0) % t | 0) + t | 0) % t | 0] = !0;
                        } while (y <= 3);
                }
                return _;
            }
            function Xt() { this.THICKNESS_SHARE_1 = .45, this.WIDTH_SLOPE_1 = .4, this.FOLD_ITERATIONS_1 = 16, this.FOLD_REACH_1 = 3, this.FOLD_SHRINK_1 = .75, this.SLIVER_RATIO_1 = .2, this.FOLD_RATIO_1 = 1e-4, this.MIN_OUTWARD_1 = 2, this.MIN_OUTWARD_SHARE_1 = .3, this.NARROW_SCALE_1 = .35, this.NARROW_FRACTION_1 = .3; }
            l(Xt).interleave_sjs30i_k$ = function (t) {
                var a = Ie(t), _ = ae(), c = a.first_1, k = a.last_1;
                if (c <= k)
                    do {
                        var y = c;
                        c = c + 1 | 0;
                        var x = y, E = jt([t.get_c1px32_k$(x), Ur(Rt(t.get_c1px32_k$(x), t.get_c1px32_k$((x + 1 | 0) % t.get_size_woubt6_k$() | 0), .5))]);
                        Wr(_, E);
                    } while (y !== k);
                return _;
            }, l(Xt).orientInterleaved_y4fxqo_k$ = function (t, a) {
                if (Pn(t) > 0 === a) {
                    for (var _ = D(ce(t, 10)), c = t.iterator_jk1svi_k$(); c.hasNext_bitz1p_k$();) {
                        var k = c.next_20eer_k$(), y = Ur(k);
                        _.add_utx5q5_k$(y);
                    }
                    return _;
                }
                for (var x = t_(t), E = xo(Ki(x, 1), Nn(x)), N = D(ce(E, 10)), R = E.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var T = R.next_20eer_k$(), S = Ur(T);
                    N.add_utx5q5_k$(S);
                }
                return N;
            }, l(Xt).stations_q0n09y_k$ = function (t) {
                for (var a = ae(), _ = 0, c = t.iterator_jk1svi_k$(); c.hasNext_bitz1p_k$();) {
                    var k = c.next_20eer_k$(), y = _;
                    _ = y + 1 | 0, (Ue(y) % 2 | 0) === 0 && a.add_utx5q5_k$(k);
                }
                return a;
            }, l(Xt).rowOffsets_c7y14t_k$ = function (t, a) {
                var _;
                switch (t.ordinal_1) {
                    case 0:
                        _ = new Float64Array([0]);
                        break;
                    case 1:
                        _ = new Float64Array([-a * .5, a * .5]);
                        break;
                    case 2:
                        _ = new Float64Array([-a, 0, a]);
                        break;
                    default:
                        Br();
                        break;
                }
                return _;
            }, l(Xt).rowStaggered_et5rm9_k$ = function (t) {
                var a;
                switch (t.ordinal_1) {
                    case 0:
                        a = bo([!1]);
                        break;
                    case 1:
                        a = bo([!1, !0]);
                        break;
                    case 2:
                        a = bo([!1, !0, !1]);
                        break;
                    default:
                        Br();
                        break;
                }
                return a;
            }, l(Xt).build_hz8kn9_k$ = function (t, a, _, c) {
                var k;
                if (a.equals(Zs()) || _ <= .001)
                    k = !0;
                else {
                    var y;
                    e: {
                        var x;
                        if (We(t, ur) ? x = t.isEmpty_y1axqb_k$() : x = !1, x) {
                            y = !1;
                            break e;
                        }
                        for (var E = t.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                            var N = E.next_20eer_k$();
                            if (N.get_size_woubt6_k$() < 6 || (N.get_size_woubt6_k$() % 2 | 0) !== 0) {
                                y = !0;
                                break e;
                            }
                        }
                        y = !1;
                    }
                    k = y;
                }
                if (k)
                    return null;
                for (var R = this.rowOffsets_c7y14t_k$(a, _), T = this.rowStaggered_et5rm9_k$(a), S = -Vi(R), O = e_(R), C = new Hn(t, _), L = c.isEmpty_y1axqb_k$() ? null : new Hn(c, _), P = ae(), Y = t.iterator_jk1svi_k$(); Y.hasNext_bitz1p_k$();) {
                    for (var H = Y.next_20eer_k$(), F = H.get_size_woubt6_k$(), X = this.smoothedNormals$default_5qrp5l_k$(H), K = X.component1_7eebsc_k$(), ee = X.component2_7eebsb_k$(), U = 0, Z = new Float64Array(F); U < F;) {
                        var ne = U;
                        Z[ne] = Yr(H.get_c1px32_k$(ne), H.get_c1px32_k$((ne + 1 | 0) % F | 0)), U = U + 1 | 0;
                    }
                    for (var re = Z, he = new Float64Array(F), se = new Float64Array(F), fe = Rn(re).get_c1px32_k$(F / 2 | 0) * 2, ue = .3 * fe, ke = Math.max(2, ue), ge = Math.min(S, ke), we = 0, Ae = new Float64Array(F); we < F;)
                        Ae[we] = 1, we = we + 1 | 0;
                    var $e = Ae, be = new Float64Array(F), me = null, Re = null, Oe = (S + O) / .45 * 1.01 + 1e-6, Me = 0;
                    if (Me <= 16)
                        e: do {
                            var Te = Me;
                            Me = Me + 1 | 0;
                            var Ne = 0;
                            if (Ne < F)
                                do {
                                    var Se = Ne;
                                    Ne = Ne + 1 | 0;
                                    var nr = H.get_c1px32_k$(Se);
                                    he[Se] = .45 * C.rayDistance_wtp2i6_k$(nr, K[Se], ee[Se], Oe);
                                    var Le = .45 * C.rayDistance_wtp2i6_k$(nr, -K[Se], -ee[Se], Oe);
                                    if (L != null) {
                                        var qe = Le, ze = .45 * L.rayDistance_wtp2i6_k$(nr, -K[Se], -ee[Se], Oe);
                                        Le = Math.min(qe, ze);
                                    }
                                    se[Se] = Le;
                                } while (Ne < F);
                            for (var He = 0, Ye = new Float64Array(F); He < F;) {
                                var _r = He, er = se[_r], rr = Math.min(S, er);
                                Ye[_r] = Math.max(rr, ge) * $e[_r], He = He + 1 | 0;
                            }
                            var Ve = Ye;
                            this.minSmooth_pw27yc_k$(Ve, re, .4);
                            for (var Xe = 0, Je = new Float64Array(F); Xe < F;) {
                                var Fe = Xe, Be = Ve[Fe] - se[Fe];
                                Je[Fe] = Math.max(0, Be), Xe = Xe + 1 | 0;
                            }
                            var sr = Je, hr = sr.slice();
                            this.maxSmooth_lfr7y_k$(sr, re, .4);
                            var tr = 0;
                            if (tr < F)
                                do {
                                    var lr = tr;
                                    tr = tr + 1 | 0;
                                    var pr = hr[lr], fr = sr[lr], dr = he[lr] - O, ir = Math.max(0, dr), Mr = Math.min(fr, ir);
                                    sr[lr] = Math.max(pr, Mr);
                                } while (tr < F);
                            for (var wr = 0, mr = new Float64Array(F); wr < F;) {
                                var kr = wr, yr = (he[kr] - sr[kr]) / O, xr = Math.min(1, yr);
                                mr[kr] = _t(xr, 0) * $e[kr], wr = wr + 1 | 0;
                            }
                            be = mr, this.minSmooth_pw27yc_k$(be, re, .4 / O);
                            var Cr = ah(R), zr = D(ce(Cr, 10)), Nr = Cr.first_1, ar = Cr.last_1;
                            if (Nr <= ar)
                                do {
                                    var Pr = Nr;
                                    Nr = Nr + 1 | 0;
                                    var jr = Pr, Lr = T[jr] ? 1 : 0, br = F / 2 | 0, nt = D(br), gr = 0;
                                    if (gr < br)
                                        do {
                                            var et = gr;
                                            gr = gr + 1 | 0;
                                            var Er = h(et, 2) + Lr | 0, Rr = R[jr] < 0 ? R[jr] / S * Ve[Er] : R[jr] * be[Er], it = sr[Er] + Rr, Kr = Ur(new Fr(H.get_c1px32_k$(Er).x_1 + K[Er] * it, H.get_c1px32_k$(Er).y_1 + ee[Er] * it));
                                            nt.add_utx5q5_k$(Kr);
                                        } while (gr < br);
                                    zr.add_utx5q5_k$(nt);
                                } while (Pr !== ar);
                            var Jr = zr, st = Ei(this, Jr, T, .2);
                            if (st.isEmpty_y1axqb_k$()) {
                                me = Jr;
                                break e;
                            }
                            var Xr = Ei(this, Jr, T, 1e-4);
                            Xr.isEmpty_y1axqb_k$() && (Re = Jr);
                            var vt = Sh(F, st), ut = 0;
                            if (ut < 2)
                                do
                                    ut = ut + 1 | 0, F1(Ia, K, ee, vt);
                                while (ut < 2);
                            var kt;
                            if ((Te % 2 | 0) === 1 ? kt = !Xr.isEmpty_y1axqb_k$() : kt = !1, kt) {
                                var Ct = Sh(F, Xr), xt = 0;
                                if (xt < F)
                                    do {
                                        var ct = xt;
                                        xt = xt + 1 | 0, Ct[ct] && ($e[ct] = $e[ct] * .75);
                                    } while (xt < F);
                            }
                        } while (Me <= 16);
                    var bt = me;
                    if (me = bt ?? Re, me == null)
                        return null;
                    for (var wt = 0, St = be, mt = 0, Ot = St.length; mt < Ot;) {
                        var At = St[mt];
                        mt = mt + 1 | 0, At < .35 && (wt = wt + 1 | 0);
                    }
                    if (wt > F * .3)
                        return null;
                    var Tt = me;
                    P.add_utx5q5_k$(Tt);
                }
                var gt = 0, fa = R.length - 1 | 0;
                if (gt <= fa)
                    do {
                        var Dt = gt;
                        gt = gt + 1 | 0;
                        for (var Mt = D(ce(P, 10)), qt = P.iterator_jk1svi_k$(); qt.hasNext_bitz1p_k$();) {
                            var Wt = qt.next_20eer_k$(), Ht = Wt.get_c1px32_k$(Dt);
                            Mt.add_utx5q5_k$(Ht);
                        }
                        if (!ni(Mt))
                            return null;
                    } while (gt <= fa);
                return P;
            }, l(Xt).stripTriangles_rmzodi_k$ = function (t, a) {
                var _ = ae(), c = 0, k = $n(t);
                if (c < k)
                    do {
                        var y = c;
                        c = c + 1 | 0;
                        for (var x = t.get_c1px32_k$(y + 1 | 0).length, E = 0, N = new Int32Array(x); E < x;) {
                            var R = E;
                            N[R] = a[y] ? ((R - 1 | 0) + x | 0) % x | 0 : R, E = E + 1 | 0;
                        }
                        var T = N, S = this.zipRows_5apa29_k$(t.get_c1px32_k$(y), t.get_c1px32_k$(y + 1 | 0), T);
                        Wr(_, S);
                    } while (c < k);
                return _;
            }, l(Xt).zipRows_5apa29_k$ = function (t, a, _) {
                var c = t.length, k = a.length, y = ae(), x = 0;
                if (x < k)
                    do {
                        var E = x;
                        x = x + 1 | 0;
                        var N = _[E], R = (((_[(E + 1 | 0) % k | 0] - N | 0) % c | 0) + c | 0) % c | 0;
                        R === 0 && (R = c);
                        var T = N + ((R + 1 | 0) / 2 | 0) | 0, S = N, O = N + R | 0;
                        if (S < O)
                            do {
                                var C = S;
                                S = S + 1 | 0;
                                var L = C < T ? a[E] : a[(E + 1 | 0) % k | 0], P = new ft(t[C % c | 0], t[(C + 1 | 0) % c | 0], L);
                                y.add_utx5q5_k$(P);
                            } while (S < O);
                        var Y = new ft(t[T % c | 0], a[(E + 1 | 0) % k | 0], a[E]);
                        y.add_utx5q5_k$(Y);
                    } while (x < k);
                return y;
            }, l(Xt).smoothedNormals_3j97ky_k$ = function (t, a) {
                var _ = t.get_size_woubt6_k$(), c = { _v: new Float64Array(_) }, k = { _v: new Float64Array(_) }, y = 0;
                if (y < _)
                    do {
                        var x = y;
                        y = y + 1 | 0;
                        var E = t.get_c1px32_k$(((x - 1 | 0) + _ | 0) % _ | 0), N = t.get_c1px32_k$((x + 1 | 0) % _ | 0), R = N.x_1 - E.x_1, T = N.y_1 - E.y_1, S = o(R, T), O = _t(S, 1e-8);
                        c._v[x] = (N.x_1 - E.x_1) / O, k._v[x] = (N.y_1 - E.y_1) / O;
                    } while (y < _);
                var C = 0;
                if (C < a)
                    do {
                        C = C + 1 | 0;
                        var L = new Float64Array(_), P = new Float64Array(_), Y = 0;
                        if (Y < _)
                            do {
                                var H = Y;
                                Y = Y + 1 | 0;
                                var F = ((H - 1 | 0) + _ | 0) % _ | 0, X = (H + 1 | 0) % _ | 0, K = c._v[F] + c._v[H] * 2 + c._v[X], ee = k._v[F] + k._v[H] * 2 + k._v[X], U = o(K, ee);
                                U < 1e-9 ? (L[H] = c._v[H], P[H] = k._v[H]) : (L[H] = K / U, P[H] = ee / U);
                            } while (Y < _);
                        c._v = L, k._v = P;
                    } while (C < a);
                for (var Z = 0, ne = new Float64Array(_); Z < _;) {
                    var re = Z;
                    ne[re] = -k._v[re], Z = Z + 1 | 0;
                }
                for (var he = 0, se = new Float64Array(_); he < _;) {
                    var fe = he;
                    se[fe] = c._v[fe], he = he + 1 | 0;
                }
                return ye(ne, se);
            }, l(Xt).smoothedNormals$default_5qrp5l_k$ = function (t, a, _) { return a = a === z ? 2 : a, _ === z ? this.smoothedNormals_3j97ky_k$(t, a) : _.smoothedNormals_3j97ky_k$.call(this, t, a); }, l(Xt).minSmooth_pw27yc_k$ = function (t, a, _) {
                var c = t.length, k = 0;
                if (k < 2)
                    do {
                        k = k + 1 | 0;
                        var y = 1;
                        if (y <= c)
                            do {
                                var x = y;
                                y = y + 1 | 0;
                                var E = x % c | 0, N = x - 1 | 0, R = t[E], T = t[N] + _ * a[N];
                                t[E] = Math.min(R, T);
                            } while (x !== c);
                        var S = c - 1 | 0;
                        if (0 <= S)
                            do {
                                var O = S;
                                S = S + -1 | 0;
                                var C = (O + 1 | 0) % c | 0, L = t[O], P = t[C] + _ * a[O];
                                t[O] = Math.min(L, P);
                            } while (0 <= S);
                    } while (k < 2);
            }, l(Xt).maxSmooth_lfr7y_k$ = function (t, a, _) {
                var c = t.length, k = 0;
                if (k < 2)
                    do {
                        k = k + 1 | 0;
                        var y = 1;
                        if (y <= c)
                            do {
                                var x = y;
                                y = y + 1 | 0;
                                var E = x % c | 0, N = x - 1 | 0, R = t[E], T = t[N] - _ * a[N];
                                t[E] = Math.max(R, T);
                            } while (x !== c);
                        var S = c - 1 | 0;
                        if (0 <= S)
                            do {
                                var O = S;
                                S = S + -1 | 0;
                                var C = (O + 1 | 0) % c | 0, L = t[O], P = t[C] - _ * a[O];
                                t[O] = Math.max(L, P);
                            } while (0 <= S);
                    } while (k < 2);
            };
            var Ia;
            function Fr(t, a) { this.x_1 = t, this.y_1 = a; }
            l(Fr).toString = function () { return "Point(x=" + this.x_1 + ", y=" + this.y_1 + ")"; }, l(Fr).hashCode = function () { var t = Na(this.x_1); return t = h(t, 31) + Na(this.y_1) | 0, t; }, l(Fr).equals = function (t) { return this === t ? !0 : !(!(t instanceof Fr) || !le(this.x_1, t.x_1) || !le(this.y_1, t.y_1)); };
            function ft(t, a, _) { this.a_1 = t, this.b_1 = a, this.c_1 = _; }
            l(ft).toString = function () { return "Triangle(a=" + this.a_1 + ", b=" + this.b_1 + ", c=" + this.c_1 + ")"; }, l(ft).hashCode = function () { var t = this.a_1; return t = h(t, 31) + this.b_1 | 0, t = h(t, 31) + this.c_1 | 0, t; }, l(ft).equals = function (t) { return this === t ? !0 : !(!(t instanceof ft) || this.a_1 !== t.a_1 || this.b_1 !== t.b_1 || this.c_1 !== t.c_1); };
            function Ln(t, a) { this.low_1 = t, this.high_1 = a; }
            l(Ln).toString = function () { return "Edge(low=" + this.low_1 + ", high=" + this.high_1 + ")"; }, l(Ln).hashCode = function () { var t = this.low_1; return t = h(t, 31) + this.high_1 | 0, t; }, l(Ln).equals = function (t) { return this === t ? !0 : !(!(t instanceof Ln) || this.low_1 !== t.low_1 || this.high_1 !== t.high_1); };
            function yn(t, a) { this.points_1 = t, this.triangles_1 = a; }
            l(yn).toString = function () { return "LocalMesh(points=" + m(this.points_1) + ", triangles=" + m(this.triangles_1) + ")"; }, l(yn).hashCode = function () { var t = W(this.points_1); return t = h(t, 31) + W(this.triangles_1) | 0, t; }, l(yn).equals = function (t) { return this === t ? !0 : !(!(t instanceof yn) || !le(this.points_1, t.points_1) || !le(this.triangles_1, t.triangles_1)); };
            function Ur(t) { return new Fr(t.x_1, t.y_1); }
            function Co(t, a) {
                for (var _ = Pn(t) > 0 === a ? t : t_(t), c = D(ce(_, 10)), k = _.iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                    var y = k.next_20eer_k$(), x = Ur(y);
                    c.add_utx5q5_k$(x);
                }
                return c;
            }
            function Ai(t, a) {
                var _;
                if (zi(t, Nn(a))) {
                    var c = Ki(a, 1), k;
                    e: {
                        var y;
                        if (We(c, ur) ? y = c.isEmpty_y1axqb_k$() : y = !1, y) {
                            k = !0;
                            break e;
                        }
                        for (var x = c.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                            var E = x.next_20eer_k$();
                            if (zi(t, E)) {
                                k = !1;
                                break e;
                            }
                        }
                        k = !0;
                    }
                    _ = k;
                }
                else
                    _ = !1;
                return _;
            }
            function So(t, a) {
                if (t.isEmpty_y1axqb_k$() || a.isEmpty_y1axqb_k$())
                    return !1;
                var _ = new Mi(a), c = Ie(t), k;
                e: {
                    var y;
                    if (We(c, ur) ? y = c.isEmpty_y1axqb_k$() : y = !1, y) {
                        k = !1;
                        break e;
                    }
                    var x = c.first_1, E = c.last_1;
                    if (x <= E)
                        do {
                            var N = x;
                            x = x + 1 | 0;
                            var R = N, T = t.get_c1px32_k$(R), S = t.get_c1px32_k$((R + 1 | 0) % t.get_size_woubt6_k$() | 0), O = T.x_1, C = S.x_1, L = Math.min(O, C), P = T.y_1, Y = S.y_1, H = Math.min(P, Y), F = T.x_1, X = S.x_1, K = Math.max(F, X), ee = T.y_1, U = S.y_1, Z = Math.max(ee, U), ne;
                            r: {
                                var re = _.columnOf_s8nawp_k$(L - 1e-5), he = _.columnOf_s8nawp_k$(K + 1e-5), se = _.rowOf_3xk8eb_k$(H - 1e-5), fe = _.rowOf_3xk8eb_k$(Z + 1e-5), ue = se;
                                if (ue <= fe)
                                    do {
                                        var ke = ue;
                                        ue = ue + 1 | 0;
                                        var ge = re;
                                        if (ge <= he)
                                            do {
                                                var we = ge;
                                                ge = ge + 1 | 0;
                                                for (var Ae = _.bucket_1dg40o_k$(h(ke, _.get_columnCount_s7j9ue_k$()) + we | 0), $e = 0, be = Ae.length; $e < be;) {
                                                    var me = Ae[$e];
                                                    $e = $e + 1 | 0;
                                                    var Re = a.get_c1px32_k$(me), Oe = a.get_c1px32_k$((me + 1 | 0) % a.get_size_woubt6_k$() | 0);
                                                    if (ha(T, S, Re, Oe) || ii(T, Re, Oe) || ii(S, Re, Oe) || ii(Re, T, S) || ii(Oe, T, S)) {
                                                        ne = !0;
                                                        break r;
                                                    }
                                                }
                                            } while (we !== he);
                                    } while (ke !== fe);
                                ne = !1;
                            }
                            if (ne) {
                                k = !0;
                                break e;
                            }
                        } while (N !== E);
                    k = !1;
                }
                return k;
            }
            function us(t, a) { var _ = (a - t.minX_1) / t.cell_1, c = Math.floor(_); return xe(Or(c), 0, t.columns_1 - 1 | 0); }
            function cs(t, a) { var _ = (a - t.minY_1) / t.cell_1, c = Math.floor(_); return xe(Or(c), 0, t.rows_1 - 1 | 0); }
            function b_() { this.SLACK_1 = 1e-5; }
            function Mi(t) {
                this.loop_1 = t;
                var a = 1 / 0, _ = 1 / 0, c = -1 / 0, k = -1 / 0, y = 0, x = 0, E = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (x <= E)
                    do {
                        var N = x;
                        x = x + 1 | 0;
                        var R = this.loop_1.get_c1px32_k$(N), T = a, S = R.x_1;
                        a = Math.min(T, S);
                        var O = _, C = R.y_1;
                        _ = Math.min(O, C);
                        var L = c, P = R.x_1;
                        c = Math.max(L, P);
                        var Y = k, H = R.y_1;
                        k = Math.max(Y, H), y = y + Yr(R, this.loop_1.get_c1px32_k$((N + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0));
                    } while (x <= E);
                this.minX_1 = a - 1e-5, this.minY_1 = _ - 1e-5;
                var F = c - a, X = k - _, K = Math.max(F, X) + 1e-5 * 2, ee = this, U = y / Ge(this.loop_1.get_size_woubt6_k$(), 1) * 2, Z = K / 64, ne = Math.max(U, Z);
                ee.cell_1 = _t(ne, .001);
                var re = this, he = (c + 1e-5 - this.minX_1) / this.cell_1, se = Math.floor(he);
                re.columns_1 = xe(Or(se) + 1 | 0, 1, 65);
                var fe = this, ue = (k + 1e-5 - this.minY_1) / this.cell_1, ke = Math.floor(ue);
                fe.rows_1 = xe(Or(ke) + 1 | 0, 1, 65);
                var ge = new Int32Array(h(this.columns_1, this.rows_1)), we = 0, Ae = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (we <= Ae)
                    do {
                        var $e = we;
                        we = we + 1 | 0;
                        var be = this.loop_1.get_c1px32_k$($e), me = this.loop_1.get_c1px32_k$(($e + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Re = be.x_1, Oe = me.x_1, Me = Math.min(Re, Oe), Te = us(this, Me - 1e-5), Ne = be.x_1, Se = me.x_1, nr = Math.max(Ne, Se), Le = us(this, nr + 1e-5), qe = be.y_1, ze = me.y_1, He = Math.min(qe, ze), Ye = cs(this, He - 1e-5), _r = be.y_1, er = me.y_1, rr = Math.max(_r, er), Ve = cs(this, rr + 1e-5), Xe = Ye;
                        if (Xe <= Ve)
                            do {
                                var Je = Xe;
                                Xe = Xe + 1 | 0;
                                var Fe = Te;
                                if (Fe <= Le)
                                    do {
                                        var Be = Fe;
                                        Fe = Fe + 1 | 0;
                                        var sr = h(Je, this.columns_1) + Be | 0;
                                        ge[sr] = ge[sr] + 1 | 0;
                                    } while (Be !== Le);
                            } while (Je !== Ve);
                    } while (we <= Ae);
                for (var hr = 0, tr = ge.length, lr = Array(tr); hr < tr;) {
                    var pr = hr;
                    lr[pr] = new Int32Array(ge[pr]), hr = hr + 1 | 0;
                }
                var fr = lr, dr = new Int32Array(ge.length), ir = 0, Mr = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (ir <= Mr)
                    do {
                        var wr = ir;
                        ir = ir + 1 | 0;
                        var mr = this.loop_1.get_c1px32_k$(wr), kr = this.loop_1.get_c1px32_k$((wr + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), yr = mr.x_1, xr = kr.x_1, Cr = Math.min(yr, xr), zr = us(this, Cr - 1e-5), Nr = mr.x_1, ar = kr.x_1, Pr = Math.max(Nr, ar), jr = us(this, Pr + 1e-5), Lr = mr.y_1, br = kr.y_1, nt = Math.min(Lr, br), gr = cs(this, nt - 1e-5), et = mr.y_1, Er = kr.y_1, Rr = Math.max(et, Er), it = cs(this, Rr + 1e-5), Kr = gr;
                        if (Kr <= it)
                            do {
                                var Jr = Kr;
                                Kr = Kr + 1 | 0;
                                var st = zr;
                                if (st <= jr)
                                    do {
                                        var Xr = st;
                                        st = st + 1 | 0;
                                        var vt = h(Jr, this.columns_1) + Xr | 0, ut = fr[vt], kt = dr[vt];
                                        dr[vt] = kt + 1 | 0, ut[kt] = wr;
                                    } while (Xr !== jr);
                            } while (Jr !== it);
                    } while (ir <= Mr);
                this.buckets_1 = fr;
            }
            l(Mi).get_columnCount_s7j9ue_k$ = function () { return this.columns_1; }, l(Mi).columnOf_s8nawp_k$ = function (t) { return us(this, t); }, l(Mi).rowOf_3xk8eb_k$ = function (t) { return cs(this, t); }, l(Mi).bucket_1dg40o_k$ = function (t) { return this.buckets_1[t]; };
            function ni(t) {
                var a;
                if (t.isEmpty_y1axqb_k$())
                    a = !0;
                else {
                    var _;
                    e: {
                        var c;
                        if (We(t, ur) ? c = t.isEmpty_y1axqb_k$() : c = !1, c) {
                            _ = !1;
                            break e;
                        }
                        for (var k = t.iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                            var y = k.next_20eer_k$(), x, E;
                            if (y.get_size_woubt6_k$() < 3)
                                E = !0;
                            else {
                                var N = Pn(y);
                                E = Math.abs(N) < 1e-6;
                            }
                            if (E ? x = !0 : x = E_(y), x) {
                                _ = !0;
                                break e;
                            }
                        }
                        _ = !1;
                    }
                    a = _;
                }
                if (a)
                    return !1;
                var R = 0, T = t.get_size_woubt6_k$() - 1 | 0;
                if (R <= T)
                    do {
                        var S = R;
                        R = R + 1 | 0;
                        var O = 0;
                        if (O < S)
                            do {
                                var C = O;
                                if (O = O + 1 | 0, So(t.get_c1px32_k$(S), t.get_c1px32_k$(C)) || C === 0 && !zi(t.get_c1px32_k$(S).get_c1px32_k$(0), t.get_c1px32_k$(0)) || C > 0 && (zi(t.get_c1px32_k$(S).get_c1px32_k$(0), t.get_c1px32_k$(C)) || zi(t.get_c1px32_k$(C).get_c1px32_k$(0), t.get_c1px32_k$(S))))
                                    return !1;
                            } while (O < S);
                    } while (R <= T);
                return !0;
            }
            function zi(t, a) {
                for (var _ = !1, c = Fs(a), k = a.iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                    var y = k.next_20eer_k$();
                    if (y.y_1 > t.y_1 != c.y_1 > t.y_1) {
                        var x = (c.x_1 - y.x_1) * (t.y_1 - y.y_1) / (c.y_1 - y.y_1) + y.x_1;
                        t.x_1 < x && (_ = !_);
                    }
                    c = y;
                }
                return _;
            }
            function I_(t, a, _, c) { var k = ht(a, _, t), y = ht(_, c, t), x = ht(c, a, t), E = k < -1e-8 || y < -1e-8 || x < -1e-8, N = k > 1e-8 || y > 1e-8 || x > 1e-8; return !(E && N); }
            function ii(t, a, _) {
                var c = _t(Yr(a, _), 1e-8), k = ht(a, _, t);
                if (Math.abs(k) / c > 1e-7)
                    return !1;
                var y, x, E, N = a.x_1, R = _.x_1, T = Math.min(N, R);
                if (t.x_1 >= T - 1e-7) {
                    var S = a.x_1, O = _.x_1, C = Math.max(S, O);
                    E = t.x_1 <= C + 1e-7;
                }
                else
                    E = !1;
                if (E) {
                    var L = a.y_1, P = _.y_1, Y = Math.min(L, P);
                    x = t.y_1 >= Y - 1e-7;
                }
                else
                    x = !1;
                if (x) {
                    var H = a.y_1, F = _.y_1, X = Math.max(H, F);
                    y = t.y_1 <= X + 1e-7;
                }
                else
                    y = !1;
                return y;
            }
            function Oo(t, a, _) { var c = _.x_1 - a.x_1, k = _.y_1 - a.y_1, y = c * c + k * k, x; y <= 1e-8 ? x = 0 : x = ((t.x_1 - a.x_1) * c + (t.y_1 - a.y_1) * k) / y; var E = da(x, 0, 1), N = a.x_1 + c * E - t.x_1, R = a.y_1 + k * E - t.y_1; return N * N + R * R; }
            function si(t, a) {
                var _ = 1 / 0, c = 0, k = a.get_size_woubt6_k$() - 1 | 0;
                if (c <= k)
                    do {
                        var y = c;
                        c = c + 1 | 0;
                        var x = _, E = Oo(t, a.get_c1px32_k$(y), a.get_c1px32_k$((y + 1 | 0) % a.get_size_woubt6_k$() | 0));
                        _ = Math.min(x, E);
                    } while (c <= k);
                return _;
            }
            function E_(t) {
                if (t.get_size_woubt6_k$() < 4)
                    return !1;
                var a = new Mi(t), _ = 0, c = t.get_size_woubt6_k$() - 1 | 0;
                if (_ <= c)
                    do {
                        var k = _;
                        _ = _ + 1 | 0;
                        var y = (k + 1 | 0) % t.get_size_woubt6_k$() | 0, x = t.get_c1px32_k$(k), E = t.get_c1px32_k$(y), N = x.x_1, R = E.x_1, T = Math.min(N, R), S = x.y_1, O = E.y_1, C = Math.min(S, O), L = x.x_1, P = E.x_1, Y = Math.max(L, P), H = x.y_1, F = E.y_1, X = Math.max(H, F), K;
                        e: {
                            var ee = a.columnOf_s8nawp_k$(T - 1e-5), U = a.columnOf_s8nawp_k$(Y + 1e-5), Z = a.rowOf_3xk8eb_k$(C - 1e-5), ne = a.rowOf_3xk8eb_k$(X + 1e-5), re = Z;
                            if (re <= ne)
                                do {
                                    var he = re;
                                    re = re + 1 | 0;
                                    var se = ee;
                                    if (se <= U)
                                        do {
                                            var fe = se;
                                            se = se + 1 | 0;
                                            for (var ue = a.bucket_1dg40o_k$(h(he, a.get_columnCount_s7j9ue_k$()) + fe | 0), ke = 0, ge = ue.length; ke < ge;) {
                                                var we = ue[ke];
                                                ke = ke + 1 | 0;
                                                var Ae;
                                                r: {
                                                    if (we <= k) {
                                                        Ae = !1;
                                                        break r;
                                                    }
                                                    var $e = (we + 1 | 0) % t.get_size_woubt6_k$() | 0;
                                                    if (y === we || $e === k) {
                                                        Ae = !1;
                                                        break r;
                                                    }
                                                    if (k === 0 && $e === 0) {
                                                        Ae = !1;
                                                        break r;
                                                    }
                                                    Ae = ha(t.get_c1px32_k$(k), t.get_c1px32_k$(y), t.get_c1px32_k$(we), t.get_c1px32_k$($e));
                                                }
                                                if (Ae) {
                                                    K = !0;
                                                    break e;
                                                }
                                            }
                                        } while (fe !== U);
                                } while (he !== ne);
                            K = !1;
                        }
                        if (K)
                            return !0;
                    } while (_ <= c);
                return !1;
            }
            function ha(t, a, _, c) { var k = ht(t, a, _), y = ht(t, a, c), x = ht(_, c, t), E = ht(_, c, a); return k * y < -1e-8 && x * E < -1e-8; }
            function xn(t, a, _, c, k) {
                var y = k.x_1 - c.x_1, x = k.y_1 - c.y_1, E = a * x - _ * y;
                if (Math.abs(E) < 1e-12)
                    return 1 / 0;
                var N = c.x_1 - t.x_1, R = c.y_1 - t.y_1, T = (N * x - R * y) / E, S = (N * _ - R * a) / E;
                return T > 1e-6 && S >= -1e-9 && S <= 1 + 1e-9 ? T : 1 / 0;
            }
            function Rt(t, a, _) { return new Fr(t.x_1 + (a.x_1 - t.x_1) * _, t.y_1 + (a.y_1 - t.y_1) * _); }
            function Pn(t) {
                var a = 0, _ = 0, c = t.get_size_woubt6_k$() - 1 | 0;
                if (_ <= c)
                    do {
                        var k = _;
                        _ = _ + 1 | 0;
                        var y = (k + 1 | 0) % t.get_size_woubt6_k$() | 0;
                        a = a + (t.get_c1px32_k$(k).x_1 * t.get_c1px32_k$(y).y_1 - t.get_c1px32_k$(y).x_1 * t.get_c1px32_k$(k).y_1);
                    } while (_ <= c);
                return a;
            }
            function Pt(t) { return jt([ta(t.a_1, t.b_1), ta(t.b_1, t.c_1), ta(t.c_1, t.a_1)]); }
            function Dn(t, a) { return t.a_1 !== a.low_1 && t.a_1 !== a.high_1 ? t.a_1 : t.b_1 !== a.low_1 && t.b_1 !== a.high_1 ? t.b_1 : t.c_1; }
            function ta(t, a) { var _ = Math.min(t, a), c = Math.max(t, a); return new Ln(_, c); }
            function Yr(t, a) { var _ = t.x_1 - a.x_1, c = t.y_1 - a.y_1; return o(_, c); }
            function Et(t, a) { var _ = t.x_1 - a.x_1, c = t.y_1 - a.y_1; return _ * _ + c * c; }
            function ht(t, a, _) { return (a.x_1 - t.x_1) * (_.y_1 - t.y_1) - (a.y_1 - t.y_1) * (_.x_1 - t.x_1); }
            function A_(t, a, _) { var c = Yr(t, a), k = Yr(a, _), y = Yr(_, t), x = z_(k, c, y), E = z_(y, c, k), N = z_(c, k, y), R = Math.min(E, N); return Math.min(x, R); }
            function Ni(t, a) { var _ = (a - t.minX_1) / t.cell_1, c = Math.floor(_); return xe(Or(c), 0, t.columns_1 - 1 | 0); }
            function Qs(t, a) { var _ = (a - t.minY_1) / t.cell_1, c = Math.floor(_); return xe(Or(c), 0, t.rows_1 - 1 | 0); }
            function M_(t, a, _, c, k, y) {
                var x = t.starts_1.get_c1px32_k$(y), E = t.ends_1.get_c1px32_k$(y);
                if (Oo(a, x, E) < 1e-10)
                    return $;
                var N = _._v, R = xn(a, c, k, x, E);
                _._v = Math.min(N, R);
            }
            function Hn(t, a) {
                var _ = this;
                _.starts_1 = ae();
                var c = this;
                c.ends_1 = ae();
                for (var k = t.iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                    var y = k.next_20eer_k$(), x = 0, E = y.get_size_woubt6_k$() - 1 | 0;
                    if (x <= E)
                        do {
                            var N = x;
                            x = x + 1 | 0;
                            var R = this.starts_1, T = y.get_c1px32_k$(N);
                            R.add_utx5q5_k$(T);
                            var S = this.ends_1, O = y.get_c1px32_k$((N + 1 | 0) % y.get_size_woubt6_k$() | 0);
                            S.add_utx5q5_k$(O);
                        } while (x <= E);
                }
                var C = jn(t), L = this, P;
                e: {
                    var Y = C.iterator_jk1svi_k$();
                    if (!Y.hasNext_bitz1p_k$()) {
                        P = null;
                        break e;
                    }
                    for (var H = Y.next_20eer_k$().x_1; Y.hasNext_bitz1p_k$();) {
                        var F = Y.next_20eer_k$().x_1, X = H;
                        H = Math.min(X, F);
                    }
                    P = H;
                }
                var K = P;
                L.minX_1 = K ?? 0;
                var ee = this, U;
                e: {
                    var Z = C.iterator_jk1svi_k$();
                    if (!Z.hasNext_bitz1p_k$()) {
                        U = null;
                        break e;
                    }
                    for (var ne = Z.next_20eer_k$().y_1; Z.hasNext_bitz1p_k$();) {
                        var re = Z.next_20eer_k$().y_1, he = ne;
                        ne = Math.min(he, re);
                    }
                    U = ne;
                }
                var se = U;
                ee.minY_1 = se ?? 0;
                var fe;
                e: {
                    var ue = C.iterator_jk1svi_k$();
                    if (!ue.hasNext_bitz1p_k$()) {
                        fe = null;
                        break e;
                    }
                    for (var ke = ue.next_20eer_k$().x_1; ue.hasNext_bitz1p_k$();) {
                        var ge = ue.next_20eer_k$().x_1, we = ke;
                        ke = Math.max(we, ge);
                    }
                    fe = ke;
                }
                var Ae = fe, $e = Ae ?? 1, be;
                e: {
                    var me = C.iterator_jk1svi_k$();
                    if (!me.hasNext_bitz1p_k$()) {
                        be = null;
                        break e;
                    }
                    for (var Re = me.next_20eer_k$().y_1; me.hasNext_bitz1p_k$();) {
                        var Oe = me.next_20eer_k$().y_1, Me = Re;
                        Re = Math.max(Me, Oe);
                    }
                    be = Re;
                }
                var Te = be, Ne = Te ?? 1, Se = $e - this.minX_1, nr = Ne - this.minY_1, Le = Math.max(Se, nr), qe = _t(Le, 1), ze = this, He = qe / 256, Ye = Math.max(a, He);
                ze.cell_1 = _t(Ye, 1);
                var _r = this, er = ($e - this.minX_1) / this.cell_1, rr = Math.ceil(er);
                _r.columns_1 = Ge(Or(rr) + 1 | 0, 1);
                var Ve = this, Xe = (Ne - this.minY_1) / this.cell_1, Je = Math.ceil(Xe);
                Ve.rows_1 = Ge(Or(Je) + 1 | 0, 1);
                for (var Fe = 0, Be = h(this.columns_1, this.rows_1), sr = Array(Be); Fe < Be;)
                    sr[Fe] = ae(), Fe = Fe + 1 | 0;
                var hr = sr, tr = 0, lr = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                if (tr <= lr)
                    do {
                        var pr = tr;
                        tr = tr + 1 | 0;
                        var fr = this.starts_1.get_c1px32_k$(pr), dr = this.ends_1.get_c1px32_k$(pr), ir = fr.x_1, Mr = dr.x_1, wr = Math.min(ir, Mr), mr = Ni(this, wr), kr = fr.x_1, yr = dr.x_1, xr = Math.max(kr, yr), Cr = Ni(this, xr), zr = fr.y_1, Nr = dr.y_1, ar = Math.min(zr, Nr), Pr = Qs(this, ar), jr = fr.y_1, Lr = dr.y_1, br = Math.max(jr, Lr), nt = Qs(this, br), gr = Pr;
                        if (gr <= nt)
                            do {
                                var et = gr;
                                gr = gr + 1 | 0;
                                var Er = mr;
                                if (Er <= Cr)
                                    do {
                                        var Rr = Er;
                                        Er = Er + 1 | 0, hr[h(et, this.columns_1) + Rr | 0].add_utx5q5_k$(pr);
                                    } while (Rr !== Cr);
                            } while (et !== nt);
                    } while (tr <= lr);
                for (var it = this, Kr = 0, Jr = hr.length, st = Array(Jr); Kr < Jr;) {
                    var Xr = Kr;
                    st[Xr] = Ls(hr[Xr]), Kr = Kr + 1 | 0;
                }
                it.buckets_1 = st;
            }
            l(Hn).distance_enor6e_k$ = function (t) {
                if (this.starts_1.isEmpty_y1axqb_k$())
                    return 1 / 0;
                var a = Ni(this, t.x_1), _ = Qs(this, t.y_1), c = this.minX_1 - t.x_1, k = t.x_1 - (this.minX_1 + this.columns_1 * this.cell_1), y = Math.max(c, k), x = this.minY_1 - t.y_1, E = t.y_1 - (this.minY_1 + this.rows_1 * this.cell_1), N = Math.max(x, E), R = Math.max(y, N), T = _t(R, 0), S = 1 / 0, O = this.columns_1, C = this.rows_1, L = Math.max(O, C), P = 0;
                if (P <= L)
                    e: do {
                        var Y = P;
                        P = P + 1 | 0;
                        var H;
                        if (S < 1 / 0) {
                            var F = S;
                            H = Math.sqrt(F) <= T + Ge(Y - 1 | 0, 0) * this.cell_1;
                        }
                        else
                            H = !1;
                        if (H)
                            break e;
                        var X = _ - Y | 0, K = _ + Y | 0;
                        if (X <= K)
                            r: do {
                                var ee = X;
                                if (X = X + 1 | 0, ee < 0 || ee >= this.rows_1)
                                    continue r;
                                for (var U = ee === (_ - Y | 0) || ee === (_ + Y | 0), Z = a - Y | 0; Z <= (a + Y | 0);) {
                                    if (0 <= Z && Z < this.columns_1)
                                        for (var ne = this.buckets_1[h(ee, this.columns_1) + Z | 0], re = 0, he = ne.length; re < he;) {
                                            var se = ne[re];
                                            re = re + 1 | 0;
                                            var fe = S, ue = Oo(t, this.starts_1.get_c1px32_k$(se), this.ends_1.get_c1px32_k$(se));
                                            S = Math.min(fe, ue);
                                        }
                                    Z = Z + (U || Y === 0 ? 1 : h(2, Y)) | 0;
                                }
                            } while (ee !== K);
                    } while (Y !== L);
                var ke = S;
                return Math.sqrt(ke);
            }, l(Hn).rayDistance_wtp2i6_k$ = function (t, a, _, c) {
                var k = { _v: 1 / 0 };
                if (!Io(c)) {
                    var y = 0, x = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                    if (y <= x)
                        do {
                            var E = y;
                            y = y + 1 | 0, M_(this, t, k, a, _, E);
                        } while (y <= x);
                    return k._v;
                }
                if (this.starts_1.isEmpty_y1axqb_k$() || t.x_1 + c < this.minX_1 || t.y_1 + c < this.minY_1 || t.x_1 - c > this.minX_1 + this.columns_1 * this.cell_1 || t.y_1 - c > this.minY_1 + this.rows_1 * this.cell_1)
                    return k._v;
                var N = Ni(this, t.x_1 - c), R = Ni(this, t.x_1 + c), T = Qs(this, t.y_1 - c), S = Qs(this, t.y_1 + c), O = T;
                if (O <= S)
                    do {
                        var C = O;
                        O = O + 1 | 0;
                        var L = N;
                        if (L <= R)
                            do {
                                var P = L;
                                L = L + 1 | 0;
                                for (var Y = this.buckets_1[h(C, this.columns_1) + P | 0], H = 0, F = Y.length; H < F;) {
                                    var X = Y[H];
                                    H = H + 1 | 0, M_(this, t, k, a, _, X);
                                }
                            } while (P !== R);
                    } while (C !== S);
                return k._v;
            };
            function z_(t, a, _) {
                if (a <= 1e-8 || _ <= 1e-8)
                    return 0;
                var c = da((a * a + _ * _ - t * t) / (2 * a * _), -1, 1);
                return Math.acos(c);
            }
            var Ya, N_, j_, R_;
            function C_() {
                if (R_)
                    return $;
                R_ = !0, Ya = new ds("QUADTREE", 0), N_ = new ds("TRIANGLE_FRACTAL", 1), j_ = new ds("CONTOUR_PAVING", 2);
            }
            function ds(t, a) { wi.call(this, t, a); }
            function oi(t, a, _) { this.loops_1 = t, this.candidates_1 = a, this.spacing_1 = _; }
            function ks(t, a, _, c) { this.points_1 = t, this.triangles_1 = a, this.regions_1 = _, this.interior_1 = c; }
            function S_(t, a, _, c) { _ = _ === z ? 0 : _, c = c === z ? 24 : c, this.edgeRatio_1 = t, this.gradation_1 = a, this.angle_1 = _, this.maxRows_1 = c; }
            function gs(t, a, _, c, k) { this.loops_1 = t, this.fine_1 = a, this.first_1 = _, this.coarse_1 = c, this.gradation_1 = k, this.index_1 = new Hn(this.loops_1, this.fine_1); }
            l(gs).distance_enor6e_k$ = function (t) { return this.index_1.distance_enor6e_k$(t); }, l(gs).inside_xxxi33_k$ = function (t) { return Ai(t, this.loops_1); }, l(gs).target_nopobv_k$ = function (t) { return da(this.first_1 + this.gradation_1 * t, this.first_1, this.coarse_1); };
            function ji(t, a, _, c) {
                for (var k = ae(), y = a.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                    var x = y.next_20eer_k$(), E = Ie(x), N = D(ce(E, 10)), R = E.first_1, T = E.last_1;
                    if (R <= T)
                        do {
                            var S = R;
                            R = R + 1 | 0;
                            var O = S, C = Yr(x.get_c1px32_k$(O), x.get_c1px32_k$((O + 1 | 0) % x.get_size_woubt6_k$() | 0));
                            N.add_utx5q5_k$(C);
                        } while (S !== T);
                    var L = N;
                    Wr(k, L);
                }
                var P = f(k), Y = _t(P.get_c1px32_k$(P.get_size_woubt6_k$() / 2 | 0), 2), H = Math.max(_, Y);
                return new gs(a, Y, da(Y * c.edgeRatio_1, Y, H), H, c.gradation_1);
            }
            function bn(t, a, _, c, k) {
                var y = ji(t, _, c, k), x;
                switch (a.ordinal_1) {
                    case 0:
                        x = Ri(t, y, $s(t, y));
                        break;
                    case 1:
                        x = Ri(t, y, Oh(t, y));
                        break;
                    case 2:
                        x = q_(t, y, k);
                        break;
                    default:
                        Br();
                        break;
                }
                return x;
            }
            function In(t, a, _, c) { this.a_1 = t, this.b_1 = a, this.c_1 = _, this.size_1 = c; }
            function Ea(t, a, _) { return pi(Yt(qr(a), 32), Jn(qr(_), new Q(-1, 0))); }
            function Xa(t, a) { return J(nh(a, 32)); }
            function Ba(t, a) { return J(a); }
            function O_(t, a) {
                var _ = jn(a), c = _.iterator_jk1svi_k$();
                if (!c.hasNext_bitz1p_k$())
                    throw lt();
                for (var k = c.next_20eer_k$().x_1; c.hasNext_bitz1p_k$();) {
                    var y = c.next_20eer_k$().x_1, x = k;
                    k = Math.min(x, y);
                }
                var E = k, N = _.iterator_jk1svi_k$();
                if (!N.hasNext_bitz1p_k$())
                    throw lt();
                for (var R = N.next_20eer_k$().y_1; N.hasNext_bitz1p_k$();) {
                    var T = N.next_20eer_k$().y_1, S = R;
                    R = Math.min(S, T);
                }
                var O = R, C = _.iterator_jk1svi_k$();
                if (!C.hasNext_bitz1p_k$())
                    throw lt();
                for (var L = C.next_20eer_k$().x_1; C.hasNext_bitz1p_k$();) {
                    var P = C.next_20eer_k$().x_1, Y = L;
                    L = Math.max(Y, P);
                }
                var H = L, F = _.iterator_jk1svi_k$();
                if (!F.hasNext_bitz1p_k$())
                    throw lt();
                for (var X = F.next_20eer_k$().y_1; F.hasNext_bitz1p_k$();) {
                    var K = F.next_20eer_k$().y_1, ee = X;
                    X = Math.max(ee, K);
                }
                var U = X;
                return new Float64Array([E, O, H, U]);
            }
            function Vs(t, a, _, c, k, y, x) {
                if (y <= x * 1.0001)
                    return !1;
                var E = new Fr((_.x_1 + c.x_1 + k.x_1) / 3, (_.y_1 + c.y_1 + k.y_1) / 3), N = Yr(E, _), R = Yr(E, c), T = Yr(E, k), S = Math.max(R, T), O = Math.max(N, S), C = a.distance_enor6e_k$(E), L = a.inside_xxxi33_k$(E);
                if (!L && C > O)
                    return !1;
                var P;
                if (L) {
                    var Y = C - O * .5;
                    P = Math.max(0, Y);
                }
                else
                    P = 0;
                var H = P;
                return y > a.target_nopobv_k$(H) * 1.0001;
            }
            function _i(t, a, _) { this.apex_1 = t, this.left_1 = a, this.right_1 = _, this.leaf_1 = !0; }
            function hi(t, a) { this.low_1 = t, this.high_1 = a; }
            l(hi).toString = function () { return "LatticeEdge(low=" + this.low_1.toString() + ", high=" + this.high_1.toString() + ")"; }, l(hi).hashCode = function () { var t = this.low_1.hashCode(); return t = h(t, 31) + this.high_1.hashCode() | 0, t; }, l(hi).equals = function (t) { return this === t ? !0 : !(!(t instanceof hi) || !ve(this.low_1, t.low_1) || !ve(this.high_1, t.high_1)); };
            function Yn(t, a, _) { return Qn(a, _) < 0 ? new hi(a, _) : new hi(_, a); }
            function $s(t, a) {
                var _ = O_(t, a.loops_1), c = _[0], k = _[1], y = _[2], x = _[3], E = a.coarse_1 / a.first_1, N = Math.log(E), R = N / Math.log(2), T = Math.floor(R), S = Or(T), O = Math.max(0, S), C = Zi(O, 10), L = 1 << (C + 1 | 0), P = a.coarse_1 / L, Y = (y - c) / a.coarse_1, H = Math.ceil(Y), F = Or(H), X = Math.max(1, F), K = (x - k) / a.coarse_1, ee = Math.ceil(K), U = Or(ee), Z = Math.max(1, U), ne = c - (X * a.coarse_1 - (y - c)) * .5, re = k - (Z * a.coarse_1 - (x - k)) * .5, he = Th(ne, P, re), se = wn(), fe = ae(), ue = a_(), ke = 0;
                if (ke < Z)
                    do {
                        var ge = ke;
                        ke = ke + 1 | 0;
                        var we = 0;
                        if (we < X)
                            do {
                                var Ae = we;
                                we = we + 1 | 0;
                                var $e = h(Ae, L), be = h(ge, L), me = Ea(t, $e, be), Re = Ea(t, $e + L | 0, be), Oe = Ea(t, $e + L | 0, be + L | 0), Me = Ea(t, $e, be + L | 0);
                                ((Ae + ge | 0) % 2 | 0) === 0 ? (ps(fe, ue, se, new _i(Re, me, Oe)), ps(fe, ue, se, new _i(Me, Oe, me))) : (ps(fe, ue, se, new _i(me, Me, Re)), ps(fe, ue, se, new _i(Oe, Re, Me)));
                            } while (we < X);
                    } while (ke < Z);
                e: for (;;) {
                    if (ue.isEmpty_y1axqb_k$())
                        break e;
                    var Te = ue.removeFirst_58pi0k_k$();
                    if (!Te.leaf_1)
                        continue e;
                    var Ne = he(Te.apex_1);
                    Vs(t, a, Ne, he(Te.left_1), he(Te.right_1), Yr(Ne, he(Te.left_1)), a.first_1) && to(fe, se, ue, Te);
                }
                for (var Se = ae(), nr = fe.iterator_jk1svi_k$(); nr.hasNext_bitz1p_k$();) {
                    var Le = nr.next_20eer_k$();
                    Le.leaf_1 && Se.add_utx5q5_k$(Le);
                }
                for (var qe = D(ce(Se, 10)), ze = Se.iterator_jk1svi_k$(); ze.hasNext_bitz1p_k$();) {
                    var He = ze.next_20eer_k$(), Ye = new In(He.apex_1, He.left_1, He.right_1, Yr(he(He.apex_1), he(He.left_1)));
                    qe.add_utx5q5_k$(Ye);
                }
                var _r = qe;
                return ye(_r, he);
            }
            function li(t, a, _, c) { this.a_1 = t, this.b_1 = a, this.c_1 = _, this.size_1 = c; }
            function Oh(t, a) {
                var _ = O_(t, a.loops_1), c = a.coarse_1 / a.first_1, k = Math.log(c), y = Math.log(2), x = Or(ih(k / y)), E = Math.max(0, x), N = Zi(E, 10), R = 1 << N, T = a.coarse_1 / R, S = a.coarse_1 * .8660254037844386, O = (_[3] - _[1]) / S, C = Math.ceil(O), L = Or(C), P = Math.max(1, L), Y = _[1] - (P * S - (_[3] - _[1])) * .5, H = _[0], F = D1(H, T, Y), X = Ps(), K = po(), ee = a_(), U = _[2] - _[0], Z = -1;
                if (Z <= P)
                    do {
                        var ne = Z;
                        Z = Z + 1 | 0;
                        var re = h(ne, R), he = (-re | 0) * .5 / R, se = Math.floor(he), fe = Or(se) - 1 | 0, ue = (U / T - re * .5) / R, ke = Math.ceil(ue), ge = Or(ke) + 1 | 0, we = fe;
                        if (we <= ge)
                            do {
                                var Ae = we;
                                we = we + 1 | 0;
                                var $e = h(Ae, R);
                                ws(K, ee, X, new li(Ea(t, $e, re), Ea(t, $e + R | 0, re), Ea(t, $e, re + R | 0), R)), ws(K, ee, X, new li(Ea(t, $e + R | 0, re), Ea(t, $e + R | 0, re + R | 0), Ea(t, $e, re + R | 0), R));
                            } while (Ae !== ge);
                    } while (ne !== P);
                e: for (;;) {
                    var be;
                    if (ee.isEmpty_y1axqb_k$() ? be = !1 : be = K.get_size_woubt6_k$() < 24e3, !be)
                        break e;
                    var me = ee.removeFirst_58pi0k_k$();
                    if (!K.contains_aljjnj_k$(me) || me.size_1 < 2)
                        continue e;
                    Vs(t, a, F(me.a_1), F(me.b_1), F(me.c_1), me.size_1 * T, a.first_1 * 1.4142135623730951) && Ph(K, ee, X, me);
                }
                ee.clear_j9egeb_k$();
                do {
                    var Re = !1, Oe = sh(K).iterator_jk1svi_k$();
                    e: for (; Oe.hasNext_bitz1p_k$();) {
                        var Me = Oe.next_20eer_k$();
                        if (!K.contains_aljjnj_k$(Me) || Me.size_1 < 2 || K.get_size_woubt6_k$() >= 24e3)
                            continue e;
                        var Te = 0, Ne = !1, Se = Dh(Me).iterator_jk1svi_k$();
                        r: for (; Se.hasNext_bitz1p_k$();) {
                            var nr = Se.next_20eer_k$(), Le = nr.component1_7eebsc_k$(), qe = nr.component2_7eebsb_k$();
                            if (!X.contains_aljjnj_k$(vi(Le, qe)))
                                continue r;
                            if (Te = Te + 1 | 0, (Me.size_1 % 4 | 0) === 0) {
                                var ze = (Xa(t, qe) - Xa(t, Le) | 0) / 4 | 0, He = (Ba(t, qe) - Ba(t, Le) | 0) / 4 | 0;
                                (X.contains_aljjnj_k$(Ea(t, Xa(t, Le) + ze | 0, Ba(t, Le) + He | 0)) || X.contains_aljjnj_k$(Ea(t, Xa(t, Le) + h(ze, 3) | 0, Ba(t, Le) + h(He, 3) | 0))) && (Ne = !0);
                            }
                        }
                        (Ne || Te === 3) && (Ph(K, ee, X, Me), Re = !0);
                    }
                } while (Re);
                for (var Ye = ae(), _r = K.iterator_jk1svi_k$(); _r.hasNext_bitz1p_k$();) {
                    var er = _r.next_20eer_k$(), rr = er.size_1 * T, Ve = jt([er.a_1, er.b_1, er.c_1]), Xe;
                    if (er.size_1 < 2) {
                        var Je = D(3), Fe = 0;
                        if (Fe < 3)
                            do
                                Fe = Fe + 1 | 0, Je.add_utx5q5_k$(!1);
                            while (Fe < 3);
                        Xe = Je;
                    }
                    else {
                        var Be = D(3), sr = 0;
                        if (sr < 3)
                            do {
                                var hr = sr;
                                sr = sr + 1 | 0;
                                var tr = X.contains_aljjnj_k$(vi(Ve.get_c1px32_k$(hr), Ve.get_c1px32_k$((hr + 1 | 0) % 3 | 0)));
                                Be.add_utx5q5_k$(tr);
                            } while (sr < 3);
                        Xe = Be;
                    }
                    var lr = Xe, pr;
                    e: {
                        var fr;
                        if (We(lr, ur) ? fr = lr.isEmpty_y1axqb_k$() : fr = !1, fr) {
                            pr = 0;
                            break e;
                        }
                        for (var dr = 0, ir = lr.iterator_jk1svi_k$(); ir.hasNext_bitz1p_k$();) {
                            var Mr = ir.next_20eer_k$();
                            Mr && (dr = dr + 1 | 0, oh(dr));
                        }
                        pr = dr;
                    }
                    switch (pr) {
                        case 0:
                            var wr = new In(er.a_1, er.b_1, er.c_1, rr);
                            Ye.add_utx5q5_k$(wr);
                            break;
                        case 1:
                            var mr = lr.indexOf_si1fv9_k$(!0), kr = Ve.get_c1px32_k$(mr), yr = Ve.get_c1px32_k$((mr + 1 | 0) % 3 | 0), xr = Ve.get_c1px32_k$((mr + 2 | 0) % 3 | 0), Cr = vi(kr, yr), zr = new In(kr, Cr, xr, rr * .5);
                            Ye.add_utx5q5_k$(zr);
                            var Nr = new In(Cr, yr, xr, rr * .5);
                            Ye.add_utx5q5_k$(Nr);
                            break;
                        default:
                            var ar = lr.indexOf_si1fv9_k$(!1), Pr = Ve.get_c1px32_k$(ar), jr = Ve.get_c1px32_k$((ar + 1 | 0) % 3 | 0), Lr = Ve.get_c1px32_k$((ar + 2 | 0) % 3 | 0), br = vi(jr, Lr), nt = vi(Lr, Pr), gr = new In(Lr, nt, br, rr * .5);
                            Ye.add_utx5q5_k$(gr);
                            var et = new In(nt, Pr, jr, rr * .5);
                            Ye.add_utx5q5_k$(et);
                            var Er = new In(nt, jr, br, rr * .5);
                            Ye.add_utx5q5_k$(Er);
                            break;
                    }
                }
                return ye(Ye, F);
            }
            function Ri(t, a, _) {
                var c = _.component1_7eebsc_k$(), k = _.component2_7eebsb_k$(), y = wn(), x = wn(), E = wn(), N = ae(), R = ae(), T = c.iterator_jk1svi_k$();
                e: for (; T.hasNext_bitz1p_k$();) {
                    var S = T.next_20eer_k$(), O = .6 * S.size_1;
                    if (F_(x, y, k, a, S.a_1) < O || F_(x, y, k, a, S.b_1) < O || F_(x, y, k, a, S.c_1) < O)
                        continue e;
                    var C = Wa(y, k, S.a_1), L = Wa(y, k, S.b_1), P = Wa(y, k, S.c_1), Y = jt([Rt(C, L, .5), Rt(L, P, .5), Rt(P, C, .5), new Fr((C.x_1 + L.x_1 + P.x_1) / 3, (C.y_1 + L.y_1 + P.y_1) / 3)]), H;
                    r: {
                        var F;
                        if (We(Y, ur) ? F = Y.isEmpty_y1axqb_k$() : F = !1, F) {
                            H = !1;
                            break r;
                        }
                        for (var X = Y.iterator_jk1svi_k$(); X.hasNext_bitz1p_k$();) {
                            var K = X.next_20eer_k$();
                            if (ms(a, K) < O * .5) {
                                H = !0;
                                break r;
                            }
                        }
                        H = !1;
                    }
                    if (H)
                        continue e;
                    for (var ee = jt([S.a_1, S.b_1, S.c_1]), U = D(ce(ee, 10)), Z = ee.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                        var ne = Z.next_20eer_k$(), re = E.get_wei43m_k$(ne), he;
                        if (re == null) {
                            var se = Wa(y, k, ne);
                            N.add_utx5q5_k$(se);
                            var fe = $n(N);
                            E.put_4fpzoq_k$(ne, fe), he = fe;
                        }
                        else
                            he = re;
                        var ue = he;
                        U.add_utx5q5_k$(ue);
                    }
                    var ke = U, ge;
                    ht(C, L, P) > 0 ? ge = new Int32Array([ke.get_c1px32_k$(0), ke.get_c1px32_k$(1), ke.get_c1px32_k$(2)]) : ge = new Int32Array([ke.get_c1px32_k$(0), ke.get_c1px32_k$(2), ke.get_c1px32_k$(1)]);
                    var we = ge;
                    R.add_utx5q5_k$(we);
                }
                for (var Ae = jn(a.loops_1), $e = { _v: 0 }, be = a.loops_1, me = D(ce(be, 10)), Re = be.iterator_jk1svi_k$(); Re.hasNext_bitz1p_k$();) {
                    for (var Oe = Re.next_20eer_k$(), Me = 0, Te = Oe.get_size_woubt6_k$(), Ne = new Int32Array(Te); Me < Te;) {
                        var Se = Me;
                        Ne[Se] = $e._v + Se | 0, Me = Me + 1 | 0;
                    }
                    $e._v = $e._v + Oe.get_size_woubt6_k$() | 0, me.add_utx5q5_k$(Ne);
                }
                var nr = me, Le = L1(t, R);
                if (Le.isEmpty_y1axqb_k$())
                    return new ks(Ae, te(), Dr(new oi(nr, te(), a.fine_1)), N);
                for (var qe = wn(), ze = pn(Ae), He = D(ce(Le, 10)), Ye = Le.iterator_jk1svi_k$(); Ye.hasNext_bitz1p_k$();) {
                    var _r = Ye.next_20eer_k$(), er = new ft(Ga(qe, ze, N, _r[0]), Ga(qe, ze, N, _r[1]), Ga(qe, ze, N, _r[2]));
                    He.add_utx5q5_k$(er);
                }
                for (var rr = He, Ve = D(ce(rr, 10)), Xe = rr.iterator_jk1svi_k$(); Xe.hasNext_bitz1p_k$();) {
                    var Je = Xe.next_20eer_k$(), Fe = new Int32Array([Je.a_1, Je.b_1, Je.c_1]);
                    Ve.add_utx5q5_k$(Fe);
                }
                var Be = eo(t, Ve), sr;
                if (Be == null)
                    return null;
                sr = Be;
                var hr = sr;
                qh(t, ze, rr, hr, a);
                var tr = on(t, ze, nr, hr), lr;
                if (tr == null)
                    return null;
                lr = tr;
                for (var pr = lr, fr = D(ce(pr, 10)), dr = pr.iterator_jk1svi_k$(); dr.hasNext_bitz1p_k$();) {
                    for (var ir = dr.next_20eer_k$(), Mr = Vr, wr = D(ce(ir, 10)), mr = ir.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                        for (var kr = mr.next_20eer_k$(), yr = D(kr.length), xr = 0, Cr = kr.length; xr < Cr;) {
                            var zr = kr[xr];
                            xr = xr + 1 | 0;
                            var Nr = ze.get_c1px32_k$(zr);
                            yr.add_utx5q5_k$(Nr);
                        }
                        wr.add_utx5q5_k$(yr);
                    }
                    var ar = new oi(ir, Mr.hexLattice_4y830_k$(wr, a.first_1, 1), a.first_1);
                    fr.add_utx5q5_k$(ar);
                }
                return new ks(ze, rr, fr, N);
            }
            function L1(t, a) {
                var _ = a, c = 0;
                if (c < 64)
                    do {
                        c = c + 1 | 0;
                        for (var k = Ps(), y = _.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                            var x = y.next_20eer_k$(), E = 0;
                            if (E <= 2)
                                do {
                                    var N = E;
                                    E = E + 1 | 0;
                                    var R = qo(Vr, x[N], x[(N + 1 | 0) % 3 | 0]);
                                    k.add_utx5q5_k$(R);
                                } while (E <= 2);
                        }
                        for (var T = wn(), S = new Int32Array(_.get_size_woubt6_k$()), O = _.iterator_jk1svi_k$(), C = 0; O.hasNext_bitz1p_k$();) {
                            var L = C;
                            C = C + 1 | 0;
                            var P = O.next_20eer_k$(), Y = 0;
                            if (Y <= 2)
                                do {
                                    var H = Y;
                                    Y = Y + 1 | 0;
                                    var F = P[H], X = P[(H + 1 | 0) % 3 | 0];
                                    if (!k.contains_aljjnj_k$(qo(Vr, X, F))) {
                                        S[L] = S[L] + 1 | 0;
                                        var K = T.get_wei43m_k$(F), ee = (K ?? 0) + 1 | 0;
                                        T.put_4fpzoq_k$(F, ee);
                                    }
                                } while (Y <= 2);
                        }
                        for (var U = r_(), Z = T.get_entries_p20ztl_k$().iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                            var ne = Z.next_20eer_k$();
                            ne.get_value_j01efc_k$() > 1 && U.put_4fpzoq_k$(ne.get_key_18j28a_k$(), ne.get_value_j01efc_k$());
                        }
                        for (var re = U.get_keys_wop4xp_k$(), he = _, se = ae(), fe = 0, ue = he.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                            var ke = ue.next_20eer_k$(), ge = fe;
                            fe = ge + 1 | 0;
                            var we = Ue(ge), Ae;
                            if (S[we] < 3) {
                                var $e;
                                if (S[we] > 0) {
                                    var be;
                                    e: {
                                        for (var me = 0, Re = ke.length; me < Re;) {
                                            var Oe = ke[me];
                                            if (me = me + 1 | 0, re.contains_aljjnj_k$(Oe)) {
                                                be = !0;
                                                break e;
                                            }
                                        }
                                        be = !1;
                                    }
                                    $e = be;
                                }
                                else
                                    $e = !1;
                                Ae = !$e;
                            }
                            else
                                Ae = !1;
                            Ae && se.add_utx5q5_k$(ke);
                        }
                        var Me = se;
                        if (Me.get_size_woubt6_k$() === _.get_size_woubt6_k$())
                            return _;
                        _ = Me;
                    } while (c < 64);
                return _;
            }
            function qo(t, a, _) { return pi(Yt(qr(a), 32), Jn(qr(_), new Q(-1, 0))); }
            function qh(t, a, _, c, k) {
                for (var y = wn(), x = _.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();)
                    for (var E = x.next_20eer_k$(), N = new Int32Array([E.a_1, E.b_1, E.c_1]), R = 0, T = N.length; R < T;) {
                        var S = N[R];
                        R = R + 1 | 0;
                        var O = y.get_wei43m_k$(S), C;
                        if (O == null) {
                            var L = ae();
                            y.put_4fpzoq_k$(S, L), C = L;
                        }
                        else
                            C = O;
                        C.add_utx5q5_k$(E);
                    }
                var P = 0;
                if (P < 2)
                    do {
                        P = P + 1 | 0;
                        for (var Y = c.iterator_jk1svi_k$(); Y.hasNext_bitz1p_k$();) {
                            var H = Y.next_20eer_k$(), F = 0, X = H.length;
                            e: for (; F < X;) {
                                var K = F, ee = H[F];
                                F = F + 1 | 0;
                                var U = a.get_c1px32_k$(ee), Z = k.distance_enor6e_k$(U), ne = .8660254037844386 * .5 * (Yr(U, a.get_c1px32_k$(H[(K + 1 | 0) % H.length | 0])) + Yr(U, a.get_c1px32_k$(H[((K - 1 | 0) + H.length | 0) % H.length | 0]))), re = k.distance_enor6e_k$(new Fr(U.x_1 + .5, U.y_1)) - k.distance_enor6e_k$(new Fr(U.x_1 - .5, U.y_1)), he = k.distance_enor6e_k$(new Fr(U.x_1, U.y_1 + .5)) - k.distance_enor6e_k$(new Fr(U.x_1, U.y_1 - .5)), se = o(re, he);
                                if (se < 1e-6)
                                    continue e;
                                var fe = tn(y, ee).iterator_jk1svi_k$();
                                if (!fe.hasNext_bitz1p_k$())
                                    throw lt();
                                for (var ue = fe.next_20eer_k$(), ke = jt([ue.a_1, ue.b_1, ue.c_1]), ge = ae(), we = ke.iterator_jk1svi_k$(); we.hasNext_bitz1p_k$();) {
                                    var Ae = we.next_20eer_k$();
                                    Ae !== ee && ge.add_utx5q5_k$(Ae);
                                }
                                var $e = ge.iterator_jk1svi_k$();
                                if (!$e.hasNext_bitz1p_k$())
                                    throw lt();
                                for (var be = $e.next_20eer_k$(), me = Yr(a.get_c1px32_k$(be), U); $e.hasNext_bitz1p_k$();) {
                                    var Re = $e.next_20eer_k$(), Oe = Yr(a.get_c1px32_k$(Re), U), Me = me;
                                    me = Math.min(Me, Oe);
                                }
                                for (var Te = me; fe.hasNext_bitz1p_k$();) {
                                    for (var Ne = fe.next_20eer_k$(), Se = jt([Ne.a_1, Ne.b_1, Ne.c_1]), nr = ae(), Le = Se.iterator_jk1svi_k$(); Le.hasNext_bitz1p_k$();) {
                                        var qe = Le.next_20eer_k$();
                                        qe !== ee && nr.add_utx5q5_k$(qe);
                                    }
                                    var ze = nr.iterator_jk1svi_k$();
                                    if (!ze.hasNext_bitz1p_k$())
                                        throw lt();
                                    for (var He = ze.next_20eer_k$(), Ye = Yr(a.get_c1px32_k$(He), U); ze.hasNext_bitz1p_k$();) {
                                        var _r = ze.next_20eer_k$(), er = Yr(a.get_c1px32_k$(_r), U), rr = Ye;
                                        Ye = Math.min(rr, er);
                                    }
                                    var Ve = Ye, Xe = Te;
                                    Te = Math.min(Xe, Ve);
                                }
                                var Je = Te, Fe = .4 * Je, Be = da(ne - Z, -Fe, Fe), sr = 0;
                                if (sr < 4)
                                    r: do {
                                        sr = sr + 1 | 0;
                                        var hr = Be;
                                        if (Math.abs(hr) < .25)
                                            break r;
                                        var tr = Ur(new Fr(U.x_1 + re / se * Be, U.y_1 + he / se * Be));
                                        if (L_(k, y, a, ee, tr, ne)) {
                                            a.set_82063s_k$(ee, tr);
                                            break r;
                                        }
                                        Be = Be * .5;
                                    } while (sr < 4);
                            }
                        }
                    } while (P < 2);
            }
            function eo(t, a) {
                for (var _ = Ps(), c = a.iterator_jk1svi_k$(); c.hasNext_bitz1p_k$();) {
                    var k = c.next_20eer_k$(), y = 0;
                    if (y <= 2)
                        do {
                            var x = y;
                            y = y + 1 | 0;
                            var E = qo(t, k[x], k[(x + 1 | 0) % 3 | 0]);
                            _.add_utx5q5_k$(E);
                        } while (y <= 2);
                }
                for (var N = wn(), R = a.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var T = R.next_20eer_k$(), S = 0;
                    if (S <= 2)
                        do {
                            var O = S;
                            S = S + 1 | 0;
                            var C = T[O], L = T[(O + 1 | 0) % 3 | 0];
                            if (!_.contains_aljjnj_k$(qo(t, L, C)) && N.put_4fpzoq_k$(C, L) != null)
                                return null;
                        } while (S <= 2);
                }
                var P = ae(), Y = Ps(), H = N.get_keys_wop4xp_k$().iterator_jk1svi_k$();
                e: for (; H.hasNext_bitz1p_k$();) {
                    var F = H.next_20eer_k$();
                    if (Y.contains_aljjnj_k$(F))
                        continue e;
                    for (var X = ae(), K = F; !Y.contains_aljjnj_k$(K);) {
                        var ee = K;
                        Y.add_utx5q5_k$(ee);
                        var U = K;
                        X.add_utx5q5_k$(U);
                        var Z = N.get_wei43m_k$(K), ne;
                        if (Z == null)
                            return null;
                        ne = Z, K = ne;
                    }
                    if (K !== F || X.get_size_woubt6_k$() < 3)
                        return null;
                    var re = Ls(X);
                    P.add_utx5q5_k$(re);
                }
                return P;
            }
            function on(t, a, _, c) {
                for (var k = Ar(_, c), y = D(ce(k, 10)), x = k.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    for (var E = x.next_20eer_k$(), N = D(E.length), R = 0, T = E.length; R < T;) {
                        var S = E[R];
                        R = R + 1 | 0;
                        var O = a.get_c1px32_k$(S);
                        N.add_utx5q5_k$(O);
                    }
                    y.add_utx5q5_k$(N);
                }
                for (var C = y, L = D(ce(C, 10)), P = C.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                    var Y = P.next_20eer_k$(), H = Pn(Y);
                    L.add_utx5q5_k$(H);
                }
                for (var F = L, X = 0, K = k.get_size_woubt6_k$(), ee = new Int32Array(K); X < K;)
                    ee[X] = -1, X = X + 1 | 0;
                var U = ee, Z = 0, ne = k.get_size_woubt6_k$() - 1 | 0;
                if (Z <= ne)
                    do {
                        var re = Z;
                        Z = Z + 1 | 0;
                        var he = -1, se = 0, fe = k.get_size_woubt6_k$() - 1 | 0;
                        if (se <= fe)
                            e: do {
                                var ue = se;
                                se = se + 1 | 0;
                                var ke;
                                if (re === ue)
                                    ke = !0;
                                else {
                                    var ge = F.get_c1px32_k$(ue), we = Math.abs(ge), Ae = F.get_c1px32_k$(re);
                                    ke = we <= Math.abs(Ae);
                                }
                                if (ke || !zi(C.get_c1px32_k$(re).get_c1px32_k$(0), C.get_c1px32_k$(ue)))
                                    continue e;
                                var $e;
                                if (he < 0)
                                    $e = !0;
                                else {
                                    var be = F.get_c1px32_k$(ue), me = Math.abs(be), Re = F.get_c1px32_k$(he);
                                    $e = me < Math.abs(Re);
                                }
                                $e && (he = ue);
                            } while (se <= fe);
                        U[re] = he;
                    } while (Z <= ne);
                var Oe = Ie(k), Me;
                e: {
                    var Te;
                    if (We(Oe, ur) ? Te = Oe.isEmpty_y1axqb_k$() : Te = !1, Te) {
                        Me = !1;
                        break e;
                    }
                    var Ne = Oe.first_1, Se = Oe.last_1;
                    if (Ne <= Se)
                        do {
                            var nr = Ne;
                            Ne = Ne + 1 | 0;
                            var Le = nr;
                            if (!ao(_, F, Le) && (U[Le] < 0 || !ao(_, F, U[Le]))) {
                                Me = !0;
                                break e;
                            }
                        } while (nr !== Se);
                    Me = !1;
                }
                if (Me)
                    return null;
                var qe = Ie(k), ze;
                e: {
                    var He;
                    if (We(qe, ur) ? He = qe.isEmpty_y1axqb_k$() : He = !1, He) {
                        ze = !1;
                        break e;
                    }
                    var Ye = qe.first_1, _r = qe.last_1;
                    if (Ye <= _r)
                        do {
                            var er = Ye;
                            Ye = Ye + 1 | 0;
                            var rr = er;
                            if (rr > 0 && ao(_, F, rr) && (U[rr] < 0 || ao(_, F, U[rr]))) {
                                ze = !0;
                                break e;
                            }
                        } while (er !== _r);
                    ze = !1;
                }
                if (ze)
                    return null;
                var Ve = Ie(k), Xe = ae(), Je = Ve.first_1, Fe = Ve.last_1;
                if (Je <= Fe)
                    do {
                        var Be = Je;
                        Je = Je + 1 | 0;
                        var sr = Be;
                        ao(_, F, sr) && Xe.add_utx5q5_k$(Be);
                    } while (Be !== Fe);
                for (var hr = D(ce(Xe, 10)), tr = Xe.iterator_jk1svi_k$(); tr.hasNext_bitz1p_k$();) {
                    var lr = tr.next_20eer_k$(), pr = Dr(Si(F, k, lr, !0)), fr = Ie(k), dr = ae(), ir = fr.first_1, Mr = fr.last_1;
                    if (ir <= Mr)
                        do {
                            var wr = ir;
                            ir = ir + 1 | 0, U[wr] === lr && dr.add_utx5q5_k$(wr);
                        } while (wr !== Mr);
                    for (var mr = D(ce(dr, 10)), kr = dr.iterator_jk1svi_k$(); kr.hasNext_bitz1p_k$();) {
                        var yr = kr.next_20eer_k$(), xr = Si(F, k, yr, !1);
                        mr.add_utx5q5_k$(xr);
                    }
                    var Cr = Ar(pr, mr);
                    hr.add_utx5q5_k$(Cr);
                }
                return hr;
            }
            function q_(t, a, _) {
                for (var c = pn(jn(a.loops_1)), k = { _v: 0 }, y = a.loops_1, x = D(ce(y, 10)), E = y.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                    for (var N = E.next_20eer_k$(), R = 0, T = N.get_size_woubt6_k$(), S = new Int32Array(T); R < T;) {
                        var O = R;
                        S[O] = k._v + O | 0, R = R + 1 | 0;
                    }
                    k._v = k._v + N.get_size_woubt6_k$() | 0, x.add_utx5q5_k$(S);
                }
                for (var C = pn(x), L = new Float64Array(C.get_size_woubt6_k$()), P = 0, Y = C.get_size_woubt6_k$(), H = Ji(Y); P < Y;)
                    H[P] = !0, P = P + 1 | 0;
                var F = H, X = ae(), K = xe(_.maxRows_1, 0, 24), ee = 0;
                if (ee < K)
                    do {
                        ee = ee + 1 | 0;
                        e: {
                            var U;
                            r: {
                                for (var Z = 0, ne = F.length; Z < ne;) {
                                    var re = F[Z];
                                    if (Z = Z + 1 | 0, re) {
                                        U = !1;
                                        break r;
                                    }
                                }
                                U = !0;
                            }
                            if (U)
                                break e;
                            var he = 0, se = C.get_size_woubt6_k$() - 1 | 0;
                            if (he <= se)
                                r: do {
                                    var fe = he;
                                    if (he = he + 1 | 0, !F[fe])
                                        continue r;
                                    var ue = C.get_c1px32_k$(fe), ke = ro(Vr, a, c, C, fe, L[fe]);
                                    if (ke == null) {
                                        F[fe] = !1;
                                        continue r;
                                    }
                                    for (var ge = ke.component1_7eebsc_k$(), we = ke.component2_7eebsb_k$(), Ae = ke.component3_7eebsa_k$(), $e = 0, be = ge.get_size_woubt6_k$(), me = new Int32Array(be); $e < be;) {
                                        var Re = $e;
                                        me[Re] = c.get_size_woubt6_k$() + Re | 0, $e = $e + 1 | 0;
                                    }
                                    var Oe = me;
                                    Wr(c, ge);
                                    var Me = Ia.zipRows_5apa29_k$(ue, Oe, we);
                                    Wr(X, Me), C.set_82063s_k$(fe, Oe), L[fe] = L[fe] + Ae;
                                } while (he <= se);
                        }
                    } while (ee < K);
                for (var Te = D(ce(C, 10)), Ne = C.iterator_jk1svi_k$(); Ne.hasNext_bitz1p_k$();) {
                    for (var Se = Ne.next_20eer_k$(), nr = D(Se.length), Le = 0, qe = Se.length; Le < qe;) {
                        var ze = Se[Le];
                        Le = Le + 1 | 0;
                        var He = c.get_c1px32_k$(ze);
                        nr.add_utx5q5_k$(He);
                    }
                    Te.add_utx5q5_k$(nr);
                }
                var Ye = Te;
                if (!ni(Ye))
                    return null;
                for (var _r = 0, er = a.loops_1.iterator_jk1svi_k$(); er.hasNext_bitz1p_k$();) {
                    var rr = er.next_20eer_k$(), Ve = _r;
                    _r = Ve + rr.get_size_woubt6_k$() | 0;
                }
                var Xe = _r, Je = Ki(c, Xe), Fe = ji(t, Ye, a.coarse_1, _), Be = Ri(t, Fe, Oh(t, Fe));
                if (Be == null) {
                    var sr = t.hexLattice$default_75mfjf_k$(Ye, Fe.coarse_1);
                    return new ks(c, X, Dr(new oi(sh(C), sr, Fe.first_1)), Ar(Je, sr));
                }
                for (var hr = ae(), tr = C.iterator_jk1svi_k$(); tr.hasNext_bitz1p_k$();) {
                    var lr = tr.next_20eer_k$(), pr = Z_(lr);
                    Wr(hr, pr);
                }
                var fr = hr, dr = c.get_size_woubt6_k$() - fr.get_size_woubt6_k$() | 0, ir = Ki(Be.points_1, fr.get_size_woubt6_k$());
                Wr(c, ir);
                for (var Mr = Be.triangles_1, wr = D(ce(Mr, 10)), mr = Mr.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                    var kr = mr.next_20eer_k$(), yr = new ft(no(fr, dr, kr.a_1), no(fr, dr, kr.b_1), no(fr, dr, kr.c_1));
                    wr.add_utx5q5_k$(yr);
                }
                Wr(X, wr);
                for (var xr = Be.regions_1, Cr = D(ce(xr, 10)), zr = xr.iterator_jk1svi_k$(); zr.hasNext_bitz1p_k$();) {
                    for (var Nr = zr.next_20eer_k$(), ar = Nr.loops_1, Pr = D(ce(ar, 10)), jr = ar.iterator_jk1svi_k$(); jr.hasNext_bitz1p_k$();) {
                        for (var Lr = jr.next_20eer_k$(), br = 0, nt = Lr.length, gr = new Int32Array(nt); br < nt;) {
                            var et = br;
                            gr[et] = no(fr, dr, Lr[et]), br = br + 1 | 0;
                        }
                        Pr.add_utx5q5_k$(gr);
                    }
                    var Er = new oi(Pr, Nr.candidates_1, Nr.spacing_1);
                    Cr.add_utx5q5_k$(Er);
                }
                var Rr = Cr;
                return new ks(c, X, Rr, Ar(Je, Be.interior_1));
            }
            function _n(t, a, _) { this.positions_1 = t, this.anchors_1 = a, this.step_1 = _; }
            l(_n).component1_7eebsc_k$ = function () { return this.positions_1; }, l(_n).component2_7eebsb_k$ = function () { return this.anchors_1; }, l(_n).component3_7eebsa_k$ = function () { return this.step_1; }, l(_n).toString = function () { return "RowStep(positions=" + m(this.positions_1) + ", anchors=" + m(this.anchors_1) + ", step=" + this.step_1 + ")"; }, l(_n).hashCode = function () { var t = W(this.positions_1); return t = h(t, 31) + W(this.anchors_1) | 0, t = h(t, 31) + Na(this.step_1) | 0, t; }, l(_n).equals = function (t) { return this === t ? !0 : !(!(t instanceof _n) || !le(this.positions_1, t.positions_1) || !le(this.anchors_1, t.anchors_1) || !le(this.step_1, t.step_1)); };
            function ro(t, a, _, c, k, y) {
                for (var x = c.get_c1px32_k$(k), E = D(x.length), N = 0, R = x.length; N < R;) {
                    var T = x[N];
                    N = N + 1 | 0;
                    var S = _.get_c1px32_k$(T);
                    E.add_utx5q5_k$(S);
                }
                var O = E, C = O.get_size_woubt6_k$();
                if (C < 6)
                    return null;
                for (var L = 0, P = new Float64Array(C); L < C;) {
                    var Y = L;
                    P[Y] = Yr(O.get_c1px32_k$(Y), O.get_c1px32_k$((Y + 1 | 0) % C | 0)), L = L + 1 | 0;
                }
                var H = P, F = n_(H), X = a.target_nopobv_k$(y), K = C >= 12 && X >= F * 1.41 && F * 2 <= a.coarse_1 * 1.41;
                if (!K && X >= a.coarse_1 * .95)
                    return null;
                var ee = K ? 2 * .8660254037844386 : .8660254037844386, U = Ia, Z = 2 * ee * ee, ne = Math.ceil(Z), re = Or(ne), he = Math.max(2, re), se = U.smoothedNormals_3j97ky_k$(O, he), fe = se.component1_7eebsc_k$(), ue = se.component2_7eebsb_k$(), ke, ge, we, Ae;
                if (K) {
                    for (var $e = C / 2 | 0, be = 0, me = new Int32Array($e); be < $e;) {
                        var Re = be;
                        me[Re] = (h(2, Re) + 1 | 0) % C | 0, be = be + 1 | 0;
                    }
                    ke = me;
                    for (var Oe = ke, Me = D(Oe.length), Te = 0, Ne = Oe.length; Te < Ne;) {
                        var Se = Oe[Te];
                        Te = Te + 1 | 0;
                        var nr = O.get_c1px32_k$(Se);
                        Me.add_utx5q5_k$(nr);
                    }
                    ge = Me;
                    for (var Le = ke, qe = D(Le.length), ze = 0, He = Le.length; ze < He;) {
                        var Ye = Le[ze];
                        ze = ze + 1 | 0;
                        var _r = ye(fe[Ye], ue[Ye]);
                        qe.add_utx5q5_k$(_r);
                    }
                    we = qe;
                    for (var er = 0, rr = new Float64Array($e); er < $e;) {
                        var Ve = er, Xe = ke[Ve], Je = (H[((Xe - 1 | 0) + C | 0) % C | 0] + H[Xe]) * .5;
                        rr[Ve] = 2 * .8660254037844386 * (Je + F) * .5, er = er + 1 | 0;
                    }
                    Ae = rr;
                }
                else {
                    for (var Fe = 0, Be = new Int32Array(C); Fe < C;) {
                        var sr = Fe;
                        Be[sr] = sr, Fe = Fe + 1 | 0;
                    }
                    ke = Be;
                    var hr = D(C), tr = 0;
                    if (tr < C)
                        do {
                            var lr = tr;
                            tr = tr + 1 | 0;
                            var pr = Rt(O.get_c1px32_k$(lr), O.get_c1px32_k$((lr + 1 | 0) % C | 0), .5);
                            hr.add_utx5q5_k$(pr);
                        } while (tr < C);
                    ge = hr;
                    var fr = D(C), dr = 0;
                    if (dr < C)
                        do {
                            var ir = dr;
                            dr = dr + 1 | 0;
                            var Mr = fe[ir] + fe[(ir + 1 | 0) % C | 0], wr = ue[ir] + ue[(ir + 1 | 0) % C | 0], mr = o(Mr, wr), kr = _t(mr, 1e-9), yr = ye(Mr / kr, wr / kr);
                            fr.add_utx5q5_k$(yr);
                        } while (dr < C);
                    we = fr;
                    for (var xr = 0, Cr = new Float64Array(C); xr < C;) {
                        var zr = xr;
                        Cr[zr] = .8660254037844386 * (H[zr] + F) * .5, xr = xr + 1 | 0;
                    }
                    Ae = Cr;
                }
                for (var Nr = D(ce(c, 10)), ar = c.iterator_jk1svi_k$(); ar.hasNext_bitz1p_k$();) {
                    for (var Pr = ar.next_20eer_k$(), jr = D(Pr.length), Lr = 0, br = Pr.length; Lr < br;) {
                        var nt = Pr[Lr];
                        Lr = Lr + 1 | 0;
                        var gr = _.get_c1px32_k$(nt);
                        jr.add_utx5q5_k$(gr);
                    }
                    Nr.add_utx5q5_k$(jr);
                }
                for (var et = new Hn(Nr, F), Er = ge.get_size_woubt6_k$(), Rr = 0, it = new Float64Array(Er); Rr < Er;) {
                    var Kr = Rr, Jr = Ae[Kr], st = .45 * et.rayDistance_wtp2i6_k$(ge.get_c1px32_k$(Kr), we.get_c1px32_k$(Kr).first_1, we.get_c1px32_k$(Kr).second_1, Ae[Kr] / .45 * 1.01 + 1e-6);
                    it[Kr] = Math.min(Jr, st), Rr = Rr + 1 | 0;
                }
                for (var Xr = it, vt = 0, ut = new Float64Array(Er); vt < Er;) {
                    var kt = vt;
                    ut[kt] = Yr(ge.get_c1px32_k$(kt), ge.get_c1px32_k$((kt + 1 | 0) % Er | 0)), vt = vt + 1 | 0;
                }
                var Ct = ut;
                Ia.minSmooth_pw27yc_k$(Xr, Ct, .4);
                var xt = K_(0, Er), ct;
                e: {
                    var bt;
                    if (We(xt, ur) ? bt = xt.isEmpty_y1axqb_k$() : bt = !1, bt) {
                        ct = !1;
                        break e;
                    }
                    var wt = xt.first_1, St = xt.last_1;
                    if (wt <= St)
                        do {
                            var mt = wt;
                            wt = wt + 1 | 0;
                            var Ot = mt;
                            if (Xr[Ot] < Ae[Ot] * .6) {
                                ct = !0;
                                break e;
                            }
                        } while (mt !== St);
                    ct = !1;
                }
                if (ct)
                    return null;
                var At = D(Er), Tt = 0;
                if (Tt < Er)
                    do {
                        var gt = Tt;
                        Tt = Tt + 1 | 0;
                        var fa = Ur(new Fr(ge.get_c1px32_k$(gt).x_1 + we.get_c1px32_k$(gt).first_1 * Xr[gt], ge.get_c1px32_k$(gt).y_1 + we.get_c1px32_k$(gt).second_1 * Xr[gt]));
                        At.add_utx5q5_k$(fa);
                    } while (Tt < Er);
                var Dt = At, Mt;
                if (E_(Dt))
                    Mt = !0;
                else {
                    var qt = Pn(Dt);
                    Mt = Math.abs(qt) < 1e-6;
                }
                if (Mt)
                    return null;
                for (var Wt = c.iterator_jk1svi_k$(), Ht = 0; Wt.hasNext_bitz1p_k$();) {
                    var aa = Ht;
                    Ht = Ht + 1 | 0;
                    var $a = Wt.next_20eer_k$(), pa;
                    if (aa !== k) {
                        for (var Ka = D($a.length), Oa = 0, wa = $a.length; Oa < wa;) {
                            var yt = $a[Oa];
                            Oa = Oa + 1 | 0;
                            var Vt = _.get_c1px32_k$(yt);
                            Ka.add_utx5q5_k$(Vt);
                        }
                        pa = So(Dt, Ka);
                    }
                    else
                        pa = !1;
                    if (pa)
                        return null;
                }
                for (var na = Ar(O, Dt), Aa = 0, ea = new Int32Array(C); Aa < C;) {
                    var va = Aa;
                    ea[va] = va, Aa = Aa + 1 | 0;
                }
                for (var qa = ea, zt = 0, Ja = new Int32Array(Er); zt < Er;) {
                    var ui = zt;
                    Ja[ui] = C + ui | 0, zt = zt + 1 | 0;
                }
                for (var ua = Ja, En = Ia.zipRows_5apa29_k$(qa, ua, ke).iterator_jk1svi_k$(); En.hasNext_bitz1p_k$();) {
                    var Xn = En.next_20eer_k$(), It = na.get_c1px32_k$(Xn.a_1), ia = na.get_c1px32_k$(Xn.b_1), $t = na.get_c1px32_k$(Xn.c_1), Ta = Et(It, ia), hn = Et(ia, $t), An = Et($t, It), sa = Math.max(hn, An), Za = Math.max(Ta, sa);
                    if (ht(It, ia, $t) <= Za * .08)
                        return null;
                }
                return new _n(Dt, ke, n_(Xr));
            }
            function fi(t, a, _) { var c = Math.cos(_), k = Math.sin(_), y = a.x_1 - t.x_1, x = a.y_1 - t.y_1; return new Fr(t.x_1 + y * c - x * k, t.y_1 + y * k + x * c); }
            function pt(t, a, _) { return Ur(fi(a, _, t.angle_1)); }
            function Th(t, a, _) { return function (c) { return new Fr(t + Xa(Vr, c) * a, _ + Ba(Vr, c) * a); }; }
            function ps(t, a, _, c) {
                t.add_utx5q5_k$(c), a.add_utx5q5_k$(c);
                for (var k = jt([Yn(Vr, c.apex_1, c.left_1), Yn(Vr, c.apex_1, c.right_1), Yn(Vr, c.left_1, c.right_1)]).iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                    var y = k.next_20eer_k$(), x = _.get_wei43m_k$(y), E;
                    if (x == null) {
                        var N = ae();
                        _.put_4fpzoq_k$(y, N), E = N;
                    }
                    else
                        E = x;
                    E.add_utx5q5_k$(c);
                }
            }
            function T_(t, a) {
                a.leaf_1 = !1;
                for (var _ = jt([Yn(Vr, a.apex_1, a.left_1), Yn(Vr, a.apex_1, a.right_1), Yn(Vr, a.left_1, a.right_1)]).iterator_jk1svi_k$(); _.hasNext_bitz1p_k$();) {
                    var c = _.next_20eer_k$(), k = t.get_wei43m_k$(c);
                    k?.remove_cedx0m_k$(a);
                }
            }
            function P1(t) { return ((Xa(Vr, t.left_1) + Xa(Vr, t.right_1) | 0) % 2 | 0) === 0 && ((Ba(Vr, t.left_1) + Ba(Vr, t.right_1) | 0) % 2 | 0) === 0; }
            function Fh(t, a) {
                var _ = t.get_wei43m_k$(Yn(Vr, a.left_1, a.right_1)), c;
                if (_ == null)
                    c = null;
                else {
                    var k;
                    e: {
                        for (var y = _.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                            var x = y.next_20eer_k$();
                            if (x !== a && x.leaf_1) {
                                k = x;
                                break e;
                            }
                        }
                        k = null;
                    }
                    c = k;
                }
                return c;
            }
            function Ci(t, a) { return Yn(Vr, t.left_1, t.right_1).equals(Yn(Vr, a.left_1, a.right_1)); }
            function Lh(t, a, _, c) { var k = Ea(Vr, (Xa(Vr, c.left_1) + Xa(Vr, c.right_1) | 0) / 2 | 0, (Ba(Vr, c.left_1) + Ba(Vr, c.right_1) | 0) / 2 | 0); T_(t, c), ps(a, _, t, new _i(k, c.left_1, c.apex_1)), ps(a, _, t, new _i(k, c.apex_1, c.right_1)); }
            function to(t, a, _, c, k) {
                if (k = k === z ? 0 : k, !c.leaf_1)
                    return !0;
                if (!P1(c) || k > 64 || t.get_size_woubt6_k$() > 24e3)
                    return !1;
                var y = Fh(a, c);
                return y != null && !Ci(c, y) && (!to(t, a, _, y, k + 1 | 0) || (y = Fh(a, c), y != null && !Ci(c, y))) ? !1 : (Lh(a, t, _, c), y != null && Lh(a, t, _, y), !0);
            }
            function D1(t, a, _) { return function (c) { var k = Xa(Vr, c), y = Ba(Vr, c); return new Fr(t + (k + y * .5) * a, _ + y * .8660254037844386 * a); }; }
            function ws(t, a, _, c) { t.add_utx5q5_k$(c), a.add_utx5q5_k$(c); var k = c.a_1; _.add_utx5q5_k$(k); var y = c.b_1; _.add_utx5q5_k$(y); var x = c.c_1; _.add_utx5q5_k$(x); }
            function vi(t, a) { return Ea(Vr, (Xa(Vr, t) + Xa(Vr, a) | 0) / 2 | 0, (Ba(Vr, t) + Ba(Vr, a) | 0) / 2 | 0); }
            function Ph(t, a, _, c) { t.remove_cedx0m_k$(c); var k = vi(c.a_1, c.b_1), y = vi(c.b_1, c.c_1), x = vi(c.c_1, c.a_1), E = c.size_1 / 2 | 0; ws(t, a, _, new li(c.a_1, k, x, E)), ws(t, a, _, new li(k, c.b_1, y, E)), ws(t, a, _, new li(x, y, c.c_1, E)), ws(t, a, _, new li(y, x, k, E)); }
            function Dh(t) { return jt([ye(t.a_1, t.b_1), ye(t.b_1, t.c_1), ye(t.c_1, t.a_1)]); }
            function Wa(t, a, _) {
                var c = t.get_wei43m_k$(_), k;
                if (c == null) {
                    var y = Ur(a(_));
                    t.put_4fpzoq_k$(_, y), k = y;
                }
                else
                    k = c;
                return k;
            }
            function ms(t, a) { return t.inside_xxxi33_k$(a) ? t.distance_enor6e_k$(a) : -1; }
            function F_(t, a, _, c, k) {
                var y = t.get_wei43m_k$(k), x;
                if (y == null) {
                    var E = ms(c, Wa(a, _, k));
                    t.put_4fpzoq_k$(k, E), x = E;
                }
                else
                    x = y;
                return x;
            }
            function Ga(t, a, _, c) {
                var k = t.get_wei43m_k$(c), y;
                if (k == null) {
                    var x = _.get_c1px32_k$(c);
                    a.add_utx5q5_k$(x);
                    var E = $n(a);
                    t.put_4fpzoq_k$(c, E), y = E;
                }
                else
                    y = k;
                return y;
            }
            function Hh(t, a, _, c) { return new _h(a.a_1 === _ ? c : t.get_c1px32_k$(a.a_1), a.b_1 === _ ? c : t.get_c1px32_k$(a.b_1), a.c_1 === _ ? c : t.get_c1px32_k$(a.c_1)); }
            function L_(t, a, _, c, k, y) {
                if (!t.inside_xxxi33_k$(k) || t.distance_enor6e_k$(k) < .5 * y)
                    return !1;
                var x = tn(a, c), E;
                e: {
                    var N;
                    if (We(x, ur) ? N = x.isEmpty_y1axqb_k$() : N = !1, N) {
                        E = !0;
                        break e;
                    }
                    for (var R = x.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                        var T = R.next_20eer_k$(), S = Hh(_, T, c, k), O = S.component1_7eebsc_k$(), C = S.component2_7eebsb_k$(), L = S.component3_7eebsa_k$(), P = Hh(_, T, c, _.get_c1px32_k$(c)), Y = P.component1_7eebsc_k$(), H = P.component2_7eebsb_k$(), F = P.component3_7eebsa_k$(), X;
                        if (ht(O, C, L) > 1e-8) {
                            var K = A_(O, C, L), ee = A_(Y, H, F);
                            X = K >= Math.min(.35, ee);
                        }
                        else
                            X = !1;
                        if (!X) {
                            E = !1;
                            break e;
                        }
                    }
                    E = !0;
                }
                return E;
            }
            function Si(t, a, _, c) { return t.get_c1px32_k$(_) > 0 === c ? a.get_c1px32_k$(_) : hh(a.get_c1px32_k$(_)); }
            function ao(t, a, _) { return _ === 0 || _ >= t.get_size_woubt6_k$() && a.get_c1px32_k$(_) < 0; }
            function no(t, a, _) { return _ < t.get_size_woubt6_k$() ? t.get_c1px32_k$(_) : _ + a | 0; }
            function H1() { return C_(), Ya; }
            function io() { return C_(), N_; }
            function Oi() { return C_(), j_; }
            function so() { this.CLEARANCE_1 = .6, this.RIM_REACH_1 = .4, this.RIM_PASSES_1 = 2, this.RIM_MIN_ANGLE_1 = .35, this.GAP_CLEARANCE_1 = 1, this.SQRT3_2__1 = .8660254037844386, this.SQRT2__1 = 1.4142135623730951, this.MAX_CORE_TRIANGLES_1 = 24e3, this.MAX_ROWS_1 = 24; }
            l(so).layout_wrt6m0_k$ = function (t, a, _, c) {
                var k;
                if (a.isEmpty_y1axqb_k$())
                    k = !0;
                else {
                    var y;
                    e: {
                        var x;
                        if (We(a, ur) ? x = a.isEmpty_y1axqb_k$() : x = !1, x) {
                            y = !1;
                            break e;
                        }
                        for (var E = a.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                            var N = E.next_20eer_k$();
                            if (N.get_size_woubt6_k$() < 3) {
                                y = !0;
                                break e;
                            }
                        }
                        y = !1;
                    }
                    k = y;
                }
                if (k)
                    return null;
                var R;
                if (t.equals(Oi()))
                    R = !0;
                else {
                    var T = c.angle_1;
                    R = Math.abs(T) < 1e-9;
                }
                if (R)
                    return bn(this, t, a, _, c);
                var S = jn(a), O = S.iterator_jk1svi_k$();
                if (!O.hasNext_bitz1p_k$())
                    throw lt();
                for (var C = O.next_20eer_k$().x_1; O.hasNext_bitz1p_k$();) {
                    var L = O.next_20eer_k$().x_1, P = C;
                    C = Math.min(P, L);
                }
                var Y = C, H = S.iterator_jk1svi_k$();
                if (!H.hasNext_bitz1p_k$())
                    throw lt();
                for (var F = H.next_20eer_k$().x_1; H.hasNext_bitz1p_k$();) {
                    var X = H.next_20eer_k$().x_1, K = F;
                    F = Math.max(K, X);
                }
                var ee = (Y + F) * .5, U = S.iterator_jk1svi_k$();
                if (!U.hasNext_bitz1p_k$())
                    throw lt();
                for (var Z = U.next_20eer_k$().y_1; U.hasNext_bitz1p_k$();) {
                    var ne = U.next_20eer_k$().y_1, re = Z;
                    Z = Math.min(re, ne);
                }
                var he = Z, se = S.iterator_jk1svi_k$();
                if (!se.hasNext_bitz1p_k$())
                    throw lt();
                for (var fe = se.next_20eer_k$().y_1; se.hasNext_bitz1p_k$();) {
                    var ue = se.next_20eer_k$().y_1, ke = fe;
                    fe = Math.max(ke, ue);
                }
                for (var ge = fe, we = new Fr(ee, (he + ge) * .5), Ae = D(ce(a, 10)), $e = a.iterator_jk1svi_k$(); $e.hasNext_bitz1p_k$();) {
                    for (var be = $e.next_20eer_k$(), me = D(ce(be, 10)), Re = be.iterator_jk1svi_k$(); Re.hasNext_bitz1p_k$();) {
                        var Oe = Re.next_20eer_k$(), Me = fi(we, Oe, -c.angle_1);
                        me.add_utx5q5_k$(Me);
                    }
                    Ae.add_utx5q5_k$(me);
                }
                var Te = bn(this, t, Ae, _, c), Ne;
                if (Te == null)
                    return null;
                Ne = Te;
                for (var Se = Ne, nr = S.get_size_woubt6_k$(), Le = Ki(Se.points_1, nr), qe = D(ce(Le, 10)), ze = Le.iterator_jk1svi_k$(); ze.hasNext_bitz1p_k$();) {
                    var He = ze.next_20eer_k$(), Ye = pt(c, we, He);
                    qe.add_utx5q5_k$(Ye);
                }
                for (var _r = Ar(S, qe), er = Se.regions_1, rr = D(ce(er, 10)), Ve = er.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                    for (var Xe = Ve.next_20eer_k$(), Je = Xe.candidates_1, Fe = D(ce(Je, 10)), Be = Je.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                        var sr = Be.next_20eer_k$(), hr = pt(c, we, sr);
                        Fe.add_utx5q5_k$(hr);
                    }
                    var tr = new oi(Xe.loops_1, Fe, Xe.spacing_1);
                    rr.add_utx5q5_k$(tr);
                }
                for (var lr = rr, pr = Se.interior_1, fr = D(ce(pr, 10)), dr = pr.iterator_jk1svi_k$(); dr.hasNext_bitz1p_k$();) {
                    var ir = dr.next_20eer_k$(), Mr = pt(c, we, ir);
                    fr.add_utx5q5_k$(Mr);
                }
                return new ks(_r, Se.triangles_1, lr, fr);
            }, l(so).hexLattice_4y830_k$ = function (t, a, _) {
                if (a <= 0)
                    return te();
                var c = O_(this, t), k = new Hn(t, a), y = a * .8660254037844386, x = ae(), E = (c[3] - c[1]) / y, N = Math.floor(E), R = Or(N), T = c[1] + (c[3] - c[1] - R * y) * .5, S = 0;
                if (S <= R)
                    do {
                        var O = S;
                        S = S + 1 | 0;
                        for (var C = T + O * y, L = c[0] + ((O % 2 | 0) === 0 ? 0 : a * .5); L <= c[2];) {
                            var P = new Fr(L, C);
                            Ai(P, t) && k.distance_enor6e_k$(P) >= _ * a && x.add_utx5q5_k$(P), L = L + a;
                        }
                    } while (O !== R);
                return x;
            }, l(so).hexLattice$default_75mfjf_k$ = function (t, a, _, c) { return _ = _ === z ? .6 : _, c === z ? this.hexLattice_4y830_k$(t, a, _) : c.hexLattice_4y830_k$.call(this, t, a, _); };
            var Vr;
            function Yh(t, a, _) { this.opaqueBounds_1 = t, this.opaquePixelCount_1 = a, this.contours_1 = _; }
            function Bt(t, a) { this.points_1 = t, this.isHole_1 = a; }
            function qi(t, a, _, c, k) {
                if (c = c === z ? 1 : c, k = k === z ? 1 : k, t <= 0 || a <= 0)
                    return null;
                if (!ve(qr(_.length), B(B(qr(t), qr(a)), new Q(4, 0)))) {
                    var y = "rgba size " + _.length + " does not match " + t + " x " + a + " x 4";
                    throw p(m(y));
                }
                if (!(1 <= c && c <= 255)) {
                    var x = "alphaThreshold must be in 1..255 (0 marks everything opaque, 256 nothing): " + c;
                    throw p(m(x));
                }
                var E = Ys(k, 0), N = h(t, a), R = G((N + 63 | 0) >>> 6 | 0), T = 0, S = 2147483647, O = -1, C = 2147483647, L = -1, P = 0, Y = 0;
                if (Y < a)
                    do {
                        var H = Y;
                        Y = Y + 1 | 0;
                        var F = 0;
                        if (F < t)
                            do {
                                var X = F;
                                F = F + 1 | 0;
                                var K = _[h(P, 4) + 3 | 0] & 255;
                                K >= c && (T = T + 1 | 0, R[P >>> 6 | 0] = pi(R[P >>> 6 | 0], Yt(new Q(1, 0), P & 63)), H < S && (S = H), H > O && (O = H), X < C && (C = X), X > L && (L = X)), P = P + 1 | 0;
                            } while (F < t);
                    } while (Y < a);
                if (T === 0)
                    return null;
                var ee = new ys(C, S, (L - C | 0) + 1 | 0, (O - S | 0) + 1 | 0), U = new Sa(t, a, R), Z = la(U, ee), ne;
                if (E > 0) {
                    for (var re = D(ce(Z, 10)), he = Z.iterator_jk1svi_k$(); he.hasNext_bitz1p_k$();) {
                        var se = he.next_20eer_k$(), fe = Uh(se.points_1, E), ue;
                        fe === se.points_1 ? ue = se : ue = new Bt(fe, se.isHole_1);
                        var ke = ue;
                        re.add_utx5q5_k$(ke);
                    }
                    ne = re;
                }
                else
                    ne = Z;
                var ge = ne;
                return new Yh(ee, T, ge);
            }
            function Sa(t, a, _) { this.width_1 = t, this.height_1 = a, this.words_1 = _; }
            l(Sa).isOpaque_3y60tn_k$ = function (t, a) {
                if (t < 0 || t >= this.width_1 || a < 0 || a >= this.height_1)
                    return !1;
                var _ = h(a, this.width_1) + t | 0;
                return !ve(Jn(this.words_1[_ >>> 6 | 0], Yt(new Q(1, 0), _ & 63)), new Q(0, 0));
            };
            function Xh() { this.INITIAL_CAPACITY_1 = 32; }
            function Ua() { this.storage_1 = new Int32Array(32), this.size_1 = 0; }
            l(Ua).add_6jazo1_k$ = function (t, a) { (this.size_1 + 2 | 0) > this.storage_1.length && (this.storage_1 = es(this.storage_1, h(this.storage_1.length, 2))), this.storage_1[this.size_1] = t, this.storage_1[this.size_1 + 1 | 0] = a, this.size_1 = this.size_1 + 2 | 0; }, l(Ua).toArray_jjyjqa_k$ = function () { return es(this.storage_1, this.size_1); };
            function Bh(t) {
                var a = new Q(0, 0), _ = t.length / 2 | 0, c = 0;
                if (c < _)
                    do {
                        var k = c;
                        c = c + 1 | 0;
                        var y = (k + 1 | 0) === _ ? 0 : k + 1 | 0, x = qr(t[h(k, 2)]), E = qr(t[h(k, 2) + 1 | 0]), N = qr(t[h(y, 2)]), R = qr(t[h(y, 2) + 1 | 0]);
                        a = Cn(a, ei(B(x, R), B(N, E)));
                    } while (c < _);
                return a;
            }
            function la(t, a) {
                var _ = ae(), c = G((h(t.width_1, t.height_1) + 63 | 0) >>> 6 | 0), k = a.top_1, y = a.top_1 + a.height_1 | 0;
                if (k < y)
                    do {
                        var x = k;
                        k = k + 1 | 0;
                        var E = a.left_1, N = a.left_1 + a.width_1 | 0;
                        if (E < N)
                            e: do {
                                var R = E;
                                if (E = E + 1 | 0, !t.isOpaque_3y60tn_k$(R, x) || t.isOpaque_3y60tn_k$(R, x - 1 | 0))
                                    continue e;
                                var T = h(x, t.width_1) + R | 0;
                                if (!ve(Jn(c[T >>> 6 | 0], Yt(new Q(1, 0), T & 63)), new Q(0, 0)))
                                    continue e;
                                _.add_utx5q5_k$(Wh(t, c, R, x));
                            } while (E < N);
                    } while (k < y);
                return _;
            }
            function Wh(t, a, _, c) {
                var k = new Ua, y = _, x = c, E = 1, N = 0;
                k.add_6jazo1_k$(y, x);
                e: for (;;) {
                    if (E === 1) {
                        var R = h(x, t.width_1) + y | 0;
                        a[R >>> 6 | 0] = pi(a[R >>> 6 | 0], Yt(new Q(1, 0), R & 63));
                    }
                    y = y + E | 0, x = x + N | 0;
                    var T = t.isOpaque_3y60tn_k$(y + (((E + N | 0) - 1 | 0) / 2 | 0) | 0, x + (((N - E | 0) - 1 | 0) / 2 | 0) | 0), S = t.isOpaque_3y60tn_k$(y + (((E - N | 0) - 1 | 0) / 2 | 0) | 0, x + (((N + E | 0) - 1 | 0) / 2 | 0) | 0), O, C;
                    if (T && S ? (O = N, C = -E | 0) : S ? (O = E, C = N) : (O = -N | 0, C = E), y === _ && x === c && O === 1 && C === 0)
                        break e;
                    (O !== E || C !== N) && k.add_6jazo1_k$(y, x), E = O, N = C;
                }
                var L = k.toArray_jjyjqa_k$();
                return new Bt(L, Qn(Bh(L), new Q(0, 0)) < 0);
            }
            function Gh() { this.INITIAL_CAPACITY_1 = 64; }
            function Ti() { this.storage_1 = new Int32Array(64), this.size_1 = 0; }
            l(Ti).push_w5xqdu_k$ = function (t) { this.size_1 === this.storage_1.length && (this.storage_1 = es(this.storage_1, h(this.storage_1.length, 2))), this.storage_1[this.size_1] = t, this.size_1 = this.size_1 + 1 | 0; }, l(Ti).pop_2dsh_k$ = function () { return this.size_1 = this.size_1 - 1 | 0, this.storage_1[this.size_1]; }, l(Ti).isNotEmpty_cjxbwk_k$ = function () { return this.size_1 > 0; };
            function Uh(t, a) {
                var _ = t.length / 2 | 0;
                if (_ < 4)
                    return t;
                var c = 0, k = new Q(-1, -1), y = 1;
                if (y < _)
                    do {
                        var x = y;
                        y = y + 1 | 0;
                        var E = qr(t[h(x, 2)] - t[0] | 0), N = qr(t[h(x, 2) + 1 | 0] - t[1] | 0), R = Cn(B(E, E), B(N, N));
                        Qn(R, k) > 0 && (k = R, c = x);
                    } while (y < _);
                var T = Ji(_);
                T[0] = !0, T[c] = !0;
                var S = a * a, O = new Ti;
                O.push_w5xqdu_k$(0), O.push_w5xqdu_k$(c), O.push_w5xqdu_k$(c), O.push_w5xqdu_k$(_);
                e: for (; O.isNotEmpty_cjxbwk_k$();) {
                    var C = O.pop_2dsh_k$(), L = O.pop_2dsh_k$();
                    if ((C - L | 0) < 2)
                        continue e;
                    var P = h(L % _ | 0, 2), Y = h(C % _ | 0, 2), H = -1, F = -1, X = L + 1 | 0;
                    if (X < C)
                        do {
                            var K = X;
                            X = X + 1 | 0;
                            var ee = h(K % _ | 0, 2), U = Fi(t[ee], t[ee + 1 | 0], t[P], t[P + 1 | 0], t[Y], t[Y + 1 | 0]);
                            U > F && (F = U, H = K);
                        } while (X < C);
                    F > S && (T[H % _ | 0] = !0, O.push_w5xqdu_k$(L), O.push_w5xqdu_k$(H), O.push_w5xqdu_k$(H), O.push_w5xqdu_k$(C));
                }
                var Z = 0, ne = 0;
                if (ne < _)
                    do {
                        var re = ne;
                        ne = ne + 1 | 0, T[re] && (Z = Z + 1 | 0);
                    } while (ne < _);
                if (Z < 3 || Z === _)
                    return t;
                var he = new Int32Array(h(Z, 2)), se = 0, fe = 0;
                if (fe < _)
                    do {
                        var ue = fe;
                        fe = fe + 1 | 0, T[ue] && (he[se] = t[h(ue, 2)], he[se + 1 | 0] = t[h(ue, 2) + 1 | 0], se = se + 2 | 0);
                    } while (fe < _);
                return he;
            }
            function Fi(t, a, _, c, k, y) {
                var x = qr(k - _ | 0), E = qr(y - c | 0), N = qr(t - _ | 0), R = qr(a - c | 0), T = Cn(B(x, x), B(E, E));
                if (ve(T, new Q(0, 0)))
                    return Zn(Cn(B(N, N), B(R, R)));
                var S = Cn(B(N, x), B(R, E));
                if (Qn(S, new Q(0, 0)) <= 0)
                    return Zn(Cn(B(N, N), B(R, R)));
                if (Qn(S, T) >= 0) {
                    var O = qr(t - k | 0), C = qr(a - y | 0);
                    return Zn(Cn(B(O, O), B(C, C)));
                }
                var L = ei(B(N, E), B(R, x));
                return Zn(L) * Zn(L) / Zn(T);
            }
            function ys(t, a, _, c) { this.left_1 = t, this.top_1 = a, this.width_1 = _, this.height_1 = c; }
            l(ys).toString = function () { return "LayerBounds(left=" + this.left_1 + ", top=" + this.top_1 + ", width=" + this.width_1 + ", height=" + this.height_1 + ")"; }, l(ys).hashCode = function () { var t = this.left_1; return t = h(t, 31) + this.top_1 | 0, t = h(t, 31) + this.width_1 | 0, t = h(t, 31) + this.height_1 | 0, t; }, l(ys).equals = function (t) { return this === t ? !0 : !(!(t instanceof ys) || this.left_1 !== t.left_1 || this.top_1 !== t.top_1 || this.width_1 !== t.width_1 || this.height_1 !== t.height_1); }, lh = new xa, rt = new _s, zo = new g_, $_ = new ls, Ia = new Xt, Vr = new so;
            function Ut(t) { t.adaptiveMeshOracle = rs; }
            return Ut(i), i;
        }), n["umamo-reference"];
    }).call({}).adaptiveMeshOracle;
    function Pv(n, i, { spacing: s = 12, edgeMode: h = 0, id: o = `mesh:${i.id}` } = {}) {
        if (!Number.isInteger(s) || s < 4 || s > 64)
            throw new RangeError("Automatic mesh spacing must be an integer from 4 to 64");
        if (h !== 0 && h !== 1 && h !== 2)
            throw new RangeError("Invalid automatic mesh edge mode");
        if (i.kind !== "raster" || !i.textureId)
            throw new RangeError(`Automatic mesh requires raster texture: ${i.id}`);
        const l = n.textures?.find(A => A.id === i.textureId);
        if (!l)
            throw new RangeError(`Missing raster texture: ${i.id}`);
        const [d, u, $, f] = i.bounds;
        if ($ - d !== l.width || f - u !== l.height)
            throw new RangeError(`Automatic mesh requires unscaled raster bounds: ${i.id}`);
        if (l.width * l.height > 1048576)
            throw new RangeError("Automatic mesh pixel budget");
        if (!l.rgba.some((A, M) => M % 4 === 3 && A > 0))
            throw new RangeError(`Empty raster silhouette: ${i.id}`);
        const g = JSON.parse(Lv(l.width, l.height, Int32Array.from(l.rgba), s, h, 0)), w = g.positions.map((A, M) => A + (M % 2 === 0 ? d : u)), m = g.positions.map((A, M) => A / (M % 2 === 0 ? l.width : l.height)), p = g.indices;
        if (w.length > 131072)
            throw new RangeError("Automatic mesh vertex budget");
        if (p.length > 196608)
            throw new RangeError("Automatic mesh triangle budget");
        if (!p.length)
            throw new RangeError(`Empty raster silhouette: ${i.id}`);
        if (n.meshes.some(A => A.id === o))
            throw new RangeError(`Generated mesh ID collision: ${o}`);
        return { id: o, parentId: null, textureId: l.id, uvs: new Float32Array(m), grid: { axes: [], cellCount: 1 }, forms: [new Float32Array(w)], indices: new Uint16Array(p) };
    }
    function Rl(n) {
        const i = n.authoring?.generation;
        if (i?.generated) {
            if (!(Object.keys(i.pendingClassifications).length || i.refreshLayerIds.length || n.authoring.layers.some(W => W.kind === "raster" && !i.referenceLayerIds.includes(W.id) && !i.layerIds.includes(W.id))))
                return n;
            if (!i.baseline)
                throw new RangeError("Generation baseline missing; cannot safely migrate legacy workspace");
            const A = Rl({ ...n, meshes: n.authoring?.regeneration ? Dv(n) : n.meshes, parameters: n.parameters.filter(W => !i.baseline.parameters.some(le => le.id === W.id)), authoring: { ...n.authoring, warps: n.authoring.warps?.filter(W => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(W.id)), hairPhysics: n.authoring.hairPhysics?.filter(W => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(W.id)), appearanceForms: [], regeneration: void 0, generation: { ...i, generated: !1 } } }), M = i.baseline, z = (W, le) => JSON.stringify(W) === JSON.stringify(le), _e = (W, le, xe) => {
                const Ke = {};
                for (const ce of new Set([...Object.keys(W), ...Object.keys(le), ...Object.keys(xe)])) {
                    const Qe = (oe, ye, ae) => {
                        if (z(ye, oe))
                            return ae;
                        if (ye === void 0 || ae === void 0)
                            return ye;
                        if (Array.isArray(oe) && Array.isArray(ye) && Array.isArray(ae) && oe.length === ye.length && oe.length === ae.length && oe.every(D => D && typeof D == "object" && !Array.isArray(D)))
                            return ae.map((D, Ie) => Qe(oe[Ie], ye[Ie], D));
                        if (oe && ye && ae && typeof oe == "object" && typeof ye == "object" && typeof ae == "object" && !Array.isArray(oe) && !Array.isArray(ye) && !Array.isArray(ae)) {
                            const D = oe, Ie = ye, Ce = ae;
                            return Object.fromEntries([...new Set([...Object.keys(D), ...Object.keys(Ie), ...Object.keys(Ce)])].map(Ue => [Ue, Qe(D[Ue], Ie[Ue], Ce[Ue])]).filter(([, Ue]) => Ue !== void 0));
                        }
                        return ye;
                    }, Ge = Qe(W[ce], le[ce], xe[ce]);
                    Ge !== void 0 && (Ke[ce] = Ge);
                }
                return Ke;
            }, Q = W => Object.fromEntries(W.map(le => [le.id, le])), B = structuredClone(Object.values(_e(Q(M.parameters), Q(n.parameters.filter(W => M.parameters.some(le => le.id === W.id))), Q(A.parameters.filter(W => !n.parameters.some(le => le.id === W.id) || M.parameters.some(le => le.id === W.id)))))), V = W => Object.fromEntries(W.map(le => [le.meshId, le])), J = V(M.appearance), ve = V(n.authoring.appearanceForms ?? []), G = Object.values(_e(J, ve, V(A.authoring.appearanceForms ?? []))).map(W => {
                const le = J[W.meshId], xe = ve[W.meshId], Ke = A.authoring.appearanceForms?.find(ye => ye.meshId === W.meshId);
                if (!le || !xe || !Ke || z(le, xe) || z(le, Ke))
                    return W;
                const ce = new Map;
                for (const ye of [le, xe, Ke])
                    for (const ae of ye.axes)
                        ce.set(ae.parameterId, [...new Set([...ce.get(ae.parameterId) ?? [], ...ae.keys])].sort((D, Ie) => D - Ie));
                const Qe = [...ce].filter(([ye]) => A.parameters.some(ae => ae.id === ye)).map(([ye, ae]) => ({ parameterId: ye, keys: ae })), Ge = Zt(Qe), oe = (ye, ae) => {
                    const D = Kn(Zt(ye.axes), Object.fromEntries(ye.axes.map(Ce => [Ce.parameterId, Math.max(Ce.keys[0], Math.min(Ce.keys.at(-1), ae[Ce.parameterId] ?? n.parameters.find(Ue => Ue.id === Ce.parameterId)?.defaultValue ?? Ce.keys[0]))])));
                    if (!D)
                        throw new RangeError("Cannot sample regeneration channel residual");
                    const Ie = { opacity: 0, drawOrder: 0, multiply: [0, 0, 0], screen: [0, 0, 0] };
                    for (const Ce of D) {
                        const Ue = ye.forms[Ce.linearIndex];
                        Ie.opacity += Ue.opacity * Ce.weight, Ie.drawOrder += Ue.drawOrder * Ce.weight;
                        for (let $r = 0; $r < 3; $r++)
                            Ie.multiply[$r] += Ue.multiply[$r] * Ce.weight, Ie.screen[$r] += Ue.screen[$r] * Ce.weight;
                    }
                    return Ie;
                };
                return { ...Ke, axes: Qe, forms: Array.from({ length: Ge.cellCount }, (ye, ae) => {
                        const D = {};
                        let Ie = 1;
                        for (const Br of Qe)
                            D[Br.parameterId] = Br.keys[Math.floor(ae / Ie) % Br.keys.length], Ie *= Br.keys.length;
                        const Ce = oe(le, D), Ue = oe(xe, D), $r = oe(Ke, D);
                        return { opacity: $r.opacity + Ue.opacity - Ce.opacity, drawOrder: $r.drawOrder + Ue.drawOrder - Ce.drawOrder, multiply: $r.multiply.map((Br, Dr) => Br + Ue.multiply[Dr] - Ce.multiply[Dr]), screen: $r.screen.map((Br, Dr) => Br + Ue.screen[Dr] - Ce.screen[Dr]) };
                    }) };
            });
            for (const W of [...G, ...n.authoring.appearanceForms ?? []])
                for (const le of W.axes) {
                    const xe = B.find(Ke => Ke.id === le.parameterId);
                    xe && (xe.min = Math.min(xe.min, ...le.keys), xe.max = Math.max(xe.max, ...le.keys));
                }
            const te = n.authoring?.regeneration ? Nl({ ...n, authoring: { ...n.authoring, appearanceForms: [] } }, Uo(A)).document : A;
            return { ...A, meshes: te.meshes, parameters: [...te.parameters.filter(W => !A.parameters.some(le => le.id === W.id) && te.meshes.some(le => le.grid.axes.some(xe => xe.parameterId === W.id))), ...n.parameters.filter(W => !M.parameters.some(le => le.id === W.id)), ...B], authoring: { ...A.authoring, regeneration: te.authoring?.regeneration, appearanceForms: G } };
        }
        if (n.authoring) {
            const p = [...n.meshes], A = n.authoring.layers.map(M => {
                if (M.meshId || n.authoring?.generation?.referenceLayerIds.includes(M.id) || M.kind === "group")
                    return M;
                const z = Pv({ ...n, meshes: p }, M);
                return p.push(z), { ...M, meshId: z.id };
            });
            n = { ...n, meshes: p, authoring: { ...n.authoring, layers: A } };
        }
        const s = n.authoring;
        if (!s?.layers.length)
            throw new RangeError("rig_generate requires authoring layers");
        const h = s.layers.filter(p => p.kind === "raster" && !s.generation?.referenceLayerIds.includes(p.id)), o = [], l = new Map;
        for (const p of h) {
            const A = La(n, p.id), M = A.parameter.trim(), z = A.type === "PRESET" && A.role === "IRIDES" && (A.side === "LEFT" || A.side === "RIGHT") && !M && A.switch_id === 0, _e = A.type === "PRESET" && A.role === "EYEBROW" && (A.side === "LEFT" || A.side === "RIGHT") && !M && A.switch_id === 0, Q = A.type === "PRESET" && A.role === "EYEWHITE" && (A.side === "LEFT" || A.side === "RIGHT") && !M && A.switch_id === 0, B = A.type === "PRESET" && A.role === "MOUTH" && A.side === "NONE" && !M && A.switch_id === 0;
            if (A.type === "PRESET" && ["FRONT_HAIR", "BACK_HAIR", "FACE", "FACE_DETAIL", "NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR", "HEADWEAR", "EAR", "NOSE"].includes(A.role) && (A.side === "NONE" || A.role === "LEGWEAR" || A.role === "FOOTWEAR" || A.role === "HANDWEAR" && (A.side === "LEFT" || A.side === "RIGHT")) && !M && A.switch_id === 0)
                continue;
            if (!Q && !B && !_e && !z && (A.type === "PRESET" || !M || A.role !== "UNKNOWN" || A.side !== "NONE"))
                throw new RangeError(`Unsupported rig_generate classification: ${p.id}; supported: UNKNOWN/NONE custom TOGGLE or SWITCH with parameter`);
            if (!p.meshId)
                throw new RangeError(`Layer has no editable mesh: ${p.id}`);
            for (const J of [p.meshId]) {
                if (!n.meshes.some(ve => ve.id === J))
                    throw new RangeError(`Missing mesh: ${J}`);
                if (h.some(ve => ve.id !== p.id && ve.meshId === J))
                    throw new RangeError(`Shared generated mesh: ${J}`);
                if (s.appearanceForms?.some(ve => ve.meshId === J))
                    throw new RangeError(`Existing appearance edits require unsupported generation baseline: ${J}`);
            }
            if (_e || z || Q || B) {
                const J = B ? "ParamMouthForm" : Q ? `ParamEye${A.side === "LEFT" ? "L" : "R"}Open` : z ? "ParamEyeBallForm" : A.side === "LEFT" ? "ParamBrowLY" : "ParamBrowRY";
                if (n.parameters.some(G => G.id === J))
                    throw new RangeError(`Existing parameter: ${J}`);
                const ve = n.meshes.find(G => G.id === p.meshId);
                if (ve.grid.axes.length || ve.parentId !== null)
                    throw new RangeError("Eyebrow preset requires an unrigged canvas-space mesh");
                o.push({ meshId: p.meshId, parameterId: J, height: p.bounds[3], expression: B ? "mouth" : Q ? "blink" : void 0, bounds: p.bounds, ...z ? { pivot: Tv(n.textures?.find(G => G.id === p.textureId), p.bounds) } : {} });
                continue;
            }
            const V = l.get(M);
            if (V && V.type !== A.type)
                throw new RangeError(`Conflicting parameter types: ${M}`);
            if (n.parameters.some(J => J.id === M))
                throw new RangeError(`Existing parameter requires unsupported generation baseline: ${M}`);
            V ? V.ids.push(A.switch_id) : l.set(M, { type: A.type, ids: [A.switch_id] });
        }
        const d = [], u = new Map;
        for (const [p, A] of l) {
            const M = A.type === "TOGGLE" ? [0, 1] : [...new Set(A.ids)].sort((z, _e) => z - _e);
            if (M.length < 2)
                throw new RangeError(`Switch requires at least two distinct IDs: ${p}`);
            u.set(p, M), d.push({ id: p, name: p, min: M[0], max: M[M.length - 1], defaultValue: M[0] });
        }
        const $ = [];
        for (const p of h) {
            if (La(n, p.id).type === "PRESET")
                continue;
            const A = La(n, p.id), M = A.parameter.trim(), z = u.get(M);
            for (const _e of [p.meshId]) {
                const Q = s.appearances?.find(B => B.meshId === _e);
                $.push({ meshId: _e, axes: [{ parameterId: M, keys: z }], forms: z.map(B => ({ opacity: A.type === "TOGGLE" ? B : B === A.switch_id ? 1 : 0, drawOrder: Q?.drawOrder ?? 0, multiply: Q?.multiply ?? [1, 1, 1], screen: Q?.screen ?? [0, 0, 0] })) });
            }
        }
        const f = pf(n, h.map(p => ({ ...p, classificationOverride: La(n, p.id) })), d), g = [...n.meshes];
        for (const p of new Set(o.map(A => A.parameterId)))
            d.push({ id: p, min: p.endsWith("Open") ? 0 : -1, max: 1, defaultValue: p.endsWith("Open") ? 1 : 0 });
        o.some(p => p.expression === "mouth") && d.push({ id: "ParamMouthOpenY", min: 0, max: 1, defaultValue: 0 });
        for (const p of o) {
            const A = g.findIndex(Q => Q.id === p.meshId), M = g[A], z = s.canvas.height, _e = p.expression ? yf(Array.from(M.forms[0]), p.bounds, [0, 0, s.canvas.width, z], p.expression) : p.pivot ? qv(M.forms[0], ...p.pivot, z, z) : Fv(M.forms[0].length / 2, p.height, z);
            g[A] = { ...M, grid: Zt(p.expression === "mouth" ? [{ parameterId: p.parameterId, keys: [-1, 0, 1] }, { parameterId: "ParamMouthOpenY", keys: [0, 1] }] : [{ parameterId: p.parameterId, keys: p.expression === "blink" ? [0, 1] : [-1, 0, 1] }]), forms: _e.map(Q => Float32Array.from(M.forms[0], (B, V) => Math.fround(B + Math.fround(Q[V] * (p.expression ? 1 : z))))) };
        }
        const w = { ...n, parameters: [...n.parameters, ...d], meshes: g, authoring: { ...s, ...f, appearanceForms: [...s.appearanceForms ?? [], ...$], layers: s.layers.map(p => h.includes(p) ? { ...p, classificationOverride: La(n, p.id) } : p), generation: { generated: !0, layerIds: h.map(p => p.id), pendingClassifications: {}, referenceLayerIds: [...s.generation?.referenceLayerIds ?? []], refreshLayerIds: [], baseline: { parameters: structuredClone(d.filter(p => $.some(A => A.axes.some(M => M.parameterId === p.id)) || o.some(A => A.parameterId === p.id))), appearance: structuredClone($) } } } }, m = gf(w);
        return Nl(m, Uo(m), !0).document;
    }
    function Dv(n) {
        const i = n.authoring.regeneration.baseline;
        return n.meshes.map(s => {
            const h = i.meshes.find(u => u.id === s.id);
            if (!h)
                return s;
            const o = Zt(h.grid), l = Kn(o, Object.fromEntries(o.axes.map(u => { const $ = i.parameters.find(f => f.id === u.parameterId); return [u.parameterId, $?.defaultValue ?? 0]; })));
            if (!l)
                throw new RangeError("Cannot sample generated neutral geometry");
            const d = new Float32Array(h.forms[0].length);
            for (let u = 0; u < d.length; u++) {
                let $ = 0;
                for (const f of l)
                    $ += h.forms[f.linearIndex][u] * f.weight;
                d[u] = $;
            }
            return { ...s, grid: Zt([]), forms: [d] };
        });
    }
    self.onmessage = n => {
        try {
            self.postMessage({ document: Rl(n.data) });
        }
        catch (i) {
            self.postMessage({ error: i instanceof Error ? i.message : String(i) });
        }
    };
})();
