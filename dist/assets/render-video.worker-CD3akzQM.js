(function () {
    "use strict";
    function y(e, l) { const a = new Uint8Array(8); return a.set(new TextEncoder().encode(e)), new DataView(a.buffer).setUint32(4, l, !0), a; }
    function m(e) { return [e & 255, e >>> 8 & 255, e >>> 16 & 255]; }
    function P(e) {
        const l = new DataView(e), a = t => String.fromCharCode(...new Uint8Array(e, t, 4));
        if (e.byteLength < 12 || a(0) !== "RIFF" || a(8) !== "WEBP" || l.getUint32(4, !0) !== e.byteLength - 8)
            throw new Error("Invalid WebP frame");
        const i = [];
        let s = !1;
        for (let t = 12; t < e.byteLength;) {
            if (t + 8 > e.byteLength)
                throw new Error("Missing WebP chunk header");
            const r = a(t), n = l.getUint32(t + 4, !0), o = t + 8 + n + (n & 1);
            if (o > e.byteLength)
                throw new Error("Truncated WebP chunk");
            if (r === "ALPH" || r === "VP8 " || r === "VP8L") {
                if (s || i.length && r !== "VP8 ")
                    throw new Error("Invalid WebP image chunks");
                i.push(new Uint8Array(e, t, o - t)), s = r !== "ALPH";
            }
            t = o;
        }
        if (!s)
            throw new Error("Missing WebP image");
        return i;
    }
    function k(e, l) { const a = [...m(e - 1), ...m(e - 1)], i = ["WEBP", y("VP8X", 10), new Uint8Array([18, 0, 0, 0, ...a]), y("ANIM", 6), new Uint8Array([0, 0, 0, 0, l ? 0 : 1, 0])]; let s = 36; return { append(t, r) { const n = P(t), o = 16 + n.reduce((f, c) => f + c.byteLength, 0); return i.push(y("ANMF", o), new Uint8Array([0, 0, 0, 0, 0, 0, ...a, ...m(r), 2]), ...n), s += 8 + o, s + 8; }, finish() { return new Blob([y("RIFF", s), ...i], { type: "image/webp" }); } }; }
    function I(e) {
        const l = new Uint8Array(e.length / 4), a = new Uint8Array(256 * 3), i = new Map, s = n => e[n] >> 3 << 11 | e[n + 1] >> 2 << 5 | e[n + 2] >> 3;
        for (let n = 0; n < e.length; n += 4) {
            if (e[n + 3] < 128)
                continue;
            const o = s(n);
            let f = i.get(o);
            f || (f = { rgb: [0, 0, 0], count: 0, index: 0 }, i.set(o, f)), f.count++;
            for (let c = 0; c < 3; c++)
                f.rgb[c] += e[n + c];
        }
        if (!i.size)
            return { palette: a, pixels: l };
        function t(n) {
            const o = [0, 0, 0], f = [0, 0, 0];
            let c = 0;
            for (const u of n) {
                c += u.count;
                for (let p = 0; p < 3; p++)
                    o[p] += u.rgb[p], f[p] += u.rgb[p] ** 2 / u.count;
            }
            const g = o.map(u => u / c), h = f.map((u, p) => u - g[p] * o[p]), w = n.length > 1 ? Math.max(...h) : 0;
            return { bins: n, mean: g, score: w, axis: h.indexOf(w) };
        }
        const r = [t([...i.values()])];
        for (; r.length < 255;) {
            let n = 0;
            for (let u = 1; u < r.length; u++)
                r[u].score > r[n].score && (n = u);
            const { bins: o, axis: f, mean: c, score: g } = r[n];
            if (g <= 0)
                break;
            const h = [], w = [];
            for (const u of o)
                (u.rgb[f] <= c[f] * u.count ? h : w).push(u);
            r[n] = t(h), r.push(t(w));
        }
        r.forEach(({ bins: n, mean: o }, f) => {
            a.set(o.map(Math.round), (f + 1) * 3);
            for (const c of n)
                c.index = f + 1;
        });
        for (let n = 0; n < e.length; n += 4)
            e[n + 3] >= 128 && (l[n / 4] = i.get(s(n)).index);
        return { palette: a, pixels: l };
    }
    function M(e) {
        const i = new Map, s = [8];
        let t = 9, r = 0, n = 0, o = 0;
        function f(h) { (!o || s[o] === 255) && (o = s.length, s.push(0)), s[o]++, s.push(h & 255); }
        function c(h) {
            for (n |= h << r, r += t; r >= 8;)
                f(n), n >>>= 8, r -= 8;
            t < 12 && i.size + 258 === 1 << t && t++;
        }
        c(256);
        let g = e[0];
        for (let h = 1; h < e.length; h++) {
            const w = e[h], u = g << 8 | w, p = i.get(u);
            if (p !== void 0) {
                g = p;
                continue;
            }
            c(g);
            const E = 258 + i.size;
            E < 4096 ? i.set(u, E) : (c(256), i.clear(), t = 9), g = w;
        }
        return c(g), c(257), r && f(n), s.push(0), Uint8Array.from(s);
    }
    function A(e) { return [e & 255, e >>> 8]; }
    function v(e, l) {
        const a = [...A(e), ...A(e)], i = [];
        let s = 1;
        function t(r) { i.push(r), s += r.length; }
        return { append(r, n) {
                if (r.length !== e * e * 4)
                    throw new RangeError("Invalid GIF frame dimensions");
                const { palette: o, pixels: f } = I(r), c = !i.length;
                return c && (t(new TextEncoder().encode("GIF89a")), t(Uint8Array.of(...a, 247, 0, 0)), t(o), l && (t(Uint8Array.of(33, 255, 11)), t(new TextEncoder().encode("NETSCAPE2.0")), t(Uint8Array.of(3, 1, 0, 0, 0)))), t(Uint8Array.of(33, 249, 4, 9, ...A(Math.round(n / 10)), 0, 0)), t(Uint8Array.of(44, 0, 0, 0, 0, ...a, c ? 0 : 135)), c || t(o), t(M(f)), s;
            }, finish() { return new Blob([...i, Uint8Array.of(59)], { type: "image/gif" }); } };
    }
    const F = 128 * 1024 * 1024;
    let d = null, x, U;
    const b = e => self.postMessage(e);
    self.onmessage = async ({ data: e }) => {
        const { options: { size: l, loop: a, format: i }, bitmap: s, delay: t, last: r } = e;
        try {
            if (d ??= new OffscreenCanvas(l, l).getContext("2d", { willReadFrequently: i === "gif" }), !d)
                throw new Error("Canvas unavailable");
            d.globalCompositeOperation = "copy", d.drawImage(s, 0, 0);
            let n;
            if (i === "gif")
                x ??= v(l, a), n = x.append(d.getImageData(0, 0, l, l).data, t);
            else {
                U ??= k(l, a);
                const o = await d.canvas.convertToBlob({ type: "image/webp", quality: 1 });
                if (o.type !== "image/webp")
                    return b({ error: "webp-unavailable" });
                n = U.append(await o.arrayBuffer(), t);
            }
            if (n > F)
                return b({ error: "too-large" });
            b(r ? { blob: (x ?? U).finish() } : {});
        }
        catch {
            b({ error: "encoding" });
        }
        finally {
            s.close();
        }
    };
})();
