(function () {
    "use strict";
    function $(e, o) { return e.authoring?.objectChannelOverrides?.find(a => a.target.kind === o.kind && a.target.id === o.id)?.channels; }
    function nr(e) {
        const o = e.authoring?.objectChannelOverrides;
        if (o === void 0)
            return;
        if (!Array.isArray(o) || o.length > 768)
            throw new RangeError("Override budget");
        const a = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(d => !i.includes(d)))
                throw new RangeError("Invalid override fields");
        }, l = new Set;
        for (const n of o) {
            a(n, ["target", "channels"]), a(n.target, ["kind", "id"]);
            const { kind: i, id: d } = n.target, t = i === "mesh" ? e.meshes : i === "part" ? e.authoring?.parts : i === "glue" ? e.authoring?.glues : void 0;
            if (typeof d != "string" || !t?.some(r => r.id === d))
                throw new RangeError("Missing override target");
            const s = `${i}:${d}`;
            if (l.has(s))
                throw new RangeError("Duplicate override target");
            l.add(s), a(n.channels, i === "glue" ? ["intensity"] : i === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [r, c] of Object.entries(n.channels))
                if (r === "positions") {
                    const f = e.meshes.find(g => g.id === d)?.forms[0]?.length ?? 0;
                    if (i !== "mesh" || !Array.isArray(c) || c.length !== f || f < 6 || f > 131072 || f % 2 || Array.from(c).some(g => typeof g != "number" || !Number.isFinite(Math.fround(g))))
                        throw new RangeError("Invalid override positions");
                }
                else if (r === "visible" || r === "culling" || r === "invertMask") {
                    if (typeof c != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (r === "multiply" || r === "screen") {
                    if (!Array.isArray(c) || c.length !== 3 || c.some(f => !Number.isFinite(f) || f < 0 || f > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof c != "number" || !Number.isFinite(c) || r !== "drawOrder" && (c < 0 || c > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function tr(e, o, a) {
        if (a <= 0)
            return [];
        var l = e.keys;
        if (l.length < 2)
            return [];
        for (var n = 0; (n + 1 | 0) < l.length && l[n + 1 | 0] <= o;)
            n = n + 1 | 0;
        var i = (n + 1 | 0) < l.length ? l[n + 1 | 0] - l[n] : 0, d = o <= l[0] || (n + 1 | 0) >= l.length ? 0 : i > 0 ? (o - l[n]) / i : 0, t = [], s = (1 - d) * a;
        n !== e.neutralIndex && s > 0 && t.push({ index: n, weight: s });
        var r = d * a;
        return d > 0 && (n + 1 | 0) !== e.neutralIndex && r > 0 && t.push({ index: n + 1 | 0, weight: r }), t;
    }
    function ir(e, o) {
        var a = 1;
        e: for (const h of e) {
            var l = h.points;
            if (l.length === 0)
                continue e;
            var n = o(h.parameterId), i;
            if (n <= l[0].value)
                i = l[0].weight;
            else if (n >= l[l.length - 1].value)
                i = l[l.length - 1].weight;
            else {
                for (var d = 0; (d + 1 | 0) < l.length && l[d + 1 | 0].value <= n;)
                    d = d + 1 | 0;
                var t = l[d], s = l[d + 1 | 0], r = s.value - t.value, c;
                if (r > 0) {
                    var f = (n - t.value) / r;
                    c = t.weight + f * (s.weight - t.weight);
                }
                else
                    c = t.weight;
                i = c;
            }
            var g = i;
            g < a && (a = g);
        }
        return a;
    }
    function or(e) {
        const o = Float32Array.from(e);
        for (let a = 0; a < o.length; a++)
            if (!Number.isFinite(o[a]) || a > 0 && o[a] <= o[a - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return o;
    }
    const ar = 1e6;
    function G(e) {
        const o = new Set;
        let a = 1;
        return { axes: e.map(n => {
                if (!n.parameterId || o.has(n.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                o.add(n.parameterId);
                const i = or(n.keys);
                if (!i.length)
                    throw new RangeError("Grid axis must have keys");
                if (a *= i.length, !Number.isSafeInteger(a) || a > ar)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: n.parameterId, keys: i };
            }), cellCount: a };
    }
    const Z = .001, sr = .0015;
    function lr(e, o) {
        const a = o, l = e.length;
        if (l === 0)
            return { index: 0, fraction: 0 };
        const n = e[0];
        if (l === 1)
            return a > n - Z && a < n + Z ? { index: 0, fraction: 0 } : null;
        if (a < n - Z || a >= e[l - 1] + Z)
            return null;
        if (a < n + Z)
            return { index: 0, fraction: 0 };
        let i = 1;
        for (; i < l && e[i] + Z <= a;)
            i++;
        if (a <= e[i] - Z) {
            const d = e[i] - e[i - 1];
            return { index: i - 1, fraction: d >= sr ? (a - e[i - 1]) / d : 0 };
        }
        return { index: i, fraction: 0 };
    }
    const Se = Math.fround;
    function X(e, o) {
        let a = [{ linearIndex: 0, weight: 1 }], l = 1;
        for (const n of e.axes) {
            const i = o[n.parameterId];
            if (i === void 0)
                throw new RangeError(`Missing parameter: ${n.parameterId}`);
            const d = lr(n.keys, i);
            if (!d)
                return null;
            if (d.fraction > 0) {
                const t = [];
                for (const s of a)
                    t.push({ linearIndex: s.linearIndex + d.index * l, weight: s.weight * (1 - d.fraction) }), t.push({ linearIndex: s.linearIndex + (d.index + 1) * l, weight: s.weight * d.fraction });
                a = t;
            }
            else
                a = a.map(t => ({ linearIndex: t.linearIndex + d.index * l, weight: t.weight }));
            l *= n.keys.length;
        }
        return a;
    }
    function re(e, o, a) {
        if (o.length !== e.cellCount || !o.length)
            throw new RangeError("Incomplete dense forms");
        const l = o[0].length;
        if (l % 2 || o.some(d => d.length !== l || d.some(t => !Number.isFinite(t))))
            throw new RangeError("Invalid position form");
        const n = X(e, a);
        if (!n)
            return null;
        const i = new Float32Array(l);
        for (const d of n) {
            const t = o[d.linearIndex];
            if (!t)
                throw new RangeError("Missing selected cell");
            for (let s = 0; s < l; s++)
                i[s] = Se(i[s] + Se(t[s] * d.weight));
        }
        if (i.some(d => !Number.isFinite(d)))
            throw new RangeError("Position sampling overflow");
        return i;
    }
    function je(e, o, a) { return tr(e, o, ir(e.limits ?? [], l => a[l])); }
    const pe = (e, o) => e[o] ?? (o === "angleDegrees" ? 0 : 1), we = (e, o, a) => e[o] ?? Array(a).fill(o === "multiplyColor" ? 1 : 0);
    function dr(e, o, a, l) {
        if (!e.blendShapes?.length)
            return o;
        const n = G(e.grid.axes), i = e.grid.cells, d = Array(n.cellCount);
        for (const c of i) {
            let f = 0, g = 1;
            for (let h = 0; h < c.coordinate.length; h++)
                f += c.coordinate[h] * g, g *= n.axes[h].keys.length;
            d[f] = c.form;
        }
        const t = c => re(n, d.map(f => Float32Array.of(pe(f, c), 0)), l)[0], s = (c, f) => re(n, d.map(g => Float32Array.from(we(g, c, f))), l), r = { ...o };
        for (const c of e.blendShapes)
            for (const f of je(c, a[c.parameterId], a)) {
                const g = c.forms[f.index];
                if (g) {
                    for (const h of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && h !== "opacity")
                            continue;
                        const m = (pe(g, h) - t(h)) * f.weight;
                        r[h] = (r[h] ?? pe(o, h)) + m;
                    }
                    for (const [h, m] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && h === "origin" || e.type === "rotation" && h === "controlPoints")
                            continue;
                        const u = s(h, m), p = we(g, h, m), y = we(r, h, m);
                        r[h] = Array.from({ length: m }, (w, b) => h.endsWith("Color") && b === 3 ? y[b] : y[b] + (p[b] - u[b]) * f.weight);
                    }
                }
            }
        r.opacity = Math.max(0, Math.min(1, r.opacity ?? 1));
        for (const c of ["multiplyColor", "screenColor"])
            r[c] && (r[c] = r[c].map(f => Math.max(0, Math.min(1, f))));
        return r;
    }
    const Fe = e => Math.min(1, Math.max(0, e));
    function cr(e, o) {
        return Object.fromEntries(e.parameters.map(a => {
            const l = o[a.id] ?? a.defaultValue;
            if (!Number.isFinite(l))
                throw new RangeError("Invalid object blend input");
            return [a.id, Math.fround(Math.max(a.min, Math.min(a.max, l)))];
        }));
    }
    function fr(e, o, a) {
        const l = e.authoring?.parts ?? [], n = l.find(d => d.id === o);
        if (!n)
            throw new RangeError("Missing Part");
        if (n.drawOrder !== void 0)
            return n.drawOrder;
        const i = e.meshes.filter(d => {
            let t = e.authoring?.appearances?.find(s => s.meshId === d.id)?.partId ?? null;
            for (; t !== null;) {
                if (t === o)
                    return !0;
                t = l.find(s => s.id === t)?.parentId ?? null;
            }
            return !1;
        }).map(d => ge(e, { kind: "mesh", id: d.id }, a).drawOrder);
        return i.length ? Math.min(...i) : 0;
    }
    function ge(e, o, a, l = !0) {
        const n = e.authoring;
        if (o.kind === "glue")
            return { intensity: (l ? $(e, o)?.intensity : void 0) ?? n.glues.find(r => r.id === o.id).intensity };
        const i = o.kind === "part" ? n.parts.find(r => r.id === o.id) : void 0, d = n?.appearances?.find(r => r.meshId === o.id), t = { opacity: i?.opacity ?? d?.opacity ?? 1, multiply: d?.multiply ?? [1, 1, 1], screen: d?.screen ?? [0, 0, 0] };
        if (i && (t.drawOrder = fr(e, i.id, a)), !i) {
            const r = e.meshes.find(f => f.id === o.id), c = re(r.grid, r.forms, a);
            if (!c)
                throw new RangeError("Missing object blend mesh reference");
            t.positions = Array.from(c), t.drawOrder = d?.drawOrder ?? 0;
        }
        const s = i ? n?.partForms?.find(r => r.partId === o.id) : n?.appearanceForms?.find(r => r.meshId === o.id);
        if (s) {
            const r = X(G(s.axes), a);
            if (!r)
                throw new RangeError("Missing object blend channel reference");
            let c = 0, f = 0;
            const g = [0, 0, 0], h = [0, 0, 0];
            for (const m of r) {
                const u = s.forms[m.linearIndex];
                c += m.weight * u.opacity, "drawOrder" in u && (f += m.weight * u.drawOrder);
                for (let p = 0; p < 3; p++)
                    g[p] += m.weight * (u.multiply?.[p] ?? 1), h[p] += m.weight * (u.screen?.[p] ?? 0);
            }
            t.opacity = i ? c : t.opacity * c, t.multiply = g, t.screen = h, i || (t.drawOrder = f);
        }
        return l ? { ...t, ...$(e, o) } : t;
    }
    function gr(e, o) { return ge(e, o, Object.fromEntries(e.parameters.map(a => [a.id, a.defaultValue])), !1); }
    function hr(e, o, a, l) {
        for (const n of ["opacity", "drawOrder", "intensity"])
            o[n] !== void 0 && (e[n] = (e[n] ?? 0) + l * (o[n] - a[n]));
        for (const n of ["positions", "multiply", "screen"])
            o[n] !== void 0 && (e[n] = o[n].map((i, d) => (e[n]?.[d] ?? 0) + l * (i - a[n][d])));
    }
    function oe(e, o, a) {
        const l = e.authoring?.objectBlendShapes?.filter(t => t.target.kind === o.kind && t.target.id === o.id), n = {};
        if (!l?.length)
            return n;
        const i = cr(e, a), d = gr(e, o);
        for (const t of l) {
            const s = { ...t.binding, id: t.id, forms: t.binding.forms.map(() => null) };
            for (const r of je(s, i[s.parameterId], i)) {
                const c = t.binding.forms[r.index];
                c && hr(n, c, d, r.weight);
            }
        }
        return n;
    }
    function ye(e, o) {
        const a = { ...e };
        for (const l of ["opacity", "intensity", "drawOrder"])
            o[l] !== void 0 && e[l] !== void 0 && (a[l] = l === "drawOrder" ? e[l] + o[l] : Fe(e[l] + o[l]));
        for (const l of ["positions", "multiply", "screen"])
            o[l] && e[l] && (a[l] = e[l].map((n, i) => l === "positions" ? n + o[l][i] : Fe(n + o[l][i])));
        return a;
    }
    function mr(e, o, a) { return ye(ge(e, { kind: "glue", id: o }, a), oe(e, { kind: "glue", id: o }, a)).intensity; }
    const Ce = new WeakMap;
    function ne(e) {
        const o = Ce.get(e);
        if (o)
            return o;
        const a = new Map;
        for (const l of e.cells) {
            let n = 0, i = 1;
            if (e.axes.forEach((d, t) => { n = n + Math.imul(l.coordinate[t] ?? 0, i) | 0, i = Math.imul(i, d.keys.length); }), a.has(n))
                throw new RangeError(`keyform grid has two cells at linear index ${n}`);
            a.set(n, l);
        }
        return Ce.set(e, a), a;
    }
    function ur(e, o) { return be({ axes: e }, o)?.[0]?.linearIndex ?? null; }
    function be(e, o) {
        const a = Object.create(null);
        for (const l of e.axes)
            a[l.parameterId] = o(l.parameterId);
        return X({ axes: e.axes }, a);
    }
    function pr(e, o, a, l, n = null) { return wr(e, o, l, n) ?? a; }
    function wr(e, o, a, l = null) {
        if (l?.kind === "Scalar")
            return l.value;
        const n = e.get(o);
        if (!n)
            return null;
        const i = be(n, a);
        if (!i)
            return null;
        const d = ne(n);
        let t = 0, s = !1;
        for (const r of i) {
            const c = d.get(r.linearIndex)?.form;
            c?.kind === "Scalar" && (s = !0, t += c.value * r.weight);
        }
        return s ? t : null;
    }
    function yr(e, o, a, l, n = null) {
        if (n?.kind === "Color")
            return n.color;
        const i = e.get(o);
        if (!i)
            return a;
        const d = be(i, l);
        if (!d)
            return a;
        const t = ne(i);
        let s = 0, r = 0, c = 0, f = !1;
        for (const g of d) {
            const h = t.get(g.linearIndex)?.form;
            if (h?.kind !== "Color")
                continue;
            f = !0;
            const m = h.color;
            s += m.red * g.weight, r += m.green * g.weight, c += m.blue * g.weight;
        }
        return f ? { red: s, green: r, blue: c } : a;
    }
    function Te(e, o, a, l, n = null) {
        if (n?.kind === "Flag")
            return n.flag;
        const i = e.get(o);
        if (!i)
            return a;
        const d = ur(i.axes, l);
        if (d === null)
            return a;
        const t = ne(i).get(d)?.form;
        return t?.kind === "Flag" ? t.flag : a;
    }
    function Pe(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(o => ({ ...o, form: { ...o.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function br(e, o, a) {
        const l = Pe(e), n = G(e.grid.axes), i = X(n, o);
        if (!i)
            throw new RangeError("Native pose out of grid");
        const d = c => { let f = c; const g = n.axes.map(h => { const m = f % h.keys.length; return f = Math.floor(f / h.keys.length), m; }); return l.grid.cells.find(h => h.coordinate.every((m, u) => m === g[u])).form; }, t = (c, f, g) => Array.from({ length: f }, (h, m) => i.reduce((u, p) => u + (d(p.linearIndex)[c]?.[m] ?? g) * p.weight, 0)), s = d(i[0].linearIndex), r = { opacity: i.reduce((c, f) => c + (d(f.linearIndex).opacity ?? 1) * f.weight, 0), multiplyColor: t("multiplyColor", 4, 1), screenColor: t("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: t("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: t("origin", 2, 0), angleDegrees: i.reduce((c, f) => c + (d(f.linearIndex).angleDegrees ?? 0) * f.weight, 0), scale: i.reduce((c, f) => c + (d(f.linearIndex).scale ?? 1) * f.weight, 0), reflectX: s.reflectX ?? !1, reflectY: s.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: dr(e, r, o, a) }] } };
    }
    function vr(e, o) {
        const a = e.geometryGrid;
        if (!a)
            return null;
        const l = X({ axes: a.axes }, Object.fromEntries(a.axes.map(d => [d.parameterId, o(d.parameterId)])));
        if (!l)
            return null;
        const n = new Float32Array(a.cells[0]?.form.positionDeltas.length ?? 0), i = ne(a);
        for (const d of l) {
            const t = i.get(d.linearIndex)?.form;
            if (t)
                for (let s = 0; s < n.length; s++)
                    n[s] = n[s] + d.weight * t.positionDeltas[s];
        }
        return n;
    }
    function Ir(e, o) {
        const a = vr(e, o);
        if (e.geometryGrid && a === null)
            return null;
        const l = e.mesh.positions.slice();
        if (a)
            for (let n = 0; n < l.length; n++)
                l[n] = l[n] + (a[n] ?? 0);
        return l;
    }
    function Ar(e, o) {
        if (!e)
            return null;
        const a = X({ axes: e.axes }, Object.fromEntries(e.axes.map(i => [i.parameterId, o(i.parameterId)])));
        if (!a)
            return null;
        const l = ne(e);
        let n = null;
        for (const i of a) {
            const d = l.get(i.linearIndex)?.form;
            if (d) {
                n ??= new Float32Array(d.controlPoints.length);
                for (let t = 0; t < n.length; t++)
                    n[t] = n[t] + i.weight * d.controlPoints[t];
            }
        }
        return n;
    }
    function Er(e, o) {
        if (!e)
            return null;
        const a = X({ axes: e.axes }, Object.fromEntries(e.axes.map(r => [r.parameterId, o(r.parameterId)])));
        if (!a)
            return null;
        const l = ne(e);
        let n = 0, i = 0, d = 0, t = 0, s = !1;
        for (const r of a) {
            const c = l.get(r.linearIndex)?.form;
            c && (s = !0, n += r.weight * c.originX, i += r.weight * c.originY, d += r.weight * c.angle, t += r.weight * c.scale);
        }
        return s ? { originX: n, originY: i, angle: d, scale: t } : null;
    }
    const x = Math.imul, J = e => e | 0;
    function ve(e, o, a, l, n, i, d, t) {
        if (n < 0 || i < 0 || n >= 1 || i >= 1)
            return !1;
        const s = o + 1 | 0, r = o * n, c = a * i, f = r - J(r), g = c - J(c), h = x(J(c), s) + J(r) | 0, m = x(h, 2), u = x(h + 1 | 0, 2), p = x(h + s | 0, 2), y = x((h + s | 0) + 1 | 0, 2);
        if (l) {
            const w = 1 - g;
            d[t] = e[u] * f * w + e[m] * (1 - f) * w + e[p] * (1 - f) * g + e[y] * f * g, d[t + 1 | 0] = w * e[u + 1 | 0] * f + e[m + 1 | 0] * (1 - f) * w + (1 - f) * e[p + 1 | 0] * g + f * e[y + 1 | 0] * g;
        }
        else if (f + g <= 1)
            d[t] = e[u] * f + e[m] * (1 - f - g) + e[p] * g, d[t + 1 | 0] = (1 - f - g) * e[m + 1 | 0] + e[u + 1 | 0] * f + e[p + 1 | 0] * g;
        else {
            const w = f - 1 + g;
            d[t] = e[p] * (1 - f) + e[y] * w + e[u] * (1 - g), d[t + 1 | 0] = w * e[y + 1 | 0] + (1 - f) * e[p + 1 | 0] + (1 - g) * e[u + 1 | 0];
        }
        return !0;
    }
    function Ie(e, o, a, l, n, i, d) {
        const t = o + 1 | 0, s = x(a, t), r = e[0], c = e[1], f = e[x(o, 2)], g = e[x(o, 2) + 1 | 0], h = e[x(s, 2)], m = e[x(s, 2) + 1 | 0], u = e[x(o + s | 0, 2)], p = e[x(o + s | 0, 2) + 1 | 0], y = o * l, w = a * n, b = (u - r + (f - h)) * .5, v = (u - r - (f - h)) * .5, I = (p - c + (g - m)) * .5, A = (p - c - (g - m)) * .5, j = (r + f + h + u) * .25 - (u - r) * .5, M = (c + g + m + p) * .25 - (p - c) * .5;
        if (l <= -2 || l >= 3 || n <= -2 || n >= 3) {
            i[d] = b * l + j + v * n, i[d + 1 | 0] = A * n + I * l + M;
            return;
        }
        let F = 0, L = 0, z = 0, W = 0, H = 0, U = 0, P = 0, D = 0, B = 0, C = 0;
        if (l <= 0)
            if (F = (l + 2) * .5, B = j - 2 * b, C = M - 2 * I, n <= 0)
                P = r, D = c, L = (n + 2) * .5, H = j - 2 * v, z = B - 2 * v, U = M - 2 * A, W = C - 2 * A;
            else if (n < 1) {
                let R = J(w), T, S;
                a === R ? (R = a - 1 | 0, S = a, T = a) : (S = R + 1 | 0, T = R + 1 | 0), L = w - R;
                const V = R / a;
                H = e[x(x(R, t), 2)], U = e[x(x(R, t), 2) + 1 | 0], P = e[x(x(S, t), 2)], D = e[x(x(S, t), 2) + 1 | 0], z = V * v + B, W = V * A + C, B = T / a * v + B, C = T / a * A + C;
            }
            else
                H = h, U = m, L = (n - 1) * .5, z = B + v, W = C + A, B = 3 * v + B, P = 3 * v + j, C = 3 * A + C, D = 3 * A + M;
        else if (l < 1)
            if (n <= 0) {
                let R = J(y), T, S, V;
                o === R ? (R = o - 1 | 0, T = f, S = g, V = o) : (T = e[x(R + 1 | 0, 2)], S = e[x(R + 1 | 0, 2) + 1 | 0], V = R + 1 | 0), D = S, L = (n + 2) * .5, F = y - R;
                const ee = R / o;
                B = e[x(R, 2)], C = e[x(R, 2) + 1 | 0], P = T, z = ee * b + j - 2 * v, W = ee * I + M - 2 * A, H = V / o * b + j - 2 * v, U = V / o * I + M - 2 * A;
            }
            else if (n >= 1) {
                let R = J(y), T, S;
                o === R ? (R = o - 1 | 0, S = o, T = o) : (S = R + 1 | 0, T = R + 1 | 0), L = (n - 1) * .5, F = y - R;
                const V = R / o;
                z = e[x(R + s | 0, 2)], W = e[x(R + s | 0, 2) + 1 | 0], H = e[x(s + S | 0, 2)], U = e[x(s + S | 0, 2) + 1 | 0], P = T / o * b + j + 3 * v, B = V * b + j + 3 * v, C = V * I + M + 3 * A, D = T / o * I + M + 3 * A;
            }
            else {
                i[d] = j + b * l + v * n, i[d + 1 | 0] = M + A * n + I * l;
                return;
            }
        else if (F = (l - 1) * .5, P = 3 * b + j, D = 3 * I + M, n <= 0)
            B = f, C = g, L = (n + 2) * .5, z = j + b - 2 * v, H = P - 2 * v, U = D - 2 * A, W = M + I - 2 * A;
        else if (n < 1) {
            let R = J(w), T, S;
            a === R ? (R = a - 1 | 0, S = a, T = a) : (S = R + 1 | 0, T = R + 1 | 0), L = w - R, z = e[x(x(R, t) + o | 0, 2)], W = e[x(x(R, t) + o | 0, 2) + 1 | 0], B = e[x(x(S, t) + o | 0, 2)], C = e[x(x(S, t) + o | 0, 2) + 1 | 0];
            const V = R / a;
            H = V * v + P, U = V * A + D, P = T / a * v + P, D = T / a * A + D;
        }
        else
            z = u, W = p, L = (n - 1) * .5, H = P + v, U = D + A, B = j + b + 3 * v, P = 3 * v + P, C = M + I + 3 * A, D = 3 * A + D;
        F + L <= 1 ? (i[d] = (H - z) * F + z + (B - z) * L, i[d + 1 | 0] = (U - W) * F + W + (C - W) * L) : (i[d] = (B - P) * (1 - F) + P + (H - P) * (1 - L), i[d + 1 | 0] = (1 - F) * (C - D) + D + (1 - L) * (U - D));
    }
    const De = Math.imul;
    function q(e, o, a, l, n, i, d, t) { ve(e, o, a, l, n, i, d, t) || Ie(e, o, a, n, i, d, t); }
    function Rr(e, o, a, l, n, i) {
        var d = Ae(e.cp), t = l[n], s = l[n + 1 | 0], r = t, c = s, f = 34028235e31, g = 0;
        if (g < 20)
            e: do {
                g = g + 1 | 0, q(e.cp, e.cols, e.rows, e.bilinear, t, s, i, 0);
                var h = i[0] - o, m = i[1] - a, u = h * h + m * m;
                if (u < f && (f = u, r = t, c = s), u <= d)
                    break e;
                q(e.cp, e.cols, e.rows, e.bilinear, t + 1e-4, s, i, 0);
                var p = (i[0] - (h + o)) / 1e-4, y = (i[1] - (m + a)) / 1e-4;
                q(e.cp, e.cols, e.rows, e.bilinear, t, s + 1e-4, i, 0);
                var w = (i[0] - (h + o)) / 1e-4, b = (i[1] - (m + a)) / 1e-4, v = p * b - w * y;
                if (Math.abs(v) < 1e-12)
                    break e;
                var I = (-h * b + w * m) / v, A = (-m * p + y * h) / v, j = I * I + A * A, M = Math.sqrt(j);
                if (M > .5) {
                    var F = .5 / M;
                    I = I * F, A = A * F;
                }
                t = t + I, s = s + A;
            } while (g < 20);
        l[n] = r, l[n + 1 | 0] = c;
    }
    function xr(e, o, a, l, n, i, d) {
        var t = l[n], s = l[n + 1 | 0], r = t, c = s, f = 34028235e31, g = 0;
        if (g < 24)
            e: do {
                g = g + 1 | 0, q(e.cp, e.cols, e.rows, e.bilinear, t, s, d, 0);
                var h = d[0] - o, m = d[1] - a, u = h * h + m * m;
                if (u < f && (f = u, r = t, c = s), u <= i)
                    break e;
                q(e.cp, e.cols, e.rows, e.bilinear, t + 1e-4, s, d, 0);
                var p = (d[0] - (h + o)) / 1e-4, y = (d[1] - (m + a)) / 1e-4;
                q(e.cp, e.cols, e.rows, e.bilinear, t, s + 1e-4, d, 0);
                var w = (d[0] - (h + o)) / 1e-4, b = (d[1] - (m + a)) / 1e-4, v = p * b - w * y;
                if (Math.abs(v) < 1e-12)
                    break e;
                t = t + (-h * b + w * m) / v, s = s + (-m * p + y * h) / v;
            } while (g < 24);
        l[n] = r, l[n + 1 | 0] = c;
    }
    function Ae(e) {
        var o = 34028235e31, a = -34028235e31, l = 34028235e31, n = -34028235e31, i = e.length / 2 | 0, d = 0;
        if (d < i)
            do {
                var t = d;
                d = d + 1 | 0;
                var s = e[De(t, 2)], r = e[De(t, 2) + 1 | 0], c = o;
                o = Math.min(c, s);
                var f = a;
                a = Math.max(f, s);
                var g = l;
                l = Math.min(g, r);
                var h = n;
                n = Math.max(h, r);
            } while (d < i);
        var m = a - o, u = n - l, p = Math.max(m, u), y = 1e-5 * p, w = Math.max(y, 1e-6);
        return w * w;
    }
    function kr(e, o, a, l, n, i) {
        if (!Number.isInteger(o) || !Number.isInteger(a) || o < 1 || a < 1 || e.length !== 2 * (o + 1) * (a + 1) || [...e, ...n, ...i].some(r => !Number.isFinite(r)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(i);
        Rr({ cp: e, cols: o, rows: a, bilinear: l }, Math.fround(n[0]), Math.fround(n[1]), d, 0, new Float32Array(8));
        const t = new Float32Array(2);
        q(e, o, a, l, d[0], d[1], t, 0);
        const s = Math.hypot(t[0] - n[0], t[1] - n[1]);
        return { local: d, residual: s, converged: s * s <= Ae(e) };
    }
    function Nr(e, o, a, l, n, i) {
        if (!Number.isInteger(o) || !Number.isInteger(a) || o < 1 || a < 1 || e.length !== 2 * (o + 1) * (a + 1) || [...e, ...n, ...i].some(c => !Number.isFinite(c)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(i), t = Ae(e);
        xr({ cp: e, cols: o, rows: a, bilinear: l }, Math.fround(n[0]), Math.fround(n[1]), d, 0, t, new Float32Array(8));
        const s = new Float32Array(2);
        q(e, o, a, l, d[0], d[1], s, 0);
        const r = Math.hypot(s[0] - n[0], s[1] - n[1]);
        return { local: d, residual: r, converged: r * r <= t };
    }
    const O = Math.fround;
    function Le(e) {
        const { angleDegrees: o, scale: a, flipX: l, flipY: n, ox: i, oy: d } = e;
        if (![o, a, i, d].every(h => Number.isFinite(O(h))))
            throw new RangeError("Invalid rotation");
        const t = O(O(O(o) * O(3.1415927)) / O(180)), s = O(Math.sin(t)), r = O(Math.cos(t)), c = O(a), f = l ? -1 : 1, g = n ? -1 : 1;
        return { c12: O(O(r * c) * f), c13: O(O(g * r) * c), c14: O(O(f * c) * s), c15: O(O(-s * c) * g), ox: O(i), oy: O(d) };
    }
    function Be(e, o, a) { return o = O(o), a = O(a), [O(O(O(e.c15 * a) + O(e.c12 * o)) + e.ox), O(O(O(a * e.c13) + O(o * e.c14)) + e.oy)]; }
    const k = Math.fround, ae = k(3.1415927);
    function Mr(e, o) {
        const a = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || a.length !== 2 * (e.cols + 1) * (e.rows + 1) || a.some(l => !Number.isFinite(l)))
            throw new RangeError("Invalid cascade lattice");
        if (o)
            for (let l = 0; l < a.length; l += 2) {
                const n = o.apply(a[l], a[l + 1]);
                a[l] = n[0], a[l + 1] = n[1];
            }
        return { type: "warp", accY: o?.accY ?? 1, inverse(l, n, i, d = !1) { const t = (d ? Nr : kr)(a, e.cols, e.rows, e.bilinear, [l, n], i); return { ...t, local: [t.local[0], t.local[1]] }; }, apply(l, n) { const i = new Float32Array(2); return ve(a, e.cols, e.rows, e.bilinear, k(l), k(n), i, 0) || Ie(a, e.cols, e.rows, k(l), k(n), i, 0), [i[0], i[1]]; } };
    }
    function Or(e, o) {
        const a = e.transform;
        let l = k(a.ox), n = k(a.oy), i = k(a.angleDegrees);
        const d = k((o?.accY ?? 1) * k(a.scale));
        if (o) {
            const s = k(o.type === "rotation" ? -10 : -.1), r = o.apply(l, n);
            let c = 0, f = 0, g = k(1);
            for (let m = 0; m < 10; m++) {
                let u = o.apply(l, k(n + k(s * g)));
                if (c = k(u[0] - r[0]), f = k(u[1] - r[1]), c !== 0 || f !== 0 || (u = o.apply(l, k(n - k(s * g))), c = k(r[0] - u[0]), f = k(r[1] - u[1]), c !== 0 || f !== 0))
                    break;
                g = k(g * k(.1));
            }
            let h = k(k(Math.atan2(s, 0)) - k(Math.atan2(f, c)));
            for (; h > ae;)
                h = k(h - k(2 * ae));
            for (; h < -ae;)
                h = k(h + k(2 * ae));
            i = k(i - k(k(h * 180) / ae)), l = r[0], n = r[1];
        }
        const t = Le({ ...a, angleDegrees: i, scale: d, ox: l, oy: n });
        return { type: "rotation", accY: d, apply: (s, r) => Be(t, s, r), inverse(s, r, c) {
                const f = t.c12 * t.c13 - t.c15 * t.c14;
                if (Math.abs(f) < 1e-12)
                    return { local: c, residual: Math.hypot(s - t.ox, r - t.oy), converged: !1 };
                const g = s - t.ox, h = r - t.oy, m = [k((g * t.c13 - t.c15 * h) / f), k((t.c12 * h - t.c14 * g) / f)], u = Be(t, ...m);
                return { local: m, residual: Math.hypot(u[0] - s, u[1] - r), converged: !0 };
            } };
    }
    function Sr(e) {
        const o = new Map(e.map(i => [i.id, i]));
        if (o.size !== e.length)
            throw new RangeError("Duplicate cascade ID");
        const a = new Map, l = new Set, n = i => {
            const d = a.get(i);
            if (d)
                return d;
            const t = o.get(i);
            if (!t)
                throw new RangeError("Missing cascade parent");
            if (l.has(i))
                throw new RangeError("Cyclic cascade");
            l.add(i);
            const s = t.parentId === null ? void 0 : n(t.parentId), r = t.type === "warp" ? Mr(t, s) : Or(t, s);
            return l.delete(i), a.set(i, r), r;
        };
        for (const i of e)
            n(i.id);
        return a;
    }
    function Ee(e) {
        const o = G(e.axes), a = Array(o.cellCount);
        for (const l of e.cells) {
            if (l.coordinate.length !== o.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let n = 0;
            for (let i = 0; i < l.coordinate.length; i++) {
                const d = l.coordinate[i];
                if (!Number.isInteger(d) || d < 0 || d >= o.axes[i].keys.length)
                    throw new RangeError("Rig coordinate");
                n += d * o.axes.slice(0, i).reduce((t, s) => t * s.keys.length, 1);
            }
            if (a[n] !== void 0)
                throw new RangeError("Duplicate rig cell");
            a[n] = l.form;
        }
        for (let l = 0; l < a.length; l++)
            if (a[l] === void 0)
                throw new RangeError("Incomplete rig grid");
        return a;
    }
    function jr(e, o = {}) {
        const a = {};
        for (const n of e.parameters) {
            const i = o[n.id] ?? n.default;
            if (!Number.isFinite(i))
                throw new RangeError("Invalid rig parameter");
            a[n.id] = Math.fround(Math.max(n.minimum, Math.min(n.maximum, i)));
        }
        return { nodes: e.deformers.map(n => {
                const i = Ee(n.grid), d = G(n.grid.axes), t = f => ({ axes: d.axes, cells: n.grid.cells.map(g => ({ coordinate: g.coordinate, form: f(g.form) })) }), s = f => a[f] ?? 0;
                if (n.type === "warp") {
                    const f = Ar(t(g => ({ controlPoints: Float32Array.from(g.controlPoints ?? []) })), s);
                    if (!f)
                        throw new RangeError("Missing warp form");
                    return { id: n.id, parentId: n.parentId, type: "warp", cols: n.columns, rows: n.rows, bilinear: n.bilinear ?? !1, controlPoints: f };
                }
                const r = Er(t(f => ({ originX: f.origin?.[0] ?? 0, originY: f.origin?.[1] ?? 0, angle: f.angleDegrees ?? 0, scale: f.scale ?? 1 })), s);
                if (!r)
                    throw new RangeError("Missing rotation form");
                let c = 0;
                for (let f = 0; f < d.axes.length; f++) {
                    const g = d.axes[f], h = a[g.parameterId];
                    let m = 0;
                    for (; m + 1 < g.keys.length && g.keys[m + 1] <= h;)
                        m++;
                    c += m * d.axes.slice(0, f).reduce((u, p) => u * p.keys.length, 1);
                }
                return { id: n.id, parentId: n.parentId, type: "rotation", transform: { ox: r.originX, oy: r.originY, angleDegrees: Math.fround((n.baseAngle ?? 0) + r.angle), scale: r.scale, flipX: i[c].reflectX ?? !1, flipY: i[c].reflectY ?? !1 } };
            }), values: a };
    }
    function Fr(e, o = {}) { const { nodes: a, values: l } = jr(e, o); return { worlds: Sr(a), values: l }; }
    function Cr(e, o = {}) {
        const { worlds: a, values: l } = Fr(e, o);
        return e.drawables.map(n => {
            Ee(n.grid);
            const i = Ir({ mesh: { positions: new Float32Array(n.positions) }, geometryGrid: { axes: G(n.grid.axes).axes, cells: n.grid.cells.map(s => ({ coordinate: s.coordinate, form: { positionDeltas: new Float32Array(s.form.vertexOffsets ?? n.positions.map(() => 0)) } })) } }, s => l[s] ?? 0);
            if (!i || i.length !== n.positions.length)
                throw new RangeError("Invalid mesh form");
            const d = new Float32Array(i.length), t = n.parentId === null ? void 0 : a.get(n.parentId);
            if (n.parentId !== null && !t)
                throw new RangeError("Missing mesh parent");
            for (let s = 0; s < d.length; s += 2) {
                const r = i[s], c = i[s + 1], f = t?.apply(r, c) ?? [r, c];
                d[s] = f[0], d[s + 1] = -f[1];
            }
            return { id: n.id, positions: d };
        });
    }
    function _e(e, o = {}) {
        const a = e.authoring?.nativeCascade;
        if (!a)
            return null;
        const l = Object.fromEntries(e.parameters.map(i => [i.id, i.defaultValue])), n = Object.fromEntries(e.parameters.map(i => [i.id, Math.fround(Math.min(i.max, Math.max(i.min, o[i.id] ?? i.defaultValue)))]));
        return { parameters: e.parameters.map(i => ({ id: i.id, minimum: i.min, maximum: i.max, default: i.defaultValue })), deformers: a.deformers.map(i => {
                let d = i;
                if (i.channelGrids) {
                    const t = new Map(Object.entries(i.channelGrids).map(([r, c]) => [r, { axes: G(c.axes).axes, cells: c.cells }])), s = r => n[r] ?? 0;
                    d = { ...i, grid: { ...i.grid, cells: i.grid.cells.map(r => { const c = { ...r.form, ...i.channelOverrides }, f = (g, h) => { const m = yr(t, g, { red: h[0], green: h[1], blue: h[2] }, s); return [m.red, m.green, m.blue]; }; return { ...r, form: { ...r.form, opacity: pr(t, "opacity", c.opacity ?? 1, s), reflectX: Te(t, "reflectX", c.reflectX ?? !1, s), reflectY: Te(t, "reflectY", c.reflectY ?? !1, s), multiplyColor: f("multiplyColor", c.multiplyColor ?? [1, 1, 1]), screenColor: f("screenColor", c.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                }
                return d.blendShapes?.length ? br(d, n, l) : Pe(d);
            }), drawables: a.bindings.map(i => {
                const d = e.meshes.find(s => s.id === i.meshId), t = $(e, { kind: "mesh", id: d.id })?.positions;
                return { id: d.id, parentId: i.parentId, positions: Array.from(oe(e, { kind: "mesh", id: d.id }, n).positions ?? Array(d.forms[0].length).fill(0)), grid: { axes: d.grid.axes.map(s => ({ parameterId: s.parameterId, keys: Array.from(s.keys) })), cells: d.forms.map((s, r) => {
                            const c = [];
                            for (const f of d.grid.axes)
                                c.push(r % f.keys.length), r = Math.floor(r / f.keys.length);
                            return { coordinate: c, form: { vertexOffsets: t ?? Array.from(s) } };
                        }) } };
            }) };
    }
    function Tr(e, o) { const a = _e(e, o); return a ? Cr(a, o) : []; }
    function Pr(e, o, a) {
        const l = e.authoring?.nativeCascade, n = l?.bindings.find(s => s.meshId === o), i = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] }, d = _e(e, a);
        let t = n?.parentId ?? null;
        for (; t !== null;) {
            const s = d.deformers.find(g => g.id === t);
            l.deformers.find(g => g.id === t).enabled === !1 && (i.opacity = 0);
            const c = Ee(s.grid), f = re(G(s.grid.axes), c.map(g => Float32Array.of(g.opacity ?? 1, 0, ...(g.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(g.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), a);
            i.opacity = Math.fround(i.opacity * f[0]);
            for (let g = 0; g < 3; g++)
                i.multiply[g] = Math.fround(i.multiply[g] * f[2 + g]), i.screen[g] = Math.fround(i.screen[g] + f[5 + g] - Math.fround(i.screen[g] * f[5 + g]));
            t = s.parentId;
        }
        return i;
    }
    function Dr(e, o, a, l, n, i = e, d = 1, t = 1) {
        if (l.version !== 1 || e.length !== (o + 1) * (a + 1) * 2 || n.length !== l.segments || i.length % 2 || d <= 0 || t <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (n.every(E => E === 0))
            return [...i];
        const s = (E, N) => [e[(E * (a + 1) + N) * 2] * d, e[(E * (a + 1) + N) * 2 + 1] * t], r = (E, N) => [(E[0] + N[0]) / 2, (E[1] + N[1]) / 2], c = r(s(0, 0), s(0, a)), f = r(s(o, 0), s(o, a)), g = r(s(0, 0), s(o, 0)), h = r(s(0, a), s(o, a)), m = l.fulcrum === "TOP" || l.fulcrum === "BOTTOM", [u, p] = l.fulcrum === "TOP" ? [c, f] : l.fulcrum === "BOTTOM" ? [f, c] : l.fulcrum === "LEFT" ? [g, h] : [h, g], y = p[0] - u[0], w = p[1] - u[1], b = Math.max(1e-4, Math.hypot(y, w)), v = m ? h[0] - g[0] : f[0] - c[0], I = m ? h[1] - g[1] : f[1] - c[1], A = -w * v + y * I < 0 ? -1 : 1, j = l.placement.tilt * Math.PI / 180, M = y / b * Math.cos(j) - A * w / b * Math.sin(j), F = w / b * Math.cos(j) + A * y / b * Math.sin(j), L = l.kind === "LATERAL" ? h[0] - g[0] : f[0] - c[0], z = l.kind === "LATERAL" ? h[1] - g[1] : f[1] - c[1], W = -F * L + M * z < 0 ? -1 : 1, H = -F * W, U = M * W, P = Math.max(1e-4, m ? Math.hypot(h[0] - g[0], h[1] - g[1]) : Math.hypot(f[0] - c[0], f[1] - c[1])), D = u[0] + y * l.placement.x - A * w / b * P * l.placement.y, B = u[1] + w * l.placement.x + A * y / b * P * l.placement.y, C = l.segments, R = 1 + 3 * l.softness, T = (E, N) => Math.max(0, Math.min(1, (E - N / C) * C)) ** R, S = E => n.reduce((N, _, K) => N + _ * (l.flip ? -1 : 1) * T(E, K), 0) / C, V = E => {
            let N = 0;
            for (let _ = 0; _ < 128; _++) {
                let K = 0;
                for (let Q = 0; Q < C; Q++)
                    K += T((_ + .5) / 128, Q) / C;
                N += Math.sin(E * K);
            }
            return N / 128;
        };
        let ee = 0, te = 0, Je = 0, qe = 0;
        if (l.magnitude > 0)
            for (let E = 0; E <= 3.2; E += .02) {
                const N = V(E);
                if (N >= l.magnitude) {
                    te = E;
                    break;
                }
                N > qe && (qe = N, Je = E), ee = E;
            }
        if (te)
            for (let E = 0; E < 24; E++) {
                const N = (ee + te) / 2;
                V(N) < l.magnitude ? ee = N : te = N;
            }
        const Qe = te ? (ee + te) / 2 : Je, xe = [], ke = [];
        let Ne = 1;
        for (let E = 0; E < i.length; E += 2) {
            const N = i[E] * d - D, _ = i[E + 1] * t - B;
            xe.push(N * M + _ * F), ke.push(N * H + _ * U), Ne = Math.max(Ne, xe.at(-1) / b);
        }
        const le = Ne / 256, de = [0], ce = [0], ue = [];
        for (let E = 0; E <= 256; E++)
            ue.push(Qe * S(E * le));
        for (let E = 1; E <= 256; E++) {
            const N = Qe * S((E - .5) * le);
            de.push(de[E - 1] + le * Math.cos(N)), ce.push(ce[E - 1] + le * Math.sin(N));
        }
        const vn = l.kind === "LATERAL" ? m : !m, Ze = M * L + F * z < 0 ? -1 : 1, Me = [...i];
        return xe.forEach((E, N) => {
            const _ = E / b;
            if (_ <= 0)
                return;
            let K, Q;
            if (vn) {
                const ie = Math.min(256, _ / le), Y = Math.min(255, Math.floor(ie)), fe = ie - Y, er = (ue[Y] + (ue[Y + 1] - ue[Y]) * fe) * (1 - l.parallel), Oe = S(_), rr = ke[N] * (1 + l.zoom * Math.abs(Oe));
                K = (de[Y] + (de[Y + 1] - de[Y]) * fe) * b - rr * Math.sin(er) - l.lift * b * Oe * Oe, Q = (ce[Y] + (ce[Y + 1] - ce[Y]) * fe) * b + rr * Math.cos(er);
            }
            else {
                const ie = .00390625, Y = Math.max(0, _ - ie), fe = Ze * l.magnitude * (S(_ + ie) - S(Y)) / (_ + ie - Y);
                K = E + Ze * l.magnitude * S(_) * b, Q = ke[N] / Math.sqrt(Math.max(.2, 1 + fe)) * (1 + l.zoom * Math.abs(S(_)));
            }
            Me[N * 2] = (D + M * K + H * Q) / d, Me[N * 2 + 1] = (B + F * K + U * Q) / t;
        }), Me;
    }
    function Lr(e, o, a) {
        const l = e.authoring, n = l?.warps ?? [];
        for (const i of o) {
            const d = n.filter(s => s.meshIds.includes(i.id));
            let t = d.find(s => !d.some(r => r.parentId === s.id));
            for (; t;) {
                const s = re(G(t.axes), t.forms.map(p => Float32Array.from(p)), a);
                if (!s)
                    throw new RangeError("Missing warp form");
                const r = Array.from(s), c = [...l?.swings?.filter(p => p.warpId === t.id) ?? []], f = p => p.swingNative && (p.swingNative.shape.fulcrum === "TOP" || p.swingNative.shape.fulcrum === "BOTTOM") == (p.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                c.sort((p, y) => f(p) - f(y));
                for (const p of c) {
                    if (p.swingNative) {
                        const v = p.swingNative, I = v.parameterIds.map(j => { const M = e.parameters.find(L => L.id === j), F = a[j] ?? M.defaultValue; return F >= M.defaultValue ? (F - M.defaultValue) / (M.max - M.defaultValue || 1) : (F - M.defaultValue) / (M.defaultValue - M.min || 1); }), A = Dr(r, t.rows, t.cols, v.shape, I, Array.from(s), v.scale[0], v.scale[1]);
                        s.set(A);
                        continue;
                    }
                    const y = e.parameters.find(v => v.id === p.parameterId), w = a[y.id] ?? y.defaultValue, b = w >= y.defaultValue ? (w - y.defaultValue) / (y.max - y.defaultValue || 1) : (w - y.defaultValue) / (y.defaultValue - y.min || 1);
                    for (let v = 0; v < s.length; v += 2) {
                        const I = Math.floor(v / 2 / (t.cols + 1)) / t.rows;
                        s[v + (p.axis === "x" ? 0 : 1)] = s[v + (p.axis === "x" ? 0 : 1)] + b * p.amplitude * I;
                    }
                }
                const [g, h, m, u] = t.bounds;
                for (let p = 0; p < i.positions.length; p += 2) {
                    const y = (i.positions[p] - g) / m, w = (i.positions[p + 1] - h) / u;
                    ve(s, t.cols, t.rows, t.bilinear, y, w, i.positions, p) || Ie(s, t.cols, t.rows, y, w, i.positions, p);
                }
                t = n.find(p => p.id === t.parentId);
            }
        }
        for (const i of l?.glues ?? []) {
            const d = o.find(r => r.id === i.meshA), t = o.find(r => r.id === i.meshB);
            if (!d || !t)
                continue;
            const s = mr(e, i.id, a);
            for (const r of i.pairs)
                for (let c = 0; c < 2; c++) {
                    const f = r.a * 2 + c, g = r.b * 2 + c, h = d.positions[f], m = t.positions[g];
                    d.positions[f] = h + (m - h) * r.weightA * s, t.positions[g] = m + (h - m) * r.weightB * s;
                }
        }
    }
    const Br = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], _r = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function Vr(e) {
        const o = e.authoring;
        if (!o)
            return;
        const a = o.parts ?? [], l = o.appearances ?? [];
        if (!Array.isArray(a) || !Array.isArray(l) || a.length > 256 || l.length > 256)
            throw new RangeError("Appearance budget");
        const n = (g, h) => {
            if (!g || typeof g != "object" || Array.isArray(g) || Object.keys(g).sort().join("|") !== h.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, i = g => typeof g == "number" && Number.isFinite(g) && g >= 0 && g <= 1, d = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...o.bones, ...o.layers, ...o.chains ?? [], ...o.poses ?? []].map(g => g.id));
        for (const g of a) {
            if (g.composite && (!g.offscreen || Object.keys(g.composite).some(h => !["alpha", "color", "maskedBy", "invertMask"].includes(h)) || !Br.includes(g.composite.color) || !_r.includes(g.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (g.composite?.maskedBy && (!Array.isArray(g.composite.maskedBy) || g.composite.maskedBy.length > 64 || new Set(g.composite.maskedBy).size !== g.composite.maskedBy.length || g.composite.maskedBy.some(h => !e.meshes.some(m => m.id === h))))
                throw new RangeError("Invalid Part mask sources");
            if (g.composite?.invertMask !== void 0 && typeof g.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (g.offscreen !== void 0 && typeof g.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (n(g, g.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...g.composite ? ["composite"] : [], ...g.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...g.groupMode !== void 0 ? ["groupMode"] : [], ...g.enabled !== void 0 ? ["enabled"] : [], ...g.composite ? ["composite"] : [], ...g.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof g.id != "string" || !g.id || g.id.length > 240 || d.has(g.id) || typeof g.name != "string" || typeof g.visible != "boolean" || !i(g.opacity) || g.drawOrder !== void 0 && (typeof g.drawOrder != "number" || !Number.isFinite(g.drawOrder)))
                throw new RangeError("Invalid part");
            d.add(g.id);
        }
        for (const g of a) {
            const h = new Set([g.id]);
            let m = g.parentId;
            for (; m !== null;) {
                const u = a.find(p => p.id === m);
                if (!u || h.has(m))
                    throw new RangeError("Part cycle or missing parent");
                h.add(m), m = u.parentId;
            }
        }
        const t = o.partForms ?? [];
        if (!Array.isArray(t) || t.length > 256)
            throw new RangeError("Part animation budget");
        const s = new Set;
        for (const g of t) {
            if (n(g, ["partId", "axes", "forms"]), !a.some(h => h.id === g.partId) || s.has(g.partId) || !Array.isArray(g.axes) || g.axes.length > 4 || !Array.isArray(g.forms) || g.forms.length > 256)
                throw new RangeError("Invalid part animation");
            s.add(g.partId);
            for (const h of g.axes) {
                n(h, ["parameterId", "keys"]);
                const m = e.parameters.find(u => u.id === h.parameterId);
                if (!m || !Array.isArray(h.keys) || !h.keys.length || h.keys.length > 32 || h.keys.some(u => typeof u != "number" || !Number.isFinite(u) || u < m.min || u > m.max))
                    throw new RangeError("Invalid part axis");
            }
            if (G(g.axes).cellCount !== g.forms.length)
                throw new RangeError("Part form coverage");
            for (const h of g.forms) {
                n(h, ["opacity", ...h.multiply !== void 0 ? ["multiply"] : [], ...h.screen !== void 0 ? ["screen"] : []]);
                for (const m of [h.multiply, h.screen])
                    if (m !== void 0 && (!Array.isArray(m) || m.length !== 3 || !m.every(i)))
                        throw new RangeError("Invalid part RGB");
                if (!i(h.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const r = new Set, c = o.appearanceForms ?? [];
        if (!Array.isArray(c) || c.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const g of c) {
            if (n(g, ["meshId", "axes", "forms"]), !e.meshes.some(h => h.id === g.meshId) || r.has(g.meshId) || !Array.isArray(g.axes) || g.axes.length > 4 || !Array.isArray(g.forms) || g.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            r.add(g.meshId);
            for (const h of g.axes) {
                n(h, ["parameterId", "keys"]);
                const m = e.parameters.find(u => u.id === h.parameterId);
                if (!m || !Array.isArray(h.keys) || !h.keys.length || h.keys.length > 32 || h.keys.some(u => typeof u != "number" || !Number.isFinite(u) || u < m.min || u > m.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (G(g.axes).cellCount !== g.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const h of g.forms) {
                if (n(h, ["opacity", "drawOrder", "multiply", "screen"]), !i(h.opacity) || !Number.isFinite(h.drawOrder) || Math.abs(h.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const m of [h.multiply, h.screen])
                    if (!Array.isArray(m) || m.length !== 3 || !m.every(i))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const f = new Set;
        for (const g of l) {
            if (n(g, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(h => h.id === g.meshId) || f.has(g.meshId) || g.partId !== null && !a.some(h => h.id === g.partId) || typeof g.visible != "boolean" || !i(g.opacity) || typeof g.drawOrder != "number" || !Number.isFinite(g.drawOrder) || Math.abs(g.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(g.blend))
                throw new RangeError("Invalid mesh appearance");
            f.add(g.meshId);
            for (const h of [g.multiply, g.screen])
                if (!Array.isArray(h) || h.length !== 3 || !h.every(i))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function Gr(e, o, a) {
        const l = e.authoring?.appearances?.find(d => d.meshId === o), n = l ? { ...l } : { meshId: o, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let i = n.partId;
        for (; i !== null && i !== a;) {
            const d = e.authoring.parts.find(t => t.id === i);
            n.visible &&= d.visible, n.opacity *= d.opacity, i = d.parentId;
        }
        return n;
    }
    function Ve(e, o, a, l) {
        const n = e.authoring?.appearances?.find(c => c.meshId === o)?.partId ?? null, i = Gr(e, o, n ?? l), d = e.authoring?.appearanceForms?.find(c => c.meshId === o);
        i.visible = $(e, { kind: "mesh", id: o })?.visible ?? i.visible;
        const t = Object.fromEntries(e.parameters.map(c => [c.id, Math.max(c.min, Math.min(c.max, a[c.id] ?? c.defaultValue))]));
        if (d) {
            const c = X(G(d.axes), t);
            if (!c)
                i.visible = !1;
            else {
                let f = 0, g = 0;
                const h = [0, 0, 0], m = [0, 0, 0];
                for (const u of c) {
                    const p = d.forms[u.linearIndex];
                    f += p.opacity * u.weight, g += p.drawOrder * u.weight;
                    for (const y of [0, 1, 2])
                        h[y] += p.multiply[y] * u.weight, m[y] += p.screen[y] * u.weight;
                }
                i.opacity *= f, i.drawOrder = g, i.multiply = h, i.screen = m;
            }
        }
        Object.assign(i, $(e, { kind: "mesh", id: o })), Object.assign(i, ye(i, oe(e, { kind: "mesh", id: o }, t)));
        const s = Pr(e, o, t);
        i.opacity *= s.opacity, i.multiply = i.multiply.map((c, f) => c * s.multiply[f]), i.screen = i.screen.map((c, f) => c + s.screen[f] - c * s.screen[f]);
        let r = i.partId;
        for (; r !== null && r !== l;) {
            const c = e.authoring.parts.find(g => g.id === r), f = e.authoring?.partForms?.find(g => g.partId === r);
            if (e.authoring?.objectBlendShapes?.some(g => g.target.kind === "part" && g.target.id === r) || $(e, { kind: "part", id: r })) {
                const g = ye(ge(e, { kind: "part", id: r }, t), oe(e, { kind: "part", id: r }, t));
                f && !c.offscreen && $(e, { kind: "part", id: r })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(u => u.target.kind === "part" && u.target.id === r) && (g.opacity *= c.opacity), i.opacity *= g.opacity;
                const h = [0, 0, 0], m = [0, 0, 0];
                for (const u of [0, 1, 2]) {
                    m[u] = i.screen[u] * g.multiply[u] * (1 - g.screen[u]) + g.screen[u];
                    const p = i.multiply[u] * (1 - i.screen[u]) * g.multiply[u] * (1 - g.screen[u]);
                    h[u] = 1 - m[u] > 1e-12 ? p / (1 - m[u]) : 0;
                }
                i.multiply = h, i.screen = m;
            }
            else if (f) {
                const g = X(G(f.axes), t);
                if (!g)
                    i.opacity = 0;
                else {
                    let h = 0;
                    const m = [0, 0, 0], u = [0, 0, 0];
                    for (const w of g) {
                        const b = f.forms[w.linearIndex];
                        h += b.opacity * w.weight;
                        for (const v of [0, 1, 2])
                            m[v] += (b.multiply?.[v] ?? 1) * w.weight, u[v] += (b.screen?.[v] ?? 0) * w.weight;
                    }
                    i.opacity *= h * (c.offscreen ? 1 : c.opacity);
                    const p = [0, 0, 0], y = [0, 0, 0];
                    for (const w of [0, 1, 2]) {
                        y[w] = i.screen[w] * m[w] * (1 - u[w]) + u[w];
                        const b = i.multiply[w] * (1 - i.screen[w]) * m[w] * (1 - u[w]);
                        p[w] = 1 - y[w] > 1e-12 ? b / (1 - y[w]) : 0;
                    }
                    i.multiply = p, i.screen = y;
                }
            }
            else
                i.opacity *= c.opacity;
            i.visible &&= $(e, { kind: "part", id: c.id })?.visible ?? c.visible, r = c.parentId;
        }
        return i;
    }
    const se = [1, 0, 0, 1, 0, 0];
    function he(e, o) { const [a, l, n, i, d, t] = e, [s, r, c, f, g, h] = o; return [a * s + n * r, l * s + i * r, a * c + n * f, l * c + i * f, a * g + n * h + d, l * g + i * h + t]; }
    function zr(e, o, a) { return [e[0] * o + e[2] * a + e[4], e[1] * o + e[3] * a + e[5]]; }
    function Wr(e, o) {
        const a = e.authoring?.bones ?? [], l = new Map;
        function n(i) {
            const d = l.get(i);
            if (d)
                return d;
            const t = a.find(p => p.id === i), s = e.parameters.find(p => p.id === t.parameterId), r = Math.max(s.min, Math.min(s.max, o[t.parameterId] ?? s.defaultValue)) * t.direction * Math.PI / 180, c = Math.cos(r), f = Math.sin(r), [g, h] = t.head, m = [c, f, -f, c, g - c * g + f * h, h - f * g - c * h], u = he(t.parentId === null ? se : n(t.parentId), m);
            return l.set(i, u), u;
        }
        for (const i of a)
            n(i.id);
        return l;
    }
    function Hr(e, o, a, l, n = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return se;
        const i = e.authoring?.skins?.find(t => t.meshId === o);
        if (i) {
            const t = i.vertices[a];
            if (!t.length)
                return se;
            if (i.mode === "joint-angle" && t.length === 2) {
                const r = l.get(t[0].boneId), c = e.authoring.bones.find(y => y.id === t[1].boneId), f = e.parameters.find(y => y.id === c.parameterId), g = Math.max(f.min, Math.min(f.max, n[f.id] ?? f.defaultValue)) * c.direction * t[1].weight * Math.PI / 180, h = Math.cos(g), m = Math.sin(g), [u, p] = c.head;
                return he(r, [h, m, -m, h, u - h * u + m * p, p - m * u - h * p]);
            }
            const s = [0, 0, 0, 0, 0, 0];
            for (const r of t) {
                const c = l.get(r.boneId);
                for (const f of [0, 1, 2, 3, 4, 5])
                    s[f] += r.weight * c[f];
            }
            return s;
        }
        const d = e.authoring?.bones.find(t => t.drawableIds.includes(o));
        return d ? l.get(d.id) : se;
    }
    function Ur(e) {
        const o = e.rigPhysics;
        if (o === void 0)
            return;
        const a = (d, t) => {
            if (!d || typeof d != "object" || Array.isArray(d) || Object.keys(d).some(s => !t.includes(s)))
                throw new RangeError("Invalid physics fields");
        }, l = d => {
            if (typeof d != "number" || !Number.isFinite(d) || !Number.isFinite(Math.fround(d)) || Math.abs(d) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (a(o, ["version", "fps", "groups"]), o.version !== 1 || o.fps !== null && (!Number.isFinite(o.fps) || o.fps < 1 || o.fps > 240) || !Array.isArray(o.groups) || o.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const n = new Set, i = new Set(e.parameters.map(d => d.id));
        for (const d of o.groups) {
            if (a(d, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof d.id != "string" || !d.id.trim() || d.id.length > 256 || n.has(d.id) || typeof d.name != "string" || !d.name.trim() || d.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (n.add(d.id), !Array.isArray(d.segments) || d.segments.length < 1 || d.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const s of d.segments) {
                if (a(s, ["length", "mobility", "delay", "acceleration"]), Object.values(s).forEach(l), !(s.length > 0) || !(s.delay > 0) || s.mobility < 0 || s.mobility > 1 || s.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(s).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const t = d.normalization;
            if (a(t, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(t).forEach(l), Object.keys(t).length !== 6 || !(t.positionMin < t.positionMax) || t.positionDefault < t.positionMin || t.positionDefault > t.positionMax || !(t.angleMin < t.angleMax) || t.angleDefault < t.angleMin || t.angleDefault > t.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [s, r] of [[d.inputs, !1], [d.outputs, !0]]) {
                if (!Array.isArray(s) || s.length > 64)
                    throw new RangeError("Physics link budget");
                const c = new Set;
                for (const f of s) {
                    if (a(f, r ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !i.has(f.parameter) || c.has(f.parameter) || !Number.isFinite(f.weight) || f.weight < 0 || f.weight > 100 || !["x", "angle"].includes(f.type) || typeof f.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (c.add(f.parameter), r) {
                        const g = f;
                        if (!Number.isInteger(g.vertex) || g.vertex < 1 || g.vertex > d.segments.length || !Number.isFinite(g.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function Yr(e) {
        const o = e.viewAssets;
        if (o) {
            if (Object.keys(o).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const a of [o.references, o.materials]) {
                if (!Array.isArray(a) || a.length > 256)
                    throw new RangeError("View asset budget");
                const l = new Set;
                for (const n of a) {
                    if (Object.keys(n).some(i => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(i)) || n.flipX !== void 0 && typeof n.flipX != "boolean" || n.flipY !== void 0 && typeof n.flipY != "boolean" || n.pins !== void 0 && (!Array.isArray(n.pins) || n.pins.length > 256 || n.pins.some(i => !i || typeof i != "object" || !Object.keys(i).length || Object.entries(i).some(([d, t]) => !e.parameters.some(s => s.id === d && t >= s.min && t <= s.max) || !Number.isFinite(t)))) || !n.id?.trim() || l.has(n.id) || !e.textures?.some(i => i.id === n.textureId) || !Number.isFinite(n.rotation) || !Number.isFinite(n.opacity) || n.opacity < 0 || n.opacity > 1 || !n.rect || Object.keys(n.rect).sort().join() !== "height,left,top,width" || !Object.values(n.rect).every(Number.isFinite) || n.rect.width <= 0 || n.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    l.add(n.id);
                }
            }
        }
    }
    function $r(e) {
        const o = e.deformPaths ?? [];
        if (!Array.isArray(o) || o.length > 4096)
            throw new RangeError("Path budget");
        const a = new Set;
        for (const l of o) {
            const n = e.meshes.find(i => i.id === l.drawableId);
            if (!n || !l.id?.trim() || a.has(l.id) || Object.keys(l).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(l.width) || l.width < 0 || !Number.isFinite(l.hardness) || l.hardness < 0 || l.hardness > 100 || ![2, 3].includes(l.editLevel) || typeof l.closed != "boolean" || !Array.isArray(l.points) || l.points.length < (l.closed ? 3 : 2) || l.points.length > 128)
                throw new RangeError("Invalid deform path");
            a.add(l.id);
            for (const i of l.points) {
                if (Object.keys(i).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof i.corner != "boolean" || ![i.a, i.b, i.c].every(t => Number.isInteger(t) && t >= 0 && t < n.forms[0].length / 2) || ![i.wa, i.wb, i.wc].every(Number.isFinite) || Math.abs(i.wa + i.wb + i.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let d = !1;
                for (let t = 0; t < n.indices.length; t += 3)
                    n.indices[t] === i.a && n.indices[t + 1] === i.b && n.indices[t + 2] === i.c && (d = !0);
                if (!d)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function Ge(e, o) {
        const a = [], l = new Set;
        for (; o !== null;) {
            if (l.has(o))
                throw new RangeError("Material folder cycle");
            l.add(o);
            const n = e.folders.find(i => i.id === o);
            if (!n)
                throw new RangeError("Missing material folder");
            a.push(n), o = n.parentId;
        }
        return a;
    }
    function ze(e) {
        if (!e || typeof e != "object" || Object.keys(e).some(d => !["folders", "items"].includes(d)) || !Array.isArray(e.folders) || !Array.isArray(e.items) || e.folders.length > 4096 || e.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(e)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const d of [...e.folders, ...e.items])
            if (d.tags !== void 0 && (!Array.isArray(d.tags) || d.tags.length > 32 || new Set(d.tags).size !== d.tags.length || d.tags.some(t => typeof t != "string" || !t || t.length > 64 || /[\s,;#]/u.test(t) || [...t].some(s => s.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const o = new Set, a = d => typeof d == "string" && d.length > 0 && d.length <= 1024 && ![...d].some(t => t.charCodeAt(0) < 32 || t.charCodeAt(0) === 127);
        for (const d of [...e.folders, ...e.items]) {
            if (!d || typeof d != "object" || !a(d.id) || !a(d.name) || o.has(d.id))
                throw new RangeError("Invalid material metadata");
            o.add(d.id);
        }
        const l = d => a(d) && ![".", ".."].includes(d) && !/[\\/:]/.test(d), n = new Set;
        for (const d of e.folders) {
            if (Object.keys(d).some(s => !["id", "name", "parentId", "tags"].includes(s)) || !l(d.name) || d.parentId !== null && !a(d.parentId))
                throw new RangeError("Invalid material folder");
            const t = JSON.stringify([d.parentId, d.name]);
            if (n.has(t))
                throw new RangeError("Duplicate material folder");
            n.add(t), Ge(e, d.id);
        }
        const i = new Set;
        for (const d of e.items) {
            if (Object.keys(d).some(c => !["id", "name", "folderId", "path", "tags", "placement"].includes(c)) || !l(d.name) || d.folderId !== null && !a(d.folderId) || !a(d.path) || d.path.includes("\\") || d.path.includes(":") || d.path.split("/").some(c => !c || c === "." || c === ".."))
                throw new RangeError("Invalid material path");
            const t = d.path.split("/"), s = t.pop(), r = Ge(e, d.folderId).reverse().map(c => c.name).join("/");
            if (t.join("/") !== r || s.replace(/\.[^.]+$/, "") !== d.name || i.has(d.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (d.placement != null) {
                const c = d.placement;
                if (Object.keys(c).sort().join(",") !== "height,left,top,width" || !Object.values(c).every(Number.isFinite) || c.width <= 0 || c.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            i.add(d.path);
        }
    }
    function Xr(e) {
        if (!e || Object.keys(e).some(o => !["anchors", "head", "roll"].includes(o)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function Kr(e) {
        const o = e.authoring?.swingAuthors;
        if (o === void 0)
            return;
        if (!Array.isArray(o))
            throw new RangeError("Invalid swing authors");
        const a = new Set, l = (i, d) => {
            if (!i || Object.keys(i).sort().join() !== [...d].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, n = i => {
            if (!Array.isArray(i) || i.some(d => typeof d != "string" || !d.trim()) || new Set(i).size !== i.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const i of o) {
            if (l(i, ["id", "name", "targets", "motions", "journal"]), typeof i.id != "string" || !i.id.trim() || a.has(i.id) || typeof i.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (a.add(i.id), n(i.targets), !i.targets.length || !Array.isArray(i.motions) || !i.motions.length || i.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const d = new Set;
            for (const t of i.motions) {
                if (l(t, ["config", "parameterIds", "generatedIds"]), n(t.parameterIds), n(t.generatedIds), !t.generatedIds.length || d.has(t.config.kind))
                    throw new RangeError("Invalid swing author direction");
                d.add(t.config.kind);
                for (const s of t.generatedIds) {
                    const r = e.authoring?.swings?.find(c => c.id === s);
                    if (!r || r.authorGroup !== i.id || JSON.stringify(r.swingAuthor) !== JSON.stringify(t.config) || JSON.stringify(r.swingNative?.parameterIds) !== JSON.stringify(t.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(i.journal))
                throw new RangeError("Invalid swing author journal");
            for (const t of i.journal)
                l(t, ["added", "removed"]), n(t.added), n(t.removed);
        }
    }
    function Jr(e) {
        const o = e.authoring?.hairPhysics;
        if (o === void 0)
            return;
        if (!Array.isArray(o) || o.length > 32)
            throw new RangeError("Hair physics budget");
        const a = new Set;
        for (const l of o) {
            if (!l || typeof l.id != "string" || !l.id || a.has(l.id) || !e.parameters.some(n => n.id === l.output) || !Array.isArray(l.inputs) || l.inputs.length !== 4 || l.inputs.some(n => !e.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.weight) || n.weight < 0 || n.weight > 100 || !["X", "Angle"].includes(n.type) || typeof n.reflect != "boolean") || !l.normalization || [l.normalization.position, l.normalization.angle].some(n => !Array.isArray(n) || n.length !== 3 || !n.every(Number.isFinite) || !(n[0] < n[1] && n[1] < n[2])) || !Array.isArray(l.vertices) || l.vertices.length !== 2 || l.vertices.some(n => ![n.x, n.y, n.mobility, n.delay, n.acceleration, n.radius].every(Number.isFinite) || n.mobility < 0 || n.mobility > 1 || n.radius < 0 || n.delay < 0) || l.vertexIndex !== 1 || ![l.scale, l.weight, l.angleScale].every(Number.isFinite) || typeof l.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            a.add(l.id);
        }
    }
    const qr = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function Qr(e) {
        if (!Array.isArray(e) || e.some(a => typeof a != "string"))
            throw new RangeError("Expected tag strings");
        const o = [...new Set(e.map(a => (() => { const l = a.normalize("NFKC").trim().replace(/\s+/g, " "); return qr.has(l.toLowerCase()) ? l.toLowerCase() : l; })()))];
        if (o.some(a => !a || a.length > 48 || /[,\p{Cc}]/u.test(a)))
            throw new RangeError("Invalid layer tags");
        return o;
    }
    function Zr(e) {
        if (Array.isArray(e) && e.includes("left") && e.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(Qr(e)) !== JSON.stringify(e))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const en = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]].map(([e]) => e);
    function We(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![...en, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function rn(e, o) {
        if (!e || Object.keys(e).filter(l => l !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof e.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const a = new Set(o.map(l => l.id));
        for (const l of [e.layerIds, e.referenceLayerIds, e.refreshLayerIds])
            if (!Array.isArray(l) || new Set(l).size !== l.length || l.some(n => !a.has(n)))
                throw new RangeError("Invalid generation layer IDs");
        if (!e.pendingClassifications || typeof e.pendingClassifications != "object" || Array.isArray(e.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [l, n] of Object.entries(e.pendingClassifications)) {
            if (!e.generated || !e.layerIds.includes(l) || e.referenceLayerIds.includes(l))
                throw new RangeError("Pending classification requires generated layer");
            We(n);
        }
        if (e.refreshLayerIds.some(l => !e.generated || !e.layerIds.includes(l) || e.referenceLayerIds.includes(l)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function nn(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(n => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(n)))
            throw new RangeError("Invalid generated rig");
        const o = e.meshes.map(n => {
            if (!n || Object.keys(n).some(i => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(i)) || !Array.isArray(n.grid) || n.grid.length > 4 || n.grid.some(i => !i || Object.keys(i).sort().join() !== "keys,parameterId" || typeof i.parameterId != "string" || !Array.isArray(i.keys) || i.keys.length > 256 || i.keys.some(d => typeof d != "number" || !Number.isFinite(d))) || !Array.isArray(n.indices) || n.indices.length > 393216 || n.indices.some(i => !Number.isInteger(i) || i < 0 || i > 65535) || !Array.isArray(n.forms) || n.forms.length > 256 || n.forms.some(i => !Array.isArray(i) || i.length > 131072 || i.some(d => typeof d != "number" || !Number.isFinite(d))) || n.uvs !== void 0 && (!Array.isArray(n.uvs) || n.uvs.some(i => typeof i != "number" || !Number.isFinite(i))))
                throw new RangeError("Invalid generated mesh");
            return { ...n, grid: G(n.grid), forms: n.forms.map(i => new Float32Array(i)), indices: new Uint16Array(n.indices), uvs: n.uvs ? new Float32Array(n.uvs) : void 0 };
        }), a = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: o, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, l = [...new Set(a.meshes.flatMap(n => n.textureId === void 0 ? [] : [n.textureId]))];
        return Re({ ...a, textures: l.map(n => ({ id: n, width: 1, height: 1, rgba: new Uint8Array(4) })) }), a;
    }
    function tn(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(o => !["baseline", "generation", "version", "issues"].includes(o)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(o => !o || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(o.kind) || typeof o.target != "string" || o.field !== void 0 && typeof o.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            nn(e.baseline);
        }
    }
    function on(e) {
        const o = e.authoring?.objectBlendShapes;
        if (o === void 0)
            return;
        const a = () => { throw new RangeError("Invalid object blend shape"); }, l = (r, c, f = []) => { (!r || typeof r != "object" || Array.isArray(r) || c.some(g => !(g in r)) || Object.keys(r).some(g => ![...c, ...f].includes(g))) && a(); }, n = r => typeof r == "number" && Number.isFinite(r), i = r => n(r) && r >= 0 && r <= 1, d = r => e.parameters.find(c => c.id === r) ?? a();
        (!Array.isArray(o) || o.length > 1024) && a();
        const t = new Set;
        let s = 0;
        for (const r of o) {
            l(r, ["id", "target", "binding"]), (typeof r.id != "string" || !r.id.length || r.id.length > 256 || t.has(r.id)) && a(), t.add(r.id), l(r.target, ["kind", "id"]);
            const { kind: c, id: f } = r.target;
            typeof f != "string" && a();
            const g = e.meshes.find(u => u.id === f);
            (c === "mesh" ? g : c === "part" ? e.authoring?.parts?.find(u => u.id === f) : c === "glue" && e.authoring?.glues?.find(u => u.id === f)) || a();
            const h = r.binding;
            l(h, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const m = d(h.parameterId);
            (!Array.isArray(h.keys) || h.keys.length < 2 || h.keys.length > 64 || h.keys.some((u, p) => !n(u) || u < m.min || u > m.max || p > 0 && u <= h.keys[p - 1]) || !Number.isInteger(h.neutralIndex) || h.neutralIndex < 0 || h.neutralIndex >= h.keys.length || !Array.isArray(h.forms) || h.forms.length !== h.keys.length || h.forms[h.neutralIndex] !== null) && a();
            for (const u of h.forms)
                if (u !== null) {
                    l(u, [], c === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : c === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(u).length || a();
                    for (const p of ["opacity", "intensity"])
                        u[p] !== void 0 && !i(u[p]) && a();
                    u.drawOrder !== void 0 && (!n(u.drawOrder) || Math.abs(u.drawOrder) > 1e6) && a();
                    for (const p of ["multiply", "screen"])
                        u[p] !== void 0 && (!Array.isArray(u[p]) || u[p].length !== 3 || !u[p].every(i)) && a();
                    u.positions !== void 0 && (!Array.isArray(u.positions) || u.positions.length !== g.forms[0].length || !u.positions.every(n)) && a(), s += (u.positions?.length ?? 0) + 9, s > 1e6 && a();
                }
            if (h.limits !== void 0) {
                (!Array.isArray(h.limits) || h.limits.length > 64) && a();
                const u = new Set;
                for (const p of h.limits) {
                    l(p, ["parameterId", "points"]);
                    const y = d(p.parameterId);
                    u.has(p.parameterId) && a(), u.add(p.parameterId), (!Array.isArray(p.points) || !p.points.length || p.points.length > 64) && a(), p.points.forEach((w, b) => { l(w, ["value", "weight"]), (!n(w.value) || w.value < y.min || w.value > y.max || !i(w.weight) || b > 0 && w.value <= p.points[b - 1].value) && a(); });
                }
            }
        }
    }
    function He(e) {
        const o = e.authoring?.nativeCascade;
        if (!o)
            return;
        const a = (r, c, f = []) => {
            if (!r || typeof r != "object" || Array.isArray(r) || c.some(g => !(g in r)) || Object.keys(r).some(g => ![...c, ...f].includes(g)))
                throw new RangeError(`Invalid native cascade fields: expected ${c.join(",")}; got ${Object.keys(r ?? {}).join(",")}`);
        };
        if (a(o, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), o.coordinateSpace !== "cubism-y-down" || !Array.isArray(o.deformers) || o.deformers.length > 256 || !Array.isArray(o.bindings) || o.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const l = new Set;
        let n = 0;
        for (const r of o.deformers) {
            if (a(r, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof r.id != "string" || !r.id || r.id.length > 128 || l.has(r.id) || !["warp", "rotation"].includes(r.type))
                throw new RangeError("Native cascade node");
            if (r.partId != null && !e.authoring?.parts?.some(h => h.id === r.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const h of ["enabled", "visible"])
                if (r[h] !== void 0 && typeof r[h] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (l.add(r.id), r.parentId !== null && typeof r.parentId != "string")
                throw new RangeError("Native parent ID");
            if (r.baseAngle !== void 0 && !Number.isFinite(r.baseAngle))
                throw new RangeError("Native base angle");
            if (r.type === "warp" && (!Number.isInteger(r.rows) || !Number.isInteger(r.columns) || r.rows < 1 || r.columns < 1 || r.rows > 64 || r.columns > 64 || typeof r.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in r) {
                const h = r.geometryOverrides;
                a(h, [], r.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const m = p => typeof p == "number" && Number.isFinite(p) && Number.isFinite(Math.fround(p)), u = (p, y) => {
                    if (!Array.isArray(p) || p.length !== y || Object.keys(p).length !== y)
                        return !1;
                    for (let w = 0; w < y; w++)
                        if (!Object.prototype.hasOwnProperty.call(p, w) || !m(p[w]))
                            return !1;
                    return !0;
                };
                if (!h || "origin" in h && !u(h.origin, 2) || "angleDegrees" in h && !m(h.angleDegrees) || "scale" in h && (!m(h.scale) || h.scale < 0) || "controlPoints" in h && !u(h.controlPoints, 2 * (r.rows + 1) * (r.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (r.channelOverrides) {
                a(r.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const h = r.channelOverrides;
                if (h.opacity !== void 0 && (!Number.isFinite(h.opacity) || h.opacity < 0 || h.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const m of ["multiplyColor", "screenColor"])
                    if (h[m] !== void 0 && (!Array.isArray(h[m]) || h[m].length !== 4 || h[m].some(u => !Number.isFinite(u) || u < 0 || u > 1)))
                        throw new RangeError("Native override color");
                for (const m of ["reflectX", "reflectY"])
                    if (h[m] !== void 0 && (r.type !== "rotation" || typeof h[m] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (r.channelGrids !== void 0) {
                a(r.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [h, m] of Object.entries(r.channelGrids)) {
                    if (a(m, ["axes", "cells"]), !Array.isArray(m.axes) || m.axes.length > 8 || !Array.isArray(m.cells))
                        throw new RangeError("Native channel grid");
                    let u = 1;
                    const p = new Set;
                    for (const b of m.axes) {
                        a(b, ["parameterId", "keys"]);
                        const v = e.parameters.find(I => I.id === b.parameterId);
                        if (!v || p.has(b.parameterId) || !Array.isArray(b.keys) || !b.keys.length || b.keys.some((I, A) => typeof I != "number" || !Number.isFinite(Math.fround(I)) || I < v.min || I > v.max || Math.fround(I) < v.min || Math.fround(I) > v.max || A > 0 && Math.fround(I) <= Math.fround(b.keys[A - 1])))
                            throw new RangeError("Native channel axis");
                        if (p.add(b.parameterId), u *= b.keys.length, !Number.isSafeInteger(u) || u > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (n += u, n > 262144 || m.cells.length > u)
                        throw new RangeError("Native channel global budget");
                    const y = new Set, w = b => typeof b == "number" && Number.isFinite(b) && b >= 0 && b <= 1;
                    for (const b of m.cells) {
                        if (a(b, ["coordinate", "form"]), !Array.isArray(b.coordinate) || b.coordinate.length !== m.axes.length || b.coordinate.some((v, I) => !Number.isInteger(v) || v < 0 || v >= m.axes[I].keys.length) || y.has(b.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (y.add(b.coordinate.join(",")), h === "reflectX" || h === "reflectY") {
                            if (a(b.form, ["kind", "flag"]), b.form.kind !== "Flag" || typeof b.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (h === "opacity") {
                            if (a(b.form, ["kind", "value"]), b.form.kind !== "Scalar" || !w(b.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (a(b.form, ["kind", "color"]), b.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (a(b.form.color, ["red", "green", "blue"]), !Object.values(b.form.color).every(w))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (a(r.grid, ["axes", "cells"]), !Array.isArray(r.grid.axes) || !Array.isArray(r.grid.cells) || r.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let c = 1;
            const f = new Set;
            for (const h of r.grid.axes) {
                a(h, ["parameterId", "keys"]);
                const m = e.parameters.find(u => u.id === h.parameterId);
                if (!m || f.has(h.parameterId) || !Array.isArray(h.keys) || !h.keys.length || h.keys.some((u, p) => !Number.isFinite(u) || u < m.min || u > m.max || p > 0 && u <= h.keys[p - 1]))
                    throw new RangeError("Native axis");
                f.add(h.parameterId), c *= h.keys.length;
            }
            if (!Number.isSafeInteger(c) || c > 65536 || c !== r.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const g = new Set;
            for (const h of r.grid.cells) {
                if (a(h, ["coordinate", "form"]), !Array.isArray(h.coordinate) || h.coordinate.length !== r.grid.axes.length || h.coordinate.some((u, p) => !Number.isInteger(u) || u < 0 || u >= r.grid.axes[p].keys.length) || g.has(h.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                g.add(h.coordinate.join(",")), a(h.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const m = h.form;
                for (const u of ["angleDegrees", "scale", "opacity"])
                    if (m[u] !== void 0 && (!Number.isFinite(m[u]) || u === "opacity" && (m[u] < 0 || m[u] > 1)))
                        throw new RangeError("Native scalar");
                for (const u of ["reflectX", "reflectY"])
                    if (m[u] !== void 0 && typeof m[u] != "boolean")
                        throw new RangeError("Native flag");
                for (const [u, p] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", r.type === "warp" ? 2 * (r.rows + 1) * (r.columns + 1) : 0]]) {
                    const y = m[u];
                    if (y !== void 0 && (!Array.isArray(y) || y.length !== p || y.some(w => !Number.isFinite(w))))
                        throw new RangeError("Native vector");
                    if ((u === "multiplyColor" || u === "screenColor") && y?.some(w => w < 0 || w > 1))
                        throw new RangeError("Native color range");
                    n += y?.length ?? 0;
                }
                if (r.type === "warp" && !m.controlPoints)
                    throw new RangeError("Missing native control points");
                if (n > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const r of o.deformers) {
            if (r.blendShapes === void 0)
                continue;
            if (!Array.isArray(r.blendShapes) || r.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const c = new Set;
            for (const f of r.blendShapes) {
                if (a(f, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(h => h.id === f.parameterId) || typeof f.id != "string" || !f.id || c.has(f.id) || !Array.isArray(f.keys) || !Array.isArray(f.forms) || f.keys.length > 64 || f.keys.length !== f.forms.length || !Number.isInteger(f.neutralIndex) || f.neutralIndex < 0 || f.neutralIndex >= f.keys.length || f.keys[f.neutralIndex] !== 0 || f.keys.some((h, m) => !Number.isFinite(h) || m > 0 && h <= f.keys[m - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (c.add(f.id), f.forms[f.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const h of f.forms) {
                    if (h === null)
                        continue;
                    const m = { ...r, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: h }] } };
                    delete m.blendShapes, He({ ...e, authoring: { ...e.authoring, nativeCascade: { ...o, deformers: [{ ...m, parentId: null }], bindings: [] } } });
                }
                if (f.limits !== void 0) {
                    if (!Array.isArray(f.limits) || f.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const h of f.limits) {
                        if (a(h, ["parameterId", "points"]), !e.parameters.some(m => m.id === h.parameterId) || !Array.isArray(h.points) || !h.points.length || h.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let m = 0; m < h.points.length; m++) {
                            const u = h.points[m];
                            if (a(u, ["value", "weight"]), !Number.isFinite(u.value) || !Number.isFinite(u.weight) || u.weight < 0 || u.weight > 1 || m > 0 && u.value <= h.points[m - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const i = new Set, d = new Set, t = r => {
            if (d.has(r))
                return;
            const c = o.deformers.find(f => f.id === r);
            if (!c)
                throw new RangeError("Missing native parent");
            if (i.has(r))
                throw new RangeError("Native cascade cycle");
            i.add(r), c.parentId !== null && t(c.parentId), i.delete(r), d.add(r);
        };
        for (const r of o.deformers)
            t(r.id);
        const s = new Set;
        for (const r of o.bindings) {
            a(r, ["meshId", "parentId"]);
            const c = e.meshes.find(f => f.id === r.meshId);
            if (!c || s.has(r.meshId) || r.parentId !== null && !l.has(r.parentId))
                throw new RangeError("Native binding");
            if (s.add(r.meshId), c.parentId !== null || e.authoring?.skins?.some(f => f.meshId === c.id) || e.authoring?.bones.some(f => f.drawableIds.includes(c.id)) || e.authoring?.warps?.some(f => f.meshIds.includes(c.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function Ue(e) {
        const o = e.authoring;
        if (!o)
            return;
        const a = new Set, l = r => {
            if (typeof r != "string" || !r || r.length > 64 || a.has(r))
                throw new RangeError("Invalid deformation id");
            a.add(r);
        }, n = (r, c) => {
            if (Object.keys(r).sort().join("|") !== c.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, i = o.warps ?? [], d = o.glues ?? [], t = o.swings ?? [], s = o.modelPresets ?? [];
        if (![i, d, t, s].every(r => Array.isArray(r) && r.length <= 128))
            throw new RangeError("Deformation budget");
        for (const r of i) {
            if (l(r.id), n(r, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(r.cols) || !Number.isInteger(r.rows) || r.cols < 1 || r.rows < 1 || r.cols > 32 || r.rows > 32 || typeof r.bilinear != "boolean" || !Array.isArray(r.bounds) || r.bounds.length !== 4 || r.bounds.some(f => !Number.isFinite(f)) || r.bounds[2] <= 0 || r.bounds[3] <= 0 || !Array.isArray(r.meshIds) || !r.meshIds.length || new Set(r.meshIds).size !== r.meshIds.length || r.meshIds.some(f => !e.meshes.some(g => g.id === f)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(r.axes) || r.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (r.axes.some(f => !f || !Array.isArray(f.keys) || Object.keys(f).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const c = G(r.axes);
            if (c.cellCount > 256 || r.axes.some(f => !e.parameters.some(g => g.id === f.parameterId && f.keys.every(h => h >= g.min && h <= g.max))) || !Array.isArray(r.forms) || r.forms.length !== c.cellCount || r.forms.some(f => !Array.isArray(f) || f.length !== (r.cols + 1) * (r.rows + 1) * 2 || f.some(g => !Number.isFinite(g))))
                throw new RangeError("Invalid warp forms");
        }
        for (const r of i) {
            if (r.parentId !== null && typeof r.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const c = new Set([r.id]);
            let f = r.parentId;
            for (; f !== null;) {
                const g = i.find(h => h.id === f);
                if (!g || c.has(f) || r.meshIds.some(h => !g.meshIds.includes(h)))
                    throw new RangeError("Invalid warp hierarchy");
                if (c.size >= 32)
                    throw new RangeError("Warp nesting budget");
                c.add(f), f = g.parentId;
            }
        }
        for (const r of e.meshes) {
            const c = i.filter(f => f.meshIds.includes(r.id));
            if (c.filter(f => !c.some(g => g.parentId === f.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const r of d) {
            l(r.id), n(r, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const c = e.meshes.find(h => h.id === r.meshA), f = e.meshes.find(h => h.id === r.meshB);
            if (!c || !f || c === f || !Number.isFinite(r.intensity) || r.intensity < 0 || r.intensity > 1 || !Array.isArray(r.pairs) || !r.pairs.length || r.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const g = new Set;
            for (const h of r.pairs) {
                if (n(h, ["a", "b", "weightA", "weightB"]), !Number.isInteger(h.a) || !Number.isInteger(h.b) || h.a < 0 || h.b < 0 || h.a >= c.forms[0].length / 2 || h.b >= f.forms[0].length / 2 || ![h.weightA, h.weightB].every(m => Number.isFinite(m) && m >= 0 && m <= 1) || g.has(`${h.a}:${h.b}`))
                    throw new RangeError("Invalid glue pair");
                g.add(`${h.a}:${h.b}`);
            }
        }
        for (const r of t) {
            if (l(r.id), r.authorGroup !== void 0 && (typeof r.authorGroup != "string" || !r.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (n(r, ["id", "warpId", "parameterId", "amplitude", "axis", ...r.swingNative ? ["swingNative"] : [], ...r.swingAuthor ? ["swingAuthor"] : [], ...r.authorGroup !== void 0 ? ["authorGroup"] : []]), !i.some(c => c.id === r.warpId) || !e.parameters.some(c => c.id === r.parameterId && c.min < c.max) || !Number.isFinite(r.amplitude) || Math.abs(r.amplitude) > 10 || !["x", "y"].includes(r.axis))
                throw new RangeError("Invalid swing");
        }
        for (const r of t) {
            if (r.swingAuthor !== void 0) {
                const g = r.swingAuthor;
                if (!g || typeof g != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(g.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: h, ...m } = r;
                if (Ue({ ...e, authoring: { ...o, swings: [{ ...m, swingNative: { ...r.swingNative, shape: { ...g, fulcrum: g.fulcrum === "AUTO" ? "TOP" : g.fulcrum } } }] } }), !r.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!r.swingNative)
                continue;
            const c = r.swingNative;
            n(c, ["shape", "parameterIds", "scale"]);
            const f = c.shape;
            if (n(f, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), n(f.placement, ["tilt", "x", "y"]), f.version !== 1 || !["LATERAL", "VERTICAL"].includes(f.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(f.fulcrum) || typeof f.flip != "boolean" || !Number.isInteger(f.segments) || f.segments < 1 || f.segments > 3 || ![f.magnitude, f.lift, f.softness, f.zoom, f.parallel].every(g => Number.isFinite(g) && g >= 0 && g <= 1) || !Object.values(f.placement).every(g => Number.isFinite(g)) || Math.abs(f.placement.tilt) > 75 || Math.abs(f.placement.x) > 1 || Math.abs(f.placement.y) > 1 || !Array.isArray(c.parameterIds) || c.parameterIds.length !== f.segments || !c.parameterIds.every(g => e.parameters.some(h => h.id === g && h.min < h.max)) || !Array.isArray(c.scale) || c.scale.length !== 2 || !c.scale.every(g => Number.isFinite(g) && g > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const r of s) {
            if (l(r.id), n(r, ["id", "name", "parameters"]), typeof r.name != "string" || !r.name || r.name.length > 120 || !r.parameters || typeof r.parameters != "object" || Array.isArray(r.parameters) || Object.keys(r.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [c, f] of Object.entries(r.parameters)) {
                const g = e.parameters.find(h => h.id === c);
                if (!g || !Number.isFinite(f) || f < g.min || f > g.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function an(e) {
        const o = e.authoring?.parameterSprings;
        if (o === void 0)
            return;
        if (!Array.isArray(o) || o.length > 32)
            throw new RangeError("Spring budget");
        const a = new Set, l = new Set;
        for (const n of o) {
            if (!n || typeof n != "object" || Object.keys(n).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof n.id != "string" || !n.id || n.id.length > 64 || a.has(n.id) || l.has(n.output) || !e.parameters.some(i => i.id === n.input) || !e.parameters.some(i => i.id === n.output) || n.input === n.output || !Number.isFinite(n.stiffness) || n.stiffness < .01 || n.stiffness > 400 || !Number.isFinite(n.damping) || n.damping < 0 || n.damping > 40 || !Number.isFinite(n.gain) || Math.abs(n.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            a.add(n.id), l.add(n.output);
        }
        if (o.some(n => l.has(n.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const sn = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function ln(e) {
        const o = e.authoring?.vertexGroups;
        if (o === void 0)
            return;
        if (!Array.isArray(o) || o.length > 1024)
            throw new RangeError("Vertex group budget");
        const a = new Set;
        let l = 0;
        for (const n of o) {
            if (!n || Object.keys(n).some(t => !["meshId", "name", "kind", "weights"].includes(t)) || typeof n.name != "string" || !n.name.trim() || n.name.length > 256 || !sn.includes(n.kind))
                throw new RangeError("Invalid vertex group");
            const i = e.meshes.find(t => t.id === n.meshId), d = JSON.stringify([n.meshId, n.name]);
            if (!i || a.has(d) || !Array.isArray(n.weights) || n.weights.length !== i.forms[0].length / 2 || n.weights.some(t => typeof t != "number" || !Number.isFinite(t) || t < 0 || t > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (a.add(d), l += n.weights.length, l > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function dn(e, o) {
        const a = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(d => !i.includes(d)))
                throw new RangeError("Invalid expression fields");
        };
        if (a(e, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof e.id != "string" || !e.id.length || e.id.length > 256 || typeof e.name != "string" || !e.name.length || e.name.length > 256 || ![e.fadeIn, e.fadeOut].every(n => Number.isFinite(n) && n >= 0) || !Array.isArray(e.parameters) || e.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const l = new Set;
        for (const n of e.parameters) {
            if (a(n, ["parameterId", "value", "blend"]), l.has(n.parameterId) || !o.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.value) || !["Add", "Multiply", "Overwrite"].includes(n.blend))
                throw new RangeError("Invalid expression parameter");
            l.add(n.parameterId);
        }
    }
    function cn(e) {
        const o = e.authoring?.expressions ?? [];
        if (!Array.isArray(o) || o.length > 128)
            throw new RangeError("Expression budget");
        const a = new Set;
        for (const l of o) {
            if (dn(l, e), a.has(l.id))
                throw new RangeError("Duplicate expression");
            a.add(l.id);
        }
    }
    function fn(e) {
        const o = e.authoring?.motions ?? [];
        if (!Array.isArray(o) || o.length > 128)
            throw new RangeError("Motion budget");
        const a = new Set;
        let l = 0;
        const n = (i, d) => {
            if (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const i of o) {
            if (n(i, ["id", "name", "duration", "loop", "curves", ...i.fps !== void 0 ? ["fps"] : [], ...i.events !== void 0 ? ["events"] : [], ...i.fadeIn !== void 0 ? ["fadeIn"] : [], ...i.fadeOut !== void 0 ? ["fadeOut"] : []]), i.fps !== void 0 && (!Number.isFinite(i.fps) || i.fps < 1 || i.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const t of [i.fadeIn, i.fadeOut])
                if (t !== void 0 && (!Number.isFinite(t) || t < 0 || t > 3600))
                    throw new RangeError("Invalid fade");
            if (i.events !== void 0) {
                if (!Array.isArray(i.events) || i.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let t = -1, s = 0;
                for (const r of i.events) {
                    if (n(r, ["time", "value"]), !Number.isFinite(r.time) || r.time < 0 || r.time > i.duration || r.time < t || typeof r.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (t = r.time, s += new TextEncoder().encode(r.value).length, s > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof i.id != "string" || !i.id || i.id.length > 240 || a.has(i.id) || typeof i.name != "string" || !i.name || !Number.isFinite(i.duration) || i.duration <= 0 || i.duration > 3600 || typeof i.loop != "boolean" || !Array.isArray(i.curves) || i.curves.length > 256)
                throw new RangeError("Invalid motion");
            a.add(i.id);
            const d = new Set;
            for (const t of i.curves) {
                n(t, ["parameterId", "keys", ...t.fadeIn !== void 0 ? ["fadeIn"] : [], ...t.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const c of [t.fadeIn, t.fadeOut])
                    if (c !== void 0 && (!Number.isFinite(c) || c < -1 || c > 3600))
                        throw new RangeError("Invalid curve fade");
                const s = e.parameters.find(c => c.id === t.parameterId);
                if (!s || d.has(t.parameterId) || !Array.isArray(t.keys) || !t.keys.length || t.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                d.add(t.parameterId);
                let r = -1;
                for (const c of t.keys) {
                    if (n(c, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++l > 65536 || !Number.isFinite(c.time) || c.time < 0 || c.time > i.duration || c.time <= r || !Number.isFinite(c.value) || c.value < s.min || c.value > s.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(c.interpolation))
                        throw new RangeError("Invalid motion key");
                    r = c.time;
                    for (const f of [c.outHandle, c.inHandle])
                        if (!Array.isArray(f) || f.length !== 2 || !f.every(Number.isFinite) || f[0] < 0 || f[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function gn(e) {
        const o = e.authoring?.masks ?? [];
        if (!Array.isArray(o) || o.length > 256)
            throw new RangeError("Mask budget");
        const a = new Set;
        for (const d of o) {
            if (!d || Object.keys(d).sort().join("|") !== "culling|invert|maskedBy|meshId" || a.has(d.meshId) || !e.meshes.some(t => t.id === d.meshId) || !Array.isArray(d.maskedBy) || d.maskedBy.length > 64 || new Set(d.maskedBy).size !== d.maskedBy.length || typeof d.invert != "boolean" || typeof d.culling != "boolean")
                throw new RangeError("Invalid mask");
            a.add(d.meshId);
            for (const t of d.maskedBy)
                if (t === d.meshId || !e.meshes.some(s => s.id === t))
                    throw new RangeError("Invalid mask reference");
        }
        const l = new Map(o.map(d => [d.meshId, d])), n = new Map;
        function i(d, t) {
            if (t.has(d))
                throw new RangeError("Cyclic masks");
            const s = n.get(d);
            if (s !== void 0)
                return s;
            t.add(d);
            let r = 0;
            for (const c of l.get(d)?.maskedBy ?? [])
                r = Math.max(r, 1 + i(c, t));
            if (t.delete(d), r > 8)
                throw new RangeError("Mask nesting budget");
            return n.set(d, r), r;
        }
        for (const d of o)
            i(d.meshId, new Set);
    }
    function hn(e) {
        const o = e.authoring;
        if (!o)
            return;
        const a = o.chains ?? [], l = o.skins ?? [], n = o.poses ?? [];
        if (!Array.isArray(a) || !Array.isArray(l) || !Array.isArray(n) || a.length > 256 || l.length > 256 || n.length > 128)
            throw new RangeError("Skeleton collection budget");
        const i = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...o.bones, ...o.layers].map(r => r.id)), d = r => {
            if (typeof r != "string" || !r || r.length > 240 || i.has(r))
                throw new RangeError("Skeleton duplicate ID");
            i.add(r);
        }, t = (r, c) => {
            if (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).sort().join("|") !== c.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const r of a) {
            if (t(r, ["id", "name", "boneIds", "bend"]), d(r.id), typeof r.name != "string" || !Array.isArray(r.boneIds) || r.boneIds.length < 2 || r.boneIds.length > 32 || ![1, -1].includes(r.bend) || new Set(r.boneIds).size !== r.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let c = 0; c < r.boneIds.length; c++) {
                const f = o.bones.find(g => g.id === r.boneIds[c]);
                if (!f)
                    throw new RangeError("Missing chain bone");
                if (c) {
                    const g = o.bones.find(h => h.id === r.boneIds[c - 1]);
                    if (f.parentId !== g.id || Math.hypot(f.head[0] - g.tail[0], f.head[1] - g.tail[1]) > 1e-5)
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(r.boneIds.map(c => o.bones.find(f => f.id === c).parameterId)).size !== r.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const s = new Set;
        for (const r of l) {
            if (t(r, r.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), r.mode !== void 0 && !["linear", "joint-angle"].includes(r.mode))
                throw new RangeError("Unknown skin mode");
            const c = e.meshes.find(f => f.id === r.meshId);
            if (!c || s.has(r.meshId) || !Array.isArray(r.vertices) || r.vertices.length !== c.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (s.add(r.meshId), o.bones.some(f => f.drawableIds.includes(r.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const f of r.vertices) {
                if (!Array.isArray(f) || f.length > 4)
                    throw new RangeError("At most four influences");
                const g = new Set;
                let h = 0;
                for (const m of f) {
                    if (t(m, ["boneId", "weight"]), !o.bones.some(u => u.id === m.boneId) || g.has(m.boneId) || !Number.isFinite(m.weight) || m.weight <= 0 || m.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    g.add(m.boneId), h += m.weight;
                }
                if (r.mode === "joint-angle" && f.length > 1 && (f.length !== 2 || o.bones.find(m => m.id === f[1].boneId)?.parentId !== f[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (f.length && Math.abs(h - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const r of n) {
            if (t(r, ["id", "name", "values"]), d(r.id), typeof r.name != "string" || !r.values || typeof r.values != "object" || Array.isArray(r.values) || Object.keys(r.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [c, f] of Object.entries(r.values)) {
                const g = o.bones.find(m => m.id === c), h = e.parameters.find(m => m.id === g?.parameterId);
                if (!g || !h || typeof f != "number" || !Number.isFinite(f) || f < h.min || f > h.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function mn(e) {
        const o = e.authoring;
        if (!o)
            return;
        if (o.bezierWarps !== void 0) {
            if (!Array.isArray(o.bezierWarps) || o.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const s = new Set;
            for (const r of o.bezierWarps) {
                const c = r.state, f = o.nativeCascade?.deformers.find(h => h.id === r.id), g = `${r.id}:${r.blendId ?? "base"}:${r.cell}`;
                if (!f || f.type !== "warp" || !Number.isInteger(r.cell) || !(r.blendId ? f.blendShapes?.find(h => h.id === r.blendId)?.forms[r.cell] : f.grid.cells[r.cell]) || s.has(g) || !c || ![c.rows, c.columns].every(h => Number.isInteger(h) && h >= 1 && h <= 16) || !Array.isArray(c.anchors) || c.anchors.length !== (c.rows + 1) * (c.columns + 1) || !c.handles)
                    throw new RangeError("Invalid Bezier record");
                if (c.residual && c.residual.some(h => !Number.isFinite(h)))
                    throw new RangeError("Invalid Bezier residual");
                s.add(g);
                for (const h of [...c.anchors, ...Object.values(c.handles)])
                    if (!Array.isArray(h) || h.length !== 2 || h.some(m => !Number.isFinite(m)))
                        throw new RangeError("Invalid Bezier point");
                for (let h = 0; h <= c.rows; h++)
                    for (let m = 0; m <= c.columns; m++)
                        for (const u of ["left", "right", "top", "bottom"])
                            if (!c.handles[`${h}:${m}:${u}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (ln(e), o.skeletonCalibration && Xr(o.skeletonCalibration), o.skeletonEnabled !== void 0 && typeof o.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const a = (s, r, c = []) => {
            if (!s || typeof s != "object" || Array.isArray(s) || r.some(f => !(f in s)) || Object.keys(s).some(f => ![...r, ...c].includes(f)))
                throw new RangeError("Invalid authoring fields");
        };
        if (a(o, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), tn(o.regeneration), o.generation !== void 0 && rn(o.generation, o.layers), He(e), an(e), Ue(e), Kr(e), a(o.canvas, ["width", "height"]), !Array.isArray(o.layers) || !Array.isArray(o.bones))
            throw new RangeError("Authoring arrays required");
        for (const s of o.layers)
            a(s, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const s of o.layers)
            s.classificationOverride !== void 0 && We(s.classificationOverride), s.tags !== void 0 && Zr(s.tags);
        for (const s of o.bones) {
            if (a(s, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), s.deformerId !== void 0 && (typeof s.deformerId != "string" || !o.nativeCascade?.deformers.some(r => r.id === s.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (s.role !== void 0 && (typeof s.role != "string" || !s.role))
                throw new RangeError("Invalid bone role");
            if (s.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(s.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(s.drawableIds) || s.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(o.canvas.width) || !Number.isInteger(o.canvas.height) || o.canvas.width < 1 || o.canvas.height < 1 || o.canvas.width * o.canvas.height > 16777216 || o.layers.length > 256 || o.bones.length > 256)
            throw new RangeError("Authoring budget");
        const l = new Set, n = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(s => s.id)), i = s => {
            if (typeof s != "string" || !s || s.length > 240 || n.has(s))
                throw new RangeError("Authoring duplicate ID");
            n.add(s);
        };
        function d(s) {
            const r = new Map(s.map(c => [c.id, c]));
            for (const c of s) {
                const f = new Set([c.id]);
                let g = c.parentId;
                for (; g !== null;) {
                    if (f.has(g) || !r.has(g))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    f.add(g), g = r.get(g).parentId;
                }
            }
        }
        for (const s of o.layers) {
            if (i(s.id), s.meshId) {
                if (l.has(s.meshId))
                    throw new RangeError("Duplicate layer mesh");
                l.add(s.meshId);
            }
            if (typeof s.name != "string" || typeof s.visible != "boolean" || !["group", "raster"].includes(s.kind) || !Number.isFinite(s.opacity) || s.opacity < 0 || s.opacity > 1 || s.bounds.length !== 4 || !s.bounds.every(Number.isFinite) || s.bounds[2] < s.bounds[0] || s.bounds[3] < s.bounds[1])
                throw new RangeError("Invalid source layer");
            if (s.parentId !== null && !o.layers.some(r => r.id === s.parentId && r.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (s.textureId && !e.textures?.some(r => r.id === s.textureId) || s.meshId && !e.meshes.some(r => r.id === s.meshId))
                throw new RangeError("Missing layer resource");
        }
        hn(e), Vr(e), on(e), nr(e), Jr(e), gn(e), cn(e), fn(e), d(o.layers), d(o.bones);
        const t = new Set;
        for (const s of o.bones) {
            if (s.ikTarget && (Object.keys(s.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(s.ikTarget.x) || !Number.isFinite(s.ikTarget.y) || typeof s.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (s.ik && (Object.keys(s.ik).some(c => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(c)) || !Number.isInteger(s.ik.chainLength) || s.ik.chainLength < 1 || s.ik.chainLength > 32 || !Number.isInteger(s.ik.iterations) || s.ik.iterations < 1 || s.ik.iterations > 256 || !Number.isFinite(s.ik.tolerance) || s.ik.tolerance < 1e-8 || s.ik.tolerance > 1 || ![-1, 0, 1].includes(s.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            i(s.id);
            const r = e.parameters.find(c => c.id === s.parameterId);
            if (!r || r.min < s.minAngle || r.max > s.maxAngle || typeof s.name != "string" || s.head.length !== 2 || s.tail.length !== 2 || ![...s.head, ...s.tail, s.minAngle, s.maxAngle, s.direction].every(c => Number.isFinite(Math.fround(c))) || s.minAngle >= s.maxAngle || Math.hypot(s.tail[0] - s.head[0], s.tail[1] - s.head[1]) < 1e-8 || Math.abs(s.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const c of s.drawableIds) {
                if (t.has(c) || !e.meshes.some(f => f.id === c))
                    throw new RangeError("Invalid or duplicate bone binding");
                t.add(c);
            }
        }
    }
    function Re(e) {
        if (Ur(e), e.materialLibrary !== void 0 && ze(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && ze(e.materialLibrary), mn(e), $r(e), Yr(e), e.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const o = new Set, a = new Map, l = t => {
            if (typeof t != "string" || !t || t.length > 256 || o.has(t))
                throw new RangeError("Duplicate/empty ID");
            o.add(t);
        };
        for (const t of e.parameters) {
            if (l(t.id), t.kind !== void 0 && !["normal", "blend_shape"].includes(t.kind))
                throw new RangeError("Invalid parameter kind");
            if (t.repeat !== void 0 && typeof t.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (t.kind === "blend_shape" && (e.meshes.some(s => s.grid.axes.some(r => r.parameterId === t.id)) || e.rotations.some(s => s.angleParameterId === t.id) || e.authoring?.bones.some(s => s.parameterId === t.id) || e.authoring?.appearanceForms?.some(s => s.axes.some(r => r.parameterId === t.id)) || e.authoring?.partForms?.some(s => s.axes.some(r => r.parameterId === t.id)) || e.p1Effects?.physics?.input === t.id || e.p1Effects?.physics?.output === t.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (t.name !== void 0 && (typeof t.name != "string" || !t.name.trim() || t.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![t.min, t.max, t.defaultValue].every(s => Number.isFinite(Math.fround(s))) || t.min >= t.max || t.defaultValue < t.min || t.defaultValue > t.max)
                throw new RangeError("Invalid parameter range");
            a.set(t.id, t);
        }
        const n = new Map;
        for (const t of e.textures ?? []) {
            if (l(t.id), !Number.isInteger(t.width) || !Number.isInteger(t.height) || t.width < 1 || t.height < 1 || t.width * t.height > 2048 * 2048 || t.rgba.length !== t.width * t.height * 4)
                throw new RangeError("Invalid texture");
            n.set(t.id, t);
        }
        if (e.p1Effects) {
            const t = e.p1Effects.maskRect;
            if (t && (!Array.isArray(t) || t.length !== 4 || t.some(r => !Number.isFinite(r)) || t[0] >= t[2] || t[1] >= t[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const s = e.p1Effects.physics;
            if (s && (!a.has(s.input) || !a.has(s.output) || s.input === s.output))
                throw new RangeError("Invalid physics references");
        }
        const i = new Map(e.rotations.map(t => [t.id, t]));
        for (const t of e.rotations)
            if (l(t.id), typeof t.transform.flipX != "boolean" || typeof t.transform.flipY != "boolean" || t.angleParameterId !== null && !a.has(t.angleParameterId) || t.angleParameterId === null && t.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(t.degreesPerUnit)) || ![t.transform.angleDegrees, t.transform.scale, t.transform.ox, t.transform.oy].every(s => Number.isFinite(Math.fround(s))))
                throw new RangeError("Invalid rotation reference/value");
        const d = t => {
            const s = new Set;
            for (; t !== null;) {
                if (s.has(t))
                    throw new RangeError("Cyclic parent");
                s.add(t);
                const r = i.get(t);
                if (!r)
                    throw new RangeError("Missing parent");
                t = r.parentId;
            }
        };
        for (const t of e.rotations)
            d(t.id);
        for (const t of e.meshes) {
            l(t.id), d(t.parentId);
            let s = 1;
            const r = new Set;
            for (const f of t.grid.axes) {
                if (!a.has(f.parameterId) || r.has(f.parameterId) || !f.keys.length)
                    throw new RangeError("Invalid grid axis");
                r.add(f.parameterId);
                for (let g = 0; g < f.keys.length; g++)
                    if (!Number.isFinite(f.keys[g]) || g > 0 && f.keys[g] <= f.keys[g - 1])
                        throw new RangeError("Invalid keys");
                s *= f.keys.length;
            }
            if (s !== t.grid.cellCount || s > 1e6 || t.forms.length !== s)
                throw new RangeError("Invalid grid size");
            const c = t.forms[0]?.length ?? 0;
            if (c !== 0 && c < 6 || c > 131072 || c % 2 || t.forms.some(f => f.length !== c || f.some(g => !Number.isFinite(g))))
                throw new RangeError("Invalid forms");
            if (t.textureId !== void 0 && (!n.has(t.textureId) || !t.uvs || t.uvs.length !== c || t.uvs.some(f => !Number.isFinite(f))))
                throw new RangeError("Invalid texture reference/UV");
            if (t.textureId === void 0 && t.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!t.indices.length && c !== 0 || t.indices.length > 196608 || t.indices.length % 3 || t.indices.some(f => f >= c / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function Ye(e, o) {
        Re(e);
        const a = {};
        for (const t of e.parameters) {
            const s = o[t.id] ?? t.defaultValue;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid parameter input");
            a[t.id] = Math.fround(Math.min(t.max, Math.max(t.min, s)));
        }
        const l = Wr(e, a), n = new Map(e.rotations.map(t => [t.id, t])), i = [...e.meshes].sort((t, s) => Ve(e, t.id, a).drawOrder - Ve(e, s.id, a).drawOrder).flatMap(t => {
            const s = $(e, { kind: "mesh", id: t.id })?.positions, r = s ? Float32Array.from(s) : re(t.grid, t.forms, a);
            if (!r)
                return [];
            const c = oe(e, { kind: "mesh", id: t.id }, a).positions;
            if (c)
                for (let u = 0; u < r.length; u++)
                    r[u] = r[u] + c[u];
            const f = [];
            let g = t.parentId;
            for (; g !== null;) {
                const u = n.get(g);
                f.push(Le({ ...u.transform, angleDegrees: Math.fround(u.transform.angleDegrees + Math.fround((u.angleParameterId === null ? 0 : a[u.angleParameterId]) * u.degreesPerUnit)) })), g = u.parentId;
            }
            let h = se;
            for (const u of f)
                h = he([u.c12, u.c14, u.c15, u.c13, u.ox, u.oy], h);
            const m = [];
            for (let u = 0; u < r.length; u += 2) {
                const p = he(Hr(e, t.id, u / 2, l, a), h);
                m.push(p);
                const y = zr(p, r[u], r[u + 1]);
                r[u] = y[0], r[u + 1] = y[1];
            }
            if (r.some(u => !Number.isFinite(u)))
                throw new RangeError("Deformation overflow");
            return [{ id: t.id, positions: r, indices: t.indices, chain: f, vertexTransforms: m }];
        }), d = Tr(e, a);
        for (const t of i) {
            const s = d.find(r => r.id === t.id);
            s && (t.positions = s.positions);
        }
        return Lr(e, i, a), i;
    }
    function $e(e, o, a) { const l = o[a] * 2, n = o[a + 1] * 2, i = o[a + 2] * 2; return (e[n] - e[l]) * (e[i + 1] - e[l + 1]) - (e[n + 1] - e[l + 1]) * (e[i] - e[l]); }
    function Xe(e, o, a) { return un(e, a)(o); }
    function un(e, o) {
        const a = e.length % 2 === 0 && e.every(Number.isFinite) && o.length % 3 === 0 && !Array.from(o).some(n => !Number.isInteger(n) || n < 0 || n >= e.length / 2), l = a ? Array.from({ length: o.length / 3 }, (n, i) => $e(e, o, i * 3)) : [];
        return n => {
            if (!a || n.length !== e.length || !n.every(Number.isFinite))
                return null;
            const i = { flippedTriangles: [], collapsedTriangles: [], degenerateTriangles: [], degenerateReferenceTriangles: [], minimumSignedAreaRatio: null, maximumSignedAreaRatio: null };
            for (let d = 0; d < o.length; d += 3) {
                const t = d / 3, s = l[t];
                if (Math.abs(s) < 1e-12) {
                    i.degenerateReferenceTriangles.push(t);
                    continue;
                }
                const r = $e(n, o, d), c = r / s;
                i.minimumSignedAreaRatio = Math.min(i.minimumSignedAreaRatio ?? c, c), i.maximumSignedAreaRatio = Math.max(i.maximumSignedAreaRatio ?? c, c), c < 0 && i.flippedTriangles.push(t), Math.abs(r) < 1e-12 || Math.abs(c) <= 1e-6 ? i.degenerateTriangles.push(t) : Math.abs(c) < .01 && i.collapsedTriangles.push(t);
            }
            return i;
        };
    }
    function pn(e) {
        const o = [], a = (n, i, d, t, s = "warning") => o.push({ code: n, severity: s, category: i, message: d, targets: [t], domain: n.split(".")[0], target: t, evidence: { message: d } });
        try {
            Re(e);
        }
        catch (n) {
            return a("document.invalid", "validity", String(n), "project", "error"), Ke(o, !1);
        }
        const l = e.authoring?.bones ?? [];
        for (const n of e.meshes) {
            const i = `mesh:${n.id}`, d = e.authoring?.skins?.find(s => s.meshId === n.id), t = l.some(s => s.drawableIds.includes(n.id));
            l.length && !d && !t && a("skeleton.unbound_mesh", "coverage", "Mesh has neither skin weights nor a rigid bone attachment.", i), d?.vertices.some(s => !s.some(r => r.weight > 0)) && a("skeleton.unweighted_vertices", "coverage", "Skin contains vertices without positive influence.", i);
            for (let s = 0; s < n.forms.length; s++) {
                const r = Xe(n.forms[0], n.forms[s], n.indices);
                r && (r.degenerateTriangles.length || r.collapsedTriangles.length || r.flippedTriangles.length) && a("geometry.authored_form", "quality", `Form ${s}: ${r.flippedTriangles.length} flipped, ${r.collapsedTriangles.length} collapsed, ${r.degenerateTriangles.length} degenerate triangles.`, i);
            }
        }
        return Ke(o, !0);
    }
    function Ke(e, o) { return { version: 1, domain: "model_quality", fence: "observation", decision: o ? e.length ? "accept_with_diagnostics" : "accept" : "reject_invalid_document", can_proceed: o, complete: !1, checks: ["structural_validity", "explicit_bone_coverage", "authored_mesh_triangles"], findings: e, summary: { total: e.length, errors: e.filter(a => a.severity === "error").length, warnings: e.filter(a => a.severity === "warning").length, info: e.filter(a => a.severity === "info").length }, valid: o, scope: "Structural validity, explicit bone coverage and authored mesh triangles only; no sampled pose, semantic skeleton spec or aesthetic verdict." }; }
    function wn(e) {
        const o = new Map, a = (n, i) => { let d = o.get(n); d || o.set(n, d = new Set), d.add(i); }, l = e.authoring;
        for (const n of e.meshes) {
            for (const s of n.grid.axes)
                a(s.parameterId, n.id);
            for (let s = n.parentId; s;) {
                const r = e.rotations.find(c => c.id === s);
                if (!r)
                    break;
                r.angleParameterId !== null && a(r.angleParameterId, n.id), s = r.parentId;
            }
            for (const s of l?.warps ?? [])
                if (s.meshIds.includes(n.id)) {
                    for (const r of s.axes)
                        a(r.parameterId, n.id);
                    for (const r of l?.swings ?? [])
                        if (r.warpId === s.id)
                            for (const c of r.swingNative?.parameterIds ?? [r.parameterId])
                                a(c, n.id);
                }
            const i = new Set, d = l?.skins?.find(s => s.meshId === n.id);
            for (const s of d?.vertices ?? [])
                for (const r of s)
                    r.weight > 0 && i.add(r.boneId);
            for (const s of l?.bones ?? [])
                if (!(!s.drawableIds.includes(n.id) && !i.has(s.id)))
                    for (let r = s; r; r = l?.bones.find(c => c.id === r?.parentId))
                        a(r.parameterId, n.id);
            const t = l?.nativeCascade;
            for (let s = t?.bindings.find(r => r.meshId === n.id)?.parentId; s;) {
                const r = t?.deformers.find(c => c.id === s);
                if (!r)
                    break;
                for (const c of r.grid.axes)
                    a(c.parameterId, n.id);
                s = r.parentId;
            }
            for (const s of l?.objectBlendShapes ?? [])
                s.target.kind === "mesh" && s.target.id === n.id && s.binding.forms.some(r => r?.positions) && a(s.binding.parameterId, n.id);
        }
        return o;
    }
    function* yn(e, o = "axes") {
        if (o !== "axes" && o !== "pairs")
            throw new RangeError("Invalid quality sampling mode");
        yield 0;
        const a = pn(e);
        if (!a.valid)
            return { ...a, sampling: { evaluated: 0, truncated: !1 } };
        const l = o === "pairs" ? 129 : 33, n = wn(e), i = e.parameters.map(m => ({ p: m, values: [...new Set([m.min, m.max])].filter(u => u !== m.defaultValue) })), d = [{}], t = i.filter(({ p: m }) => n.has(m.id)), s = i.filter(({ p: m }) => !n.has(m.id)), r = m => { d.length < l && d.push(m); }, c = m => {
            for (let u = 0; u < 2; u++)
                for (const { p, values: y } of m) {
                    const w = y[u];
                    w !== void 0 && r({ [p.id]: w });
                }
        };
        c(t);
        let f = 1 + i.reduce((m, u) => m + u.values.length, 0);
        if (o === "pairs") {
            const m = [], u = [];
            for (const [y, w] of i.entries())
                for (let b = y + 1; b < i.length; b++) {
                    const v = i[b];
                    if (f += w.values.length * v.values.length, !w.values.length || !v.values.length)
                        continue;
                    ([...n.get(w.p.id) ?? []].some(A => n.get(v.p.id)?.has(A)) ? m : u).push([w, v]);
                }
            const p = y => {
                for (let w = 0; w < 4 && d.length < l; w++)
                    for (const [b, v] of y) {
                        const I = b.values[w >> 1], A = v.values[w % 2];
                        I !== void 0 && A !== void 0 && r({ [b.p.id]: I, [v.p.id]: A });
                    }
            };
            p(m), c(s), p(u);
        }
        else
            c(s);
        const g = [...a.findings], h = new Map(Ye(e, {}).map(m => [m.id, m]));
        for (const [m, u] of d.entries()) {
            yield m / d.length;
            try {
                const p = new Map(Ye(e, u).map(y => [y.id, y]));
                for (const y of e.meshes) {
                    const w = p.get(y.id), b = h.get(y.id), v = w && b ? Xe(b.positions, w.positions, w.indices) : null, I = !w;
                    (I || v && (v.flippedTriangles.length || v.collapsedTriangles.length || v.degenerateTriangles.length)) && g.push({ code: I ? "geometry.pose_missing" : "geometry.pose_triangles", severity: "warning", category: "quality", domain: "geometry", target: `mesh:${y.id}`, targets: [`mesh:${y.id}`], message: `Sample ${m} has missing or degraded geometry.`, evidence: { pose: u, missing: I, triangles: v } });
                }
            }
            catch (p) {
                g.push({ code: "geometry.pose_evaluation_failed", severity: "warning", category: "coverage", domain: "geometry", target: "project", targets: ["project"], message: String(p), evidence: { pose: u } });
            }
        }
        return { ...a, findings: g, decision: g.length ? "accept_with_diagnostics" : "accept", summary: { total: g.length, errors: g.filter(m => m.severity === "error").length, warnings: g.filter(m => m.severity === "warning").length, info: g.filter(m => m.severity === "info").length }, checks: [...a.checks, "bounded_parameter_extrema", ...o === "pairs" ? ["bounded_parameter_pairs"] : []], sampling: { evaluated: d.length, truncated: f > l, requested: f, mode: o } };
    }
    async function bn(e, o, a) {
        const l = yn(e, o);
        let n = l.next();
        for (; !n.done;)
            a.signal.throwIfAborted(), a.progress(n.value, "Scanning parameter poses"), await new Promise(i => setTimeout(i, 0)), a.signal.throwIfAborted(), n = l.next();
        return n.value;
    }
    const me = self;
    me.onmessage = async ({ data: e }) => {
        try {
            const o = await bn(e.document, e.mode, { signal: new AbortController().signal, progress: (a, l) => me.postMessage({ type: "progress", value: a, message: l }) });
            me.postMessage({ type: "result", result: o });
        }
        catch (o) {
            me.postMessage({ type: "error", message: String(o) });
        }
    };
})();
