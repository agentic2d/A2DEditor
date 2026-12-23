(function () {
    "use strict";
    function Qe(e, r) {
        const a = r, l = e.length;
        if (l === 0)
            return { index: 0, fraction: 0 };
        const o = e[0];
        if (l === 1)
            return a > o - .001 && a < o + .001 ? { index: 0, fraction: 0 } : null;
        if (a < o - .001 || a >= e[l - 1] + .001)
            return null;
        if (a < o + .001)
            return { index: 0, fraction: 0 };
        let s = 1;
        for (; s < l && e[s] + .001 <= a;)
            s++;
        if (a <= e[s] - .001) {
            const d = e[s] - e[s - 1];
            return { index: s - 1, fraction: d >= .0015 ? (a - e[s - 1]) / d : 0 };
        }
        return { index: s, fraction: 0 };
    }
    function Sr(e, r) { const a = Qe(e, r); return !!a && a.fraction === 0 && Math.abs(e[a.index] - r) < .001; }
    function Ze(e, r, a, l) {
        const o = a[0] - r[0], s = a[1] - r[1], d = o * o + s * s, t = d < 1e-8 ? 0 : Math.max(0, Math.min(1, ((e[0] - r[0]) * o + (e[1] - r[1]) * s) / d)), i = e[0] - r[0] - o * t, n = e[1] - r[1] - s * t, f = i * i + n * n;
        if (f < 1e-6)
            return [0, 0];
        const c = l / Math.sqrt(f);
        return [i * c, n * c];
    }
    function Le(e, r, a, l, o, s, d = a, t, i = !0) {
        const n = e.length / 2, f = Array.from({ length: n }, () => new Set), c = new Set, h = (w, v) => (e[2 * v] - e[2 * w]) * (a[1] - e[2 * w + 1]) - (e[2 * v + 1] - e[2 * w + 1]) * (a[0] - e[2 * w]);
        t && t.forEach((w, v) => w.forEach(O => f[v].add(O)));
        for (let w = 0; w < r.length; w += 3) {
            const v = r[w], O = r[w + 1], j = r[w + 2];
            for (const [I, S] of [[v, O], [O, j], [j, v]])
                t || (f[I].add(S), f[S].add(I));
            const N = (e[2 * O] - e[2 * v]) * (e[2 * j + 1] - e[2 * v + 1]) - (e[2 * O + 1] - e[2 * v + 1]) * (e[2 * j] - e[2 * v]);
            if (!i || Math.abs(N) <= 1e-12)
                continue;
            const A = [h(v, O), h(O, j), h(j, v)];
            if (!(A.some(I => I < 0) && A.some(I => I > 0)))
                for (const I of [v, O, j])
                    c.add(I);
        }
        const m = w => { const v = a[0] - d[0], O = a[1] - d[1], j = v * v + O * O, N = j === 0 ? 0 : Math.max(0, Math.min(1, ((e[2 * w] - d[0]) * v + (e[2 * w + 1] - d[1]) * O) / j)); return Math.hypot(e[2 * w] - d[0] - N * v, e[2 * w + 1] - d[1] - N * O); };
        if (!c.size) {
            let w = 1 / 0, v = -1;
            for (let O = 0; O < n; O++) {
                const j = m(O);
                j < w && (w = j, v = O);
            }
            w <= l && c.add(v);
        }
        const u = new Float64Array(n).fill(1 / 0), g = [], p = w => {
            g.push(w);
            let v = g.length - 1;
            for (; v > 0;) {
                const O = v - 1 >> 1;
                if (g[O][0] <= w[0])
                    break;
                g[v] = g[O], v = O;
            }
            g[v] = w;
        }, y = () => {
            const w = g[0], v = g.pop();
            if (g.length) {
                let O = 0;
                for (; O * 2 + 1 < g.length;) {
                    let j = O * 2 + 1;
                    if (j + 1 < g.length && g[j + 1][0] < g[j][0] && j++, g[j][0] >= v[0])
                        break;
                    g[O] = g[j], O = j;
                }
                g[O] = v;
            }
            return w;
        }, E = (w, v) => { v < u[w] && (s ? v <= l : o(e[2 * w], e[2 * w + 1])) && (u[w] = v, p([v, w])); };
        for (const w of c)
            E(w, s ? m(w) : 0);
        for (; g.length;) {
            const [w, v] = y();
            if (!(w > u[v]))
                for (const O of f[v])
                    E(O, s ? w + Math.hypot(e[2 * O] - e[2 * v], e[2 * O + 1] - e[2 * v + 1]) : 0);
        }
        return u;
    }
    function Cr(e, r, a, l, o, s = r) {
        const d = e.reduce((c, h) => c + h.positions.length, 0);
        if (d / 2 > 65536)
            throw new RangeError("Brush surface vertex budget");
        const t = new Float32Array(d), i = [];
        let n = 0;
        for (const c of e) {
            t.set(c.positions, n);
            for (const h of c.indices)
                i.push(h + n / 2);
            n += c.positions.length;
        }
        const f = Le(t, Uint32Array.from(i), r, a, l, o, s);
        return n = 0, e.map(c => { const h = f.slice(n, n + c.positions.length / 2); return n += c.positions.length / 2, h; });
    }
    function ie(e, r, a) {
        const l = Math.max(0, Math.min(1, r));
        switch (e) {
            case "SMOOTH": return l * l * (3 - 2 * l);
            case "SPHERE": return Math.sqrt(l * (2 - l));
            case "ROOT": return Math.sqrt(l);
            case "INVERSE_SQUARE": return l * (2 - l);
            case "SHARP": return l * l;
            case "LINEAR": return l;
            case "CONSTANT": return l > 0 ? 1 : 0;
            case "RANDOM": {
                let o = Math.imul(a, -1640531527);
                return o ^= o >>> 16, o = Math.imul(o, 73244475), o ^= o >>> 16, l * (o >>> 8) / 16777216;
            }
            default: throw new RangeError("Unknown brush falloff");
        }
    }
    function Pr(e) {
        const r = e.rigPhysics;
        if (r === void 0)
            return;
        const a = (d, t) => {
            if (!d || typeof d != "object" || Array.isArray(d) || Object.keys(d).some(i => !t.includes(i)))
                throw new RangeError("Invalid physics fields");
        }, l = d => {
            if (typeof d != "number" || !Number.isFinite(d) || !Number.isFinite(Math.fround(d)) || Math.abs(d) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (a(r, ["version", "fps", "groups"]), r.version !== 1 || r.fps !== null && (!Number.isFinite(r.fps) || r.fps < 1 || r.fps > 240) || !Array.isArray(r.groups) || r.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const o = new Set, s = new Set(e.parameters.map(d => d.id));
        for (const d of r.groups) {
            if (a(d, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof d.id != "string" || !d.id.trim() || d.id.length > 256 || o.has(d.id) || typeof d.name != "string" || !d.name.trim() || d.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (o.add(d.id), !Array.isArray(d.segments) || d.segments.length < 1 || d.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const i of d.segments) {
                if (a(i, ["length", "mobility", "delay", "acceleration"]), Object.values(i).forEach(l), !(i.length > 0) || !(i.delay > 0) || i.mobility < 0 || i.mobility > 1 || i.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(i).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const t = d.normalization;
            if (a(t, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(t).forEach(l), Object.keys(t).length !== 6 || !(t.positionMin < t.positionMax) || t.positionDefault < t.positionMin || t.positionDefault > t.positionMax || !(t.angleMin < t.angleMax) || t.angleDefault < t.angleMin || t.angleDefault > t.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [i, n] of [[d.inputs, !1], [d.outputs, !0]]) {
                if (!Array.isArray(i) || i.length > 64)
                    throw new RangeError("Physics link budget");
                const f = new Set;
                for (const c of i) {
                    if (a(c, n ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !s.has(c.parameter) || f.has(c.parameter) || !Number.isFinite(c.weight) || c.weight < 0 || c.weight > 100 || !["x", "angle"].includes(c.type) || typeof c.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (f.add(c.parameter), n) {
                        const h = c;
                        if (!Number.isInteger(h.vertex) || h.vertex < 1 || h.vertex > d.segments.length || !Number.isFinite(h.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function jr(e) {
        const r = e.viewAssets;
        if (r) {
            if (Object.keys(r).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const a of [r.references, r.materials]) {
                if (!Array.isArray(a) || a.length > 256)
                    throw new RangeError("View asset budget");
                const l = new Set;
                for (const o of a) {
                    if (Object.keys(o).some(s => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(s)) || o.flipX !== void 0 && typeof o.flipX != "boolean" || o.flipY !== void 0 && typeof o.flipY != "boolean" || o.pins !== void 0 && (!Array.isArray(o.pins) || o.pins.length > 256 || o.pins.some(s => !s || typeof s != "object" || !Object.keys(s).length || Object.entries(s).some(([d, t]) => !e.parameters.some(i => i.id === d && t >= i.min && t <= i.max) || !Number.isFinite(t)))) || !o.id?.trim() || l.has(o.id) || !e.textures?.some(s => s.id === o.textureId) || !Number.isFinite(o.rotation) || !Number.isFinite(o.opacity) || o.opacity < 0 || o.opacity > 1 || !o.rect || Object.keys(o.rect).sort().join() !== "height,left,top,width" || !Object.values(o.rect).every(Number.isFinite) || o.rect.width <= 0 || o.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    l.add(o.id);
                }
            }
        }
    }
    function Fr(e) {
        const r = e.deformPaths ?? [];
        if (!Array.isArray(r) || r.length > 4096)
            throw new RangeError("Path budget");
        const a = new Set;
        for (const l of r) {
            const o = e.meshes.find(s => s.id === l.drawableId);
            if (!o || !l.id?.trim() || a.has(l.id) || Object.keys(l).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(l.width) || l.width < 0 || !Number.isFinite(l.hardness) || l.hardness < 0 || l.hardness > 100 || ![2, 3].includes(l.editLevel) || typeof l.closed != "boolean" || !Array.isArray(l.points) || l.points.length < (l.closed ? 3 : 2) || l.points.length > 128)
                throw new RangeError("Invalid deform path");
            a.add(l.id);
            for (const s of l.points) {
                if (Object.keys(s).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof s.corner != "boolean" || ![s.a, s.b, s.c].every(t => Number.isInteger(t) && t >= 0 && t < o.forms[0].length / 2) || ![s.wa, s.wb, s.wc].every(Number.isFinite) || Math.abs(s.wa + s.wb + s.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let d = !1;
                for (let t = 0; t < o.indices.length; t += 3)
                    o.indices[t] === s.a && o.indices[t + 1] === s.b && o.indices[t + 2] === s.c && (d = !0);
                if (!d)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function er(e, r) {
        const a = [], l = new Set;
        for (; r !== null;) {
            if (l.has(r))
                throw new RangeError("Material folder cycle");
            l.add(r);
            const o = e.folders.find(s => s.id === r);
            if (!o)
                throw new RangeError("Missing material folder");
            a.push(o), r = o.parentId;
        }
        return a;
    }
    function rr(e) {
        if (!e || typeof e != "object" || Object.keys(e).some(d => !["folders", "items"].includes(d)) || !Array.isArray(e.folders) || !Array.isArray(e.items) || e.folders.length > 4096 || e.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(e)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const d of [...e.folders, ...e.items])
            if (d.tags !== void 0 && (!Array.isArray(d.tags) || d.tags.length > 32 || new Set(d.tags).size !== d.tags.length || d.tags.some(t => typeof t != "string" || !t || t.length > 64 || /[\s,;#]/u.test(t) || [...t].some(i => i.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const r = new Set, a = d => typeof d == "string" && d.length > 0 && d.length <= 1024 && ![...d].some(t => t.charCodeAt(0) < 32 || t.charCodeAt(0) === 127);
        for (const d of [...e.folders, ...e.items]) {
            if (!d || typeof d != "object" || !a(d.id) || !a(d.name) || r.has(d.id))
                throw new RangeError("Invalid material metadata");
            r.add(d.id);
        }
        const l = d => a(d) && ![".", ".."].includes(d) && !/[\\/:]/.test(d), o = new Set;
        for (const d of e.folders) {
            if (Object.keys(d).some(i => !["id", "name", "parentId", "tags"].includes(i)) || !l(d.name) || d.parentId !== null && !a(d.parentId))
                throw new RangeError("Invalid material folder");
            const t = JSON.stringify([d.parentId, d.name]);
            if (o.has(t))
                throw new RangeError("Duplicate material folder");
            o.add(t), er(e, d.id);
        }
        const s = new Set;
        for (const d of e.items) {
            if (Object.keys(d).some(f => !["id", "name", "folderId", "path", "tags", "placement"].includes(f)) || !l(d.name) || d.folderId !== null && !a(d.folderId) || !a(d.path) || d.path.includes("\\") || d.path.includes(":") || d.path.split("/").some(f => !f || f === "." || f === ".."))
                throw new RangeError("Invalid material path");
            const t = d.path.split("/"), i = t.pop(), n = er(e, d.folderId).reverse().map(f => f.name).join("/");
            if (t.join("/") !== n || i.replace(/\.[^.]+$/, "") !== d.name || s.has(d.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (d.placement != null) {
                const f = d.placement;
                if (Object.keys(f).sort().join(",") !== "height,left,top,width" || !Object.values(f).every(Number.isFinite) || f.width <= 0 || f.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            s.add(d.path);
        }
    }
    function Lr(e) {
        if (!e || Object.keys(e).some(r => !["anchors", "head", "roll"].includes(r)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function Tr(e) {
        const r = e.authoring?.swingAuthors;
        if (r === void 0)
            return;
        if (!Array.isArray(r))
            throw new RangeError("Invalid swing authors");
        const a = new Set, l = (s, d) => {
            if (!s || Object.keys(s).sort().join() !== [...d].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, o = s => {
            if (!Array.isArray(s) || s.some(d => typeof d != "string" || !d.trim()) || new Set(s).size !== s.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const s of r) {
            if (l(s, ["id", "name", "targets", "motions", "journal"]), typeof s.id != "string" || !s.id.trim() || a.has(s.id) || typeof s.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (a.add(s.id), o(s.targets), !s.targets.length || !Array.isArray(s.motions) || !s.motions.length || s.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const d = new Set;
            for (const t of s.motions) {
                if (l(t, ["config", "parameterIds", "generatedIds"]), o(t.parameterIds), o(t.generatedIds), !t.generatedIds.length || d.has(t.config.kind))
                    throw new RangeError("Invalid swing author direction");
                d.add(t.config.kind);
                for (const i of t.generatedIds) {
                    const n = e.authoring?.swings?.find(f => f.id === i);
                    if (!n || n.authorGroup !== s.id || JSON.stringify(n.swingAuthor) !== JSON.stringify(t.config) || JSON.stringify(n.swingNative?.parameterIds) !== JSON.stringify(t.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(s.journal))
                throw new RangeError("Invalid swing author journal");
            for (const t of s.journal)
                l(t, ["added", "removed"]), o(t.added), o(t.removed);
        }
    }
    function Dr(e) {
        const r = e.authoring?.hairPhysics;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 32)
            throw new RangeError("Hair physics budget");
        const a = new Set;
        for (const l of r) {
            if (!l || typeof l.id != "string" || !l.id || a.has(l.id) || !e.parameters.some(o => o.id === l.output) || !Array.isArray(l.inputs) || l.inputs.length !== 4 || l.inputs.some(o => !e.parameters.some(s => s.id === o.parameterId) || !Number.isFinite(o.weight) || o.weight < 0 || o.weight > 100 || !["X", "Angle"].includes(o.type) || typeof o.reflect != "boolean") || !l.normalization || [l.normalization.position, l.normalization.angle].some(o => !Array.isArray(o) || o.length !== 3 || !o.every(Number.isFinite) || !(o[0] < o[1] && o[1] < o[2])) || !Array.isArray(l.vertices) || l.vertices.length !== 2 || l.vertices.some(o => ![o.x, o.y, o.mobility, o.delay, o.acceleration, o.radius].every(Number.isFinite) || o.mobility < 0 || o.mobility > 1 || o.radius < 0 || o.delay < 0) || l.vertexIndex !== 1 || ![l.scale, l.weight, l.angleScale].every(Number.isFinite) || typeof l.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            a.add(l.id);
        }
    }
    const Br = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function Wr(e) {
        if (!Array.isArray(e) || e.some(a => typeof a != "string"))
            throw new RangeError("Expected tag strings");
        const r = [...new Set(e.map(a => (() => { const l = a.normalize("NFKC").trim().replace(/\s+/g, " "); return Br.has(l.toLowerCase()) ? l.toLowerCase() : l; })()))];
        if (r.some(a => !a || a.length > 48 || /[,\p{Cc}]/u.test(a)))
            throw new RangeError("Invalid layer tags");
        return r;
    }
    function Ur(e) {
        if (Array.isArray(e) && e.includes("left") && e.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(Wr(e)) !== JSON.stringify(e))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const _r = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]].map(([e]) => e);
    function tr(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![..._r, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function Vr(e, r) {
        if (!e || Object.keys(e).filter(l => l !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof e.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const a = new Set(r.map(l => l.id));
        for (const l of [e.layerIds, e.referenceLayerIds, e.refreshLayerIds])
            if (!Array.isArray(l) || new Set(l).size !== l.length || l.some(o => !a.has(o)))
                throw new RangeError("Invalid generation layer IDs");
        if (!e.pendingClassifications || typeof e.pendingClassifications != "object" || Array.isArray(e.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [l, o] of Object.entries(e.pendingClassifications)) {
            if (!e.generated || !e.layerIds.includes(l) || e.referenceLayerIds.includes(l))
                throw new RangeError("Pending classification requires generated layer");
            tr(o);
        }
        if (e.refreshLayerIds.some(l => !e.generated || !e.layerIds.includes(l) || e.referenceLayerIds.includes(l)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function zr(e) {
        const r = Float32Array.from(e);
        for (let a = 0; a < r.length; a++)
            if (!Number.isFinite(r[a]) || a > 0 && r[a] <= r[a - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return r;
    }
    const Hr = 1e6;
    function K(e) {
        const r = new Set;
        let a = 1;
        return { axes: e.map(o => {
                if (!o.parameterId || r.has(o.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                r.add(o.parameterId);
                const s = zr(o.keys);
                if (!s.length)
                    throw new RangeError("Grid axis must have keys");
                if (a *= s.length, !Number.isSafeInteger(a) || a > Hr)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: o.parameterId, keys: s };
            }), cellCount: a };
    }
    function Gr(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(o => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(o)))
            throw new RangeError("Invalid generated rig");
        const r = e.meshes.map(o => {
            if (!o || Object.keys(o).some(s => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(s)) || !Array.isArray(o.grid) || o.grid.length > 4 || o.grid.some(s => !s || Object.keys(s).sort().join() !== "keys,parameterId" || typeof s.parameterId != "string" || !Array.isArray(s.keys) || s.keys.length > 256 || s.keys.some(d => typeof d != "number" || !Number.isFinite(d))) || !Array.isArray(o.indices) || o.indices.length > 393216 || o.indices.some(s => !Number.isInteger(s) || s < 0 || s > 65535) || !Array.isArray(o.forms) || o.forms.length > 256 || o.forms.some(s => !Array.isArray(s) || s.length > 131072 || s.some(d => typeof d != "number" || !Number.isFinite(d))) || o.uvs !== void 0 && (!Array.isArray(o.uvs) || o.uvs.some(s => typeof s != "number" || !Number.isFinite(s))))
                throw new RangeError("Invalid generated mesh");
            return { ...o, grid: K(o.grid), forms: o.forms.map(s => new Float32Array(s)), indices: new Uint16Array(o.indices), uvs: o.uvs ? new Float32Array(o.uvs) : void 0 };
        }), a = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: r, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, l = [...new Set(a.meshes.flatMap(o => o.textureId === void 0 ? [] : [o.textureId]))];
        return be({ ...a, textures: l.map(o => ({ id: o, width: 1, height: 1, rgba: new Uint8Array(4) })) }), a;
    }
    function Yr(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(r => !["baseline", "generation", "version", "issues"].includes(r)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(r => !r || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(r.kind) || typeof r.target != "string" || r.field !== void 0 && typeof r.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            Gr(e.baseline);
        }
    }
    function ee(e, r) { return e.authoring?.objectChannelOverrides?.find(a => a.target.kind === r.kind && a.target.id === r.id)?.channels; }
    function qr(e) {
        const r = e.authoring?.objectChannelOverrides;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 768)
            throw new RangeError("Override budget");
        const a = (o, s) => {
            if (!o || typeof o != "object" || Array.isArray(o) || Object.keys(o).some(d => !s.includes(d)))
                throw new RangeError("Invalid override fields");
        }, l = new Set;
        for (const o of r) {
            a(o, ["target", "channels"]), a(o.target, ["kind", "id"]);
            const { kind: s, id: d } = o.target, t = s === "mesh" ? e.meshes : s === "part" ? e.authoring?.parts : s === "glue" ? e.authoring?.glues : void 0;
            if (typeof d != "string" || !t?.some(n => n.id === d))
                throw new RangeError("Missing override target");
            const i = `${s}:${d}`;
            if (l.has(i))
                throw new RangeError("Duplicate override target");
            l.add(i), a(o.channels, s === "glue" ? ["intensity"] : s === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [n, f] of Object.entries(o.channels))
                if (n === "positions") {
                    const c = e.meshes.find(h => h.id === d)?.forms[0]?.length ?? 0;
                    if (s !== "mesh" || !Array.isArray(f) || f.length !== c || c < 6 || c > 131072 || c % 2 || Array.from(f).some(h => typeof h != "number" || !Number.isFinite(Math.fround(h))))
                        throw new RangeError("Invalid override positions");
                }
                else if (n === "visible" || n === "culling" || n === "invertMask") {
                    if (typeof f != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (n === "multiply" || n === "screen") {
                    if (!Array.isArray(f) || f.length !== 3 || f.some(c => !Number.isFinite(c) || c < 0 || c > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof f != "number" || !Number.isFinite(f) || n !== "drawOrder" && (f < 0 || f > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function Kr(e) {
        const r = e.authoring?.objectBlendShapes;
        if (r === void 0)
            return;
        const a = () => { throw new RangeError("Invalid object blend shape"); }, l = (n, f, c = []) => { (!n || typeof n != "object" || Array.isArray(n) || f.some(h => !(h in n)) || Object.keys(n).some(h => ![...f, ...c].includes(h))) && a(); }, o = n => typeof n == "number" && Number.isFinite(n), s = n => o(n) && n >= 0 && n <= 1, d = n => e.parameters.find(f => f.id === n) ?? a();
        (!Array.isArray(r) || r.length > 1024) && a();
        const t = new Set;
        let i = 0;
        for (const n of r) {
            l(n, ["id", "target", "binding"]), (typeof n.id != "string" || !n.id.length || n.id.length > 256 || t.has(n.id)) && a(), t.add(n.id), l(n.target, ["kind", "id"]);
            const { kind: f, id: c } = n.target;
            typeof c != "string" && a();
            const h = e.meshes.find(g => g.id === c);
            (f === "mesh" ? h : f === "part" ? e.authoring?.parts?.find(g => g.id === c) : f === "glue" && e.authoring?.glues?.find(g => g.id === c)) || a();
            const m = n.binding;
            l(m, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const u = d(m.parameterId);
            (!Array.isArray(m.keys) || m.keys.length < 2 || m.keys.length > 64 || m.keys.some((g, p) => !o(g) || g < u.min || g > u.max || p > 0 && g <= m.keys[p - 1]) || !Number.isInteger(m.neutralIndex) || m.neutralIndex < 0 || m.neutralIndex >= m.keys.length || !Array.isArray(m.forms) || m.forms.length !== m.keys.length || m.forms[m.neutralIndex] !== null) && a();
            for (const g of m.forms)
                if (g !== null) {
                    l(g, [], f === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : f === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(g).length || a();
                    for (const p of ["opacity", "intensity"])
                        g[p] !== void 0 && !s(g[p]) && a();
                    g.drawOrder !== void 0 && (!o(g.drawOrder) || Math.abs(g.drawOrder) > 1e6) && a();
                    for (const p of ["multiply", "screen"])
                        g[p] !== void 0 && (!Array.isArray(g[p]) || g[p].length !== 3 || !g[p].every(s)) && a();
                    g.positions !== void 0 && (!Array.isArray(g.positions) || g.positions.length !== h.forms[0].length || !g.positions.every(o)) && a(), i += (g.positions?.length ?? 0) + 9, i > 1e6 && a();
                }
            if (m.limits !== void 0) {
                (!Array.isArray(m.limits) || m.limits.length > 64) && a();
                const g = new Set;
                for (const p of m.limits) {
                    l(p, ["parameterId", "points"]);
                    const y = d(p.parameterId);
                    g.has(p.parameterId) && a(), g.add(p.parameterId), (!Array.isArray(p.points) || !p.points.length || p.points.length > 64) && a(), p.points.forEach((E, w) => { l(E, ["value", "weight"]), (!o(E.value) || E.value < y.min || E.value > y.max || !s(E.weight) || w > 0 && E.value <= p.points[w - 1].value) && a(); });
                }
            }
        }
    }
    function nr(e) {
        const r = e.authoring?.nativeCascade;
        if (!r)
            return;
        const a = (n, f, c = []) => {
            if (!n || typeof n != "object" || Array.isArray(n) || f.some(h => !(h in n)) || Object.keys(n).some(h => ![...f, ...c].includes(h)))
                throw new RangeError(`Invalid native cascade fields: expected ${f.join(",")}; got ${Object.keys(n ?? {}).join(",")}`);
        };
        if (a(r, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), r.coordinateSpace !== "cubism-y-down" || !Array.isArray(r.deformers) || r.deformers.length > 256 || !Array.isArray(r.bindings) || r.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const l = new Set;
        let o = 0;
        for (const n of r.deformers) {
            if (a(n, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "handleLength", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof n.id != "string" || !n.id || n.id.length > 128 || l.has(n.id) || !["warp", "rotation"].includes(n.type))
                throw new RangeError("Native cascade node");
            if (n.partId != null && !e.authoring?.parts?.some(m => m.id === n.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const m of ["enabled", "visible"])
                if (n[m] !== void 0 && typeof n[m] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (l.add(n.id), n.parentId !== null && typeof n.parentId != "string")
                throw new RangeError("Native parent ID");
            if (n.baseAngle !== void 0 && !Number.isFinite(n.baseAngle))
                throw new RangeError("Native base angle");
            if (n.handleLength !== void 0 && (n.type !== "rotation" || typeof n.handleLength != "number" || !Number.isFinite(Math.fround(n.handleLength)) || n.handleLength < 1e-4))
                throw new RangeError("Invalid rotation placement");
            if (n.type === "warp" && (!Number.isInteger(n.rows) || !Number.isInteger(n.columns) || n.rows < 1 || n.columns < 1 || n.rows > 64 || n.columns > 64 || typeof n.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in n) {
                const m = n.geometryOverrides;
                a(m, [], n.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const u = p => typeof p == "number" && Number.isFinite(p) && Number.isFinite(Math.fround(p)), g = (p, y) => {
                    if (!Array.isArray(p) || p.length !== y || Object.keys(p).length !== y)
                        return !1;
                    for (let E = 0; E < y; E++)
                        if (!Object.prototype.hasOwnProperty.call(p, E) || !u(p[E]))
                            return !1;
                    return !0;
                };
                if (!m || "origin" in m && !g(m.origin, 2) || "angleDegrees" in m && !u(m.angleDegrees) || "scale" in m && (!u(m.scale) || m.scale < 0) || "controlPoints" in m && !g(m.controlPoints, 2 * (n.rows + 1) * (n.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (n.channelOverrides) {
                a(n.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const m = n.channelOverrides;
                if (m.opacity !== void 0 && (!Number.isFinite(m.opacity) || m.opacity < 0 || m.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const u of ["multiplyColor", "screenColor"])
                    if (m[u] !== void 0 && (!Array.isArray(m[u]) || m[u].length !== 4 || m[u].some(g => !Number.isFinite(g) || g < 0 || g > 1)))
                        throw new RangeError("Native override color");
                for (const u of ["reflectX", "reflectY"])
                    if (m[u] !== void 0 && (n.type !== "rotation" || typeof m[u] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (n.channelGrids !== void 0) {
                a(n.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [m, u] of Object.entries(n.channelGrids)) {
                    if (a(u, ["axes", "cells"]), !Array.isArray(u.axes) || u.axes.length > 8 || !Array.isArray(u.cells))
                        throw new RangeError("Native channel grid");
                    let g = 1;
                    const p = new Set;
                    for (const w of u.axes) {
                        a(w, ["parameterId", "keys"]);
                        const v = e.parameters.find(O => O.id === w.parameterId);
                        if (!v || p.has(w.parameterId) || !Array.isArray(w.keys) || !w.keys.length || w.keys.some((O, j) => typeof O != "number" || !Number.isFinite(Math.fround(O)) || O < v.min || O > v.max || Math.fround(O) < v.min || Math.fround(O) > v.max || j > 0 && Math.fround(O) <= Math.fround(w.keys[j - 1])))
                            throw new RangeError("Native channel axis");
                        if (p.add(w.parameterId), g *= w.keys.length, !Number.isSafeInteger(g) || g > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (o += g, o > 262144 || u.cells.length > g)
                        throw new RangeError("Native channel global budget");
                    const y = new Set, E = w => typeof w == "number" && Number.isFinite(w) && w >= 0 && w <= 1;
                    for (const w of u.cells) {
                        if (a(w, ["coordinate", "form"]), !Array.isArray(w.coordinate) || w.coordinate.length !== u.axes.length || w.coordinate.some((v, O) => !Number.isInteger(v) || v < 0 || v >= u.axes[O].keys.length) || y.has(w.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (y.add(w.coordinate.join(",")), m === "reflectX" || m === "reflectY") {
                            if (a(w.form, ["kind", "flag"]), w.form.kind !== "Flag" || typeof w.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (m === "opacity") {
                            if (a(w.form, ["kind", "value"]), w.form.kind !== "Scalar" || !E(w.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (a(w.form, ["kind", "color"]), w.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (a(w.form.color, ["red", "green", "blue"]), !Object.values(w.form.color).every(E))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (a(n.grid, ["axes", "cells"]), !Array.isArray(n.grid.axes) || !Array.isArray(n.grid.cells) || n.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let f = 1;
            const c = new Set;
            for (const m of n.grid.axes) {
                a(m, ["parameterId", "keys"]);
                const u = e.parameters.find(g => g.id === m.parameterId);
                if (!u || c.has(m.parameterId) || !Array.isArray(m.keys) || !m.keys.length || m.keys.some((g, p) => !Number.isFinite(g) || g < u.min || g > u.max || p > 0 && g <= m.keys[p - 1]))
                    throw new RangeError("Native axis");
                c.add(m.parameterId), f *= m.keys.length;
            }
            if (!Number.isSafeInteger(f) || f > 65536 || f !== n.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const h = new Set;
            for (const m of n.grid.cells) {
                if (a(m, ["coordinate", "form"]), !Array.isArray(m.coordinate) || m.coordinate.length !== n.grid.axes.length || m.coordinate.some((g, p) => !Number.isInteger(g) || g < 0 || g >= n.grid.axes[p].keys.length) || h.has(m.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                h.add(m.coordinate.join(",")), a(m.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const u = m.form;
                for (const g of ["angleDegrees", "scale", "opacity"])
                    if (u[g] !== void 0 && (!Number.isFinite(u[g]) || g === "opacity" && (u[g] < 0 || u[g] > 1)))
                        throw new RangeError("Native scalar");
                for (const g of ["reflectX", "reflectY"])
                    if (u[g] !== void 0 && typeof u[g] != "boolean")
                        throw new RangeError("Native flag");
                for (const [g, p] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", n.type === "warp" ? 2 * (n.rows + 1) * (n.columns + 1) : 0]]) {
                    const y = u[g];
                    if (y !== void 0 && (!Array.isArray(y) || y.length !== p || y.some(E => !Number.isFinite(E))))
                        throw new RangeError("Native vector");
                    if ((g === "multiplyColor" || g === "screenColor") && y?.some(E => E < 0 || E > 1))
                        throw new RangeError("Native color range");
                    o += y?.length ?? 0;
                }
                if (n.type === "warp" && !u.controlPoints)
                    throw new RangeError("Missing native control points");
                if (o > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const n of r.deformers) {
            if (n.blendShapes === void 0)
                continue;
            if (!Array.isArray(n.blendShapes) || n.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const f = new Set;
            for (const c of n.blendShapes) {
                if (a(c, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(m => m.id === c.parameterId) || typeof c.id != "string" || !c.id || f.has(c.id) || !Array.isArray(c.keys) || !Array.isArray(c.forms) || c.keys.length > 64 || c.keys.length !== c.forms.length || !Number.isInteger(c.neutralIndex) || c.neutralIndex < 0 || c.neutralIndex >= c.keys.length || c.keys[c.neutralIndex] !== 0 || c.keys.some((m, u) => !Number.isFinite(m) || u > 0 && m <= c.keys[u - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (f.add(c.id), c.forms[c.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const m of c.forms) {
                    if (m === null)
                        continue;
                    const u = { ...n, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: m }] } };
                    delete u.blendShapes, nr({ ...e, authoring: { ...e.authoring, nativeCascade: { ...r, deformers: [{ ...u, parentId: null }], bindings: [] } } });
                }
                if (c.limits !== void 0) {
                    if (!Array.isArray(c.limits) || c.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const m of c.limits) {
                        if (a(m, ["parameterId", "points"]), !e.parameters.some(u => u.id === m.parameterId) || !Array.isArray(m.points) || !m.points.length || m.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let u = 0; u < m.points.length; u++) {
                            const g = m.points[u];
                            if (a(g, ["value", "weight"]), !Number.isFinite(g.value) || !Number.isFinite(g.weight) || g.weight < 0 || g.weight > 1 || u > 0 && g.value <= m.points[u - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const s = new Set, d = new Set, t = n => {
            if (d.has(n))
                return;
            const f = r.deformers.find(c => c.id === n);
            if (!f)
                throw new RangeError("Missing native parent");
            if (s.has(n))
                throw new RangeError("Native cascade cycle");
            s.add(n), f.parentId !== null && t(f.parentId), s.delete(n), d.add(n);
        };
        for (const n of r.deformers)
            t(n.id);
        const i = new Set;
        for (const n of r.bindings) {
            if (a(n, ["meshId", "parentId"], ["skinPose"]), n.skinPose !== void 0 && (!n.skinPose || typeof n.skinPose != "object" || Array.isArray(n.skinPose) || Object.entries(n.skinPose).some(([c, h]) => { const m = e.parameters.find(u => u.id === c); return !m || typeof h != "number" || !Number.isFinite(h) || h < m.min || h > m.max; })))
                throw new RangeError("Invalid skin bind pose");
            const f = e.meshes.find(c => c.id === n.meshId);
            if (!f || i.has(n.meshId) || n.parentId !== null && !l.has(n.parentId))
                throw new RangeError("Native binding");
            if (i.add(n.meshId), f.parentId !== null || e.authoring?.warps?.some(c => c.meshIds.includes(f.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function or(e) {
        const r = e.authoring;
        if (!r)
            return;
        const a = new Set, l = n => {
            if (typeof n != "string" || !n || n.length > 64 || a.has(n))
                throw new RangeError("Invalid deformation id");
            a.add(n);
        }, o = (n, f) => {
            if (Object.keys(n).sort().join("|") !== f.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, s = r.warps ?? [], d = r.glues ?? [], t = r.swings ?? [], i = r.modelPresets ?? [];
        if (![s, d, t, i].every(n => Array.isArray(n) && n.length <= 128))
            throw new RangeError("Deformation budget");
        for (const n of s) {
            if (l(n.id), o(n, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(n.cols) || !Number.isInteger(n.rows) || n.cols < 1 || n.rows < 1 || n.cols > 32 || n.rows > 32 || typeof n.bilinear != "boolean" || !Array.isArray(n.bounds) || n.bounds.length !== 4 || n.bounds.some(c => !Number.isFinite(c)) || n.bounds[2] <= 0 || n.bounds[3] <= 0 || !Array.isArray(n.meshIds) || !n.meshIds.length || new Set(n.meshIds).size !== n.meshIds.length || n.meshIds.some(c => !e.meshes.some(h => h.id === c)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(n.axes) || n.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (n.axes.some(c => !c || !Array.isArray(c.keys) || Object.keys(c).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const f = K(n.axes);
            if (f.cellCount > 256 || n.axes.some(c => !e.parameters.some(h => h.id === c.parameterId && c.keys.every(m => m >= h.min && m <= h.max))) || !Array.isArray(n.forms) || n.forms.length !== f.cellCount || n.forms.some(c => !Array.isArray(c) || c.length !== (n.cols + 1) * (n.rows + 1) * 2 || c.some(h => !Number.isFinite(h))))
                throw new RangeError("Invalid warp forms");
        }
        for (const n of s) {
            if (n.parentId !== null && typeof n.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const f = new Set([n.id]);
            let c = n.parentId;
            for (; c !== null;) {
                const h = s.find(m => m.id === c);
                if (!h || f.has(c) || n.meshIds.some(m => !h.meshIds.includes(m)))
                    throw new RangeError("Invalid warp hierarchy");
                if (f.size >= 32)
                    throw new RangeError("Warp nesting budget");
                f.add(c), c = h.parentId;
            }
        }
        for (const n of e.meshes) {
            const f = s.filter(c => c.meshIds.includes(n.id));
            if (f.filter(c => !f.some(h => h.parentId === c.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const n of d) {
            l(n.id), o(n, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const f = e.meshes.find(m => m.id === n.meshA), c = e.meshes.find(m => m.id === n.meshB);
            if (!f || !c || f === c || !Number.isFinite(n.intensity) || n.intensity < 0 || n.intensity > 1 || !Array.isArray(n.pairs) || !n.pairs.length || n.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const h = new Set;
            for (const m of n.pairs) {
                if (o(m, ["a", "b", "weightA", "weightB"]), !Number.isInteger(m.a) || !Number.isInteger(m.b) || m.a < 0 || m.b < 0 || m.a >= f.forms[0].length / 2 || m.b >= c.forms[0].length / 2 || ![m.weightA, m.weightB].every(u => Number.isFinite(u) && u >= 0 && u <= 1) || h.has(`${m.a}:${m.b}`))
                    throw new RangeError("Invalid glue pair");
                h.add(`${m.a}:${m.b}`);
            }
        }
        for (const n of t) {
            if (l(n.id), n.authorGroup !== void 0 && (typeof n.authorGroup != "string" || !n.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (o(n, ["id", "warpId", "parameterId", "amplitude", "axis", ...n.swingNative ? ["swingNative"] : [], ...n.swingAuthor ? ["swingAuthor"] : [], ...n.authorGroup !== void 0 ? ["authorGroup"] : []]), !s.some(f => f.id === n.warpId) || !e.parameters.some(f => f.id === n.parameterId && f.min < f.max) || !Number.isFinite(n.amplitude) || Math.abs(n.amplitude) > 10 || !["x", "y"].includes(n.axis))
                throw new RangeError("Invalid swing");
        }
        for (const n of t) {
            if (n.swingAuthor !== void 0) {
                const h = n.swingAuthor;
                if (!h || typeof h != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(h.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: m, ...u } = n;
                if (or({ ...e, authoring: { ...r, swings: [{ ...u, swingNative: { ...n.swingNative, shape: { ...h, fulcrum: h.fulcrum === "AUTO" ? "TOP" : h.fulcrum } } }] } }), !n.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!n.swingNative)
                continue;
            const f = n.swingNative;
            o(f, ["shape", "parameterIds", "scale"]);
            const c = f.shape;
            if (o(c, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), o(c.placement, ["tilt", "x", "y"]), c.version !== 1 || !["LATERAL", "VERTICAL"].includes(c.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(c.fulcrum) || typeof c.flip != "boolean" || !Number.isInteger(c.segments) || c.segments < 1 || c.segments > 3 || ![c.magnitude, c.lift, c.softness, c.zoom, c.parallel].every(h => Number.isFinite(h) && h >= 0 && h <= 1) || !Object.values(c.placement).every(h => Number.isFinite(h)) || Math.abs(c.placement.tilt) > 75 || Math.abs(c.placement.x) > 1 || Math.abs(c.placement.y) > 1 || !Array.isArray(f.parameterIds) || f.parameterIds.length !== c.segments || !f.parameterIds.every(h => e.parameters.some(m => m.id === h && m.min < m.max)) || !Array.isArray(f.scale) || f.scale.length !== 2 || !f.scale.every(h => Number.isFinite(h) && h > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const n of i) {
            if (l(n.id), o(n, ["id", "name", "parameters"]), typeof n.name != "string" || !n.name || n.name.length > 120 || !n.parameters || typeof n.parameters != "object" || Array.isArray(n.parameters) || Object.keys(n.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [f, c] of Object.entries(n.parameters)) {
                const h = e.parameters.find(m => m.id === f);
                if (!h || !Number.isFinite(c) || c < h.min || c > h.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function $r(e) {
        const r = e.authoring?.parameterSprings;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 32)
            throw new RangeError("Spring budget");
        const a = new Set, l = new Set;
        for (const o of r) {
            if (!o || typeof o != "object" || Object.keys(o).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof o.id != "string" || !o.id || o.id.length > 64 || a.has(o.id) || l.has(o.output) || !e.parameters.some(s => s.id === o.input) || !e.parameters.some(s => s.id === o.output) || o.input === o.output || !Number.isFinite(o.stiffness) || o.stiffness < .01 || o.stiffness > 400 || !Number.isFinite(o.damping) || o.damping < 0 || o.damping > 40 || !Number.isFinite(o.gain) || Math.abs(o.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            a.add(o.id), l.add(o.output);
        }
        if (r.some(o => l.has(o.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const Jr = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function Xr(e) {
        const r = e.authoring?.vertexGroups;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 1024)
            throw new RangeError("Vertex group budget");
        const a = new Set;
        let l = 0;
        for (const o of r) {
            if (!o || Object.keys(o).some(t => !["meshId", "name", "kind", "weights"].includes(t)) || typeof o.name != "string" || !o.name.trim() || o.name.length > 256 || !Jr.includes(o.kind))
                throw new RangeError("Invalid vertex group");
            const s = e.meshes.find(t => t.id === o.meshId), d = JSON.stringify([o.meshId, o.name]);
            if (!s || a.has(d) || !Array.isArray(o.weights) || o.weights.length !== s.forms[0].length / 2 || o.weights.some(t => typeof t != "number" || !Number.isFinite(t) || t < 0 || t > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (a.add(d), l += o.weights.length, l > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function Qr(e, r) {
        const a = (o, s) => {
            if (!o || typeof o != "object" || Array.isArray(o) || Object.keys(o).some(d => !s.includes(d)))
                throw new RangeError("Invalid expression fields");
        };
        if (a(e, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof e.id != "string" || !e.id.length || e.id.length > 256 || typeof e.name != "string" || !e.name.length || e.name.length > 256 || ![e.fadeIn, e.fadeOut].every(o => Number.isFinite(o) && o >= 0) || !Array.isArray(e.parameters) || e.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const l = new Set;
        for (const o of e.parameters) {
            if (a(o, ["parameterId", "value", "blend"]), l.has(o.parameterId) || !r.parameters.some(s => s.id === o.parameterId) || !Number.isFinite(o.value) || !["Add", "Multiply", "Overwrite"].includes(o.blend))
                throw new RangeError("Invalid expression parameter");
            l.add(o.parameterId);
        }
    }
    function Zr(e) {
        const r = e.authoring?.expressions ?? [];
        if (!Array.isArray(r) || r.length > 128)
            throw new RangeError("Expression budget");
        const a = new Set;
        for (const l of r) {
            if (Qr(l, e), a.has(l.id))
                throw new RangeError("Duplicate expression");
            a.add(l.id);
        }
    }
    function et(e) {
        const r = e.authoring?.motions ?? [];
        if (!Array.isArray(r) || r.length > 128)
            throw new RangeError("Motion budget");
        const a = new Set;
        let l = 0;
        const o = (s, d) => {
            if (!s || typeof s != "object" || Array.isArray(s) || Object.keys(s).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const s of r) {
            if (o(s, ["id", "name", "duration", "loop", "curves", ...s.fps !== void 0 ? ["fps"] : [], ...s.events !== void 0 ? ["events"] : [], ...s.fadeIn !== void 0 ? ["fadeIn"] : [], ...s.fadeOut !== void 0 ? ["fadeOut"] : []]), s.fps !== void 0 && (!Number.isFinite(s.fps) || s.fps < 1 || s.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const t of [s.fadeIn, s.fadeOut])
                if (t !== void 0 && (!Number.isFinite(t) || t < 0 || t > 3600))
                    throw new RangeError("Invalid fade");
            if (s.events !== void 0) {
                if (!Array.isArray(s.events) || s.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let t = -1, i = 0;
                for (const n of s.events) {
                    if (o(n, ["time", "value"]), !Number.isFinite(n.time) || n.time < 0 || n.time > s.duration || n.time < t || typeof n.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (t = n.time, i += new TextEncoder().encode(n.value).length, i > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof s.id != "string" || !s.id || s.id.length > 240 || a.has(s.id) || typeof s.name != "string" || !s.name || !Number.isFinite(s.duration) || s.duration <= 0 || s.duration > 3600 || typeof s.loop != "boolean" || !Array.isArray(s.curves) || s.curves.length > 256)
                throw new RangeError("Invalid motion");
            a.add(s.id);
            const d = new Set;
            for (const t of s.curves) {
                o(t, ["parameterId", "keys", ...t.fadeIn !== void 0 ? ["fadeIn"] : [], ...t.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const f of [t.fadeIn, t.fadeOut])
                    if (f !== void 0 && (!Number.isFinite(f) || f < -1 || f > 3600))
                        throw new RangeError("Invalid curve fade");
                const i = e.parameters.find(f => f.id === t.parameterId);
                if (!i || d.has(t.parameterId) || !Array.isArray(t.keys) || !t.keys.length || t.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                d.add(t.parameterId);
                let n = -1;
                for (const f of t.keys) {
                    if (o(f, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++l > 65536 || !Number.isFinite(f.time) || f.time < 0 || f.time > s.duration || f.time <= n || !Number.isFinite(f.value) || f.value < i.min || f.value > i.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(f.interpolation))
                        throw new RangeError("Invalid motion key");
                    n = f.time;
                    for (const c of [f.outHandle, f.inHandle])
                        if (!Array.isArray(c) || c.length !== 2 || !c.every(Number.isFinite) || c[0] < 0 || c[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function rt(e) {
        const r = e.authoring?.masks ?? [];
        if (!Array.isArray(r) || r.length > 256)
            throw new RangeError("Mask budget");
        const a = new Set;
        for (const d of r) {
            if (!d || Object.keys(d).sort().join("|") !== "culling|invert|maskedBy|meshId" || a.has(d.meshId) || !e.meshes.some(t => t.id === d.meshId) || !Array.isArray(d.maskedBy) || d.maskedBy.length > 64 || new Set(d.maskedBy).size !== d.maskedBy.length || typeof d.invert != "boolean" || typeof d.culling != "boolean")
                throw new RangeError("Invalid mask");
            a.add(d.meshId);
            for (const t of d.maskedBy)
                if (t === d.meshId || !e.meshes.some(i => i.id === t))
                    throw new RangeError("Invalid mask reference");
        }
        const l = new Map(r.map(d => [d.meshId, d])), o = new Map;
        function s(d, t) {
            if (t.has(d))
                throw new RangeError("Cyclic masks");
            const i = o.get(d);
            if (i !== void 0)
                return i;
            t.add(d);
            let n = 0;
            for (const f of l.get(d)?.maskedBy ?? [])
                n = Math.max(n, 1 + s(f, t));
            if (t.delete(d), n > 8)
                throw new RangeError("Mask nesting budget");
            return o.set(d, n), n;
        }
        for (const d of r)
            s(d.meshId, new Set);
    }
    const tt = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], nt = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function ot(e) {
        const r = e.authoring;
        if (!r)
            return;
        const a = r.parts ?? [], l = r.appearances ?? [];
        if (!Array.isArray(a) || !Array.isArray(l) || a.length > 256 || l.length > 256)
            throw new RangeError("Appearance budget");
        const o = (h, m) => {
            if (!h || typeof h != "object" || Array.isArray(h) || Object.keys(h).sort().join("|") !== m.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, s = h => typeof h == "number" && Number.isFinite(h) && h >= 0 && h <= 1, d = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...r.bones, ...r.layers, ...r.chains ?? [], ...r.poses ?? []].map(h => h.id));
        for (const h of a) {
            if (h.composite && (!h.offscreen || Object.keys(h.composite).some(m => !["alpha", "color", "maskedBy", "invertMask"].includes(m)) || !tt.includes(h.composite.color) || !nt.includes(h.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (h.composite?.maskedBy && (!Array.isArray(h.composite.maskedBy) || h.composite.maskedBy.length > 64 || new Set(h.composite.maskedBy).size !== h.composite.maskedBy.length || h.composite.maskedBy.some(m => !e.meshes.some(u => u.id === m))))
                throw new RangeError("Invalid Part mask sources");
            if (h.composite?.invertMask !== void 0 && typeof h.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (h.offscreen !== void 0 && typeof h.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (o(h, h.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...h.composite ? ["composite"] : [], ...h.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...h.groupMode !== void 0 ? ["groupMode"] : [], ...h.enabled !== void 0 ? ["enabled"] : [], ...h.composite ? ["composite"] : [], ...h.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof h.id != "string" || !h.id || h.id.length > 240 || d.has(h.id) || typeof h.name != "string" || typeof h.visible != "boolean" || !s(h.opacity) || h.drawOrder !== void 0 && (typeof h.drawOrder != "number" || !Number.isFinite(h.drawOrder)))
                throw new RangeError("Invalid part");
            d.add(h.id);
        }
        for (const h of a) {
            const m = new Set([h.id]);
            let u = h.parentId;
            for (; u !== null;) {
                const g = a.find(p => p.id === u);
                if (!g || m.has(u))
                    throw new RangeError("Part cycle or missing parent");
                m.add(u), u = g.parentId;
            }
        }
        const t = r.partForms ?? [];
        if (!Array.isArray(t) || t.length > 256)
            throw new RangeError("Part animation budget");
        const i = new Set;
        for (const h of t) {
            if (o(h, ["partId", "axes", "forms"]), !a.some(m => m.id === h.partId) || i.has(h.partId) || !Array.isArray(h.axes) || h.axes.length > 4 || !Array.isArray(h.forms) || h.forms.length > 256)
                throw new RangeError("Invalid part animation");
            i.add(h.partId);
            for (const m of h.axes) {
                o(m, ["parameterId", "keys"]);
                const u = e.parameters.find(g => g.id === m.parameterId);
                if (!u || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(g => typeof g != "number" || !Number.isFinite(g) || g < u.min || g > u.max))
                    throw new RangeError("Invalid part axis");
            }
            if (K(h.axes).cellCount !== h.forms.length)
                throw new RangeError("Part form coverage");
            for (const m of h.forms) {
                o(m, ["opacity", ...m.multiply !== void 0 ? ["multiply"] : [], ...m.screen !== void 0 ? ["screen"] : []]);
                for (const u of [m.multiply, m.screen])
                    if (u !== void 0 && (!Array.isArray(u) || u.length !== 3 || !u.every(s)))
                        throw new RangeError("Invalid part RGB");
                if (!s(m.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const n = new Set, f = r.appearanceForms ?? [];
        if (!Array.isArray(f) || f.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const h of f) {
            if (o(h, ["meshId", "axes", "forms"]), !e.meshes.some(m => m.id === h.meshId) || n.has(h.meshId) || !Array.isArray(h.axes) || h.axes.length > 4 || !Array.isArray(h.forms) || h.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            n.add(h.meshId);
            for (const m of h.axes) {
                o(m, ["parameterId", "keys"]);
                const u = e.parameters.find(g => g.id === m.parameterId);
                if (!u || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(g => typeof g != "number" || !Number.isFinite(g) || g < u.min || g > u.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (K(h.axes).cellCount !== h.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const m of h.forms) {
                if (o(m, ["opacity", "drawOrder", "multiply", "screen"]), !s(m.opacity) || !Number.isFinite(m.drawOrder) || Math.abs(m.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const u of [m.multiply, m.screen])
                    if (!Array.isArray(u) || u.length !== 3 || !u.every(s))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const c = new Set;
        for (const h of l) {
            if (o(h, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(m => m.id === h.meshId) || c.has(h.meshId) || h.partId !== null && !a.some(m => m.id === h.partId) || typeof h.visible != "boolean" || !s(h.opacity) || typeof h.drawOrder != "number" || !Number.isFinite(h.drawOrder) || Math.abs(h.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(h.blend))
                throw new RangeError("Invalid mesh appearance");
            c.add(h.meshId);
            for (const m of [h.multiply, h.screen])
                if (!Array.isArray(m) || m.length !== 3 || !m.every(s))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function st(e, r, a) {
        const l = e.authoring?.appearances?.find(d => d.meshId === r), o = l ? { ...l } : { meshId: r, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let s = o.partId;
        for (; s !== null && s !== a;) {
            const d = e.authoring.parts.find(t => t.id === s);
            o.visible &&= d.visible, o.opacity *= d.opacity, s = d.parentId;
        }
        return o;
    }
    const it = 32;
    function at(e, r) { return r.parentId === e.id && Math.hypot(r.head[0] - e.tail[0], r.head[1] - e.tail[1]) <= 1e-5; }
    function lt(e) { return new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...e.authoring?.bones ?? [], ...e.authoring?.layers ?? []].map(r => r.id)); }
    function dt(e) {
        const r = e.authoring;
        if (!r)
            return;
        const a = r.chains ?? [], l = r.skins ?? [], o = r.poses ?? [];
        if (!Array.isArray(a) || !Array.isArray(l) || !Array.isArray(o) || a.length > 256 || l.length > 256 || o.length > 128)
            throw new RangeError("Skeleton collection budget");
        const s = lt(e), d = n => {
            if (typeof n != "string" || !n || n.length > 240 || s.has(n))
                throw new RangeError("Skeleton duplicate ID");
            s.add(n);
        }, t = (n, f) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).sort().join("|") !== f.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const n of a) {
            if (t(n, ["id", "name", "boneIds", "bend"]), d(n.id), typeof n.name != "string" || !Array.isArray(n.boneIds) || n.boneIds.length < 2 || n.boneIds.length > it || ![1, -1].includes(n.bend) || new Set(n.boneIds).size !== n.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let f = 0; f < n.boneIds.length; f++) {
                const c = r.bones.find(h => h.id === n.boneIds[f]);
                if (!c)
                    throw new RangeError("Missing chain bone");
                if (f) {
                    const h = r.bones.find(m => m.id === n.boneIds[f - 1]);
                    if (!at(h, c))
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(n.boneIds.map(f => r.bones.find(c => c.id === f).parameterId)).size !== n.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const i = new Set;
        for (const n of l) {
            if (t(n, n.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), n.mode !== void 0 && !["linear", "joint-angle"].includes(n.mode))
                throw new RangeError("Unknown skin mode");
            const f = e.meshes.find(c => c.id === n.meshId);
            if (!f || i.has(n.meshId) || !Array.isArray(n.vertices) || n.vertices.length !== f.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (i.add(n.meshId), r.bones.some(c => c.drawableIds.includes(n.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const c of n.vertices) {
                if (!Array.isArray(c) || c.length > 4)
                    throw new RangeError("At most four influences");
                const h = new Set;
                let m = 0;
                for (const u of c) {
                    if (t(u, ["boneId", "weight"]), !r.bones.some(g => g.id === u.boneId) || h.has(u.boneId) || !Number.isFinite(u.weight) || u.weight <= 0 || u.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    h.add(u.boneId), m += u.weight;
                }
                if (n.mode === "joint-angle" && c.length > 1 && (c.length !== 2 || r.bones.find(u => u.id === c[1].boneId)?.parentId !== c[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (c.length && Math.abs(m - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const n of o) {
            if (t(n, ["id", "name", "values"]), d(n.id), typeof n.name != "string" || !n.values || typeof n.values != "object" || Array.isArray(n.values) || Object.keys(n.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [f, c] of Object.entries(n.values)) {
                const h = r.bones.find(u => u.id === f), m = e.parameters.find(u => u.id === h?.parameterId);
                if (!h || !m || typeof c != "number" || !Number.isFinite(c) || c < m.min || c > m.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function ct(e) {
        const r = e.authoring;
        if (!r)
            return;
        if (r.bezierWarps !== void 0) {
            if (!Array.isArray(r.bezierWarps) || r.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const i = new Set;
            for (const n of r.bezierWarps) {
                const f = n.state, c = r.nativeCascade?.deformers.find(m => m.id === n.id), h = `${n.id}:${n.blendId ?? "base"}:${n.cell}`;
                if (!c || c.type !== "warp" || !Number.isInteger(n.cell) || !(n.blendId ? c.blendShapes?.find(m => m.id === n.blendId)?.forms[n.cell] : c.grid.cells[n.cell]) || i.has(h) || !f || ![f.rows, f.columns].every(m => Number.isInteger(m) && m >= 1 && m <= 16) || !Array.isArray(f.anchors) || f.anchors.length !== (f.rows + 1) * (f.columns + 1) || !f.handles)
                    throw new RangeError("Invalid Bezier record");
                if (f.residual && f.residual.some(m => !Number.isFinite(m)))
                    throw new RangeError("Invalid Bezier residual");
                i.add(h);
                for (const m of [...f.anchors, ...Object.values(f.handles)])
                    if (!Array.isArray(m) || m.length !== 2 || m.some(u => !Number.isFinite(u)))
                        throw new RangeError("Invalid Bezier point");
                for (let m = 0; m <= f.rows; m++)
                    for (let u = 0; u <= f.columns; u++)
                        for (const g of ["left", "right", "top", "bottom"])
                            if (!f.handles[`${m}:${u}:${g}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (Xr(e), r.skeletonCalibration && Lr(r.skeletonCalibration), r.skeletonEnabled !== void 0 && typeof r.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const a = (i, n, f = []) => {
            if (!i || typeof i != "object" || Array.isArray(i) || n.some(c => !(c in i)) || Object.keys(i).some(c => ![...n, ...f].includes(c)))
                throw new RangeError("Invalid authoring fields");
        };
        if (a(r, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), Yr(r.regeneration), r.generation !== void 0 && Vr(r.generation, r.layers), nr(e), $r(e), or(e), Tr(e), a(r.canvas, ["width", "height"]), !Array.isArray(r.layers) || !Array.isArray(r.bones))
            throw new RangeError("Authoring arrays required");
        for (const i of r.layers)
            a(i, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const i of r.layers)
            i.classificationOverride !== void 0 && tr(i.classificationOverride), i.tags !== void 0 && Ur(i.tags);
        for (const i of r.bones) {
            if (a(i, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), i.deformerId !== void 0 && (typeof i.deformerId != "string" || !r.nativeCascade?.deformers.some(n => n.id === i.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (i.role !== void 0 && (typeof i.role != "string" || !i.role))
                throw new RangeError("Invalid bone role");
            if (i.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(i.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(i.drawableIds) || i.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(r.canvas.width) || !Number.isInteger(r.canvas.height) || r.canvas.width < 1 || r.canvas.height < 1 || r.canvas.width * r.canvas.height > 16777216 || r.layers.length > 256 || r.bones.length > 256)
            throw new RangeError("Authoring budget");
        const l = new Set, o = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(i => i.id)), s = i => {
            if (typeof i != "string" || !i || i.length > 240 || o.has(i))
                throw new RangeError("Authoring duplicate ID");
            o.add(i);
        };
        function d(i) {
            const n = new Map(i.map(f => [f.id, f]));
            for (const f of i) {
                const c = new Set([f.id]);
                let h = f.parentId;
                for (; h !== null;) {
                    if (c.has(h) || !n.has(h))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    c.add(h), h = n.get(h).parentId;
                }
            }
        }
        for (const i of r.layers) {
            if (s(i.id), i.meshId) {
                if (l.has(i.meshId))
                    throw new RangeError("Duplicate layer mesh");
                l.add(i.meshId);
            }
            if (typeof i.name != "string" || typeof i.visible != "boolean" || !["group", "raster"].includes(i.kind) || !Number.isFinite(i.opacity) || i.opacity < 0 || i.opacity > 1 || i.bounds.length !== 4 || !i.bounds.every(Number.isFinite) || i.bounds[2] < i.bounds[0] || i.bounds[3] < i.bounds[1])
                throw new RangeError("Invalid source layer");
            if (i.parentId !== null && !r.layers.some(n => n.id === i.parentId && n.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (i.textureId && !e.textures?.some(n => n.id === i.textureId) || i.meshId && !e.meshes.some(n => n.id === i.meshId))
                throw new RangeError("Missing layer resource");
        }
        dt(e), ot(e), Kr(e), qr(e), Dr(e), rt(e), Zr(e), et(e), d(r.layers), d(r.bones);
        const t = new Set;
        for (const i of r.bones) {
            if (i.ikTarget && (Object.keys(i.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(i.ikTarget.x) || !Number.isFinite(i.ikTarget.y) || typeof i.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (i.ik && (Object.keys(i.ik).some(f => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(f)) || !Number.isInteger(i.ik.chainLength) || i.ik.chainLength < 1 || i.ik.chainLength > 32 || !Number.isInteger(i.ik.iterations) || i.ik.iterations < 1 || i.ik.iterations > 256 || !Number.isFinite(i.ik.tolerance) || i.ik.tolerance < 1e-8 || i.ik.tolerance > 1 || ![-1, 0, 1].includes(i.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            s(i.id);
            const n = e.parameters.find(f => f.id === i.parameterId);
            if (!n || n.min < i.minAngle || n.max > i.maxAngle || typeof i.name != "string" || i.head.length !== 2 || i.tail.length !== 2 || ![...i.head, ...i.tail, i.minAngle, i.maxAngle, i.direction].every(f => Number.isFinite(Math.fround(f))) || i.minAngle >= i.maxAngle || Math.hypot(i.tail[0] - i.head[0], i.tail[1] - i.head[1]) < 1e-8 || Math.abs(i.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const f of i.drawableIds) {
                if (t.has(f) || !e.meshes.some(c => c.id === f))
                    throw new RangeError("Invalid or duplicate bone binding");
                t.add(f);
            }
        }
    }
    function be(e) {
        if (Pr(e), e.materialLibrary !== void 0 && rr(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && rr(e.materialLibrary), ct(e), Fr(e), jr(e), e.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const r = new Set, a = new Map, l = t => {
            if (typeof t != "string" || !t || t.length > 256 || r.has(t))
                throw new RangeError("Duplicate/empty ID");
            r.add(t);
        };
        for (const t of e.parameters) {
            if (l(t.id), t.kind !== void 0 && !["normal", "blend_shape"].includes(t.kind))
                throw new RangeError("Invalid parameter kind");
            if (t.repeat !== void 0 && typeof t.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (t.kind === "blend_shape" && (e.meshes.some(i => i.grid.axes.some(n => n.parameterId === t.id)) || e.rotations.some(i => i.angleParameterId === t.id) || e.authoring?.bones.some(i => i.parameterId === t.id) || e.authoring?.appearanceForms?.some(i => i.axes.some(n => n.parameterId === t.id)) || e.authoring?.partForms?.some(i => i.axes.some(n => n.parameterId === t.id)) || e.p1Effects?.physics?.input === t.id || e.p1Effects?.physics?.output === t.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (t.name !== void 0 && (typeof t.name != "string" || !t.name.trim() || t.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![t.min, t.max, t.defaultValue].every(i => Number.isFinite(Math.fround(i))) || t.min >= t.max || t.defaultValue < t.min || t.defaultValue > t.max)
                throw new RangeError("Invalid parameter range");
            a.set(t.id, t);
        }
        const o = new Map;
        for (const t of e.textures ?? []) {
            if (l(t.id), !Number.isInteger(t.width) || !Number.isInteger(t.height) || t.width < 1 || t.height < 1 || t.width * t.height > 2048 * 2048 || t.rgba.length !== t.width * t.height * 4)
                throw new RangeError("Invalid texture");
            o.set(t.id, t);
        }
        if (e.p1Effects) {
            const t = e.p1Effects.maskRect;
            if (t && (!Array.isArray(t) || t.length !== 4 || t.some(n => !Number.isFinite(n)) || t[0] >= t[2] || t[1] >= t[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const i = e.p1Effects.physics;
            if (i && (!a.has(i.input) || !a.has(i.output) || i.input === i.output))
                throw new RangeError("Invalid physics references");
        }
        const s = new Map(e.rotations.map(t => [t.id, t]));
        for (const t of e.rotations)
            if (l(t.id), typeof t.transform.flipX != "boolean" || typeof t.transform.flipY != "boolean" || t.angleParameterId !== null && !a.has(t.angleParameterId) || t.angleParameterId === null && t.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(t.degreesPerUnit)) || ![t.transform.angleDegrees, t.transform.scale, t.transform.ox, t.transform.oy].every(i => Number.isFinite(Math.fround(i))))
                throw new RangeError("Invalid rotation reference/value");
        const d = t => {
            const i = new Set;
            for (; t !== null;) {
                if (i.has(t))
                    throw new RangeError("Cyclic parent");
                i.add(t);
                const n = s.get(t);
                if (!n)
                    throw new RangeError("Missing parent");
                t = n.parentId;
            }
        };
        for (const t of e.rotations)
            d(t.id);
        for (const t of e.meshes) {
            l(t.id), d(t.parentId);
            let i = 1;
            const n = new Set;
            for (const c of t.grid.axes) {
                if (!a.has(c.parameterId) || n.has(c.parameterId) || !c.keys.length)
                    throw new RangeError("Invalid grid axis");
                n.add(c.parameterId);
                for (let h = 0; h < c.keys.length; h++)
                    if (!Number.isFinite(c.keys[h]) || h > 0 && c.keys[h] <= c.keys[h - 1])
                        throw new RangeError("Invalid keys");
                i *= c.keys.length;
            }
            if (i !== t.grid.cellCount || i > 1e6 || t.forms.length !== i)
                throw new RangeError("Invalid grid size");
            const f = t.forms[0]?.length ?? 0;
            if (f !== 0 && f < 6 || f > 131072 || f % 2 || t.forms.some(c => c.length !== f || c.some(h => !Number.isFinite(h))))
                throw new RangeError("Invalid forms");
            if (t.textureId !== void 0 && (!o.has(t.textureId) || !t.uvs || t.uvs.length !== f || t.uvs.some(c => !Number.isFinite(c))))
                throw new RangeError("Invalid texture reference/UV");
            if (t.textureId === void 0 && t.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!t.indices.length && f !== 0 || t.indices.length > 196608 || t.indices.length % 3 || t.indices.some(c => c >= f / 2))
                throw new RangeError("Invalid topology");
        }
    }
    const sr = Math.fround;
    function re(e, r) {
        let a = [{ linearIndex: 0, weight: 1 }], l = 1;
        for (const o of e.axes) {
            const s = r[o.parameterId];
            if (s === void 0)
                throw new RangeError(`Missing parameter: ${o.parameterId}`);
            const d = Qe(o.keys, s);
            if (!d)
                return null;
            if (d.fraction > 0) {
                const t = [];
                for (const i of a)
                    t.push({ linearIndex: i.linearIndex + d.index * l, weight: i.weight * (1 - d.fraction) }), t.push({ linearIndex: i.linearIndex + (d.index + 1) * l, weight: i.weight * d.fraction });
                a = t;
            }
            else
                a = a.map(t => ({ linearIndex: t.linearIndex + d.index * l, weight: t.weight }));
            l *= o.keys.length;
        }
        return a;
    }
    function ue(e, r, a) {
        if (r.length !== e.cellCount || !r.length)
            throw new RangeError("Incomplete dense forms");
        const l = r[0].length;
        if (l % 2 || r.some(d => d.length !== l || d.some(t => !Number.isFinite(t))))
            throw new RangeError("Invalid position form");
        const o = re(e, a);
        if (!o)
            return null;
        const s = new Float32Array(l);
        for (const d of o) {
            const t = r[d.linearIndex];
            if (!t)
                throw new RangeError("Missing selected cell");
            for (let i = 0; i < l; i++)
                s[i] = sr(s[i] + sr(t[i] * d.weight));
        }
        if (s.some(d => !Number.isFinite(d)))
            throw new RangeError("Position sampling overflow");
        return s;
    }
    function ft(e, r, a) {
        if (a <= 0)
            return [];
        var l = e.keys;
        if (l.length < 2)
            return [];
        for (var o = 0; (o + 1 | 0) < l.length && l[o + 1 | 0] <= r;)
            o = o + 1 | 0;
        var s = (o + 1 | 0) < l.length ? l[o + 1 | 0] - l[o] : 0, d = r <= l[0] || (o + 1 | 0) >= l.length ? 0 : s > 0 ? (r - l[o]) / s : 0, t = [], i = (1 - d) * a;
        o !== e.neutralIndex && i > 0 && t.push({ index: o, weight: i });
        var n = d * a;
        return d > 0 && (o + 1 | 0) !== e.neutralIndex && n > 0 && t.push({ index: o + 1 | 0, weight: n }), t;
    }
    function ht(e, r) {
        var a = 1;
        e: for (const m of e) {
            var l = m.points;
            if (l.length === 0)
                continue e;
            var o = r(m.parameterId), s;
            if (o <= l[0].value)
                s = l[0].weight;
            else if (o >= l[l.length - 1].value)
                s = l[l.length - 1].weight;
            else {
                for (var d = 0; (d + 1 | 0) < l.length && l[d + 1 | 0].value <= o;)
                    d = d + 1 | 0;
                var t = l[d], i = l[d + 1 | 0], n = i.value - t.value, f;
                if (n > 0) {
                    var c = (o - t.value) / n;
                    f = t.weight + c * (i.weight - t.weight);
                }
                else
                    f = t.weight;
                s = f;
            }
            var h = s;
            h < a && (a = h);
        }
        return a;
    }
    function ir(e, r, a) { return ft(e, r, ht(e.limits ?? [], l => a[l])); }
    const Te = (e, r) => e[r] ?? (r === "angleDegrees" ? 0 : 1), De = (e, r, a) => e[r] ?? Array(a).fill(r === "multiplyColor" ? 1 : 0);
    function mt(e, r, a, l) {
        if (!e.blendShapes?.length)
            return r;
        const o = K(e.grid.axes), s = e.grid.cells, d = Array(o.cellCount);
        for (const f of s) {
            let c = 0, h = 1;
            for (let m = 0; m < f.coordinate.length; m++)
                c += f.coordinate[m] * h, h *= o.axes[m].keys.length;
            d[c] = f.form;
        }
        const t = f => ue(o, d.map(c => Float32Array.of(Te(c, f), 0)), l)[0], i = (f, c) => ue(o, d.map(h => Float32Array.from(De(h, f, c))), l), n = { ...r };
        for (const f of e.blendShapes)
            for (const c of ir(f, a[f.parameterId], a)) {
                const h = f.forms[c.index];
                if (h) {
                    for (const m of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && m !== "opacity")
                            continue;
                        const u = (Te(h, m) - t(m)) * c.weight;
                        n[m] = (n[m] ?? Te(r, m)) + u;
                    }
                    for (const [m, u] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && m === "origin" || e.type === "rotation" && m === "controlPoints")
                            continue;
                        const g = i(m, u), p = De(h, m, u), y = De(n, m, u);
                        n[m] = Array.from({ length: u }, (E, w) => m.endsWith("Color") && w === 3 ? y[w] : y[w] + (p[w] - g[w]) * c.weight);
                    }
                }
            }
        n.opacity = Math.max(0, Math.min(1, n.opacity ?? 1));
        for (const f of ["multiplyColor", "screenColor"])
            n[f] && (n[f] = n[f].map(c => Math.max(0, Math.min(1, c))));
        return n;
    }
    const ar = e => Math.min(1, Math.max(0, e));
    function gt(e, r) {
        return Object.fromEntries(e.parameters.map(a => {
            const l = r[a.id] ?? a.defaultValue;
            if (!Number.isFinite(l))
                throw new RangeError("Invalid object blend input");
            return [a.id, Math.fround(Math.max(a.min, Math.min(a.max, l)))];
        }));
    }
    function ut(e, r, a) {
        const l = e.authoring?.parts ?? [], o = l.find(d => d.id === r);
        if (!o)
            throw new RangeError("Missing Part");
        if (o.drawOrder !== void 0)
            return o.drawOrder;
        const s = e.meshes.filter(d => {
            let t = e.authoring?.appearances?.find(i => i.meshId === d.id)?.partId ?? null;
            for (; t !== null;) {
                if (t === r)
                    return !0;
                t = l.find(i => i.id === t)?.parentId ?? null;
            }
            return !1;
        }).map(d => Se(e, { kind: "mesh", id: d.id }, a).drawOrder);
        return s.length ? Math.min(...s) : 0;
    }
    function Se(e, r, a, l = !0) {
        const o = e.authoring;
        if (r.kind === "glue")
            return { intensity: (l ? ee(e, r)?.intensity : void 0) ?? o.glues.find(n => n.id === r.id).intensity };
        const s = r.kind === "part" ? o.parts.find(n => n.id === r.id) : void 0, d = o?.appearances?.find(n => n.meshId === r.id), t = { opacity: s?.opacity ?? d?.opacity ?? 1, multiply: d?.multiply ?? [1, 1, 1], screen: d?.screen ?? [0, 0, 0] };
        if (s && (t.drawOrder = ut(e, s.id, a)), !s) {
            const n = e.meshes.find(c => c.id === r.id), f = ue(n.grid, n.forms, a);
            if (!f)
                throw new RangeError("Missing object blend mesh reference");
            t.positions = Array.from(f), t.drawOrder = d?.drawOrder ?? 0;
        }
        const i = s ? o?.partForms?.find(n => n.partId === r.id) : o?.appearanceForms?.find(n => n.meshId === r.id);
        if (i) {
            const n = re(K(i.axes), a);
            if (!n)
                throw new RangeError("Missing object blend channel reference");
            let f = 0, c = 0;
            const h = [0, 0, 0], m = [0, 0, 0];
            for (const u of n) {
                const g = i.forms[u.linearIndex];
                f += u.weight * g.opacity, "drawOrder" in g && (c += u.weight * g.drawOrder);
                for (let p = 0; p < 3; p++)
                    h[p] += u.weight * (g.multiply?.[p] ?? 1), m[p] += u.weight * (g.screen?.[p] ?? 0);
            }
            t.opacity = s ? f : t.opacity * f, t.multiply = h, t.screen = m, s || (t.drawOrder = c);
        }
        return l ? { ...t, ...ee(e, r) } : t;
    }
    function pt(e, r) { return Se(e, r, Object.fromEntries(e.parameters.map(a => [a.id, a.defaultValue])), !1); }
    function wt(e, r, a, l) {
        for (const o of ["opacity", "drawOrder", "intensity"])
            r[o] !== void 0 && (e[o] = (e[o] ?? 0) + l * (r[o] - a[o]));
        for (const o of ["positions", "multiply", "screen"])
            r[o] !== void 0 && (e[o] = r[o].map((s, d) => (e[o]?.[d] ?? 0) + l * (s - a[o][d])));
    }
    function ve(e, r, a) {
        const l = e.authoring?.objectBlendShapes?.filter(t => t.target.kind === r.kind && t.target.id === r.id), o = {};
        if (!l?.length)
            return o;
        const s = gt(e, a), d = pt(e, r);
        for (const t of l) {
            const i = { ...t.binding, id: t.id, forms: t.binding.forms.map(() => null) };
            for (const n of ir(i, s[i.parameterId], s)) {
                const f = t.binding.forms[n.index];
                f && wt(o, f, d, n.weight);
            }
        }
        return o;
    }
    function Be(e, r) {
        const a = { ...e };
        for (const l of ["opacity", "intensity", "drawOrder"])
            r[l] !== void 0 && e[l] !== void 0 && (a[l] = l === "drawOrder" ? e[l] + r[l] : ar(e[l] + r[l]));
        for (const l of ["positions", "multiply", "screen"])
            r[l] && e[l] && (a[l] = e[l].map((o, s) => l === "positions" ? o + r[l][s] : ar(o + r[l][s])));
        return a;
    }
    function yt(e, r, a) { return Be(Se(e, { kind: "glue", id: r }, a), ve(e, { kind: "glue", id: r }, a)).intensity; }
    const pe = [1, 0, 0, 1, 0, 0];
    function Ce(e, r) { const [a, l, o, s, d, t] = e, [i, n, f, c, h, m] = r; return [a * i + o * n, l * i + s * n, a * f + o * c, l * f + s * c, a * h + o * m + d, l * h + s * m + t]; }
    function lr(e, r, a) { return [e[0] * r + e[2] * a + e[4], e[1] * r + e[3] * a + e[5]]; }
    function dr(e, r, a) {
        const l = e.authoring?.bones ?? [], o = new Map;
        function s(d) {
            if (a?.has(d))
                return o.set(d, pe), pe;
            const t = o.get(d);
            if (t)
                return t;
            const i = l.find(y => y.id === d), n = e.parameters.find(y => y.id === i.parameterId), f = Math.max(n.min, Math.min(n.max, r[i.parameterId] ?? n.defaultValue)) * i.direction * Math.PI / 180, c = Math.cos(f), h = Math.sin(f), [m, u] = i.head, g = [c, h, -h, c, m - c * m + h * u, u - h * m - c * u], p = Ce(i.parentId === null ? pe : s(i.parentId), g);
            return o.set(d, p), p;
        }
        for (const d of l)
            s(d.id);
        return o;
    }
    function cr(e, r, a, l, o = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return pe;
        const s = e.authoring?.skins?.find(t => t.meshId === r);
        if (s) {
            const t = s.vertices[a];
            if (!t.length)
                return pe;
            if (s.mode === "joint-angle" && t.length === 2) {
                const n = l.get(t[0].boneId), f = e.authoring.bones.find(y => y.id === t[1].boneId), c = e.parameters.find(y => y.id === f.parameterId), h = Math.max(c.min, Math.min(c.max, o[c.id] ?? c.defaultValue)) * f.direction * t[1].weight * Math.PI / 180, m = Math.cos(h), u = Math.sin(h), [g, p] = f.head;
                return Ce(n, [m, u, -u, m, g - m * g + u * p, p - u * g - m * p]);
            }
            const i = [0, 0, 0, 0, 0, 0];
            for (const n of t) {
                const f = l.get(n.boneId);
                for (const c of [0, 1, 2, 3, 4, 5])
                    i[c] += n.weight * f[c];
            }
            return i;
        }
        const d = e.authoring?.bones.find(t => t.drawableIds.includes(r));
        return d ? l.get(d.id) : pe;
    }
    function bt(e, r) { const a = `DeformSkel_${e.id.replace(/[^\p{L}\p{N}_]/gu, "")}`, l = (e.role ?? "").toUpperCase(), o = ["UPPER_BODY", "LOWER_BODY"].includes(l) ? r.has("DeformSkelTorso") ? "DeformSkelTorso" : void 0 : r.has(a) ? a : ["THIGH", "SHIN", "FOOT", "LEG", "CALF"].includes(l) && r.has("DeformLegs") ? "DeformLegs" : void 0; return e.deformerId ?? o; }
    function vt(e, r, a, l = {}) {
        const o = e.parameters.filter(d => r.has(d.id));
        let s = 4;
        for (;;) {
            const d = o.map(t => {
                const i = Math.min(128, Math.max(1, Math.ceil((t.max - t.min) / s))), n = new Set([t.min, t.max, t.defaultValue, Math.min(t.max, Math.max(t.min, 0))].map(Math.fround));
                l[t.id] !== void 0 && n.add(Math.fround(l[t.id]));
                for (let f = 1; f < i; f++)
                    n.add(Math.fround(t.min + (t.max - t.min) * f / i));
                return { parameterId: t.id, keys: [...n].sort((f, c) => f - c) };
            });
            if (d.reduce((t, i) => t * i.keys.length, 1) <= a || o.every(t => t.max - t.min <= s))
                return d;
            s *= 1.25;
        }
    }
    function It(e, r, a) {
        const l = e.authoring;
        if (!l?.bones.length || l.skeletonEnabled === !1)
            return;
        const o = l.nativeCascade?.bindings.find(N => N.meshId === r);
        if (!o)
            return;
        const s = l.skins?.find(N => N.meshId === r), d = new Set(s ? s.vertices.flatMap(N => N.filter(A => A.weight > 0).map(A => A.boneId)) : l.bones.filter(N => N.drawableIds.includes(r)).map(N => N.id));
        if (!d.size)
            return;
        const t = new Map(l.nativeCascade.deformers.map(N => [N.id, N])), i = new Set;
        for (let N = o.parentId; N; N = t.get(N).parentId)
            i.add(N);
        const n = new Set(l.bones.filter(N => i.has(bt(N, t) ?? "")).map(N => N.id));
        if ([...d].every(N => n.has(N)))
            return;
        const f = new Set;
        for (const N of d) {
            const A = l.bones.find(I => I.id === N);
            n.has(N) || (f.add(A.parameterId), A.parentId && d.add(A.parentId));
        }
        const c = e.meshes.find(N => N.id === r), h = Object.fromEntries(e.parameters.map(N => [N.id, N.defaultValue])), m = { ...h };
        for (const N of f)
            m[N] = 0;
        const u = ue(c.grid, c.forms, { ...h, ...o.skinPose }) ?? c.forms[0], g = N => o.parentId ? a(o.parentId, N) : void 0, p = g(m), y = Math.min(4096, Math.floor(65536 / c.grid.cellCount), Math.floor(6e6 / ((200 + 24 * u.length) * c.grid.cellCount))), E = vt(e, f, y, o.skinPose), w = new Map;
        function v(N) {
            const A = dr(e, N, n), I = g(N), S = new Float32Array(u.length);
            for (let C = 0; C < u.length; C += 2) {
                if (s && !s.vertices[C / 2].length)
                    continue;
                const b = u[C], R = u[C + 1], [x, M] = p?.apply(b, R) ?? [b, R], [P, k] = lr(cr(e, r, C / 2, A, N), x, -M);
                let F = I?.inverse?.(P, -k, [b, R], !0);
                if (I && F && !F.converged && (F = I.inverse?.(P, -k, [.5, .5], !0)), I && (!F || !(F.residual <= 1e-4 * Math.max(1, Math.abs(P), Math.abs(k)))))
                    throw new RangeError("Cannot invert skinned mesh parent for " + r);
                S[C] = (F?.local[0] ?? P) - b, S[C + 1] = (F?.local[1] ?? -k) - R;
            }
            return S;
        }
        const O = E.reduce((N, A) => N * A.keys.length, 1) <= 4096 ? K(E) : null;
        function j(N) {
            if (!O)
                return v({ ...h, ...Object.fromEntries(E.map(I => [I.parameterId, N[I.parameterId] ?? h[I.parameterId]])) });
            const A = new Float32Array(u.length);
            for (const I of re(O, { ...h, ...N })) {
                let S = w.get(I.linearIndex);
                if (!S) {
                    const C = { ...h };
                    let b = I.linearIndex;
                    for (const R of E)
                        C[R.parameterId] = R.keys[b % R.keys.length], b = Math.floor(b / R.keys.length);
                    S = v(C), w.set(I.linearIndex, S);
                }
                for (let C = 0; C < A.length; C++)
                    A[C] = A[C] + I.weight * S[C];
            }
            return A;
        }
        return { axes: E, sample: j };
    }
    const fr = new WeakMap;
    function we(e) {
        const r = fr.get(e);
        if (r)
            return r;
        const a = new Map;
        for (const l of e.cells) {
            let o = 0, s = 1;
            if (e.axes.forEach((d, t) => { o = o + Math.imul(l.coordinate[t] ?? 0, s) | 0, s = Math.imul(s, d.keys.length); }), a.has(o))
                throw new RangeError(`keyform grid has two cells at linear index ${o}`);
            a.set(o, l);
        }
        return fr.set(e, a), a;
    }
    function Et(e, r) { return We({ axes: e }, r)?.[0]?.linearIndex ?? null; }
    function We(e, r) {
        const a = Object.create(null);
        for (const l of e.axes)
            a[l.parameterId] = r(l.parameterId);
        return re({ axes: e.axes }, a);
    }
    function Rt(e, r, a, l, o = null) { return At(e, r, l, o) ?? a; }
    function At(e, r, a, l = null) {
        if (l?.kind === "Scalar")
            return l.value;
        const o = e.get(r);
        if (!o)
            return null;
        const s = We(o, a);
        if (!s)
            return null;
        const d = we(o);
        let t = 0, i = !1;
        for (const n of s) {
            const f = d.get(n.linearIndex)?.form;
            f?.kind === "Scalar" && (i = !0, t += f.value * n.weight);
        }
        return i ? t : null;
    }
    function xt(e, r, a, l, o = null) {
        if (o?.kind === "Color")
            return o.color;
        const s = e.get(r);
        if (!s)
            return a;
        const d = We(s, l);
        if (!d)
            return a;
        const t = we(s);
        let i = 0, n = 0, f = 0, c = !1;
        for (const h of d) {
            const m = t.get(h.linearIndex)?.form;
            if (m?.kind !== "Color")
                continue;
            c = !0;
            const u = m.color;
            i += u.red * h.weight, n += u.green * h.weight, f += u.blue * h.weight;
        }
        return c ? { red: i, green: n, blue: f } : a;
    }
    function hr(e, r, a, l, o = null) {
        if (o?.kind === "Flag")
            return o.flag;
        const s = e.get(r);
        if (!s)
            return a;
        const d = Et(s.axes, l);
        if (d === null)
            return a;
        const t = we(s).get(d)?.form;
        return t?.kind === "Flag" ? t.flag : a;
    }
    function mr(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(r => ({ ...r, form: { ...r.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function kt(e, r, a) {
        const l = mr(e), o = K(e.grid.axes), s = re(o, r);
        if (!s)
            throw new RangeError("Native pose out of grid");
        const d = f => { let c = f; const h = o.axes.map(m => { const u = c % m.keys.length; return c = Math.floor(c / m.keys.length), u; }); return l.grid.cells.find(m => m.coordinate.every((u, g) => u === h[g])).form; }, t = (f, c, h) => Array.from({ length: c }, (m, u) => s.reduce((g, p) => g + (d(p.linearIndex)[f]?.[u] ?? h) * p.weight, 0)), i = d(s[0].linearIndex), n = { opacity: s.reduce((f, c) => f + (d(c.linearIndex).opacity ?? 1) * c.weight, 0), multiplyColor: t("multiplyColor", 4, 1), screenColor: t("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: t("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: t("origin", 2, 0), angleDegrees: s.reduce((f, c) => f + (d(c.linearIndex).angleDegrees ?? 0) * c.weight, 0), scale: s.reduce((f, c) => f + (d(c.linearIndex).scale ?? 1) * c.weight, 0), reflectX: i.reflectX ?? !1, reflectY: i.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: mt(e, n, r, a) }] } };
    }
    function Mt(e, r) {
        const a = e.geometryGrid;
        if (!a)
            return null;
        const l = re({ axes: a.axes }, Object.fromEntries(a.axes.map(d => [d.parameterId, r(d.parameterId)])));
        if (!l)
            return null;
        const o = new Float32Array(a.cells[0]?.form.positionDeltas.length ?? 0), s = we(a);
        for (const d of l) {
            const t = s.get(d.linearIndex)?.form;
            if (t)
                for (let i = 0; i < o.length; i++)
                    o[i] = o[i] + d.weight * t.positionDeltas[i];
        }
        return o;
    }
    function Ot(e, r) {
        const a = Mt(e, r);
        if (e.geometryGrid && a === null)
            return null;
        const l = e.mesh.positions.slice();
        if (a)
            for (let o = 0; o < l.length; o++)
                l[o] = l[o] + (a[o] ?? 0);
        return l;
    }
    function Nt(e, r) {
        if (!e)
            return null;
        const a = re({ axes: e.axes }, Object.fromEntries(e.axes.map(s => [s.parameterId, r(s.parameterId)])));
        if (!a)
            return null;
        const l = we(e);
        let o = null;
        for (const s of a) {
            const d = l.get(s.linearIndex)?.form;
            if (d) {
                o ??= new Float32Array(d.controlPoints.length);
                for (let t = 0; t < o.length; t++)
                    o[t] = o[t] + s.weight * d.controlPoints[t];
            }
        }
        return o;
    }
    function St(e, r) {
        if (!e)
            return null;
        const a = re({ axes: e.axes }, Object.fromEntries(e.axes.map(n => [n.parameterId, r(n.parameterId)])));
        if (!a)
            return null;
        const l = we(e);
        let o = 0, s = 0, d = 0, t = 0, i = !1;
        for (const n of a) {
            const f = l.get(n.linearIndex)?.form;
            f && (i = !0, o += n.weight * f.originX, s += n.weight * f.originY, d += n.weight * f.angle, t += n.weight * f.scale);
        }
        return i ? { originX: o, originY: s, angle: d, scale: t } : null;
    }
    const W = Math.imul, ce = e => e | 0;
    function Ue(e, r, a, l, o, s, d, t) {
        if (o < 0 || s < 0 || o >= 1 || s >= 1)
            return !1;
        const i = r + 1 | 0, n = r * o, f = a * s, c = n - ce(n), h = f - ce(f), m = W(ce(f), i) + ce(n) | 0, u = W(m, 2), g = W(m + 1 | 0, 2), p = W(m + i | 0, 2), y = W((m + i | 0) + 1 | 0, 2);
        if (l) {
            const E = 1 - h;
            d[t] = e[g] * c * E + e[u] * (1 - c) * E + e[p] * (1 - c) * h + e[y] * c * h, d[t + 1 | 0] = E * e[g + 1 | 0] * c + e[u + 1 | 0] * (1 - c) * E + (1 - c) * e[p + 1 | 0] * h + c * e[y + 1 | 0] * h;
        }
        else if (c + h <= 1)
            d[t] = e[g] * c + e[u] * (1 - c - h) + e[p] * h, d[t + 1 | 0] = (1 - c - h) * e[u + 1 | 0] + e[g + 1 | 0] * c + e[p + 1 | 0] * h;
        else {
            const E = c - 1 + h;
            d[t] = e[p] * (1 - c) + e[y] * E + e[g] * (1 - h), d[t + 1 | 0] = E * e[y + 1 | 0] + (1 - c) * e[p + 1 | 0] + (1 - h) * e[g + 1 | 0];
        }
        return !0;
    }
    function _e(e, r, a, l, o, s, d) {
        const t = r + 1 | 0, i = W(a, t), n = e[0], f = e[1], c = e[W(r, 2)], h = e[W(r, 2) + 1 | 0], m = e[W(i, 2)], u = e[W(i, 2) + 1 | 0], g = e[W(r + i | 0, 2)], p = e[W(r + i | 0, 2) + 1 | 0], y = r * l, E = a * o, w = (g - n + (c - m)) * .5, v = (g - n - (c - m)) * .5, O = (p - f + (h - u)) * .5, j = (p - f - (h - u)) * .5, N = (n + c + m + g) * .25 - (g - n) * .5, A = (f + h + u + p) * .25 - (p - f) * .5;
        if (l <= -2 || l >= 3 || o <= -2 || o >= 3) {
            s[d] = w * l + N + v * o, s[d + 1 | 0] = j * o + O * l + A;
            return;
        }
        let I = 0, S = 0, C = 0, b = 0, R = 0, x = 0, M = 0, P = 0, k = 0, F = 0;
        if (l <= 0)
            if (I = (l + 2) * .5, k = N - 2 * w, F = A - 2 * O, o <= 0)
                M = n, P = f, S = (o + 2) * .5, R = N - 2 * v, C = k - 2 * v, x = A - 2 * j, b = F - 2 * j;
            else if (o < 1) {
                let L = ce(E), D, B;
                a === L ? (L = a - 1 | 0, B = a, D = a) : (B = L + 1 | 0, D = L + 1 | 0), S = E - L;
                const G = L / a;
                R = e[W(W(L, t), 2)], x = e[W(W(L, t), 2) + 1 | 0], M = e[W(W(B, t), 2)], P = e[W(W(B, t), 2) + 1 | 0], C = G * v + k, b = G * j + F, k = D / a * v + k, F = D / a * j + F;
            }
            else
                R = m, x = u, S = (o - 1) * .5, C = k + v, b = F + j, k = 3 * v + k, M = 3 * v + N, F = 3 * j + F, P = 3 * j + A;
        else if (l < 1)
            if (o <= 0) {
                let L = ce(y), D, B, G;
                r === L ? (L = r - 1 | 0, D = c, B = h, G = r) : (D = e[W(L + 1 | 0, 2)], B = e[W(L + 1 | 0, 2) + 1 | 0], G = L + 1 | 0), P = B, S = (o + 2) * .5, I = y - L;
                const Y = L / r;
                k = e[W(L, 2)], F = e[W(L, 2) + 1 | 0], M = D, C = Y * w + N - 2 * v, b = Y * O + A - 2 * j, R = G / r * w + N - 2 * v, x = G / r * O + A - 2 * j;
            }
            else if (o >= 1) {
                let L = ce(y), D, B;
                r === L ? (L = r - 1 | 0, B = r, D = r) : (B = L + 1 | 0, D = L + 1 | 0), S = (o - 1) * .5, I = y - L;
                const G = L / r;
                C = e[W(L + i | 0, 2)], b = e[W(L + i | 0, 2) + 1 | 0], R = e[W(i + B | 0, 2)], x = e[W(i + B | 0, 2) + 1 | 0], M = D / r * w + N + 3 * v, k = G * w + N + 3 * v, F = G * O + A + 3 * j, P = D / r * O + A + 3 * j;
            }
            else {
                s[d] = N + w * l + v * o, s[d + 1 | 0] = A + j * o + O * l;
                return;
            }
        else if (I = (l - 1) * .5, M = 3 * w + N, P = 3 * O + A, o <= 0)
            k = c, F = h, S = (o + 2) * .5, C = N + w - 2 * v, R = M - 2 * v, x = P - 2 * j, b = A + O - 2 * j;
        else if (o < 1) {
            let L = ce(E), D, B;
            a === L ? (L = a - 1 | 0, B = a, D = a) : (B = L + 1 | 0, D = L + 1 | 0), S = E - L, C = e[W(W(L, t) + r | 0, 2)], b = e[W(W(L, t) + r | 0, 2) + 1 | 0], k = e[W(W(B, t) + r | 0, 2)], F = e[W(W(B, t) + r | 0, 2) + 1 | 0];
            const G = L / a;
            R = G * v + M, x = G * j + P, M = D / a * v + M, P = D / a * j + P;
        }
        else
            C = g, b = p, S = (o - 1) * .5, R = M + v, x = P + j, k = N + w + 3 * v, M = 3 * v + M, F = A + O + 3 * j, P = 3 * j + P;
        I + S <= 1 ? (s[d] = (R - C) * I + C + (k - C) * S, s[d + 1 | 0] = (x - b) * I + b + (F - b) * S) : (s[d] = (k - M) * (1 - I) + M + (R - M) * (1 - S), s[d + 1 | 0] = (1 - I) * (F - P) + P + (1 - S) * (x - P));
    }
    const gr = Math.imul;
    function fe(e, r, a, l, o, s, d, t) { Ue(e, r, a, l, o, s, d, t) || _e(e, r, a, o, s, d, t); }
    function Ct(e, r, a, l, o, s) {
        var d = Ve(e.cp), t = l[o], i = l[o + 1 | 0], n = t, f = i, c = 34028235e31, h = 0;
        if (h < 20)
            e: do {
                h = h + 1 | 0, fe(e.cp, e.cols, e.rows, e.bilinear, t, i, s, 0);
                var m = s[0] - r, u = s[1] - a, g = m * m + u * u;
                if (g < c && (c = g, n = t, f = i), g <= d)
                    break e;
                fe(e.cp, e.cols, e.rows, e.bilinear, t + 1e-4, i, s, 0);
                var p = (s[0] - (m + r)) / 1e-4, y = (s[1] - (u + a)) / 1e-4;
                fe(e.cp, e.cols, e.rows, e.bilinear, t, i + 1e-4, s, 0);
                var E = (s[0] - (m + r)) / 1e-4, w = (s[1] - (u + a)) / 1e-4, v = p * w - E * y;
                if (Math.abs(v) < 1e-12)
                    break e;
                var O = (-m * w + E * u) / v, j = (-u * p + y * m) / v, N = O * O + j * j, A = Math.sqrt(N);
                if (A > .5) {
                    var I = .5 / A;
                    O = O * I, j = j * I;
                }
                t = t + O, i = i + j;
            } while (h < 20);
        l[o] = n, l[o + 1 | 0] = f;
    }
    function Pt(e, r, a, l, o, s, d) {
        var t = l[o], i = l[o + 1 | 0], n = t, f = i, c = 34028235e31, h = 0;
        if (h < 24)
            e: do {
                h = h + 1 | 0, fe(e.cp, e.cols, e.rows, e.bilinear, t, i, d, 0);
                var m = d[0] - r, u = d[1] - a, g = m * m + u * u;
                if (g < c && (c = g, n = t, f = i), g <= s)
                    break e;
                fe(e.cp, e.cols, e.rows, e.bilinear, t + 1e-4, i, d, 0);
                var p = (d[0] - (m + r)) / 1e-4, y = (d[1] - (u + a)) / 1e-4;
                fe(e.cp, e.cols, e.rows, e.bilinear, t, i + 1e-4, d, 0);
                var E = (d[0] - (m + r)) / 1e-4, w = (d[1] - (u + a)) / 1e-4, v = p * w - E * y;
                if (Math.abs(v) < 1e-12)
                    break e;
                t = t + (-m * w + E * u) / v, i = i + (-u * p + y * m) / v;
            } while (h < 24);
        l[o] = n, l[o + 1 | 0] = f;
    }
    function Ve(e) {
        var r = 34028235e31, a = -34028235e31, l = 34028235e31, o = -34028235e31, s = e.length / 2 | 0, d = 0;
        if (d < s)
            do {
                var t = d;
                d = d + 1 | 0;
                var i = e[gr(t, 2)], n = e[gr(t, 2) + 1 | 0], f = r;
                r = Math.min(f, i);
                var c = a;
                a = Math.max(c, i);
                var h = l;
                l = Math.min(h, n);
                var m = o;
                o = Math.max(m, n);
            } while (d < s);
        var u = a - r, g = o - l, p = Math.max(u, g), y = 1e-5 * p, E = Math.max(y, 1e-6);
        return E * E;
    }
    function jt(e, r, a, l, o, s) {
        if (!Number.isInteger(r) || !Number.isInteger(a) || r < 1 || a < 1 || e.length !== 2 * (r + 1) * (a + 1) || [...e, ...o, ...s].some(n => !Number.isFinite(n)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(s);
        Ct({ cp: e, cols: r, rows: a, bilinear: l }, Math.fround(o[0]), Math.fround(o[1]), d, 0, new Float32Array(8));
        const t = new Float32Array(2);
        fe(e, r, a, l, d[0], d[1], t, 0);
        const i = Math.hypot(t[0] - o[0], t[1] - o[1]);
        return { local: d, residual: i, converged: i * i <= Ve(e) };
    }
    function Ft(e, r, a, l, o, s) {
        if (!Number.isInteger(r) || !Number.isInteger(a) || r < 1 || a < 1 || e.length !== 2 * (r + 1) * (a + 1) || [...e, ...o, ...s].some(f => !Number.isFinite(f)))
            throw new RangeError("Invalid inverse input");
        const d = Float32Array.from(s), t = Ve(e);
        Pt({ cp: e, cols: r, rows: a, bilinear: l }, Math.fround(o[0]), Math.fround(o[1]), d, 0, t, new Float32Array(8));
        const i = new Float32Array(2);
        fe(e, r, a, l, d[0], d[1], i, 0);
        const n = Math.hypot(i[0] - o[0], i[1] - o[1]);
        return { local: d, residual: n, converged: n * n <= t };
    }
    const z = Math.fround;
    function ur(e) {
        const { angleDegrees: r, scale: a, flipX: l, flipY: o, ox: s, oy: d } = e;
        if (![r, a, s, d].every(m => Number.isFinite(z(m))))
            throw new RangeError("Invalid rotation");
        const t = z(z(z(r) * z(3.1415927)) / z(180)), i = z(Math.sin(t)), n = z(Math.cos(t)), f = z(a), c = l ? -1 : 1, h = o ? -1 : 1;
        return { c12: z(z(n * f) * c), c13: z(z(h * n) * f), c14: z(z(c * f) * i), c15: z(z(-i * f) * h), ox: z(s), oy: z(d) };
    }
    function pr(e, r, a) { return r = z(r), a = z(a), [z(z(z(e.c15 * a) + z(e.c12 * r)) + e.ox), z(z(z(a * e.c13) + z(r * e.c14)) + e.oy)]; }
    const U = Math.fround, Ie = U(3.1415927);
    function Lt(e, r) {
        const a = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || a.length !== 2 * (e.cols + 1) * (e.rows + 1) || a.some(l => !Number.isFinite(l)))
            throw new RangeError("Invalid cascade lattice");
        if (r)
            for (let l = 0; l < a.length; l += 2) {
                const o = r.apply(a[l], a[l + 1]);
                a[l] = o[0], a[l + 1] = o[1];
            }
        return { type: "warp", accY: r?.accY ?? 1, inverse(l, o, s, d = !1) { const t = (d ? Ft : jt)(a, e.cols, e.rows, e.bilinear, [l, o], s); return { ...t, local: [t.local[0], t.local[1]] }; }, apply(l, o) { const s = new Float32Array(2); return Ue(a, e.cols, e.rows, e.bilinear, U(l), U(o), s, 0) || _e(a, e.cols, e.rows, U(l), U(o), s, 0), [s[0], s[1]]; } };
    }
    function Tt(e, r) {
        const a = e.transform;
        let l = U(a.ox), o = U(a.oy), s = U(a.angleDegrees);
        const d = U((r?.accY ?? 1) * U(a.scale));
        if (r) {
            const i = U(r.type === "rotation" ? -10 : -.1), n = r.apply(l, o);
            let f = 0, c = 0, h = U(1);
            for (let u = 0; u < 10; u++) {
                let g = r.apply(l, U(o + U(i * h)));
                if (f = U(g[0] - n[0]), c = U(g[1] - n[1]), f !== 0 || c !== 0 || (g = r.apply(l, U(o - U(i * h))), f = U(n[0] - g[0]), c = U(n[1] - g[1]), f !== 0 || c !== 0))
                    break;
                h = U(h * U(.1));
            }
            let m = U(U(Math.atan2(i, 0)) - U(Math.atan2(c, f)));
            for (; m > Ie;)
                m = U(m - U(2 * Ie));
            for (; m < -Ie;)
                m = U(m + U(2 * Ie));
            s = U(s - U(U(m * 180) / Ie)), l = n[0], o = n[1];
        }
        const t = ur({ ...a, angleDegrees: s, scale: d, ox: l, oy: o });
        return { type: "rotation", accY: d, apply: (i, n) => pr(t, i, n), inverse(i, n, f) {
                const c = t.c12 * t.c13 - t.c15 * t.c14;
                if (Math.abs(c) < 1e-12)
                    return { local: f, residual: Math.hypot(i - t.ox, n - t.oy), converged: !1 };
                const h = i - t.ox, m = n - t.oy, u = [U((h * t.c13 - t.c15 * m) / c), U((t.c12 * m - t.c14 * h) / c)], g = pr(t, ...u);
                return { local: u, residual: Math.hypot(g[0] - i, g[1] - n), converged: !0 };
            } };
    }
    function Dt(e) {
        const r = new Map(e.map(s => [s.id, s]));
        if (r.size !== e.length)
            throw new RangeError("Duplicate cascade ID");
        const a = new Map, l = new Set, o = s => {
            const d = a.get(s);
            if (d)
                return d;
            const t = r.get(s);
            if (!t)
                throw new RangeError("Missing cascade parent");
            if (l.has(s))
                throw new RangeError("Cyclic cascade");
            l.add(s);
            const i = t.parentId === null ? void 0 : o(t.parentId), n = t.type === "warp" ? Lt(t, i) : Tt(t, i);
            return l.delete(s), a.set(s, n), n;
        };
        for (const s of e)
            o(s.id);
        return a;
    }
    function ze(e) {
        const r = K(e.axes), a = Array(r.cellCount);
        for (const l of e.cells) {
            if (l.coordinate.length !== r.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let o = 0;
            for (let s = 0; s < l.coordinate.length; s++) {
                const d = l.coordinate[s];
                if (!Number.isInteger(d) || d < 0 || d >= r.axes[s].keys.length)
                    throw new RangeError("Rig coordinate");
                o += d * r.axes.slice(0, s).reduce((t, i) => t * i.keys.length, 1);
            }
            if (a[o] !== void 0)
                throw new RangeError("Duplicate rig cell");
            a[o] = l.form;
        }
        for (let l = 0; l < a.length; l++)
            if (a[l] === void 0)
                throw new RangeError("Incomplete rig grid");
        return a;
    }
    function wr(e, r = {}) {
        const a = {};
        for (const o of e.parameters) {
            const s = r[o.id] ?? o.default;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid rig parameter");
            a[o.id] = Math.fround(Math.max(o.minimum, Math.min(o.maximum, s)));
        }
        return { nodes: e.deformers.map(o => {
                const s = ze(o.grid), d = K(o.grid.axes), t = c => ({ axes: d.axes, cells: o.grid.cells.map(h => ({ coordinate: h.coordinate, form: c(h.form) })) }), i = c => a[c] ?? 0;
                if (o.type === "warp") {
                    const c = Nt(t(h => ({ controlPoints: Float32Array.from(h.controlPoints ?? []) })), i);
                    if (!c)
                        throw new RangeError("Missing warp form");
                    return { id: o.id, parentId: o.parentId, type: "warp", cols: o.columns, rows: o.rows, bilinear: o.bilinear ?? !1, controlPoints: c };
                }
                const n = St(t(c => ({ originX: c.origin?.[0] ?? 0, originY: c.origin?.[1] ?? 0, angle: c.angleDegrees ?? 0, scale: c.scale ?? 1 })), i);
                if (!n)
                    throw new RangeError("Missing rotation form");
                let f = 0;
                for (let c = 0; c < d.axes.length; c++) {
                    const h = d.axes[c], m = a[h.parameterId];
                    let u = 0;
                    for (; u + 1 < h.keys.length && h.keys[u + 1] <= m;)
                        u++;
                    f += u * d.axes.slice(0, c).reduce((g, p) => g * p.keys.length, 1);
                }
                return { id: o.id, parentId: o.parentId, type: "rotation", transform: { ox: n.originX, oy: n.originY, angleDegrees: Math.fround((o.baseAngle ?? 0) + n.angle), scale: n.scale, flipX: s[f].reflectX ?? !1, flipY: s[f].reflectY ?? !1 } };
            }), values: a };
    }
    function Ee(e, r = {}) { const { nodes: a, values: l } = wr(e, r); return { worlds: Dt(a), values: l }; }
    function Bt(e, r = {}) {
        const { worlds: a, values: l } = Ee(e, r);
        return e.drawables.map(o => {
            ze(o.grid);
            const s = Ot({ mesh: { positions: new Float32Array(o.positions) }, geometryGrid: { axes: K(o.grid.axes).axes, cells: o.grid.cells.map(i => ({ coordinate: i.coordinate, form: { positionDeltas: new Float32Array(i.form.vertexOffsets ?? o.positions.map(() => 0)) } })) } }, i => l[i] ?? 0);
            if (!s || s.length !== o.positions.length)
                throw new RangeError("Invalid mesh form");
            const d = new Float32Array(s.length), t = o.parentId === null ? void 0 : a.get(o.parentId);
            if (o.parentId !== null && !t)
                throw new RangeError("Missing mesh parent");
            for (let i = 0; i < d.length; i += 2) {
                const n = s[i], f = s[i + 1], c = t?.apply(n, f) ?? [n, f];
                d[i] = c[0], d[i + 1] = -c[1];
            }
            return { id: o.id, positions: d };
        });
    }
    function Re(e, r = {}, a = !0) { return yr(e, r, a)?.rig ?? null; }
    function yr(e, r, a) {
        const l = e.authoring?.nativeCascade;
        if (!l)
            return null;
        const o = Object.fromEntries(e.parameters.map(t => [t.id, t.defaultValue])), s = Object.fromEntries(e.parameters.map(t => [t.id, Math.fround(Math.min(t.max, Math.max(t.min, r[t.id] ?? t.defaultValue)))]));
        return { rig: { parameters: e.parameters.map(t => ({ id: t.id, minimum: t.min, maximum: t.max, default: t.defaultValue })), deformers: l.deformers.map(t => {
                    let i = t;
                    if (t.channelGrids) {
                        const n = new Map(Object.entries(t.channelGrids).map(([c, h]) => [c, { axes: K(h.axes).axes, cells: h.cells }])), f = c => s[c] ?? 0;
                        i = { ...t, grid: { ...t.grid, cells: t.grid.cells.map(c => { const h = { ...c.form, ...t.channelOverrides }, m = (u, g) => { const p = xt(n, u, { red: g[0], green: g[1], blue: g[2] }, f); return [p.red, p.green, p.blue]; }; return { ...c, form: { ...c.form, opacity: Rt(n, "opacity", h.opacity ?? 1, f), reflectX: hr(n, "reflectX", h.reflectX ?? !1, f), reflectY: hr(n, "reflectY", h.reflectY ?? !1, f), multiplyColor: m("multiplyColor", h.multiplyColor ?? [1, 1, 1]), screenColor: m("screenColor", h.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                    }
                    return i.blendShapes?.length ? kt(i, s, o) : mr(i);
                }), drawables: a ? l.bindings.map(t => {
                    const i = e.meshes.find(f => f.id === t.meshId), n = ee(e, { kind: "mesh", id: i.id })?.positions;
                    return { id: i.id, parentId: t.parentId, positions: Array.from(ve(e, { kind: "mesh", id: i.id }, s).positions ?? Array(i.forms[0].length).fill(0)), grid: { axes: i.grid.axes.map(f => ({ parameterId: f.parameterId, keys: Array.from(f.keys) })), cells: i.forms.map((f, c) => {
                                const h = [];
                                for (const m of i.grid.axes)
                                    h.push(c % m.keys.length), c = Math.floor(c / m.keys.length);
                                return { coordinate: h, form: { vertexOffsets: n ?? Array.from(f) } };
                            }) } };
                }) : [] }, values: s };
    }
    function Wt(e, r) { return It(e, r, (a, l) => Ee(Re(e, l, !1), l).worlds.get(a)); }
    function Ut(e, r) {
        const a = Re(e, r);
        if (!a)
            return [];
        const l = a.drawables.map(o => { const s = Wt(e, o.id)?.sample(r); return s ? { ...o, positions: o.positions.map((d, t) => d + s[t]) } : o; });
        return Bt({ ...a, drawables: l }, r);
    }
    function _t(e, r, a) {
        const l = e.authoring?.nativeCascade, o = l?.bindings.find(n => n.meshId === r), s = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] };
        let d = o?.parentId ?? null;
        if (d === null)
            return s;
        const { rig: t, values: i } = yr(e, a, !1);
        for (; d !== null;) {
            const n = t.deformers.find(m => m.id === d);
            l.deformers.find(m => m.id === d).enabled === !1 && (s.opacity = 0);
            const c = ze(n.grid), h = ue(K(n.grid.axes), c.map(m => Float32Array.of(m.opacity ?? 1, 0, ...(m.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(m.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), i);
            s.opacity = Math.fround(s.opacity * h[0]);
            for (let m = 0; m < 3; m++)
                s.multiply[m] = Math.fround(s.multiply[m] * h[2 + m]), s.screen[m] = Math.fround(s.screen[m] + h[5 + m] - Math.fround(s.screen[m] * h[5 + m]));
            d = n.parentId;
        }
        return s;
    }
    function Vt(e, r, a, l, o, s = e, d = 1, t = 1) {
        if (l.version !== 1 || e.length !== (r + 1) * (a + 1) * 2 || o.length !== l.segments || s.length % 2 || d <= 0 || t <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (o.every(T => T === 0))
            return [...s];
        const i = (T, V) => [e[(T * (a + 1) + V) * 2] * d, e[(T * (a + 1) + V) * 2 + 1] * t], n = (T, V) => [(T[0] + V[0]) / 2, (T[1] + V[1]) / 2], f = n(i(0, 0), i(0, a)), c = n(i(r, 0), i(r, a)), h = n(i(0, 0), i(r, 0)), m = n(i(0, a), i(r, a)), u = l.fulcrum === "TOP" || l.fulcrum === "BOTTOM", [g, p] = l.fulcrum === "TOP" ? [f, c] : l.fulcrum === "BOTTOM" ? [c, f] : l.fulcrum === "LEFT" ? [h, m] : [m, h], y = p[0] - g[0], E = p[1] - g[1], w = Math.max(1e-4, Math.hypot(y, E)), v = u ? m[0] - h[0] : c[0] - f[0], O = u ? m[1] - h[1] : c[1] - f[1], j = -E * v + y * O < 0 ? -1 : 1, N = l.placement.tilt * Math.PI / 180, A = y / w * Math.cos(N) - j * E / w * Math.sin(N), I = E / w * Math.cos(N) + j * y / w * Math.sin(N), S = l.kind === "LATERAL" ? m[0] - h[0] : c[0] - f[0], C = l.kind === "LATERAL" ? m[1] - h[1] : c[1] - f[1], b = -I * S + A * C < 0 ? -1 : 1, R = -I * b, x = A * b, M = Math.max(1e-4, u ? Math.hypot(m[0] - h[0], m[1] - h[1]) : Math.hypot(c[0] - f[0], c[1] - f[1])), P = g[0] + y * l.placement.x - j * E / w * M * l.placement.y, k = g[1] + E * l.placement.x + j * y / w * M * l.placement.y, F = l.segments, L = 1 + 3 * l.softness, D = (T, V) => Math.max(0, Math.min(1, (T - V / F) * F)) ** L, B = T => o.reduce((V, q, de) => V + q * (l.flip ? -1 : 1) * D(T, de), 0) / F, G = T => {
            let V = 0;
            for (let q = 0; q < 128; q++) {
                let de = 0;
                for (let ge = 0; ge < F; ge++)
                    de += D((q + .5) / 128, ge) / F;
                V += Math.sin(T * de);
            }
            return V / 128;
        };
        let Y = 0, _ = 0, $ = 0, X = 0;
        if (l.magnitude > 0)
            for (let T = 0; T <= 3.2; T += .02) {
                const V = G(T);
                if (V >= l.magnitude) {
                    _ = T;
                    break;
                }
                V > X && (X = V, $ = T), Y = T;
            }
        if (_)
            for (let T = 0; T < 24; T++) {
                const V = (Y + _) / 2;
                G(V) < l.magnitude ? Y = V : _ = V;
            }
        const Q = _ ? (Y + _) / 2 : $, me = [], oe = [];
        let le = 1;
        for (let T = 0; T < s.length; T += 2) {
            const V = s[T] * d - P, q = s[T + 1] * t - k;
            me.push(V * A + q * I), oe.push(V * R + q * x), le = Math.max(le, me.at(-1) / w);
        }
        const se = le / 256, Me = [0], Oe = [0], Fe = [];
        for (let T = 0; T <= 256; T++)
            Fe.push(Q * B(T * se));
        for (let T = 1; T <= 256; T++) {
            const V = Q * B((T - .5) * se);
            Me.push(Me[T - 1] + se * Math.cos(V)), Oe.push(Oe[T - 1] + se * Math.sin(V));
        }
        const nn = l.kind === "LATERAL" ? u : !u, Mr = A * S + I * C < 0 ? -1 : 1, Je = [...s];
        return me.forEach((T, V) => {
            const q = T / w;
            if (q <= 0)
                return;
            let de, ge;
            if (nn) {
                const ye = Math.min(256, q / se), Z = Math.min(255, Math.floor(ye)), Ne = ye - Z, Or = (Fe[Z] + (Fe[Z + 1] - Fe[Z]) * Ne) * (1 - l.parallel), Xe = B(q), Nr = oe[V] * (1 + l.zoom * Math.abs(Xe));
                de = (Me[Z] + (Me[Z + 1] - Me[Z]) * Ne) * w - Nr * Math.sin(Or) - l.lift * w * Xe * Xe, ge = (Oe[Z] + (Oe[Z + 1] - Oe[Z]) * Ne) * w + Nr * Math.cos(Or);
            }
            else {
                const ye = .00390625, Z = Math.max(0, q - ye), Ne = Mr * l.magnitude * (B(q + ye) - B(Z)) / (q + ye - Z);
                de = T + Mr * l.magnitude * B(q) * w, ge = oe[V] / Math.sqrt(Math.max(.2, 1 + Ne)) * (1 + l.zoom * Math.abs(B(q)));
            }
            Je[V * 2] = (P + A * de + R * ge) / d, Je[V * 2 + 1] = (k + I * de + x * ge) / t;
        }), Je;
    }
    function zt(e, r, a) {
        const l = e.authoring, o = l?.warps ?? [];
        for (const s of r) {
            const d = o.filter(i => i.meshIds.includes(s.id));
            let t = d.find(i => !d.some(n => n.parentId === i.id));
            for (; t;) {
                const i = ue(K(t.axes), t.forms.map(p => Float32Array.from(p)), a);
                if (!i)
                    throw new RangeError("Missing warp form");
                const n = Array.from(i), f = [...l?.swings?.filter(p => p.warpId === t.id) ?? []], c = p => p.swingNative && (p.swingNative.shape.fulcrum === "TOP" || p.swingNative.shape.fulcrum === "BOTTOM") == (p.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                f.sort((p, y) => c(p) - c(y));
                for (const p of f) {
                    if (p.swingNative) {
                        const v = p.swingNative, O = v.parameterIds.map(N => { const A = e.parameters.find(S => S.id === N), I = a[N] ?? A.defaultValue; return I >= A.defaultValue ? (I - A.defaultValue) / (A.max - A.defaultValue || 1) : (I - A.defaultValue) / (A.defaultValue - A.min || 1); }), j = Vt(n, t.rows, t.cols, v.shape, O, Array.from(i), v.scale[0], v.scale[1]);
                        i.set(j);
                        continue;
                    }
                    const y = e.parameters.find(v => v.id === p.parameterId), E = a[y.id] ?? y.defaultValue, w = E >= y.defaultValue ? (E - y.defaultValue) / (y.max - y.defaultValue || 1) : (E - y.defaultValue) / (y.defaultValue - y.min || 1);
                    for (let v = 0; v < i.length; v += 2) {
                        const O = Math.floor(v / 2 / (t.cols + 1)) / t.rows;
                        i[v + (p.axis === "x" ? 0 : 1)] = i[v + (p.axis === "x" ? 0 : 1)] + w * p.amplitude * O;
                    }
                }
                const [h, m, u, g] = t.bounds;
                for (let p = 0; p < s.positions.length; p += 2) {
                    const y = (s.positions[p] - h) / u, E = (s.positions[p + 1] - m) / g;
                    Ue(i, t.cols, t.rows, t.bilinear, y, E, s.positions, p) || _e(i, t.cols, t.rows, y, E, s.positions, p);
                }
                t = o.find(p => p.id === t.parentId);
            }
        }
        for (const s of l?.glues ?? []) {
            const d = r.find(n => n.id === s.meshA), t = r.find(n => n.id === s.meshB);
            if (!d || !t)
                continue;
            const i = yt(e, s.id, a);
            for (const n of s.pairs)
                for (let f = 0; f < 2; f++) {
                    const c = n.a * 2 + f, h = n.b * 2 + f, m = d.positions[c], u = t.positions[h];
                    d.positions[c] = m + (u - m) * n.weightA * i, t.positions[h] = u + (m - u) * n.weightB * i;
                }
        }
    }
    function br(e, r, a, l) {
        const o = e.authoring?.appearances?.find(f => f.meshId === r)?.partId ?? null, s = st(e, r, o ?? l), d = e.authoring?.appearanceForms?.find(f => f.meshId === r);
        s.visible = ee(e, { kind: "mesh", id: r })?.visible ?? s.visible;
        const t = Object.fromEntries(e.parameters.map(f => [f.id, Math.max(f.min, Math.min(f.max, a[f.id] ?? f.defaultValue))]));
        if (d) {
            const f = re(K(d.axes), t);
            if (!f)
                s.visible = !1;
            else {
                let c = 0, h = 0;
                const m = [0, 0, 0], u = [0, 0, 0];
                for (const g of f) {
                    const p = d.forms[g.linearIndex];
                    c += p.opacity * g.weight, h += p.drawOrder * g.weight;
                    for (const y of [0, 1, 2])
                        m[y] += p.multiply[y] * g.weight, u[y] += p.screen[y] * g.weight;
                }
                s.opacity *= c, s.drawOrder = h, s.multiply = m, s.screen = u;
            }
        }
        Object.assign(s, ee(e, { kind: "mesh", id: r })), Object.assign(s, Be(s, ve(e, { kind: "mesh", id: r }, t)));
        const i = _t(e, r, t);
        s.opacity *= i.opacity, s.multiply = s.multiply.map((f, c) => f * i.multiply[c]), s.screen = s.screen.map((f, c) => f + i.screen[c] - f * i.screen[c]);
        let n = s.partId;
        for (; n !== null && n !== l;) {
            const f = e.authoring.parts.find(h => h.id === n), c = e.authoring?.partForms?.find(h => h.partId === n);
            if (e.authoring?.objectBlendShapes?.some(h => h.target.kind === "part" && h.target.id === n) || ee(e, { kind: "part", id: n })) {
                const h = Be(Se(e, { kind: "part", id: n }, t), ve(e, { kind: "part", id: n }, t));
                c && !f.offscreen && ee(e, { kind: "part", id: n })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(g => g.target.kind === "part" && g.target.id === n) && (h.opacity *= f.opacity), s.opacity *= h.opacity;
                const m = [0, 0, 0], u = [0, 0, 0];
                for (const g of [0, 1, 2]) {
                    u[g] = s.screen[g] * h.multiply[g] * (1 - h.screen[g]) + h.screen[g];
                    const p = s.multiply[g] * (1 - s.screen[g]) * h.multiply[g] * (1 - h.screen[g]);
                    m[g] = 1 - u[g] > 1e-12 ? p / (1 - u[g]) : 0;
                }
                s.multiply = m, s.screen = u;
            }
            else if (c) {
                const h = re(K(c.axes), t);
                if (!h)
                    s.opacity = 0;
                else {
                    let m = 0;
                    const u = [0, 0, 0], g = [0, 0, 0];
                    for (const E of h) {
                        const w = c.forms[E.linearIndex];
                        m += w.opacity * E.weight;
                        for (const v of [0, 1, 2])
                            u[v] += (w.multiply?.[v] ?? 1) * E.weight, g[v] += (w.screen?.[v] ?? 0) * E.weight;
                    }
                    s.opacity *= m * (f.offscreen ? 1 : f.opacity);
                    const p = [0, 0, 0], y = [0, 0, 0];
                    for (const E of [0, 1, 2]) {
                        y[E] = s.screen[E] * u[E] * (1 - g[E]) + g[E];
                        const w = s.multiply[E] * (1 - s.screen[E]) * u[E] * (1 - g[E]);
                        p[E] = 1 - y[E] > 1e-12 ? w / (1 - y[E]) : 0;
                    }
                    s.multiply = p, s.screen = y;
                }
            }
            else
                s.opacity *= f.opacity;
            s.visible &&= ee(e, { kind: "part", id: f.id })?.visible ?? f.visible, n = f.parentId;
        }
        return s;
    }
    function he(e, r) {
        be(e);
        const a = {};
        for (const t of e.parameters) {
            const i = r[t.id] ?? t.defaultValue;
            if (!Number.isFinite(i))
                throw new RangeError("Invalid parameter input");
            a[t.id] = Math.fround(Math.min(t.max, Math.max(t.min, i)));
        }
        const l = dr(e, a), o = new Map(e.rotations.map(t => [t.id, t])), s = [...e.meshes].sort((t, i) => br(e, t.id, a).drawOrder - br(e, i.id, a).drawOrder).flatMap(t => {
            const i = ee(e, { kind: "mesh", id: t.id })?.positions, n = i ? Float32Array.from(i) : ue(t.grid, t.forms, a);
            if (!n)
                return [];
            const f = ve(e, { kind: "mesh", id: t.id }, a).positions;
            if (f)
                for (let g = 0; g < n.length; g++)
                    n[g] = n[g] + f[g];
            const c = [];
            let h = t.parentId;
            for (; h !== null;) {
                const g = o.get(h);
                c.push(ur({ ...g.transform, angleDegrees: Math.fround(g.transform.angleDegrees + Math.fround((g.angleParameterId === null ? 0 : a[g.angleParameterId]) * g.degreesPerUnit)) })), h = g.parentId;
            }
            let m = pe;
            for (const g of c)
                m = Ce([g.c12, g.c14, g.c15, g.c13, g.ox, g.oy], m);
            const u = [];
            for (let g = 0; g < n.length; g += 2) {
                const p = Ce(cr(e, t.id, g / 2, l, a), m);
                u.push(p);
                const y = lr(p, n[g], n[g + 1]);
                n[g] = y[0], n[g + 1] = y[1];
            }
            if (n.some(g => !Number.isFinite(g)))
                throw new RangeError("Deformation overflow");
            return [{ id: t.id, positions: n, indices: t.indices, chain: c, vertexTransforms: u }];
        }), d = Ut(e, a);
        for (const t of s) {
            const i = d.find(n => n.id === t.id);
            i && (t.positions = i.positions);
        }
        return zt(e, s, a), s;
    }
    function vr(e) {
        if (!Array.isArray(e) || !e.length || e.length > 256)
            throw new RangeError("Select 1 to 256 vertices");
        for (let r = 0; r < e.length; r++) {
            const a = e[r];
            if (!Object.hasOwn(e, r) || a === null || typeof a != "object" || !Number.isInteger(a.vertex) || a.vertex < 0 || !Array.isArray(a.target) || a.target.length !== 2 || !Object.hasOwn(a.target, 0) || !Object.hasOwn(a.target, 1) || !Number.isFinite(a.target[0]) || !Number.isFinite(a.target[1]))
                throw new RangeError("Invalid vertex/target");
        }
    }
    function Ht(e, r, a, l = "drag") {
        if (be(e), !["drag", "uncapped"].includes(l))
            throw new RangeError("Invalid inverse mode");
        vr(a);
        const o = new Map, s = (h, m) => JSON.stringify([h, m]), d = h => {
            let m = h;
            for (; o.has(m) && o.get(m) !== m;)
                m = o.get(m);
            o.set(m, m);
            let u = h;
            for (; u !== m;) {
                const g = o.get(u);
                if (o.set(u, m), g === void 0)
                    break;
                u = g;
            }
            return m;
        };
        for (const h of e.authoring?.glues ?? [])
            for (const m of h.pairs) {
                const u = d(s(h.meshA, m.a)), g = d(s(h.meshB, m.b));
                u !== g && o.set(u, g);
            }
        const t = new Map, i = new Set;
        for (const h of a) {
            const m = s(h.meshId, h.vertex);
            if (i.has(m))
                throw new RangeError("Invalid or duplicate mesh vertex target");
            i.add(m);
            const u = d(m), g = t.get(u) ?? [];
            if (g.push(h), t.set(u, g), g.length > 16)
                throw new RangeError("Joint inverse coupled block budget exceeded (16 vertices)");
        }
        let n = e;
        const f = new Map;
        for (const h of t.values()) {
            const m = f.get(h.length) ?? [];
            m.push(...h), f.set(h.length, m);
        }
        for (const [h, m] of f)
            n = Gt(n, r, m, h * 2);
        const c = new Map(he(n, r).map(h => [h.id, h.positions]));
        for (const h of a) {
            const m = c.get(h.meshId);
            if (Math.hypot(m[2 * h.vertex] - h.target[0], m[2 * h.vertex + 1] - h.target[1]) > .001)
                throw new RangeError("Joint inverse final forward verification failed");
        }
        return n;
    }
    function Gt(e, r, a, l) {
        if (vr(a), r === null || typeof r != "object" || Array.isArray(r) || !Object.values(r).every(Number.isFinite))
            throw new RangeError("Invalid pose");
        const o = {};
        for (const u of e.parameters) {
            const g = r[u.id] ?? u.defaultValue;
            if (!Number.isFinite(g))
                throw new RangeError("Invalid pose");
            Object.defineProperty(o, u.id, { value: Math.min(u.max, Math.max(u.min, g)), enumerable: !0 });
        }
        const s = new Map;
        for (const { meshId: u, vertex: g } of a) {
            if (typeof u != "string")
                throw new RangeError("Invalid mesh ID");
            let p = s.get(u);
            if (!p) {
                const y = e.meshes.find(v => v.id === u);
                if (!y)
                    throw new RangeError("Missing mesh");
                const E = ee(e, { kind: "mesh", id: u })?.positions, w = re(y.grid, o);
                if (!E && (!w || w.length !== 1 || w[0].weight !== 1))
                    throw new RangeError("Select an exact keyform before editing");
                p = { mesh: y, index: E ? -1 : w[0].linearIndex, seen: new Set }, s.set(u, p);
            }
            if (g >= p.mesh.forms[0].length / 2)
                throw new RangeError("Invalid vertex/target");
            if (p.seen.has(g))
                throw new RangeError("Duplicate vertex");
            p.seen.add(g);
        }
        const d = a.flatMap(({ meshId: u, vertex: g }) => [{ meshId: u, coordinate: 2 * g }, { meshId: u, coordinate: 2 * g + 1 }]), t = a.flatMap(u => [...u.target]), i = u => {
            const g = new Map([...s].map(([p, { mesh: y, index: E }]) => [p, (E < 0 ? ee(e, { kind: "mesh", id: p }).positions : y.forms[E]).slice()]));
            return d.forEach(({ meshId: p, coordinate: y }, E) => { g.get(p)[y] = u[E]; }), { ...e, ...e.authoring ? { authoring: { ...e.authoring, objectChannelOverrides: e.authoring.objectChannelOverrides?.map(p => { const y = p.target.kind === "mesh" ? s.get(p.target.id) : void 0; return !y || y.index >= 0 ? p : { ...p, channels: { ...p.channels, positions: Array.from(g.get(p.target.id)) } }; }) } } : {}, meshes: e.meshes.map(p => {
                    const y = s.get(p.id);
                    if (!y || y.index < 0)
                        return p;
                    const E = p.forms.slice();
                    return E[y.index] = new Float32Array(g.get(p.id)), { ...p, forms: E };
                }) };
        }, n = u => {
            const g = new Map(he(i(u), o).map(y => [y.id, y.positions])), p = d.map(({ meshId: y, coordinate: E }) => {
                const w = g.get(y);
                if (!w)
                    throw new RangeError("Missing evaluated mesh");
                return w[E];
            });
            if (!p.every(Number.isFinite))
                throw new RangeError("Unreachable nonfinite target");
            return p;
        }, f = d.map(({ meshId: u, coordinate: g }) => { const { mesh: p, index: y } = s.get(u); return (y < 0 ? ee(e, { kind: "mesh", id: u }).positions : p.forms[y])[g]; }), c = Array.from({ length: f.length / l }, (u, g) => g * l), h = (u, g) => {
            let p = 0;
            for (let y = g; y < g + l; y++)
                p = Math.max(p, Math.abs(t[y] - u[y]));
            return p;
        }, m = n(f);
        for (let u = 0; u < 24; u++) {
            const g = f.map(() => Array(l));
            for (let y = 0; y < l; y++) {
                const E = f.slice(), w = f.slice(), v = c.map(N => { const A = .001 * Math.max(1, Math.abs(f[N + y])); return E[N + y] += A, w[N + y] -= A, A; }), O = n(E), j = n(w);
                c.forEach((N, A) => {
                    for (let I = N; I < N + l; I++)
                        g[I][y] = (O[I] - j[I]) / (2 * v[A]);
                });
            }
            const p = new Map;
            for (const y of c) {
                const E = t.slice(y, y + l).map((v, O) => v - m[y + O]), w = Yt(g.slice(y, y + l), E);
                h(m, y) > 2e-5 && p.set(y, w);
            }
            if (!p.size) {
                const y = i(f);
                return be(y), y;
            }
            for (let y = 1; p.size && y >= 1 / 1024; y /= 2) {
                const E = f.slice();
                for (const [v, O] of p)
                    O.forEach((j, N) => E[v + N] += y * j);
                const w = n(E);
                for (const v of p.keys())
                    if (!(h(w, v) >= h(m, v))) {
                        for (let O = v; O < v + l; O++)
                            f[O] = E[O], m[O] = w[O];
                        p.delete(v);
                    }
            }
            if (p.size)
                throw new RangeError("Unreachable vertex targets (no descent)");
        }
        throw new RangeError("Unreachable vertex targets (iteration budget)");
    }
    function Yt(e, r) {
        const a = r.length, l = Math.max(...e.flat().map(Math.abs)), o = e.map((d, t) => [...d, r[t]]);
        for (let d = 0; d < a; d++) {
            let t = d;
            for (let i = d + 1; i < a; i++)
                Math.abs(o[i][d]) > Math.abs(o[t][d]) && (t = i);
            if (!Number.isFinite(l) || Math.abs(o[t][d]) <= Math.max(1e-7, l * 1e-4))
                throw new RangeError("Singular or ill-conditioned vertex response");
            [o[d], o[t]] = [o[t], o[d]];
            for (let i = d + 1; i < a; i++) {
                const n = o[i][d] / o[d][d];
                for (let f = d; f <= a; f++)
                    o[i][f] -= n * o[d][f];
            }
        }
        const s = Array(a).fill(0);
        for (let d = a - 1; d >= 0; d--) {
            let t = o[d][a];
            for (let i = d + 1; i < a; i++)
                t -= o[d][i] * s[i];
            s[d] = t / o[d][d];
        }
        if (!s.every(Number.isFinite))
            throw new RangeError("Unreachable vertex targets");
        return s;
    }
    const te = e => typeof e == "object" && e !== null && !Array.isArray(e);
    function ne(e, r) {
        if (!te(e) || Object.keys(e).some(a => !r.includes(a)))
            throw new RangeError("Invalid object or unknown field");
    }
    function H(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Expected finite number");
        return e;
    }
    function Ae(e) {
        if (typeof e != "string" || !e.length)
            throw new RangeError("Expected nonempty string");
        return e;
    }
    const qt = (e, r = Object.keys(e)) => ({ type: "object", properties: e, required: r, additionalProperties: !1 });
    function J(e, r) {
        if (!Array.isArray(e) || e.length !== r)
            throw new RangeError("Invalid geometry vector");
        return e.map(H);
    }
    function Kt(e, r) {
        if (!te(e))
            throw new RangeError("Expected region selection");
        ne(e, ["indices", "rect", "center", "line", "radius", "feather", "hardness"]);
        const a = e.indices;
        let l;
        if (a !== void 0) {
            if (!Array.isArray(a) || !a.length || a.length > r)
                throw new RangeError("Invalid indices");
            if (l = new Set(a.map(f => {
                const c = H(f);
                if (!Number.isInteger(c) || c < 0 || c >= r)
                    throw new RangeError("Invalid vertex index");
                return c;
            })), l.size !== a.length)
                throw new RangeError("Duplicate vertex index");
        }
        const o = e.rect === void 0 ? void 0 : J(e.rect, 4);
        if (o && (o[2] <= 0 || o[3] <= 0))
            throw new RangeError("Positive rectangle dimensions required");
        const s = e.center === void 0 ? void 0 : J(e.center, 2), d = e.line === void 0 ? void 0 : J(e.line, 4);
        if (s && d)
            throw new RangeError("Choose point or line falloff");
        if (e.radius !== void 0 && !s && !d)
            throw new RangeError("Radius requires point or line");
        if (d && d[0] === d[2] && d[1] === d[3])
            throw new RangeError("Nonzero line required");
        const t = s || d ? H(e.radius) : 1;
        if (t <= 0)
            throw new RangeError("Positive radius required");
        const i = e.feather === void 0 ? 0 : H(e.feather), n = e.hardness === void 0 ? 0 : H(e.hardness);
        if (i < 0 || n < 0 || n > .95)
            throw new RangeError("Invalid feather/hardness");
        if (!l && !o && !s && !d)
            throw new RangeError("Explicit region required");
        return (f, c, h) => {
            if (l && !l.has(h))
                return 0;
            let m = 1;
            if (o) {
                const [g, p, y, E] = o, w = Math.min(f - g, g + y - f, c - p, p + E - c);
                if (w < 0)
                    return 0;
                if (i > 0) {
                    const v = Math.max(0, Math.min(1, w / i));
                    m *= v * v * (3 - 2 * v);
                }
            }
            let u = 0;
            if (s && (u = Math.hypot(f - s[0], c - s[1])), d) {
                const [g, p, y, E] = d, w = y - g, v = E - p, O = Math.max(0, Math.min(1, ((f - g) * w + (c - p) * v) / Math.max(1e-12, w * w + v * v)));
                u = Math.hypot(f - g - O * w, c - p - O * v);
            }
            if (s || d) {
                const g = 1 - Math.max(0, Math.min(1, (u / t - n) / (1 - n)));
                m *= g * g * (3 - 2 * g);
            }
            return m;
        };
    }
    function $t(e) {
        if (!te(e))
            throw new RangeError("Expected sculpt operation");
        const r = e.type, a = { translate: ["delta"], rotate: ["pivot", "degrees"], scale: ["pivot", "factors"], bend: ["axis", "amount", "bounds"], curve: ["axis", "controls", "bounds"], landmarks: ["from", "to"], sway: ["root", "tip", "degrees", "softness", "root_pin"], arc: ["root", "tip", "degrees", "root_pin"] };
        if (typeof r != "string" || !a[r])
            throw new RangeError("Unknown sculpt operation");
        ne(e, ["type", ...a[r]]);
        const l = r === "rotate" || r === "scale" ? J(e.pivot, 2) : [0, 0], o = r === "translate" ? J(e.delta, 2) : [0, 0], s = r === "scale" ? J(e.factors, 2) : [1, 1];
        if (s.some(w => w <= 0))
            throw new RangeError("Positive scale required");
        const d = ["rotate", "sway", "arc"].includes(r) ? H(e.degrees) * Math.PI / 180 : 0, t = r === "bend" || r === "curve" ? J(e.bounds, 4) : [0, 0, 1, 1];
        if (t[2] <= 0 || t[3] <= 0)
            throw new RangeError("Positive bounds required");
        const i = e.axis ?? "x";
        if (i !== "x" && i !== "y")
            throw new RangeError("Invalid axis");
        const n = r === "bend" ? H(e.amount) : 0, f = r === "curve" ? J(e.controls, 4) : [0, 0, 0, 0], c = w => {
            if (!Array.isArray(w) || !w.length || w.length > 64)
                throw new RangeError("Landmark budget");
            return w.map(v => J(v, 2));
        }, h = r === "landmarks" ? c(e.from) : [], m = r === "landmarks" ? c(e.to) : [];
        if (new Set(h.map(w => w.join(","))).size !== h.length)
            throw new RangeError("Source landmarks must be distinct");
        if (h.length !== m.length)
            throw new RangeError("Landmark count mismatch");
        const u = r === "sway" || r === "arc" ? J(e.root, 2) : [0, 0], g = r === "sway" || r === "arc" ? J(e.tip, 2) : [0, 1], p = e.root_pin === void 0 ? 0 : H(e.root_pin), y = e.softness === void 0 ? 1 : H(e.softness), E = Math.hypot(g[0] - u[0], g[1] - u[1]);
        if ((r === "sway" || r === "arc") && (E <= 1e-6 || p < 0 || p > .95 || y < 0 || y > 8))
            throw new RangeError("Invalid sway/arc root, tip, pin or softness");
        return (w, v, O = w, j = v) => {
            if (r === "translate")
                return [w + o[0], v + o[1]];
            if (r === "rotate")
                return [l[0] + (w - l[0]) * Math.cos(d) - (v - l[1]) * Math.sin(d), l[1] + (w - l[0]) * Math.sin(d) + (v - l[1]) * Math.cos(d)];
            if (r === "scale")
                return [l[0] + (w - l[0]) * s[0], l[1] + (v - l[1]) * s[1]];
            if (r === "sway" || r === "arc") {
                const I = (g[0] - u[0]) / E, S = (g[1] - u[1]) / E, C = w - u[0], b = v - u[1], R = C * I + b * S, x = -C * S + b * I;
                if (r === "sway") {
                    const D = Math.max(0, Math.min(1, (R / E - p) / (1 - p))), B = d * (D === 0 ? 0 : D ** y);
                    return [u[0] + C * Math.cos(B) - b * Math.sin(B), u[1] + C * Math.sin(B) + b * Math.cos(B)];
                }
                const M = E * p;
                if (R <= M || Math.abs(d) <= 1e-6)
                    return [w, v];
                const P = (E - M) / d, k = (R - M) / P, F = P * Math.sin(k), L = P * (1 - Math.cos(k));
                return [u[0] + I * (M + F - x * Math.sin(k)) - S * (L + x * Math.cos(k)), u[1] + S * (M + F - x * Math.sin(k)) + I * (L + x * Math.cos(k))];
            }
            if (r === "landmarks") {
                let I = 0, S = 0, C = 0;
                for (let b = 0; b < h.length; b++) {
                    const R = (w - h[b][0]) ** 2 + (v - h[b][1]) ** 2;
                    if (R < 1e-14)
                        return [w + m[b][0] - h[b][0], v + m[b][1] - h[b][1]];
                    const x = 1 / R;
                    I += (m[b][0] - h[b][0]) * x, S += (m[b][1] - h[b][1]) * x, C += x;
                }
                return [w + I / C, v + S / C];
            }
            const N = Math.max(0, Math.min(1, i === "x" ? (j - t[1]) / t[3] : (O - t[0]) / t[2])), A = r === "bend" ? n * 4 * N * (1 - N) : (1 - N) ** 3 * f[0] + 3 * (1 - N) ** 2 * N * f[1] + 3 * (1 - N) * N * N * f[2] + N ** 3 * f[3];
            return i === "x" ? [w + A * t[2], v] : [w, v + A * t[3]];
        };
    }
    function He(e, r, a, l, o, s, d, t, i, n, f) {
        const c = l[0] - a[0], h = l[1] - a[1], m = c * c + h * h, u = m === 0 ? 0 : Math.max(0, Math.min(1, ((e - a[0]) * c + (r - a[1]) * h) / m));
        let g = Math.hypot(e - a[0] - u * c, r - a[1] - u * h);
        const p = Math.cos(t * Math.PI / 180), y = Math.sin(t * Math.PI / 180);
        if (d === "LINE") {
            const E = -(e - a[0]) * y + (r - a[1]) * p, w = -(e - l[0]) * y + (r - l[1]) * p;
            g = E * w <= 0 ? 0 : Math.min(Math.abs(E), Math.abs(w));
        }
        if (d === "RECTANGLE") {
            const E = o * (1 - s), w = (v, O) => Math.hypot(Math.max(Math.abs((e - v) * p + (r - O) * y) - o * s, 0), Math.max(Math.abs(-(e - v) * y + (r - O) * p) - o * i * s, 0));
            return g = Math.min(w(a[0], a[1]), w(l[0], l[1]), w((a[0] + l[0]) / 2, (a[1] + l[1]) / 2)), g > E ? 0 : ie(n, 1 - g / E, f);
        }
        return g > o ? 0 : ie(n, 1 - Math.max(0, Math.min(1, (g / o - s) / (1 - s))), f);
    }
    function Jt(e) {
        let r = 0;
        for (let a = 0; a < e.length; a++)
            r = Math.imul(r, 31) + e.charCodeAt(a) | 0;
        return r;
    }
    function Ge(e, r) { return Math.imul(Jt(e), 31) + r | 0; }
    class ae {
        groups;
        groupOf = new Map;
        static key(r) { return JSON.stringify([r.mesh, r.index]); }
        constructor(r, a = () => !0) {
            const l = new Map, o = new Map, s = t => {
                let i = t;
                for (; l.get(i) !== i;) {
                    const n = l.get(i);
                    l.set(i, l.get(n)), i = n;
                }
                return i;
            };
            for (const t of r)
                for (const i of t.pairs) {
                    const n = { mesh: t.meshA, index: i.a }, f = { mesh: t.meshB, index: i.b };
                    if (!a(n) || !a(f))
                        continue;
                    const c = ae.key(n), h = ae.key(f);
                    for (const [g, p] of [[c, n], [h, f]])
                        l.has(g) || l.set(g, g), o.set(g, p);
                    const m = s(c), u = s(h);
                    m !== u && l.set(u, m);
                }
            const d = new Map;
            for (const t of [...o.values()].sort((i, n) => i.mesh < n.mesh ? -1 : i.mesh > n.mesh ? 1 : i.index - n.index)) {
                const i = s(ae.key(t));
                d.has(i) || d.set(i, []), d.get(i).push(t);
            }
            this.groups = [...d.values()];
            for (const t of this.groups)
                for (const i of t)
                    this.groupOf.set(ae.key(i), t);
        }
        members(r) { return this.groupOf.get(ae.key(r)) ?? [r]; }
        isWelded(r) { return this.groupOf.has(ae.key(r)); }
        expand(r) {
            const a = new Map([...r].map(([l, o]) => [l, new Set(o)]));
            for (const [l, o] of r)
                for (const s of o)
                    for (const d of this.members({ mesh: l, index: s }))
                        a.has(d.mesh) || a.set(d.mesh, new Set), a.get(d.mesh).add(d.index);
            return a;
        }
    }
    function Xt(e, r) {
        if (!Array.isArray(r) || !r.length || r.length > 256)
            throw new RangeError("Weld targets require 1–256 vertices");
        const a = new Map(e.meshes.map(t => [t.id, t])), l = t => { const i = a.get(t.mesh); return !!i && Number.isInteger(t.index) && t.index >= 0 && t.index < i.forms[0].length / 2; }, o = new ae(e.authoring?.glues ?? [], l), s = new Map, d = (t, i) => JSON.stringify([t, i]);
        for (const t of r) {
            if (!t || !l({ mesh: t.meshId, index: t.vertex }) || !Array.isArray(t.target) || t.target.length !== 2 || !t.target.every(Number.isFinite))
                throw new RangeError("Invalid world weld target");
            const i = d(t.meshId, t.vertex);
            if (s.has(i))
                throw new RangeError("Duplicate world weld target");
            s.set(i, { meshId: t.meshId, vertex: t.vertex, target: [t.target[0], t.target[1]] });
        }
        for (const t of o.groups) {
            const i = t.flatMap(f => { const c = s.get(d(f.mesh, f.index)); return c ? [c] : []; });
            if (!i.length)
                continue;
            const n = [i.reduce((f, c) => f + c.target[0], 0) / i.length, i.reduce((f, c) => f + c.target[1], 0) / i.length];
            if (!n.every(Number.isFinite))
                throw new RangeError("Nonfinite weld average");
            for (const f of t)
                s.set(d(f.mesh, f.index), { meshId: f.mesh, vertex: f.index, target: [...n] });
        }
        if (s.size > 256)
            throw new RangeError("Expanded weld target budget exceeds 256");
        return [...s.values()];
    }
    class Pe extends RangeError {
    }
    function Ir(e, r) {
        if (!te(r))
            throw new RangeError("Expected world brush request");
        if (!Array.isArray(r.samples))
            throw new RangeError("Expected samples");
        if (r.sampleSmooth !== void 0) {
            if ((r.brushAction ?? "PULL") !== "PULL" || r.smooth !== void 0 || !Array.isArray(r.sampleSmooth) || r.sampleSmooth.length !== r.samples.length || r.sampleSmooth.some(u => typeof u != "boolean"))
                throw new RangeError("Expected one smooth boolean per PULL sample");
            if (r.samples.length < 2 || r.samples.length > 33)
                throw new RangeError("Mixed world stroke segment budget is 32");
            if (e.meshes.reduce((u, g) => u + g.forms[0].length / 2, 0) * (r.samples.length - 1) > 65536)
                throw new RangeError("World stroke work budget");
            const i = { ...r };
            delete i.sampleSmooth;
            const n = [];
            let f = e, c, h = 0;
            for (let u = 1; u < r.samples.length; u++) {
                const g = r.sampleSmooth[u] === !0;
                try {
                    const p = Ye(g ? f : e, { ...i, brushAction: g ? "SMOOTH" : "PULL", samples: [r.samples[g ? u - 1 : 0], r.samples[u]] });
                    g || (n.length = 0, h = 0), h = Math.max(h, p.report.maxResidual), n.push(p.command), f = p.document, c = p;
                }
                catch (p) {
                    if (!(p instanceof Pe))
                        throw p;
                }
            }
            if (!c)
                throw new RangeError("World stroke has no affected vertices");
            const m = new Map;
            for (const u of n)
                for (const g of u.vertices) {
                    let p = m.get(g.meshId);
                    p || m.set(g.meshId, p = new Set), p.add(g.vertex);
                }
            return { ...c, document: f, commands: n, report: { ...c.report, maxResidual: h, meshIds: [...m.keys()].sort(), affectedVertices: [...m.values()].reduce((u, g) => u + g.size, 0) } };
        }
        if (r.smooth === !0) {
            if (r.brushAction !== void 0 && r.brushAction !== "PULL")
                throw new RangeError("Temporary smooth requires PULL");
            const i = { ...r };
            return delete i.smooth, Ir(e, { ...i, brushAction: "SMOOTH" });
        }
        if ((r.brushAction ?? "PULL") === "PULL" || r.samples.length <= 2) {
            const i = Ye(e, r);
            return { ...i, commands: [i.command] };
        }
        if (r.samples.length > 33)
            throw new RangeError("World stroke segment budget is 32");
        if (e.meshes.reduce((i, n) => i + n.forms[0].length / 2, 0) * (r.samples.length - 1) > 65536)
            throw new RangeError("World stroke work budget");
        let l = e;
        const o = new Map;
        let s = 0;
        const d = [];
        let t;
        for (let i = 1; i < r.samples.length; i++)
            try {
                const n = Ye(l, { ...r, samples: [r.samples[i - 1], r.samples[i]] });
                d.push(n.command), s = Math.max(s, n.report.maxResidual);
                for (const f of n.command.vertices) {
                    let c = o.get(f.meshId);
                    c || o.set(f.meshId, c = new Set), c.add(f.vertex);
                }
                l = n.document, t = n;
            }
            catch (n) {
                if (!(n instanceof Pe))
                    throw n;
            }
        if (!t)
            throw new RangeError("World stroke has no affected vertices");
        return { ...t, document: l, commands: d, report: { ...t.report, meshIds: [...o.keys()].sort(), affectedVertices: [...o.values()].reduce((i, n) => i + n.size, 0), maxResidual: s } };
    }
    function Ye(e, r, a, l) {
        if (ne(r, ["meshIds", "parameters", "tip", "strength", "samples", "connected", "brushAction", "shrink", "vertices", "smooth"]), !Array.isArray(r.meshIds) || !r.meshIds.length || r.meshIds.length > 32)
            throw new RangeError("Select 1–32 meshes");
        if (r.connected !== void 0 && typeof r.connected != "boolean")
            throw new RangeError("Expected connected boolean");
        const o = r.meshIds.map(Ae);
        if (new Set(o).size !== o.length)
            throw new RangeError("Duplicate mesh target");
        const s = new Map;
        if (r.vertices !== void 0) {
            if (!te(r.vertices))
                throw new RangeError("Expected per-mesh vertex selection");
            for (const [b, R] of Object.entries(r.vertices)) {
                const x = e.meshes.find(P => P.id === b);
                if (!o.includes(b) || !x)
                    throw new RangeError("Selection mesh is not a target");
                if (R === null)
                    continue;
                if (!Array.isArray(R))
                    throw new RangeError("Expected vertex selection array or null");
                const M = new Set;
                for (const P of R) {
                    const k = H(P);
                    if (!Number.isInteger(k) || k < 0 || k >= x.forms[0].length / 2)
                        throw new RangeError("Invalid world brush vertex");
                    if (M.has(k))
                        throw new RangeError("Duplicate world brush vertex");
                    M.add(k);
                }
                s.set(b, M);
            }
        }
        if (!te(r.parameters))
            throw new RangeError("Explicit parameter pose required");
        const d = Object.fromEntries(Object.entries(r.parameters).map(([b, R]) => {
            if (!e.parameters.some(P => P.id === b))
                throw new RangeError("Unknown pose parameter");
            const x = H(R), M = e.parameters.find(P => P.id === b);
            if (x < M.min || x > M.max)
                throw new RangeError("Pose parameter outside range");
            return [b, x];
        }));
        if (!te(r.tip))
            throw new RangeError("Expected brush tip");
        ne(r.tip, ["radius", "hardness", "shape", "angleDegrees", "aspect", "falloff"]);
        const t = H(r.tip.radius), i = r.tip.hardness === void 0 ? 0 : H(r.tip.hardness), n = r.tip.aspect === void 0 ? 1 : H(r.tip.aspect), f = r.tip.angleDegrees === void 0 ? 0 : H(r.tip.angleDegrees), c = r.tip.shape ?? "CIRCLE", h = r.tip.falloff ?? "SMOOTH";
        if (t <= 0 || i < 0 || i > .95 || n < .05 || n > 20 || !["CIRCLE", "LINE", "RECTANGLE"].includes(String(c)) || typeof h != "string")
            throw new RangeError("Invalid tip");
        ie(h, .5, 0);
        const m = H(r.strength);
        if (m < 0 || m > 1)
            throw new RangeError("Invalid strength");
        if (!Array.isArray(r.samples) || r.samples.length < 2 || r.samples.length > 4096)
            throw new RangeError("Stroke sample budget");
        const u = r.brushAction ?? "PULL";
        if (u !== "PULL" && u !== "INFLATE" && u !== "SMOOTH")
            throw new RangeError("Unsupported world brush action");
        if (r.smooth !== void 0 && (typeof r.smooth != "boolean" || u !== "PULL"))
            throw new RangeError("Temporary smooth requires PULL and a boolean");
        const g = u === "SMOOTH" || r.smooth === !0;
        if (r.shrink !== void 0 && (typeof r.shrink != "boolean" || u !== "INFLATE"))
            throw new RangeError("Shrink requires inflate");
        if (u !== "PULL" && r.samples.length !== 2)
            throw new RangeError("World smooth/inflate requires exactly two endpoint samples");
        const p = r.samples.map(b => J(b, 2)), y = p[0], E = p.at(-1), w = he(e, d), v = [], O = o.map(b => {
            const R = e.meshes.find(M => M.id === b), x = w.find(M => M.id === b);
            if (!R || !x)
                throw new RangeError("Missing target mesh");
            return { positions: x.positions, indices: R.indices };
        }), j = r.connected ? Cr(O, u === "PULL" ? y : E, t, (b, R) => He(b, R, y, u === "PULL" ? y : E, t, i, String(c), f, n, "CONSTANT", 1) > 0, c === "CIRCLE", y) : null;
        let N = 0;
        for (const b of o) {
            const R = e.meshes.find(k => k.id === b), x = w.find(k => k.id === b);
            if (!R || !x)
                throw new RangeError("Missing target mesh");
            for (const k of R.grid.axes)
                if (!Object.hasOwn(d, k.parameterId) || !Sr(k.keys, d[k.parameterId]))
                    throw new RangeError("Specify every target mesh axis at an exact key");
            if (N += x.positions.length / 2, N > 65536)
                throw new RangeError("World brush vertex budget");
            const M = Array.from({ length: x.positions.length / 2 }, () => new Set);
            if (g)
                for (let k = 0; k < R.indices.length; k += 3)
                    for (const [F, L] of [[R.indices[k], R.indices[k + 1]], [R.indices[k + 1], R.indices[k + 2]], [R.indices[k + 2], R.indices[k]]])
                        M[F].add(L), M[L].add(F);
            const P = j?.[o.indexOf(b)] ?? null;
            for (let k = 0; k < x.positions.length / 2; k++) {
                if (s.has(b) && !s.get(b).has(k))
                    continue;
                const F = x.positions[2 * k], L = x.positions[2 * k + 1], D = He(F, L, y, u !== "PULL" ? E : y, t, i, String(c), f, n, h, Ge(b, k)) * m, B = P?.[k], G = B === void 0 ? D : Number.isFinite(B) ? c === "CIRCLE" ? ie(h, 1 - Math.max(0, Math.min(1, (B / t - i) / (1 - i))), Ge(b, k)) * m : D : 0;
                if (G <= (u === "PULL" ? 1e-4 : 0))
                    continue;
                let Y = u === "INFLATE" ? Ze([F, L], y, E, Math.min(Math.hypot(E[0] - y[0], E[1] - y[1]), t) * G * .5 * (r.shrink ? -1 : 1)) : [(E[0] - y[0]) * G, (E[1] - y[1]) * G];
                if (g) {
                    const $ = [...M[k]];
                    if (!$.length)
                        continue;
                    Y = [($.reduce((X, Q) => X + x.positions[2 * Q], 0) / $.length - F) * G, ($.reduce((X, Q) => X + x.positions[2 * Q + 1], 0) / $.length - L) * G];
                }
                const _ = [F + Y[0], L + Y[1]];
                if (!(_[0] === F && _[1] === L) && (v.push({ meshId: b, vertex: k, target: _ }), v.length > 256))
                    throw new RangeError("World brush target budget");
            }
        }
        if (!v.length)
            throw new Pe("World brush has no affected vertices");
        const A = Xt(e, v), I = Ht(e, d, A, "uncapped"), S = he(I, d);
        let C = 0;
        for (const b of A) {
            const R = S.find(x => x.id === b.meshId);
            if (!R)
                throw new RangeError("Missing solved mesh");
            C = Math.max(C, Math.hypot(R.positions[2 * b.vertex] - b.target[0], R.positions[2 * b.vertex + 1] - b.target[1]));
        }
        if (!Number.isFinite(C) || C > 3e-5)
            throw new RangeError("World brush inverse residual exceeds budget");
        return { document: I, command: { type: "vertex.move_across", parameters: d, vertices: A, inverseMode: "uncapped" }, report: { coordinateSpace: "evaluated-world", brushAction: u, smooth: g, connected: r.connected === !0, affectedVertices: A.length, meshIds: [...new Set(A.map(b => b.meshId))], canCommit: !0, inverseSolved: !0, maxResidual: C } };
    }
    const qe = ["opacity", "scale", "angleDegrees"], Ke = ["reflectX", "reflectY"], $e = { origin: 2, controlPoints: void 0, multiplyColor: 4, screenColor: 4 }, Qt = [...qe, ...Ke, ...Object.keys($e)], Er = { type: "number" };
    qt({ ...Object.fromEntries(qe.map(e => [e, Er])), ...Object.fromEntries(Ke.map(e => [e, { type: "boolean" }])), ...Object.fromEntries(Object.entries($e).map(([e, r]) => [e, { type: "array", items: Er, ...r === void 0 ? {} : { minItems: r, maxItems: r } }])) }, []);
    function Zt(e) {
        ne(e, Qt);
        for (const r of qe)
            r in e && H(e[r]);
        for (const r of Ke)
            if (r in e && typeof e[r] != "boolean")
                throw new RangeError(`Expected boolean ${r}`);
        for (const [r, a] of Object.entries($e)) {
            if (!(r in e))
                continue;
            const l = e[r];
            if (!Array.isArray(l) || a !== void 0 && l.length !== a)
                throw new RangeError(`Invalid ${r} vector`);
            for (const o of l)
                H(o);
        }
        return structuredClone(e);
    }
    function xe(e) {
        if (ne(e, ["type", "targetId", "coordinate", "form", "merge"]), e.type !== "native_cascade.form")
            throw new RangeError("Expected native form command");
        const r = Ae(e.targetId);
        if (!Array.isArray(e.coordinate))
            throw new RangeError("Expected cell coordinate");
        const a = Array.from(e.coordinate, l => {
            const o = H(l);
            if (!Number.isSafeInteger(o) || o < 0)
                throw new RangeError("Invalid cell index");
            return o;
        });
        if ("merge" in e && typeof e.merge != "boolean")
            throw new RangeError("Expected boolean merge");
        return { type: "native_cascade.form", targetId: r, coordinate: a, form: Zt(e.form), merge: e.merge !== !1 };
    }
    function je(e, r) {
        const a = xe(r), l = structuredClone(e), o = l.authoring?.nativeCascade?.deformers.find(d => d.id === a.targetId);
        if (!o)
            throw new RangeError("Native deformer target not found");
        const s = o.grid.cells.find(d => d.coordinate.length === a.coordinate.length && d.coordinate.every((t, i) => t === a.coordinate[i]));
        if (!s)
            throw new RangeError("Native form coordinate must identify an existing cell");
        return s.form = a.merge ? { ...s.form, ...a.form } : a.form, be(l), l;
    }
    function Rr(e, r, a, l) {
        const o = e.authoring.nativeCascade, s = o.deformers.find(I => I.id === a), d = o.deformers.filter(I => I.parentId === a), t = s.grid.axes.length > 0, i = Object.fromEntries(s.grid.axes.map(I => {
            const S = l[I.parameterId];
            if (S === void 0 || !I.keys.includes(S))
                throw new RangeError("Preserve requires exact parent keys");
            return [I.parameterId, S];
        })), n = new Set([a]);
        for (let I = 0; I < o.deformers.length; I++)
            for (const S of o.deformers)
                S.parentId && n.has(S.parentId) && n.add(S.id);
        if (o.deformers.some(I => n.has(I.id) && I.blendShapes?.length))
            throw new RangeError("Preserve target/descendant blend geometry unsupported");
        const f = new Set;
        let c = s.parentId;
        for (; c;) {
            if (f.has(c))
                throw new RangeError("Preserve ancestor cycle");
            f.add(c);
            const I = o.deformers.find(C => C.id === c), S = r.authoring?.nativeCascade?.deformers.find(C => C.id === c);
            if (!I || JSON.stringify(I) !== JSON.stringify(S))
                throw new RangeError("Preserve requires unchanged captured ancestors");
            c = I.parentId;
        }
        const h = o.bindings.filter(I => I.parentId && n.has(I.parentId)).map(I => I.meshId), m = o.bindings.filter(I => I.parentId === a).map(I => I.meshId);
        if (d.reduce((I, S) => I + S.grid.cells.length, 0) > 256 || h.length > 32)
            throw new RangeError("Preserve descendant budget");
        if (m.length > 32)
            throw new RangeError("Preserve child mesh budget");
        if (e.authoring?.skins?.some(I => h.includes(I.meshId)) || e.authoring?.glues?.some(I => h.includes(I.meshA) || h.includes(I.meshB)) || e.authoring?.objectChannelOverrides?.some(I => I.target.kind === "mesh" && h.includes(I.target.id)) || e.authoring?.objectBlendShapes?.some(I => I.target.kind === "mesh" && h.includes(I.target.id)))
            throw new RangeError("Preserve children does not support skin, Glue, morph or overrides");
        const u = I => { const S = Re(I, l); return Ee({ ...S, deformers: S.deformers.map(C => C.id === a ? { ...C, parentId: null } : C) }, l).worlds.get(a); }, g = u(e), p = u(r), y = Ee(Re(e, l), l).worlds.get(a);
        for (const I of [[0, 0], [1, 0], [0, 1]]) {
            const S = y.apply(I[0], I[1]), C = y.inverse?.(S[0], S[1], [I[0] + .13, I[1] - .17], !0);
            if (!C?.converged || !C.local.every(Number.isFinite) || Math.hypot(C.local[0] - I[0], C.local[1] - I[1]) > 3e-5)
                throw new RangeError("Preserve child singular ancestor mapping");
        }
        if (!p.inverse)
            throw new RangeError("Preserve child inverse unavailable");
        let E = 0;
        const w = e.meshes.filter(I => m.includes(I.id)).map(I => {
            if (I.parentId || (e.authoring?.warps ?? []).some(C => C.meshIds.includes(I.id)))
                throw new RangeError("Preserve child has additional deformation");
            if (t && (!I.grid.axes.length || I.grid.axes.some(C => i[C.parameterId] === void 0 || !C.keys.includes(i[C.parameterId]))))
                throw new RangeError("Child Mesh axes must match parent destination keys");
            const S = I.forms.map((C, b) => {
                if (t) {
                    let x = b, M = !0;
                    for (const P of I.grid.axes)
                        M &&= P.keys[x % P.keys.length] === i[P.parameterId], x = Math.floor(x / P.keys.length);
                    if (!M)
                        return C;
                }
                if (E += C.length / 2, E > 65536)
                    throw new RangeError("Preserve child point budget");
                const R = new Float32Array(C.length);
                for (let x = 0; x < C.length; x += 2) {
                    const M = g.apply(C[x], C[x + 1]), P = p.inverse(M[0], M[1], [C[x], C[x + 1]], !0), k = p.apply(P.local[0], P.local[1]);
                    if (!P.converged || !P.local.every(Number.isFinite) || Math.hypot(k[0] - M[0], k[1] - M[1]) > 3e-5)
                        throw new RangeError("Preserve child inverse residual");
                    R[x] = P.local[0], R[x + 1] = P.local[1];
                }
                return R;
            });
            return { type: "mesh.put", mesh: { ...I, forms: S } };
        }), v = [];
        for (const I of d) {
            if (I.geometryOverrides)
                throw new RangeError("Clear child Warp overrides");
            for (const S of I.grid.cells) {
                if (t) {
                    if (!I.grid.axes.length || I.grid.axes.some(R => i[R.parameterId] === void 0 || !R.keys.includes(i[R.parameterId])))
                        throw new RangeError("Child deformer axes must match parent destination keys");
                    if (!I.grid.axes.every((R, x) => R.keys[S.coordinate[x]] === i[R.parameterId]))
                        continue;
                }
                if (I.type === "rotation") {
                    const R = [S.form.origin?.[0] ?? 0, S.form.origin?.[1] ?? 0], x = g.apply(R[0], R[1]), M = p.inverse(x[0], x[1], R, !0);
                    if (!M.converged || !M.local.every(Number.isFinite))
                        throw new RangeError("Preserve Rotation origin inverse failed");
                    const [P, k] = M.local, F = g.apply(R[0], R[1] - .1), L = p.apply(P, k), D = p.apply(P, k - .1), B = Math.atan2(F[1] - x[1], F[0] - x[0]);
                    let Y = (Math.atan2(D[1] - L[1], D[0] - L[0]) - B) * 180 / Math.PI;
                    for (; Y > 180;)
                        Y -= 360;
                    for (; Y < -180;)
                        Y += 360;
                    if (E += 2, E > 65536)
                        throw new RangeError("Preserve child point budget");
                    v.push({ type: "native_cascade.form", targetId: I.id, coordinate: [...S.coordinate], merge: !0, form: { ...S.form, origin: [P, k], angleDegrees: (S.form.angleDegrees ?? 0) - Y } });
                    continue;
                }
                const C = S.form.controlPoints;
                if (!C)
                    throw new RangeError("Missing child Warp controls");
                if (E += C.length / 2, E > 65536)
                    throw new RangeError("Preserve child point budget");
                const b = [];
                for (let R = 0; R < C.length; R += 2) {
                    const x = g.apply(C[R], C[R + 1]), M = p.inverse(x[0], x[1], [C[R], C[R + 1]], !0), P = p.apply(M.local[0], M.local[1]);
                    if (!M.converged || !M.local.every(Number.isFinite) || Math.hypot(P[0] - x[0], P[1] - x[1]) > 3e-5)
                        throw new RangeError("Preserve child Warp inverse residual");
                    b.push(...M.local);
                }
                v.push({ type: "native_cascade.form", targetId: I.id, coordinate: [...S.coordinate], merge: !0, form: { ...S.form, controlPoints: b } });
            }
        }
        let O = r;
        for (const I of v)
            O = je(O, I);
        const j = { ...O, meshes: r.meshes.map(I => w.find(S => S.mesh.id === I.id)?.mesh ?? I) }, N = he(e, l), A = he(j, l);
        for (const I of h) {
            const S = N.find(b => b.id === I).positions, C = A.find(b => b.id === I).positions;
            if (S.some((b, R) => Math.abs(b - C[R]) > 3e-5))
                throw new RangeError("Preserve displayed child residual");
        }
        for (const I of d)
            for (const S of I.grid.cells) {
                if (t) {
                    if (!I.grid.axes.length || I.grid.axes.some(x => i[x.parameterId] === void 0 || !x.keys.includes(i[x.parameterId])))
                        throw new RangeError("Child deformer axes must match parent destination keys");
                    if (!I.grid.axes.every((x, M) => x.keys[S.coordinate[M]] === i[x.parameterId]))
                        continue;
                }
                const C = { ...l };
                I.grid.axes.forEach((x, M) => { C[x.parameterId] = x.keys[S.coordinate[M]]; });
                const b = he(e, C), R = he(j, C);
                for (const x of h) {
                    const M = b.find(k => k.id === x).positions, P = R.find(k => k.id === x).positions;
                    if (M.some((k, F) => Math.abs(k - P[F]) > 3e-5))
                        throw new RangeError("Preserve keyed descendant residual");
                }
            }
        return { document: j, commands: [...w, ...v] };
    }
    function ke(e, r, a, l) {
        if (!te(r))
            throw new RangeError("Expected sculpt request");
        ne(r, ["meshId", "keys", "selection", "operation"]);
        const o = Ae(r.meshId), s = e.meshes.find(A => A.id === o);
        if (!s)
            throw new RangeError("Missing mesh");
        if (e.authoring?.objectChannelOverrides?.some(A => A.target.kind === "mesh" && A.target.id === o && A.channels.positions !== void 0))
            throw new RangeError("Clear pending mesh positions before sculpting");
        if (!te(r.keys))
            throw new RangeError("Expected exact keys");
        const d = r.keys, t = s.grid.axes.map(A => A.parameterId);
        if (ne(d, t), Object.keys(d).length !== t.length)
            throw new RangeError("Specify every mesh key axis");
        const i = Object.fromEntries(t.map(A => [A, H(d[A])])), n = re(s.grid, i);
        if (!n || n.length !== 1 || n[0].weight !== 1)
            throw new RangeError("Select an exact keyform");
        const f = n[0].linearIndex, c = s.forms[f];
        if (c.length > 131072)
            throw new RangeError("Region sculpt vertex budget");
        const h = a ?? Kt(r.selection, c.length / 2), m = $t(r.operation), u = s.forms[0], g = new Float32Array(c), p = [];
        let y = 0;
        for (let A = 0; A < c.length / 2; A++) {
            const I = h(u[2 * A], u[2 * A + 1], A);
            if (!I)
                continue;
            const [S, C] = l ? l(c[2 * A], c[2 * A + 1], A) : m(c[2 * A], c[2 * A + 1], u[2 * A], u[2 * A + 1]);
            if (g[2 * A] = c[2 * A] + (S - c[2 * A]) * I, g[2 * A + 1] = c[2 * A + 1] + (C - c[2 * A + 1]) * I, !Number.isFinite(g[2 * A]) || !Number.isFinite(g[2 * A + 1]))
                throw new RangeError("Nonfinite sculpt result");
            const b = Math.hypot(g[2 * A] - c[2 * A], g[2 * A + 1] - c[2 * A + 1]);
            b && p.push(A), y = Math.max(y, b);
        }
        const E = (A, I) => { const S = s.indices[I] * 2, C = s.indices[I + 1] * 2, b = s.indices[I + 2] * 2; return (A[C] - A[S]) * (A[b + 1] - A[S + 1]) - (A[C + 1] - A[S + 1]) * (A[b] - A[S]); }, w = [], v = [];
        for (let A = 0; A < s.indices.length; A += 3) {
            const I = E(c, A), S = E(g, A);
            Math.abs(S) <= 1e-12 && v.push(A / 3), I * S < 0 && w.push(A / 3);
        }
        const O = new ae(e.authoring?.glues ?? [], A => { const I = e.meshes.find(S => S.id === A.mesh); return !!I && A.index >= 0 && A.index < I.forms[0].length / 2; }), j = new Set(p);
        for (const A of p) {
            const I = O.members({ mesh: o, index: A });
            if (I.length < 2)
                continue;
            if (I.some(b => b.mesh !== o || !j.has(b.index)))
                throw new RangeError("Sculpt would split a welded vertex group; multi-target world-space editing is required");
            const S = g[2 * A], C = g[2 * A + 1];
            if (I.some(b => g[2 * b.index] !== S || g[2 * b.index + 1] !== C))
                throw new RangeError("Sculpt would separate welded vertices");
        }
        const N = s.forms.map((A, I) => I === f ? g : A);
        return { command: { type: "mesh.put", mesh: { ...s, forms: N } }, report: { meshId: o, slot: f, coordinateSpace: "mesh-local", selectionSpace: "first-keyform-local", affectedVertices: p, maxDisplacement: y, flippedTriangles: w, degenerateTriangles: v, canCommit: p.length > 0 && !w.length && !v.length } };
    }
    function Ar(e, r, a, l, o) {
        if (!te(r))
            throw new RangeError("Expected brush request");
        if (r.sampleSmooth !== void 0) {
            if ((r.brushAction ?? "PULL") !== "PULL" || r.smooth !== void 0 || !Array.isArray(r.samples) || !Array.isArray(r.sampleSmooth) || r.samples.length < 2 || r.samples.length > 4096 || r.sampleSmooth.length !== r.samples.length || r.sampleSmooth.some(k => typeof k != "boolean"))
                throw new RangeError("Expected one smooth boolean per PULL sample");
            const b = e.meshes.find(k => k.id === r.meshId);
            if (!b || b.forms[0].length / 2 * r.samples.length > 2e6)
                throw new RangeError("Mixed brush work budget exceeded");
            const R = { ...r };
            delete R.sampleSmooth;
            let x = e;
            for (let k = 1; k < r.samples.length; k++) {
                const F = r.sampleSmooth[k] === !0, L = Ar(F ? x : e, { ...R, brushAction: F ? "SMOOTH" : "PULL", samples: [r.samples[F ? k - 1 : 0], r.samples[k]] }, a, l);
                o?.(L.command.mesh.forms[L.report.slot], k), x = { ...e, meshes: x.meshes.map(D => D.id === b.id ? L.command.mesh : D) };
            }
            const M = x.meshes.find(k => k.id === b.id), P = ke(e, { meshId: b.id, keys: r.keys, selection: { indices: [0] }, operation: { type: "translate", delta: [0, 0] } }).report.slot;
            return ke(e, { meshId: b.id, keys: r.keys, selection: { indices: [0] }, operation: { type: "translate", delta: [0, 0] } }, () => 1, (k, F, L) => { const D = M.forms[P]; return [D[2 * L], D[2 * L + 1]]; });
        }
        ne(r, ["meshId", "keys", "tip", "strength", "samples", "connected", "brushAction", "shrink", "vertices", "smooth"]);
        const s = b => Ge(l ?? String(r.meshId), b);
        if (!te(r.tip))
            throw new RangeError("Expected brush tip");
        const d = r.tip;
        ne(d, ["radius", "hardness", "shape", "angleDegrees", "aspect", "falloff"]);
        const t = H(d.radius), i = d.hardness === void 0 ? 0 : H(d.hardness), n = d.aspect === void 0 ? 1 : H(d.aspect), f = d.angleDegrees === void 0 ? 0 : H(d.angleDegrees), c = d.shape ?? "CIRCLE", h = d.falloff ?? "SMOOTH";
        if (t <= 0 || i < 0 || i > .95 || n < .05 || n > 20 || !["CIRCLE", "LINE", "RECTANGLE"].includes(String(c)) || typeof h != "string")
            throw new RangeError("Invalid brush tip");
        if (ie(h, .5, 0), r.smooth !== void 0 && (typeof r.smooth != "boolean" || (r.brushAction ?? "PULL") !== "PULL"))
            throw new RangeError("Temporary smooth requires PULL and a boolean");
        const m = H(r.strength);
        if (m < 0 || m > 1)
            throw new RangeError("Brush strength must be in 0..1");
        if (!Array.isArray(r.samples) || r.samples.length < 2 || r.samples.length > 4096)
            throw new RangeError("Brush stroke requires 2–4096 samples");
        const u = r.samples.map(b => J(b, 2)), g = u[0], p = u.at(-1), y = Math.cos(f * Math.PI / 180), E = Math.sin(f * Math.PI / 180), w = (b, R, x) => {
            const M = b - g[0], P = R - g[1];
            let k = c === "LINE" ? Math.abs(-M * E + P * y) : Math.hypot(M, P);
            if (c === "RECTANGLE") {
                const F = Math.max(t * (1 - i), t * 1e-6);
                return k = Math.hypot(Math.max(Math.abs(M * y + P * E) - t * i, 0), Math.max(Math.abs(-M * E + P * y) - t * n * i, 0)), (k > F ? 0 : ie(h, 1 - k / F, s(x))) * m;
            }
            return (k > t ? 0 : ie(h, 1 - Math.max(0, Math.min(1, (k / t - i) / (1 - i))), s(x))) * m;
        };
        if (r.connected !== void 0 && typeof r.connected != "boolean")
            throw new RangeError("Expected connected boolean");
        const v = e.meshes.find(b => b.id === r.meshId);
        if (!v)
            throw new RangeError("Missing mesh");
        let O;
        if (r.vertices !== void 0) {
            if (!Array.isArray(r.vertices) || !r.vertices.length || r.vertices.length > v.forms[0].length / 2)
                throw new RangeError("Invalid brush vertex selection");
            if (O = new Set(r.vertices.map(b => {
                const R = H(b);
                if (!Number.isInteger(R) || R < 0 || R >= v.forms[0].length / 2)
                    throw new RangeError("Invalid brush vertex");
                return R;
            })), O.size !== r.vertices.length)
                throw new RangeError("Duplicate brush vertex");
        }
        const j = a ? Array.from({ length: v.forms[0].length / 2 }, (b, R) => { const x = R % (a.columns + 1), M = Math.floor(R / (a.columns + 1)); return [...x > 0 ? [R - 1] : [], ...x < a.columns ? [R + 1] : [], ...M > 0 ? [R - a.columns - 1] : [], ...M < a.rows ? [R + a.columns + 1] : []]; }) : void 0, N = (b, R) => { const x = b - g[0], M = R - g[1]; return c === "RECTANGLE" ? Math.hypot(Math.max(Math.abs(x * y + M * E) - t * i, 0), Math.max(Math.abs(-x * E + M * y) - t * n * i, 0)) <= t * (1 - i) : (c === "LINE" ? Math.abs(-x * E + M * y) : Math.hypot(x, M)) <= t; }, A = r.connected ? Le(v.forms[0], v.indices, g, t, N, c === "CIRCLE", g, j, !a) : null, I = (b, R, x) => {
            if (O && !O.has(x))
                return 0;
            if (!A)
                return w(b, R, x);
            const M = A[x];
            return Number.isFinite(M) ? c === "CIRCLE" ? ie(h, 1 - Math.max(0, Math.min(1, (M / t - i) / (1 - i))), s(x)) * m : w(b, R, x) : 0;
        }, S = r.smooth === !0 ? "SMOOTH" : r.brushAction ?? "PULL";
        if (!["PULL", "SMOOTH", "INFLATE"].includes(String(S)))
            throw new RangeError("Unknown brush action");
        if (r.shrink !== void 0 && typeof r.shrink != "boolean")
            throw new RangeError("Expected shrink boolean");
        if (S !== "INFLATE" && r.shrink !== void 0)
            throw new RangeError("Shrink requires inflate");
        if (S !== "PULL") {
            if (v.forms[0].length / 2 * u.length > 2e6)
                throw new RangeError("Brush stroke work budget");
            const b = ke(e, { meshId: r.meshId, keys: r.keys, selection: { indices: [0] }, operation: { type: "translate", delta: [0, 0] } });
            let R = new Float32Array(b.command.mesh.forms[b.report.slot]);
            const x = Array.from({ length: R.length / 2 }, () => new Set);
            j && j.forEach((P, k) => P.forEach(F => x[k].add(F)));
            for (let P = 0; P < v.indices.length; P += 3)
                for (const [k, F] of [[v.indices[P], v.indices[P + 1]], [v.indices[P + 1], v.indices[P + 2]], [v.indices[P + 2], v.indices[P]]])
                    j || (x[k].add(F), x[F].add(k));
            for (let P = 1; P < u.length; P++) {
                const k = u[P - 1], F = u[P], L = R, D = [F[0] - k[0], F[1] - k[1]], B = D[0] ** 2 + D[1] ** 2, G = (_, $, X, Q = h) => He(_, $, k, F, t, i, String(c), f, n, Q, X), Y = r.connected ? Le(L, v.indices, F, t, (_, $) => G(_, $, 0, "CONSTANT") > 0, c === "CIRCLE", k, j, !a) : null;
                R = new Float32Array(L);
                for (let _ = 0; _ < L.length / 2; _++) {
                    if (O && !O.has(_))
                        continue;
                    const $ = Y?.[_], X = ($ === void 0 ? G(L[2 * _], L[2 * _ + 1], s(_)) : Number.isFinite($) ? c === "CIRCLE" ? ie(h, 1 - Math.max(0, Math.min(1, ($ / t - i) / (1 - i))), s(_)) : G(L[2 * _], L[2 * _ + 1], s(_)) : 0) * m;
                    if (!X)
                        continue;
                    const Q = L[2 * _], me = L[2 * _ + 1];
                    if (S === "SMOOTH") {
                        const oe = [...x[_]];
                        if (!oe.length)
                            continue;
                        R[2 * _] = Q + (oe.reduce((le, se) => le + L[2 * se], 0) / oe.length - Q) * X, R[2 * _ + 1] = me + (oe.reduce((le, se) => le + L[2 * se + 1], 0) / oe.length - me) * X;
                    }
                    else {
                        const oe = Math.min(Math.sqrt(B), t) * X * .5 * (r.shrink ? -1 : 1), [le, se] = Ze([Q, me], k, F, oe);
                        R[2 * _] = Q + le, R[2 * _ + 1] = me + se;
                    }
                }
            }
            const M = ke(e, { meshId: r.meshId, keys: r.keys, selection: { indices: [0] }, operation: { type: "translate", delta: [0, 0] } }, () => 1, (P, k, F) => [R[2 * F], R[2 * F + 1]]);
            return { ...M, report: { ...M.report, brushAction: String(S), sampleCount: u.length, weightSpace: "current-keyform-local", fixedInitialWeights: !1, connected: r.connected === !0 } };
        }
        const C = ke(e, { meshId: r.meshId, keys: r.keys, selection: { indices: [0] }, operation: { type: "translate", delta: [p[0] - g[0], p[1] - g[1]] } }, (b, R, x) => { const M = I(b, R, x); return M <= 1e-4 ? 0 : M; });
        return { ...C, report: { ...C.report, brushAction: "PULL", connected: r.connected === !0, sampleCount: u.length, weightSpace: "first-keyform-local", fixedInitialWeights: !0 } };
    }
    function xr(e, r, a) {
        ne(r, ["targetId", "coordinate", "tip", "strength", "samples", "connected", "brushAction", "shrink", "vertices", "smooth", "sampleSmooth"]);
        const l = Ae(r.targetId), o = e.authoring?.nativeCascade?.deformers.find(g => g.id === l);
        if (!o || o.type !== "warp")
            throw new RangeError("Native warp required");
        if (o.geometryOverrides?.controlPoints !== void 0)
            throw new RangeError("Clear pending warp geometry");
        if (!Array.isArray(r.coordinate) || r.coordinate.length !== o.grid.axes.length)
            throw new RangeError("Exact native coordinate required");
        const s = r.coordinate.map((g, p) => {
            const y = H(g);
            if (!Number.isInteger(y) || y < 0 || y >= o.grid.axes[p].keys.length)
                throw new RangeError("Invalid coordinate");
            return y;
        }), d = o.grid.cells.find(g => g.coordinate.length === s.length && g.coordinate.every((p, y) => p === s[y])), t = o.rows, i = o.columns, n = d?.form.controlPoints;
        if (!n || !Number.isInteger(t) || !Number.isInteger(i) || t < 1 || i < 1 || t > 64 || i > 64 || n.length !== (t + 1) * (i + 1) * 2)
            throw new RangeError("Invalid warp lattice");
        const f = [];
        for (let g = 0; g < t; g++)
            for (let p = 0; p < i; p++) {
                const y = g * (i + 1) + p, E = y + 1, w = y + i + 1, v = w + 1;
                f.push(y, E, v, y, v, w);
            }
        const c = { id: "brush-adapter", parentId: null, grid: { axes: [], cellCount: 1 }, forms: [Float32Array.from(n)], indices: Uint16Array.from(f) }, h = { ...e, meshes: [c], authoring: void 0 }, m = Ar(h, { meshId: c.id, keys: {}, tip: r.tip, strength: r.strength, ...r.sampleSmooth !== void 0 ? { sampleSmooth: r.sampleSmooth } : {}, ...r.smooth !== void 0 ? { smooth: r.smooth } : {}, samples: r.samples, ...r.vertices === void 0 ? {} : { vertices: r.vertices }, ...r.connected === void 0 ? {} : { connected: r.connected }, ...r.brushAction === void 0 ? {} : { brushAction: r.brushAction }, ...r.shrink === void 0 ? {} : { shrink: r.shrink } }, { rows: t, columns: i }, l, a ? (g, p) => a(u(g), p) : void 0);
        function u(g) { return xe({ type: "native_cascade.form", targetId: l, coordinate: s, form: { controlPoints: Array.from(g) } }); }
        return { command: xe({ type: "native_cascade.form", targetId: l, coordinate: s, form: { controlPoints: Array.from(m.command.mesh.forms[0]) } }), report: { ...m.report, targetId: l, coordinate: s, coordinateSpace: "native-parent-local-y-down" } };
    }
    function en(e, r) { return rn(e, r); }
    function rn(e, r, a) {
        if (ne(r, ["targetId", "coordinate", "parameters", "tip", "strength", "samples", "connected", "brushAction", "shrink", "vertices", "smooth", "sampleSmooth", "preserveChildren", "samplePreserveChildren"]), r.preserveChildren !== void 0 && typeof r.preserveChildren != "boolean")
            throw new RangeError("Expected preserveChildren boolean");
        let l = r.preserveChildren === !0;
        if (r.samplePreserveChildren !== void 0) {
            if (r.preserveChildren !== void 0 || !Array.isArray(r.samples) || !Array.isArray(r.samplePreserveChildren) || r.samplePreserveChildren.length !== r.samples.length || r.samplePreserveChildren.some(b => typeof b != "boolean"))
                throw new RangeError("Expected one preserveChildren boolean per sample, without scalar flag");
            l = (r.brushAction ?? "PULL") === "PULL" ? r.samplePreserveChildren.at(-1) === !0 : r.samplePreserveChildren.some(Boolean);
        }
        if (!te(r.parameters))
            throw new RangeError("Explicit world pose required");
        const o = {};
        for (const [b, R] of Object.entries(r.parameters)) {
            const x = e.parameters.find(P => P.id === b), M = H(R);
            if (!x || M < x.min || M > x.max)
                throw new RangeError("Invalid world pose");
            o[b] = M;
        }
        const s = Ae(r.targetId), d = e.authoring?.nativeCascade, t = d?.deformers.find(b => b.id === s);
        if (!d || !t || t.type !== "warp")
            throw new RangeError("World Warp target required");
        const i = xe({ type: "native_cascade.form", targetId: s, coordinate: r.coordinate, form: {} }), n = t.grid.cells.find(b => JSON.stringify(b.coordinate) === JSON.stringify(i.coordinate));
        if (!n)
            throw new RangeError("Exact native cell required");
        if (t.geometryOverrides?.controlPoints !== void 0 || !n.form.controlPoints)
            throw new RangeError("Clear pending Warp geometry");
        if (t.grid.axes.length !== i.coordinate.length)
            throw new RangeError("Exact native coordinate required");
        t.grid.axes.forEach((b, R) => { o[b.parameterId] = b.keys[i.coordinate[R]]; });
        const f = Re(e, o), c = wr(f, o).nodes.find(b => b.id === s);
        if (!c || c.type !== "warp" || c.controlPoints.some((b, R) => Math.abs(b - h(R)) > 1e-6))
            throw new RangeError("World Warp requires unblended exact geometry");
        function h(b) { return n.form.controlPoints[b]; }
        const m = t.parentId ? Ee(f, o).worlds.get(t.parentId) : void 0;
        if (t.parentId && !m?.inverse)
            throw new RangeError("World Warp parent inverse unavailable");
        const u = n.form.controlPoints;
        if (u.length / 2 > 256)
            throw new RangeError("World Warp target budget is 256 control points");
        const g = [];
        for (let b = 0; b < u.length; b += 2) {
            const R = m ? m.apply(u[b], u[b + 1]) : [u[b], u[b + 1]];
            g.push(R[0], -R[1]);
        }
        const p = { ...e, authoring: { ...e.authoring, nativeCascade: { ...d, deformers: d.deformers.map(b => b.id === s ? { ...b, parentId: null, grid: { ...b.grid, cells: b.grid.cells.map(R => R === n ? { ...R, form: { ...R.form, controlPoints: g } } : R) } } : b) } } }, y = { ...r };
        delete y.parameters, delete y.preserveChildren, delete y.samplePreserveChildren;
        let E = 0;
        const w = new Map, v = r.samplePreserveChildren?.some(Boolean) || l, O = xr(p, y, v && r.sampleSmooth !== void 0 ? (b, R) => w.set(R, j(b.form.controlPoints)) : void 0);
        if (!O.report.canCommit)
            throw new RangeError("World Warp brush has no safe edit");
        function j(b) {
            const R = [...u];
            E = 0;
            for (let M = 0; M < b.length; M += 2) {
                if (b[M] === Math.fround(g[M]) && b[M + 1] === Math.fround(g[M + 1]))
                    continue;
                const P = m?.inverse?.(b[M], -b[M + 1], [u[M], u[M + 1]], !0);
                if (m && (!P?.converged || !P.local.every(Number.isFinite)))
                    throw new RangeError("World Warp inverse failed");
                const k = P?.local ?? [b[M], -b[M + 1]], F = m ? m.apply(k[0], k[1]) : k;
                E = Math.max(E, Math.hypot(F[0] - b[M], F[1] + b[M + 1])), R[M] = k[0], R[M + 1] = k[1];
            }
            if (E > 3e-5)
                throw new RangeError("World Warp inverse residual");
            return xe({ type: "native_cascade.form", targetId: s, coordinate: i.coordinate, form: { ...n.form, controlPoints: R } });
        }
        const N = j(O.command.form.controlPoints);
        if (N.form.controlPoints.every((b, R) => b === u[R]))
            throw new RangeError("World Warp brush has no affected points");
        let A = je(e, N);
        const I = new Map, S = r.samplePreserveChildren ?? r.samples.map(() => l);
        if (S.some(Boolean)) {
            let b = e;
            for (let R = 1; R < S.length; R++) {
                const x = R === S.length - 1 ? N : w.get(R) ?? j(xr(p, { ...y, samples: [r.samples[0], r.samples[R]] }).command.form.controlPoints);
                (r.brushAction ?? "PULL") === "PULL" && !(Array.isArray(r.sampleSmooth) ? r.sampleSmooth[R] : r.smooth === !0) && (b = e, I.clear());
                let P = je(b, x);
                if (S[R]) {
                    const k = Rr(b, P, s, o);
                    for (const F of k.commands) {
                        const L = F.type === "mesh.put" ? F.mesh.id : JSON.stringify([F.targetId, F.coordinate]);
                        I.set(L, F);
                    }
                    P = k.document;
                }
                b = P;
            }
            A = b;
        }
        if ((r.brushAction === "SMOOTH" || r.brushAction === "INFLATE" || r.smooth === !0 && r.sampleSmooth === void 0) && S.some(Boolean)) {
            A = je(e, N);
            const b = Rr(e, A, s, o);
            A = b.document, I.clear();
            for (const R of b.commands) {
                const x = R.type === "mesh.put" ? R.mesh.id : JSON.stringify([R.targetId, R.coordinate]);
                I.set(x, R);
            }
        }
        const C = { document: A, commands: [...I.values()] };
        return { command: N, commands: [N, ...C.commands], document: C.document, report: { ...O.report, coordinateSpace: "evaluated-world", maxResidual: E, inverseSolved: !0, preserveChildren: l } };
    }
    function tn(e) {
        let r = e, a;
        return ({ request: l, warp: o }) => {
            try {
                const s = l.samples.at(-1), d = l.brushAction === "PULL", t = o ? en(e, l) : Ir(d ? e : r, d || !a ? l : { ...l, samples: [a, s] });
                return a = s, r = t.document, { document: r, label: t.commands.map(i => i.type).join(",") };
            }
            catch (s) {
                return s instanceof Pe ? { empty: !0 } : { error: String(s) };
            }
        };
    }
    let kr;
    self.onmessage = ({ data: e }) => { e.source && (kr = tn(e.source)), self.postMessage(kr(e)); };
})();
