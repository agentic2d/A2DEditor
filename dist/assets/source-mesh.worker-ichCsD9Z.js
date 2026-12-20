(function () {
    "use strict";
    function bc(e) {
        const t = e.rigPhysics;
        if (t === void 0)
            return;
        const n = (l, o) => {
            if (!l || typeof l != "object" || Array.isArray(l) || Object.keys(l).some(c => !o.includes(c)))
                throw new RangeError("Invalid physics fields");
        }, a = l => {
            if (typeof l != "number" || !Number.isFinite(l) || !Number.isFinite(Math.fround(l)) || Math.abs(l) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (n(t, ["version", "fps", "groups"]), t.version !== 1 || t.fps !== null && (!Number.isFinite(t.fps) || t.fps < 1 || t.fps > 240) || !Array.isArray(t.groups) || t.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const i = new Set, s = new Set(e.parameters.map(l => l.id));
        for (const l of t.groups) {
            if (n(l, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof l.id != "string" || !l.id.trim() || l.id.length > 256 || i.has(l.id) || typeof l.name != "string" || !l.name.trim() || l.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (i.add(l.id), !Array.isArray(l.segments) || l.segments.length < 1 || l.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const c of l.segments) {
                if (n(c, ["length", "mobility", "delay", "acceleration"]), Object.values(c).forEach(a), !(c.length > 0) || !(c.delay > 0) || c.mobility < 0 || c.mobility > 1 || c.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(c).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const o = l.normalization;
            if (n(o, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(o).forEach(a), Object.keys(o).length !== 6 || !(o.positionMin < o.positionMax) || o.positionDefault < o.positionMin || o.positionDefault > o.positionMax || !(o.angleMin < o.angleMax) || o.angleDefault < o.angleMin || o.angleDefault > o.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [c, u] of [[l.inputs, !1], [l.outputs, !0]]) {
                if (!Array.isArray(c) || c.length > 64)
                    throw new RangeError("Physics link budget");
                const _ = new Set;
                for (const p of c) {
                    if (n(p, u ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !s.has(p.parameter) || _.has(p.parameter) || !Number.isFinite(p.weight) || p.weight < 0 || p.weight > 100 || !["x", "angle"].includes(p.type) || typeof p.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (_.add(p.parameter), u) {
                        const v = p;
                        if (!Number.isInteger(v.vertex) || v.vertex < 1 || v.vertex > l.segments.length || !Number.isFinite(v.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function o_(e) {
        const t = e.viewAssets;
        if (t) {
            if (Object.keys(t).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const n of [t.references, t.materials]) {
                if (!Array.isArray(n) || n.length > 256)
                    throw new RangeError("View asset budget");
                const a = new Set;
                for (const i of n) {
                    if (Object.keys(i).some(s => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(s)) || i.flipX !== void 0 && typeof i.flipX != "boolean" || i.flipY !== void 0 && typeof i.flipY != "boolean" || i.pins !== void 0 && (!Array.isArray(i.pins) || i.pins.length > 256 || i.pins.some(s => !s || typeof s != "object" || !Object.keys(s).length || Object.entries(s).some(([l, o]) => !e.parameters.some(c => c.id === l && o >= c.min && o <= c.max) || !Number.isFinite(o)))) || !i.id?.trim() || a.has(i.id) || !e.textures?.some(s => s.id === i.textureId) || !Number.isFinite(i.rotation) || !Number.isFinite(i.opacity) || i.opacity < 0 || i.opacity > 1 || !i.rect || Object.keys(i.rect).sort().join() !== "height,left,top,width" || !Object.values(i.rect).every(Number.isFinite) || i.rect.width <= 0 || i.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    a.add(i.id);
                }
            }
        }
    }
    function Ic(e) {
        const t = e.deformPaths ?? [];
        if (!Array.isArray(t) || t.length > 4096)
            throw new RangeError("Path budget");
        const n = new Set;
        for (const a of t) {
            const i = e.meshes.find(s => s.id === a.drawableId);
            if (!i || !a.id?.trim() || n.has(a.id) || Object.keys(a).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(a.width) || a.width < 0 || !Number.isFinite(a.hardness) || a.hardness < 0 || a.hardness > 100 || ![2, 3].includes(a.editLevel) || typeof a.closed != "boolean" || !Array.isArray(a.points) || a.points.length < (a.closed ? 3 : 2) || a.points.length > 128)
                throw new RangeError("Invalid deform path");
            n.add(a.id);
            for (const s of a.points) {
                if (Object.keys(s).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof s.corner != "boolean" || ![s.a, s.b, s.c].every(o => Number.isInteger(o) && o >= 0 && o < i.forms[0].length / 2) || ![s.wa, s.wb, s.wc].every(Number.isFinite) || Math.abs(s.wa + s.wb + s.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let l = !1;
                for (let o = 0; o < i.indices.length; o += 3)
                    i.indices[o] === s.a && i.indices[o + 1] === s.b && i.indices[o + 2] === s.c && (l = !0);
                if (!l)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function Uo(e, t) {
        const n = [], a = new Set;
        for (; t !== null;) {
            if (a.has(t))
                throw new RangeError("Material folder cycle");
            a.add(t);
            const i = e.folders.find(s => s.id === t);
            if (!i)
                throw new RangeError("Missing material folder");
            n.push(i), t = i.parentId;
        }
        return n;
    }
    function Ec(e) {
        if (!e || typeof e != "object" || Object.keys(e).some(l => !["folders", "items"].includes(l)) || !Array.isArray(e.folders) || !Array.isArray(e.items) || e.folders.length > 4096 || e.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(e)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const l of [...e.folders, ...e.items])
            if (l.tags !== void 0 && (!Array.isArray(l.tags) || l.tags.length > 32 || new Set(l.tags).size !== l.tags.length || l.tags.some(o => typeof o != "string" || !o || o.length > 64 || /[\s,;#]/u.test(o) || [...o].some(c => c.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const t = new Set, n = l => typeof l == "string" && l.length > 0 && l.length <= 1024 && ![...l].some(o => o.charCodeAt(0) < 32 || o.charCodeAt(0) === 127);
        for (const l of [...e.folders, ...e.items]) {
            if (!l || typeof l != "object" || !n(l.id) || !n(l.name) || t.has(l.id))
                throw new RangeError("Invalid material metadata");
            t.add(l.id);
        }
        const a = l => n(l) && ![".", ".."].includes(l) && !/[\\/:]/.test(l), i = new Set;
        for (const l of e.folders) {
            if (Object.keys(l).some(c => !["id", "name", "parentId", "tags"].includes(c)) || !a(l.name) || l.parentId !== null && !n(l.parentId))
                throw new RangeError("Invalid material folder");
            const o = JSON.stringify([l.parentId, l.name]);
            if (i.has(o))
                throw new RangeError("Duplicate material folder");
            i.add(o), Uo(e, l.id);
        }
        const s = new Set;
        for (const l of e.items) {
            if (Object.keys(l).some(_ => !["id", "name", "folderId", "path", "tags", "placement"].includes(_)) || !a(l.name) || l.folderId !== null && !n(l.folderId) || !n(l.path) || l.path.includes("\\") || l.path.includes(":") || l.path.split("/").some(_ => !_ || _ === "." || _ === ".."))
                throw new RangeError("Invalid material path");
            const o = l.path.split("/"), c = o.pop(), u = Uo(e, l.folderId).reverse().map(_ => _.name).join("/");
            if (o.join("/") !== u || c.replace(/\.[^.]+$/, "") !== l.name || s.has(l.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (l.placement != null) {
                const _ = l.placement;
                if (Object.keys(_).sort().join(",") !== "height,left,top,width" || !Object.values(_).every(Number.isFinite) || _.width <= 0 || _.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            s.add(l.path);
        }
    }
    function af(e) {
        if (!e || Object.keys(e).some(t => !["anchors", "head", "roll"].includes(t)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function l_(e) {
        const t = e.authoring?.swingAuthors;
        if (t === void 0)
            return;
        if (!Array.isArray(t))
            throw new RangeError("Invalid swing authors");
        const n = new Set, a = (s, l) => {
            if (!s || Object.keys(s).sort().join() !== [...l].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, i = s => {
            if (!Array.isArray(s) || s.some(l => typeof l != "string" || !l.trim()) || new Set(s).size !== s.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const s of t) {
            if (a(s, ["id", "name", "targets", "motions", "journal"]), typeof s.id != "string" || !s.id.trim() || n.has(s.id) || typeof s.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (n.add(s.id), i(s.targets), !s.targets.length || !Array.isArray(s.motions) || !s.motions.length || s.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const l = new Set;
            for (const o of s.motions) {
                if (a(o, ["config", "parameterIds", "generatedIds"]), i(o.parameterIds), i(o.generatedIds), !o.generatedIds.length || l.has(o.config.kind))
                    throw new RangeError("Invalid swing author direction");
                l.add(o.config.kind);
                for (const c of o.generatedIds) {
                    const u = e.authoring?.swings?.find(_ => _.id === c);
                    if (!u || u.authorGroup !== s.id || JSON.stringify(u.swingAuthor) !== JSON.stringify(o.config) || JSON.stringify(u.swingNative?.parameterIds) !== JSON.stringify(o.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(s.journal))
                throw new RangeError("Invalid swing author journal");
            for (const o of s.journal)
                a(o, ["added", "removed"]), i(o.added), i(o.removed);
        }
    }
    function h_(e) {
        const t = e.authoring?.hairPhysics;
        if (t === void 0)
            return;
        if (!Array.isArray(t) || t.length > 32)
            throw new RangeError("Hair physics budget");
        const n = new Set;
        for (const a of t) {
            if (!a || typeof a.id != "string" || !a.id || n.has(a.id) || !e.parameters.some(i => i.id === a.output) || !Array.isArray(a.inputs) || a.inputs.length !== 4 || a.inputs.some(i => !e.parameters.some(s => s.id === i.parameterId) || !Number.isFinite(i.weight) || i.weight < 0 || i.weight > 100 || !["X", "Angle"].includes(i.type) || typeof i.reflect != "boolean") || !a.normalization || [a.normalization.position, a.normalization.angle].some(i => !Array.isArray(i) || i.length !== 3 || !i.every(Number.isFinite) || !(i[0] < i[1] && i[1] < i[2])) || !Array.isArray(a.vertices) || a.vertices.length !== 2 || a.vertices.some(i => ![i.x, i.y, i.mobility, i.delay, i.acceleration, i.radius].every(Number.isFinite) || i.mobility < 0 || i.mobility > 1 || i.radius < 0 || i.delay < 0) || a.vertexIndex !== 1 || ![a.scale, a.weight, a.angleScale].every(Number.isFinite) || typeof a.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            n.add(a.id);
        }
    }
    const Mc = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function Ch(e) {
        if (!Array.isArray(e) || e.some(n => typeof n != "string"))
            throw new RangeError("Expected tag strings");
        const t = [...new Set(e.map(n => (() => { const a = n.normalize("NFKC").trim().replace(/\s+/g, " "); return Mc.has(a.toLowerCase()) ? a.toLowerCase() : a; })()))];
        if (t.some(n => !n || n.length > 48 || /[,\p{Cc}]/u.test(n)))
            throw new RangeError("Invalid layer tags");
        return t;
    }
    function Ac(e) {
        if (Array.isArray(e) && e.includes("left") && e.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(Ch(e)) !== JSON.stringify(e))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const Rc = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]];
    function u_(e) { const t = Ch(e), n = Rc.filter(([, l]) => l.every(o => t.includes(o))), a = Math.max(0, ...n.map(([, l]) => l.length)), i = n.filter(([, l]) => l.length === a).map(([l]) => l), s = t.includes("left") && !t.includes("right") ? "LEFT" : t.includes("right") && !t.includes("left") ? "RIGHT" : "NONE"; return { tag: i.length === 1 ? i[0] : "UNKNOWN", side: s, candidates: i, ambiguous: i.length > 1, user: t.filter(l => !Mc.has(l)) }; }
    const sf = Rc.map(([e]) => e);
    function Nh(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![...sf, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function f_(e, t) {
        if (!e || Object.keys(e).filter(a => a !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof e.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const n = new Set(t.map(a => a.id));
        for (const a of [e.layerIds, e.referenceLayerIds, e.refreshLayerIds])
            if (!Array.isArray(a) || new Set(a).size !== a.length || a.some(i => !n.has(i)))
                throw new RangeError("Invalid generation layer IDs");
        if (!e.pendingClassifications || typeof e.pendingClassifications != "object" || Array.isArray(e.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [a, i] of Object.entries(e.pendingClassifications)) {
            if (!e.generated || !e.layerIds.includes(a) || e.referenceLayerIds.includes(a))
                throw new RangeError("Pending classification requires generated layer");
            Nh(i);
        }
        if (e.refreshLayerIds.some(a => !e.generated || !e.layerIds.includes(a) || e.referenceLayerIds.includes(a)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function c_(e) {
        const t = Float32Array.from(e);
        for (let n = 0; n < t.length; n++)
            if (!Number.isFinite(t[n]) || n > 0 && t[n] <= t[n - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return t;
    }
    const d_ = 1e6;
    function fr(e) {
        const t = new Set;
        let n = 1;
        return { axes: e.map(i => {
                if (!i.parameterId || t.has(i.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                t.add(i.parameterId);
                const s = c_(i.keys);
                if (!s.length)
                    throw new RangeError("Grid axis must have keys");
                if (n *= s.length, !Number.isSafeInteger(n) || n > d_)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: i.parameterId, keys: s };
            }), cellCount: n };
    }
    function Ml(e) { return structuredClone({ schemaVersion: 1, parameters: e.parameters, rotations: e.rotations, ...e.authoring?.nativeCascade ? { nativeCascade: e.authoring.nativeCascade } : {}, meshes: e.meshes.map(t => ({ id: t.id, parentId: t.parentId, ...t.textureId !== void 0 ? { textureId: t.textureId } : {}, ...t.uvs ? { uvs: Array.from(t.uvs) } : {}, grid: t.grid.axes.map(n => ({ parameterId: n.parameterId, keys: Array.from(n.keys) })), forms: t.forms.map(n => Array.from(n)), indices: Array.from(t.indices) })) }); }
    function zh(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(i => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(i)))
            throw new RangeError("Invalid generated rig");
        const t = e.meshes.map(i => {
            if (!i || Object.keys(i).some(s => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(s)) || !Array.isArray(i.grid) || i.grid.length > 4 || i.grid.some(s => !s || Object.keys(s).sort().join() !== "keys,parameterId" || typeof s.parameterId != "string" || !Array.isArray(s.keys) || s.keys.length > 256 || s.keys.some(l => typeof l != "number" || !Number.isFinite(l))) || !Array.isArray(i.indices) || i.indices.length > 393216 || i.indices.some(s => !Number.isInteger(s) || s < 0 || s > 65535) || !Array.isArray(i.forms) || i.forms.length > 256 || i.forms.some(s => !Array.isArray(s) || s.length > 131072 || s.some(l => typeof l != "number" || !Number.isFinite(l))) || i.uvs !== void 0 && (!Array.isArray(i.uvs) || i.uvs.some(s => typeof s != "number" || !Number.isFinite(s))))
                throw new RangeError("Invalid generated mesh");
            return { ...i, grid: fr(i.grid), forms: i.forms.map(s => new Float32Array(s)), indices: new Uint16Array(i.indices), uvs: i.uvs ? new Float32Array(i.uvs) : void 0 };
        }), n = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: t, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, a = [...new Set(n.meshes.flatMap(i => i.textureId === void 0 ? [] : [i.textureId]))];
        return St({ ...n, textures: a.map(i => ({ id: i, width: 1, height: 1, rgba: new Uint8Array(4) })) }), n;
    }
    function __(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(t => !["baseline", "generation", "version", "issues"].includes(t)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(t => !t || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(t.kind) || typeof t.target != "string" || t.field !== void 0 && typeof t.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            zh(e.baseline);
        }
    }
    function Ba(e, t) { return e.authoring?.objectChannelOverrides?.find(n => n.target.kind === t.kind && n.target.id === t.id)?.channels; }
    function p_(e) {
        const t = e.authoring?.objectChannelOverrides;
        if (t === void 0)
            return;
        if (!Array.isArray(t) || t.length > 768)
            throw new RangeError("Override budget");
        const n = (i, s) => {
            if (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some(l => !s.includes(l)))
                throw new RangeError("Invalid override fields");
        }, a = new Set;
        for (const i of t) {
            n(i, ["target", "channels"]), n(i.target, ["kind", "id"]);
            const { kind: s, id: l } = i.target, o = s === "mesh" ? e.meshes : s === "part" ? e.authoring?.parts : s === "glue" ? e.authoring?.glues : void 0;
            if (typeof l != "string" || !o?.some(u => u.id === l))
                throw new RangeError("Missing override target");
            const c = `${s}:${l}`;
            if (a.has(c))
                throw new RangeError("Duplicate override target");
            a.add(c), n(i.channels, s === "glue" ? ["intensity"] : s === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [u, _] of Object.entries(i.channels))
                if (u === "positions") {
                    const p = e.meshes.find(v => v.id === l)?.forms[0]?.length ?? 0;
                    if (s !== "mesh" || !Array.isArray(_) || _.length !== p || p < 6 || p > 131072 || p % 2 || Array.from(_).some(v => typeof v != "number" || !Number.isFinite(Math.fround(v))))
                        throw new RangeError("Invalid override positions");
                }
                else if (u === "visible" || u === "culling" || u === "invertMask") {
                    if (typeof _ != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (u === "multiply" || u === "screen") {
                    if (!Array.isArray(_) || _.length !== 3 || _.some(p => !Number.isFinite(p) || p < 0 || p > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof _ != "number" || !Number.isFinite(_) || u !== "drawOrder" && (_ < 0 || _ > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function m_(e) {
        const t = e.authoring?.objectBlendShapes;
        if (t === void 0)
            return;
        const n = () => { throw new RangeError("Invalid object blend shape"); }, a = (u, _, p = []) => { (!u || typeof u != "object" || Array.isArray(u) || _.some(v => !(v in u)) || Object.keys(u).some(v => ![..._, ...p].includes(v))) && n(); }, i = u => typeof u == "number" && Number.isFinite(u), s = u => i(u) && u >= 0 && u <= 1, l = u => e.parameters.find(_ => _.id === u) ?? n();
        (!Array.isArray(t) || t.length > 1024) && n();
        const o = new Set;
        let c = 0;
        for (const u of t) {
            a(u, ["id", "target", "binding"]), (typeof u.id != "string" || !u.id.length || u.id.length > 256 || o.has(u.id)) && n(), o.add(u.id), a(u.target, ["kind", "id"]);
            const { kind: _, id: p } = u.target;
            typeof p != "string" && n();
            const v = e.meshes.find(k => k.id === p);
            (_ === "mesh" ? v : _ === "part" ? e.authoring?.parts?.find(k => k.id === p) : _ === "glue" && e.authoring?.glues?.find(k => k.id === p)) || n();
            const d = u.binding;
            a(d, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const g = l(d.parameterId);
            (!Array.isArray(d.keys) || d.keys.length < 2 || d.keys.length > 64 || d.keys.some((k, y) => !i(k) || k < g.min || k > g.max || y > 0 && k <= d.keys[y - 1]) || !Number.isInteger(d.neutralIndex) || d.neutralIndex < 0 || d.neutralIndex >= d.keys.length || !Array.isArray(d.forms) || d.forms.length !== d.keys.length || d.forms[d.neutralIndex] !== null) && n();
            for (const k of d.forms)
                if (k !== null) {
                    a(k, [], _ === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : _ === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(k).length || n();
                    for (const y of ["opacity", "intensity"])
                        k[y] !== void 0 && !s(k[y]) && n();
                    k.drawOrder !== void 0 && (!i(k.drawOrder) || Math.abs(k.drawOrder) > 1e6) && n();
                    for (const y of ["multiply", "screen"])
                        k[y] !== void 0 && (!Array.isArray(k[y]) || k[y].length !== 3 || !k[y].every(s)) && n();
                    k.positions !== void 0 && (!Array.isArray(k.positions) || k.positions.length !== v.forms[0].length || !k.positions.every(i)) && n(), c += (k.positions?.length ?? 0) + 9, c > 1e6 && n();
                }
            if (d.limits !== void 0) {
                (!Array.isArray(d.limits) || d.limits.length > 64) && n();
                const k = new Set;
                for (const y of d.limits) {
                    a(y, ["parameterId", "points"]);
                    const j = l(y.parameterId);
                    k.has(y.parameterId) && n(), k.add(y.parameterId), (!Array.isArray(y.points) || !y.points.length || y.points.length > 64) && n(), y.points.forEach((b, E) => { a(b, ["value", "weight"]), (!i(b.value) || b.value < j.min || b.value > j.max || !s(b.weight) || E > 0 && b.value <= y.points[E - 1].value) && n(); });
                }
            }
        }
    }
    function jc(e) {
        const t = e.authoring?.nativeCascade;
        if (!t)
            return;
        const n = (u, _, p = []) => {
            if (!u || typeof u != "object" || Array.isArray(u) || _.some(v => !(v in u)) || Object.keys(u).some(v => ![..._, ...p].includes(v)))
                throw new RangeError(`Invalid native cascade fields: expected ${_.join(",")}; got ${Object.keys(u ?? {}).join(",")}`);
        };
        if (n(t, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), t.coordinateSpace !== "cubism-y-down" || !Array.isArray(t.deformers) || t.deformers.length > 256 || !Array.isArray(t.bindings) || t.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const a = new Set;
        let i = 0;
        for (const u of t.deformers) {
            if (n(u, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof u.id != "string" || !u.id || u.id.length > 128 || a.has(u.id) || !["warp", "rotation"].includes(u.type))
                throw new RangeError("Native cascade node");
            if (u.partId != null && !e.authoring?.parts?.some(d => d.id === u.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const d of ["enabled", "visible"])
                if (u[d] !== void 0 && typeof u[d] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (a.add(u.id), u.parentId !== null && typeof u.parentId != "string")
                throw new RangeError("Native parent ID");
            if (u.baseAngle !== void 0 && !Number.isFinite(u.baseAngle))
                throw new RangeError("Native base angle");
            if (u.type === "warp" && (!Number.isInteger(u.rows) || !Number.isInteger(u.columns) || u.rows < 1 || u.columns < 1 || u.rows > 64 || u.columns > 64 || typeof u.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in u) {
                const d = u.geometryOverrides;
                n(d, [], u.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const g = y => typeof y == "number" && Number.isFinite(y) && Number.isFinite(Math.fround(y)), k = (y, j) => {
                    if (!Array.isArray(y) || y.length !== j || Object.keys(y).length !== j)
                        return !1;
                    for (let b = 0; b < j; b++)
                        if (!Object.prototype.hasOwnProperty.call(y, b) || !g(y[b]))
                            return !1;
                    return !0;
                };
                if (!d || "origin" in d && !k(d.origin, 2) || "angleDegrees" in d && !g(d.angleDegrees) || "scale" in d && (!g(d.scale) || d.scale < 0) || "controlPoints" in d && !k(d.controlPoints, 2 * (u.rows + 1) * (u.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (u.channelOverrides) {
                n(u.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const d = u.channelOverrides;
                if (d.opacity !== void 0 && (!Number.isFinite(d.opacity) || d.opacity < 0 || d.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const g of ["multiplyColor", "screenColor"])
                    if (d[g] !== void 0 && (!Array.isArray(d[g]) || d[g].length !== 4 || d[g].some(k => !Number.isFinite(k) || k < 0 || k > 1)))
                        throw new RangeError("Native override color");
                for (const g of ["reflectX", "reflectY"])
                    if (d[g] !== void 0 && (u.type !== "rotation" || typeof d[g] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (u.channelGrids !== void 0) {
                n(u.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [d, g] of Object.entries(u.channelGrids)) {
                    if (n(g, ["axes", "cells"]), !Array.isArray(g.axes) || g.axes.length > 8 || !Array.isArray(g.cells))
                        throw new RangeError("Native channel grid");
                    let k = 1;
                    const y = new Set;
                    for (const E of g.axes) {
                        n(E, ["parameterId", "keys"]);
                        const M = e.parameters.find(R => R.id === E.parameterId);
                        if (!M || y.has(E.parameterId) || !Array.isArray(E.keys) || !E.keys.length || E.keys.some((R, q) => typeof R != "number" || !Number.isFinite(Math.fround(R)) || R < M.min || R > M.max || Math.fround(R) < M.min || Math.fround(R) > M.max || q > 0 && Math.fround(R) <= Math.fround(E.keys[q - 1])))
                            throw new RangeError("Native channel axis");
                        if (y.add(E.parameterId), k *= E.keys.length, !Number.isSafeInteger(k) || k > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (i += k, i > 262144 || g.cells.length > k)
                        throw new RangeError("Native channel global budget");
                    const j = new Set, b = E => typeof E == "number" && Number.isFinite(E) && E >= 0 && E <= 1;
                    for (const E of g.cells) {
                        if (n(E, ["coordinate", "form"]), !Array.isArray(E.coordinate) || E.coordinate.length !== g.axes.length || E.coordinate.some((M, R) => !Number.isInteger(M) || M < 0 || M >= g.axes[R].keys.length) || j.has(E.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (j.add(E.coordinate.join(",")), d === "reflectX" || d === "reflectY") {
                            if (n(E.form, ["kind", "flag"]), E.form.kind !== "Flag" || typeof E.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (d === "opacity") {
                            if (n(E.form, ["kind", "value"]), E.form.kind !== "Scalar" || !b(E.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (n(E.form, ["kind", "color"]), E.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (n(E.form.color, ["red", "green", "blue"]), !Object.values(E.form.color).every(b))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (n(u.grid, ["axes", "cells"]), !Array.isArray(u.grid.axes) || !Array.isArray(u.grid.cells) || u.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let _ = 1;
            const p = new Set;
            for (const d of u.grid.axes) {
                n(d, ["parameterId", "keys"]);
                const g = e.parameters.find(k => k.id === d.parameterId);
                if (!g || p.has(d.parameterId) || !Array.isArray(d.keys) || !d.keys.length || d.keys.some((k, y) => !Number.isFinite(k) || k < g.min || k > g.max || y > 0 && k <= d.keys[y - 1]))
                    throw new RangeError("Native axis");
                p.add(d.parameterId), _ *= d.keys.length;
            }
            if (!Number.isSafeInteger(_) || _ > 65536 || _ !== u.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const v = new Set;
            for (const d of u.grid.cells) {
                if (n(d, ["coordinate", "form"]), !Array.isArray(d.coordinate) || d.coordinate.length !== u.grid.axes.length || d.coordinate.some((k, y) => !Number.isInteger(k) || k < 0 || k >= u.grid.axes[y].keys.length) || v.has(d.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                v.add(d.coordinate.join(",")), n(d.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const g = d.form;
                for (const k of ["angleDegrees", "scale", "opacity"])
                    if (g[k] !== void 0 && (!Number.isFinite(g[k]) || k === "opacity" && (g[k] < 0 || g[k] > 1)))
                        throw new RangeError("Native scalar");
                for (const k of ["reflectX", "reflectY"])
                    if (g[k] !== void 0 && typeof g[k] != "boolean")
                        throw new RangeError("Native flag");
                for (const [k, y] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", u.type === "warp" ? 2 * (u.rows + 1) * (u.columns + 1) : 0]]) {
                    const j = g[k];
                    if (j !== void 0 && (!Array.isArray(j) || j.length !== y || j.some(b => !Number.isFinite(b))))
                        throw new RangeError("Native vector");
                    if ((k === "multiplyColor" || k === "screenColor") && j?.some(b => b < 0 || b > 1))
                        throw new RangeError("Native color range");
                    i += j?.length ?? 0;
                }
                if (u.type === "warp" && !g.controlPoints)
                    throw new RangeError("Missing native control points");
                if (i > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const u of t.deformers) {
            if (u.blendShapes === void 0)
                continue;
            if (!Array.isArray(u.blendShapes) || u.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const _ = new Set;
            for (const p of u.blendShapes) {
                if (n(p, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(d => d.id === p.parameterId) || typeof p.id != "string" || !p.id || _.has(p.id) || !Array.isArray(p.keys) || !Array.isArray(p.forms) || p.keys.length > 64 || p.keys.length !== p.forms.length || !Number.isInteger(p.neutralIndex) || p.neutralIndex < 0 || p.neutralIndex >= p.keys.length || p.keys[p.neutralIndex] !== 0 || p.keys.some((d, g) => !Number.isFinite(d) || g > 0 && d <= p.keys[g - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (_.add(p.id), p.forms[p.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const d of p.forms) {
                    if (d === null)
                        continue;
                    const g = { ...u, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: d }] } };
                    delete g.blendShapes, jc({ ...e, authoring: { ...e.authoring, nativeCascade: { ...t, deformers: [{ ...g, parentId: null }], bindings: [] } } });
                }
                if (p.limits !== void 0) {
                    if (!Array.isArray(p.limits) || p.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const d of p.limits) {
                        if (n(d, ["parameterId", "points"]), !e.parameters.some(g => g.id === d.parameterId) || !Array.isArray(d.points) || !d.points.length || d.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let g = 0; g < d.points.length; g++) {
                            const k = d.points[g];
                            if (n(k, ["value", "weight"]), !Number.isFinite(k.value) || !Number.isFinite(k.weight) || k.weight < 0 || k.weight > 1 || g > 0 && k.value <= d.points[g - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const s = new Set, l = new Set, o = u => {
            if (l.has(u))
                return;
            const _ = t.deformers.find(p => p.id === u);
            if (!_)
                throw new RangeError("Missing native parent");
            if (s.has(u))
                throw new RangeError("Native cascade cycle");
            s.add(u), _.parentId !== null && o(_.parentId), s.delete(u), l.add(u);
        };
        for (const u of t.deformers)
            o(u.id);
        const c = new Set;
        for (const u of t.bindings) {
            n(u, ["meshId", "parentId"]);
            const _ = e.meshes.find(p => p.id === u.meshId);
            if (!_ || c.has(u.meshId) || u.parentId !== null && !a.has(u.parentId))
                throw new RangeError("Native binding");
            if (c.add(u.meshId), _.parentId !== null || e.authoring?.skins?.some(p => p.meshId === _.id) || e.authoring?.bones.some(p => p.drawableIds.includes(_.id)) || e.authoring?.warps?.some(p => p.meshIds.includes(_.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function Oh(e) {
        const t = e.authoring;
        if (!t)
            return;
        const n = new Set, a = u => {
            if (typeof u != "string" || !u || u.length > 64 || n.has(u))
                throw new RangeError("Invalid deformation id");
            n.add(u);
        }, i = (u, _) => {
            if (Object.keys(u).sort().join("|") !== _.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, s = t.warps ?? [], l = t.glues ?? [], o = t.swings ?? [], c = t.modelPresets ?? [];
        if (![s, l, o, c].every(u => Array.isArray(u) && u.length <= 128))
            throw new RangeError("Deformation budget");
        for (const u of s) {
            if (a(u.id), i(u, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(u.cols) || !Number.isInteger(u.rows) || u.cols < 1 || u.rows < 1 || u.cols > 32 || u.rows > 32 || typeof u.bilinear != "boolean" || !Array.isArray(u.bounds) || u.bounds.length !== 4 || u.bounds.some(p => !Number.isFinite(p)) || u.bounds[2] <= 0 || u.bounds[3] <= 0 || !Array.isArray(u.meshIds) || !u.meshIds.length || new Set(u.meshIds).size !== u.meshIds.length || u.meshIds.some(p => !e.meshes.some(v => v.id === p)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(u.axes) || u.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (u.axes.some(p => !p || !Array.isArray(p.keys) || Object.keys(p).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const _ = fr(u.axes);
            if (_.cellCount > 256 || u.axes.some(p => !e.parameters.some(v => v.id === p.parameterId && p.keys.every(d => d >= v.min && d <= v.max))) || !Array.isArray(u.forms) || u.forms.length !== _.cellCount || u.forms.some(p => !Array.isArray(p) || p.length !== (u.cols + 1) * (u.rows + 1) * 2 || p.some(v => !Number.isFinite(v))))
                throw new RangeError("Invalid warp forms");
        }
        for (const u of s) {
            if (u.parentId !== null && typeof u.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const _ = new Set([u.id]);
            let p = u.parentId;
            for (; p !== null;) {
                const v = s.find(d => d.id === p);
                if (!v || _.has(p) || u.meshIds.some(d => !v.meshIds.includes(d)))
                    throw new RangeError("Invalid warp hierarchy");
                if (_.size >= 32)
                    throw new RangeError("Warp nesting budget");
                _.add(p), p = v.parentId;
            }
        }
        for (const u of e.meshes) {
            const _ = s.filter(p => p.meshIds.includes(u.id));
            if (_.filter(p => !_.some(v => v.parentId === p.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const u of l) {
            a(u.id), i(u, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const _ = e.meshes.find(d => d.id === u.meshA), p = e.meshes.find(d => d.id === u.meshB);
            if (!_ || !p || _ === p || !Number.isFinite(u.intensity) || u.intensity < 0 || u.intensity > 1 || !Array.isArray(u.pairs) || !u.pairs.length || u.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const v = new Set;
            for (const d of u.pairs) {
                if (i(d, ["a", "b", "weightA", "weightB"]), !Number.isInteger(d.a) || !Number.isInteger(d.b) || d.a < 0 || d.b < 0 || d.a >= _.forms[0].length / 2 || d.b >= p.forms[0].length / 2 || ![d.weightA, d.weightB].every(g => Number.isFinite(g) && g >= 0 && g <= 1) || v.has(`${d.a}:${d.b}`))
                    throw new RangeError("Invalid glue pair");
                v.add(`${d.a}:${d.b}`);
            }
        }
        for (const u of o) {
            if (a(u.id), u.authorGroup !== void 0 && (typeof u.authorGroup != "string" || !u.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (i(u, ["id", "warpId", "parameterId", "amplitude", "axis", ...u.swingNative ? ["swingNative"] : [], ...u.swingAuthor ? ["swingAuthor"] : [], ...u.authorGroup !== void 0 ? ["authorGroup"] : []]), !s.some(_ => _.id === u.warpId) || !e.parameters.some(_ => _.id === u.parameterId && _.min < _.max) || !Number.isFinite(u.amplitude) || Math.abs(u.amplitude) > 10 || !["x", "y"].includes(u.axis))
                throw new RangeError("Invalid swing");
        }
        for (const u of o) {
            if (u.swingAuthor !== void 0) {
                const v = u.swingAuthor;
                if (!v || typeof v != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(v.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: d, ...g } = u;
                if (Oh({ ...e, authoring: { ...t, swings: [{ ...g, swingNative: { ...u.swingNative, shape: { ...v, fulcrum: v.fulcrum === "AUTO" ? "TOP" : v.fulcrum } } }] } }), !u.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!u.swingNative)
                continue;
            const _ = u.swingNative;
            i(_, ["shape", "parameterIds", "scale"]);
            const p = _.shape;
            if (i(p, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), i(p.placement, ["tilt", "x", "y"]), p.version !== 1 || !["LATERAL", "VERTICAL"].includes(p.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(p.fulcrum) || typeof p.flip != "boolean" || !Number.isInteger(p.segments) || p.segments < 1 || p.segments > 3 || ![p.magnitude, p.lift, p.softness, p.zoom, p.parallel].every(v => Number.isFinite(v) && v >= 0 && v <= 1) || !Object.values(p.placement).every(v => Number.isFinite(v)) || Math.abs(p.placement.tilt) > 75 || Math.abs(p.placement.x) > 1 || Math.abs(p.placement.y) > 1 || !Array.isArray(_.parameterIds) || _.parameterIds.length !== p.segments || !_.parameterIds.every(v => e.parameters.some(d => d.id === v && d.min < d.max)) || !Array.isArray(_.scale) || _.scale.length !== 2 || !_.scale.every(v => Number.isFinite(v) && v > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const u of c) {
            if (a(u.id), i(u, ["id", "name", "parameters"]), typeof u.name != "string" || !u.name || u.name.length > 120 || !u.parameters || typeof u.parameters != "object" || Array.isArray(u.parameters) || Object.keys(u.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [_, p] of Object.entries(u.parameters)) {
                const v = e.parameters.find(d => d.id === _);
                if (!v || !Number.isFinite(p) || p < v.min || p > v.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function v_(e) {
        const t = e.authoring?.parameterSprings;
        if (t === void 0)
            return;
        if (!Array.isArray(t) || t.length > 32)
            throw new RangeError("Spring budget");
        const n = new Set, a = new Set;
        for (const i of t) {
            if (!i || typeof i != "object" || Object.keys(i).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof i.id != "string" || !i.id || i.id.length > 64 || n.has(i.id) || a.has(i.output) || !e.parameters.some(s => s.id === i.input) || !e.parameters.some(s => s.id === i.output) || i.input === i.output || !Number.isFinite(i.stiffness) || i.stiffness < .01 || i.stiffness > 400 || !Number.isFinite(i.damping) || i.damping < 0 || i.damping > 40 || !Number.isFinite(i.gain) || Math.abs(i.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            n.add(i.id), a.add(i.output);
        }
        if (t.some(i => a.has(i.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const Cc = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function g_(e) {
        const t = e.authoring?.vertexGroups;
        if (t === void 0)
            return;
        if (!Array.isArray(t) || t.length > 1024)
            throw new RangeError("Vertex group budget");
        const n = new Set;
        let a = 0;
        for (const i of t) {
            if (!i || Object.keys(i).some(o => !["meshId", "name", "kind", "weights"].includes(o)) || typeof i.name != "string" || !i.name.trim() || i.name.length > 256 || !Cc.includes(i.kind))
                throw new RangeError("Invalid vertex group");
            const s = e.meshes.find(o => o.id === i.meshId), l = JSON.stringify([i.meshId, i.name]);
            if (!s || n.has(l) || !Array.isArray(i.weights) || i.weights.length !== s.forms[0].length / 2 || i.weights.some(o => typeof o != "number" || !Number.isFinite(o) || o < 0 || o > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (n.add(l), a += i.weights.length, a > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function of(e, t) {
        const n = (i, s) => {
            if (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some(l => !s.includes(l)))
                throw new RangeError("Invalid expression fields");
        };
        if (n(e, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof e.id != "string" || !e.id.length || e.id.length > 256 || typeof e.name != "string" || !e.name.length || e.name.length > 256 || ![e.fadeIn, e.fadeOut].every(i => Number.isFinite(i) && i >= 0) || !Array.isArray(e.parameters) || e.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const a = new Set;
        for (const i of e.parameters) {
            if (n(i, ["parameterId", "value", "blend"]), a.has(i.parameterId) || !t.parameters.some(s => s.id === i.parameterId) || !Number.isFinite(i.value) || !["Add", "Multiply", "Overwrite"].includes(i.blend))
                throw new RangeError("Invalid expression parameter");
            a.add(i.parameterId);
        }
    }
    function w_(e) {
        const t = e.authoring?.expressions ?? [];
        if (!Array.isArray(t) || t.length > 128)
            throw new RangeError("Expression budget");
        const n = new Set;
        for (const a of t) {
            if (of(a, e), n.has(a.id))
                throw new RangeError("Duplicate expression");
            n.add(a.id);
        }
    }
    function y_(e, t, n = {}, a = 1) {
        if (of(t, e), !Number.isFinite(a) || a < 0 || a > 1)
            throw new RangeError("Invalid expression weight");
        return Object.fromEntries(e.parameters.map(i => {
            const s = n[i.id] ?? i.defaultValue;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid base value");
            const l = t.parameters.find(u => u.parameterId === i.id), o = l ? l.blend === "Add" ? s + l.value : l.blend === "Multiply" ? s * l.value : l.value : s, c = s * (1 - a) + o * a;
            if (!Number.isFinite(c))
                throw new RangeError("Expression overflow");
            return [i.id, Math.max(i.min, Math.min(i.max, c))];
        }));
    }
    function k_(e) {
        const t = e.authoring?.motions ?? [];
        if (!Array.isArray(t) || t.length > 128)
            throw new RangeError("Motion budget");
        const n = new Set;
        let a = 0;
        const i = (s, l) => {
            if (!s || typeof s != "object" || Array.isArray(s) || Object.keys(s).sort().join("|") !== l.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const s of t) {
            if (i(s, ["id", "name", "duration", "loop", "curves", ...s.fps !== void 0 ? ["fps"] : [], ...s.events !== void 0 ? ["events"] : [], ...s.fadeIn !== void 0 ? ["fadeIn"] : [], ...s.fadeOut !== void 0 ? ["fadeOut"] : []]), s.fps !== void 0 && (!Number.isFinite(s.fps) || s.fps < 1 || s.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const o of [s.fadeIn, s.fadeOut])
                if (o !== void 0 && (!Number.isFinite(o) || o < 0 || o > 3600))
                    throw new RangeError("Invalid fade");
            if (s.events !== void 0) {
                if (!Array.isArray(s.events) || s.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let o = -1, c = 0;
                for (const u of s.events) {
                    if (i(u, ["time", "value"]), !Number.isFinite(u.time) || u.time < 0 || u.time > s.duration || u.time < o || typeof u.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (o = u.time, c += new TextEncoder().encode(u.value).length, c > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof s.id != "string" || !s.id || s.id.length > 240 || n.has(s.id) || typeof s.name != "string" || !s.name || !Number.isFinite(s.duration) || s.duration <= 0 || s.duration > 3600 || typeof s.loop != "boolean" || !Array.isArray(s.curves) || s.curves.length > 256)
                throw new RangeError("Invalid motion");
            n.add(s.id);
            const l = new Set;
            for (const o of s.curves) {
                i(o, ["parameterId", "keys", ...o.fadeIn !== void 0 ? ["fadeIn"] : [], ...o.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const _ of [o.fadeIn, o.fadeOut])
                    if (_ !== void 0 && (!Number.isFinite(_) || _ < -1 || _ > 3600))
                        throw new RangeError("Invalid curve fade");
                const c = e.parameters.find(_ => _.id === o.parameterId);
                if (!c || l.has(o.parameterId) || !Array.isArray(o.keys) || !o.keys.length || o.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                l.add(o.parameterId);
                let u = -1;
                for (const _ of o.keys) {
                    if (i(_, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++a > 65536 || !Number.isFinite(_.time) || _.time < 0 || _.time > s.duration || _.time <= u || !Number.isFinite(_.value) || _.value < c.min || _.value > c.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(_.interpolation))
                        throw new RangeError("Invalid motion key");
                    u = _.time;
                    for (const p of [_.outHandle, _.inHandle])
                        if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) || p[0] < 0 || p[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function $_(e) {
        const t = e.authoring?.masks ?? [];
        if (!Array.isArray(t) || t.length > 256)
            throw new RangeError("Mask budget");
        const n = new Set;
        for (const l of t) {
            if (!l || Object.keys(l).sort().join("|") !== "culling|invert|maskedBy|meshId" || n.has(l.meshId) || !e.meshes.some(o => o.id === l.meshId) || !Array.isArray(l.maskedBy) || l.maskedBy.length > 64 || new Set(l.maskedBy).size !== l.maskedBy.length || typeof l.invert != "boolean" || typeof l.culling != "boolean")
                throw new RangeError("Invalid mask");
            n.add(l.meshId);
            for (const o of l.maskedBy)
                if (o === l.meshId || !e.meshes.some(c => c.id === o))
                    throw new RangeError("Invalid mask reference");
        }
        const a = new Map(t.map(l => [l.meshId, l])), i = new Map;
        function s(l, o) {
            if (o.has(l))
                throw new RangeError("Cyclic masks");
            const c = i.get(l);
            if (c !== void 0)
                return c;
            o.add(l);
            let u = 0;
            for (const _ of a.get(l)?.maskedBy ?? [])
                u = Math.max(u, 1 + s(_, o));
            if (o.delete(l), u > 8)
                throw new RangeError("Mask nesting budget");
            return i.set(l, u), u;
        }
        for (const l of t)
            s(l.meshId, new Set);
    }
    const Nc = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], zc = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function x_(e) {
        const t = e.authoring;
        if (!t)
            return;
        const n = t.parts ?? [], a = t.appearances ?? [];
        if (!Array.isArray(n) || !Array.isArray(a) || n.length > 256 || a.length > 256)
            throw new RangeError("Appearance budget");
        const i = (v, d) => {
            if (!v || typeof v != "object" || Array.isArray(v) || Object.keys(v).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, s = v => typeof v == "number" && Number.isFinite(v) && v >= 0 && v <= 1, l = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...t.bones, ...t.layers, ...t.chains ?? [], ...t.poses ?? []].map(v => v.id));
        for (const v of n) {
            if (v.composite && (!v.offscreen || Object.keys(v.composite).some(d => !["alpha", "color", "maskedBy", "invertMask"].includes(d)) || !Nc.includes(v.composite.color) || !zc.includes(v.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (v.composite?.maskedBy && (!Array.isArray(v.composite.maskedBy) || v.composite.maskedBy.length > 64 || new Set(v.composite.maskedBy).size !== v.composite.maskedBy.length || v.composite.maskedBy.some(d => !e.meshes.some(g => g.id === d))))
                throw new RangeError("Invalid Part mask sources");
            if (v.composite?.invertMask !== void 0 && typeof v.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (v.offscreen !== void 0 && typeof v.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (i(v, v.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...v.composite ? ["composite"] : [], ...v.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...v.groupMode !== void 0 ? ["groupMode"] : [], ...v.enabled !== void 0 ? ["enabled"] : [], ...v.composite ? ["composite"] : [], ...v.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof v.id != "string" || !v.id || v.id.length > 240 || l.has(v.id) || typeof v.name != "string" || typeof v.visible != "boolean" || !s(v.opacity) || v.drawOrder !== void 0 && (typeof v.drawOrder != "number" || !Number.isFinite(v.drawOrder)))
                throw new RangeError("Invalid part");
            l.add(v.id);
        }
        for (const v of n) {
            const d = new Set([v.id]);
            let g = v.parentId;
            for (; g !== null;) {
                const k = n.find(y => y.id === g);
                if (!k || d.has(g))
                    throw new RangeError("Part cycle or missing parent");
                d.add(g), g = k.parentId;
            }
        }
        const o = t.partForms ?? [];
        if (!Array.isArray(o) || o.length > 256)
            throw new RangeError("Part animation budget");
        const c = new Set;
        for (const v of o) {
            if (i(v, ["partId", "axes", "forms"]), !n.some(d => d.id === v.partId) || c.has(v.partId) || !Array.isArray(v.axes) || v.axes.length > 4 || !Array.isArray(v.forms) || v.forms.length > 256)
                throw new RangeError("Invalid part animation");
            c.add(v.partId);
            for (const d of v.axes) {
                i(d, ["parameterId", "keys"]);
                const g = e.parameters.find(k => k.id === d.parameterId);
                if (!g || !Array.isArray(d.keys) || !d.keys.length || d.keys.length > 32 || d.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < g.min || k > g.max))
                    throw new RangeError("Invalid part axis");
            }
            if (fr(v.axes).cellCount !== v.forms.length)
                throw new RangeError("Part form coverage");
            for (const d of v.forms) {
                i(d, ["opacity", ...d.multiply !== void 0 ? ["multiply"] : [], ...d.screen !== void 0 ? ["screen"] : []]);
                for (const g of [d.multiply, d.screen])
                    if (g !== void 0 && (!Array.isArray(g) || g.length !== 3 || !g.every(s)))
                        throw new RangeError("Invalid part RGB");
                if (!s(d.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const u = new Set, _ = t.appearanceForms ?? [];
        if (!Array.isArray(_) || _.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const v of _) {
            if (i(v, ["meshId", "axes", "forms"]), !e.meshes.some(d => d.id === v.meshId) || u.has(v.meshId) || !Array.isArray(v.axes) || v.axes.length > 4 || !Array.isArray(v.forms) || v.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            u.add(v.meshId);
            for (const d of v.axes) {
                i(d, ["parameterId", "keys"]);
                const g = e.parameters.find(k => k.id === d.parameterId);
                if (!g || !Array.isArray(d.keys) || !d.keys.length || d.keys.length > 32 || d.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < g.min || k > g.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (fr(v.axes).cellCount !== v.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const d of v.forms) {
                if (i(d, ["opacity", "drawOrder", "multiply", "screen"]), !s(d.opacity) || !Number.isFinite(d.drawOrder) || Math.abs(d.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const g of [d.multiply, d.screen])
                    if (!Array.isArray(g) || g.length !== 3 || !g.every(s))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const p = new Set;
        for (const v of a) {
            if (i(v, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(d => d.id === v.meshId) || p.has(v.meshId) || v.partId !== null && !n.some(d => d.id === v.partId) || typeof v.visible != "boolean" || !s(v.opacity) || typeof v.drawOrder != "number" || !Number.isFinite(v.drawOrder) || Math.abs(v.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(v.blend))
                throw new RangeError("Invalid mesh appearance");
            p.add(v.meshId);
            for (const d of [v.multiply, v.screen])
                if (!Array.isArray(d) || d.length !== 3 || !d.every(s))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function b_(e, t, n) {
        const a = e.authoring?.appearances?.find(l => l.meshId === t), i = a ? { ...a } : { meshId: t, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let s = i.partId;
        for (; s !== null && s !== n;) {
            const l = e.authoring.parts.find(o => o.id === s);
            i.visible &&= l.visible, i.opacity *= l.opacity, s = l.parentId;
        }
        return i;
    }
    function I_(e) {
        const t = e.authoring;
        if (!t)
            return;
        const n = t.chains ?? [], a = t.skins ?? [], i = t.poses ?? [];
        if (!Array.isArray(n) || !Array.isArray(a) || !Array.isArray(i) || n.length > 256 || a.length > 256 || i.length > 128)
            throw new RangeError("Skeleton collection budget");
        const s = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...t.bones, ...t.layers].map(u => u.id)), l = u => {
            if (typeof u != "string" || !u || u.length > 240 || s.has(u))
                throw new RangeError("Skeleton duplicate ID");
            s.add(u);
        }, o = (u, _) => {
            if (!u || typeof u != "object" || Array.isArray(u) || Object.keys(u).sort().join("|") !== _.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const u of n) {
            if (o(u, ["id", "name", "boneIds", "bend"]), l(u.id), typeof u.name != "string" || !Array.isArray(u.boneIds) || u.boneIds.length < 2 || u.boneIds.length > 32 || ![1, -1].includes(u.bend) || new Set(u.boneIds).size !== u.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let _ = 0; _ < u.boneIds.length; _++) {
                const p = t.bones.find(v => v.id === u.boneIds[_]);
                if (!p)
                    throw new RangeError("Missing chain bone");
                if (_) {
                    const v = t.bones.find(d => d.id === u.boneIds[_ - 1]);
                    if (p.parentId !== v.id || Math.hypot(p.head[0] - v.tail[0], p.head[1] - v.tail[1]) > 1e-5)
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(u.boneIds.map(_ => t.bones.find(p => p.id === _).parameterId)).size !== u.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const c = new Set;
        for (const u of a) {
            if (o(u, u.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), u.mode !== void 0 && !["linear", "joint-angle"].includes(u.mode))
                throw new RangeError("Unknown skin mode");
            const _ = e.meshes.find(p => p.id === u.meshId);
            if (!_ || c.has(u.meshId) || !Array.isArray(u.vertices) || u.vertices.length !== _.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (c.add(u.meshId), t.bones.some(p => p.drawableIds.includes(u.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const p of u.vertices) {
                if (!Array.isArray(p) || p.length > 4)
                    throw new RangeError("At most four influences");
                const v = new Set;
                let d = 0;
                for (const g of p) {
                    if (o(g, ["boneId", "weight"]), !t.bones.some(k => k.id === g.boneId) || v.has(g.boneId) || !Number.isFinite(g.weight) || g.weight <= 0 || g.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    v.add(g.boneId), d += g.weight;
                }
                if (u.mode === "joint-angle" && p.length > 1 && (p.length !== 2 || t.bones.find(g => g.id === p[1].boneId)?.parentId !== p[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (p.length && Math.abs(d - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const u of i) {
            if (o(u, ["id", "name", "values"]), l(u.id), typeof u.name != "string" || !u.values || typeof u.values != "object" || Array.isArray(u.values) || Object.keys(u.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [_, p] of Object.entries(u.values)) {
                const v = t.bones.find(g => g.id === _), d = e.parameters.find(g => g.id === v?.parameterId);
                if (!v || !d || typeof p != "number" || !Number.isFinite(p) || p < d.min || p > d.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function E_(e) {
        const t = e.authoring;
        if (!t)
            return;
        if (t.bezierWarps !== void 0) {
            if (!Array.isArray(t.bezierWarps) || t.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const c = new Set;
            for (const u of t.bezierWarps) {
                const _ = u.state, p = t.nativeCascade?.deformers.find(d => d.id === u.id), v = `${u.id}:${u.blendId ?? "base"}:${u.cell}`;
                if (!p || p.type !== "warp" || !Number.isInteger(u.cell) || !(u.blendId ? p.blendShapes?.find(d => d.id === u.blendId)?.forms[u.cell] : p.grid.cells[u.cell]) || c.has(v) || !_ || ![_.rows, _.columns].every(d => Number.isInteger(d) && d >= 1 && d <= 16) || !Array.isArray(_.anchors) || _.anchors.length !== (_.rows + 1) * (_.columns + 1) || !_.handles)
                    throw new RangeError("Invalid Bezier record");
                if (_.residual && _.residual.some(d => !Number.isFinite(d)))
                    throw new RangeError("Invalid Bezier residual");
                c.add(v);
                for (const d of [..._.anchors, ...Object.values(_.handles)])
                    if (!Array.isArray(d) || d.length !== 2 || d.some(g => !Number.isFinite(g)))
                        throw new RangeError("Invalid Bezier point");
                for (let d = 0; d <= _.rows; d++)
                    for (let g = 0; g <= _.columns; g++)
                        for (const k of ["left", "right", "top", "bottom"])
                            if (!_.handles[`${d}:${g}:${k}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (g_(e), t.skeletonCalibration && af(t.skeletonCalibration), t.skeletonEnabled !== void 0 && typeof t.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const n = (c, u, _ = []) => {
            if (!c || typeof c != "object" || Array.isArray(c) || u.some(p => !(p in c)) || Object.keys(c).some(p => ![...u, ..._].includes(p)))
                throw new RangeError("Invalid authoring fields");
        };
        if (n(t, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), __(t.regeneration), t.generation !== void 0 && f_(t.generation, t.layers), jc(e), v_(e), Oh(e), l_(e), n(t.canvas, ["width", "height"]), !Array.isArray(t.layers) || !Array.isArray(t.bones))
            throw new RangeError("Authoring arrays required");
        for (const c of t.layers)
            n(c, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const c of t.layers)
            c.classificationOverride !== void 0 && Nh(c.classificationOverride), c.tags !== void 0 && Ac(c.tags);
        for (const c of t.bones) {
            if (n(c, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), c.deformerId !== void 0 && (typeof c.deformerId != "string" || !t.nativeCascade?.deformers.some(u => u.id === c.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (c.role !== void 0 && (typeof c.role != "string" || !c.role))
                throw new RangeError("Invalid bone role");
            if (c.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(c.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(c.drawableIds) || c.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(t.canvas.width) || !Number.isInteger(t.canvas.height) || t.canvas.width < 1 || t.canvas.height < 1 || t.canvas.width * t.canvas.height > 16777216 || t.layers.length > 256 || t.bones.length > 256)
            throw new RangeError("Authoring budget");
        const a = new Set, i = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(c => c.id)), s = c => {
            if (typeof c != "string" || !c || c.length > 240 || i.has(c))
                throw new RangeError("Authoring duplicate ID");
            i.add(c);
        };
        function l(c) {
            const u = new Map(c.map(_ => [_.id, _]));
            for (const _ of c) {
                const p = new Set([_.id]);
                let v = _.parentId;
                for (; v !== null;) {
                    if (p.has(v) || !u.has(v))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    p.add(v), v = u.get(v).parentId;
                }
            }
        }
        for (const c of t.layers) {
            if (s(c.id), c.meshId) {
                if (a.has(c.meshId))
                    throw new RangeError("Duplicate layer mesh");
                a.add(c.meshId);
            }
            if (typeof c.name != "string" || typeof c.visible != "boolean" || !["group", "raster"].includes(c.kind) || !Number.isFinite(c.opacity) || c.opacity < 0 || c.opacity > 1 || c.bounds.length !== 4 || !c.bounds.every(Number.isFinite) || c.bounds[2] < c.bounds[0] || c.bounds[3] < c.bounds[1])
                throw new RangeError("Invalid source layer");
            if (c.parentId !== null && !t.layers.some(u => u.id === c.parentId && u.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (c.textureId && !e.textures?.some(u => u.id === c.textureId) || c.meshId && !e.meshes.some(u => u.id === c.meshId))
                throw new RangeError("Missing layer resource");
        }
        I_(e), x_(e), m_(e), p_(e), h_(e), $_(e), w_(e), k_(e), l(t.layers), l(t.bones);
        const o = new Set;
        for (const c of t.bones) {
            if (c.ikTarget && (Object.keys(c.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(c.ikTarget.x) || !Number.isFinite(c.ikTarget.y) || typeof c.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (c.ik && (Object.keys(c.ik).some(_ => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(_)) || !Number.isInteger(c.ik.chainLength) || c.ik.chainLength < 1 || c.ik.chainLength > 32 || !Number.isInteger(c.ik.iterations) || c.ik.iterations < 1 || c.ik.iterations > 256 || !Number.isFinite(c.ik.tolerance) || c.ik.tolerance < 1e-8 || c.ik.tolerance > 1 || ![-1, 0, 1].includes(c.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            s(c.id);
            const u = e.parameters.find(_ => _.id === c.parameterId);
            if (!u || u.min < c.minAngle || u.max > c.maxAngle || typeof c.name != "string" || c.head.length !== 2 || c.tail.length !== 2 || ![...c.head, ...c.tail, c.minAngle, c.maxAngle, c.direction].every(_ => Number.isFinite(Math.fround(_))) || c.minAngle >= c.maxAngle || Math.hypot(c.tail[0] - c.head[0], c.tail[1] - c.head[1]) < 1e-8 || Math.abs(c.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const _ of c.drawableIds) {
                if (o.has(_) || !e.meshes.some(p => p.id === _))
                    throw new RangeError("Invalid or duplicate bone binding");
                o.add(_);
            }
        }
    }
    function St(e) {
        if (bc(e), e.materialLibrary !== void 0 && Ec(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && Ec(e.materialLibrary), E_(e), Ic(e), o_(e), e.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const t = new Set, n = new Map, a = o => {
            if (typeof o != "string" || !o || o.length > 256 || t.has(o))
                throw new RangeError("Duplicate/empty ID");
            t.add(o);
        };
        for (const o of e.parameters) {
            if (a(o.id), o.kind !== void 0 && !["normal", "blend_shape"].includes(o.kind))
                throw new RangeError("Invalid parameter kind");
            if (o.repeat !== void 0 && typeof o.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (o.kind === "blend_shape" && (e.meshes.some(c => c.grid.axes.some(u => u.parameterId === o.id)) || e.rotations.some(c => c.angleParameterId === o.id) || e.authoring?.bones.some(c => c.parameterId === o.id) || e.authoring?.appearanceForms?.some(c => c.axes.some(u => u.parameterId === o.id)) || e.authoring?.partForms?.some(c => c.axes.some(u => u.parameterId === o.id)) || e.p1Effects?.physics?.input === o.id || e.p1Effects?.physics?.output === o.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (o.name !== void 0 && (typeof o.name != "string" || !o.name.trim() || o.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![o.min, o.max, o.defaultValue].every(c => Number.isFinite(Math.fround(c))) || o.min >= o.max || o.defaultValue < o.min || o.defaultValue > o.max)
                throw new RangeError("Invalid parameter range");
            n.set(o.id, o);
        }
        const i = new Map;
        for (const o of e.textures ?? []) {
            if (a(o.id), !Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width < 1 || o.height < 1 || o.width * o.height > 2048 * 2048 || o.rgba.length !== o.width * o.height * 4)
                throw new RangeError("Invalid texture");
            i.set(o.id, o);
        }
        if (e.p1Effects) {
            const o = e.p1Effects.maskRect;
            if (o && (!Array.isArray(o) || o.length !== 4 || o.some(u => !Number.isFinite(u)) || o[0] >= o[2] || o[1] >= o[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const c = e.p1Effects.physics;
            if (c && (!n.has(c.input) || !n.has(c.output) || c.input === c.output))
                throw new RangeError("Invalid physics references");
        }
        const s = new Map(e.rotations.map(o => [o.id, o]));
        for (const o of e.rotations)
            if (a(o.id), typeof o.transform.flipX != "boolean" || typeof o.transform.flipY != "boolean" || o.angleParameterId !== null && !n.has(o.angleParameterId) || o.angleParameterId === null && o.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(o.degreesPerUnit)) || ![o.transform.angleDegrees, o.transform.scale, o.transform.ox, o.transform.oy].every(c => Number.isFinite(Math.fround(c))))
                throw new RangeError("Invalid rotation reference/value");
        const l = o => {
            const c = new Set;
            for (; o !== null;) {
                if (c.has(o))
                    throw new RangeError("Cyclic parent");
                c.add(o);
                const u = s.get(o);
                if (!u)
                    throw new RangeError("Missing parent");
                o = u.parentId;
            }
        };
        for (const o of e.rotations)
            l(o.id);
        for (const o of e.meshes) {
            a(o.id), l(o.parentId);
            let c = 1;
            const u = new Set;
            for (const p of o.grid.axes) {
                if (!n.has(p.parameterId) || u.has(p.parameterId) || !p.keys.length)
                    throw new RangeError("Invalid grid axis");
                u.add(p.parameterId);
                for (let v = 0; v < p.keys.length; v++)
                    if (!Number.isFinite(p.keys[v]) || v > 0 && p.keys[v] <= p.keys[v - 1])
                        throw new RangeError("Invalid keys");
                c *= p.keys.length;
            }
            if (c !== o.grid.cellCount || c > 1e6 || o.forms.length !== c)
                throw new RangeError("Invalid grid size");
            const _ = o.forms[0]?.length ?? 0;
            if (_ !== 0 && _ < 6 || _ > 131072 || _ % 2 || o.forms.some(p => p.length !== _ || p.some(v => !Number.isFinite(v))))
                throw new RangeError("Invalid forms");
            if (o.textureId !== void 0 && (!i.has(o.textureId) || !o.uvs || o.uvs.length !== _ || o.uvs.some(p => !Number.isFinite(p))))
                throw new RangeError("Invalid texture reference/UV");
            if (o.textureId === void 0 && o.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!o.indices.length && _ !== 0 || o.indices.length > 196608 || o.indices.length % 3 || o.indices.some(p => p >= _ / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function lf(e, t, n, a) { St(e); const i = Sh(e, t, n, a); return St(i), i; }
    function Sh(e, t, n, a, i, s, l, o = "reject") {
        const c = e.meshes.find(b => b.id === t);
        if (!c)
            throw new RangeError("Missing mesh");
        const u = c.forms[0].length / 2;
        if (!Array.isArray(n) || n.length < 3 || n.length > 65536 || Object.keys(n).length !== n.length || n.length * 2 * c.forms.length > 16e6 || !Array.isArray(a) || a.length > 3e6 || a.length % 3 || Object.keys(a).length !== a.length || a.some(b => !Number.isInteger(b) || b < 0 || b >= n.length))
            throw new RangeError("Topology source/index budget or shape");
        let _ = 0;
        const p = n.map(b => {
            if (!b || typeof b != "object")
                throw new RangeError("Invalid source");
            let E;
            if (b.kind === "FromOld" && Object.keys(b).sort().join() === "index,kind")
                E = [[b.index, 1]];
            else if (b.kind === "AverageOf" && Object.keys(b).sort().join() === "indices,kind" && Array.isArray(b.indices) && b.indices.length && b.indices.length <= 65536 && Object.keys(b.indices).length === b.indices.length)
                E = b.indices.map(M => [M, 1 / b.indices.length]);
            else if (b.kind === "LerpOf" && Object.keys(b).sort().join() === "a,b,kind,t" && Number.isFinite(b.t) && b.t >= 0 && b.t <= 1)
                E = [[b.a, 1 - b.t], [b.b, b.t]];
            else if (b.kind === "BarycentricOf" && Object.keys(b).sort().join() === "a,b,c,kind,wa,wb,wc" && [b.wa, b.wb, b.wc].every(M => Number.isFinite(M) && M >= 0) && b.wa + b.wb + b.wc > 0)
                E = [[b.a, b.wa], [b.b, b.wb], [b.c, b.wc]];
            else if (b.kind === "WeightedOf" && Object.keys(b).sort().join() === "indices,kind,weights" && Array.isArray(b.indices) && Array.isArray(b.weights) && b.indices.length > 0 && b.indices.length <= 65536 && b.indices.length === b.weights.length && Object.keys(b.indices).length === b.indices.length && Object.keys(b.weights).length === b.weights.length && b.weights.every(M => Number.isFinite(M) && M >= 0) && b.weights.some(M => M > 0))
                E = b.indices.map((M, R) => [M, b.weights[R]]);
            else
                throw new RangeError("Invalid source");
            if (_ += E.length, _ > 1e6 || E.some(([M]) => !Number.isInteger(M) || M < 0 || M >= u))
                throw new RangeError("Source reference budget or index");
            return E.filter(([, M]) => M > 0);
        }), v = Array.from({ length: u }, () => []);
        n.forEach((b, E) => {
            const M = b.kind === "FromOld" ? [b.index] : b.kind === "AverageOf" ? b.indices : [];
            for (const R of M)
                v[R].length || v[R].push(E);
        });
        const d = A_(e, c, p.map(b => b[0][0]), l, i ?? v, o, a, !1);
        if (!s && n.every(b => b.kind === "FromOld"))
            return d;
        const g = b => p.map(E => E.length === 1 ? b[E[0][0]] : E.reduce((M, [R, q]) => M + b[R] * q, 0)), k = b => p.flatMap(E => [0, 1].map(M => E.length === 1 ? b[E[0][0] * 2 + M] : E.reduce((R, [q, S]) => R + b[q * 2 + M] * S, 0))), y = e.authoring;
        return { ...d, meshes: d.meshes.map(b => b.id !== t ? b : { ...b, indices: Uint16Array.from(a), forms: c.forms.map(E => Float32Array.from(k(E))), ...c.uvs ? { uvs: Float32Array.from(k(c.uvs)) } : {} }), ...y ? { authoring: { ...d.authoring, ...y.vertexGroups ? { vertexGroups: y.vertexGroups.map(b => b.meshId !== t ? b : { ...b, weights: g(b.weights) }) } : {}, ...y.skins ? { skins: s ?? y.skins.map(b => b.meshId !== t ? b : { ...b, vertices: p.map(E => {
                                const M = b.vertices[E[0][0]];
                                if (E.every(([S]) => JSON.stringify(b.vertices[S]) === JSON.stringify(M)))
                                    return M.map(S => ({ ...S }));
                                if (E.some(([S]) => !b.vertices[S].length))
                                    throw new RangeError("Cannot interpolate identity and bound skin sources");
                                const R = new Map;
                                E.forEach(([S, F]) => b.vertices[S].forEach(B => R.set(B.boneId, (R.get(B.boneId) ?? 0) + B.weight * F)));
                                const q = [...R].filter(([, S]) => S > 0).sort(([S], [F]) => S.localeCompare(F)).map(([S, F]) => ({ boneId: S, weight: F }));
                                if (q.length > 4)
                                    throw new RangeError("Source exceeds four skin influences budget");
                                if (b.mode === "joint-angle" && q.length > 1) {
                                    const S = new Map(y.bones.map(F => [F.id, F]));
                                    if (q.length !== 2)
                                        throw new RangeError("Joint-angle sources require one parent-child pair");
                                    if (S.get(q[0].boneId)?.parentId === q[1].boneId)
                                        q.reverse();
                                    else if (S.get(q[1].boneId)?.parentId !== q[0].boneId)
                                        throw new RangeError("Joint-angle sources require one parent-child pair");
                                }
                                return q;
                            }) }) } : {}, ...y.objectBlendShapes ? { objectBlendShapes: y.objectBlendShapes.map(b => b.target.kind !== "mesh" || b.target.id !== t ? b : { ...b, binding: { ...b.binding, forms: b.binding.forms.map(E => E?.positions ? { ...E, positions: k(E.positions) } : E) } }) } : {}, ...y.objectChannelOverrides ? { objectChannelOverrides: y.objectChannelOverrides.map(b => b.target.kind !== "mesh" || b.target.id !== t || !b.channels.positions ? b : { ...b, channels: { ...b.channels, positions: k(b.channels.positions) } }) } : {} } } : {} };
    }
    function hf(e, t, n, a = !1, i = "reject") {
        if (i !== "reject" && i !== "remove" && i !== "cascade")
            throw new RangeError("Unsupported empty glue policy");
        const s = e.authoring?.glues;
        if (!s)
            return e;
        const l = new Set, o = { ...e, authoring: { ...e.authoring, glues: s.map(c => {
                    if (c.meshA !== t && c.meshB !== t)
                        return c;
                    const u = [], _ = new Map;
                    for (const p of c.pairs) {
                        const v = c.meshA === t ? n[p.a] : [p.a], d = c.meshB === t ? n[p.b] : [p.b];
                        if ((!v.length || !d.length) && !a)
                            throw new RangeError("Cannot delete a vertex participating in a glue pair without drop-pairs policy");
                        for (const g of v)
                            for (const k of d) {
                                const y = `${g}:${k}`, j = _.get(y);
                                if (j) {
                                    if (j.weightA !== p.weightA || j.weightB !== p.weightB)
                                        throw new RangeError("Conflicting seam pair weights after remap");
                                    continue;
                                }
                                if (u.length >= 4096)
                                    throw new RangeError("Seam pair budget exceeded");
                                _.set(y, p), u.push({ ...p, a: g, b: k });
                            }
                    }
                    if (!u.length) {
                        if (!a || i !== "remove" && i !== "cascade")
                            throw new RangeError("Seam edit would empty glue; remove glue explicitly first");
                        const p = e.authoring;
                        if (i === "remove" && (p.objectBlendShapes?.some(v => v.target.kind === "glue" && v.target.id === c.id) || p.objectChannelOverrides?.some(v => v.target.kind === "glue" && v.target.id === c.id)))
                            throw new RangeError("Cannot remove referenced empty glue");
                        return l.add(c.id), null;
                    }
                    return { ...c, pairs: u };
                }).filter(c => c !== null) } };
        if (i === "cascade" && l.size) {
            const c = o.authoring;
            return { ...o, authoring: { ...c, ...c.objectBlendShapes ? { objectBlendShapes: c.objectBlendShapes.filter(u => u.target.kind !== "glue" || !l.has(u.target.id)) } : {}, ...c.objectChannelOverrides ? { objectChannelOverrides: c.objectChannelOverrides.filter(u => u.target.kind !== "glue" || !l.has(u.target.id)) } : {} } };
        }
        return o;
    }
    function M_(e, t, n) {
        St(e);
        const a = e.meshes.find(o => o.id === t);
        if (!a)
            throw new RangeError("Missing mesh");
        const i = a.forms[0].length / 2;
        if (!Array.isArray(n) || n.length !== i || Object.keys(n).length !== i || n.some(o => !Number.isInteger(o) || o < 0 || o >= i) || new Set(n).size !== i)
            throw new RangeError("Vertex order must be a complete permutation");
        const s = new Int32Array(i);
        n.forEach((o, c) => { s[o] = c; });
        const l = Sh(e, t, n.map(o => ({ kind: "FromOld", index: o })), Array.from(a.indices, o => s[o]));
        return St(l), l;
    }
    function A_(e, t, n, a, i, s = "reject", l, o = !0) {
        const c = t.id, u = new Int32Array(t.forms[0].length / 2).fill(-1);
        if (n.forEach((d, g) => { u[d] = g; }), n.length < 3)
            throw new RangeError("Must retain at least three vertices");
        e = hf(e, c, i ?? Array.from(u, d => d < 0 ? [] : [d]), a === "drop-pairs", s);
        let _ = [];
        for (let d = 0; d < t.indices.length; d += 3) {
            const g = u[t.indices[d]], k = u[t.indices[d + 1]], y = u[t.indices[d + 2]];
            g !== -1 && k !== -1 && y !== -1 && _.push(g, k, y);
        }
        if (l && (_ = Array.from(l)), !_.length)
            throw new RangeError("Must retain at least one triangle");
        const p = d => { const g = new Float32Array(n.length * 2); return n.forEach((k, y) => { g[y * 2] = d[k * 2], g[y * 2 + 1] = d[k * 2 + 1]; }), g; }, v = { ...t, forms: t.forms.map(p), indices: Uint16Array.from(_), ...t.uvs ? { uvs: p(t.uvs) } : {} };
        return Oc(e, c, v, n.map(d => [{ index: d, weight: 1 }]), o);
    }
    function Oc(e, t, n, a, i = !0) {
        const s = e.meshes.find(_ => _.id === t);
        if (!s || a.length !== n.forms[0].length / 2)
            throw new RangeError("Invalid provenance size");
        const l = s.forms[0].length / 2;
        for (const _ of a)
            if (!_.length || _.some(p => !Number.isInteger(p.index) || p.index < 0 || p.index >= l || !Number.isFinite(p.weight) || p.weight <= 0) || Math.abs(_.reduce((p, v) => p + v.weight, 0) - 1) > 1e-9)
                throw new RangeError("Invalid vertex provenance");
        const o = _ => a.flatMap(p => [0, 1].map(v => p.reduce((d, g) => d + _[g.index * 2 + v] * g.weight, 0))), c = e.authoring, u = { ...e, meshes: e.meshes.map(_ => _.id === t ? n : _), ...c ? { authoring: { ...c, ...c.objectBlendShapes ? { objectBlendShapes: c.objectBlendShapes.map(_ => _.target.kind !== "mesh" || _.target.id !== t ? _ : { ..._, binding: { ..._.binding, forms: _.binding.forms.map(p => p?.positions ? { ...p, positions: o(p.positions) } : p) } }) } : {}, ...c.objectChannelOverrides ? { objectChannelOverrides: c.objectChannelOverrides.map(_ => _.target.kind !== "mesh" || _.target.id !== t || !_.channels.positions ? _ : { ..._, channels: { ..._.channels, positions: o(_.channels.positions) } }) } : {}, ...c.skins ? { skins: c.skins.map(_ => _.meshId !== t ? _ : { ..._, vertices: a.map(p => {
                                const v = new Map;
                                for (const { index: d, weight: g } of p)
                                    for (const k of _.vertices[d])
                                        v.set(k.boneId, (v.get(k.boneId) ?? 0) + k.weight * g);
                                return Array.from(v, ([d, g]) => ({ boneId: d, weight: g })).filter(d => d.weight > 0);
                            }) }) } : {}, ...c.vertexGroups ? { vertexGroups: c.vertexGroups.map(_ => _.meshId !== t ? _ : { ..._, weights: a.map(p => p.reduce((v, d) => v + _.weights[d.index] * d.weight, 0)) }) } : {} } } : {} };
        return i && St(u), u;
    }
    function R_(e, t, n, a, i) {
        const s = n.slice();
        for (const l of i) {
            if (!Number.isInteger(l) || l < 0)
                throw new RangeError("Invalid vertex index");
            const o = l * 2;
            if (!(o + 1 >= t.length || o + 1 >= s.length))
                if (!e)
                    s[o] = t[o], s[o + 1] = -t[o + 1];
                else {
                    if (!e.inverse)
                        throw new RangeError("Parent mapping has no inverse");
                    const c = e.inverse(t[o], -t[o + 1], [s[o], s[o + 1]], !0);
                    s[o] = c.local[0], s[o + 1] = c.local[1];
                }
        }
        return s;
    }
    function j_(e) { const t = new Set, n = s => { s && t.add(s); }, a = s => s.axes.forEach(l => n(l.parameterId)); e.rotations.forEach(s => n(s.angleParameterId)), e.meshes.forEach(s => a(s.grid)); const i = e.authoring; return i?.bones.forEach(s => n(s.parameterId)), i?.warps?.forEach(a), i?.swings?.forEach(s => { n(s.parameterId), s.swingNative?.parameterIds.forEach(n); }), i?.modelPresets?.forEach(s => Object.keys(s.parameters).forEach(n)), i?.motions?.forEach(s => s.curves.forEach(l => n(l.parameterId))), i?.parameterSprings?.forEach(s => { n(s.input), n(s.output); }), i?.nativeCascade?.deformers.forEach(s => a(s.grid)), i?.nativeCascade?.deformers.forEach(s => { s.blendShapes?.forEach(l => { n(l.parameterId), l.limits?.forEach(o => n(o.parameterId)); }); }), i?.appearanceForms?.forEach(s => a(s)), i?.partForms?.forEach(s => a(s)), i?.objectBlendShapes?.forEach(s => { n(s.binding.parameterId), s.binding.limits?.forEach(l => n(l.parameterId)); }), i?.hairPhysics?.forEach(s => { n(s.output), s.inputs.forEach(l => n(l.parameterId)); }), n(e.p1Effects?.physics?.input), n(e.p1Effects?.physics?.output), t; }
    const lo = [1, 0, 0, 1, 0, 0];
    function Al(e, t) { const [n, a, i, s, l, o] = e, [c, u, _, p, v, d] = t; return [n * c + i * u, a * c + s * u, n * _ + i * p, a * _ + s * p, n * v + i * d + l, a * v + s * d + o]; }
    function ho(e, t, n) { return [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]]; }
    function uf(e) {
        const [t, n, a, i, s, l] = e, o = t * i - n * a, c = Math.max(Math.abs(t), Math.abs(n), Math.abs(a), Math.abs(i));
        if (!e.every(Number.isFinite) || !c || Math.abs(o) <= 1e-12 * c * c)
            throw new RangeError("Singular transform");
        return [i / o, -n / o, -a / o, t / o, (a * l - i * s) / o, (n * s - t * l) / o];
    }
    const ms = .001, C_ = .0015;
    function N_(e, t) {
        const n = t, a = e.length;
        if (a === 0)
            return { index: 0, fraction: 0 };
        const i = e[0];
        if (a === 1)
            return n > i - ms && n < i + ms ? { index: 0, fraction: 0 } : null;
        if (n < i - ms || n >= e[a - 1] + ms)
            return null;
        if (n < i + ms)
            return { index: 0, fraction: 0 };
        let s = 1;
        for (; s < a && e[s] + ms <= n;)
            s++;
        if (n <= e[s] - ms) {
            const l = e[s] - e[s - 1];
            return { index: s - 1, fraction: l >= C_ ? (n - e[s - 1]) / l : 0 };
        }
        return { index: s, fraction: 0 };
    }
    const Sc = Math.fround;
    function cn(e, t) {
        let n = [{ linearIndex: 0, weight: 1 }], a = 1;
        for (const i of e.axes) {
            const s = t[i.parameterId];
            if (s === void 0)
                throw new RangeError(`Missing parameter: ${i.parameterId}`);
            const l = N_(i.keys, s);
            if (!l)
                return null;
            if (l.fraction > 0) {
                const o = [];
                for (const c of n)
                    o.push({ linearIndex: c.linearIndex + l.index * a, weight: c.weight * (1 - l.fraction) }), o.push({ linearIndex: c.linearIndex + (l.index + 1) * a, weight: c.weight * l.fraction });
                n = o;
            }
            else
                n = n.map(o => ({ linearIndex: o.linearIndex + l.index * a, weight: o.weight }));
            a *= i.keys.length;
        }
        return n;
    }
    function sa(e, t, n) {
        if (t.length !== e.cellCount || !t.length)
            throw new RangeError("Incomplete dense forms");
        const a = t[0].length;
        if (a % 2 || t.some(l => l.length !== a || l.some(o => !Number.isFinite(o))))
            throw new RangeError("Invalid position form");
        const i = cn(e, n);
        if (!i)
            return null;
        const s = new Float32Array(a);
        for (const l of i) {
            const o = t[l.linearIndex];
            if (!o)
                throw new RangeError("Missing selected cell");
            for (let c = 0; c < a; c++)
                s[c] = Sc(s[c] + Sc(o[c] * l.weight));
        }
        if (s.some(l => !Number.isFinite(l)))
            throw new RangeError("Position sampling overflow");
        return s;
    }
    const qc = new WeakMap;
    function Wo(e) {
        const t = qc.get(e);
        if (t)
            return t;
        const n = new Map;
        for (const a of e.cells) {
            let i = 0, s = 1;
            if (e.axes.forEach((l, o) => { i = i + Math.imul(a.coordinate[o] ?? 0, s) | 0, s = Math.imul(s, l.keys.length); }), n.has(i))
                throw new RangeError(`keyform grid has two cells at linear index ${i}`);
            n.set(i, a);
        }
        return qc.set(e, n), n;
    }
    function z_(e, t) { return ff({ axes: e }, t)?.[0]?.linearIndex ?? null; }
    function ff(e, t) {
        const n = Object.create(null);
        for (const a of e.axes)
            n[a.parameterId] = t(a.parameterId);
        return cn({ axes: e.axes }, n);
    }
    function O_(e, t, n, a, i = null) { return S_(e, t, a, i) ?? n; }
    function S_(e, t, n, a = null) {
        if (a?.kind === "Scalar")
            return a.value;
        const i = e.get(t);
        if (!i)
            return null;
        const s = ff(i, n);
        if (!s)
            return null;
        const l = Wo(i);
        let o = 0, c = !1;
        for (const u of s) {
            const _ = l.get(u.linearIndex)?.form;
            _?.kind === "Scalar" && (c = !0, o += _.value * u.weight);
        }
        return c ? o : null;
    }
    function q_(e, t, n, a, i = null) {
        if (i?.kind === "Color")
            return i.color;
        const s = e.get(t);
        if (!s)
            return n;
        const l = ff(s, a);
        if (!l)
            return n;
        const o = Wo(s);
        let c = 0, u = 0, _ = 0, p = !1;
        for (const v of l) {
            const d = o.get(v.linearIndex)?.form;
            if (d?.kind !== "Color")
                continue;
            p = !0;
            const g = d.color;
            c += g.red * v.weight, u += g.green * v.weight, _ += g.blue * v.weight;
        }
        return p ? { red: c, green: u, blue: _ } : n;
    }
    function Tc(e, t, n, a, i = null) {
        if (i?.kind === "Flag")
            return i.flag;
        const s = e.get(t);
        if (!s)
            return n;
        const l = z_(s.axes, a);
        if (l === null)
            return n;
        const o = Wo(s).get(l)?.form;
        return o?.kind === "Flag" ? o.flag : n;
    }
    function T_(e, t) {
        const n = e.geometryGrid;
        if (!n)
            return null;
        const a = cn({ axes: n.axes }, Object.fromEntries(n.axes.map(l => [l.parameterId, t(l.parameterId)])));
        if (!a)
            return null;
        const i = new Float32Array(n.cells[0]?.form.positionDeltas.length ?? 0), s = Wo(n);
        for (const l of a) {
            const o = s.get(l.linearIndex)?.form;
            if (o)
                for (let c = 0; c < i.length; c++)
                    i[c] = i[c] + l.weight * o.positionDeltas[c];
        }
        return i;
    }
    function F_(e, t) {
        const n = T_(e, t);
        if (e.geometryGrid && n === null)
            return null;
        const a = e.mesh.positions.slice();
        if (n)
            for (let i = 0; i < a.length; i++)
                a[i] = a[i] + (n[i] ?? 0);
        return a;
    }
    function P_(e, t) {
        if (!e)
            return null;
        const n = cn({ axes: e.axes }, Object.fromEntries(e.axes.map(s => [s.parameterId, t(s.parameterId)])));
        if (!n)
            return null;
        const a = Wo(e);
        let i = null;
        for (const s of n) {
            const l = a.get(s.linearIndex)?.form;
            if (l) {
                i ??= new Float32Array(l.controlPoints.length);
                for (let o = 0; o < i.length; o++)
                    i[o] = i[o] + s.weight * l.controlPoints[o];
            }
        }
        return i;
    }
    function L_(e, t) {
        if (!e)
            return null;
        const n = cn({ axes: e.axes }, Object.fromEntries(e.axes.map(u => [u.parameterId, t(u.parameterId)])));
        if (!n)
            return null;
        const a = Wo(e);
        let i = 0, s = 0, l = 0, o = 0, c = !1;
        for (const u of n) {
            const _ = a.get(u.linearIndex)?.form;
            _ && (c = !0, i += u.weight * _.originX, s += u.weight * _.originY, l += u.weight * _.angle, o += u.weight * _.scale);
        }
        return c ? { originX: i, originY: s, angle: l, scale: o } : null;
    }
    const or = Math.imul, vs = e => e | 0;
    function qh(e, t, n, a, i, s, l, o) {
        if (i < 0 || s < 0 || i >= 1 || s >= 1)
            return !1;
        const c = t + 1 | 0, u = t * i, _ = n * s, p = u - vs(u), v = _ - vs(_), d = or(vs(_), c) + vs(u) | 0, g = or(d, 2), k = or(d + 1 | 0, 2), y = or(d + c | 0, 2), j = or((d + c | 0) + 1 | 0, 2);
        if (a) {
            const b = 1 - v;
            l[o] = e[k] * p * b + e[g] * (1 - p) * b + e[y] * (1 - p) * v + e[j] * p * v, l[o + 1 | 0] = b * e[k + 1 | 0] * p + e[g + 1 | 0] * (1 - p) * b + (1 - p) * e[y + 1 | 0] * v + p * e[j + 1 | 0] * v;
        }
        else if (p + v <= 1)
            l[o] = e[k] * p + e[g] * (1 - p - v) + e[y] * v, l[o + 1 | 0] = (1 - p - v) * e[g + 1 | 0] + e[k + 1 | 0] * p + e[y + 1 | 0] * v;
        else {
            const b = p - 1 + v;
            l[o] = e[y] * (1 - p) + e[j] * b + e[k] * (1 - v), l[o + 1 | 0] = b * e[j + 1 | 0] + (1 - p) * e[y + 1 | 0] + (1 - v) * e[k + 1 | 0];
        }
        return !0;
    }
    function Th(e, t, n, a, i, s, l) {
        const o = t + 1 | 0, c = or(n, o), u = e[0], _ = e[1], p = e[or(t, 2)], v = e[or(t, 2) + 1 | 0], d = e[or(c, 2)], g = e[or(c, 2) + 1 | 0], k = e[or(t + c | 0, 2)], y = e[or(t + c | 0, 2) + 1 | 0], j = t * a, b = n * i, E = (k - u + (p - d)) * .5, M = (k - u - (p - d)) * .5, R = (y - _ + (v - g)) * .5, q = (y - _ - (v - g)) * .5, S = (u + p + d + k) * .25 - (k - u) * .5, F = (_ + v + g + y) * .25 - (y - _) * .5;
        if (a <= -2 || a >= 3 || i <= -2 || i >= 3) {
            s[l] = E * a + S + M * i, s[l + 1 | 0] = q * i + R * a + F;
            return;
        }
        let B = 0, ne = 0, Y = 0, ce = 0, Q = 0, he = 0, ve = 0, J = 0, we = 0, ae = 0;
        if (a <= 0)
            if (B = (a + 2) * .5, we = S - 2 * E, ae = F - 2 * R, i <= 0)
                ve = u, J = _, ne = (i + 2) * .5, Q = S - 2 * M, Y = we - 2 * M, he = F - 2 * q, ce = ae - 2 * q;
            else if (i < 1) {
                let W = vs(b), Re, qe;
                n === W ? (W = n - 1 | 0, qe = n, Re = n) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = b - W;
                const De = W / n;
                Q = e[or(or(W, o), 2)], he = e[or(or(W, o), 2) + 1 | 0], ve = e[or(or(qe, o), 2)], J = e[or(or(qe, o), 2) + 1 | 0], Y = De * M + we, ce = De * q + ae, we = Re / n * M + we, ae = Re / n * q + ae;
            }
            else
                Q = d, he = g, ne = (i - 1) * .5, Y = we + M, ce = ae + q, we = 3 * M + we, ve = 3 * M + S, ae = 3 * q + ae, J = 3 * q + F;
        else if (a < 1)
            if (i <= 0) {
                let W = vs(j), Re, qe, De;
                t === W ? (W = t - 1 | 0, Re = p, qe = v, De = t) : (Re = e[or(W + 1 | 0, 2)], qe = e[or(W + 1 | 0, 2) + 1 | 0], De = W + 1 | 0), J = qe, ne = (i + 2) * .5, B = j - W;
                const mt = W / t;
                we = e[or(W, 2)], ae = e[or(W, 2) + 1 | 0], ve = Re, Y = mt * E + S - 2 * M, ce = mt * R + F - 2 * q, Q = De / t * E + S - 2 * M, he = De / t * R + F - 2 * q;
            }
            else if (i >= 1) {
                let W = vs(j), Re, qe;
                t === W ? (W = t - 1 | 0, qe = t, Re = t) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = (i - 1) * .5, B = j - W;
                const De = W / t;
                Y = e[or(W + c | 0, 2)], ce = e[or(W + c | 0, 2) + 1 | 0], Q = e[or(c + qe | 0, 2)], he = e[or(c + qe | 0, 2) + 1 | 0], ve = Re / t * E + S + 3 * M, we = De * E + S + 3 * M, ae = De * R + F + 3 * q, J = Re / t * R + F + 3 * q;
            }
            else {
                s[l] = S + E * a + M * i, s[l + 1 | 0] = F + q * i + R * a;
                return;
            }
        else if (B = (a - 1) * .5, ve = 3 * E + S, J = 3 * R + F, i <= 0)
            we = p, ae = v, ne = (i + 2) * .5, Y = S + E - 2 * M, Q = ve - 2 * M, he = J - 2 * q, ce = F + R - 2 * q;
        else if (i < 1) {
            let W = vs(b), Re, qe;
            n === W ? (W = n - 1 | 0, qe = n, Re = n) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = b - W, Y = e[or(or(W, o) + t | 0, 2)], ce = e[or(or(W, o) + t | 0, 2) + 1 | 0], we = e[or(or(qe, o) + t | 0, 2)], ae = e[or(or(qe, o) + t | 0, 2) + 1 | 0];
            const De = W / n;
            Q = De * M + ve, he = De * q + J, ve = Re / n * M + ve, J = Re / n * q + J;
        }
        else
            Y = k, ce = y, ne = (i - 1) * .5, Q = ve + M, he = J + q, we = S + E + 3 * M, ve = 3 * M + ve, ae = F + R + 3 * q, J = 3 * q + J;
        B + ne <= 1 ? (s[l] = (Q - Y) * B + Y + (we - Y) * ne, s[l + 1 | 0] = (he - ce) * B + ce + (ae - ce) * ne) : (s[l] = (we - ve) * (1 - B) + ve + (Q - ve) * (1 - ne), s[l + 1 | 0] = (1 - B) * (ae - J) + J + (1 - ne) * (he - J));
    }
    const Fc = Math.imul;
    function gs(e, t, n, a, i, s, l, o) { qh(e, t, n, a, i, s, l, o) || Th(e, t, n, i, s, l, o); }
    function D_(e, t, n, a, i, s) {
        var l = cf(e.cp), o = a[i], c = a[i + 1 | 0], u = o, _ = c, p = 34028235e31, v = 0;
        if (v < 20)
            e: do {
                v = v + 1 | 0, gs(e.cp, e.cols, e.rows, e.bilinear, o, c, s, 0);
                var d = s[0] - t, g = s[1] - n, k = d * d + g * g;
                if (k < p && (p = k, u = o, _ = c), k <= l)
                    break e;
                gs(e.cp, e.cols, e.rows, e.bilinear, o + 1e-4, c, s, 0);
                var y = (s[0] - (d + t)) / 1e-4, j = (s[1] - (g + n)) / 1e-4;
                gs(e.cp, e.cols, e.rows, e.bilinear, o, c + 1e-4, s, 0);
                var b = (s[0] - (d + t)) / 1e-4, E = (s[1] - (g + n)) / 1e-4, M = y * E - b * j;
                if (Math.abs(M) < 1e-12)
                    break e;
                var R = (-d * E + b * g) / M, q = (-g * y + j * d) / M, S = R * R + q * q, F = Math.sqrt(S);
                if (F > .5) {
                    var B = .5 / F;
                    R = R * B, q = q * B;
                }
                o = o + R, c = c + q;
            } while (v < 20);
        a[i] = u, a[i + 1 | 0] = _;
    }
    function B_(e, t, n, a, i, s, l) {
        var o = a[i], c = a[i + 1 | 0], u = o, _ = c, p = 34028235e31, v = 0;
        if (v < 24)
            e: do {
                v = v + 1 | 0, gs(e.cp, e.cols, e.rows, e.bilinear, o, c, l, 0);
                var d = l[0] - t, g = l[1] - n, k = d * d + g * g;
                if (k < p && (p = k, u = o, _ = c), k <= s)
                    break e;
                gs(e.cp, e.cols, e.rows, e.bilinear, o + 1e-4, c, l, 0);
                var y = (l[0] - (d + t)) / 1e-4, j = (l[1] - (g + n)) / 1e-4;
                gs(e.cp, e.cols, e.rows, e.bilinear, o, c + 1e-4, l, 0);
                var b = (l[0] - (d + t)) / 1e-4, E = (l[1] - (g + n)) / 1e-4, M = y * E - b * j;
                if (Math.abs(M) < 1e-12)
                    break e;
                o = o + (-d * E + b * g) / M, c = c + (-g * y + j * d) / M;
            } while (v < 24);
        a[i] = u, a[i + 1 | 0] = _;
    }
    function cf(e) {
        var t = 34028235e31, n = -34028235e31, a = 34028235e31, i = -34028235e31, s = e.length / 2 | 0, l = 0;
        if (l < s)
            do {
                var o = l;
                l = l + 1 | 0;
                var c = e[Fc(o, 2)], u = e[Fc(o, 2) + 1 | 0], _ = t;
                t = Math.min(_, c);
                var p = n;
                n = Math.max(p, c);
                var v = a;
                a = Math.min(v, u);
                var d = i;
                i = Math.max(d, u);
            } while (l < s);
        var g = n - t, k = i - a, y = Math.max(g, k), j = 1e-5 * y, b = Math.max(j, 1e-6);
        return b * b;
    }
    function H_(e, t, n, a, i, s) {
        if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || e.length !== 2 * (t + 1) * (n + 1) || [...e, ...i, ...s].some(u => !Number.isFinite(u)))
            throw new RangeError("Invalid inverse input");
        const l = Float32Array.from(s);
        D_({ cp: e, cols: t, rows: n, bilinear: a }, Math.fround(i[0]), Math.fround(i[1]), l, 0, new Float32Array(8));
        const o = new Float32Array(2);
        gs(e, t, n, a, l[0], l[1], o, 0);
        const c = Math.hypot(o[0] - i[0], o[1] - i[1]);
        return { local: l, residual: c, converged: c * c <= cf(e) };
    }
    function Y_(e, t, n, a, i, s) {
        if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || e.length !== 2 * (t + 1) * (n + 1) || [...e, ...i, ...s].some(_ => !Number.isFinite(_)))
            throw new RangeError("Invalid inverse input");
        const l = Float32Array.from(s), o = cf(e);
        B_({ cp: e, cols: t, rows: n, bilinear: a }, Math.fround(i[0]), Math.fround(i[1]), l, 0, o, new Float32Array(8));
        const c = new Float32Array(2);
        gs(e, t, n, a, l[0], l[1], c, 0);
        const u = Math.hypot(c[0] - i[0], c[1] - i[1]);
        return { local: l, residual: u, converged: u * u <= o };
    }
    const Mr = Math.fround;
    function df(e) {
        const { angleDegrees: t, scale: n, flipX: a, flipY: i, ox: s, oy: l } = e;
        if (![t, n, s, l].every(d => Number.isFinite(Mr(d))))
            throw new RangeError("Invalid rotation");
        const o = Mr(Mr(Mr(t) * Mr(3.1415927)) / Mr(180)), c = Mr(Math.sin(o)), u = Mr(Math.cos(o)), _ = Mr(n), p = a ? -1 : 1, v = i ? -1 : 1;
        return { c12: Mr(Mr(u * _) * p), c13: Mr(Mr(v * u) * _), c14: Mr(Mr(p * _) * c), c15: Mr(Mr(-c * _) * v), ox: Mr(s), oy: Mr(l) };
    }
    function Pc(e, t, n) { return t = Mr(t), n = Mr(n), [Mr(Mr(Mr(e.c15 * n) + Mr(e.c12 * t)) + e.ox), Mr(Mr(Mr(n * e.c13) + Mr(t * e.c14)) + e.oy)]; }
    const dr = Math.fround, Rl = dr(3.1415927);
    function G_(e, t) {
        const n = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || n.length !== 2 * (e.cols + 1) * (e.rows + 1) || n.some(a => !Number.isFinite(a)))
            throw new RangeError("Invalid cascade lattice");
        if (t)
            for (let a = 0; a < n.length; a += 2) {
                const i = t.apply(n[a], n[a + 1]);
                n[a] = i[0], n[a + 1] = i[1];
            }
        return { type: "warp", accY: t?.accY ?? 1, inverse(a, i, s, l = !1) { const o = (l ? Y_ : H_)(n, e.cols, e.rows, e.bilinear, [a, i], s); return { ...o, local: [o.local[0], o.local[1]] }; }, apply(a, i) { const s = new Float32Array(2); return qh(n, e.cols, e.rows, e.bilinear, dr(a), dr(i), s, 0) || Th(n, e.cols, e.rows, dr(a), dr(i), s, 0), [s[0], s[1]]; } };
    }
    function X_(e, t) {
        const n = e.transform;
        let a = dr(n.ox), i = dr(n.oy), s = dr(n.angleDegrees);
        const l = dr((t?.accY ?? 1) * dr(n.scale));
        if (t) {
            const c = dr(t.type === "rotation" ? -10 : -.1), u = t.apply(a, i);
            let _ = 0, p = 0, v = dr(1);
            for (let g = 0; g < 10; g++) {
                let k = t.apply(a, dr(i + dr(c * v)));
                if (_ = dr(k[0] - u[0]), p = dr(k[1] - u[1]), _ !== 0 || p !== 0 || (k = t.apply(a, dr(i - dr(c * v))), _ = dr(u[0] - k[0]), p = dr(u[1] - k[1]), _ !== 0 || p !== 0))
                    break;
                v = dr(v * dr(.1));
            }
            let d = dr(dr(Math.atan2(c, 0)) - dr(Math.atan2(p, _)));
            for (; d > Rl;)
                d = dr(d - dr(2 * Rl));
            for (; d < -Rl;)
                d = dr(d + dr(2 * Rl));
            s = dr(s - dr(dr(d * 180) / Rl)), a = u[0], i = u[1];
        }
        const o = df({ ...n, angleDegrees: s, scale: l, ox: a, oy: i });
        return { type: "rotation", accY: l, apply: (c, u) => Pc(o, c, u), inverse(c, u, _) {
                const p = o.c12 * o.c13 - o.c15 * o.c14;
                if (Math.abs(p) < 1e-12)
                    return { local: _, residual: Math.hypot(c - o.ox, u - o.oy), converged: !1 };
                const v = c - o.ox, d = u - o.oy, g = [dr((v * o.c13 - o.c15 * d) / p), dr((o.c12 * d - o.c14 * v) / p)], k = Pc(o, ...g);
                return { local: g, residual: Math.hypot(k[0] - c, k[1] - u), converged: !0 };
            } };
    }
    function U_(e) {
        const t = new Map(e.map(s => [s.id, s]));
        if (t.size !== e.length)
            throw new RangeError("Duplicate cascade ID");
        const n = new Map, a = new Set, i = s => {
            const l = n.get(s);
            if (l)
                return l;
            const o = t.get(s);
            if (!o)
                throw new RangeError("Missing cascade parent");
            if (a.has(s))
                throw new RangeError("Cyclic cascade");
            a.add(s);
            const c = o.parentId === null ? void 0 : i(o.parentId), u = o.type === "warp" ? G_(o, c) : X_(o, c);
            return a.delete(s), n.set(s, u), u;
        };
        for (const s of e)
            i(s.id);
        return n;
    }
    function jl(e) {
        const t = fr(e.axes), n = Array(t.cellCount);
        for (const a of e.cells) {
            if (a.coordinate.length !== t.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let i = 0;
            for (let s = 0; s < a.coordinate.length; s++) {
                const l = a.coordinate[s];
                if (!Number.isInteger(l) || l < 0 || l >= t.axes[s].keys.length)
                    throw new RangeError("Rig coordinate");
                i += l * t.axes.slice(0, s).reduce((o, c) => o * c.keys.length, 1);
            }
            if (n[i] !== void 0)
                throw new RangeError("Duplicate rig cell");
            n[i] = a.form;
        }
        for (let a = 0; a < n.length; a++)
            if (n[a] === void 0)
                throw new RangeError("Incomplete rig grid");
        return n;
    }
    function W_(e, t = {}) {
        const n = {};
        for (const i of e.parameters) {
            const s = t[i.id] ?? i.default;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid rig parameter");
            n[i.id] = Math.fround(Math.max(i.minimum, Math.min(i.maximum, s)));
        }
        return { nodes: e.deformers.map(i => {
                const s = jl(i.grid), l = fr(i.grid.axes), o = p => ({ axes: l.axes, cells: i.grid.cells.map(v => ({ coordinate: v.coordinate, form: p(v.form) })) }), c = p => n[p] ?? 0;
                if (i.type === "warp") {
                    const p = P_(o(v => ({ controlPoints: Float32Array.from(v.controlPoints ?? []) })), c);
                    if (!p)
                        throw new RangeError("Missing warp form");
                    return { id: i.id, parentId: i.parentId, type: "warp", cols: i.columns, rows: i.rows, bilinear: i.bilinear ?? !1, controlPoints: p };
                }
                const u = L_(o(p => ({ originX: p.origin?.[0] ?? 0, originY: p.origin?.[1] ?? 0, angle: p.angleDegrees ?? 0, scale: p.scale ?? 1 })), c);
                if (!u)
                    throw new RangeError("Missing rotation form");
                let _ = 0;
                for (let p = 0; p < l.axes.length; p++) {
                    const v = l.axes[p], d = n[v.parameterId];
                    let g = 0;
                    for (; g + 1 < v.keys.length && v.keys[g + 1] <= d;)
                        g++;
                    _ += g * l.axes.slice(0, p).reduce((k, y) => k * y.keys.length, 1);
                }
                return { id: i.id, parentId: i.parentId, type: "rotation", transform: { ox: u.originX, oy: u.originY, angleDegrees: Math.fround((i.baseAngle ?? 0) + u.angle), scale: u.scale, flipX: s[_].reflectX ?? !1, flipY: s[_].reflectY ?? !1 } };
            }), values: n };
    }
    function Cl(e, t = {}) { const { nodes: n, values: a } = W_(e, t); return { worlds: U_(n), values: a }; }
    function K_(e, t = {}) {
        const { worlds: n, values: a } = Cl(e, t);
        return e.drawables.map(i => {
            jl(i.grid);
            const s = F_({ mesh: { positions: new Float32Array(i.positions) }, geometryGrid: { axes: fr(i.grid.axes).axes, cells: i.grid.cells.map(c => ({ coordinate: c.coordinate, form: { positionDeltas: new Float32Array(c.form.vertexOffsets ?? i.positions.map(() => 0)) } })) } }, c => a[c] ?? 0);
            if (!s || s.length !== i.positions.length)
                throw new RangeError("Invalid mesh form");
            const l = new Float32Array(s.length), o = i.parentId === null ? void 0 : n.get(i.parentId);
            if (i.parentId !== null && !o)
                throw new RangeError("Missing mesh parent");
            for (let c = 0; c < l.length; c += 2) {
                const u = s[c], _ = s[c + 1], p = o?.apply(u, _) ?? [u, _];
                l[c] = p[0], l[c + 1] = -p[1];
            }
            return { id: i.id, positions: l };
        });
    }
    function J_(e, t, n, a) {
        const i = new Map;
        for (const u of [t, n])
            for (const _ of u.grid.axes) {
                const p = i.get(_.parameterId) ?? [];
                for (const v of _.keys)
                    p.some(d => Math.abs(d - v) < .001) || p.push(v);
                i.set(_.parameterId, p);
            }
        const s = fr([...i].map(([u, _]) => ({ parameterId: u, keys: _.sort((p, v) => p - v) })));
        if (s.cellCount > 4096)
            throw new RangeError("Native regeneration form budget");
        const l = (u, _) => {
            const p = fr(u.grid.axes), v = jl(u.grid), d = { ..._ };
            for (const y of p.axes)
                d[y.parameterId] = Math.min(y.keys.at(-1), Math.max(y.keys[0], _[y.parameterId]));
            const g = y => {
                const j = sa(p, v.map(b => { const E = y(b); return new Float32Array(E.length % 2 ? [...E, 0] : E); }), d);
                if (!j)
                    throw new RangeError("Native regeneration sampling failed");
                return Array.from(j).slice(0, y(v[0]).length);
            }, k = y => g(j => [y(j)])[0];
            return { origin: g(y => y.origin ?? [0, 0]), angleDegrees: k(y => y.angleDegrees ?? 0), scale: k(y => y.scale ?? 1), ...u.type === "warp" ? { controlPoints: g(y => y.controlPoints) } : {}, opacity: k(y => y.opacity ?? 1), multiplyColor: g(y => y.multiplyColor ?? [1, 1, 1, 1]), screenColor: g(y => y.screenColor ?? [0, 0, 0, 0]), reflectX: cn(p, d).every(y => y.weight <= 0 || v[y.linearIndex].reflectX === !0), reflectY: cn(p, d).every(y => y.weight <= 0 || v[y.linearIndex].reflectY === !0) };
        }, o = Array.from({ length: s.cellCount }, (u, _) => {
            let p = _;
            const v = [], d = {};
            for (const b of s.axes) {
                const E = p % b.keys.length;
                v.push(E), d[b.parameterId] = b.keys[E], p = Math.floor(p / b.keys.length);
            }
            const g = l(e, d), k = l(t, d), y = l(n, d), j = { origin: k.origin, scale: k.scale, angleDegrees: Math.fround(k.angleDegrees + Math.fround(y.angleDegrees - g.angleDegrees)), reflectX: a(g.reflectX, k.reflectX, y.reflectX, n.id, "reflectX"), reflectY: a(g.reflectY, k.reflectY, y.reflectY, n.id, "reflectY"), opacity: a(g.opacity, k.opacity, y.opacity, n.id, "opacity"), multiplyColor: a(g.multiplyColor, k.multiplyColor, y.multiplyColor, n.id, "multiplyColor"), screenColor: a(g.screenColor, k.screenColor, y.screenColor, n.id, "screenColor"), ...t.type === "warp" ? { controlPoints: k.controlPoints.map((b, E) => Math.fround(b + Math.fround(y.controlPoints[E] - g.controlPoints[E]))) } : {} };
            return { coordinate: v, form: Object.fromEntries(Object.entries(j).filter(([, b]) => b !== void 0)) };
        }), c = { ...t, grid: { axes: s.axes.map(u => ({ parameterId: u.parameterId, keys: Array.from(u.keys) })), cells: o }, channelOverrides: a(e.channelOverrides, t.channelOverrides, n.channelOverrides, n.id, "channelOverrides"), geometryOverrides: a(e.geometryOverrides, t.geometryOverrides, n.geometryOverrides, n.id, "geometryOverrides"), blendShapes: a(e.blendShapes, t.blendShapes, n.blendShapes, n.id, "blendShapes") };
        return Object.fromEntries(Object.entries(c).filter(([, u]) => u !== void 0));
    }
    function Z_(e, t, n) {
        if (n <= 0)
            return [];
        var a = e.keys;
        if (a.length < 2)
            return [];
        for (var i = 0; (i + 1 | 0) < a.length && a[i + 1 | 0] <= t;)
            i = i + 1 | 0;
        var s = (i + 1 | 0) < a.length ? a[i + 1 | 0] - a[i] : 0, l = t <= a[0] || (i + 1 | 0) >= a.length ? 0 : s > 0 ? (t - a[i]) / s : 0, o = [], c = (1 - l) * n;
        i !== e.neutralIndex && c > 0 && o.push({ index: i, weight: c });
        var u = l * n;
        return l > 0 && (i + 1 | 0) !== e.neutralIndex && u > 0 && o.push({ index: i + 1 | 0, weight: u }), o;
    }
    function Q_(e, t) {
        var n = 1;
        e: for (const d of e) {
            var a = d.points;
            if (a.length === 0)
                continue e;
            var i = t(d.parameterId), s;
            if (i <= a[0].value)
                s = a[0].weight;
            else if (i >= a[a.length - 1].value)
                s = a[a.length - 1].weight;
            else {
                for (var l = 0; (l + 1 | 0) < a.length && a[l + 1 | 0].value <= i;)
                    l = l + 1 | 0;
                var o = a[l], c = a[l + 1 | 0], u = c.value - o.value, _;
                if (u > 0) {
                    var p = (i - o.value) / u;
                    _ = o.weight + p * (c.weight - o.weight);
                }
                else
                    _ = o.weight;
                s = _;
            }
            var v = s;
            v < n && (n = v);
        }
        return n;
    }
    function _f(e, t, n) { return Z_(e, t, Q_(e.limits ?? [], a => n[a])); }
    const pf = (e, t) => e[t] ?? (t === "angleDegrees" ? 0 : 1), mf = (e, t, n) => e[t] ?? Array(n).fill(t === "multiplyColor" ? 1 : 0);
    function V_(e, t, n, a) {
        if (!e.blendShapes?.length)
            return t;
        const i = fr(e.grid.axes), s = e.grid.cells, l = Array(i.cellCount);
        for (const _ of s) {
            let p = 0, v = 1;
            for (let d = 0; d < _.coordinate.length; d++)
                p += _.coordinate[d] * v, v *= i.axes[d].keys.length;
            l[p] = _.form;
        }
        const o = _ => sa(i, l.map(p => Float32Array.of(pf(p, _), 0)), a)[0], c = (_, p) => sa(i, l.map(v => Float32Array.from(mf(v, _, p))), a), u = { ...t };
        for (const _ of e.blendShapes)
            for (const p of _f(_, n[_.parameterId], n)) {
                const v = _.forms[p.index];
                if (v) {
                    for (const d of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && d !== "opacity")
                            continue;
                        const g = (pf(v, d) - o(d)) * p.weight;
                        u[d] = (u[d] ?? pf(t, d)) + g;
                    }
                    for (const [d, g] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && d === "origin" || e.type === "rotation" && d === "controlPoints")
                            continue;
                        const k = c(d, g), y = mf(v, d, g), j = mf(u, d, g);
                        u[d] = Array.from({ length: g }, (b, E) => d.endsWith("Color") && E === 3 ? j[E] : j[E] + (y[E] - k[E]) * p.weight);
                    }
                }
            }
        u.opacity = Math.max(0, Math.min(1, u.opacity ?? 1));
        for (const _ of ["multiplyColor", "screenColor"])
            u[_] && (u[_] = u[_].map(p => Math.max(0, Math.min(1, p))));
        return u;
    }
    const Lc = e => Math.min(1, Math.max(0, e));
    function ep(e, t) {
        return Object.fromEntries(e.parameters.map(n => {
            const a = t[n.id] ?? n.defaultValue;
            if (!Number.isFinite(a))
                throw new RangeError("Invalid object blend input");
            return [n.id, Math.fround(Math.max(n.min, Math.min(n.max, a)))];
        }));
    }
    function tp(e, t, n) {
        const a = e.authoring?.parts ?? [], i = a.find(l => l.id === t);
        if (!i)
            throw new RangeError("Missing Part");
        if (i.drawOrder !== void 0)
            return i.drawOrder;
        const s = e.meshes.filter(l => {
            let o = e.authoring?.appearances?.find(c => c.meshId === l.id)?.partId ?? null;
            for (; o !== null;) {
                if (o === t)
                    return !0;
                o = a.find(c => c.id === o)?.parentId ?? null;
            }
            return !1;
        }).map(l => Fh(e, { kind: "mesh", id: l.id }, n).drawOrder);
        return s.length ? Math.min(...s) : 0;
    }
    function Fh(e, t, n, a = !0) {
        const i = e.authoring;
        if (t.kind === "glue")
            return { intensity: (a ? Ba(e, t)?.intensity : void 0) ?? i.glues.find(u => u.id === t.id).intensity };
        const s = t.kind === "part" ? i.parts.find(u => u.id === t.id) : void 0, l = i?.appearances?.find(u => u.meshId === t.id), o = { opacity: s?.opacity ?? l?.opacity ?? 1, multiply: l?.multiply ?? [1, 1, 1], screen: l?.screen ?? [0, 0, 0] };
        if (s && (o.drawOrder = tp(e, s.id, n)), !s) {
            const u = e.meshes.find(p => p.id === t.id), _ = sa(u.grid, u.forms, n);
            if (!_)
                throw new RangeError("Missing object blend mesh reference");
            o.positions = Array.from(_), o.drawOrder = l?.drawOrder ?? 0;
        }
        const c = s ? i?.partForms?.find(u => u.partId === t.id) : i?.appearanceForms?.find(u => u.meshId === t.id);
        if (c) {
            const u = cn(fr(c.axes), n);
            if (!u)
                throw new RangeError("Missing object blend channel reference");
            let _ = 0, p = 0;
            const v = [0, 0, 0], d = [0, 0, 0];
            for (const g of u) {
                const k = c.forms[g.linearIndex];
                _ += g.weight * k.opacity, "drawOrder" in k && (p += g.weight * k.drawOrder);
                for (let y = 0; y < 3; y++)
                    v[y] += g.weight * (k.multiply?.[y] ?? 1), d[y] += g.weight * (k.screen?.[y] ?? 0);
            }
            o.opacity = s ? _ : o.opacity * _, o.multiply = v, o.screen = d, s || (o.drawOrder = p);
        }
        return a ? { ...o, ...Ba(e, t) } : o;
    }
    function rp(e, t) { return Fh(e, t, Object.fromEntries(e.parameters.map(n => [n.id, n.defaultValue])), !1); }
    function np(e, t, n, a) {
        for (const i of ["opacity", "drawOrder", "intensity"])
            t[i] !== void 0 && (e[i] = (e[i] ?? 0) + a * (t[i] - n[i]));
        for (const i of ["positions", "multiply", "screen"])
            t[i] !== void 0 && (e[i] = t[i].map((s, l) => (e[i]?.[l] ?? 0) + a * (s - n[i][l])));
    }
    function Ko(e, t, n) {
        const a = e.authoring?.objectBlendShapes?.filter(o => o.target.kind === t.kind && o.target.id === t.id), i = {};
        if (!a?.length)
            return i;
        const s = ep(e, n), l = rp(e, t);
        for (const o of a) {
            const c = { ...o.binding, id: o.id, forms: o.binding.forms.map(() => null) };
            for (const u of _f(c, s[c.parameterId], s)) {
                const _ = o.binding.forms[u.index];
                _ && np(i, _, l, u.weight);
            }
        }
        return i;
    }
    function vf(e, t) {
        const n = { ...e };
        for (const a of ["opacity", "intensity", "drawOrder"])
            t[a] !== void 0 && e[a] !== void 0 && (n[a] = a === "drawOrder" ? e[a] + t[a] : Lc(e[a] + t[a]));
        for (const a of ["positions", "multiply", "screen"])
            t[a] && e[a] && (n[a] = e[a].map((i, s) => a === "positions" ? i + t[a][s] : Lc(i + t[a][s])));
        return n;
    }
    function gf(e, t, n) { return vf(Fh(e, { kind: "glue", id: t }, n), Ko(e, { kind: "glue", id: t }, n)).intensity; }
    function Dc(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(t => ({ ...t, form: { ...t.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function ap(e, t, n) {
        const a = Dc(e), i = fr(e.grid.axes), s = cn(i, t);
        if (!s)
            throw new RangeError("Native pose out of grid");
        const l = _ => { let p = _; const v = i.axes.map(d => { const g = p % d.keys.length; return p = Math.floor(p / d.keys.length), g; }); return a.grid.cells.find(d => d.coordinate.every((g, k) => g === v[k])).form; }, o = (_, p, v) => Array.from({ length: p }, (d, g) => s.reduce((k, y) => k + (l(y.linearIndex)[_]?.[g] ?? v) * y.weight, 0)), c = l(s[0].linearIndex), u = { opacity: s.reduce((_, p) => _ + (l(p.linearIndex).opacity ?? 1) * p.weight, 0), multiplyColor: o("multiplyColor", 4, 1), screenColor: o("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: o("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: o("origin", 2, 0), angleDegrees: s.reduce((_, p) => _ + (l(p.linearIndex).angleDegrees ?? 0) * p.weight, 0), scale: s.reduce((_, p) => _ + (l(p.linearIndex).scale ?? 1) * p.weight, 0), reflectX: c.reflectX ?? !1, reflectY: c.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: V_(e, u, t, n) }] } };
    }
    function Jo(e, t = {}) {
        const n = e.authoring?.nativeCascade;
        if (!n)
            return null;
        const a = Object.fromEntries(e.parameters.map(s => [s.id, s.defaultValue])), i = Object.fromEntries(e.parameters.map(s => [s.id, Math.fround(Math.min(s.max, Math.max(s.min, t[s.id] ?? s.defaultValue)))]));
        return { parameters: e.parameters.map(s => ({ id: s.id, minimum: s.min, maximum: s.max, default: s.defaultValue })), deformers: n.deformers.map(s => {
                let l = s;
                if (s.channelGrids) {
                    const o = new Map(Object.entries(s.channelGrids).map(([u, _]) => [u, { axes: fr(_.axes).axes, cells: _.cells }])), c = u => i[u] ?? 0;
                    l = { ...s, grid: { ...s.grid, cells: s.grid.cells.map(u => { const _ = { ...u.form, ...s.channelOverrides }, p = (v, d) => { const g = q_(o, v, { red: d[0], green: d[1], blue: d[2] }, c); return [g.red, g.green, g.blue]; }; return { ...u, form: { ...u.form, opacity: O_(o, "opacity", _.opacity ?? 1, c), reflectX: Tc(o, "reflectX", _.reflectX ?? !1, c), reflectY: Tc(o, "reflectY", _.reflectY ?? !1, c), multiplyColor: p("multiplyColor", _.multiplyColor ?? [1, 1, 1]), screenColor: p("screenColor", _.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                }
                return l.blendShapes?.length ? ap(l, i, a) : Dc(l);
            }), drawables: n.bindings.map(s => {
                const l = e.meshes.find(c => c.id === s.meshId), o = Ba(e, { kind: "mesh", id: l.id })?.positions;
                return { id: l.id, parentId: s.parentId, positions: Array.from(Ko(e, { kind: "mesh", id: l.id }, i).positions ?? Array(l.forms[0].length).fill(0)), grid: { axes: l.grid.axes.map(c => ({ parameterId: c.parameterId, keys: Array.from(c.keys) })), cells: l.forms.map((c, u) => {
                            const _ = [];
                            for (const p of l.grid.axes)
                                _.push(u % p.keys.length), u = Math.floor(u / p.keys.length);
                            return { coordinate: _, form: { vertexOffsets: o ?? Array.from(c) } };
                        }) } };
            }) };
    }
    function ip(e, t) { const n = Jo(e, t); return n ? K_(n, t) : []; }
    function sp(e, t, n) {
        const a = e.authoring?.nativeCascade, i = a?.bindings.find(c => c.meshId === t), s = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] }, l = Jo(e, n);
        let o = i?.parentId ?? null;
        for (; o !== null;) {
            const c = l.deformers.find(v => v.id === o);
            a.deformers.find(v => v.id === o).enabled === !1 && (s.opacity = 0);
            const _ = jl(c.grid), p = sa(fr(c.grid.axes), _.map(v => Float32Array.of(v.opacity ?? 1, 0, ...(v.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(v.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), n);
            s.opacity = Math.fround(s.opacity * p[0]);
            for (let v = 0; v < 3; v++)
                s.multiply[v] = Math.fround(s.multiply[v] * p[2 + v]), s.screen[v] = Math.fround(s.screen[v] + p[5 + v] - Math.fround(s.screen[v] * p[5 + v]));
            o = c.parentId;
        }
        return s;
    }
    function op(e, t, n, a, i, s = !1) {
        const l = e.authoring?.nativeCascade?.bindings.find(u => u.meshId === n);
        if (!l)
            return null;
        if (l.parentId === null)
            return { local: [a[0], -a[1]], residual: 0, converged: !0 };
        const o = Jo(e, t), c = Cl(o, t).worlds.get(l.parentId);
        if (!c?.inverse)
            throw new RangeError("Missing native inverse");
        return c.inverse(a[0], -a[1], i, s);
    }
    const xa = (e, t) => { const n = a => ArrayBuffer.isView(a) ? Array.from(a) : a; return JSON.stringify(e, (a, i) => n(i)) === JSON.stringify(t, (a, i) => n(i)); };
    function lp(e, t, n, a) { return xa(n, e) ? t : (xa(t, e) || xa(n, t) || a(), n); }
    function Ph(e) {
        if (St(e), e.meshes.some(t => t.forms.length > 4096))
            throw new RangeError("Regeneration form budget");
    }
    function Bc(e, t, n) {
        if (t === null)
            return lo;
        const a = e.rotations.find(l => l.id === t);
        if (!a)
            throw new RangeError("Regeneration parent missing");
        const i = { ...a.transform };
        a.angleParameterId && (i.angleDegrees += (n[a.angleParameterId] ?? 0) * a.degreesPerUnit);
        const s = df(i);
        return Al(Bc(e, a.parentId, n), [s.c12, s.c14, s.c15, s.c13, s.ox, s.oy]);
    }
    function wf(e, t, n) {
        const a = e.authoring?.nativeCascade?.bindings.find(l => l.meshId === t.id);
        if (a) {
            const l = a.parentId === null ? void 0 : Cl(Jo(e, n), n).worlds.get(a.parentId);
            return { forward: (o, c) => l ? l.apply(o, c) : [o, c], backward: (o, c, u) => {
                    if (!l)
                        return [o, c];
                    if (!l.inverse)
                        throw new RangeError("Native parent inverse missing");
                    const _ = R_(l, Float32Array.of(o, -c), Float32Array.from(u), Float32Array.of(o, -c), new Set([0])), p = l.apply(_[0], _[1]);
                    if (Math.hypot(p[0] - o, p[1] - c) > .001)
                        throw new RangeError("Native residual inverse did not converge");
                    return [_[0], _[1]];
                } };
        }
        const i = Bc(e, t.parentId, n), s = uf(i);
        return { forward: (l, o) => ho(i, l, o), backward: (l, o) => ho(s, l, o) };
    }
    function hp(e) {
        const t = new Map;
        for (const a of e)
            for (const i of a.axes) {
                const s = t.get(i.parameterId) ?? [];
                for (const l of i.keys)
                    s.some(o => Math.abs(o - l) < ms) || s.push(l);
                t.set(i.parameterId, s);
            }
        const n = fr([...t].map(([a, i]) => ({ parameterId: a, keys: i.sort((s, l) => s - l) })));
        if (n.cellCount > 4096)
            throw new RangeError("Regeneration union grid budget");
        return n;
    }
    function yf(e, t) {
        const n = { ...t };
        for (const i of e.grid.axes)
            n[i.parameterId] = Math.min(i.keys.at(-1), Math.max(i.keys[0], t[i.parameterId]));
        const a = sa(e.grid, e.forms, n);
        if (!a)
            throw new RangeError("Regeneration mesh sampling failed");
        return a;
    }
    function up(e, t, n) {
        const a = { ...n };
        for (const i of e.axes)
            a[i.parameterId] = i.keys[t % i.keys.length], t = Math.floor(t / i.keys.length);
        return a;
    }
    function Lh(e, t) { return xa(e.indices, t.indices) && xa(e.uvs, t.uvs) && e.forms[0].length === t.forms[0].length; }
    function fp(e, t) {
        if (Lh(e, t))
            return Array.from({ length: t.forms[0].length / 2 }, (a, i) => ({ indices: [i], weights: [1] }));
        if (!e.uvs || !t.uvs || e.textureId !== t.textureId)
            throw new RangeError("Regeneration needs shared texture UV correspondence");
        if (t.uvs.length / 2 * e.indices.length > 4e6)
            throw new RangeError("Regeneration correspondence budget");
        const n = e.uvs;
        return Array.from({ length: t.uvs.length / 2 }, (a, i) => {
            const s = t.uvs[i * 2], l = t.uvs[i * 2 + 1];
            for (let o = 0; o < e.indices.length; o += 3) {
                const c = Array.from(e.indices.slice(o, o + 3)), [u, _, p] = c, v = n[u * 2], d = n[u * 2 + 1], g = n[_ * 2], k = n[_ * 2 + 1], y = n[p * 2], j = n[p * 2 + 1], b = (k - j) * (v - y) + (y - g) * (d - j);
                if (Math.abs(b) < 1e-12)
                    continue;
                const E = ((k - j) * (s - y) + (y - g) * (l - j)) / b, M = ((j - d) * (s - y) + (v - y) * (l - j)) / b, R = 1 - E - M;
                if (Math.min(E, M, R) >= -1e-6)
                    return { indices: c, weights: [E, M, R] };
            }
            throw new RangeError("Regeneration UV lies outside generated source");
        });
    }
    function cp(e, t) {
        return Float32Array.from({ length: t.length * 2 }, (n, a) => {
            const i = t[Math.floor(a / 2)];
            let s = 0;
            for (let l = 0; l < i.indices.length; l++)
                s += e[i.indices[l] * 2 + a % 2] * Math.fround(i.weights[l]);
            return s;
        });
    }
    function kf(e, t, n = !1, a = {}) {
        Ph(e);
        const i = { ...zh(t), textures: e.textures };
        Ph(i);
        const s = [];
        if (n) {
            if (Object.keys(a).length)
                throw new RangeError("Seed cannot remap topology");
            if (e.authoring?.regeneration)
                throw new RangeError("Regeneration already initialized");
            if (!xa(Ml(e), Ml(i)))
                throw new RangeError("Seed must match current generated document before edits");
            return { document: Hc(e, t, 0), issues: s };
        }
        const l = e.authoring?.regeneration;
        if (!l)
            throw new RangeError("Seed regeneration before authoring");
        const o = { ...zh(l.baseline), textures: e.textures };
        Ph(o);
        for (const [S, F] of Object.entries(a)) {
            if (!Array.isArray(F) || F.some(he => !Array.isArray(he) || !he.length || he.some(ve => !ve || !Number.isInteger(ve.index) || !Number.isFinite(ve.weight) || ve.weight <= 0)))
                throw new RangeError("Invalid vertex provenance");
            const B = o.meshes.find(he => he.id === S), ne = i.meshes.find(he => he.id === S), Y = e.meshes.find(he => he.id === S);
            if (!B || !ne || !Y || Y.forms.some(he => he.length !== B.forms[0].length))
                throw new RangeError("Provenance requires matching baseline and authored topology");
            const ce = Array.from({ length: B.forms[0].length / 2 }, (he, ve) => F.flatMap((J, we) => J.length === 1 && J[0].index === ve ? [we] : [])), Q = (he, ve) => { const J = ve.forms.map(we => new Float32Array(F.flatMap(ae => [0, 1].map(W => ae.reduce((Re, qe) => Re + we[qe.index * 2 + W] * qe.weight, 0))))); return Oc(hf(he, S, ce), S, { ...ve, forms: J, indices: ne.indices, ...ne.uvs ? { uvs: ne.uvs } : {} }, F); };
            e = Q(e, Y), o.meshes = Q(o, B).meshes;
        }
        const c = (S, F, B, ne, Y) => lp(S, F, B, () => s.push({ kind: "CONFLICT", target: ne, field: Y })), u = (S, F, B, ne) => {
            const Y = [];
            for (const ce of new Set([...F.map(Q => Q.id), ...B.map(Q => Q.id)])) {
                const Q = S.find(J => J.id === ce), he = F.find(J => J.id === ce), ve = B.find(J => J.id === ce);
                Q ? ve ? he ? Y.push(ne(Q, he, ve)) : xa(Q, ve) || (Y.push(ve), s.push({ kind: "REMOVED_EDITED", target: ce })) : he && s.push({ kind: "AUTHORED_DELETED", target: ce }) : he && ve ? Y.push(c(void 0, he, ve, ce, "added")) : Y.push(ve ?? he);
            }
            return Y;
        }, _ = u(o.rotations, i.rotations, e.rotations, (S, F, B) => ({ ...B, parentId: c(S.parentId, F.parentId, B.parentId, B.id, "parent"), degreesPerUnit: c(S.degreesPerUnit, F.degreesPerUnit, B.degreesPerUnit, B.id, "degreesPerUnit"), transform: Object.fromEntries(Object.keys(B.transform).map(ne => { const Y = ne; return [Y, c(S.transform[Y], F.transform[Y], B.transform[Y], B.id, Y)]; })) })), p = u(o.parameters, i.parameters, e.parameters, (S, F, B) => c(S, F, B, B.id, "definition")), v = o.authoring?.nativeCascade, d = i.authoring?.nativeCascade, g = e.authoring?.nativeCascade, k = v || d || g ? { coordinateSpace: "cubism-y-down", deformers: u(v?.deformers ?? [], d?.deformers ?? [], g?.deformers ?? [], (S, F, B) => xa(B, S) ? F : xa(F, S) ? B : B.type !== S.type || F.type !== S.type || B.parentId !== S.parentId ? (s.push({ kind: "CONFLICT", target: B.id, field: "kind or authored parent; authored deformer retained" }), B) : F.parentId !== S.parentId || F.rows !== S.rows || F.columns !== S.columns ? (s.push({ kind: "CONFLICT", target: B.id, field: "generated frame owns reframed geometry; authored channels retained" }), { ...F, ...B.channelOverrides ? { channelOverrides: B.channelOverrides } : {}, ...B.blendShapes ? { blendShapes: B.blendShapes } : {} }) : J_(S, F, B, c)), bindings: u((v?.bindings ?? []).map(S => ({ ...S, id: S.meshId })), (d?.bindings ?? []).map(S => ({ ...S, id: S.meshId })), (g?.bindings ?? []).map(S => ({ ...S, id: S.meshId })), (S, F, B) => ({ ...B, parentId: c(S.parentId, F.parentId, B.parentId, B.id, "native parent") })).map(({ meshId: S, parentId: F }) => ({ meshId: S, parentId: F })) } : void 0, j = Object.entries(e.authoring ?? {}).filter(([S, F]) => !["canvas", "layers", "bones", "regeneration", "nativeCascade"].includes(S) && F !== void 0).length > 0 || !!e.p1Effects || !!e.authoring?.layers.length || !!e.authoring?.bones.length;
        if (j) {
            for (const S of e.rotations)
                _.some(F => F.id === S.id) || (_.push(S), s.push({ kind: "ASSOCIATION_KEPT", target: S.id }));
            for (const S of g?.deformers ?? [])
                k && !k.deformers.some(F => F.id === S.id) && (k.deformers.push(S), s.push({ kind: "ASSOCIATION_KEPT", target: S.id }));
        }
        const b = [], E = u(o.meshes, i.meshes, e.meshes, (S, F, B) => {
            if (!Lh(S, F) && j)
                return s.push({ kind: "CONFLICT", target: B.id, field: "source rebuild retained: authored associations require explicit migration" }), B;
            if (xa(B, S))
                return F;
            if (xa(F, S) && xa(o.rotations, _) && xa(o.authoring?.nativeCascade, k))
                return B;
            if (!Lh(S, B) || B.parentId !== S.parentId)
                return s.push({ kind: "CONFLICT", target: B.id, field: Lh(S, B) ? "authored reparent retained" : "authored topology retained" }), { ...B, textureId: c(S.textureId, F.textureId, B.textureId, B.id, "texture") };
            const ne = { ...B, parentId: F.parentId, textureId: c(S.textureId, F.textureId, B.textureId, B.id, "texture"), ...F.uvs ? { uvs: F.uvs } : {}, indices: F.indices, grid: hp([F.grid, B.grid, ...[o, i, e].flatMap(ce => {
                        const Q = [];
                        for (const he of ce.rotations)
                            if (he.angleParameterId) {
                                const ve = ce.parameters.find(J => J.id === he.angleParameterId);
                                Q.push(fr([{ parameterId: ve.id, keys: [ve.min, ve.defaultValue, ve.max].filter((J, we, ae) => ae.indexOf(J) === we).sort((J, we) => J - we) }]));
                            }
                        for (const he of ce.authoring?.nativeCascade?.deformers ?? [])
                            Q.push(fr(he.grid.axes));
                        return Q;
                    })]), forms: F.forms }, Y = { ...e, parameters: p, rotations: _, meshes: [ne], ...e.authoring ? { authoring: { ...e.authoring, nativeCascade: k } } : k ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: k } } : {} };
            try {
                const ce = fp(S, F), Q = Object.fromEntries(p.map(he => [he.id, he.defaultValue]));
                return ne.forms = Array.from({ length: ne.grid.cellCount }, (he, ve) => {
                    const J = up(ne.grid, ve, Q), we = yf(S, J), ae = yf(B, J), W = yf(F, J);
                    if (!we || !ae || !W)
                        throw new RangeError("Regeneration grid sampling outside supported keys");
                    const Re = wf(o, S, J), qe = wf(e, B, J), De = wf(Y, ne, J), mt = new Float32Array(we.length);
                    for (let $t = 0; $t < we.length; $t += 2) {
                        const Fr = Re.forward(we[$t], we[$t + 1]), vt = qe.forward(ae[$t], ae[$t + 1]);
                        mt[$t] = Math.fround(vt[0] - Fr[0]), mt[$t + 1] = Math.fround(vt[1] - Fr[1]);
                    }
                    const Nt = cp(mt, ce), Lt = new Float32Array(W.length);
                    for (let $t = 0; $t < W.length; $t += 2) {
                        const Fr = De.forward(W[$t], W[$t + 1]), vt = De.backward(Fr[0] + Nt[$t], Fr[1] + Nt[$t + 1], [W[$t], W[$t + 1]]);
                        Lt[$t] = vt[0], Lt[$t + 1] = vt[1];
                    }
                    return Lt;
                }), ne;
            }
            catch (ce) {
                return s.push({ kind: "CONFLICT", target: B.id, field: `geometry retained: ${ce instanceof Error ? ce.message : String(ce)}` }), B;
            }
        });
        if (j)
            for (const S of e.meshes)
                E.some(F => F.id === S.id) || (E.push(S), s.push({ kind: "ASSOCIATION_KEPT", target: S.id }));
        const M = j_({ ...e, rotations: _, meshes: E, authoring: e.authoring ? { ...e.authoring, nativeCascade: k } : void 0 });
        for (const S of [...e.parameters, ...o.parameters])
            M.has(S.id) && !p.some(F => F.id === S.id) && (p.push(S), s.push({ kind: "RETIRED_KEPT", target: S.id }));
        b.push(...E);
        const R = (S, F) => {
            for (const B of F)
                B.parentId !== null && !S.has(B.parentId) && (s.push({ kind: "REPARENTED", target: B.id, field: B.parentId }), B.parentId = null);
        };
        if (R(new Set(_.map(S => S.id)), [..._, ...b]), k) {
            const S = new Set(k.deformers.map(F => F.id));
            R(S, k.deformers), k.bindings = k.bindings.filter(F => E.some(B => B.id === F.meshId));
            for (const F of k.bindings)
                F.parentId !== null && !S.has(F.parentId) && (s.push({ kind: "REPARENTED", target: F.meshId, field: F.parentId }), F.parentId = null);
        }
        const q = Hc({ ...e, parameters: p, rotations: _, meshes: E, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...e.authoring, ...k ? { nativeCascade: k } : {} } }, Ml(i), l.generation + 1);
        return q.authoring.regeneration.issues = structuredClone(s), Ph(q), { document: q, issues: s };
    }
    function Hc(e, t, n) { return { ...e, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...e.authoring, regeneration: { version: 1, generation: n, baseline: structuredClone(t) } } }; }
    const dn = e => typeof e == "object" && e !== null && !Array.isArray(e);
    function ge(e, t) {
        if (!dn(e) || Object.keys(e).some(n => !t.includes(n)))
            throw new RangeError("Invalid object or unknown field");
    }
    function Ae(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Expected finite number");
        return e;
    }
    function ke(e) {
        if (typeof e != "string" || !e.length)
            throw new RangeError("Expected nonempty string");
        return e;
    }
    function tn(e) {
        const t = Ae(e);
        if (!Number.isSafeInteger(t) || t < 0)
            throw new RangeError("Invalid revision");
        return t;
    }
    const pe = { type: "string", minLength: 1 }, _t = { type: "number" }, On = { type: "integer", minimum: 0 }, oe = (e, t = Object.keys(e)) => ({ type: "object", properties: e, required: t, additionalProperties: !1 }), uo = { anyOf: [pe, { type: "null" }] }, fo = { type: "array", items: _t, minItems: 2, maxItems: 2 }, Zo = { type: "array", minItems: 3, maxItems: 3, items: { type: "number", minimum: 0, maximum: 1 } }, Yc = { type: "array", minItems: 2, maxItems: 2, items: _t }, _n = e => structuredClone(e), dp = [{ type: "rig.regenerate", schema: oe({ type: { const: "rig.regenerate" }, generated: { type: "object" }, seed: { type: "boolean" }, provenance: { type: "object" } }), apply(e, t) {
                if (t.type !== "rig.regenerate")
                    throw new RangeError("Command type mismatch");
                return Gc(e, t);
            }, parse(e) {
                if (ge(e, ["type", "generated", "seed", "provenance"]), !dn(e.generated) || typeof e.seed != "boolean")
                    throw new RangeError("Expected generated rig and seed flag");
                const t = e.generated;
                if (zh(t), e.provenance !== void 0 && !dn(e.provenance))
                    throw new RangeError("Expected provenance object");
                return { type: "rig.regenerate", generated: structuredClone(t), seed: e.seed, ...e.provenance ? { provenance: structuredClone(e.provenance) } : {} };
            } }];
    function Gc(e, t) { const n = kf(e, t.generated, t.seed, t.provenance); return { ...n.document, authoring: { ...n.document.authoring, regeneration: { ...n.document.authoring.regeneration, issues: n.issues } } }; }
    const Hr = Math.fround;
    function Xc(e, t) {
        const n = Object.fromEntries(e.parameters.map(M => [M.id, M.defaultValue])), a = M => sa(fr(M.axes), M.forms.map(R => new Float32Array(R)), n) ?? new Float32Array(M.forms[0]), i = a(t), s = (M, R) => {
            let q = t.parentId;
            const S = new Set;
            for (; q !== null;) {
                if (S.has(q) || S.size >= 32)
                    throw new RangeError("Swing parent hierarchy budget");
                S.add(q);
                const F = e.authoring?.warps?.find(we => we.id === q);
                if (!F)
                    throw new RangeError("Missing swing parent");
                const [B, ne, Y, ce] = F.bounds, Q = (M - B) / Y, he = (R - ne) / ce, ve = a(F), J = new Float32Array(2);
                qh(ve, F.cols, F.rows, F.bilinear, Q, he, J, 0) || Th(ve, F.cols, F.rows, Q, he, J, 0), M = J[0], R = J[1], q = F.parentId;
            }
            return [Hr(M), Hr(R)];
        }, l = i.filter((M, R) => R % 2 === 0), o = i.filter((M, R) => R % 2 === 1), c = Hr(Hr(Math.min(...l) + Math.max(...l)) / 2), u = Hr(Hr(Math.min(...o) + Math.max(...o)) / 2), _ = Math.max(Hr(Math.max(...l) - Math.min(...l)), Hr(Math.max(...o) - Math.min(...o))), p = Hr(Math.max(1, Hr(_ * Hr(.01)))), v = s(c, u), d = s(Hr(c + p), u), g = s(c, Hr(u + p)), k = M => Math.max(Hr(1e-6), Hr(Math.hypot(Hr(M[0] - v[0]), Hr(M[1] - v[1])) / p)), y = t.parentId === null ? [1, 1] : [k(d), k(g)], j = (M, R) => (M * (t.cols + 1) + R) * 2, b = (M, R) => s(Hr(Hr(i[M] + i[R]) * .5), Hr(Hr(i[M + 1] + i[R + 1]) * .5)), E = [["TOP", b(j(0, 0), j(0, t.cols))], ["BOTTOM", b(j(t.rows, 0), j(t.rows, t.cols))], ["LEFT", b(j(0, 0), j(t.rows, 0))], ["RIGHT", b(j(0, t.cols), j(t.rows, t.cols))]];
        return E.sort((M, R) => M[1][1] - R[1][1] || Math.abs(Hr(M[1][0] - v[0])) - Math.abs(Hr(R[1][0] - v[0]))), { rest: i, scale: y, fulcrum: E[0][0], height: Hr(Math.hypot(E.find(M => M[0] === "BOTTOM")[1][0] - E.find(M => M[0] === "TOP")[1][0], E.find(M => M[0] === "BOTTOM")[1][1] - E.find(M => M[0] === "TOP")[1][1])), width: Hr(Math.hypot(E.find(M => M[0] === "RIGHT")[1][0] - E.find(M => M[0] === "LEFT")[1][0], E.find(M => M[0] === "RIGHT")[1][1] - E.find(M => M[0] === "LEFT")[1][1])) };
    }
    function Nl(e) {
        const t = e.authoring?.swings;
        return !e.authoring || !t?.some(n => n.swingAuthor) ? e : { ...e, authoring: { ...e.authoring, swingAuthors: e.authoring.swingAuthors?.map(n => ({ ...n, motions: n.motions.map(a => { const i = t.find(s => a.generatedIds.includes(s.id)); return i?.swingAuthor ? { ...a, config: i.swingAuthor } : a; }) })), swings: t.map(n => {
                    if (!n.swingAuthor)
                        return n;
                    const a = e.authoring?.warps?.find(o => o.id === n.warpId);
                    if (!a)
                        throw new RangeError("Missing authored swing warp");
                    const i = Xc(e, a), s = { ...n.swingAuthor, fulcrum: n.swingAuthor.fulcrum === "AUTO" ? i.fulcrum : n.swingAuthor.fulcrum }, l = n.swingNative?.parameterIds ?? [n.parameterId];
                    if (l.length !== s.segments)
                        throw new RangeError("Swing segment parameter count");
                    return { ...n, swingNative: { shape: s, parameterIds: l, scale: i.scale } };
                }) } };
    }
    const _p = oe({ id: pe, parentId: { anyOf: [{ type: "null" }, pe] }, meshIds: { type: "array", items: pe, minItems: 1, maxItems: 256 }, bounds: { type: "array", items: _t, minItems: 4, maxItems: 4 }, cols: { type: "integer", minimum: 1, maximum: 32 }, rows: { type: "integer", minimum: 1, maximum: 32 }, bilinear: { type: "boolean" }, axes: { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", items: _t, minItems: 1, maxItems: 256 } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: { type: "array", items: _t } } }), pp = oe({ id: pe, meshA: pe, meshB: pe, intensity: { type: "number", minimum: 0, maximum: 1 }, pairs: { type: "array", minItems: 1, maxItems: 65536, items: oe({ a: { type: "integer", minimum: 0 }, b: { type: "integer", minimum: 0 }, weightA: { type: "number", minimum: 0, maximum: 1 }, weightB: { type: "number", minimum: 0, maximum: 1 } }) } }), Uc = { version: { const: 1 }, kind: { enum: ["LATERAL", "VERTICAL"] }, fulcrum: { enum: ["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"] }, flip: { type: "boolean" }, magnitude: { type: "number", minimum: 0, maximum: 1 }, lift: { type: "number", minimum: 0, maximum: 1 }, softness: { type: "number", minimum: 0, maximum: 1 }, zoom: { type: "number", minimum: 0, maximum: 1 }, segments: { type: "integer", minimum: 1, maximum: 3 }, parallel: { type: "number", minimum: 0, maximum: 1 }, placement: oe({ tilt: { type: "number", minimum: -75, maximum: 75 }, x: { type: "number", minimum: -1, maximum: 1 }, y: { type: "number", minimum: -1, maximum: 1 } }) }, Wc = oe({ id: pe, warpId: pe, parameterId: pe, amplitude: { type: "number", minimum: -10, maximum: 10 }, axis: { enum: ["x", "y"] }, swingAuthor: oe(Uc), swingNative: oe({ shape: oe({ ...Uc, fulcrum: { enum: ["TOP", "BOTTOM", "LEFT", "RIGHT"] } }), parameterIds: { type: "array", items: pe, minItems: 1, maxItems: 3 }, scale: { type: "array", items: { type: "number", exclusiveMinimum: 0 }, minItems: 2, maxItems: 2 } }) }, ["id", "warpId", "parameterId", "amplitude", "axis"]), mp = oe({ id: pe, name: pe, parameters: { type: "object", maxProperties: 256, additionalProperties: _t } }), $f = [["warp", "warps", _p], ["glue", "glues", pp], ["swing", "swings", Wc], ["preset", "modelPresets", mp]].flatMap(([e, t, n]) => [{ type: `${e}.put`, schema: oe({ type: { const: `${e}.put` }, value: n }), parse(a) {
                if (ge(a, ["type", "value"]), !dn(a.value))
                    throw new RangeError("Expected deformation value");
                return { type: "deformation.put", kind: e, value: structuredClone(a.value) };
            }, apply(a, i) {
                if (i.type !== "deformation.put" || i.kind !== e)
                    throw new RangeError("Command mismatch");
                const s = a.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, l = s[t] ?? [];
                let o = Nl({ ...a, authoring: { ...s, [t]: l.some(c => c.id === i.value.id) ? l.map(c => c.id === i.value.id ? i.value : c) : [...l, i.value] } });
                if (e === "swing") {
                    const c = o.authoring.swings.find(d => d.id === i.value.id), u = c.swingNative?.parameterIds ?? [c.parameterId];
                    if (o.authoring.swings.some(d => d.id !== c.id && !(c.authorGroup && d.authorGroup === c.authorGroup) && (d.swingNative?.parameterIds ?? [d.parameterId]).some(g => u.includes(g))))
                        throw new RangeError("Another swing already drives these parameters");
                    const _ = [...o.parameters];
                    for (const d of u) {
                        const g = _.find(k => k.id === d);
                        if (g?.kind === "blend_shape")
                            throw new RangeError("Swing requires normal parameters");
                        g || _.push({ id: d, name: d, min: -1, max: 1, defaultValue: 0 });
                    }
                    const p = s.swings?.find(d => d.id === c.id), v = new Set([...u, ...p?.swingNative?.parameterIds ?? (p ? [p.parameterId] : [])]);
                    o = { ...o, parameters: _, ...o.rigPhysics ? { rigPhysics: { ...o.rigPhysics, groups: o.rigPhysics.groups.filter(d => d.id !== `PhysicsSwing_${c.id}` && !d.outputs.some(g => v.has(g.parameter))) } } : {} };
                }
                return Oh(o), o;
            } }, { type: `${e}.remove`, schema: oe({ type: { const: `${e}.remove` }, id: pe }), parse(a) { return ge(a, ["type", "id"]), { type: "deformation.remove", kind: e, id: ke(a.id) }; }, apply(a, i) {
                if (i.type !== "deformation.remove" || i.kind !== e)
                    throw new RangeError("Command mismatch");
                const s = a.authoring;
                if (e === "swing" && s?.swings?.some(o => o.authorGroup === i.id)) {
                    const o = s.swings.filter(u => u.authorGroup === i.id), c = new Set(o.flatMap(u => u.swingNative?.parameterIds ?? [u.parameterId]));
                    return { ...a, rigPhysics: a.rigPhysics ? { ...a.rigPhysics, groups: a.rigPhysics.groups.filter(u => !u.outputs.some(_ => c.has(_.parameter))) } : void 0, authoring: { ...s, swings: s.swings.filter(u => u.authorGroup !== i.id), swingAuthors: s.swingAuthors?.filter(u => u.id !== i.id) } };
                }
                if (!s?.[t]?.some(o => o.id === i.id))
                    throw new RangeError("Missing deformation");
                const l = Nl({ ...a, authoring: { ...s, ...e === "swing" ? { swingAuthors: s.swingAuthors?.filter(o => !o.motions.some(c => c.generatedIds.includes(i.id))) } : {}, [t]: s[t].filter(o => o.id !== i.id) } });
                return Oh(l), l;
            } }]);
    function vp(e, t) {
        if (t.type !== "deformation.put" && t.type !== "deformation.remove")
            throw new RangeError("Command mismatch");
        return $f.find(a => a.type === `${t.kind}.${t.type === "deformation.put" ? "put" : "remove"}`).apply(e, t);
    }
    function gp(e, t, n) {
        const a = [], i = o => [(1 - o) ** 3, 3 * (1 - o) ** 2 * o, 3 * (1 - o) * o * o, o ** 3], s = (o, c) => e.anchors[o * (e.columns + 1) + c], l = (o, c, u) => e.handles[`${o}:${c}:${u}`];
        for (let o = 0; o <= t; o++)
            for (let c = 0; c <= n; c++) {
                const u = c / n * e.columns, _ = o / t * e.rows, p = Math.min(e.columns - 1, Math.floor(u)), v = Math.min(e.rows - 1, Math.floor(_)), d = [[s(v, p), l(v, p, "right"), l(v, p + 1, "left"), s(v, p + 1)], [l(v, p, "bottom"), [0, 0], [0, 0], l(v, p + 1, "bottom")], [l(v + 1, p, "top"), [0, 0], [0, 0], l(v + 1, p + 1, "top")], [s(v + 1, p), l(v + 1, p, "right"), l(v + 1, p + 1, "left"), s(v + 1, p + 1)]];
                for (const [y, j, b, E, M, R, q, S] of [[1, 1, 0, 1, 1, 0, 0, 0], [1, 2, 0, 2, 1, 3, 0, 3], [2, 1, 3, 1, 2, 0, 3, 0], [2, 2, 3, 2, 2, 3, 3, 3]])
                    d[y][j] = [0, 1].map(F => d[b][E][F] + d[M][R][F] - d[q][S][F]);
                const g = i(u - p), k = i(_ - v);
                for (let y = 0; y < 2; y++) {
                    let j = 0;
                    for (let b = 0; b < 4; b++)
                        for (let E = 0; E < 4; E++)
                            j += k[b] * g[E] * d[b][E][y];
                    a.push(j);
                }
            }
        if (e.residual) {
            if (e.residual.length !== a.length)
                throw new RangeError("Stale Bezier residual");
            return a.map((o, c) => o + e.residual[c]);
        }
        return a;
    }
    function wp(e) { return JSON.stringify(e); }
    const yp = [{ type: "native_cascade.bezier", schema: oe({ type: { const: "native_cascade.bezier" }, id: pe, cell: { type: "integer", minimum: 0 }, blendId: pe, state: { type: "object" } }, ["type", "id", "cell", "state"]), parse(e) { return ge(e, ["type", "id", "cell", "state", "blendId"]), { type: "native_cascade.bezier", id: ke(e.id), cell: Ae(e.cell), ...e.blendId === void 0 ? {} : { blendId: ke(e.blendId) }, state: structuredClone(e.state) }; }, apply(e, t) {
                if (t.type !== "native_cascade.bezier")
                    throw new RangeError("Wrong command");
                const n = e.authoring?.nativeCascade?.deformers.find(l => l.id === t.id), a = t.state;
                if (!n || n.type !== "warp" || !Number.isInteger(t.cell) || !(t.blendId ? n.blendShapes?.find(l => l.id === t.blendId)?.forms[t.cell] : n.grid.cells[t.cell]) || ![a.rows, a.columns].every(l => Number.isInteger(l) && l >= 1 && l <= 16) || a.anchors.length !== (a.rows + 1) * (a.columns + 1) || [...a.anchors, ...Object.values(a.handles)].some(l => l.length !== 2 || l.some(o => !Number.isFinite(o))))
                    throw new RangeError("Invalid Bezier state");
                const i = gp(a, n.rows, n.columns);
                if (i.some(l => !Number.isFinite(l)))
                    throw new RangeError("Invalid Bezier surface");
                const s = { id: t.id, cell: t.cell, ...t.blendId ? { blendId: t.blendId } : {}, state: structuredClone(a), basis: wp(i) };
                return { ...e, authoring: { ...e.authoring, bezierWarps: [...(e.authoring.bezierWarps ?? []).filter(l => l.id !== t.id || l.cell !== t.cell || l.blendId !== t.blendId), s], nativeCascade: { ...e.authoring.nativeCascade, deformers: e.authoring.nativeCascade.deformers.map(l => l.id !== t.id ? l : { ...l, ...t.blendId ? { blendShapes: l.blendShapes.map(o => o.id !== t.blendId ? o : { ...o, forms: o.forms.map((c, u) => u === t.cell ? { ...c, controlPoints: i } : c) }) } : {}, grid: { ...l.grid, cells: l.grid.cells.map((o, c) => !t.blendId && c === t.cell ? { ...o, form: { ...o.form, controlPoints: i } } : o) } }) } } };
            } }], kp = [{ type: "hierarchy.order", schema: oe({ type: { const: "hierarchy.order" }, id: pe, targetId: pe, domain: { enum: ["parts", "bones", "native", "meshes"] }, position: { enum: ["before", "after"] } }), parse(e) {
                if (ge(e, ["type", "id", "targetId", "domain", "position"]), !["parts", "bones", "native", "meshes"].includes(String(e.domain)) || !["before", "after"].includes(String(e.position)))
                    throw new RangeError("Invalid ordering");
                return { type: "hierarchy.order", id: ke(e.id), targetId: ke(e.targetId), domain: e.domain, position: e.position };
            }, apply(e, t) {
                if (t.type !== "hierarchy.order")
                    throw new RangeError("Command mismatch");
                const n = a => {
                    const i = a.find(c => c.id === t.id), s = a.find(c => c.id === t.targetId);
                    if (!i || !s || i.id === s.id)
                        throw new RangeError("Invalid sibling target");
                    if (i.parentId !== s.parentId)
                        throw new RangeError("Ordering requires siblings; reparent first");
                    const l = a.filter(c => c.id !== i.id), o = l.findIndex(c => c.id === s.id);
                    return l.splice(o + (t.position === "after" ? 1 : 0), 0, i), l;
                };
                if (t.domain === "meshes") {
                    const a = e.authoring?.appearances ?? [];
                    if (a.find(s => s.meshId === t.id)?.partId !== a.find(s => s.meshId === t.targetId)?.partId)
                        throw new RangeError("Different ownership");
                    const i = n(e.meshes);
                    return { ...e, meshes: i };
                }
                if (!e.authoring)
                    throw new RangeError("Missing authoring");
                if (t.domain === "native") {
                    const a = e.authoring.nativeCascade;
                    if (!a)
                        throw new RangeError("Missing native cascade");
                    return { ...e, authoring: { ...e.authoring, nativeCascade: { ...a, deformers: n(a.deformers) } } };
                }
                return { ...e, authoring: { ...e.authoring, [t.domain]: t.domain === "parts" ? n(e.authoring.parts ?? []) : n(e.authoring.bones) } };
            } }];
    function $p(e, t) {
        if (!Number.isFinite(t) || t <= 0 || t > 3600)
            throw new RangeError("Invalid duration");
        if (t >= e.duration)
            return { ...e, duration: t };
        const n = a => {
            if (a.every(p => p.time <= t))
                return a;
            if (a.some(p => Math.abs(p.time - t) < 1e-4))
                return a.filter(p => p.time <= t).map(p => ({ ...p }));
            const i = a.findIndex(p => p.time > t);
            if (i <= 0)
                return a.length ? [{ ...a[0], time: t }] : [];
            const s = a[i - 1], l = a[i], o = l.time - s.time, c = (t - s.time) / o;
            let u = { ...s }, _ = { ...l, time: t, interpolation: s.interpolation };
            if (s.interpolation !== "bezier")
                _.value = s.interpolation === "stepped" ? s.value : s.interpolation === "inverse-stepped" ? l.value : s.value + (l.value - s.value) * c;
            else {
                const p = [s.time, s.value], v = [s.time + s.outHandle[0] * o, s.value + s.outHandle[1]], d = [l.time - l.inHandle[0] * o, l.value + l.inHandle[1]], g = [l.time, l.value], k = Y => (1 - Y) ** 3 * p[0] + 3 * (1 - Y) ** 2 * Y * v[0] + 3 * (1 - Y) * Y * Y * d[0] + Y ** 3 * g[0];
                let y = 0, j = 1;
                for (let Y = 0; Y < 28; Y++) {
                    const ce = (y + j) / 2;
                    k(ce) < t ? y = ce : j = ce;
                }
                const b = (y + j) / 2, E = (Y, ce) => Y.map((Q, he) => Q + (ce[he] - Q) * b), M = E(p, v), R = E(v, d), q = E(d, g), S = E(M, R), F = E(R, q), B = E(S, F), ne = Math.max(1e-4, t - s.time);
                u = { ...s, outHandle: [Math.max(0, Math.min(1, (M[0] - s.time) / ne)), M[1] - s.value] }, _ = { ..._, value: B[1], inHandle: [Math.max(0, Math.min(1, (t - S[0]) / ne)), S[1] - B[1]], outHandle: [1 / 3, 0] };
            }
            return [...a.slice(0, i - 1), u, _];
        };
        return { ...e, duration: t, events: e.events?.filter(a => a.time <= t), curves: e.curves.map(a => ({ ...a, keys: n(a.keys) })) };
    }
    const ws = 1e-4;
    function xf(e) {
        const t = [];
        for (const n of [...e].sort((a, i) => a.time - i.time))
            t.length && Math.abs(t.at(-1).time - n.time) < ws ? t[t.length - 1] = n : t.push(n);
        return t;
    }
    function Dh(e, t) {
        if (t.action === "duration")
            return $p(e, t.duration);
        if (t.action === "pose" || t.action === "autoKey") {
            let s = e;
            const l = Math.max(0, Math.min(e.duration, t.time));
            for (const [o, c] of Object.entries(t.values)) {
                if (!Number.isFinite(c))
                    continue;
                const u = s.curves.find(p => p.parameterId === o);
                t.action === "autoKey" && l > ws && !u?.keys.some(p => p.time <= ws) && (s = Dh(s, { action: "set", parameterId: o, key: Kc(0, t.initialValues?.[o] ?? 0) }));
                const _ = u?.keys.find(p => Math.abs(p.time - l) < ws);
                s = Dh(s, { action: "set", parameterId: o, key: _ ? { ..._, value: c } : Kc(t.action === "autoKey" && !u && l <= ws ? 0 : l, c) });
            }
            return s;
        }
        if (t.action === "paste")
            return t.keys.length ? t.keys.reduce((s, { parameterId: l, key: o }) => Dh(s, { action: "set", parameterId: l, key: { ...o, time: Math.max(0, Math.min(e.duration, t.at + o.time)), value: o.value + t.valueOffset } }), e) : e;
        if (t.action === "simplify")
            return { ...e, curves: e.curves.map(s => {
                    if (!t.parameterIds.includes(s.parameterId) || s.keys.length <= 2)
                        return s;
                    const l = [];
                    for (let o = 0; o < s.keys.length; o++) {
                        const c = s.keys[o], u = s.keys[o + 1], _ = l.at(-1);
                        if (u && _ && c.interpolation === "linear" && _.interpolation === "linear") {
                            const p = _.value + (u.value - _.value) * (c.time - _.time) / Math.max(ws, u.time - _.time);
                            if (Math.abs(c.value - p) <= t.tolerance)
                                continue;
                        }
                        l.push(c);
                    }
                    return { ...s, keys: l };
                }) };
        if (t.action === "set") {
            if (t.key.time < 0 || t.key.time > e.duration)
                throw new RangeError("Key outside motion duration");
            const s = e.curves.find(o => o.parameterId === t.parameterId), l = { ...s ?? { parameterId: t.parameterId }, keys: xf([...s?.keys ?? [], structuredClone(t.key)]) };
            return { ...e, curves: s ? e.curves.map(o => o === s ? l : o) : [...e.curves, l] };
        }
        const n = (s, l) => t.selection.some(o => o.parameterId === s && Math.abs(o.time - l.time) < ws);
        if (!t.selection.length || t.selection.some(s => !e.curves.some(l => l.parameterId === s.parameterId && l.keys.some(o => Math.abs(o.time - s.time) < ws))))
            throw new RangeError("Motion key selection not found");
        if (t.action === "scale")
            return { ...e, curves: e.curves.map(s => ({ ...s, keys: xf(s.keys.map(l => n(s.parameterId, l) ? { ...l, time: Math.max(0, Math.min(e.duration, t.anchorTime + (l.time - t.anchorTime) * Math.max(.001, t.timeScale))), value: t.anchorValue + (l.value - t.anchorValue) * Math.max(.001, t.valueScale) } : l)) })) };
        const a = e.curves.flatMap(s => s.keys.filter(l => n(s.parameterId, l))), i = t.action === "move" ? Math.max(-Math.min(...a.map(s => s.time)), Math.min(e.duration - Math.max(...a.map(s => s.time)), t.deltaTime)) : 0;
        return { ...e, curves: e.curves.map(s => {
                const l = s.keys.filter(c => n(s.parameterId, c));
                if (!l.length)
                    return s;
                if (t.action === "delete")
                    return { ...s, keys: s.keys.filter(c => !n(s.parameterId, c)) };
                if (t.action === "interpolation")
                    return { ...s, keys: s.keys.map(c => n(s.parameterId, c) ? { ...c, interpolation: t.interpolation } : c) };
                const o = l.map(c => { let u = Math.max(0, Math.min(e.duration, c.time + i)); return t.snap > 0 && (u = Math.max(0, Math.min(e.duration, Math.floor(u / t.snap + .5) * t.snap))), { ...c, time: u, value: c.value + t.deltaValue }; });
                return { ...s, keys: xf([...s.keys.filter(c => !n(s.parameterId, c)), ...o]) };
            }).filter(s => s.keys.length) };
    }
    function Kc(e, t) { return { time: e, value: t, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }; }
    const Bh = { enum: ["linear", "stepped", "inverse-stepped", "bezier"] }, Hh = { type: "array", items: _t, minItems: 2, maxItems: 2 }, Yh = { type: "array", minItems: 1, maxItems: 4096, items: oe({ parameterId: pe, time: _t }) }, Jc = [{ type: "motion.keys", schema: oe({ type: { const: "motion.keys" }, motionId: pe, edit: { oneOf: [oe({ action: { const: "duration" }, duration: _t }), ...["pose", "autoKey"].map(e => oe({ action: { const: e }, values: { type: "object", additionalProperties: _t }, initialValues: { type: "object", additionalProperties: _t }, time: _t }, ["action", "values", "time"])), oe({ action: { const: "scale" }, selection: Yh, anchorTime: _t, anchorValue: _t, timeScale: _t, valueScale: _t }), oe({ action: { const: "paste" }, keys: { type: "array", maxItems: 4096, items: oe({ parameterId: pe, key: oe({ time: _t, value: _t, interpolation: Bh, outHandle: Hh, inHandle: Hh }) }) }, at: _t, valueOffset: _t }, ["action", "keys", "at"]), oe({ action: { const: "simplify" }, parameterIds: { type: "array", items: pe }, tolerance: { type: "number", minimum: 0 } }), oe({ action: { const: "set" }, parameterId: pe, key: oe({ time: _t, value: _t, interpolation: Bh, outHandle: Hh, inHandle: Hh }) }), oe({ action: { const: "move" }, selection: Yh, deltaTime: _t, deltaValue: _t, snap: { type: "number", minimum: 0 } }), oe({ action: { const: "delete" }, selection: Yh }), oe({ action: { const: "interpolation" }, selection: Yh, interpolation: Bh })] } }), parse(e) {
                if (ge(e, ["type", "motionId", "edit"]), !dn(e.edit))
                    throw new RangeError("Expected motion key edit");
                const t = e.edit, n = ke(t.action), a = s => {
                    if (!Bh.enum.includes(s))
                        throw new RangeError("Invalid motion interpolation");
                    return s;
                };
                let i;
                if (n === "duration")
                    ge(t, ["action", "duration"]), i = { action: n, duration: Ae(t.duration) };
                else if (n === "pose" || n === "autoKey") {
                    ge(t, ["action", "values", "initialValues", "time"]);
                    const s = l => {
                        if (!dn(l))
                            throw new RangeError("Expected parameter values");
                        return Object.fromEntries(Object.entries(l).map(([o, c]) => [ke(o), Ae(c)]));
                    };
                    i = { action: n, values: s(t.values), ...t.initialValues === void 0 ? {} : { initialValues: s(t.initialValues) }, time: Ae(t.time) };
                }
                else if (n === "simplify") {
                    if (ge(t, ["action", "parameterIds", "tolerance"]), !Array.isArray(t.parameterIds))
                        throw new RangeError("Expected tracks");
                    const s = Ae(t.tolerance);
                    if (s < 0)
                        throw new RangeError("Negative tolerance");
                    i = { action: n, parameterIds: t.parameterIds.map(ke), tolerance: s };
                }
                else if (n === "paste") {
                    if (ge(t, ["action", "keys", "at", "valueOffset"]), !Array.isArray(t.keys) || t.keys.length > 4096)
                        throw new RangeError("Invalid clipboard");
                    i = { action: n, at: Ae(t.at), valueOffset: t.valueOffset === void 0 ? 0 : Ae(t.valueOffset), keys: t.keys.map(s => {
                            ge(s, ["parameterId", "key"]);
                            const l = Jc[0].parse({ type: "motion.keys", motionId: e.motionId, edit: { action: "set", parameterId: s.parameterId, key: s.key } });
                            if (l.type !== "motion.keys" || l.edit.action !== "set")
                                throw new RangeError("Invalid pasted key");
                            return { parameterId: l.edit.parameterId, key: l.edit.key };
                        }) };
                }
                else if (n === "set") {
                    if (ge(t, ["action", "parameterId", "key"]), !dn(t.key))
                        throw new RangeError("Expected key");
                    ge(t.key, ["time", "value", "interpolation", "outHandle", "inHandle"]);
                    const s = l => {
                        if (!Array.isArray(l) || l.length !== 2)
                            throw new RangeError("Expected key handle");
                        return [Ae(l[0]), Ae(l[1])];
                    };
                    i = { action: "set", parameterId: ke(t.parameterId), key: { time: Ae(t.key.time), value: Ae(t.key.value), interpolation: a(t.key.interpolation), outHandle: s(t.key.outHandle), inHandle: s(t.key.inHandle) } };
                }
                else {
                    if (!["move", "delete", "interpolation", "scale"].includes(n))
                        throw new RangeError("Unknown motion key action");
                    if (ge(t, ["action", "selection", ...n === "move" ? ["deltaTime", "deltaValue", "snap"] : n === "scale" ? ["anchorTime", "anchorValue", "timeScale", "valueScale"] : n === "interpolation" ? ["interpolation"] : []]), !Array.isArray(t.selection) || !t.selection.length || t.selection.length > 4096)
                        throw new RangeError("Invalid key selection");
                    const s = t.selection.map(l => (ge(l, ["parameterId", "time"]), { parameterId: ke(l.parameterId), time: Ae(l.time) }));
                    if (n === "move") {
                        const l = Ae(t.snap);
                        if (l < 0)
                            throw new RangeError("Invalid key snap");
                        i = { action: "move", selection: s, deltaTime: Ae(t.deltaTime), deltaValue: Ae(t.deltaValue), snap: l };
                    }
                    else
                        n === "scale" ? i = { action: n, selection: s, anchorTime: Ae(t.anchorTime), anchorValue: Ae(t.anchorValue), timeScale: Ae(t.timeScale), valueScale: Ae(t.valueScale) } : n === "delete" ? i = { action: "delete", selection: s } : i = { action: "interpolation", selection: s, interpolation: a(t.interpolation) };
                }
                return { type: "motion.keys", motionId: ke(e.motionId), edit: i };
            }, apply(e, t) {
                if (t.type !== "motion.keys")
                    throw new RangeError("Command type mismatch");
                const n = e.authoring?.motions?.find(s => s.id === t.motionId);
                if (!n)
                    throw new RangeError("Motion not found");
                if ((t.edit.action === "duration" ? [] : t.edit.action === "set" ? [t.edit.parameterId] : t.edit.action === "pose" || t.edit.action === "autoKey" ? Object.keys(t.edit.values) : t.edit.action === "paste" ? t.edit.keys.map(s => s.parameterId) : t.edit.action === "simplify" ? t.edit.parameterIds : t.edit.selection.map(s => s.parameterId)).some(s => !e.parameters.some(l => l.id === s)))
                    throw new RangeError("Unknown motion parameter");
                let i = Dh(n, t.edit);
                return t.edit.action === "move" && (i = { ...i, curves: i.curves.map(s => { const l = e.parameters.find(o => o.id === s.parameterId); return { ...s, keys: s.keys.map(o => ({ ...o, value: Math.max(l.min, Math.min(l.max, o.value)) })) }; }) }), { ...e, authoring: { ...e.authoring, motions: e.authoring.motions.map(s => s === n ? i : s) } };
            } }], xp = [{ type: "skeleton.calibration", schema: oe({ type: { const: "skeleton.calibration" }, calibration: { anyOf: [{ type: "object" }, { type: "null" }] } }), parse(e) { return ge(e, ["type", "calibration"]), e.calibration !== null && af(e.calibration), { type: "skeleton.calibration", calibration: structuredClone(e.calibration) }; }, apply(e, t) {
                if (t.type !== "skeleton.calibration")
                    throw new RangeError("Command mismatch");
                const n = { ...e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] } };
                return t.calibration === null ? delete n.skeletonCalibration : (af(t.calibration), n.skeletonCalibration = structuredClone(t.calibration)), { ...e, authoring: n };
            } }, { type: "skeleton.enabled", schema: oe({ type: { const: "skeleton.enabled" }, enabled: { type: "boolean" } }), parse(e) {
                if (ge(e, ["type", "enabled"]), typeof e.enabled != "boolean")
                    throw new RangeError("Expected enabled flag");
                return { type: "skeleton.enabled", enabled: e.enabled };
            }, apply(e, t) {
                if (t.type !== "skeleton.enabled" || !e.authoring)
                    throw new RangeError("Missing skeleton");
                return { ...e, authoring: { ...e.authoring, skeletonEnabled: t.enabled } };
            } }], bp = [{ type: "rig_physics.put", schema: oe({ type: { const: "rig_physics.put" }, physics: { type: "object" } }), parse(e) {
                if (ge(e, ["type", "physics"]), !dn(e.physics))
                    throw new RangeError("Expected physics configuration");
                return { type: "rig_physics.put", physics: structuredClone(e.physics) };
            }, apply(e, t) {
                if (t.type !== "rig_physics.put")
                    throw new RangeError("Command mismatch");
                const n = { ...e, rigPhysics: structuredClone(t.physics) };
                return bc(n), n;
            } }];
    function Ip(e, t) {
        if (!t.targets.length || !t.motions.length)
            throw new RangeError("Empty swing author request");
        if (t.targets.length > 128 || t.motions.length > 2)
            throw new RangeError("Swing author request budget exceeded");
        if (new Set(t.targets).size !== t.targets.length)
            throw new RangeError("Duplicate swing target");
        if (new Set(t.motions.map(b => b.shape.kind)).size !== t.motions.length)
            throw new RangeError("Duplicate swing direction");
        const n = [...e.authoring?.warps ?? []], a = [...e.meshes], i = new Map, s = new Map;
        for (const b of t.targets) {
            const E = a.find(M => M.id === b);
            if (E) {
                const M = s.get(E.parentId) ?? [];
                M.includes(b) || M.push(b), s.set(E.parentId, M);
            }
            else if (n.some(M => M.id === b))
                i.set(b, b);
            else
                throw new RangeError(`Missing swing target ${b}`);
        }
        for (const [b, E] of s) {
            let M = 1;
            for (; [...n, ...a, ...e.rotations].some(he => he.id === `SwingWarp_${t.id}_${M}`);)
                M++;
            const R = `SwingWarp_${t.id}_${M}`, q = E.flatMap(he => Array.from((() => { const ve = a.find(J => J.id === he); return sa(ve.grid, ve.forms, Object.fromEntries(e.parameters.map(J => [J.id, J.defaultValue]))) ?? ve.forms[0]; })())), S = q.filter((he, ve) => ve % 2 === 0), F = q.filter((he, ve) => ve % 2 === 1), B = Math.min(...S), ne = Math.min(...F), Y = Math.max(...S) - B, ce = Math.max(...F) - ne;
            if (!(Y > 0 && ce > 0))
                throw new RangeError("Degenerate swing bounds");
            const Q = [];
            for (let he = 0; he <= 2; he++)
                for (let ve = 0; ve <= 2; ve++)
                    Q.push(ve / 2, he / 2);
            n.push({ id: R, parentId: b, meshIds: E, bounds: [B, ne, Y, ce], cols: 2, rows: 2, bilinear: !1, axes: [], forms: [Q] });
            for (const he of E) {
                const ve = a.findIndex(J => J.id === he);
                a[ve] = { ...a[ve], parentId: R };
            }
            for (const he of E)
                i.set(he, R);
        }
        const l = t.name.replace(/[^a-zA-Z0-9_]/g, "") || "Swing", o = new Set((e.authoring?.swings ?? []).filter(b => b.id.startsWith(`${t.id}/`)).flatMap(b => b.swingNative?.parameterIds ?? [b.parameterId])), c = b => t.motions.map(E => Array.from({ length: E.shape.segments }, (M, R) => `ParamSwing${b}${t.motions.length > 1 ? E.shape.kind === "LATERAL" ? "_X" : "_Y" : ""}${E.shape.segments > 1 ? `_${R + 1}` : ""}`));
        let u = 1, _ = c(l);
        for (; _.flat().some(b => e.parameters.some(E => E.id === b) && !o.has(b));)
            _ = c(`${l}${++u}`);
        const p = [...new Set(t.targets.map(b => i.get(b)))];
        let v = { ...e, meshes: a, authoring: { ...e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, warps: n, swingAuthors: (e.authoring?.swingAuthors ?? []).filter(b => b.id !== t.id), swings: (e.authoring?.swings ?? []).filter(b => !b.id.startsWith(`${t.id}/`)) } };
        const d = $f.find(b => b.type === "swing.put");
        t.motions.forEach((b, E) => { const M = b.parameterIds ?? _[E]; p.forEach((R, q) => { const S = { id: `${t.id}/${E}/${q}`, authorGroup: t.id, warpId: R, parameterId: M[0], amplitude: 0, axis: b.shape.kind === "LATERAL" ? "x" : "y", swingAuthor: b.shape, swingNative: { shape: { ...b.shape, fulcrum: b.shape.fulcrum === "AUTO" ? "TOP" : b.shape.fulcrum }, parameterIds: M, scale: [1, 1] } }; v = d.apply(v, { type: "deformation.put", kind: "swing", value: { ...S } }); }); });
        const g = e.authoring?.swingAuthors?.find(b => b.id === t.id), k = (e.authoring?.swings ?? []).filter(b => b.authorGroup === t.id).map(b => b.id), y = v.authoring.swings.filter(b => b.authorGroup === t.id), j = y.map(b => b.id);
        return { ...v, authoring: { ...v.authoring, swingAuthors: [...(e.authoring?.swingAuthors ?? []).filter(b => b.id !== t.id), { id: t.id, name: t.name, targets: [...t.targets], motions: t.motions.map((b, E) => ({ config: structuredClone(b.shape), parameterIds: [...y.find(M => M.id.startsWith(`${t.id}/${E}/`)).swingNative.parameterIds], generatedIds: y.filter(M => M.id.startsWith(`${t.id}/${E}/`)).map(M => M.id) })), journal: [...g?.journal ?? [], { added: j.filter(b => !k.includes(b)), removed: k.filter(b => !j.includes(b)) }] }] } };
    }
    const Ep = [{ type: "swing.author", schema: oe({ type: { const: "swing.author" }, id: pe, name: pe, targets: { type: "array", items: pe, minItems: 1 }, motions: { type: "array", minItems: 1, items: oe({ shape: Wc.properties.swingAuthor, parameterIds: { type: "array", items: pe } }, ["shape"]) } }), parse(e) { return ge(e, ["type", "id", "name", "targets", "motions"]), ke(e.id), ke(e.name), e; }, apply(e, t) { return Ip(e, t); } }];
    function Zc(e, t, n, a, i, s = e, l = 1, o = 1) {
        if (a.version !== 1 || e.length !== (t + 1) * (n + 1) * 2 || i.length !== a.segments || s.length % 2 || l <= 0 || o <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (i.every(Pt => Pt === 0))
            return [...s];
        const c = (Pt, Dt) => [e[(Pt * (n + 1) + Dt) * 2] * l, e[(Pt * (n + 1) + Dt) * 2 + 1] * o], u = (Pt, Dt) => [(Pt[0] + Dt[0]) / 2, (Pt[1] + Dt[1]) / 2], _ = u(c(0, 0), c(0, n)), p = u(c(t, 0), c(t, n)), v = u(c(0, 0), c(t, 0)), d = u(c(0, n), c(t, n)), g = a.fulcrum === "TOP" || a.fulcrum === "BOTTOM", [k, y] = a.fulcrum === "TOP" ? [_, p] : a.fulcrum === "BOTTOM" ? [p, _] : a.fulcrum === "LEFT" ? [v, d] : [d, v], j = y[0] - k[0], b = y[1] - k[1], E = Math.max(1e-4, Math.hypot(j, b)), M = g ? d[0] - v[0] : p[0] - _[0], R = g ? d[1] - v[1] : p[1] - _[1], q = -b * M + j * R < 0 ? -1 : 1, S = a.placement.tilt * Math.PI / 180, F = j / E * Math.cos(S) - q * b / E * Math.sin(S), B = b / E * Math.cos(S) + q * j / E * Math.sin(S), ne = a.kind === "LATERAL" ? d[0] - v[0] : p[0] - _[0], Y = a.kind === "LATERAL" ? d[1] - v[1] : p[1] - _[1], ce = -B * ne + F * Y < 0 ? -1 : 1, Q = -B * ce, he = F * ce, ve = Math.max(1e-4, g ? Math.hypot(d[0] - v[0], d[1] - v[1]) : Math.hypot(p[0] - _[0], p[1] - _[1])), J = k[0] + j * a.placement.x - q * b / E * ve * a.placement.y, we = k[1] + b * a.placement.x + q * j / E * ve * a.placement.y, ae = a.segments, W = 1 + 3 * a.softness, Re = (Pt, Dt) => Math.max(0, Math.min(1, (Pt - Dt / ae) * ae)) ** W, qe = Pt => i.reduce((Dt, rn, ba) => Dt + rn * (a.flip ? -1 : 1) * Re(Pt, ba), 0) / ae, De = Pt => {
            let Dt = 0;
            for (let rn = 0; rn < 128; rn++) {
                let ba = 0;
                for (let Rt = 0; Rt < ae; Rt++)
                    ba += Re((rn + .5) / 128, Rt) / ae;
                Dt += Math.sin(Pt * ba);
            }
            return Dt / 128;
        };
        let mt = 0, Nt = 0, Lt = 0, $t = 0;
        if (a.magnitude > 0)
            for (let Pt = 0; Pt <= 3.2; Pt += .02) {
                const Dt = De(Pt);
                if (Dt >= a.magnitude) {
                    Nt = Pt;
                    break;
                }
                Dt > $t && ($t = Dt, Lt = Pt), mt = Pt;
            }
        if (Nt)
            for (let Pt = 0; Pt < 24; Pt++) {
                const Dt = (mt + Nt) / 2;
                De(Dt) < a.magnitude ? mt = Dt : Nt = Dt;
            }
        const Fr = Nt ? (mt + Nt) / 2 : Lt, vt = [], Qe = [];
        let Wt = 1;
        for (let Pt = 0; Pt < s.length; Pt += 2) {
            const Dt = s[Pt] * l - J, rn = s[Pt + 1] * o - we;
            vt.push(Dt * F + rn * B), Qe.push(Dt * Q + rn * he), Wt = Math.max(Wt, vt.at(-1) / E);
        }
        const In = Wt / 256, kr = [0], Sn = [0], la = [];
        for (let Pt = 0; Pt <= 256; Pt++)
            la.push(Fr * qe(Pt * In));
        for (let Pt = 1; Pt <= 256; Pt++) {
            const Dt = Fr * qe((Pt - .5) * In);
            kr.push(kr[Pt - 1] + In * Math.cos(Dt)), Sn.push(Sn[Pt - 1] + In * Math.sin(Dt));
        }
        const yr = a.kind === "LATERAL" ? g : !g, _r = F * ne + B * Y < 0 ? -1 : 1, ri = [...s];
        return vt.forEach((Pt, Dt) => {
            const rn = Pt / E;
            if (rn <= 0)
                return;
            let ba, Rt;
            if (yr) {
                const ha = Math.min(256, rn / In), qn = Math.min(255, Math.floor(ha)), Ia = ha - qn, po = (la[qn] + (la[qn + 1] - la[qn]) * Ia) * (1 - a.parallel), Yi = qe(rn), pn = Qe[Dt] * (1 + a.zoom * Math.abs(Yi));
                ba = (kr[qn] + (kr[qn + 1] - kr[qn]) * Ia) * E - pn * Math.sin(po) - a.lift * E * Yi * Yi, Rt = (Sn[qn] + (Sn[qn + 1] - Sn[qn]) * Ia) * E + pn * Math.cos(po);
            }
            else {
                const ha = .00390625, qn = Math.max(0, rn - ha), Ia = _r * a.magnitude * (qe(rn + ha) - qe(qn)) / (rn + ha - qn);
                ba = Pt + _r * a.magnitude * qe(rn) * E, Rt = Qe[Dt] / Math.sqrt(Math.max(.2, 1 + Ia)) * (1 + a.zoom * Math.abs(qe(rn)));
            }
            ri[Dt * 2] = (J + F * ba + Q * Rt) / l, ri[Dt * 2 + 1] = (we + B * ba + he * Rt) / o;
        }), ri;
    }
    const Mp = { HAIR: [[.22, .04, .6, 0, .7], [.1, 0, .5, .04, .5]], ACCESSORY: [[.3, .06, .1, 0, 0], [.14, 0, .2, 0, 0]], CLOTH: [[.16, .02, .8, .04, .6], [.08, 0, .7, .06, .5]] }, Ap = { HAIR: [.92, .9, 1.3, 1.6, 1.4], ACCESSORY: [.96, .6, 1.8, 1.8, 1.6], CLOTH: [.85, 1.2, .9, 1.3, 1.2] };
    function Rp(e, t) {
        const n = e.authoring, a = n?.swings?.find(M => M.id === t.id);
        if (!n || !a?.swingAuthor)
            throw new RangeError("Missing authored swing");
        const i = a.swingAuthor, s = i.kind === "VERTICAL", [l, o, c, u, _] = Mp[t.preset][s ? 1 : 0], p = { ...i, magnitude: l, lift: o, softness: c, zoom: u, parallel: _ };
        let v = Nl({ ...e, authoring: { ...n, swings: n.swings.map(M => M.id === t.id ? { ...M, swingAuthor: p } : M) } });
        const d = v.authoring.swings.find(M => M.id === t.id), g = d.swingNative.parameterIds;
        if (v.authoring.swings.some(M => M.id !== t.id && !(a.authorGroup && M.authorGroup === a.authorGroup) && (M.swingNative?.parameterIds ?? [M.parameterId]).some(R => g.includes(R))))
            throw new RangeError("Another swing already drives these parameters");
        const k = [...v.parameters];
        for (const M of g) {
            const R = k.find(q => q.id === M);
            if (R?.kind === "blend_shape")
                throw new RangeError("Swing requires normal parameters");
            R || k.push({ id: M, name: M, min: -1, max: 1, defaultValue: 0 });
        }
        const y = `PhysicsSwing_${t.id}`, j = [...(v.rigPhysics?.groups ?? []).filter(M => M.id !== y)], E = (s ? [["ParamAngleY", 60, "x"], ["ParamBodyAngleY", 40, "x"], ["ParamAngleZ", 20, "angle"]] : [["ParamAngleX", 60, "x"], ["ParamAngleZ", 60, "angle"], ["ParamBodyAngleX", 40, "x"], ["ParamBodyAngleZ", 40, "angle"]]).filter(([M]) => k.some(R => R.id === M) && !g.includes(M)).map(([M, R, q]) => ({ parameter: M, weight: R, type: q, reflect: !1 }));
        if (t.physics && E.length) {
            const M = v.authoring.warps.find(Q => Q.id === a.warpId), R = Xc(v, M), q = d.swingNative.shape.fulcrum, S = Math.fround(Math.max(3, Math.min(16, (q === "TOP" || q === "BOTTOM" ? R.height : R.width) / 30))), [F, B, ne, Y, ce] = Ap[t.preset];
            j.push({ id: y, name: t.id, inputs: E, outputs: g.map((Q, he) => ({ parameter: Q, weight: 100, type: "angle", reflect: !1, vertex: he + 1, scale: s ? ce : Y })), segments: g.map(() => ({ length: Math.fround(S / g.length), mobility: F, delay: B, acceleration: ne })), normalization: { positionMin: -10, positionDefault: 0, positionMax: 10, angleMin: -30, angleDefault: 0, angleMax: 30 } });
        }
        return v = { ...v, parameters: k, rigPhysics: { version: 1, fps: v.rigPhysics?.fps ?? null, groups: j } }, St(v), v;
    }
    const jp = [{ type: "swing.preset", schema: oe({ type: { const: "swing.preset" }, id: pe, preset: { enum: ["HAIR", "ACCESSORY", "CLOTH"] }, physics: { type: "boolean" } }), parse(e) {
                if (ge(e, ["type", "id", "preset", "physics"]), !["HAIR", "ACCESSORY", "CLOTH"].includes(String(e.preset)) || typeof e.physics != "boolean")
                    throw new RangeError("Invalid swing preset");
                return { type: "swing.preset", id: ke(e.id), preset: e.preset, physics: e.physics };
            }, apply(e, t) {
                if (t.type !== "swing.preset")
                    throw new RangeError("Command mismatch");
                return Rp(e, t);
            } }];
    function Qc(e, t) {
        const n = e.authoring?.swings?.filter(d => d.authorGroup === t) ?? [];
        if (n.length) {
            let d = { ...e, authoring: { ...e.authoring, swingAuthors: e.authoring?.swingAuthors?.filter(g => g.id !== t) } };
            for (const g of n)
                d = Qc(d, g.id);
            return d;
        }
        const a = e.authoring, i = a?.swings?.find(d => d.id === t);
        if (!a || !i?.swingAuthor || !i.swingNative)
            throw new RangeError("Missing authored swing");
        const s = i.swingNative, l = a.warps?.find(d => d.id === i.warpId);
        if (!l)
            throw new RangeError("Missing swing warp");
        const o = [...l.axes];
        for (const d of s.parameterIds) {
            const g = o.findIndex(y => y.parameterId === d), k = [...new Set([...g < 0 ? [] : o[g].keys, -1, 0, 1])].sort((y, j) => y - j);
            g < 0 ? o.push({ parameterId: d, keys: k }) : o[g] = { parameterId: d, keys: k };
        }
        const c = fr(o);
        if (c.cellCount > 4096)
            throw new RangeError("Swing bake grid budget");
        const u = fr(l.axes), _ = Object.fromEntries(e.parameters.map(d => [d.id, d.defaultValue])), p = Array.from({ length: c.cellCount }, (d, g) => {
            const k = { ..._ };
            let y = g;
            for (const E of o)
                k[E.parameterId] = E.keys[y % E.keys.length], y = Math.floor(y / E.keys.length);
            const j = { ...k };
            for (const E of s.parameterIds)
                j[E] = _[E] ?? 0;
            const b = Array.from(sa(u, l.forms.map(E => new Float32Array(E)), j) ?? new Float32Array(l.forms[0]));
            return Zc(b, l.rows, l.cols, s.shape, s.parameterIds.map(E => k[E] ?? 0), b, ...s.scale).map(Math.fround);
        }), v = { ...e, authoring: { ...a, warps: a.warps.map(d => d.id === l.id ? { ...d, axes: o, forms: p } : d), swings: a.swings.filter(d => d.id !== t), swingAuthors: a.swingAuthors?.filter(d => !d.motions.some(g => g.generatedIds.includes(t))) } };
        return St(v), v;
    }
    const Cp = [{ type: "swing.bake", schema: oe({ type: { const: "swing.bake" }, id: pe }), parse(e) { return ge(e, ["type", "id"]), { type: "swing.bake", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "swing.bake")
                    throw new RangeError("Command mismatch");
                return Qc(e, t.id);
            } }], Np = [{ type: "swing.regenerate", schema: oe({ type: { const: "swing.regenerate" }, id: pe }), parse(e) { return ge(e, ["type", "id"]), { type: "swing.regenerate", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "swing.regenerate")
                    throw new RangeError("Command mismatch");
                if (e.authoring?.swings?.some(s => s.authorGroup === t.id && s.swingAuthor))
                    return Nl(e);
                const n = e.authoring?.swings?.find(s => s.id === t.id);
                if (!n?.swingAuthor)
                    throw new RangeError("Missing authored swing");
                const a = n.swingNative?.parameterIds ?? [n.parameterId];
                if (e.authoring.swings.some(s => s.id !== t.id && !(n.authorGroup && s.authorGroup === n.authorGroup) && (s.swingNative?.parameterIds ?? [s.parameterId]).some(l => a.includes(l))))
                    throw new RangeError("Another swing already drives these parameters");
                const i = Nl(e);
                return St(i), i;
            } }], Yr = Math.fround;
    class zp {
        constructor(t, n, a) {
            if (this.angleDegrees = t, this.pivotX = n, this.pivotY = a, ![t, n, a].every(Number.isFinite))
                throw new RangeError("Head coordinate space requires finite anatomy");
            const i = Yr(Yr(t * Yr(Math.PI)) / 180);
            this.cosine = Yr(Math.cos(i)), this.sine = Yr(Math.sin(i));
        }
        angleDegrees;
        pivotX;
        pivotY;
        cosine;
        sine;
        toAligned(t, n) { const a = Yr(t - this.pivotX), i = Yr(n - this.pivotY); return [Yr(Yr(this.pivotX + Yr(this.cosine * a)) + Yr(this.sine * i)), Yr(Yr(this.pivotY - Yr(this.sine * a)) + Yr(this.cosine * i))]; }
        toCanvas(t, n) { const a = Yr(t - this.pivotX), i = Yr(n - this.pivotY); return [Yr(Yr(this.pivotX + Yr(this.cosine * a)) - Yr(this.sine * i)), Yr(Yr(this.pivotY + Yr(this.sine * a)) + Yr(this.cosine * i))]; }
        boundsToAligned(t) { const n = [[t.left, t.top], [t.right, t.top], [t.right, t.bottom], [t.left, t.bottom]].map(([a, i]) => this.toAligned(a, i)); return { left: Math.min(...n.map(a => a[0])), top: Math.min(...n.map(a => a[1])), right: Math.max(...n.map(a => a[0])), bottom: Math.max(...n.map(a => a[1])) }; }
    }
    const zl = e => [(e.left + e.right) / 2, (e.top + e.bottom) / 2];
    function Qo(e) {
        if (!e.length)
            throw new RangeError("Missing anatomical bounds");
        const t = { left: Math.min(...e.map(n => n.bounds.left)), top: Math.min(...e.map(n => n.bounds.top)), right: Math.max(...e.map(n => n.bounds.right)), bottom: Math.max(...e.map(n => n.bounds.bottom)) };
        if (!Object.values(t).every(Number.isFinite) || t.right <= t.left || t.bottom <= t.top)
            throw new RangeError("Degenerate anatomical bounds");
        return t;
    }
    function Vc(e) {
        const t = e.filter(_ => _.role === "FACE"), n = Qo(t), a = zl(n), i = Math.fround, s = e.filter(_ => (_.opaquePixels ?? 1) > 0), l = _ => { const p = Math.max(1, i(_.reduce((v, d) => v + (d.opaquePixels ?? 1), 0))); return [0, 1].map(v => i(i(_.reduce((d, g) => { const k = v === 0 ? g.centroidX ?? zl(g.bounds)[0] : g.centroidY ?? zl(g.bounds)[1]; return d + i(k * (g.opaquePixels ?? 1)); }, 0)) / p)); }, o = i(n.right - n.left), c = [];
        for (const [_, p] of [["EYEWHITE", 6], ["IRIDES", 5], ["EYELASH", 4], ["EYEBROW", 3], ["CLOSED_EYE", 2], ["EAR", 1]]) {
            const v = s.filter(E => E.role === _);
            if (v.length < 2)
                continue;
            const d = v.filter(E => E.side && E.side !== "NONE"), g = d.filter(E => E.side === "LEFT"), k = d.filter(E => E.side === "RIGHT");
            let y;
            if (g.length && k.length)
                y = [l(g), l(k)];
            else {
                if (d.length)
                    continue;
                {
                    const E = v.map(M => [M.centroidX ?? zl(M.bounds)[0], M.centroidY ?? zl(M.bounds)[1]]).sort((M, R) => M[0] - R[0]);
                    y = [E[0], E.at(-1)];
                }
            }
            y.sort((E, M) => E[0] - M[0]);
            const j = i(y[1][0] - y[0][0]);
            if (j < i(o * i(.08)))
                continue;
            const b = i(Math.atan2(i(y[1][1] - y[0][1]), j) * 180 / Math.PI);
            Math.abs(b) > 45 || c.push({ degrees: b, weight: i(p * Math.max(.2, Math.min(1, i(j / Math.max(o, 1))))) });
        }
        if (!c.length) {
            const _ = s.filter(v => ["EYEWHITE", "IRIDES", "EYELASH", "CLOSED_EYE", "EYEBROW"].includes(v.role)), p = s.filter(v => ["MOUTH", "TEETH", "TONGUE", "NOSE"].includes(v.role));
            if (_.length && p.length) {
                const v = l(_), d = l(p), g = i(d[1] - v[1]);
                if (g >= i(i(n.bottom - n.top) * i(.08))) {
                    const k = i(Math.atan2(-i(d[0] - v[0]), g) * 180 / Math.PI);
                    Math.abs(k) <= 45 && c.push({ degrees: k, weight: 1 });
                }
            }
        }
        let u = 0;
        if (c.length) {
            c.sort((g, k) => g.degrees - k.degrees);
            const _ = i(i(c.reduce((g, k) => g + k.weight, 0)) * .5);
            let p = 0;
            const v = c.find(g => (p = i(p + g.weight), p >= _)).degrees, d = c.filter(g => Math.abs(i(g.degrees - v)) <= 12);
            u = i(i(d.reduce((g, k) => g + i(k.degrees * k.weight), 0)) / Math.max(i(1e-4), i(d.reduce((g, k) => g + k.weight, 0)))), Math.abs(u) < .25 && (u = 0), u = Math.max(-45, Math.min(45, u));
        }
        return new zp(Math.max(-45, Math.min(45, u)), ...a);
    }
    function Op(e) {
        const t = e.filter(n => n.role === "TOPWEAR");
        if (!t.length)
            throw new RangeError("Body rig requires semantic TOPWEAR torso anatomy");
        return Qo(t);
    }
    const { abs: co, max: _o, sign: Gh, tanh: ed } = Math, oa = (e, t, n) => Math.max(t, Math.min(n, e));
    class ys {
        constructor(t, n, a, i) { this.left = t, this.top = n, this.right = a, this.bottom = i; }
        left;
        top;
        right;
        bottom;
        get width() { return this.right - this.left; }
        get height() { return this.bottom - this.top; }
        get centerX() { return (this.left + this.right) / 2; }
        get centerY() { return (this.top + this.bottom) / 2; }
        static from(t) { return new ys(t.left, t.top, t.right, t.bottom); }
    }
    const Sp = { faceTurn: 11.2, faceTurnBase: 2, faceTilt: 6.2, faceLift: 1.8, faceArch: 4, faceCorner: 100, faceOutsideFollow: 1.8, yawEase: 32, pitchEase: 22, featurePlane: 5, headShellTurn: .9, headShellCrown: .4, headShellTilt: .8, faceContour: 1.8, faceLeanDown: 12, faceLeanUp: 8, displacementShift: 5.5, displacementNarrow: 15, displacementTilt: 5, displacementTwist: 3, eyeFarShrink: 8.5, eyeNearGrow: 1.2, eyeShift: 2, eyeTilt: 8, eyeLidCurve: 3, eyeTiltStretch: 7, irisShift: 5.5, irisKeepWidth: 5, irisTilt: 3.5, gazeX: 10, gazeY: 8.5, blinkDepth: 38, blinkCorner: 34, eyelashSquash: 88, irisJellyStretch: 11, irisJellySquash: 4.5, browLift: 12, browFarShrink: 10.5, browNearGrow: 1.8, browShift: 1.8, browTilt: 10.5, mouthSmile: 10.5, mouthSmileBase: 1.8, mouthFormWiden: 7, mouthClosedNarrow: 8, mouthSeam: 48, teethFade: 15, mouthShift: 5.8, mouthCornerLag: 8.5, mouthNearLag: 3.5, mouthTurnArch: 6, mouthTilt: 13, noseShift: 10.5, noseTilt: 10, earFade: 48, earFarShrink: 28, earShift: 3.5, frontHairTurn: 2, frontHairTilt: .6, frontHairPerspective: 10, backHairTurn: 1.8, frontHairSway: 12, frontHairCurl: 3, backHairSway: 10, backHairCurl: 2.5, hairRollHold: 80, turnDegrees: 12, armSwingDegrees: 4, hipShift: 2.5, turnFade: .5, sink: 3.5, rise: 1.2, kneesIn: 35, kneesInRest: 10, openShorten: 1.5, openWiden: 2, standStretch: 1.5, standNarrow: 1.5, leanDegrees: 28, leanBackDegrees: 12, pelvisShare: 30, headGrow: 15, chestGrow: 8, bodyShrink: 6, legShrink: 10, bodyZDegrees: 3, breathLift: 3, breathWiden: 2.5, torsoDepth: 70, turnCameraDistance: 3, leanCameraDistance: 9 };
    class bf {
        constructor(t, n, a, i, s, l, o, c, u, _) { this.face = t, this.centerX = n, this.centerY = a, this.radiusX = i, this.radiusY = s, this.eyeLineY = l, this.noseLineY = o, this.mouthLineY = c, this.chinX = u, this.chinY = _; }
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
        static from(t) { const n = Vc(t), a = t.filter(R => (R.opaquePixels ?? 1) > 0).map(R => ({ ...R, bounds: n.boundsToAligned(R.bounds) })), i = ys.from(n.boundsToAligned(Qo(t.filter(R => R.role === "FACE")))), s = R => { const q = a.filter(S => R.includes(S.role)); return q.length ? ys.from(Qo(q)) : void 0; }, l = ["EYEWHITE", "EYELASH", "EYE_CLOSE"], o = a.filter(R => l.includes(R.role)), c = o.length ? o : a.filter(R => R.role === "IRIDES"), u = [...new Set(c.map(R => R.side))].map(R => { const q = ys.from(Qo([...c.filter(S => S.side === R), ...a.filter(S => S.role === "IRIDES" && S.side === R)])); return new ys(q.left - 4, q.top - 4, q.right + 4, q.bottom + 4); }), _ = u.length ? ys.from(Qo(u.map(R => ({ role: "EYE", bounds: R })))) : void 0, p = u.filter(R => R.centerX < i.centerX).sort((R, q) => R.centerX - q.centerX)[0], v = u.filter(R => R.centerX > i.centerX).sort((R, q) => q.centerX - R.centerX)[0], d = p && v ? (p.centerX + v.centerX) / 2 : _?.centerX ?? i.centerX, g = _?.centerY ?? i.top + i.height * .38, k = s(["NOSE"]), y = s(["MOUTH", "TOOTH_T", "TOOTH_B", "TONGUE"]), j = y?.centerY ?? i.top + i.height * .7, b = k?.centerY ?? g + (j - g) * .52, E = oa(k ? d * .72 + k.centerX * .28 : y ? d * .82 + y.centerX * .18 : d, i.left + i.width * .3, i.right - i.width * .3), M = oa(g + (j - g) * .38, i.top + i.height * .3, i.top + i.height * .58); return new bf(i, E, M, _o(1, E - i.left, i.right - E), _o(1, M - i.top, i.bottom - M), g, b, j, y ? E * .68 + y.centerX * .32 : E, i.bottom); }
        tuning = Sp;
        surfacePoint(t, n, a, i, s) {
            if (a == 0 && i == 0)
                return [t, n];
            const l = this.artisticYaw(a, s), o = this.artisticPitch(i, s), c = co(l), u = l == 0 ? 0 : Gh(l), _ = (t - this.centerX) / this.radiusX, p = (n - this.centerY) / this.radiusY, v = oa(_, -1, 1), d = oa(p, -1.2, 1.2), g = v * u, k = oa((p + .15) / 1.15, 0, 1), y = Math.pow(_o(0, 1 - v * v), 1.3), j = _o(0, 1 - d * .72 * (d * .72)), b = (this.tuning.faceTurnBase + this.perspectiveRollProfile(g) * this.tuning.faceTurn) / 100;
            let E = l * this.radiusX * b * (.9 + j * .1), M = -o * this.radiusY * this.tuning.faceLift / 100;
            M += o * d * this.radiusY * this.tuning.faceTilt / 100 * (.78 + y * .22), M += -o * y * this.radiusY * this.tuning.faceArch / 100;
            const R = l * o * this.tuning.faceCorner / 100;
            E += R * this.radiusX * y * (.012 + k * .018), M += R * this.radiusY * v * y * .028, M += -c * o * this.tuning.faceCorner / 100 * this.radiusY * y * (.007 + k * .008);
            const q = _o(0, co(_) - 1), S = _o(0, co(p) - 1), F = oa(1 - q * .62 - S * .38, .24, 1), B = l * this.radiusX * this.tuning.faceOutsideFollow / 100, ne = -o * this.radiusY * this.tuning.faceOutsideFollow / 100;
            return E = E * F + B * (1 - F), M = M * F + ne * (1 - F), [t + E, n + M];
        }
        featureOffset(t, n, a, i, s, l, o) {
            if (s == 0 && l == 0)
                return [0, 0];
            const c = this.artisticYaw(s, o), u = this.artisticPitch(l, o), _ = co(c), p = c == 0 ? 0 : Gh(c), v = n.left + a * n.width, d = v < this.centerX - this.radiusX * .025 ? -1 : v > this.centerX + this.radiusX * .025 ? 1 : n.centerX < this.centerX ? -1 : 1, g = p != 0 && d * p > 0, k = (a - .5) * 2, y = _o(0, 1 - k * k), j = c * u * this.tuning.featurePlane / 100;
            switch (t) {
                case "EYE": {
                    const b = Math.pow(_, 1.35), E = g ? 1 - this.tuning.eyeFarShrink / 100 * b : 1 + this.tuning.eyeNearGrow / 100 * b, M = p * _ * this.radiusX * this.tuning.eyeShift / 100 + (a - .5) * n.width * (E - 1);
                    let R = j * (v + M - this.centerX);
                    return R += -u * n.height * (this.tuning.eyeTilt + y * this.tuning.eyeLidCurve) / 100, R += u * (i - .5) * n.height * this.tuning.eyeTiltStretch / 100, [M, R];
                }
                case "IRIS": {
                    const b = (g ? this.tuning.irisKeepWidth : this.tuning.irisKeepWidth / 5) / 100 * _, E = (a - .5) * n.width * b - p * n.width * _ * this.tuning.irisShift / 100, M = -u * n.height * this.tuning.irisTilt / 100;
                    return [E, M];
                }
                case "BROW": {
                    const b = g ? 1 - _ * this.tuning.browFarShrink / 100 : 1 + _ * this.tuning.browNearGrow / 100, E = p * _ * this.radiusX * this.tuning.browShift / 100 + (a - .5) * n.width * (b - 1);
                    let M = j * (v + E - this.centerX);
                    return M += -u * n.height * (this.tuning.browTilt / 100 - y * .025), [E, M];
                }
                case "NOSE": {
                    const b = .58 + i * .52;
                    let E = p * _ * this.radiusX * this.tuning.noseShift / 100 * b;
                    E += p * _ * n.width * y * (i - .28) * .055;
                    let M = -u * n.height * (this.tuning.noseTilt / 100 + i * .19);
                    return M += _ * _ * n.height * y * .045, E += c * u * this.radiusX * (.018 + i * .014), M += -_ * u * n.height * i * .055, [E, M];
                }
                case "MOUTH": {
                    const b = k * p, E = oa((b + 1) * .5, 0, 1), M = Math.pow(co(k), 1.35) * (this.tuning.mouthNearLag + E * (this.tuning.mouthCornerLag - this.tuning.mouthNearLag)) / 100;
                    let R = p * _ * this.radiusX * this.tuning.mouthShift / 100 - p * _ * n.width * M;
                    R += c * u * n.width * (.028 + k * .018);
                    let q = j * (v + R - this.centerX);
                    return q += y * n.height * _ * this.tuning.mouthTurnArch / 100, q += -u * n.height * (this.tuning.mouthTilt / 100 + i * .12), q += -_ * u * y * n.height * .075, [R, q];
                }
                case "EAR": {
                    const b = g ? 1 - _ * this.tuning.earFarShrink / 100 : 1 + _ * .025, E = -p * _ * this.radiusX * this.tuning.earShift / 100 + (a - .5) * n.width * (b - 1), M = -u * n.height * .055 + c * u * k * n.height * .022;
                    return [E, M];
                }
            }
        }
        earOpacity(t, n, a) { const i = this.artisticYaw(n, a); return i == 0 || co(t.centerX - this.centerX) < this.radiusX * .08 ? 1 : Gh(t.centerX - this.centerX) * Gh(i) > 0 ? oa(1 - co(i) * this.tuning.earFade / 100, 0, 1) : 1; }
        artisticYaw(t, n) { return oa(ed(t / this.tuning.yawEase) * oa(n, 0, 4), -4.6, 4.6); }
        artisticPitch(t, n) { return oa(ed(t / this.tuning.pitchEase) * oa(n, 0, 4), -4.4, 4.4); }
        perspectiveRollProfile(t) { const n = oa(t, -1, 1), a = -.72, i = .08; return n < a ? this.smoothStep((n + 1) / (a + 1)) : n <= i ? 1 : 1 - this.smoothStep((n - i) / (1 - i)); }
        smoothStep(t) { const n = oa(t, 0, 1); return n * n * (3 - 2 * n); }
    }
    function qp(e, t) {
        const n = e.filter(d => d.role === "LEGWEAR" || d.role === "FOOTWEAR");
        if (!n.length)
            return [];
        const a = d => ({ left: Math.min(...d.map(g => g.bounds.left)), right: Math.max(...d.map(g => g.bounds.right)), top: Math.min(...d.map(g => g.bounds.top)), bottom: Math.max(...d.map(g => g.bounds.bottom)) }), i = a(n), s = e.filter(d => d.role === "BOTTOMWEAR"), l = a(e.filter(d => ["TOPWEAR", "BOTTOMWEAR"].includes(d.role))), o = (s.length ? a(s).top + (a(s).bottom - a(s).top) * .2 : l.top + (l.bottom - l.top) * .62) + t.length * .12;
        if (i.bottom < t.waistY + t.length || i.bottom - 1 <= o + 10)
            throw new RangeError("Standing rig requires leg anatomy extending below the hips");
        const c = n.filter(d => d.role === "FOOTWEAR"), u = c.length ? a(c) : void 0, _ = Math.max(o + 10, Math.min(i.bottom - 1, u ? u.top + (u.bottom - u.top) * .3 : i.bottom - (i.bottom - o) * .08)), p = ["LEFT", "RIGHT"], v = p.map(d => n.filter(g => g.side === d));
        return p.map((d, g) => { const k = v.every(b => b.length) ? a(v[g]) : void 0, y = k ? (k.left + k.right) / 2 : i.left + (i.right - i.left) * (g === 0 ? .75 : .25), j = y + (t.centerX - y) * .1; return { hipX: j, hipY: o, kneeX: (j + y) / 2, kneeY: (o + _) / 2, ankleX: y, ankleY: _, floorY: i.bottom }; });
    }
    const Ol = (e, t, n) => Math.max(t, Math.min(n, e)), Sl = e => { const t = Ol(e, 0, 1); return t * t * (3 - 2 * t); }, td = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n], Xh = e => { const t = Math.max(1, Math.hypot(e.kneeX - e.hipX, e.kneeY - e.hipY)), n = Math.max(1, Math.hypot(e.ankleX - e.kneeX, e.ankleY - e.kneeY)); return { thigh: t, shin: n, reach: t + n }; };
    function Tp(e, t, n, a, i, s, l) { const { thigh: o, shin: c, reach: u } = Xh(e), _ = e.ankleX - e.hipX, p = e.ankleY - e.hipY, v = ((e.kneeX - e.hipX) * -p + (e.kneeY - e.hipY) * _) / Math.max(1e-6, Math.hypot(_, p)), d = i - n, g = s - a, k = Math.max(1e-6, Math.hypot(d, g)), y = Math.max(1, k / (u - 1e-6)), j = o * y, b = c * y, E = d / k, M = g / k, R = -M, q = E, S = Ol(k, Math.abs(j - b) + 1e-6, j + b - 1e-6), F = (j * j - b * b + S * S) / (2 * S), B = Math.sqrt(Math.max(0, j * j - F * F)), ne = Math.sign((t - e.hipX) * R) || 1, Y = Math.sin(l * Math.PI / 180) * ne, ce = B <= Math.abs(v) ? Math.sign(v) * B : v + (-v * Y + Math.sqrt((v * Y) ** 2 - (v * v - B * B))) * Y; return [n + E * F + R * ce, a + M * F + q * ce]; }
    function rd(e, t, n, a, i, s) { const l = t[0] - e[0], o = t[1] - e[1], c = Math.max(1e-6, Math.hypot(l, o)), u = a[0] - n[0], _ = a[1] - n[1], p = Math.max(1e-6, Math.hypot(u, _)), v = ((i - e[0]) * l + (s - e[1]) * o) / (c * c), d = ((i - e[0]) * -o + (s - e[1]) * l) / c; return [n[0] + v * u - d * _ / p, n[1] + v * _ + d * u / p]; }
    function nd(e, t, n) {
        const a = (M, R) => e.length ? e.reduce((q, S) => q + M(S), 0) / e.length : R, i = a(M => M.hipX, t.centerX), s = a(M => M.hipY, t.waistY + t.length * .22), l = a(M => Xh(M).reach, t.length * 1.7), o = n.lift * l, c = n.tilt * Math.PI / 180, u = Math.cos(c), _ = Math.sin(c), p = M => (R, q) => [i + (R - i) * u - (q - s) * _ + n.shift * l, s + (R - i) * _ + (q - s) * u + (n.drop - n.rise - n.lift) * l + M], v = M => e.every(R => { const q = p(M)(R.hipX, R.hipY), S = Xh(R); return Math.hypot(R.ankleX - q[0], R.ankleY - o - q[1]) <= Ol(Math.hypot(R.ankleX - R.hipX, R.ankleY - R.hipY) / S.reach, .5, 1) * S.reach + n.rise * l + 1e-6; });
        let d = 0;
        if (!v(0)) {
            let M = 0, R = l * .25;
            for (let q = 0; q < 40; q++) {
                const S = (M + R) / 2;
                v(S) ? R = S : M = S;
            }
            d = R;
        }
        const g = p(d), k = e.map(M => { const R = g(M.hipX, M.hipY), q = [M.ankleX, M.ankleY - o]; return { h: R, a: q, k: Tp(M, i, ...R, ...q, n.kneeIn) }; }), y = e.length ? Math.max(...e.map(M => M.hipY)) : s, j = (M, R) => R <= M.hipY ? M.hipX : R < M.kneeY ? M.hipX + (M.kneeX - M.hipX) * Ol((R - M.hipY) / Math.max(1, M.kneeY - M.hipY), 0, 1) : R < M.ankleY ? M.kneeX + (M.ankleX - M.kneeX) * Ol((R - M.kneeY) / Math.max(1, M.ankleY - M.kneeY), 0, 1) : M.ankleX, b = (M, R, q) => {
            const S = e[M], F = k[M], B = [[S.hipX, S.hipY], [S.kneeX, S.kneeY], [S.ankleX, S.ankleY], [S.ankleX, Math.max(S.floorY, S.ankleY + 1)]];
            let ne = 1 / 0, Y = 0, ce = 0;
            for (let W = 0; W < 3; W++) {
                const Re = B[W], qe = B[W + 1], De = qe[0] - Re[0], mt = qe[1] - Re[1], Nt = Math.max(1e-6, Math.hypot(De, mt));
                let Lt = ((R - Re[0]) * De + (q - Re[1]) * mt) / (Nt * Nt);
                W > 0 && (Lt = Math.max(0, Lt)), W < 2 && (Lt = Math.min(1, Lt));
                const $t = Math.hypot(R - Re[0] - De * Lt, q - Re[1] - mt * Lt);
                $t < ne - 1e-9 && (ne = $t, Y = ce + Lt * Nt), ce += Nt;
            }
            const Q = Xh(S), he = Sl((Y + l * .05) / (2 * l * .05)), ve = Sl((Y - Q.thigh + l * .07) / (2 * l * .07)), J = Sl((Y - Q.reach + l * .025) / (2 * l * .025)), we = [[1 - he, g(R, q)], [he - ve, rd([S.hipX, S.hipY], [S.kneeX, S.kneeY], F.h, F.k, R, q)], [ve - J, rd([S.kneeX, S.kneeY], [S.ankleX, S.ankleY], F.k, F.a, R, q)], [J, [R, q - o]]], ae = [0, 0];
            for (const [W, Re] of we)
                W > 0 && (ae[0] += W * Re[0], ae[1] += W * Re[1]);
            return ae;
        };
        return { pelvis: g, legPoint: (M, R) => {
                if (!e.length)
                    return [M, R];
                const q = g(M, R), S = Sl((R - y) / (.05 * l));
                if (S <= 0)
                    return q;
                let F;
                if (e.length === 1)
                    F = b(0, M, R);
                else {
                    const B = e[0].hipX <= e[1].hipX ? 0 : 1, ne = 1 - B, Y = j(e[B], R), ce = j(e[ne], R), Q = Math.max(1, Math.abs(ce - Y) / 2), he = Sl(((M - (Y + ce) / 2) / (Q * .6) + 1) / 2), ve = { i: B }, J = { i: ne };
                    F = td(b(ve.i, M, R), b(J.i, M, R), he);
                }
                return S >= 1 ? F : td(q, F, S);
            } };
    }
    const ks = e => { const t = Math.max(0, Math.min(1, e)); return t * t * (3 - 2 * t); };
    function ad(e, t, n, a, i) {
        const s = n / 10, l = a / 10, o = i.centerX, c = i.waistY, u = i.length;
        let _ = e, p = t;
        const v = c - t;
        if (s !== 0) {
            const b = 12 * s * Math.PI / 180 * ks((v + u * .5) / (u * .5));
            if (b !== 0) {
                const E = i.halfWidth * 1.1, M = ks((i.shoulderY + u * .05 - t) / (u * .2)), R = E * (.7 + (.15 - .7) * M), q = (e - o) / E, S = 3 * u, F = i.shoulderY - u * .5, B = (ne, Y) => (S - ne) / (S - Y);
                if (Math.abs(q) < 1) {
                    const ne = Math.sqrt(1 - q * q), Y = E * q * Math.cos(b) + R * ne * Math.sin(b), ce = -E * q * Math.sin(b) + R * ne * Math.cos(b), Q = B(R * ne, ce);
                    _ = o + Y * Q, p = F + (t - F) * Q;
                }
                else {
                    const ne = Math.sign(q), Y = B(0, -ne * E * Math.sin(b));
                    _ = o + (ne * E * Math.cos(b) + e - o - ne * E) * Y, p = F + (t - F) * Y;
                }
            }
        }
        const d = u * .35, g = v <= -d ? 0 : v >= d ? v : (v + d) * (v + d) / (4 * d), k = ks(v / u), y = l < 0 ? -.015 * -l : .015 * l, j = l < 0 ? .02 * -l : -.015 * l;
        return p -= y * g, _ += (_ - o) * j * k, [_, p];
    }
    function id(e, t, n, a, i, s, l, o) {
        const c = i.length, u = i.waistY, _ = i.centerX, p = Math.max(-1, Math.min(1, a / 10)), v = Y => Y <= 0 ? 0 : Y >= 1 ? Y - .5 : Y * Y * Y * (1 - Y * .5), d = Y => o === void 0 || Y >= o ? Y : o - (o - Y) * (1 - .1 * p), g = u - t, k = u - s, y = 1 + .15 * p, j = 1 + .08 * p, b = 1 - .06 * p, E = (b - 1) * 2 * c * .35 * v((g + c * .35) / (2 * c * .35)) + (y - b) * c * .1 * v((g - k) / (c * .1)), M = 1 + (j - 1) * ks(g / c) + (y - j) * ks((g - k) / (c * .1));
        if (e = _ + (e - _) * M, t = (t >= u ? d(t) : t + d(u) - u) - E, n === 0)
            return [e, t, M];
        const R = n / 10, q = (Y, ce) => {
            const Q = i.halfWidth * 1.1, he = (Y - _) / Q, ve = ks((i.shoulderY + c * .05 - ce) / (c * .2)), J = Math.abs(he) >= 1 ? 0 : Q * (.7 + (.15 - .7) * ve) * Math.sqrt(1 - he * he), we = R * (R > 0 ? 28 : 12) * Math.PI / 180, ae = Math.max(u, l), W = ae - ce, Re = In => we * (.3 + .7 * ks((In - (ae - u) + c * .6) / (2 * c * .6))), qe = W / 24;
            let De = 0, mt = 0;
            for (let In = 0; In < 24; In++) {
                const kr = Re((In + .5) * qe);
                De += Math.cos(kr) * qe, mt += Math.sin(kr) * qe;
            }
            const Nt = Q * .7 * .5, Lt = Re(W), $t = ae - (De - (J - Nt) * Math.sin(Lt)), Fr = Nt + mt + (J - Nt) * Math.cos(Lt), vt = 9 * c, Qe = i.shoulderY - c * .5, Wt = (vt - J) / (vt - Fr);
            return [_ + (Y - _) * Wt, Qe + ($t - Qe) * Wt, Wt];
        }, S = ks((s - t) / (c * .1)), F = q(e, t);
        if (S === 0)
            return [F[0], F[1], M * F[2]];
        const B = q(_, s), ne = [B[0] + (e - _) * B[2], B[1] - (s - t) * B[2]];
        return [F[0] + (ne[0] - F[0]) * S, F[1] + (ne[1] - F[1]) * S, M * (F[2] + (B[2] - F[2]) * S)];
    }
    function Fp(e, t, n, a, i, s, l, o, c, u, _) { const p = id(n, l.shoulderY, a, i, l, o, c, u), v = p[2] * (1 - .06 * Math.max(-1, Math.min(1, i / 10))), d = (e - n) * v, g = (t - l.shoulderY) * v, k = s === 0 ? p : _(p[0], p[1]), y = 4 * s / 10 * Math.PI / 180; return [k[0] + d * Math.cos(y) - g * Math.sin(y), k[1] + d * Math.sin(y) + g * Math.cos(y)]; }
    function Pp(...e) { const t = id(...e); return [t[0], t[1]]; }
    function sd(e, t, n, a) { const i = Math.fround, s = i(n / 30), l = i(a / 30), o = i(Math.max(0, i(1 - i(i(i(e - .5) * 2) ** 2)))), c = i(i(e - .5) * 2); return [i(e + i(i(i(s * .9) * o) * .01)), i(i(t - i(i(i(i(l * .4) * o) * i(1 - t)) * .01)) + i(i(i(i(s * l) * c) * .8) * .01))]; }
    function Lp(e, t, n, a, i, s) { const l = Math.fround, [o, c, u, _] = i, [p, v, d, g] = s, k = ve => Math.max(0, Math.min(1, ve)), y = l(o + l(e * u)), j = l(c + l(t * _)), b = l(p + l(d * .5)), E = l(v + l(g * .92)), M = k(l(l(E - j) / Math.max(l(g * .75), 1))), R = l(l(M * M) * l(3 - l(2 * M))), q = l(l(l(l(n / 10) * 3) * l(Math.PI)) / 180), S = l(Math.cos(q)), F = l(Math.sin(q)), B = l(y - b), ne = l(j - E); let Y = l(y + l(l(l(l(B * S) - l(ne * F)) - B) * R)), ce = l(j + l(l(l(l(B * F) + l(ne * S)) - ne) * R)); const Q = l(v + l(g * .28)), he = k(l(1 - l(Math.abs(l(j - Q)) / Math.max(l(g * .65), 1)))); return Y = l(Y + l(l(l(l(B * a) * he) * 2.5) / 100)), ce = l(ce - l(l(l(l(a * he) * g) * 3) / 100)), [l(l(Y - o) / Math.max(u, 1)), l(l(ce - c) / Math.max(_, 1))]; }
    const od = { type: { enum: ["PRESET", "TOGGLE", "SWITCH", "preset", "toggle", "switch"] }, role: { enum: [...sf, "UNKNOWN", ...sf.map(e => e.toLowerCase()), "unknown"] }, side: { enum: ["NONE", "LEFT", "RIGHT", "none", "left", "right"] }, parameter: { type: "string" }, switch_id: { type: "integer", minimum: 0 } };
    function Yn(e, t) {
        const n = e.authoring, a = n?.layers.find(s => s.id === t);
        if (!a)
            throw new RangeError(`Layer not found: ${t}`);
        const i = u_(a.tags ?? []);
        return n?.generation?.pendingClassifications[t] ?? a.classificationOverride ?? { type: "PRESET", role: i.tag ?? "UNKNOWN", side: i.side, parameter: "", switch_id: 0 };
    }
    const Dp = [{ type: "layer.classify", schema: oe({ type: { const: "layer.classify" }, layer_id: { type: "string", minLength: 1 }, classification: oe(od, []) }), parse(e) {
                if (ge(e, ["type", "layer_id", "classification"]), ge(e.classification, Object.keys(od)), !Object.keys(e.classification).length)
                    throw new RangeError("Provide a classification field");
                const t = { ...e.classification };
                for (const n of ["type", "role", "side"]) {
                    const a = t[n];
                    if (a !== void 0) {
                        if (typeof a != "string")
                            throw new RangeError("Classification enum must be text");
                        Object.assign(t, { [n]: a.toUpperCase() });
                    }
                }
                return Nh({ type: "PRESET", role: "UNKNOWN", side: "NONE", parameter: "", switch_id: 0, ...t }), { type: "layer.classify", layer_id: ke(e.layer_id), classification: { ...t } };
            }, apply(e, t) {
                const n = t;
                e = structuredClone(e);
                const i = { ...Yn(e, n.layer_id), ...n.classification };
                Nh(i);
                const s = e.authoring, l = s.layers.find(c => c.id === n.layer_id), o = s.generation;
                if (o?.generated && o.layerIds.includes(l.id) && !o.referenceLayerIds.includes(l.id)) {
                    const c = l.classificationOverride ?? { ...Yn({ ...e, authoring: { ...s, generation: { ...o, pendingClassifications: {} } } }, l.id) };
                    JSON.stringify(c) === JSON.stringify(i) ? delete o.pendingClassifications[l.id] : o.pendingClassifications[l.id] = i;
                }
                else
                    l.classificationOverride = i;
                return e;
            } }], Bp = new Set(["FACE", "FACE_DETAIL", "FRONT_HAIR", "BACK_HAIR", "HEADWEAR", "IRIDES", "EYEBROW", "EYEWHITE", "EYELASH", "EYE_CLOSE", "EYEWEAR", "EARS", "EARWEAR", "NOSE", "MOUTH", "MOUTH_OPEN", "MOUTH_CLOSE", "TOOTH_T", "TOOTH_B", "TONGUE"]), Hp = new Set(["NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR"]);
    function Yp(e) {
        const t = e.authoring;
        if (!t)
            return e;
        const n = t.layers.filter(J => J.meshId && Yn(e, J.id).type === "PRESET"), i = n.some(J => Yn(e, J.id).role === "FACE") ? n.filter(J => Bp.has(Yn(e, J.id).role)) : [], s = n.filter(J => Hp.has(Yn(e, J.id).role));
        if (!i.length && !s.length)
            return e;
        if (t.nativeCascade || t.bones.length)
            throw new RangeError("Head/body generation cannot replace an authored cascade or skeleton");
        const l = n.map(J => { const ae = e.meshes.find(De => De.id === J.meshId).forms[0], W = Array.from(ae).filter((De, mt) => mt % 2 === 0), Re = Array.from(ae).filter((De, mt) => mt % 2 === 1), qe = Yn(e, J.id); return { role: qe.role, side: qe.side, bounds: { left: Math.min(...W), right: Math.max(...W), top: Math.min(...Re), bottom: Math.max(...Re) } }; }), o = i.length ? Vc(l) : void 0, c = i.length ? bf.from(l) : void 0, u = s.length ? Op(l) : void 0, _ = u ? { centerX: (u.left + u.right) / 2, waistY: u.bottom, length: u.bottom - u.top } : void 0, p = _ ? qp(l, _) : [], v = new Set([...i, ...s].map(J => J.meshId)), d = e.meshes.filter(J => v.has(J.id)), g = d.flatMap(J => Array.from(J.forms[0]).filter((we, ae) => ae % 2 === 0)), k = d.flatMap(J => Array.from(J.forms[0]).filter((we, ae) => ae % 2 === 1)), y = Math.min(...g), j = Math.min(...k), b = Math.max(Math.max(...g) - y, 1), E = Math.max(Math.max(...k) - j, 1), M = [y, j, b, E], R = [...e.parameters], q = (J, we, ae = 0) => {
            if (R.some(W => W.id === J))
                throw new RangeError(`Generated parameter collision: ${J}`);
            return R.push({ id: J, name: J, min: we[0], max: we.at(-1), defaultValue: ae }), { parameterId: J, keys: we };
        };
        function S(J, we) { const ae = J.reduce((W, Re) => W * Re.keys.length, 1); return { axes: J, cells: Array.from({ length: ae }, (W, Re) => { const qe = J.map(De => { const mt = Re % De.keys.length; return Re = Math.floor(Re / De.keys.length), mt; }); return { coordinate: qe, form: we(J.map((De, mt) => De.keys[qe[mt]])) }; }) }; }
        const F = (J, we, ae) => Array.from({ length: (J + 1) * (we + 1) }, (W, Re) => ae(Re % (J + 1) / J, Math.floor(Re / (J + 1)) / we)).flat(), B = "rig:follow:", ne = [{ id: B + "frame", parentId: null, type: "warp", columns: 1, rows: 1, bilinear: !0, grid: S([], () => ({ controlPoints: F(1, 1, (J, we) => [y + J * b, j + we * E]) })) }];
        if (u && s.length && ne.push({ id: B + "torso", parentId: B + "frame", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: S([q("ParamBodyAngleX", [-10, 0, 10]), q("ParamBodyAngleY", [-10, 0, 10])], J => ({ controlPoints: F(4, 6, (we, ae) => { let W = ad(y + we * b, j + ae * E, J[0], J[1], { centerX: (u.left + u.right) / 2, shoulderY: u.top, waistY: u.bottom, length: Math.max(1, u.bottom - u.top), halfWidth: Math.max(1, (u.right - u.left) / 2) }); return p.length && (W = nd(p, _, { shift: .025 * J[0] / 10, drop: .035 * Math.max(0, -J[1] / 10), rise: .012 * Math.max(0, J[1] / 10), kneeIn: 10 + 35 * Math.max(0, -J[1] / 10), lift: 0, tilt: 0 }).pelvis(...W)), [(W[0] - y) / b, (W[1] - j) / E]; }) })) }), u && s.length && ne.push({ id: B + "lean", parentId: B + "torso", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: S([q("ParamBodyLean", [-10, 0, 10]), q("ParamBodyProportion", [-10, 0, 10])], J => ({ controlPoints: F(4, 6, (we, ae) => { const W = Math.max(1, u.bottom - u.top), Re = Pp(y + we * b, j + ae * E, J[0], J[1], { centerX: (u.left + u.right) / 2, shoulderY: u.top, waistY: u.bottom, length: W, halfWidth: Math.max(1, (u.right - u.left) / 2) }, Math.max(j, u.top - W * .12), u.bottom); return [(Re[0] - y) / b, (Re[1] - j) / E]; }) })) }), ne.push({ id: B + "secondary", parentId: B + (u && s.length ? "lean" : "frame"), type: "warp", columns: 4, rows: 6, bilinear: !0, grid: S([q("ParamBodyAngleZ", [-10, 0, 10]), q("ParamBreath", [0, .5, 1])], J => ({ controlPoints: F(4, 6, (we, ae) => Lp(we, ae, J[0], J[1], M, [u?.left ?? y, u?.top ?? j, u ? u.right - u.left : b, u ? u.bottom - u.top : E])) })) }), i.length) {
            const J = [(o.pivotX - y) / b, (o.pivotY - j) / E];
            ne.push({ id: B + "headRotation", parentId: B + "secondary", type: "rotation", baseAngle: 0, grid: S([q("ParamAngleZ", [-30, 0, 30])], we => ({ origin: J, angleDegrees: we[0], scale: 1 })) }), ne.push({ id: B + "headContainer", parentId: B + "headRotation", type: "warp", columns: 4, rows: 5, bilinear: !0, grid: S([q("ParamAngleX", [-30, 0, 30]), q("ParamAngleY", [-30, 0, 30])], we => ({ controlPoints: F(4, 5, (ae, W) => { const Re = o, qe = Re.toAligned(y + ae * b, j + W * E), De = sd((qe[0] - y) / b, (qe[1] - j) / E, we[0], we[1]), mt = sd((qe[0] - y) / b, (qe[1] - j) / E, 0, 0), Nt = Re.toCanvas(qe[0] + (De[0] - mt[0]) * b, qe[1] + (De[1] - mt[1]) * E); return [(Nt[0] - y) / b - J[0], (Nt[1] - j) / E - J[1]]; }) })) });
        }
        const Y = new Map, ce = { EYEWHITE: "EYE", EYELASH: "EYE", EYE_CLOSE: "EYE", EYEWEAR: "EYE", IRIDES: "IRIS", EYEBROW: "BROW", NOSE: "NOSE", MOUTH: "MOUTH", TOOTH_T: "MOUTH", TOOTH_B: "MOUTH", MOUTH_OPEN: "MOUTH", MOUTH_CLOSE: "MOUTH", TONGUE: "MOUTH", EARS: "EAR", EARWEAR: "EAR" };
        for (const J of i) {
            const we = Yn(e, J.id).role;
            if (!["FACE", "FACE_DETAIL", ...Object.keys(ce)].includes(we))
                continue;
            const ae = B + "face:" + J.id, W = ce[we], Re = l[n.indexOf(J)], qe = l.filter(Qe => ce[Qe.role] === W && Qe.side === Re.side), De = qe.length ? { left: Math.min(...qe.map(Qe => Qe.bounds.left)), top: Math.min(...qe.map(Qe => Qe.bounds.top)), right: Math.max(...qe.map(Qe => Qe.bounds.right)), bottom: Math.max(...qe.map(Qe => Qe.bounds.bottom)) } : Re.bounds, mt = o.boundsToAligned(De), Nt = W === "IRIS" ? .28 : W === "BROW" || W === "MOUTH" ? .22 : W === "NOSE" ? .3 : W === "EAR" ? .12 : .18, Lt = (mt.right - mt.left) * Nt, $t = (mt.bottom - mt.top) * Nt, Fr = new ys(mt.left - Lt, mt.top - $t, mt.right + Lt, mt.bottom + $t), vt = ["ParamAngleX", "ParamAngleY"].map(Qe => ({ parameterId: Qe, keys: [-30, 0, 30] }));
            ne.push({ id: ae, parentId: B + "headContainer", type: "warp", columns: 8, rows: 8, bilinear: !0, grid: S(vt, Qe => ({ controlPoints: F(8, 8, (Wt, In) => { const kr = y + Wt * b, Sn = j + In * E, la = o.toAligned(kr, Sn), yr = c.surfacePoint(la[0], la[1], Qe[0], Qe[1], 1), _r = W ? c.featureOffset(W, Fr, (la[0] - Fr.left) / Fr.width, (la[1] - Fr.top) / Fr.height, Qe[0], Qe[1], 1) : [0, 0], ri = o.toCanvas(yr[0] + _r[0], yr[1] + _r[1]); return [(ri[0] - y) / b, (ri[1] - j) / E]; }) })), ...W === "EAR" ? { channelGrids: { opacity: { axes: [vt[0]], cells: [-30, 0, 30].map((Qe, Wt) => ({ coordinate: [Wt], form: { kind: "Scalar", value: c.earOpacity(Fr, Qe, 1) } })) } } } : {} }), Y.set(J.meshId, ae);
        }
        const Q = new Map;
        for (const J of ["LEFT", "RIGHT"]) {
            const we = s.filter(qe => Yn(e, qe.id).role === "HANDWEAR" && Yn(e, qe.id).side === J);
            if (!we.length)
                continue;
            if (!u || !_)
                throw new RangeError("Arms require torso anatomy");
            const ae = { ..._, shoulderY: u.top, halfWidth: (u.right - u.left) / 2 }, W = ae.centerX + (J === "LEFT" ? -1 : 1) * ae.halfWidth * .9, Re = B + "arm:" + J;
            ne.push({ id: Re, parentId: B + "frame", type: "warp", columns: 1, rows: 1, bilinear: !0, grid: S([{ parameterId: "ParamBodyAngleX", keys: [-10, 0, 10] }, { parameterId: "ParamBodyLean", keys: [-10, 0, 10] }, { parameterId: "ParamBodyProportion", keys: [-10, 0, 10] }], qe => ({ controlPoints: F(1, 1, (De, mt) => { const Nt = Fp(y + De * b, j + mt * E, W, qe[1], qe[2], qe[0], ae, u.top - ae.length * .08, p[0]?.hipY ?? u.bottom, p.length ? Math.max(...p.map(Lt => Lt.ankleY)) : void 0, (Lt, $t) => { let Fr = ad(Lt, $t, qe[0], 0, ae); return p.length && (Fr = nd(p, _, { shift: qe[0] / 10 * .025, tilt: 0, drop: 0, rise: 0, kneeIn: 0, lift: 0 }).pelvis(Fr[0], Fr[1])), Fr; }); return [(Nt[0] - y) / b, (Nt[1] - j) / E]; }) })) });
            for (const qe of we)
                Q.set(qe.meshId, Re);
        }
        if (s.some(J => Yn(e, J.id).role === "HANDWEAR" && !Q.has(J.meshId)))
            throw new RangeError("Arms require explicit LEFT/RIGHT side");
        const he = new Set(i.map(J => J.meshId)), ve = J => Float32Array.from(J, (we, ae) => (we - (ae % 2 ? j : y)) / (ae % 2 ? E : b));
        return { ...e, parameters: R, meshes: e.meshes.map(J => v.has(J.id) ? { ...J, parentId: null, forms: J.forms.map(ve) } : J), authoring: { ...t, nativeCascade: { coordinateSpace: "cubism-y-down", deformers: ne, bindings: d.map(J => ({ meshId: J.id, parentId: Y.get(J.id) ?? Q.get(J.id) ?? B + (he.has(J.id) ? "headContainer" : "secondary") })) } } };
    }
    function Gp(e, t, n) {
        const a = Math.fround, [i, s, l, o] = t.map(a);
        if (![i, s, l, o].every(Number.isFinite) || l <= 0 || o <= 0)
            throw new RangeError("Invalid hair frame");
        const c = Math.min(l, o), u = a(a(c * a(n ? .12 : .1)) / Math.max(l, a(1e-4))), _ = a(a(c * a(n ? .03 : .025)) / Math.max(o, a(1e-4)));
        return [-1, 0, 1].map(p => {
            const v = new Float32Array(e.length);
            for (let d = 0; d < e.length; d += 2) {
                const g = a(a(e[d] - i) / l), k = a(a(e[d + 1] - s) / o), y = a(a(k * k) * k), j = a(g + a(a(p * u) * y)), b = a(k - a(a(a(p * p) * _) * y));
                v[d] = a(j - g), v[d + 1] = a(b - k);
            }
            return v;
        });
    }
    function Xp(e, t, n) {
        const a = [...e.authoring?.warps ?? []], i = [...e.authoring?.hairPhysics ?? []];
        for (const s of [!0, !1]) {
            const l = t.filter(k => s ? k.classificationOverride?.role === "FRONT_HAIR" : k.classificationOverride?.role === "BACK_HAIR");
            if (!l.length)
                continue;
            const o = s ? "ParamHairFront" : "ParamHairBack", c = s ? "generated-hair-front-physics" : "generated-hair-back-physics";
            if (a.some(k => k.id === c) || i.some(k => k.id === c))
                throw new RangeError("Generated hair physics ID collision");
            for (const k of [{ id: o, min: -1, max: 1, defaultValue: 0 }, { id: "ParamAngleX", min: -30, max: 30, defaultValue: 0 }, { id: "ParamAngleZ", min: -30, max: 30, defaultValue: 0 }, { id: "ParamBodyAngleX", min: -10, max: 10, defaultValue: 0 }, { id: "ParamBodyAngleZ", min: -10, max: 10, defaultValue: 0 }]) {
                const y = n.find(j => j.id === k.id) ?? e.parameters.find(j => j.id === k.id);
                if (y && (y.min !== k.min || y.max !== k.max || y.defaultValue !== 0))
                    throw new RangeError(`Incompatible hair parameter ${k.id}`);
                y || n.push(k);
            }
            const u = Math.min(...l.map(k => k.bounds[0])), _ = Math.min(...l.map(k => k.bounds[1])), p = Math.max(...l.map(k => k.bounds[0] + k.bounds[2])) - u, v = Math.max(...l.map(k => k.bounds[1] + k.bounds[3])) - _, d = new Float32Array(Array.from({ length: 50 }, (k, y) => y % 2 ? _ + Math.floor(y / 10) * v / 4 : u + Math.floor(y / 2) % 5 * p / 4)), g = Gp(d, [u, _, p, v], s).map(k => Array.from(k, (y, j) => d[j] + y * (j % 2 ? v : p)));
            a.push({ id: c, parentId: null, meshIds: l.map(k => k.meshId), bounds: [u, _, p, v], rows: 4, cols: 4, bilinear: !1, axes: [{ parameterId: o, keys: [-1, 0, 1] }], forms: g }), i.push({ id: c, output: o, inputs: [{ parameterId: "ParamAngleX", weight: 60, type: "X", reflect: !1 }, { parameterId: "ParamAngleZ", weight: 60, type: "Angle", reflect: !1 }, { parameterId: "ParamBodyAngleX", weight: 40, type: "X", reflect: !1 }, { parameterId: "ParamBodyAngleZ", weight: 40, type: "Angle", reflect: !1 }], normalization: { position: [-10, 0, 10], angle: s ? [-10, 0, 10] : [-30, 0, 30] }, vertices: [{ x: 0, y: 0, mobility: 0, delay: 0, acceleration: 0, radius: 0 }, { x: 0, y: s ? 7.9 : 15, mobility: s ? .77 : .95, delay: s ? 1.45 : .8, acceleration: s ? .8 : 1.5, radius: s ? 7.9 : 15 }], vertexIndex: 1, scale: s ? 1.522 : 2.061, weight: 100, reflect: !1, angleScale: s ? 10 : 30 });
        }
        return { warps: a, hairPhysics: i };
    }
    const Oe = Math.fround;
    function Up(e, t, n, a, i) { const s = Math.max(-1, Math.min(1, Oe(Oe(e - Oe(a[0] + Oe(a[2] / 2))) / Math.max(Oe(a[2] * .5), 1e-4)))), l = Math.max(0, Oe(1 - Oe(s * s))), o = Oe(a[1] + Oe(Oe(a[3] * 34) / 100)), c = Oe(o + Oe(Math.max(1.5, Oe(Oe(a[3] * 38) / 100)) * l)), u = Math.max(.015, Math.min(.55, Oe(1.2 / Math.max(n[3], 1)))); return [e, Oe(c + Oe(Oe(t - i) * u))]; }
    function Wp(e, t, n, a, i) {
        const s = Oe(n[0] + Oe(n[2] / 2)), l = Oe(Oe(e - s) / Math.max(Oe(n[2] * .5), 1e-4));
        i = Math.max(0, Math.min(1, i)), a = Math.max(-1, Math.min(1, a));
        const o = Oe(Oe(i * i) * Oe(3 - Oe(2 * i))), c = Oe(Oe(Oe(1 - .08) + Oe(o * .08)) + Oe(Oe(a * 7) / 100)), u = Oe(n[1] + Oe(Oe(n[3] * 48) / 100)), _ = Math.max(.018, Math.min(.12, Oe(1.25 / Math.max(n[3], 1)))), p = Oe(_ + Oe(o * Oe(1 - _))), v = [0, .1, .14, .14, .14, .1, 0].map((R, q) => [Oe(q / 6), Oe(R)]), d = Math.max(0, Math.min(1, Oe(Oe(l + 1) * .5))), g = d <= .5 ? 0 : 3, k = (R, q) => { const S = Oe(1 - R); return Oe(Oe(Oe(Oe(Oe(S * S) * S) * v[g][q]) + Oe(Oe(Oe(Oe(3 * S) * S) * R) * v[g + 1][q])) + Oe(Oe(Oe(Oe(Oe(3 * S) * R) * R) * v[g + 2][q]) + Oe(Oe(Oe(R * R) * R) * v[g + 3][q]))); };
        let y = 0, j = 1;
        for (let R = 0; R < 20; R++) {
            const q = Oe(Oe(y + j) * .5);
            k(q, 0) < d ? y = q : j = q;
        }
        const b = Oe(Oe(k(Oe(Oe(y + j) * .5), 1) * n[3]) * Oe(1 - o)), E = Math.min(1.35, Oe(Math.pow(Math.abs(l), 1.55))), M = Oe(Oe(Oe(Oe(-a * n[3]) * Oe(1.8 + Oe(E * 10.5))) / 100) * Oe(.72 + Oe(o * .28)));
        return [Oe(s + Oe(Oe(e - s) * c)), Oe(Oe(Oe(u + Oe(Oe(t - u) * p)) + M) + b)];
    }
    function Kp(e, t, n, a) {
        const i = [];
        for (const s of a === "blink" ? [0, 1] : [-1, 0, 1])
            for (const l of a === "blink" ? [0] : [0, 1]) {
                const o = new Float32Array(e.length);
                for (let c = 0; c < e.length; c += 2) {
                    const u = Oe(e[c]), _ = Oe(e[c + 1]), p = a === "blink" ? Up(u, _, t, t, Oe(t[1] + Oe(t[3] / 2))) : Wp(u, _, t, s, l);
                    o[c] = Oe(Oe(Oe(Oe(p[0] - u) / Math.max(n[2], 1e-4)) * (a === "blink" ? Oe(1 - s) : 1)) * n[2]), o[c + 1] = Oe(Oe(Oe(Oe(p[1] - _) / Math.max(n[3], 1e-4)) * (a === "blink" ? Oe(1 - s) : 1)) * n[3]);
                }
                i.push(o);
            }
        return i;
    }
    function Jp(e, t, n, a, i, s = 4.5, l = 11) {
        const o = Math.fround;
        return [-1, 0, 1].map(c => {
            const u = new Float32Array(e.length), _ = o(1 - o(o(c * o(s)) / 100)), p = o(1 + o(o(c * o(l)) / 100));
            for (let v = 0; v < e.length; v += 2) {
                const d = o(e[v]), g = o(e[v + 1]), k = o(o(t) + o(o(d - o(t)) * _)), y = o(o(n) + o(o(g - o(n)) * p));
                u[v] = o(o(k - d) / Math.max(o(a), o(1e-4))), u[v + 1] = o(o(y - g) / Math.max(o(i), o(1e-4)));
            }
            return u;
        });
    }
    function Zp(e, t, n = 8) {
        if (!e)
            throw new RangeError("Iris centroid requires source raster texture");
        if (t[2] - t[0] !== e.width || t[3] - t[1] !== e.height)
            throw new RangeError("Iris centroid requires unscaled source raster");
        let a = 0, i = 0, s = 0;
        for (let o = 0; o < e.height; o++)
            for (let c = 0; c < e.width; c++)
                e.rgba[(o * e.width + c) * 4 + 3] < n || (a++, i += c, s += o);
        const l = Math.fround;
        return a ? [l(t[0] + l(l(i) / a)), l(t[1] + l(l(s) / a))] : [l(l(t[0] + t[2]) / 2), l(l(t[1] + t[3]) / 2)];
    }
    function Qp(e, t, n, a = 12) {
        const i = Math.fround;
        return [-1, 0, 1].map(s => {
            const l = new Float32Array(e * 2), o = i(i(i(i(-s * i(t)) * i(a)) / 100) / i(n));
            for (let c = 1; c < l.length; c += 2)
                l[c] = o;
            return l;
        });
    }
    const Vp = (function () {
        const e = {};
        return (function () { typeof e != "object" && (Object.defineProperty(Object.prototype, "__magic__", { get: function () { return this; }, configurable: !0 }), __magic__.globalThis = __magic__, delete Object.prototype.__magic__); })(), typeof Math.imul > "u" && (Math.imul = function (n, a) { return (n & 4294901760) * (a & 65535) + (n & 65535) * (a | 0) | 0; }), typeof ArrayBuffer.isView > "u" && (ArrayBuffer.isView = function (t) { return t != null && t.__proto__ != null && t.__proto__.__proto__ === Int8Array.prototype.__proto__; }), typeof Array.prototype.fill > "u" && Object.defineProperty(Array.prototype, "fill", { value: function (t) {
                if (this == null)
                    throw new TypeError("this is null or not defined");
                for (var n = Object(this), a = n.length >>> 0, i = arguments[1], s = i >> 0, l = s < 0 ? Math.max(a + s, 0) : Math.min(s, a), o = arguments[2], c = o === void 0 ? a : o >> 0, u = c < 0 ? Math.max(a + c, 0) : Math.min(c, a); l < u;)
                    n[l] = t, l++;
                return n;
            } }), [Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (t) { typeof t.prototype.fill > "u" && Object.defineProperty(t.prototype, "fill", { value: Array.prototype.fill }); }), typeof Math.clz32 > "u" && (Math.clz32 = (function (t, n) { return function (a) { var i = a >>> 0; return i === 0 ? 32 : 31 - (t(i) / n | 0) | 0; }; })(Math.log, Math.LN2)), typeof Math.hypot > "u" && (Math.hypot = function () {
            for (var t = 0, n = arguments.length, a = 0; a < n; a++) {
                if (arguments[a] === 1 / 0 || arguments[a] === -1 / 0)
                    return 1 / 0;
                t += arguments[a] * arguments[a];
            }
            return Math.sqrt(t);
        }), (function (t) { e["kotlin-kotlin-stdlib"] = t(typeof e["kotlin-kotlin-stdlib"] > "u" ? {} : e["kotlin-kotlin-stdlib"]); })(function (t) {
            var n = Math.imul, a = ArrayBuffer.isView, i = Math.clz32;
            mn(l, "CharSequence"), mn(o, "Comparable"), Ke(c, "Number"), Ke(Rt), Ke(Dl, "Char", be, be, [o]), mn(wr, "Collection"), mn(En, "List", be, be, [wr]), mn(Ea, "Entry"), mn(Ma, "Map"), mn(ua, "Set", be, be, [wr]), ja(Lf), Ke(Kt, "Enum", be, be, [o]), ja(ki), Ke(qt, "Long", be, c, [o]), mn($i, "FunctionAdapter"), mn(Io, "Comparator"), Mi(cl, "Unit"), Ke(Te, "AbstractCollection", be, be, [wr]), Ke(Xn, "AbstractMutableCollection", be, Te, [wr]), Ke(ui, "IteratorImpl"), Ke(Ai, "ListIteratorImpl", be, ui), Ke(ta, "AbstractMutableList", be, Xn, [En, wr]), Ke(rt, "AbstractMap", be, be, [Ma]), Ke(Fn, "AbstractMutableMap", be, rt, [Ma]), Ke(ca, "AbstractMutableSet", be, Xn, [ua, wr]), ja(Mo), mn(Ws, "RandomAccess"), Ke(ar, "ArrayList", Qi, ta, [En, wr, Ws]), Ke(An, "HashMap", vl, Fn, [Ma]), Ke(Wa, "HashMapKeys", be, ca, [ua, wr]), Ke(Gr, "HashMapValues", be, Xn, [wr]), Ke(Qr, "HashMapEntrySetBase", be, ca, [ua, wr]), Ke(ci, "HashMapEntrySet", be, Qr), Ke(di), Ke(yn, "HashMapKeysDefault", be, ca), Ke(tr), Ke(Pr, "HashMapValuesDefault", be, Xn), Ke(da, "HashSet", rs, ca, [ua, wr]), ja(Pu), Ke(Na, "Itr"), Ke($h, "KeysItr", be, Na), Ke(za, "ValuesItr", be, Na), Ke(Co, "EntriesItr", be, Na), Ke(qi, "EntryRef", be, be, [Ea]);
            function s(r) {
                var h;
                e: {
                    var $;
                    if (xt(r, wr) ? $ = r.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !0;
                        break e;
                    }
                    for (var N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                        var P = N.next_20eer_k$(), X = P, _e;
                        if (X != null && xt(X, Ea) ? _e = this.containsOtherEntry_yvdc55_k$(X) : _e = !1, !_e) {
                            h = !1;
                            break e;
                        }
                    }
                    h = !0;
                }
                return h;
            }
            mn(Lu, "InternalMap"), Ke(Cr, "InternalHashMap", Bs, be, [Lu]), Ke(is, "LinkedHashMap", xh, An, [Ma]), Ke(ma, "LinkedHashSet", No, da, [ua, wr]), Ke(us, "Exception", Ju, Error), Ke(Rn, "RuntimeException", Uu, us), Ke(ss, "UnsupportedOperationException", va, Rn), Ke(os, "IllegalStateException", Oo, Rn), Ke(ls, "IllegalArgumentException", hr, Rn), Ke(w, "NoSuchElementException", hn, Rn), Ke(O, "IndexOutOfBoundsException", I, Rn), Ke(G, "ArithmeticException", L, Rn), Ke(ee, "ConcurrentModificationException", Z, Rn), Ke(se, "NoWhenBranchMatchedException", re, Rn), Ke(le, "NullPointerException", ie, Rn), Ke(ye, "ClassCastException", fe, Rn), Ke(Ee, "KClassImpl"), Ke(Ie, "PrimitiveKClassImpl", be, Ee), Mi(Ce, "NothingKClassImpl", be, Ee), Ke(Be, "StringBuilder", Ne, be, [l]), Ke(Pe, "AbstractIterator"), Ke(He, "IteratorImpl"), Ke(ut, "ListIteratorImpl", be, He), ja(We), Ke(Fe, "AbstractList", be, Te, [En]), Ke(Ve), Ke(et), ja(it), Ke(lt, "AbstractSet", be, Te, [ua]), Ke(tt, be, be, lt), Ke(Ue, be, be, Te), ja(ct), ja(Xt), Ke(ht, "ArrayDeque", Mt, ta), Mi(Et, "EmptyList", be, be, [En, Ws]), Mi(Gt, "EmptyIterator"), Ke(rr, "IndexedValue"), Ke(Ir, "IndexingIterable"), Ke(Xr, "IndexingIterator"), mn(Er, "MapWithDefault", be, be, [Ma]), Ke(Ur, "IntIterator"), Ke(Wr), Ke(Lr, "ReversedListReadOnly", be, Fe), Ke(Dr), Ke(Kr, "FilteringSequence"), Ke(en), Ke(kn, "FlatteningSequence"), Ke(Pn, "DistinctSequence"), Ke(Ln, "DistinctIterator", be, Pe), Mi(Or, "EmptySet", be, be, [ua]), Mi(Cn, "NaturalOrderComparator", be, be, [Io]), Ke(Br, "EnumEntriesList", be, Fe, [En, Ws]), ja(mi), Ke(bn, "IntProgression"), mn(ka, "ClosedRange"), Ke(jr, "IntRange", be, bn, [ka]), Ke(ia, "IntProgressionIterator", be, Ur), ja(Oa), mn(un, "ClosedFloatingPointRange", be, be, [ka]), Ke(Jn, "ClosedFloatRange", be, be, [un]), Ke(Zn, "Pair"), Ke($a, "Triple");
            function l() { }
            function o() { }
            function c() { }
            function u(r) { return F(r, Yu(r.length)); }
            function _(r, h, $, N, P, X, _e) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, N = N === be ? "" : N, P = P === be ? -1 : P, X = X === be ? "..." : X, _e = _e === be ? null : _e, B(r, Ne(), h, $, N, P, X, _e).toString(); }
            function p(r, h, $, N, P, X, _e) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, N = N === be ? "" : N, P = P === be ? -1 : P, X = X === be ? "..." : X, _e = _e === be ? null : _e, ne(r, Ne(), h, $, N, P, X, _e).toString(); }
            function v(r, h, $, N, P, X, _e) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, N = N === be ? "" : N, P = P === be ? -1 : P, X = X === be ? "..." : X, _e = _e === be ? null : _e, Y(r, Ne(), h, $, N, P, X, _e).toString(); }
            function d(r) { return new jr(0, ce(r)); }
            function g(r) {
                switch (r.length) {
                    case 0: return Qt();
                    case 1: return Ji(r[0]);
                    default: return R(r);
                }
            }
            function k(r) {
                if (r.length === 0)
                    throw m("Array is empty.");
                return r[Q(r)];
            }
            function y(r) { return new jr(0, Q(r)); }
            function j(r) {
                if (r.length === 0)
                    throw m("Array is empty.");
                return r[0];
            }
            function b(r) { var h = bu(r); return Fs(h), Ts(h); }
            function E(r) {
                if (r.length === 0)
                    return r;
                var h = new Int32Array(r.length), $ = ce(r), N = 0;
                if (N <= $)
                    do {
                        var P = N;
                        N = N + 1 | 0, h[$ - P | 0] = r[P];
                    } while (P !== $);
                return h;
            }
            function M(r) {
                for (var h = 0, $ = 0, N = 0, P = r.length; N < P;) {
                    var X = r[N];
                    N = N + 1 | 0, h = h + X, $ = $ + 1 | 0;
                }
                return $ === 0 ? NaN : h / $;
            }
            function R(r) {
                for (var h = an(r.length), $ = 0, N = r.length; $ < N;) {
                    var P = r[$];
                    $ = $ + 1 | 0, h.add_utx5q5_k$(P);
                }
                return h;
            }
            function q(r, h) { return 0 <= h && h <= (r.length - 1 | 0) ? r[h] : null; }
            function S(r) { return r.length - 1 | 0; }
            function F(r, h) {
                for (var $ = 0, N = r.length; $ < N;) {
                    var P = r[$];
                    $ = $ + 1 | 0, h.add_utx5q5_k$(P);
                }
                return h;
            }
            function B(r, h, $, N, P, X, _e, je) {
                $ = $ === be ? ", " : $, N = N === be ? "" : N, P = P === be ? "" : P, X = X === be ? -1 : X, _e = _e === be ? "..." : _e, je = je === be ? null : je, h.append_jgojdo_k$(N);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        je != null ? h.append_jgojdo_k$(je(kt)) : h.append_jgojdo_k$(kt.toString());
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(_e), h.append_jgojdo_k$(P), h;
            }
            function ne(r, h, $, N, P, X, _e, je) {
                $ = $ === be ? ", " : $, N = N === be ? "" : N, P = P === be ? "" : P, X = X === be ? -1 : X, _e = _e === be ? "..." : _e, je = je === be ? null : je, h.append_jgojdo_k$(N);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        je != null ? h.append_jgojdo_k$(je(kt)) : h.append_jgojdo_k$(kt.toString());
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(_e), h.append_jgojdo_k$(P), h;
            }
            function Y(r, h, $, N, P, X, _e, je) {
                $ = $ === be ? ", " : $, N = N === be ? "" : N, P = P === be ? "" : P, X = X === be ? -1 : X, _e = _e === be ? "..." : _e, je = je === be ? null : je, h.append_jgojdo_k$(N);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        Sa(h, kt, je);
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(_e), h.append_jgojdo_k$(P), h;
            }
            function ce(r) { return r.length - 1 | 0; }
            function Q(r) { return r.length - 1 | 0; }
            function he(r, h) {
                if (h == null) {
                    var $ = 0, N = r.length - 1 | 0;
                    if ($ <= N)
                        do {
                            var P = $;
                            if ($ = $ + 1 | 0, r[P] == null)
                                return P;
                        } while ($ <= N);
                }
                else {
                    var X = 0, _e = r.length - 1 | 0;
                    if (X <= _e)
                        do {
                            var je = X;
                            if (X = X + 1 | 0, pr(h, r[je]))
                                return je;
                        } while (X <= _e);
                }
                return -1;
            }
            function ve(r, h, $, N, P, X, _e) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, N = N === be ? "" : N, P = P === be ? -1 : P, X = X === be ? "..." : X, _e = _e === be ? null : _e, J(r, Ne(), h, $, N, P, X, _e).toString(); }
            function J(r, h, $, N, P, X, _e, je) {
                $ = $ === be ? ", " : $, N = N === be ? "" : N, P = P === be ? "" : P, X = X === be ? -1 : X, _e = _e === be ? "..." : _e, je = je === be ? null : je, h.append_jgojdo_k$(N);
                var Le = 0, Je = r.iterator_jk1svi_k$();
                e: for (; Je.hasNext_bitz1p_k$();) {
                    var dt = Je.next_20eer_k$();
                    if (Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        Sa(h, dt, je);
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(_e), h.append_jgojdo_k$(P), h;
            }
            function we(r) {
                if (xt(r, wr)) {
                    var h;
                    switch (r.get_size_woubt6_k$()) {
                        case 0:
                            h = Qt();
                            break;
                        case 1:
                            var $;
                            xt(r, En) ? $ = r.get_c1px32_k$(0) : $ = r.iterator_jk1svi_k$().next_20eer_k$(), h = Ji($);
                            break;
                        default:
                            h = kr(r);
                            break;
                    }
                    return h;
                }
                return ir(yr(r));
            }
            function ae(r, h) { var $ = an(r.get_size_woubt6_k$() + 1 | 0); return $.addAll_h3ej1q_k$(r), $.add_utx5q5_k$(h), $; }
            function W(r) {
                for (var h = vo(r.get_size_woubt6_k$()), $ = 0, N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$(), X = $;
                    $ = X + 1 | 0, h[X] = P;
                }
                return h;
            }
            function Re(r) {
                if (xt(r, wr)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return we(r);
                    var h = Ca(r), $ = qs(h) ? h : Zr();
                    return Fs($), Ts($);
                }
                var N = yr(r);
                return Ru(N), N;
            }
            function qe(r) {
                var h;
                switch (r.get_size_woubt6_k$()) {
                    case 0: throw m("List is empty.");
                    case 1:
                        h = r.get_c1px32_k$(0);
                        break;
                    default: throw sn("List has more than one element.");
                }
                return h;
            }
            function De(r) { return new Ir(ba(r)); }
            function mt(r) {
                if (r.isEmpty_y1axqb_k$())
                    throw m("List is empty.");
                return r.get_c1px32_k$(Ot(r));
            }
            function Nt(r, h) {
                if (xt(h, wr)) {
                    var $ = an(r.get_size_woubt6_k$() + h.get_size_woubt6_k$() | 0);
                    return $.addAll_h3ej1q_k$(r), $.addAll_h3ej1q_k$(h), $;
                }
                else {
                    var N = Zt(r);
                    return Nr(N, h), N;
                }
            }
            function Lt(r) { return we(rn(r)); }
            function $t(r, h) {
                for (var $ = r.iterator_jk1svi_k$(), N = h.iterator_jk1svi_k$(), P = Ar(r, 10), X = Ar(h, 10), _e = Math.min(P, X), je = an(_e); $.hasNext_bitz1p_k$() && N.hasNext_bitz1p_k$();) {
                    var Le = $.next_20eer_k$(), Je = N.next_20eer_k$(), dt = Zs(Le, Je);
                    je.add_utx5q5_k$(dt);
                }
                return je;
            }
            function Fr(r) {
                if (r.isEmpty_y1axqb_k$())
                    throw m("List is empty.");
                return r.get_c1px32_k$(0);
            }
            function vt(r) {
                for (var h = 0, $ = 0, N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$();
                    h = h + P, $ = $ + 1 | 0, Cu($);
                }
                return $ === 0 ? NaN : h / $;
            }
            function Qe(r) {
                var h;
                e: {
                    var $ = r.iterator_jk1svi_k$();
                    if (!$.hasNext_bitz1p_k$()) {
                        h = Qt();
                        break e;
                    }
                    for (var N = Qi(), P = $.next_20eer_k$(); $.hasNext_bitz1p_k$();) {
                        var X = $.next_20eer_k$(), _e = P, je = Zs(_e, X);
                        N.add_utx5q5_k$(je), P = X;
                    }
                    h = N;
                }
                return h;
            }
            function Wt(r) {
                for (var h = new Int32Array(r.get_size_woubt6_k$()), $ = 0, N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$(), X = $;
                    $ = X + 1 | 0, h[X] = P;
                }
                return h;
            }
            function In(r) {
                if (xt(r, wr)) {
                    var h;
                    switch (r.get_size_woubt6_k$()) {
                        case 0:
                            h = wa();
                            break;
                        case 1:
                            var $;
                            xt(r, En) ? $ = r.get_c1px32_k$(0) : $ = r.iterator_jk1svi_k$().next_20eer_k$(), h = dl($);
                            break;
                        default:
                            h = Dt(r, Yu(r.get_size_woubt6_k$()));
                            break;
                    }
                    return h;
                }
                return Dn(Dt(r, No()));
            }
            function kr(r) { return Zt(r); }
            function Sn(r, h) {
                if (!(h >= 0)) {
                    var $ = "Requested element count " + h + " is less than zero.";
                    throw sn(Tn($));
                }
                if (h === 0)
                    return we(r);
                var N;
                if (xt(r, wr)) {
                    var P = r.get_size_woubt6_k$() - h | 0;
                    if (P <= 0)
                        return Qt();
                    if (P === 1)
                        return Ji(ri(r));
                    if (N = an(P), xt(r, En)) {
                        if (xt(r, Ws)) {
                            var X = h, _e = r.get_size_woubt6_k$();
                            if (X < _e)
                                do {
                                    var je = X;
                                    X = X + 1 | 0, N.add_utx5q5_k$(r.get_c1px32_k$(je));
                                } while (X < _e);
                        }
                        else
                            for (var Le = r.listIterator_70e65o_k$(h); Le.hasNext_bitz1p_k$();) {
                                var Je = Le.next_20eer_k$();
                                N.add_utx5q5_k$(Je);
                            }
                        return N;
                    }
                }
                else
                    N = Qi();
                for (var dt = 0, kt = r.iterator_jk1svi_k$(); kt.hasNext_bitz1p_k$();) {
                    var at = kt.next_20eer_k$();
                    dt >= h ? N.add_utx5q5_k$(at) : dt = dt + 1 | 0;
                }
                return ir(N);
            }
            function la(r) { return new Rt(r); }
            function yr(r) { return xt(r, wr) ? kr(r) : Dt(r, Qi()); }
            function _r(r, h) {
                if (xt(r, wr)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return we(r);
                    var $ = Ca(r), N = qs($) ? $ : Zr();
                    return ih(N, h), Ts(N);
                }
                var P = yr(r);
                return _l(P, h), P;
            }
            function ri(r) {
                if (xt(r, En))
                    return mt(r);
                var h = r.iterator_jk1svi_k$();
                if (!h.hasNext_bitz1p_k$())
                    throw m("Collection is empty.");
                for (var $ = h.next_20eer_k$(); h.hasNext_bitz1p_k$();)
                    $ = h.next_20eer_k$();
                return $;
            }
            function Pt(r) {
                var h;
                if (xt(r, wr) ? h = r.get_size_woubt6_k$() <= 1 : h = !1, h)
                    return we(r);
                var $ = yr(r);
                return Eu($), $;
            }
            function Dt(r, h) {
                for (var $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$();
                    h.add_utx5q5_k$(N);
                }
                return h;
            }
            function rn(r) { var h; return xt(r, wr) ? h = Us(r) : h = Dt(r, No()), h; }
            function ba(r) { return function () { return r.iterator_jk1svi_k$(); }; }
            function Rt(r) { this.$this_asSequence_1 = r; }
            z(Rt).iterator_jk1svi_k$ = function () { return this.$this_asSequence_1.iterator_jk1svi_k$(); };
            function ha(r, h) { return h <= -2147483648 ? xn().EMPTY_1 : Os(r, h - 1 | 0); }
            function qn(r, h) { return Js(h > 0, h), Qa.fromClosedRange_y6bqsv_k$(r.first_1, r.last_1, r.step_1 > 0 ? h : -h | 0); }
            function Ia(r, h) { return r < h ? h : r; }
            function po(r, h, $) {
                if (h > $)
                    throw sn("Cannot coerce value to an empty range: maximum " + $ + " is less than minimum " + h + ".");
                return r < h ? h : r > $ ? $ : r;
            }
            function Yi(r, h) {
                if (h.isEmpty_y1axqb_k$())
                    throw sn("Cannot coerce value to an empty range: " + Tn(h) + ".");
                return h.lessThanOrEquals_r7k2jg_k$(r, h.get_start_iypx6h_k$()) && !h.lessThanOrEquals_r7k2jg_k$(h.get_start_iypx6h_k$(), r) ? h.get_start_iypx6h_k$() : h.lessThanOrEquals_r7k2jg_k$(h.get_endInclusive_r07xpi_k$(), r) && !h.lessThanOrEquals_r7k2jg_k$(r, h.get_endInclusive_r07xpi_k$()) ? h.get_endInclusive_r07xpi_k$() : r;
            }
            function pn(r, h) {
                if (xt(h, un))
                    return Yi(r, h);
                if (h.isEmpty_y1axqb_k$())
                    throw sn("Cannot coerce value to an empty range: " + Tn(h) + ".");
                return r < h.get_start_iypx6h_k$() ? h.get_start_iypx6h_k$() : r > h.get_endInclusive_r07xpi_k$() ? h.get_endInclusive_r07xpi_k$() : r;
            }
            function Ya(r, h) { return r < h ? h : r; }
            function Pl(r, h, $) {
                if (h > $)
                    throw sn("Cannot coerce value to an empty range: maximum " + $ + " is less than minimum " + h + ".");
                return r < h ? h : r > $ ? $ : r;
            }
            function eu(r) { return Qa.fromClosedRange_y6bqsv_k$(r.last_1, r.first_1, -r.step_1 | 0); }
            function tu(r, h) { return r > h ? h : r; }
            function mo(r, h) { return r < h ? h : r; }
            function Ff(r, h) { return r > h ? h : r; }
            function Pf(r) { return ni(r, $s); }
            function Ga(r, h) { return new Kr(r, !0, h); }
            function tl(r, h) { return new kn(r, h, jn()); }
            function ni(r, h) { return new Pn(r, h); }
            function $s(r) { return r; }
            function ru(r) { return r; }
            function xs(r) { return r; }
            function Ll(r) { return String.fromCharCode(r); }
            function Dl() { }
            function En() { }
            function wr() { }
            function Ea() { }
            function Ma() { }
            function ua() { }
            function Lf() { }
            function Kt(r, h) { this.name_1 = r, this.ordinal_1 = h; }
            z(Kt).compareTo_30rs7w_k$ = function (r) { return ko(this.ordinal_1, r.ordinal_1); }, z(Kt).compareTo_hpufkf_k$ = function (r) { return this.compareTo_30rs7w_k$(r instanceof Kt ? r : Zr()); }, z(Kt).equals = function (r) { return this === r; }, z(Kt).hashCode = function () { return js(this); }, z(Kt).toString = function () { return this.name_1; };
            function nn(r) { var h = r == null ? null : Tn(r); return h ?? "null"; }
            function ki() { Gi = this, this.MIN_VALUE_1 = new qt(0, -2147483648), this.MAX_VALUE_1 = new qt(-1, 2147483647), this.SIZE_BYTES_1 = 8, this.SIZE_BITS_1 = 64; }
            var Gi;
            function Qn() { return Gi == null && new ki, Gi; }
            function qt(r, h) { Qn(), c.call(this), this.low_1 = r, this.high_1 = h; }
            z(qt).compareTo_222nlo_k$ = function (r) { return wo(this, r); }, z(qt).compareTo_hpufkf_k$ = function (r) { return this.compareTo_222nlo_k$(r instanceof qt ? r : Zr()); }, z(qt).toString = function () { return ii(this, 10); }, z(qt).equals = function (r) { var h; return r instanceof qt ? h = Gn(this, r) : h = !1, h; }, z(qt).hashCode = function () { return du(this); }, z(qt).valueOf = function () { return Ii(this); };
            function rl(r) { var h; return r < 0 ? h = -r : h = r, h; }
            function $i() { }
            function vo(r) { var h = "BooleanArray", $ = go(Array(r), !1); return $.$type$ = h, $; }
            function go(r, h) {
                var $ = 0, N = r.length - 1 | 0;
                if ($ <= N)
                    do {
                        var P = $;
                        $ = $ + 1 | 0, r[P] = h;
                    } while (P !== N);
                return r;
            }
            function nl(r) { var h = "LongArray", $ = go(Array(r), new qt(0, 0)); return $.$type$ = h, $; }
            function Df(r) { var h = "BooleanArray", $ = r.slice(); return $.$type$ = h, $; }
            function xi() { return Es(), bs; }
            var bs;
            function Is() { return Es(), nu; }
            var nu;
            function al() { return Es(), Xi; }
            var Xi;
            function bi() { return Es(), au; }
            var au;
            function iu() { return Es(), Bl; }
            var Bl;
            function il(r) { return Es(), (r | 0) === r ? ku(r) : (Is()[0] = r, n(al()[iu()], 31) + al()[bi()] | 0); }
            var sl;
            function Es() { sl || (sl = !0, bs = new ArrayBuffer(8), nu = new Float64Array(xi()), new Float32Array(xi()), Xi = new Int32Array(xi()), Is()[0] = -1, au = al()[0] !== 0 ? 1 : 0, Bl = 1 - bi() | 0); }
            function ai() { return nr(), su; }
            var su;
            function ol() { return nr(), ou; }
            var ou;
            function Hl() { return nr(), lu; }
            var lu;
            function hu() { return nr(), uu; }
            var uu;
            function Aa() { return nr(), Yl; }
            var Yl;
            function fu() { return nr(), cu; }
            var cu;
            function wo(r, h) {
                if (nr(), Gn(r, h))
                    return 0;
                var $ = fa(r), N = fa(h);
                return $ && !N ? -1 : !$ && N ? 1 : fa(As(r, h)) ? -1 : 1;
            }
            function Ms(r) { return nr(), r.low_1; }
            function Ii(r) { return nr(), r.high_1 * 4294967296 + Bf(r); }
            function ii(r, h) {
                if (nr(), oi(r))
                    return "0";
                if (fa(r))
                    if (Gn(r, Aa())) {
                        var $ = si(h), N = Vn(r, $), P = Ms(As(Ra(N, $), r)), X = ii(N, h);
                        return X + P.toString(h);
                    }
                    else
                        return "-" + ii(ln(r), h);
                for (var _e = 9, je = yo(Math.pow(h, _e)), Le = r, Je = "";;) {
                    var dt = Vn(Le, je), kt = Ms(As(Le, Ra(dt, je))), at = kt.toString(h);
                    if (Le = dt, oi(Le))
                        return at + Je;
                    for (; at.length < _e;)
                        at = "0" + at;
                    Je = at + Je;
                }
            }
            function Gn(r, h) { return nr(), r.high_1 === h.high_1 && r.low_1 === h.low_1; }
            function du(r) { return nr(), r.low_1 ^ r.high_1; }
            function si(r) { return nr(), new qt(r, r < 0 ? -1 : 0); }
            function fa(r) { return nr(), r.high_1 < 0; }
            function As(r, h) { return nr(), Ui(r, ln(h)); }
            function Bf(r) { return nr(), r.low_1 >= 0 ? r.low_1 : 4294967296 + r.low_1; }
            function oi(r) { return nr(), r.high_1 === 0 && r.low_1 === 0; }
            function Ra(r, h) {
                if (nr(), oi(r))
                    return ai();
                if (oi(h))
                    return ai();
                if (Gn(r, Aa()))
                    return _u(h) ? Aa() : ai();
                if (Gn(h, Aa()))
                    return _u(r) ? Aa() : ai();
                if (fa(r)) {
                    var $;
                    return fa(h) ? $ = Ra(ln(r), ln(h)) : $ = ln(Ra(ln(r), h)), $;
                }
                else if (fa(h))
                    return ln(Ra(r, ln(h)));
                if (Xa(r, fu()) && Xa(h, fu()))
                    return yo(Ii(r) * Ii(h));
                var N = r.high_1 >>> 16 | 0, P = r.high_1 & 65535, X = r.low_1 >>> 16 | 0, _e = r.low_1 & 65535, je = h.high_1 >>> 16 | 0, Le = h.high_1 & 65535, Je = h.low_1 >>> 16 | 0, dt = h.low_1 & 65535, kt = 0, at = 0, Ut = 0, fn = 0;
                return fn = fn + n(_e, dt) | 0, Ut = Ut + (fn >>> 16 | 0) | 0, fn = fn & 65535, Ut = Ut + n(X, dt) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, Ut = Ut + n(_e, Je) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, at = at + n(P, dt) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, at = at + n(X, Je) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, at = at + n(_e, Le) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, kt = kt + (((n(N, dt) + n(P, Je) | 0) + n(X, Le) | 0) + n(_e, je) | 0) | 0, kt = kt & 65535, new qt(Ut << 16 | fn, kt << 16 | at);
            }
            function ln(r) { return nr(), Ui(Rs(r), new qt(1, 0)); }
            function yo(r) {
                if (nr(), sh(r))
                    return ai();
                if (r <= -9223372036854776e3)
                    return Aa();
                if (r + 1 >= 9223372036854776e3)
                    return hu();
                if (r < 0)
                    return ln(yo(-r));
                var h = 4294967296, $ = r % h | 0, N = r / h | 0;
                return new qt($, N);
            }
            function Ui(r, h) { nr(); var $ = r.high_1 >>> 16 | 0, N = r.high_1 & 65535, P = r.low_1 >>> 16 | 0, X = r.low_1 & 65535, _e = h.high_1 >>> 16 | 0, je = h.high_1 & 65535, Le = h.low_1 >>> 16 | 0, Je = h.low_1 & 65535, dt = 0, kt = 0, at = 0, Ut = 0; return Ut = Ut + (X + Je | 0) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, at = at + (P + Le | 0) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, kt = kt + (N + je | 0) | 0, dt = dt + (kt >>> 16 | 0) | 0, kt = kt & 65535, dt = dt + ($ + _e | 0) | 0, dt = dt & 65535, new qt(at << 16 | Ut, dt << 16 | kt); }
            function _u(r) { return nr(), (r.low_1 & 1) === 1; }
            function Xa(r, h) { return nr(), wo(r, h) < 0; }
            function Rs(r) { return nr(), new qt(~r.low_1, ~r.high_1); }
            function Vn(r, h) {
                if (nr(), oi(h))
                    throw Zu("division by zero");
                if (oi(r))
                    return ai();
                if (Gn(r, Aa())) {
                    if (Gn(h, ol()) || Gn(h, Hl()))
                        return Aa();
                    if (Gn(h, Aa()))
                        return ol();
                    var $ = ll(r, 1), N = Gl(Vn($, h), 1);
                    if (Gn(N, ai()))
                        return fa(h) ? ol() : Hl();
                    var P = As(r, Ra(h, N));
                    return Ui(N, Vn(P, h));
                }
                else if (Gn(h, Aa()))
                    return ai();
                if (fa(r)) {
                    var X;
                    return fa(h) ? X = Vn(ln(r), ln(h)) : X = ln(Vn(ln(r), h)), X;
                }
                else if (fa(h))
                    return ln(Vn(r, ln(h)));
                for (var _e = ai(), je = r; li(je, h);) {
                    for (var Le = Ii(je) / Ii(h), Je = Math.max(1, Math.floor(Le)), dt = Math.ceil(Math.log(Je) / Math.LN2), kt = dt <= 48 ? 1 : Math.pow(2, dt - 48), at = yo(Je), Ut = Ra(at, h); fa(Ut) || Hf(Ut, je);)
                        Je = Je - kt, at = yo(Je), Ut = Ra(at, h);
                    oi(at) && (at = ol()), _e = Ui(_e, at), je = As(je, Ut);
                }
                return _e;
            }
            function ll(r, h) { nr(); var $ = h & 63; return $ === 0 ? r : $ < 32 ? new qt(r.low_1 >>> $ | 0 | r.high_1 << (32 - $ | 0), r.high_1 >> $) : new qt(r.high_1 >> ($ - 32 | 0), r.high_1 >= 0 ? 0 : -1); }
            function Gl(r, h) { nr(); var $ = h & 63; return $ === 0 ? r : $ < 32 ? new qt(r.low_1 << $, r.high_1 << $ | (r.low_1 >>> (32 - $ | 0) | 0)) : new qt(0, r.low_1 << ($ - 32 | 0)); }
            function Hf(r, h) { return nr(), wo(r, h) > 0; }
            function li(r, h) { return nr(), wo(r, h) >= 0; }
            function Xl(r, h) { return nr(), new qt(r.low_1 & h.low_1, r.high_1 & h.high_1); }
            function pu(r, h) { return nr(), new qt(r.low_1 | h.low_1, r.high_1 | h.high_1); }
            function Ul(r, h) { return nr(), new qt(r.low_1 ^ h.low_1, r.high_1 ^ h.high_1); }
            function Yf(r, h) {
                nr();
                var $ = h & 63;
                if ($ === 0)
                    return r;
                if ($ < 32)
                    return new qt(r.low_1 >>> $ | 0 | r.high_1 << (32 - $ | 0), r.high_1 >>> $ | 0);
                var N;
                return $ === 32 ? N = new qt(r.high_1, 0) : N = new qt(r.high_1 >>> ($ - 32 | 0) | 0, 0), N;
            }
            function mu(r) { return nr(), cr(r) && r.$type$ === "LongArray"; }
            function Gf(r) { return nr(), r != null ? mu(r) : !1; }
            var hl;
            function nr() {
                if (!hl) {
                    hl = !0, su = si(0), ou = si(1), lu = si(-1), uu = new qt(-1, 2147483647), Yl = new qt(0, -2147483648), cu = si(16777216);
                    var r = Array;
                    new Ie(r, "LongArray", Gf);
                }
            }
            function Xf(r) {
                var h = r;
                if (h == null)
                    return 0;
                var $ = 1, N = 0, P = h.length;
                if (N < P)
                    do {
                        var X = N;
                        N = N + 1 | 0, $ = n($, 31) + wn(h[X]) | 0;
                    } while (N < P);
                return $;
            }
            function Uf(r, h) {
                var $ = r, N = h;
                if ($ === N)
                    return !0;
                if ($ == null || N == null || !$u(N) || $.length != N.length)
                    return !1;
                var P = 0, X = $.length;
                if (P < X)
                    do {
                        var _e = P;
                        if (P = P + 1 | 0, !pr($[_e], N[_e]))
                            return !1;
                    } while (P < X);
                return !0;
            }
            function Wf(r) { return v(r, ", ", "[", "]", be, be, Kf); }
            function Kf(r) { return Tn(r); }
            function ko(r, h) {
                var $;
                switch (typeof r) {
                    case "number":
                        var N;
                        typeof h == "number" ? N = vu(r, h) : h instanceof qt ? N = vu(r, Ii(h)) : N = Wl(r, h), $ = N;
                        break;
                    case "string":
                    case "boolean":
                    case "bigint":
                        $ = Wl(r, h);
                        break;
                    default:
                        $ = Jf(r, h);
                        break;
                }
                return $;
            }
            function vu(r, h) {
                var $;
                if (r < h)
                    $ = -1;
                else if (r > h)
                    $ = 1;
                else if (r === h) {
                    var N;
                    if (r !== 0)
                        N = 0;
                    else {
                        var P = 1 / r, X;
                        P === 1 / h ? X = 0 : P < 0 ? X = -1 : X = 1, N = X;
                    }
                    $ = N;
                }
                else
                    r !== r ? $ = h !== h ? 0 : 1 : $ = -1;
                return $;
            }
            function Wl(r, h) { return r < h ? -1 : r > h ? 1 : 0; }
            function Jf(r, h) { return r.compareTo_hpufkf_k$(h); }
            function js(r) { return Kl(r); }
            function Kl(r) {
                if (!("kotlinHashCodeValue$" in r)) {
                    var h = Jl(), $ = new Object;
                    $.value = h, $.enumerable = !1, Object.defineProperty(r, "kotlinHashCodeValue$", $);
                }
                return r.kotlinHashCodeValue$;
            }
            function Jl() { return Math.random() * 4294967296 | 0; }
            function wn(r) {
                if (r == null)
                    return 0;
                var h = typeof r, $;
                switch (h) {
                    case "object":
                        $ = typeof r.hashCode == "function" ? r.hashCode() : Kl(r);
                        break;
                    case "function":
                        $ = Ss(r) ? ul(r) : Kl(r);
                        break;
                    case "number":
                        $ = il(r);
                        break;
                    case "boolean":
                        $ = $o(r);
                        break;
                    case "string":
                        $ = gu(String(r));
                        break;
                    case "bigint":
                        $ = Zf(r);
                        break;
                    case "symbol":
                        $ = Qf(r);
                        break;
                    default:
                        $ = (function () { throw new Error("Unexpected typeof `" + h + "`"); })();
                        break;
                }
                return $;
            }
            function pr(r, h) {
                if (r == null)
                    return h == null;
                if (h == null)
                    return !1;
                if (typeof r == "object" && typeof r.equals == "function")
                    return r.equals(h);
                if (r !== r)
                    return h !== h;
                if (typeof r == "number" && typeof h == "number") {
                    var $;
                    if (r === h) {
                        var N;
                        if (r !== 0)
                            N = !0;
                        else {
                            var P = 1 / r;
                            N = P === 1 / h;
                        }
                        $ = N;
                    }
                    else
                        $ = !1;
                    return $;
                }
                if (Ss(r) && Ss(h)) {
                    if (r === h)
                        return !0;
                    if (r.$id != h.$id || r.$flags != h.$flags || r.$arity != h.$arity)
                        return !1;
                    if (r.$bound == null && h.$bound == null || r.$bound === h.$bound)
                        return !0;
                    if (!cr(r.$bound) || !cr(h.$bound))
                        return !1;
                    var X = r.$bound, _e = h.$bound;
                    return Uf(X, _e);
                }
                return r === h;
            }
            function Tn(r) { var h; return r == null ? h = "null" : $u(r) ? h = "[...]" : typeof r.toString != "function" ? h = Cs(r) : h = r.toString(), h; }
            function Jt(r) { return r = r === be ? null : r, Object.create(r); }
            function ul(r) {
                var h = r.$flags;
                h = n(31, h) + wn(r.$id) | 0;
                var $ = n(31, h), N = r.$arity;
                h = $ + (N ?? -1) | 0;
                var P = r.$bound;
                if (P != null && cr(P)) {
                    var X = P;
                    h = n(31, h) + Xf(X) | 0;
                }
                return h;
            }
            function $o(r) { return r ? 1231 : 1237; }
            function gu(r) {
                var h = 0, $ = r.length, N = 0, P = $ - 1 | 0;
                if (N <= P)
                    do {
                        var X = N;
                        N = N + 1 | 0;
                        var _e = r.charCodeAt(X);
                        h = n(h, 31) + _e | 0;
                    } while (X !== P);
                return h;
            }
            function Zf(r) {
                var h = BigInt(32), $ = BigInt(4294967295), N = rl(r), P = 0, X;
                r < 0 ? X = -1 : X = 1;
                var _e = X;
                e: for (;;) {
                    if (N == 0)
                        break e;
                    var je = N & $, Le = Number(je);
                    P = n(31, P) + Le | 0, N = N >> h;
                }
                return n(P, _e);
            }
            function Qf(r) {
                var h = Zl(r) ? Ql() : Vl(), $ = h.get(r);
                if ($ !== be)
                    return $;
                var N = Jl();
                return h.set(r, N), N;
            }
            function Cs(r) { return Object.prototype.toString.call(r); }
            function Zl(r) { return Symbol.keyFor(r) != be; }
            function Ql() { return eh === be && (eh = new Map), eh; }
            function Vl() { return th === be && (th = new WeakMap), th; }
            var eh, th;
            function er(r, h) { Error.captureStackTrace != null ? Error.captureStackTrace(r, h) : r.stack = new Error().stack; }
            function z(r) { return r.prototype; }
            function Ei(r, h) {
                var $;
                if (rh(r)) {
                    var N;
                    if (rh(h))
                        N = r;
                    else {
                        var P = null;
                        N = P ?? be;
                    }
                    $ = N;
                }
                else
                    $ = r ?? be;
                return $;
            }
            function rh(r) { return r === be; }
            function Wi(r, h, $) { Ns(r, "message", Ei(h, $)), Ns(r, "cause", $), Ns(r, "name", Object.getPrototypeOf(r).constructor.name); }
            function Ns(r, h, $) { Object.defineProperty(r, h, { configurable: !0, writable: !0, value: $ }); }
            function wu() { throw re(); }
            function yu() { throw ie(); }
            function Zr() { throw fe(); }
            function Mn(r) { var h; return r == null ? yu() : h = r, h; }
            function xo(r, h, $, N, P, X) { var _e = be; return { kind: r, simpleName: h, associatedObjectKey: N, associatedObjects: P, suspendArity: X, $kClass$: _e, defaultConstructor: $ }; }
            function Ke(r, h, $, N, P, X, _e, je) { var Le = "class"; Ki(Le, r, h, $, N, P, X, _e, je); }
            function Ki(r, h, $, N, P, X, _e, je, Le) {
                P != null && (h.prototype = Object.create(P.prototype), h.prototype.constructor = h);
                var Je = xo(r, $, N, je, Le, _e);
                h.$metadata$ = Je;
                var dt = h.prototype;
                if (X != null)
                    for (var kt = 0, at = X.length; kt < at;) {
                        var Ut = X[kt];
                        kt = kt + 1 | 0, Object.assign(dt, Ut.prototype), dt[Ut.Symbol] = !0;
                    }
                r === "interface" && (h.Symbol = Vf());
            }
            function Vf() { return "#__interface_" + ec(); }
            function ec() { return zs === be && (zs = 0), zs = zs + 1 | 0, zs; }
            var zs;
            function Mi(r, h, $, N, P, X, _e, je) { var Le = "object"; Ki(Le, r, h, $, N, P, X, _e, je); }
            function mn(r, h, $, N, P, X, _e, je) { var Le = "interface"; Ki(Le, r, h, $, N, P, X, _e, je); }
            function ja(r, h, $, N) { Mi(r, "Companion", be, h, $, N, be, be); }
            function tc(r) { return r << 24 >> 24; }
            function ku(r) { var h; return r instanceof qt ? h = Ms(r) : h = rc(r), h; }
            function rc(r) { var h; return r > 2147483647 ? h = 2147483647 : r < -2147483648 ? h = -2147483648 : h = r | 0, h; }
            function Os(r, h) { return new jr(r, h); }
            function nc(r, h, $, N, P, X) { return r.callableName = P, r.$flags = $, r.$arity = h, r.$id = N, r.$bound = X, r; }
            function $u(r) { return cr(r) || a(r); }
            function Ss(r) { return typeof r == "function" && r.$flags != null && r.$arity != null; }
            function cr(r) { return Array.isArray(r); }
            function xt(r, h) { return r[h.Symbol] === !0; }
            function qs(r) { var h; return cr(r) ? h = !r.$type$ : h = !1, h; }
            function nh(r) { var h; return typeof r == "number" ? h = !0 : h = r instanceof qt, h; }
            function fl(r) { var h = typeof r; return h === "string" || h === "boolean" || nh(r) || xt(r, o); }
            function xu(r) { return typeof r == "string" || xt(r, l); }
            var be;
            function Ts(r) { return new ar(r); }
            function ah(r, h) {
                if (!(h >= 0)) {
                    var $ = "Invalid new array size: " + h + ".";
                    throw sn(Tn($));
                }
                var N = r.length, P;
                if (h < 16 || N < 16)
                    P = me(r, new Int32Array(h));
                else if (h > N) {
                    var X = new Int32Array(h);
                    X.set(r), P = X;
                }
                else
                    P = r.slice(0, h);
                return P;
            }
            function bu(r) { return [].slice.call(r); }
            function Fs(r) { r.length > 1 && ml(r); }
            function ih(r, h) { r.length > 1 && Vi(r, h); }
            function bo(r, h, $, N) { $ = $ === be ? 0 : $, N = N === be ? r.length : N, Ge.checkRangeIndexes_mmy49x_k$($, N, r.length), r.fill(h, $, N); }
            function Iu(r, h) {
                if (!(h >= 0)) {
                    var $ = "Invalid new array size: " + h + ".";
                    throw sn(Tn($));
                }
                return $e(r, h, null);
            }
            function Eu(r) {
                var h = (r.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
                if (h < 0)
                    return ea;
                var $ = Ot(r), N = 0;
                if (N <= h)
                    do {
                        var P = N;
                        N = N + 1 | 0;
                        var X = r.get_c1px32_k$(P);
                        r.set_82063s_k$(P, r.get_c1px32_k$($)), r.set_82063s_k$($, X), $ = $ - 1 | 0;
                    } while (P !== h);
            }
            function Io() { }
            function Mu(r) {
                for (var h = xh(), $ = r.sourceIterator_2zqxcn_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$(), P = r.keyOf_d1fr09_k$(N), X = h.get_wei43m_k$(P), _e = (X == null && !h.containsKey_aw81wo_k$(P) ? 0 : X) + 1 | 0;
                    h.put_4fpzoq_k$(P, _e);
                }
                return h;
            }
            function sh(r) { return r !== r; }
            function ac(r) { return !Eo(r) && !oh(r); }
            function ic(r) { return !Ps(r) && !sh(r); }
            function Au(r) { var h; return r === 0 ? h = 0 : h = 1 << (31 - i(r) | 0), h; }
            function Eo(r) { return r === 1 / 0 || r === -1 / 0; }
            function oh(r) { return r !== r; }
            function Ps(r) { return r === 1 / 0 || r === -1 / 0; }
            function cl() { }
            z(cl).toString = function () { return "kotlin.Unit"; };
            var ea;
            function lh(r) { return Vt(r); }
            function sc(r, h) { return h; }
            function oc(r, h) { return Array(h); }
            function Ru(r) { ju(r, gn()); }
            function Ji(r) { var h = [r]; return new ar(h); }
            function dl(r) { return na([r]); }
            function _l(r, h) { ju(r, h); }
            function lr(r, h, $, N, P) {
                Ge.checkRangeIndexes_mmy49x_k$(N, P, r.length);
                var X = P - N | 0;
                if (Ge.checkRangeIndexes_mmy49x_k$($, $ + X | 0, h.length), a(h) && a(r)) {
                    var _e = r.subarray(N, P);
                    h.set(_e, $);
                }
                else if (r !== h || $ <= N) {
                    var je = 0;
                    if (je < X)
                        do {
                            var Le = je;
                            je = je + 1 | 0, h[$ + Le | 0] = r[N + Le | 0];
                        } while (je < X);
                }
                else {
                    var Je = X - 1 | 0;
                    if (0 <= Je)
                        do {
                            var dt = Je;
                            Je = Je + -1 | 0, h[$ + dt | 0] = r[N + dt | 0];
                        } while (0 <= Je);
                }
            }
            function Zi(r) { return r; }
            function ju(r, h) {
                if (r.get_size_woubt6_k$() <= 1)
                    return ea;
                var $ = Ca(r);
                Vi($, h);
                var N = 0, P = $.length;
                if (N < P)
                    do {
                        var X = N;
                        N = N + 1 | 0, r.set_82063s_k$(X, $[X]);
                    } while (N < P);
            }
            function Ca(r) { var h; return r.toArray !== void 0 ? h = r.toArray() : h = lh(r), h; }
            function Cu(r) { return r < 0 && sr(), r; }
            function hi(r) { return r < 0 && gr(), r; }
            function Xn() { Te.call(this); }
            z(Xn).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = this.iterator_jk1svi_k$(); h.hasNext_bitz1p_k$();)
                    if (pr(h.next_20eer_k$(), r))
                        return h.remove_ldkf9o_k$(), !0;
                return !1;
            }, z(Xn).addAll_h3ej1q_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = !1, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$();
                    this.add_utx5q5_k$(N) && (h = !0);
                }
                return h;
            }, z(Xn).toJSON = function () { return this.toArray(); }, z(Xn).checkIsMutable_jn1ih0_k$ = function () { };
            function ui(r) { this.$this_1 = r, this.index_1 = 0, this.last_1 = -1; }
            z(ui).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, z(ui).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw hn();
                var r = this, h = this.index_1;
                return this.index_1 = h + 1 | 0, r.last_1 = h, this.$this_1.get_c1px32_k$(this.last_1);
            }, z(ui).remove_ldkf9o_k$ = function () {
                if (this.last_1 === -1) {
                    var r = "Call next() or previous() before removing element from the iterator.";
                    throw So(Tn(r));
                }
                this.$this_1.removeAt_6niowx_k$(this.last_1), this.index_1 = this.last_1, this.last_1 = -1;
            };
            function Ai(r, h) { this.$this_2 = r, ui.call(this, r), Ge.checkPositionIndex_w4k0on_k$(h, this.$this_2.get_size_woubt6_k$()), this.index_1 = h; }
            z(Ai).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, z(Ai).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw hn();
                var r = this;
                return this.index_1 = this.index_1 - 1 | 0, r.last_1 = this.index_1, this.$this_2.get_c1px32_k$(this.last_1);
            };
            function ta() { Xn.call(this), this.modCount_1 = 0; }
            z(ta).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.add_dl6gt3_k$(this.get_size_woubt6_k$(), r), !0; }, z(ta).addAll_h0epyi_k$ = function (r, h) {
                Ge.checkPositionIndex_w4k0on_k$(r, this.get_size_woubt6_k$()), this.checkIsMutable_jn1ih0_k$();
                for (var $ = r, N = !1, P = h.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                    var X = P.next_20eer_k$(), _e = $;
                    $ = _e + 1 | 0, this.add_dl6gt3_k$(_e, X), N = !0;
                }
                return N;
            }, z(ta).iterator_jk1svi_k$ = function () { return new ui(this); }, z(ta).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) >= 0; }, z(ta).indexOf_si1fv9_k$ = function (r) {
                var h;
                e: {
                    for (var $ = 0, N = this.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                        var P = N.next_20eer_k$();
                        if (pr(P, r)) {
                            h = $;
                            break e;
                        }
                        $ = $ + 1 | 0;
                    }
                    h = -1;
                }
                return h;
            }, z(ta).listIterator_70e65o_k$ = function (r) { return new Ai(this, r); }, z(ta).equals = function (r) { return r === this ? !0 : r != null && xt(r, En) ? Ge.orderedEquals_jt170c_k$(this, r) : !1; }, z(ta).hashCode = function () { return Ge.orderedHashCode_srkix_k$(this); };
            function Fn() { rt.call(this), this.keysView_1 = null, this.valuesView_1 = null; }
            z(Fn).createKeysView_aa1bmb_k$ = function () { return new yn(this); }, z(Fn).createValuesView_4isqvv_k$ = function () { return new Pr(this); }, z(Fn).get_keys_wop4xp_k$ = function () {
                var r = this.keysView_1, h;
                if (r == null) {
                    var $ = this.createKeysView_aa1bmb_k$();
                    this.keysView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, z(Fn).get_values_ksazhn_k$ = function () {
                var r = this.valuesView_1, h;
                if (r == null) {
                    var $ = this.createValuesView_4isqvv_k$();
                    this.valuesView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, z(Fn).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = this.get_entries_p20ztl_k$().iterator_jk1svi_k$(); h.hasNext_bitz1p_k$();) {
                    var $ = h.next_20eer_k$(), N = $.get_key_18j28a_k$();
                    if (pr(r, N)) {
                        var P = $.get_value_j01efc_k$();
                        return h.remove_ldkf9o_k$(), P;
                    }
                }
                return null;
            }, z(Fn).checkIsMutable_jn1ih0_k$ = function () { };
            function ca() { Xn.call(this); }
            z(ca).equals = function (r) { return r === this ? !0 : r != null && xt(r, ua) ? gt.setEquals_mjzluv_k$(this, r) : !1; }, z(ca).hashCode = function () { return gt.unorderedHashCode_8c2ypq_k$(this); };
            function Nu(r) {
                if (!(r >= 0)) {
                    var h = "capacity must be non-negative.";
                    throw sn(Tn(h));
                }
                return Array(r);
            }
            function zu(r, h, $) { r.fill(null, h, $); }
            function Ou(r, h) { return Iu(r, h); }
            function Su(r, h) { r[h] = null; }
            function Mo() { hh = this; var r = this, h = an(0); h.isReadOnly_1 = !0, r.Empty_1 = h; }
            var hh;
            function qu() { return hh == null && new Mo, hh; }
            function lc(r) { var h = []; return ar.call(r, h), r; }
            function Qi() { return lc(Jt(z(ar))); }
            function Tu(r, h) {
                var $ = [];
                if (ar.call(h, $), !(r >= 0)) {
                    var N = "Negative initial capacity: " + r;
                    throw sn(Tn(N));
                }
                return h;
            }
            function an(r) { return Tu(r, Jt(z(ar))); }
            function Un(r, h) { var $ = Ca(r); return ar.call(h, $), h; }
            function Zt(r) { return Un(r, Jt(z(ar))); }
            function xr(r, h) { var $ = r.get_size_woubt6_k$(); return r.array_1.length = r.get_size_woubt6_k$() + h | 0, $; }
            function fi(r, h) { return Ge.checkElementIndex_s0yg86_k$(h, r.get_size_woubt6_k$()), h; }
            function Ua(r, h) { return Ge.checkPositionIndex_w4k0on_k$(h, r.get_size_woubt6_k$()), h; }
            function ar(r) { qu(), ta.call(this), this.array_1 = r, this.isReadOnly_1 = !1; }
            z(ar).get_size_woubt6_k$ = function () { return this.array_1.length; }, z(ar).get_c1px32_k$ = function (r) { return this.array_1[fi(this, r)]; }, z(ar).set_82063s_k$ = function (r, h) { this.checkIsMutable_jn1ih0_k$(), fi(this, r); var $ = this.array_1[r]; return this.array_1[r] = h, $; }, z(ar).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.array_1.push(r), this.modCount_1 = this.modCount_1 + 1 | 0, !0; }, z(ar).add_dl6gt3_k$ = function (r, h) { this.checkIsMutable_jn1ih0_k$(), this.array_1.splice(Ua(this, r), 0, h), this.modCount_1 = this.modCount_1 + 1 | 0; }, z(ar).addAll_h3ej1q_k$ = function (r) {
                if (this.checkIsMutable_jn1ih0_k$(), r.isEmpty_y1axqb_k$())
                    return !1;
                for (var h = xr(this, r.get_size_woubt6_k$()), $ = 0, N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$(), X = $;
                    $ = X + 1 | 0;
                    var _e = hi(X);
                    this.array_1[h + _e | 0] = P;
                }
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, z(ar).addAll_h0epyi_k$ = function (r, h) {
                if (this.checkIsMutable_jn1ih0_k$(), Ua(this, r), r === this.get_size_woubt6_k$())
                    return this.addAll_h3ej1q_k$(h);
                if (h.isEmpty_y1axqb_k$())
                    return !1;
                var $ = this.array_1.splice(r);
                this.addAll_h3ej1q_k$(h);
                var N = xr(this, $.length), P = $.length, X = 0;
                if (X < P)
                    do {
                        var _e = X;
                        X = X + 1 | 0, this.array_1[N + _e | 0] = $[_e];
                    } while (X < P);
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, z(ar).removeAt_6niowx_k$ = function (r) { this.checkIsMutable_jn1ih0_k$(), fi(this, r), this.modCount_1 = this.modCount_1 + 1 | 0; var h; return r === Ot(this) ? h = this.array_1.pop() : h = this.array_1.splice(r, 1)[0], h; }, z(ar).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                var h = 0, $ = this.array_1.length - 1 | 0;
                if (h <= $)
                    do {
                        var N = h;
                        if (h = h + 1 | 0, pr(this.array_1[N], r))
                            return this.array_1.splice(N, 1), this.modCount_1 = this.modCount_1 + 1 | 0, !0;
                    } while (h <= $);
                return !1;
            }, z(ar).indexOf_si1fv9_k$ = function (r) { return he(this.array_1, r); }, z(ar).toString = function () { return Wf(this.array_1); }, z(ar).toArray_jjyjqa_k$ = function () { return [].slice.call(this.array_1); }, z(ar).toArray = function () { return this.toArray_jjyjqa_k$(); }, z(ar).checkIsMutable_jn1ih0_k$ = function () {
                if (this.isReadOnly_1)
                    throw va();
            };
            var pl;
            function Vi(r, h) {
                if (Ls()) {
                    var $ = es(h);
                    r.sort($);
                }
                else
                    Ds(r, 0, S(r), h);
            }
            function ml(r) {
                if (Ls()) {
                    var h = Ri;
                    r.sort(h);
                }
                else
                    Ds(r, 0, S(r), gn());
            }
            function Ls() {
                var r = pl;
                if (r != null)
                    return r;
                pl = !1;
                var h = [], $ = 0;
                if ($ < 600)
                    do {
                        var N = $;
                        $ = $ + 1 | 0, h.push(N);
                    } while ($ < 600);
                var P = ts;
                h.sort(P);
                var X = 1, _e = h.length;
                if (X < _e)
                    do {
                        var je = X;
                        X = X + 1 | 0;
                        var Le = h[je - 1 | 0], Je = h[je];
                        if ((Le & 3) === (Je & 3) && Le >= Je)
                            return !1;
                    } while (X < _e);
                return pl = !0, !0;
            }
            function Ds(r, h, $, N) {
                var P = r.length, X = Array(P), _e = uh(r, X, h, $, N);
                if (_e !== r) {
                    var je = h;
                    if (je <= $)
                        do {
                            var Le = je;
                            je = je + 1 | 0, r[Le] = _e[Le];
                        } while (Le !== $);
                }
            }
            function uh(r, h, $, N, P) {
                if ($ === N)
                    return r;
                var X = ($ + N | 0) / 2 | 0, _e = uh(r, h, $, X, P), je = uh(r, h, X + 1 | 0, N, P), Le = _e === h ? r : h, Je = $, dt = X + 1 | 0, kt = $;
                if (kt <= N)
                    do {
                        var at = kt;
                        if (kt = kt + 1 | 0, Je <= X && dt <= N) {
                            var Ut = _e[Je], fn = je[dt];
                            P.compare(Ut, fn) <= 0 ? (Le[at] = Ut, Je = Je + 1 | 0) : (Le[at] = fn, dt = dt + 1 | 0);
                        }
                        else
                            Je <= X ? (Le[at] = _e[Je], Je = Je + 1 | 0) : (Le[at] = je[dt], dt = dt + 1 | 0);
                    } while (at !== N);
                return Le;
            }
            function es(r) { return function (h, $) { return r.compare(h, $); }; }
            function Ri(r, h) { return ko(r, h); }
            function ts(r, h) { return (r & 3) - (h & 3) | 0; }
            function fh(r, h) { return Fn.call(h), An.call(h), h.internalMap_1 = r, h; }
            function ji(r) { return fh(Bs(), r), r; }
            function vl() { return ji(Jt(z(An))); }
            function Ci(r, h, $) { return fh(Ys(r, h), $), $; }
            function ch(r, h) { return Ci(r, 1, h), h; }
            z(An).containsKey_aw81wo_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, z(An).containsValue_yf2ykl_k$ = function (r) { return this.internalMap_1.containsValue_yf2ykl_k$(r); }, z(An).createKeysView_aa1bmb_k$ = function () { return new Wa(this.internalMap_1); }, z(An).createValuesView_4isqvv_k$ = function () { return new Gr(this.internalMap_1); }, z(An).get_entries_p20ztl_k$ = function () {
                var r = this.entriesView_1, h;
                if (r == null) {
                    var $ = new ci(this.internalMap_1);
                    this.entriesView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, z(An).get_wei43m_k$ = function (r) { return this.internalMap_1.get_wei43m_k$(r); }, z(An).put_4fpzoq_k$ = function (r, h) { return this.internalMap_1.put_4fpzoq_k$(r, h); }, z(An).remove_gppy8k_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r); }, z(An).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function An() { this.entriesView_1 = null; }
            function Wa(r) { ca.call(this), this.backing_1 = r; }
            z(Wa).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, z(Wa).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, z(Wa).contains_aljjnj_k$ = function (r) { return this.backing_1.contains_vbgn2f_k$(r); }, z(Wa).add_utx5q5_k$ = function (r) { throw va(); }, z(Wa).addAll_h3ej1q_k$ = function (r) { throw va(); }, z(Wa).remove_cedx0m_k$ = function (r) { return this.backing_1.removeKey_ijmwbh_k$(r); }, z(Wa).iterator_jk1svi_k$ = function () { return this.backing_1.keysIterator_mjslfm_k$(); }, z(Wa).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Gr(r) { Xn.call(this), this.backing_1 = r; }
            z(Gr).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, z(Gr).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, z(Gr).contains_m22g8e_k$ = function (r) { return this.backing_1.containsValue_yf2ykl_k$(r); }, z(Gr).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, z(Gr).add_sqnzo4_k$ = function (r) { throw va(); }, z(Gr).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, z(Gr).addAll_h3ejgd_k$ = function (r) { throw va(); }, z(Gr).addAll_h3ej1q_k$ = function (r) { return this.addAll_h3ejgd_k$(r); }, z(Gr).iterator_jk1svi_k$ = function () { return this.backing_1.valuesIterator_3ptos0_k$(); }, z(Gr).remove_xv0fr_k$ = function (r) { return this.backing_1.removeValue_ccp5hc_k$(r); }, z(Gr).remove_cedx0m_k$ = function (r) { return this.remove_xv0fr_k$(r); }, z(Gr).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function ci(r) { Qr.call(this, r); }
            z(ci).iterator_jk1svi_k$ = function () { return this.backing_1.entriesIterator_or017i_k$(); };
            function Qr(r) { ca.call(this), this.backing_1 = r; }
            z(Qr).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, z(Qr).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, z(Qr).contains_pftbw2_k$ = function (r) { return this.backing_1.containsEntry_jg6xfi_k$(r); }, z(Qr).contains_aljjnj_k$ = function (r) { return r != null && xt(r, Ea) ? this.contains_pftbw2_k$(r != null && xt(r, Ea) ? r : Zr()) : !1; }, z(Qr).add_k8z7xs_k$ = function (r) { throw va(); }, z(Qr).add_utx5q5_k$ = function (r) { return this.add_k8z7xs_k$(r != null && xt(r, Ea) ? r : Zr()); }, z(Qr).addAll_h3ej1q_k$ = function (r) { throw va(); }, z(Qr).remove_z40ynn_k$ = function (r) { return this.backing_1.removeEntry_dxtz15_k$(r); }, z(Qr).remove_cedx0m_k$ = function (r) { return r != null && xt(r, Ea) ? this.remove_z40ynn_k$(r != null && xt(r, Ea) ? r : Zr()) : !1; }, z(Qr).containsAll_bwkf3g_k$ = function (r) { return this.backing_1.containsAllEntries_m9iqdx_k$(r); }, z(Qr).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function di(r) { this.$entryIterator_1 = r; }
            z(di).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, z(di).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); }, z(di).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function yn(r) { ca.call(this), this.backingMap_1 = r; }
            z(yn).add_b330zt_k$ = function (r) { throw Ih("Add is not supported on keys"); }, z(yn).add_utx5q5_k$ = function (r) { return this.add_b330zt_k$(r); }, z(yn).contains_vbgn2f_k$ = function (r) { return this.backingMap_1.containsKey_aw81wo_k$(r); }, z(yn).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, z(yn).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new di(r); }, z(yn).remove_gppy8k_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.backingMap_1.containsKey_aw81wo_k$(r) ? (this.backingMap_1.remove_gppy8k_k$(r), !0) : !1; }, z(yn).remove_cedx0m_k$ = function (r) { return this.remove_gppy8k_k$(r); }, z(yn).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, z(yn).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function tr(r) { this.$entryIterator_1 = r; }
            z(tr).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, z(tr).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); }, z(tr).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function Pr(r) { Xn.call(this), this.backingMap_1 = r; }
            z(Pr).add_sqnzo4_k$ = function (r) { throw Ih("Add is not supported on values"); }, z(Pr).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, z(Pr).contains_m22g8e_k$ = function (r) { return this.backingMap_1.containsValue_yf2ykl_k$(r); }, z(Pr).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, z(Pr).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new tr(r); }, z(Pr).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, z(Pr).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function $r(r, h) { return ca.call(h), da.call(h), h.internalMap_1 = r, h; }
            function dh(r) { return $r(Bs(), r), r; }
            function rs() { return dh(Jt(z(da))); }
            function Ao(r, h) {
                $r(Hs(r.get_size_woubt6_k$()), h);
                for (var $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$();
                    h.internalMap_1.put_4fpzoq_k$(N, !0);
                }
                return h;
            }
            function _h(r, h, $) { return $r(Ys(r, h), $), $; }
            function _i(r, h) { return _h(r, 1, h), h; }
            function ph(r) { return _i(r, Jt(z(da))); }
            z(da).add_utx5q5_k$ = function (r) { return this.internalMap_1.put_4fpzoq_k$(r, !0) == null; }, z(da).contains_aljjnj_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, z(da).isEmpty_y1axqb_k$ = function () { return this.internalMap_1.get_size_woubt6_k$() === 0; }, z(da).iterator_jk1svi_k$ = function () { return this.internalMap_1.keysIterator_mjslfm_k$(); }, z(da).remove_cedx0m_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r) != null; }, z(da).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function da() { }
            function mh(r, h) { return Au(n(Ia(h, 1), 3)); }
            function vh(r, h) { return i(h) + 1 | 0; }
            function gh(r) {
                if (r.map_1.modCount_1 !== r.expectedModCount_1)
                    throw te("The backing map has been modified after this entry was obtained.");
            }
            function wh(r) { return Ni(8, r), r; }
            function Bs() { return wh(Jt(z(Cr))); }
            function Ni(r, h) { return Cr.call(h, Nu(r), null, new Int32Array(r), new Int32Array(mh(jo, r)), 2, 0), h; }
            function Hs(r) { return Ni(r, Jt(z(Cr))); }
            function yh(r, h, $) { return Ni(r, $), $; }
            function Ys(r, h) { return yh(r, h, Jt(z(Cr))); }
            function ns(r) { return r.keysArray_1.length; }
            function Ka(r) { return r.hashArray_1.length; }
            function Ja(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Wn(r, h) { _a(r, h) ? zi(r, !0) : pa(r, r.length_1 + h | 0); }
            function _a(r, h) { var $ = ns(r) - r.length_1 | 0, N = r.length_1 - r.get_size_woubt6_k$() | 0; return $ < h && (N + $ | 0) >= h && N >= (ns(r) / 4 | 0); }
            function pa(r, h) {
                if (h < 0)
                    throw Wu("too many elements");
                if (h > ns(r)) {
                    var $ = Ge.newCapacity_k5ozfy_k$(ns(r), h);
                    r.keysArray_1 = Ou(r.keysArray_1, $);
                    var N = r, P = r.valuesArray_1;
                    N.valuesArray_1 = P == null ? null : Ou(P, $), r.presenceArray_1 = ah(r.presenceArray_1, $);
                    var X = mh(jo, $);
                    X > Ka(r) && Oi(r, X);
                }
            }
            function kh(r) {
                var h = r.valuesArray_1;
                if (h != null)
                    return h;
                var $ = Nu(ns(r));
                return r.valuesArray_1 = $, $;
            }
            function Ro(r, h) { return h == null ? 0 : n(wn(h), -1640531527) >>> r.hashShift_1 | 0; }
            function zi(r, h) {
                for (var $ = 0, N = 0, P = r.valuesArray_1; $ < r.length_1;) {
                    var X = r.presenceArray_1[$];
                    X >= 0 && (r.keysArray_1[N] = r.keysArray_1[$], P != null && (P[N] = P[$]), h && (r.presenceArray_1[N] = X, r.hashArray_1[X] = N + 1 | 0), N = N + 1 | 0), $ = $ + 1 | 0;
                }
                zu(r.keysArray_1, N, r.length_1), P == null || zu(P, N, r.length_1), r.length_1 = N;
            }
            function Oi(r, h) {
                Ja(r), r.length_1 > r._size_1 && zi(r, !1), r.hashArray_1 = new Int32Array(h), r.hashShift_1 = vh(jo, h);
                for (var $ = 0; $ < r.length_1;) {
                    var N = $;
                    if ($ = N + 1 | 0, !pi(r, N))
                        throw So("This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?");
                }
            }
            function pi(r, h) {
                for (var $ = Ro(r, r.keysArray_1[h]), N = r.maxProbeDistance_1;;) {
                    var P = r.hashArray_1[$];
                    if (P === 0)
                        return r.hashArray_1[$] = h + 1 | 0, r.presenceArray_1[h] = $, !0;
                    if (N = N - 1 | 0, N < 0)
                        return !1;
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ka(r) - 1 | 0);
                }
            }
            function Gs(r, h) {
                for (var $ = Ro(r, h), N = r.maxProbeDistance_1;;) {
                    var P = r.hashArray_1[$];
                    if (P === 0)
                        return -1;
                    if (pr(r.keysArray_1[P - 1 | 0], h))
                        return P - 1 | 0;
                    if (N = N - 1 | 0, N < 0)
                        return -1;
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ka(r) - 1 | 0);
                }
            }
            function Si(r, h) {
                var $ = r.length_1;
                e: for (;;) {
                    if ($ = $ - 1 | 0, !($ >= 0))
                        break e;
                    if (r.presenceArray_1[$] >= 0 && pr(Mn(r.valuesArray_1)[$], h))
                        return $;
                }
                return -1;
            }
            function Fu(r, h) {
                r.checkIsMutable_h5js84_k$();
                e: for (;;)
                    for (var $ = Ro(r, h), N = tu(n(r.maxProbeDistance_1, 2), Ka(r) / 2 | 0), P = 0;;) {
                        var X = r.hashArray_1[$];
                        if (X === 0) {
                            if (r.length_1 >= ns(r)) {
                                Wn(r, 1);
                                continue e;
                            }
                            var _e = r.length_1;
                            r.length_1 = _e + 1 | 0;
                            var je = _e;
                            return r.keysArray_1[je] = h, r.presenceArray_1[je] = $, r.hashArray_1[$] = je + 1 | 0, r._size_1 = r._size_1 + 1 | 0, Ja(r), P > r.maxProbeDistance_1 && (r.maxProbeDistance_1 = P), je;
                        }
                        if (pr(r.keysArray_1[X - 1 | 0], h))
                            return -X | 0;
                        if (P = P + 1 | 0, P > N) {
                            Oi(r, n(Ka(r), 2));
                            continue e;
                        }
                        var Le = $;
                        $ = Le - 1 | 0, Le === 0 && ($ = Ka(r) - 1 | 0);
                    }
            }
            function as(r, h) { Su(r.keysArray_1, h); var $ = r.valuesArray_1; $ == null || Su($, h), hc(r, r.presenceArray_1[h]), r.presenceArray_1[h] = -1, r._size_1 = r._size_1 - 1 | 0, Ja(r); }
            function hc(r, h) {
                for (var $ = h, N = h, P = 0;;) {
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ka(r) - 1 | 0);
                    var _e = r.hashArray_1[$];
                    if (P = P + 1 | 0, P > r.maxProbeDistance_1 || _e === 0)
                        return r.hashArray_1[N] = 0, ea;
                    var je = Ro(r, r.keysArray_1[_e - 1 | 0]);
                    ((je - $ | 0) & (Ka(r) - 1 | 0)) >= P && (r.hashArray_1[N] = _e, r.presenceArray_1[_e - 1 | 0] = N, N = $, P = 0);
                }
            }
            function gl(r, h) { return r._size_1 === h.get_size_woubt6_k$() && r.containsAllEntries_m9iqdx_k$(h.get_entries_p20ztl_k$()); }
            function Pu() { this.MAGIC_1 = -1640531527, this.INITIAL_CAPACITY_1 = 8, this.INITIAL_MAX_PROBE_DISTANCE_1 = 2, this.TOMBSTONE_1 = -1; }
            var jo;
            function Na(r) { this.map_1 = r, this.index_1 = 0, this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1, this.initNext_evzkid_k$(); }
            z(Na).initNext_evzkid_k$ = function () {
                for (; this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0;)
                    this.index_1 = this.index_1 + 1 | 0;
            }, z(Na).hasNext_bitz1p_k$ = function () { return this.index_1 < this.map_1.length_1; }, z(Na).remove_ldkf9o_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.lastIndex_1 === -1) {
                    var r = "Call next() before removing element from the iterator.";
                    throw So(Tn(r));
                }
                this.map_1.checkIsMutable_h5js84_k$(), as(this.map_1, this.lastIndex_1), this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1;
            }, z(Na).checkForComodification_o4dljl_k$ = function () {
                if (this.map_1.modCount_1 !== this.expectedModCount_1)
                    throw Z();
            };
            function $h(r) { Na.call(this, r); }
            z($h).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw hn();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = this.map_1.keysArray_1[this.lastIndex_1];
                return this.initNext_evzkid_k$(), $;
            };
            function za(r) { Na.call(this, r); }
            z(za).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw hn();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = Mn(this.map_1.valuesArray_1)[this.lastIndex_1];
                return this.initNext_evzkid_k$(), $;
            };
            function Co(r) { Na.call(this, r); }
            z(Co).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw hn();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = new qi(this.map_1, this.lastIndex_1);
                return this.initNext_evzkid_k$(), $;
            }, z(Co).nextHashCode_b13whm_k$ = function () {
                if (this.index_1 >= this.map_1.length_1)
                    throw hn();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = this.map_1.keysArray_1[this.lastIndex_1], N = $ == null ? null : wn($), P = N ?? 0, X = Mn(this.map_1.valuesArray_1)[this.lastIndex_1], _e = X == null ? null : wn(X), je = P ^ (_e ?? 0);
                return this.initNext_evzkid_k$(), je;
            }, z(Co).nextAppendString_konuli_k$ = function (r) {
                if (this.index_1 >= this.map_1.length_1)
                    throw hn();
                var h = this, $ = this.index_1;
                this.index_1 = $ + 1 | 0, h.lastIndex_1 = $;
                var N = this.map_1.keysArray_1[this.lastIndex_1];
                pr(N, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(N), r.append_58al37_k$(61);
                var P = Mn(this.map_1.valuesArray_1)[this.lastIndex_1];
                pr(P, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(P), this.initNext_evzkid_k$();
            };
            function qi(r, h) { this.map_1 = r, this.index_1 = h, this.expectedModCount_1 = this.map_1.modCount_1; }
            z(qi).get_key_18j28a_k$ = function () { return gh(this), this.map_1.keysArray_1[this.index_1]; }, z(qi).get_value_j01efc_k$ = function () { return gh(this), Mn(this.map_1.valuesArray_1)[this.index_1]; }, z(qi).equals = function (r) { var h, $; return r != null && xt(r, Ea) ? $ = pr(r.get_key_18j28a_k$(), this.get_key_18j28a_k$()) : $ = !1, $ ? h = pr(r.get_value_j01efc_k$(), this.get_value_j01efc_k$()) : h = !1, h; }, z(qi).hashCode = function () { var r = this.get_key_18j28a_k$(), h = r == null ? null : wn(r), $ = h ?? 0, N = this.get_value_j01efc_k$(), P = N == null ? null : wn(N); return $ ^ (P ?? 0); }, z(qi).toString = function () { return nn(this.get_key_18j28a_k$()) + "=" + nn(this.get_value_j01efc_k$()); };
            function Cr(r, h, $, N, P, X) { this.keysArray_1 = r, this.valuesArray_1 = h, this.presenceArray_1 = $, this.hashArray_1 = N, this.maxProbeDistance_1 = P, this.length_1 = X, this.hashShift_1 = vh(jo, Ka(this)), this.modCount_1 = 0, this._size_1 = 0, this.isReadOnly_1 = !1; }
            z(Cr).get_size_woubt6_k$ = function () { return this._size_1; }, z(Cr).containsValue_yf2ykl_k$ = function (r) { return Si(this, r) >= 0; }, z(Cr).get_wei43m_k$ = function (r) { var h = Gs(this, r); return h < 0 ? null : Mn(this.valuesArray_1)[h]; }, z(Cr).contains_vbgn2f_k$ = function (r) { return Gs(this, r) >= 0; }, z(Cr).put_4fpzoq_k$ = function (r, h) {
                var $ = Fu(this, r), N = kh(this);
                if ($ < 0) {
                    var P = N[(-$ | 0) - 1 | 0];
                    return N[(-$ | 0) - 1 | 0] = h, P;
                }
                else
                    return N[$] = h, null;
            }, z(Cr).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_h5js84_k$();
                var h = Gs(this, r);
                if (h < 0)
                    return null;
                var $ = Mn(this.valuesArray_1)[h];
                return as(this, h), $;
            }, z(Cr).equals = function (r) {
                var h;
                if (r === this)
                    h = !0;
                else {
                    var $;
                    r != null && xt(r, Ma) ? $ = gl(this, r) : $ = !1, h = $;
                }
                return h;
            }, z(Cr).hashCode = function () {
                for (var r = 0, h = this.entriesIterator_or017i_k$(); h.hasNext_bitz1p_k$();)
                    r = r + h.nextHashCode_b13whm_k$() | 0;
                return r;
            }, z(Cr).toString = function () {
                var r = Me(2 + n(this._size_1, 3) | 0);
                r.append_22ad7x_k$("{");
                for (var h = 0, $ = this.entriesIterator_or017i_k$(); $.hasNext_bitz1p_k$();)
                    h > 0 && r.append_22ad7x_k$(", "), $.nextAppendString_konuli_k$(r), h = h + 1 | 0;
                return r.append_22ad7x_k$("}"), r.toString();
            }, z(Cr).checkIsMutable_h5js84_k$ = function () {
                if (this.isReadOnly_1)
                    throw va();
            }, z(Cr).removeKey_ijmwbh_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Gs(this, r); return h < 0 ? !1 : (as(this, h), !0); }, z(Cr).containsEntry_jg6xfi_k$ = function (r) { var h = Gs(this, r.get_key_18j28a_k$()); return h < 0 ? !1 : pr(Mn(this.valuesArray_1)[h], r.get_value_j01efc_k$()); }, z(Cr).containsOtherEntry_yvdc55_k$ = function (r) { return this.containsEntry_jg6xfi_k$(xt(r, Ea) ? r : Zr()); }, z(Cr).removeEntry_dxtz15_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Gs(this, r.get_key_18j28a_k$()); return h < 0 || !pr(Mn(this.valuesArray_1)[h], r.get_value_j01efc_k$()) ? !1 : (as(this, h), !0); }, z(Cr).removeValue_ccp5hc_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Si(this, r); return h < 0 ? !1 : (as(this, h), !0); }, z(Cr).keysIterator_mjslfm_k$ = function () { return new $h(this); }, z(Cr).valuesIterator_3ptos0_k$ = function () { return new za(this); }, z(Cr).entriesIterator_or017i_k$ = function () { return new Co(this); };
            function Lu() { }
            function Xs(r) { return ji(r), is.call(r), r; }
            function xh() { return Xs(Jt(z(is))); }
            function uc(r, h) { return ch(r, h), is.call(h), h; }
            function Du(r) { return uc(r, Jt(z(is))); }
            z(is).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function is() { }
            function Bu(r) { return dh(r), ma.call(r), r; }
            function No() { return Bu(Jt(z(ma))); }
            function fc(r, h) { return Ao(r, h), ma.call(h), h; }
            function Us(r) { return fc(r, Jt(z(ma))); }
            function Ti(r, h, $) { return _h(r, h, $), ma.call($), $; }
            function Hu(r, h) { return Ti(r, 1, h), h; }
            function Yu(r) { return Hu(r, Jt(z(ma))); }
            z(ma).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function ma() { }
            function Ws() { }
            function bh(r) { return ra(r), ss.call(r), r; }
            function va() { var r = bh(Jt(z(ss))); return er(r, va), r; }
            function Gu(r, h) { return ga(r, h), ss.call(h), h; }
            function Ih(r) { var h = Gu(r, Jt(z(ss))); return er(h, Ih), h; }
            function ss() { er(this, ss); }
            function zo(r) { return ra(r), os.call(r), r; }
            function Oo() { var r = zo(Jt(z(os))); return er(r, Oo), r; }
            function cc(r, h) { return ga(r, h), os.call(h), h; }
            function So(r) { var h = cc(r, Jt(z(os))); return er(h, So), h; }
            function os() { er(this, os); }
            function qo(r) { return ra(r), ls.call(r), r; }
            function hr() { var r = qo(Jt(z(ls))); return er(r, hr), r; }
            function Xu(r, h) { return ga(r, h), ls.call(h), h; }
            function sn(r) { var h = Xu(r, Jt(z(ls))); return er(h, sn), h; }
            function ls() { er(this, ls); }
            function ra(r) { return Ku(r), Rn.call(r), r; }
            function Uu() { var r = ra(Jt(z(Rn))); return er(r, Uu), r; }
            function ga(r, h) { return hs(r, h), Rn.call(h), h; }
            function Wu(r) { var h = ga(r, Jt(z(Rn))); return er(h, Wu), h; }
            function Rn() { er(this, Rn); }
            function Ku(r) { return Wi(r), us.call(r), r; }
            function Ju() { var r = Ku(Jt(z(us))); return er(r, Ju), r; }
            function hs(r, h) { return Wi(h, r), us.call(h), h; }
            function Zu(r) { var h = hs(r, Jt(z(us))); return er(h, Zu), h; }
            function us() { er(this, us); }
            function Ks(r) { return ra(r), w.call(r), r; }
            function hn() { var r = Ks(Jt(z(w))); return er(r, hn), r; }
            function f(r, h) { return ga(r, h), w.call(h), h; }
            function m(r) { var h = f(r, Jt(z(w))); return er(h, m), h; }
            function w() { er(this, w); }
            function x(r) { return ra(r), O.call(r), r; }
            function I() { var r = x(Jt(z(O))); return er(r, I), r; }
            function A(r, h) { return ga(r, h), O.call(h), h; }
            function C(r) { var h = A(r, Jt(z(O))); return er(h, C), h; }
            function O() { er(this, O); }
            function T(r) { return ra(r), G.call(r), r; }
            function L() { var r = T(Jt(z(G))); return er(r, L), r; }
            function U(r, h) { return ga(r, h), G.call(h), h; }
            function H(r) { var h = U(r, Jt(z(G))); return er(h, H), h; }
            function G() { er(this, G); }
            function D(r) { return ra(r), ee.call(r), r; }
            function Z() { var r = D(Jt(z(ee))); return er(r, Z), r; }
            function V(r, h) { return ga(r, h), ee.call(h), h; }
            function te(r) { var h = V(r, Jt(z(ee))); return er(h, te), h; }
            function ee() { er(this, ee); }
            function K(r) { return ra(r), se.call(r), r; }
            function re() { var r = K(Jt(z(se))); return er(r, re), r; }
            function se() { er(this, se); }
            function ue(r) { return ra(r), le.call(r), r; }
            function ie() { var r = ue(Jt(z(le))); return er(r, ie), r; }
            function le() { er(this, le); }
            function de(r) { return ra(r), ye.call(r), r; }
            function fe() { var r = de(Jt(z(ye))); return er(r, fe), r; }
            function ye() { er(this, ye); }
            function me(r, h) {
                for (var $ = r.length, N = h.length, P = 0, X = h; P < $ && P < N;) {
                    var _e = P, je = P;
                    P = je + 1 | 0, X[_e] = r[je];
                }
                return h;
            }
            function $e(r, h, $) {
                var N = r.slice(0, h);
                r.$type$ !== void 0 && (N.$type$ = r.$type$);
                var P = r.length;
                if (h > P)
                    for (N.length = h; P < h;) {
                        var X = P;
                        P = X + 1 | 0, N[X] = $;
                    }
                return N;
            }
            function xe(r) {
                if (r % .5 !== 0)
                    return Math.round(r);
                var h = Math.floor(r), $;
                return h % 2 === 0 ? $ = h : $ = Math.ceil(r), $;
            }
            function Ie(r, h, $) { Ee.call(this), this.jClass_1 = r, this.givenSimpleName_1 = h, this.isInstanceFunction_1 = $; }
            z(Ie).get_jClass_i6cf5d_k$ = function () { return this.jClass_1; }, z(Ie).equals = function (r) { return r instanceof Ie ? z(Ee).equals.call(this, r) && this.givenSimpleName_1 === r.givenSimpleName_1 : !1; }, z(Ie).get_simpleName_r6f8py_k$ = function () { return this.givenSimpleName_1; };
            function Ee() { }
            z(Ee).equals = function (r) { var h; return r instanceof Ce ? h = !1 : r instanceof Ee ? h = pr(this.get_jClass_i6cf5d_k$(), r.get_jClass_i6cf5d_k$()) : h = !1, h; }, z(Ee).hashCode = function () { var r = this.get_simpleName_r6f8py_k$(), h = r == null ? null : gu(r); return h ?? 0; }, z(Ee).toString = function () { return "class " + this.get_simpleName_r6f8py_k$(); };
            function Ce() { }
            function Se(r, h) { return ze(h), h; }
            function Me(r) { return Se(r, Jt(z(Be))); }
            function ze(r) { return Be.call(r, ""), r; }
            function Ne() { return ze(Jt(z(Be))); }
            function Be(r) { this.string_1 = r; }
            z(Be).append_58al37_k$ = function (r) { return this.string_1 = this.string_1 + Ll(r), this; }, z(Be).append_jgojdo_k$ = function (r) { return this.string_1 = this.string_1 + nn(r), this; }, z(Be).append_t8pm91_k$ = function (r) { return this.string_1 = this.string_1 + nn(r), this; }, z(Be).append_22ad7x_k$ = function (r) { var h = this, $ = this.string_1; return h.string_1 = $ + (r ?? "null"), this; }, z(Be).toString = function () { return this.string_1; };
            function Ye(r) { return function (h) { return h === r ? "(this Collection)" : nn(h); }; }
            function Te() { }
            z(Te).contains_aljjnj_k$ = function (r) {
                var h;
                e: {
                    var $;
                    if (xt(this, wr) ? $ = this.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !1;
                        break e;
                    }
                    for (var N = this.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                        var P = N.next_20eer_k$();
                        if (pr(P, r)) {
                            h = !0;
                            break e;
                        }
                    }
                    h = !1;
                }
                return h;
            }, z(Te).containsAll_bwkf3g_k$ = function (r) {
                var h;
                e: {
                    var $;
                    if (xt(r, wr) ? $ = r.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !0;
                        break e;
                    }
                    for (var N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                        var P = N.next_20eer_k$();
                        if (!this.contains_aljjnj_k$(P)) {
                            h = !1;
                            break e;
                        }
                    }
                    h = !0;
                }
                return h;
            }, z(Te).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, z(Te).toString = function () { return ve(this, ", ", "[", "]", be, be, Ye(this)); }, z(Te).toArray = function () { return lh(this); };
            function Xe(r) { return r.state_1 = 3, r.computeNext_o8do8q_k$(), r.state_1 === 1; }
            function Pe() { this.state_1 = 0, this.nextValue_1 = null; }
            z(Pe).hasNext_bitz1p_k$ = function () {
                var r;
                switch (this.state_1) {
                    case 2:
                        r = !1;
                        break;
                    case 1:
                        r = !0;
                        break;
                    case 0:
                        r = Xe(this);
                        break;
                    default: throw sn("hasNext called when the iterator is in the FAILED state.");
                }
                return r;
            }, z(Pe).next_20eer_k$ = function () {
                if (this.state_1 === 1)
                    return this.state_1 = 0, this.nextValue_1;
                if (this.state_1 === 2 || !Xe(this))
                    throw hn();
                return this.state_1 = 0, this.nextValue_1;
            }, z(Pe).setNext_vbbbu2_k$ = function (r) { this.nextValue_1 = r, this.state_1 = 1; }, z(Pe).done_wskjm6_k$ = function () { this.state_1 = 2; };
            function He(r) { this.$this_1 = r, this.index_1 = 0; }
            z(He).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, z(He).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw hn();
                var r = this.index_1;
                return this.index_1 = r + 1 | 0, this.$this_1.get_c1px32_k$(r);
            };
            function ut(r, h) { this.$this_2 = r, He.call(this, r), Ge.checkPositionIndex_w4k0on_k$(h, this.$this_2.get_size_woubt6_k$()), this.index_1 = h; }
            z(ut).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, z(ut).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw hn();
                return this.index_1 = this.index_1 - 1 | 0, this.$this_2.get_c1px32_k$(this.index_1);
            };
            function We() { this.maxArraySize_1 = 2147483639; }
            z(We).checkElementIndex_s0yg86_k$ = function (r, h) {
                if (r < 0 || r >= h)
                    throw C("index: " + r + ", size: " + h);
            }, z(We).checkPositionIndex_w4k0on_k$ = function (r, h) {
                if (r < 0 || r > h)
                    throw C("index: " + r + ", size: " + h);
            }, z(We).checkRangeIndexes_mmy49x_k$ = function (r, h, $) {
                if (r < 0 || h > $)
                    throw C("fromIndex: " + r + ", toIndex: " + h + ", size: " + $);
                if (r > h)
                    throw sn("fromIndex: " + r + " > toIndex: " + h);
            }, z(We).newCapacity_k5ozfy_k$ = function (r, h) { var $ = r + (r >> 1) | 0; return ($ - h | 0) < 0 && ($ = h), ($ - 2147483639 | 0) > 0 && ($ = h > 2147483639 ? 2147483647 : 2147483639), $; }, z(We).orderedHashCode_srkix_k$ = function (r) {
                for (var h = 1, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$(), P = n(31, h), X = N == null ? null : wn(N);
                    h = P + (X ?? 0) | 0;
                }
                return h;
            }, z(We).orderedEquals_jt170c_k$ = function (r, h) {
                if (r.get_size_woubt6_k$() !== h.get_size_woubt6_k$())
                    return !1;
                for (var $ = h.iterator_jk1svi_k$(), N = r.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$(), X = $.next_20eer_k$();
                    if (!pr(P, X))
                        return !1;
                }
                return !0;
            };
            var Ge;
            function Fe() { Te.call(this); }
            z(Fe).iterator_jk1svi_k$ = function () { return new He(this); }, z(Fe).indexOf_si1fv9_k$ = function (r) {
                var h;
                e: {
                    for (var $ = 0, N = this.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                        var P = N.next_20eer_k$();
                        if (pr(P, r)) {
                            h = $;
                            break e;
                        }
                        $ = $ + 1 | 0;
                    }
                    h = -1;
                }
                return h;
            }, z(Fe).listIterator_70e65o_k$ = function (r) { return new ut(this, r); }, z(Fe).equals = function (r) { return r === this ? !0 : r != null && xt(r, En) ? Ge.orderedEquals_jt170c_k$(this, r) : !1; }, z(Fe).hashCode = function () { return Ge.orderedHashCode_srkix_k$(this); };
            function Ve(r) { this.$entryIterator_1 = r; }
            z(Ve).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, z(Ve).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); };
            function et(r) { this.$entryIterator_1 = r; }
            z(et).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, z(et).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); };
            function pt(r, h) { return st(r, h.get_key_18j28a_k$()) + "=" + st(r, h.get_value_j01efc_k$()); }
            function st(r, h) { return h === r ? "(this Map)" : nn(h); }
            function ot(r, h) {
                var $ = r.get_entries_p20ztl_k$(), N;
                e: {
                    for (var P = $.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                        var X = P.next_20eer_k$();
                        if (pr(X.get_key_18j28a_k$(), h)) {
                            N = X;
                            break e;
                        }
                    }
                    N = null;
                }
                return N;
            }
            function it() { }
            function tt(r) { this.this$0__1 = r, lt.call(this); }
            z(tt).contains_vbgn2f_k$ = function (r) { return this.this$0__1.containsKey_aw81wo_k$(r); }, z(tt).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, z(tt).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new Ve(r); }, z(tt).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function nt(r) { return function (h) { return pt(r, h); }; }
            function Ue(r) { this.this$0__1 = r, Te.call(this); }
            z(Ue).contains_m22g8e_k$ = function (r) { return this.this$0__1.containsValue_yf2ykl_k$(r); }, z(Ue).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, z(Ue).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new et(r); }, z(Ue).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function rt() { this._keys_1 = null, this._values_1 = null; }
            z(rt).containsKey_aw81wo_k$ = function (r) { return ot(this, r) != null; }, z(rt).containsValue_yf2ykl_k$ = function (r) {
                var h = this.get_entries_p20ztl_k$(), $;
                e: {
                    var N;
                    if (xt(h, wr) ? N = h.isEmpty_y1axqb_k$() : N = !1, N) {
                        $ = !1;
                        break e;
                    }
                    for (var P = h.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                        var X = P.next_20eer_k$();
                        if (pr(X.get_value_j01efc_k$(), r)) {
                            $ = !0;
                            break e;
                        }
                    }
                    $ = !1;
                }
                return $;
            }, z(rt).containsEntry_50dpfo_k$ = function (r) {
                if (!(r != null && xt(r, Ea)))
                    return !1;
                var h = r.get_key_18j28a_k$(), $ = r.get_value_j01efc_k$(), N = (xt(this, Ma) ? this : Zr()).get_wei43m_k$(h);
                if (!pr($, N))
                    return !1;
                var P;
                return N == null ? P = !(xt(this, Ma) ? this : Zr()).containsKey_aw81wo_k$(h) : P = !1, !P;
            }, z(rt).equals = function (r) {
                if (r === this)
                    return !0;
                if (!(r != null && xt(r, Ma)) || this.get_size_woubt6_k$() !== r.get_size_woubt6_k$())
                    return !1;
                var h = r.get_entries_p20ztl_k$(), $;
                e: {
                    var N;
                    if (xt(h, wr) ? N = h.isEmpty_y1axqb_k$() : N = !1, N) {
                        $ = !0;
                        break e;
                    }
                    for (var P = h.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                        var X = P.next_20eer_k$();
                        if (!this.containsEntry_50dpfo_k$(X)) {
                            $ = !1;
                            break e;
                        }
                    }
                    $ = !0;
                }
                return $;
            }, z(rt).get_wei43m_k$ = function (r) { var h = ot(this, r); return h == null ? null : h.get_value_j01efc_k$(); }, z(rt).hashCode = function () { return wn(this.get_entries_p20ztl_k$()); }, z(rt).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, z(rt).get_size_woubt6_k$ = function () { return this.get_entries_p20ztl_k$().get_size_woubt6_k$(); }, z(rt).get_keys_wop4xp_k$ = function () {
                if (this._keys_1 == null) {
                    var r = this;
                    r._keys_1 = new tt(this);
                }
                return Mn(this._keys_1);
            }, z(rt).toString = function () { var r = this.get_entries_p20ztl_k$(); return ve(r, ", ", "{", "}", be, be, nt(this)); }, z(rt).get_values_ksazhn_k$ = function () {
                if (this._values_1 == null) {
                    var r = this;
                    r._values_1 = new Ue(this);
                }
                return Mn(this._values_1);
            };
            function ct() { }
            z(ct).unorderedHashCode_8c2ypq_k$ = function (r) {
                for (var h = 0, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$(), P = h, X = N == null ? null : wn(N);
                    h = P + (X ?? 0) | 0;
                }
                return h;
            }, z(ct).setEquals_mjzluv_k$ = function (r, h) { return r.get_size_woubt6_k$() !== h.get_size_woubt6_k$() ? !1 : r.containsAll_bwkf3g_k$(h); };
            var gt;
            function lt() { Te.call(this); }
            z(lt).equals = function (r) { return r === this ? !0 : r != null && xt(r, ua) ? gt.setEquals_mjzluv_k$(this, r) : !1; }, z(lt).hashCode = function () { return gt.unorderedHashCode_8c2ypq_k$(this); };
            function wt(r) { return ta.call(r), ht.call(r), r.elementData_1 = Ht().emptyElementData_1, r; }
            function Mt() { return wt(Jt(z(ht))); }
            function yt(r, h) {
                if (h < 0)
                    throw So("Deque is too big.");
                if (h <= r.elementData_1.length)
                    return ea;
                if (r.elementData_1 === Ht().emptyElementData_1) {
                    var $ = r, N = Ia(h, 10);
                    return $.elementData_1 = Array(N), ea;
                }
                var P = Ge.newCapacity_k5ozfy_k$(r.elementData_1.length, h);
                bt(r, P);
            }
            function bt(r, h) { var $ = Array(h), N = r.elementData_1, P = r.head_1, X = r.elementData_1.length; lr(N, $, 0, P, X); var _e = r.elementData_1, je = r.elementData_1.length - r.head_1 | 0, Le = r.head_1; lr(_e, $, je, 0, Le), r.head_1 = 0, r.elementData_1 = $; }
            function ft(r, h) { return h >= r.elementData_1.length ? h - r.elementData_1.length | 0 : h; }
            function Ft(r, h) { return h < 0 ? h + r.elementData_1.length | 0 : h; }
            function At(r, h) { return h === S(r.elementData_1) ? 0 : h + 1 | 0; }
            function jt(r, h) { return h === 0 ? S(r.elementData_1) : h - 1 | 0; }
            function It(r, h, $) {
                var N = $.iterator_jk1svi_k$(), P = h, X = r.elementData_1.length;
                if (P < X)
                    e: do {
                        var _e = P;
                        if (P = P + 1 | 0, !N.hasNext_bitz1p_k$())
                            break e;
                        r.elementData_1[_e] = N.next_20eer_k$();
                    } while (P < X);
                var je = 0, Le = r.head_1;
                if (je < Le)
                    e: do {
                        var Je = je;
                        if (je = je + 1 | 0, !N.hasNext_bitz1p_k$())
                            break e;
                        r.elementData_1[Je] = N.next_20eer_k$();
                    } while (je < Le);
                r.size_1 = r.size_1 + $.get_size_woubt6_k$() | 0;
            }
            function Ct(r, h, $) { h < $ ? bo(r.elementData_1, null, h, $) : (bo(r.elementData_1, null, h, r.elementData_1.length), bo(r.elementData_1, null, 0, $)); }
            function zt(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Xt() { Bt = this; var r = this; r.emptyElementData_1 = [], this.defaultMinCapacity_1 = 10; }
            var Bt;
            function Ht() { return Bt == null && new Xt, Bt; }
            z(ht).get_size_woubt6_k$ = function () { return this.size_1; }, z(ht).isEmpty_y1axqb_k$ = function () { return this.size_1 === 0; }, z(ht).addFirst_7io6zl_k$ = function (r) { zt(this), yt(this, this.size_1 + 1 | 0), this.head_1 = jt(this, this.head_1), this.elementData_1[this.head_1] = r, this.size_1 = this.size_1 + 1 | 0; }, z(ht).addLast_gaaijb_k$ = function (r) { zt(this), yt(this, this.size_1 + 1 | 0); var h = this.elementData_1, $ = this.size_1; h[ft(this, this.head_1 + $ | 0)] = r, this.size_1 = this.size_1 + 1 | 0; }, z(ht).removeFirst_58pi0k_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw m("ArrayDeque is empty.");
                zt(this);
                var r = this.head_1, h = this.elementData_1[r];
                return this.elementData_1[this.head_1] = null, this.head_1 = At(this, this.head_1), this.size_1 = this.size_1 - 1 | 0, h;
            }, z(ht).removeLast_i5wx8a_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw m("ArrayDeque is empty.");
                zt(this);
                var r = Ot(this), h = ft(this, this.head_1 + r | 0), $ = this.elementData_1[h];
                return this.elementData_1[h] = null, this.size_1 = this.size_1 - 1 | 0, $;
            }, z(ht).add_utx5q5_k$ = function (r) { return this.addLast_gaaijb_k$(r), !0; }, z(ht).add_dl6gt3_k$ = function (r, h) {
                if (Ge.checkPositionIndex_w4k0on_k$(r, this.size_1), r === this.size_1)
                    return this.addLast_gaaijb_k$(h), ea;
                if (r === 0)
                    return this.addFirst_7io6zl_k$(h), ea;
                zt(this), yt(this, this.size_1 + 1 | 0);
                var $ = ft(this, this.head_1 + r | 0);
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var N = jt(this, $), P = jt(this, this.head_1);
                    if (N >= this.head_1) {
                        this.elementData_1[P] = this.elementData_1[this.head_1];
                        var X = this.elementData_1, _e = this.elementData_1, je = this.head_1, Le = this.head_1 + 1 | 0, Je = N + 1 | 0;
                        lr(X, _e, je, Le, Je);
                    }
                    else {
                        var dt = this.elementData_1, kt = this.elementData_1, at = this.head_1 - 1 | 0, Ut = this.head_1, fn = this.elementData_1.length;
                        lr(dt, kt, at, Ut, fn), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var qa = this.elementData_1, Bn = this.elementData_1, Ta = N + 1 | 0;
                        lr(qa, Bn, 0, 1, Ta);
                    }
                    this.elementData_1[N] = h, this.head_1 = P;
                }
                else {
                    var Pi = this.size_1, Hn = ft(this, this.head_1 + Pi | 0);
                    if ($ < Hn) {
                        var Fa = this.elementData_1, Va = this.elementData_1, ei = $ + 1 | 0;
                        lr(Fa, Va, ei, $, Hn);
                    }
                    else {
                        var Pa = this.elementData_1, Li = this.elementData_1;
                        lr(Pa, Li, 1, 0, Hn), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var cs = this.elementData_1, vi = this.elementData_1, La = $ + 1 | 0, gi = this.elementData_1.length - 1 | 0;
                        lr(cs, vi, La, $, gi);
                    }
                    this.elementData_1[$] = h;
                }
                this.size_1 = this.size_1 + 1 | 0;
            }, z(ht).addAll_h3ej1q_k$ = function (r) {
                if (r.isEmpty_y1axqb_k$())
                    return !1;
                zt(this), yt(this, this.size_1 + r.get_size_woubt6_k$() | 0);
                var h = this.size_1, $ = ft(this, this.head_1 + h | 0);
                return It(this, $, r), !0;
            }, z(ht).addAll_h0epyi_k$ = function (r, h) {
                if (Ge.checkPositionIndex_w4k0on_k$(r, this.size_1), h.isEmpty_y1axqb_k$())
                    return !1;
                if (r === this.size_1)
                    return this.addAll_h3ej1q_k$(h);
                zt(this), yt(this, this.size_1 + h.get_size_woubt6_k$() | 0);
                var $ = this.size_1, N = ft(this, this.head_1 + $ | 0), P = ft(this, this.head_1 + r | 0), X = h.get_size_woubt6_k$();
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var _e = this.head_1 - X | 0;
                    if (P >= this.head_1)
                        if (_e >= 0) {
                            var je = this.elementData_1, Le = this.elementData_1, Je = _e, dt = this.head_1;
                            lr(je, Le, Je, dt, P);
                        }
                        else {
                            _e = _e + this.elementData_1.length | 0;
                            var kt = P - this.head_1 | 0, at = this.elementData_1.length - _e | 0;
                            if (at >= kt) {
                                var Ut = this.elementData_1, fn = this.elementData_1, qa = _e, Bn = this.head_1;
                                lr(Ut, fn, qa, Bn, P);
                            }
                            else {
                                var Ta = this.elementData_1, Pi = this.elementData_1, Hn = _e, Fa = this.head_1, Va = this.head_1 + at | 0;
                                lr(Ta, Pi, Hn, Fa, Va);
                                var ei = this.elementData_1, Pa = this.elementData_1, Li = this.head_1 + at | 0;
                                lr(ei, Pa, 0, Li, P);
                            }
                        }
                    else {
                        var cs = this.elementData_1, vi = this.elementData_1, La = _e, gi = this.head_1, To = this.elementData_1.length;
                        if (lr(cs, vi, La, gi, To), X >= P) {
                            var Qs = this.elementData_1, Fo = this.elementData_1, Po = this.elementData_1.length - X | 0;
                            lr(Qs, Fo, Po, 0, P);
                        }
                        else {
                            var Di = this.elementData_1, Vs = this.elementData_1, ds = this.elementData_1.length - X | 0;
                            lr(Di, Vs, ds, 0, X);
                            var Lo = this.elementData_1, wl = this.elementData_1;
                            lr(Lo, wl, 0, X, P);
                        }
                    }
                    this.head_1 = _e, It(this, Ft(this, P - X | 0), h);
                }
                else {
                    var wi = P + X | 0;
                    if (P < N)
                        if ((N + X | 0) <= this.elementData_1.length) {
                            var Bi = this.elementData_1, _s = this.elementData_1;
                            lr(Bi, _s, wi, P, N);
                        }
                        else if (wi >= this.elementData_1.length) {
                            var yi = this.elementData_1, eo = this.elementData_1, Do = wi - this.elementData_1.length | 0;
                            lr(yi, eo, Do, P, N);
                        }
                        else {
                            var Bo = (N + X | 0) - this.elementData_1.length | 0, Ho = this.elementData_1, yl = this.elementData_1, Da = N - Bo | 0;
                            lr(Ho, yl, 0, Da, N);
                            var Yo = this.elementData_1, to = this.elementData_1, Eh = N - Bo | 0;
                            lr(Yo, to, wi, P, Eh);
                        }
                    else {
                        var Mh = this.elementData_1, kl = this.elementData_1;
                        if (lr(Mh, kl, X, 0, N), wi >= this.elementData_1.length) {
                            var ro = this.elementData_1, no = this.elementData_1, ao = wi - this.elementData_1.length | 0, io = this.elementData_1.length;
                            lr(ro, no, ao, P, io);
                        }
                        else {
                            var ps = this.elementData_1, so = this.elementData_1, $l = this.elementData_1.length - X | 0, xl = this.elementData_1.length;
                            lr(ps, so, 0, $l, xl);
                            var bl = this.elementData_1, dc = this.elementData_1, Qu = this.elementData_1.length - X | 0;
                            lr(bl, dc, wi, P, Qu);
                        }
                    }
                    It(this, P, h);
                }
                return !0;
            }, z(ht).get_c1px32_k$ = function (r) { Ge.checkElementIndex_s0yg86_k$(r, this.size_1); var h = ft(this, this.head_1 + r | 0); return this.elementData_1[h]; }, z(ht).set_82063s_k$ = function (r, h) { Ge.checkElementIndex_s0yg86_k$(r, this.size_1); var $ = ft(this, this.head_1 + r | 0), N = this.elementData_1[$]; return this.elementData_1[$] = h, N; }, z(ht).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) !== -1; }, z(ht).indexOf_si1fv9_k$ = function (r) {
                var h = this.size_1, $ = ft(this, this.head_1 + h | 0);
                if (this.head_1 < $) {
                    var N = this.head_1;
                    if (N < $)
                        do {
                            var P = N;
                            if (N = N + 1 | 0, pr(r, this.elementData_1[P]))
                                return P - this.head_1 | 0;
                        } while (N < $);
                }
                else {
                    var X;
                    if (this.isEmpty_y1axqb_k$() ? X = !1 : X = this.head_1 >= $, X) {
                        var _e = this.head_1, je = this.elementData_1.length;
                        if (_e < je)
                            do {
                                var Le = _e;
                                if (_e = _e + 1 | 0, pr(r, this.elementData_1[Le]))
                                    return Le - this.head_1 | 0;
                            } while (_e < je);
                        var Je = 0;
                        if (Je < $)
                            do {
                                var dt = Je;
                                if (Je = Je + 1 | 0, pr(r, this.elementData_1[dt]))
                                    return (dt + this.elementData_1.length | 0) - this.head_1 | 0;
                            } while (Je < $);
                    }
                }
                return -1;
            }, z(ht).remove_cedx0m_k$ = function (r) { var h = this.indexOf_si1fv9_k$(r); return h === -1 ? !1 : (this.removeAt_6niowx_k$(h), !0); }, z(ht).removeAt_6niowx_k$ = function (r) {
                if (Ge.checkElementIndex_s0yg86_k$(r, this.size_1), r === Ot(this))
                    return this.removeLast_i5wx8a_k$();
                if (r === 0)
                    return this.removeFirst_58pi0k_k$();
                zt(this);
                var h = ft(this, this.head_1 + r | 0), $ = this.elementData_1[h];
                if (r < this.size_1 >> 1) {
                    if (h >= this.head_1) {
                        var N = this.elementData_1, P = this.elementData_1, X = this.head_1 + 1 | 0, _e = this.head_1;
                        lr(N, P, X, _e, h);
                    }
                    else {
                        var je = this.elementData_1, Le = this.elementData_1;
                        lr(je, Le, 1, 0, h), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var Je = this.elementData_1, dt = this.elementData_1, kt = this.head_1 + 1 | 0, at = this.head_1, Ut = this.elementData_1.length - 1 | 0;
                        lr(Je, dt, kt, at, Ut);
                    }
                    this.elementData_1[this.head_1] = null, this.head_1 = At(this, this.head_1);
                }
                else {
                    var fn = Ot(this), qa = ft(this, this.head_1 + fn | 0);
                    if (h <= qa) {
                        var Bn = this.elementData_1, Ta = this.elementData_1, Pi = h + 1 | 0, Hn = qa + 1 | 0;
                        lr(Bn, Ta, h, Pi, Hn);
                    }
                    else {
                        var Fa = this.elementData_1, Va = this.elementData_1, ei = h + 1 | 0, Pa = this.elementData_1.length;
                        lr(Fa, Va, h, ei, Pa), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var Li = this.elementData_1, cs = this.elementData_1, vi = qa + 1 | 0;
                        lr(Li, cs, 0, 1, vi);
                    }
                    this.elementData_1[qa] = null;
                }
                return this.size_1 = this.size_1 - 1 | 0, $;
            }, z(ht).clear_j9egeb_k$ = function () {
                if (!this.isEmpty_y1axqb_k$()) {
                    zt(this);
                    var r = this.size_1, h = ft(this, this.head_1 + r | 0);
                    Ct(this, this.head_1, h);
                }
                this.head_1 = 0, this.size_1 = 0;
            }, z(ht).toArray_6cwqme_k$ = function (r) {
                var h = r.length >= this.size_1 ? r : oc(r, this.size_1), $ = qs(h) ? h : Zr(), N = this.size_1, P = ft(this, this.head_1 + N | 0);
                if (this.head_1 < P) {
                    var X = this.elementData_1, _e = this.head_1;
                    lr(X, $, 0, _e, P);
                }
                else if (!this.isEmpty_y1axqb_k$()) {
                    var je = this.elementData_1, Le = this.head_1, Je = this.elementData_1.length;
                    lr(je, $, 0, Le, Je);
                    var dt = this.elementData_1, kt = this.elementData_1.length - this.head_1 | 0;
                    lr(dt, $, kt, 0, P);
                }
                var at = sc(this.size_1, $);
                return qs(at) ? at : Zr();
            }, z(ht).toArray_jjyjqa_k$ = function () { var r = this.size_1, h = Array(r); return this.toArray_6cwqme_k$(h); }, z(ht).toArray = function () { return this.toArray_jjyjqa_k$(); };
            function ht() { Ht(), this.head_1 = 0, this.size_1 = 0; }
            function Vt(r) {
                if (r.isEmpty_y1axqb_k$())
                    return [];
                for (var h = r.get_size_woubt6_k$(), $ = Array(h), N = r.iterator_jk1svi_k$(), P = 0; N.hasNext_bitz1p_k$();) {
                    var X = P;
                    P = X + 1 | 0, $[X] = N.next_20eer_k$();
                }
                return $;
            }
            function Yt(r) { return r.length > 0 ? Ts(r) : Qt(); }
            function Qt() { return Tt(); }
            function Ot(r) { return r.get_size_woubt6_k$() - 1 | 0; }
            function mr(r) { return Os(0, r.get_size_woubt6_k$() - 1 | 0); }
            function Et() { ur = this, this.serialVersionUID_1 = new qt(-1478467534, -1720727600); }
            z(Et).equals = function (r) { var h; return r != null && xt(r, En) ? h = r.isEmpty_y1axqb_k$() : h = !1, h; }, z(Et).hashCode = function () { return 1; }, z(Et).toString = function () { return "[]"; }, z(Et).get_size_woubt6_k$ = function () { return 0; }, z(Et).isEmpty_y1axqb_k$ = function () { return !0; }, z(Et).contains_a7ux40_k$ = function (r) { return !1; }, z(Et).contains_aljjnj_k$ = function (r) { return !1; }, z(Et).get_c1px32_k$ = function (r) { throw C("Empty list doesn't contain element at index " + r + "."); }, z(Et).indexOf_31ms1i_k$ = function (r) { return -1; }, z(Et).indexOf_si1fv9_k$ = function (r) { return -1; }, z(Et).iterator_jk1svi_k$ = function () { return vr; }, z(Et).listIterator_70e65o_k$ = function (r) {
                if (r !== 0)
                    throw C("Index: " + r);
                return vr;
            };
            var ur;
            function Tt() { return ur == null && new Et, ur; }
            function Gt() { }
            z(Gt).hasNext_bitz1p_k$ = function () { return !1; }, z(Gt).hasPrevious_qh0629_k$ = function () { return !1; }, z(Gt).next_20eer_k$ = function () { throw hn(); }, z(Gt).previous_l2dfd5_k$ = function () { throw hn(); };
            var vr;
            function ir(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return Qt();
                    case 1: return Ji(r.get_c1px32_k$(0));
                    default: return r;
                }
            }
            function sr() { throw H("Count overflow has happened."); }
            function gr() { throw H("Index overflow has happened."); }
            function rr(r, h) { this.index_1 = r, this.value_1 = h; }
            z(rr).component1_7eebsc_k$ = function () { return this.index_1; }, z(rr).component2_7eebsb_k$ = function () { return this.value_1; }, z(rr).toString = function () { return "IndexedValue(index=" + this.index_1 + ", value=" + nn(this.value_1) + ")"; }, z(rr).hashCode = function () { var r = this.index_1; return r = n(r, 31) + (this.value_1 == null ? 0 : wn(this.value_1)) | 0, r; }, z(rr).equals = function (r) { return this === r ? !0 : !(!(r instanceof rr) || this.index_1 !== r.index_1 || !pr(this.value_1, r.value_1)); };
            function br(r) {
                for (var h = Qi(), $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var N = $.next_20eer_k$();
                    Nr(h, N);
                }
                return h;
            }
            function Ir(r) { this.iteratorFactory_1 = r; }
            z(Ir).iterator_jk1svi_k$ = function () { return new Xr(this.iteratorFactory_1()); };
            function Ar(r, h) { var $; return xt(r, wr) ? $ = r.get_size_woubt6_k$() : $ = h, $; }
            function Xr(r) { this.iterator_1 = r, this.index_1 = 0; }
            z(Xr).hasNext_bitz1p_k$ = function () { return this.iterator_1.hasNext_bitz1p_k$(); }, z(Xr).next_20eer_k$ = function () { var r = this.index_1; return this.index_1 = r + 1 | 0, new rr(hi(r), this.iterator_1.next_20eer_k$()); };
            function Sr(r, h) {
                if (xt(r, Er))
                    return r.getOrImplicitDefault_figf1n_k$(h);
                var $;
                e: {
                    var N = r.get_wei43m_k$(h);
                    if (N == null && !r.containsKey_aw81wo_k$(h))
                        throw m("Key " + nn(h) + " is missing in the map.");
                    $ = N;
                    break e;
                }
                return $;
            }
            function Er() { }
            function qr(r, h) { return Sr(r, h); }
            function Nr(r, h) {
                if (xt(h, wr))
                    return r.addAll_h3ej1q_k$(h);
                for (var $ = !1, N = h.iterator_jk1svi_k$(); N.hasNext_bitz1p_k$();) {
                    var P = N.next_20eer_k$();
                    r.add_utx5q5_k$(P) && ($ = !0);
                }
                return $;
            }
            function Ur() { }
            z(Ur).next_20eer_k$ = function () { return this.nextInt_ujorgc_k$(); };
            function zr(r) { return new Lr(r); }
            function Wr(r, h) { this.this$0__1 = r, this.delegateIterator_1 = r.delegate_1.listIterator_70e65o_k$(Rr(r, h)); }
            z(Wr).hasNext_bitz1p_k$ = function () { return this.delegateIterator_1.hasPrevious_qh0629_k$(); }, z(Wr).hasPrevious_qh0629_k$ = function () { return this.delegateIterator_1.hasNext_bitz1p_k$(); }, z(Wr).next_20eer_k$ = function () { return this.delegateIterator_1.previous_l2dfd5_k$(); }, z(Wr).previous_l2dfd5_k$ = function () { return this.delegateIterator_1.next_20eer_k$(); };
            function Lr(r) { Fe.call(this), this.delegate_1 = r; }
            z(Lr).get_size_woubt6_k$ = function () { return this.delegate_1.get_size_woubt6_k$(); }, z(Lr).get_c1px32_k$ = function (r) { return this.delegate_1.get_c1px32_k$(Jr(this, r)); }, z(Lr).iterator_jk1svi_k$ = function () { return this.listIterator_70e65o_k$(0); }, z(Lr).listIterator_70e65o_k$ = function (r) { return new Wr(this, r); };
            function Jr(r, h) {
                var $;
                if (0 <= h && h <= Ot(r))
                    $ = Ot(r) - h | 0;
                else
                    throw C("Element index " + h + " must be in range [" + Os(0, Ot(r)).toString() + "].");
                return $;
            }
            function Rr(r, h) {
                var $;
                if (0 <= h && h <= r.get_size_woubt6_k$())
                    $ = r.get_size_woubt6_k$() - h | 0;
                else
                    throw C("Position index " + h + " must be in range [" + Os(0, r.get_size_woubt6_k$()).toString() + "].");
                return $;
            }
            function jn() { return nc(function (r) { return r.iterator_jk1svi_k$(); }, 1, 0, 0, "iterator"); }
            function Vr(r) {
                for (; r.iterator_1.hasNext_bitz1p_k$();) {
                    var h = r.iterator_1.next_20eer_k$();
                    if (r.this$0__1.predicate_1(h) === r.this$0__1.sendWhen_1)
                        return r.nextItem_1 = h, r.nextState_1 = 1, ea;
                }
                r.nextState_1 = 0;
            }
            function Dr(r) { this.this$0__1 = r, this.iterator_1 = r.sequence_1.iterator_jk1svi_k$(), this.nextState_1 = -1, this.nextItem_1 = null; }
            z(Dr).next_20eer_k$ = function () {
                if (this.nextState_1 === -1 && Vr(this), this.nextState_1 === 0)
                    throw hn();
                var r = this.nextItem_1;
                return this.nextItem_1 = null, this.nextState_1 = -1, r;
            }, z(Dr).hasNext_bitz1p_k$ = function () { return this.nextState_1 === -1 && Vr(this), this.nextState_1 === 1; };
            function Kr(r, h, $) { h = h === be ? !0 : h, this.sequence_1 = r, this.sendWhen_1 = h, this.predicate_1 = $; }
            z(Kr).iterator_jk1svi_k$ = function () { return new Dr(this); };
            function on(r) {
                var h = r.itemIterator_1;
                if (h != null && h.hasNext_bitz1p_k$())
                    return r.state_1 = 1, !0;
                for (; r.iterator_1.hasNext_bitz1p_k$();) {
                    var $ = r.iterator_1.next_20eer_k$(), N = r.this$0__1.iterator_1(r.this$0__1.transformer_1($));
                    if (N.hasNext_bitz1p_k$())
                        return r.itemIterator_1 = N, r.state_1 = 1, !0;
                }
                return r.state_1 = 2, r.itemIterator_1 = null, !1;
            }
            function en(r) { this.this$0__1 = r, this.iterator_1 = r.sequence_1.iterator_jk1svi_k$(), this.itemIterator_1 = null, this.state_1 = 0; }
            z(en).next_20eer_k$ = function () {
                if (this.state_1 === 2 || this.state_1 === 0 && !on(this))
                    throw hn();
                return this.state_1 = 0, Mn(this.itemIterator_1).next_20eer_k$();
            }, z(en).hasNext_bitz1p_k$ = function () { return this.state_1 === 1 ? !0 : this.state_1 === 2 ? !1 : on(this); };
            function kn(r, h, $) { this.sequence_1 = r, this.transformer_1 = h, this.iterator_1 = $; }
            z(kn).iterator_jk1svi_k$ = function () { return new en(this); };
            function Pn(r, h) { this.source_1 = r, this.keySelector_1 = h; }
            z(Pn).iterator_jk1svi_k$ = function () { return new Ln(this.source_1.iterator_jk1svi_k$(), this.keySelector_1); };
            function Ln(r, h) { Pe.call(this), this.source_1 = r, this.keySelector_1 = h, this.observed_1 = rs(); }
            z(Ln).computeNext_o8do8q_k$ = function () {
                for (; this.source_1.hasNext_bitz1p_k$();) {
                    var r = this.source_1.next_20eer_k$(), h = this.keySelector_1(r);
                    if (this.observed_1.add_utx5q5_k$(h))
                        return this.setNext_vbbbu2_k$(r), ea;
                }
                this.done_wskjm6_k$();
            };
            function wa() { return $n(); }
            function na(r) { return F(r, ph(r.length)); }
            function Dn(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return wa();
                    case 1: return dl(r.iterator_jk1svi_k$().next_20eer_k$());
                    default: return r;
                }
            }
            function Or() { vn = this, this.serialVersionUID_1 = new qt(1993859828, 793161749); }
            z(Or).equals = function (r) { var h; return r != null && xt(r, ua) ? h = r.isEmpty_y1axqb_k$() : h = !1, h; }, z(Or).hashCode = function () { return 0; }, z(Or).toString = function () { return "[]"; }, z(Or).get_size_woubt6_k$ = function () { return 0; }, z(Or).isEmpty_y1axqb_k$ = function () { return !0; }, z(Or).contains_a7ux40_k$ = function (r) { return !1; }, z(Or).contains_aljjnj_k$ = function (r) { return !1; }, z(Or).containsAll_4yme17_k$ = function (r) { return r.isEmpty_y1axqb_k$(); }, z(Or).containsAll_bwkf3g_k$ = function (r) { return this.containsAll_4yme17_k$(r); }, z(Or).iterator_jk1svi_k$ = function () { return vr; };
            var vn;
            function $n() { return vn == null && new Or, vn; }
            function Kn(r, h) { return r == null ? h == null ? 0 : -1 : h == null ? 1 : ko(r != null && fl(r) ? r : Zr(), h); }
            function gn() { var r = aa; return xt(r, Io) ? r : Zr(); }
            function Cn() { }
            z(Cn).compare_ftmrut_k$ = function (r, h) { return ko(r, h); }, z(Cn).compare = function (r, h) { var $ = r != null && fl(r) ? r : Zr(); return this.compare_ftmrut_k$($, h != null && fl(h) ? h : Zr()); };
            var aa;
            function Br(r) { Fe.call(this), this.entries_1 = r; }
            z(Br).get_size_woubt6_k$ = function () { return this.entries_1.length; }, z(Br).get_c1px32_k$ = function (r) { return Ge.checkElementIndex_s0yg86_k$(r, this.entries_1.length), this.entries_1[r]; }, z(Br).contains_qvgeh3_k$ = function (r) {
                if (r === null)
                    return !1;
                var h = q(this.entries_1, r.ordinal_1);
                return h === r;
            }, z(Br).contains_aljjnj_k$ = function (r) { return r instanceof Kt ? this.contains_qvgeh3_k$(r instanceof Kt ? r : Zr()) : !1; }, z(Br).indexOf_cbd19f_k$ = function (r) {
                if (r === null)
                    return -1;
                var h = r.ordinal_1, $ = q(this.entries_1, h);
                return $ === r ? h : -1;
            }, z(Br).indexOf_si1fv9_k$ = function (r) { return r instanceof Kt ? this.indexOf_cbd19f_k$(r instanceof Kt ? r : Zr()) : -1; };
            function ya(r) { return new Br(r); }
            function Fi(r, h, $) {
                var N;
                if ($ > 0)
                    N = r >= h ? h : h - Nn(h, r, $) | 0;
                else if ($ < 0)
                    N = r <= h ? h : h + Nn(r, h, -$ | 0) | 0;
                else
                    throw sn("Step is zero.");
                return N;
            }
            function Nn(r, h, $) { return Za(Za(r, $) - Za(h, $) | 0, $); }
            function Za(r, h) { var $ = r % h | 0; return $ >= 0 ? $ : $ + h | 0; }
            function mi() { Tr = this, this.EMPTY_1 = new jr(1, 0); }
            var Tr;
            function xn() { return Tr == null && new mi, Tr; }
            function jr(r, h) { xn(), bn.call(this, r, h, 1); }
            z(jr).get_start_iypx6h_k$ = function () { return this.first_1; }, z(jr).get_endInclusive_r07xpi_k$ = function () { return this.last_1; }, z(jr).isEmpty_y1axqb_k$ = function () { return this.first_1 > this.last_1; }, z(jr).equals = function (r) { var h; return r instanceof jr ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 : h = !1, h; }, z(jr).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, this.first_1) + this.last_1 | 0; }, z(jr).toString = function () { return "" + this.first_1 + ".." + this.last_1; };
            function ia(r, h, $) { Ur.call(this), this.step_1 = $, this.finalElement_1 = h, this.hasNext_1 = this.step_1 > 0 ? r <= h : r >= h, this.next_1 = this.hasNext_1 ? r : this.finalElement_1; }
            z(ia).hasNext_bitz1p_k$ = function () { return this.hasNext_1; }, z(ia).nextInt_ujorgc_k$ = function () {
                var r = this.next_1;
                if (r === this.finalElement_1) {
                    if (!this.hasNext_1)
                        throw hn();
                    this.hasNext_1 = !1;
                }
                else
                    this.next_1 = this.next_1 + this.step_1 | 0;
                return r;
            };
            function Oa() { }
            z(Oa).fromClosedRange_y6bqsv_k$ = function (r, h, $) { return new bn(r, h, $); };
            var Qa;
            function bn(r, h, $) {
                if ($ === 0)
                    throw sn("Step must be non-zero.");
                if ($ === -2147483648)
                    throw sn("Step must be greater than Int.MIN_VALUE to avoid overflow on negation.");
                this.first_1 = r, this.last_1 = Fi(r, h, $), this.step_1 = $;
            }
            z(bn).iterator_jk1svi_k$ = function () { return new ia(this.first_1, this.last_1, this.step_1); }, z(bn).isEmpty_y1axqb_k$ = function () { return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1; }, z(bn).equals = function (r) { var h; return r instanceof bn ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 && this.step_1 === r.step_1 : h = !1, h; }, z(bn).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, n(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0; }, z(bn).toString = function () { return this.step_1 > 0 ? "" + this.first_1 + ".." + this.last_1 + " step " + this.step_1 : "" + this.first_1 + " downTo " + this.last_1 + " step " + (-this.step_1 | 0); };
            function ka() { }
            function un() { }
            function fs(r, h) { return new Jn(r, h); }
            function Js(r, h) {
                if (!r)
                    throw sn("Step must be positive, was: " + Tn(h) + ".");
            }
            function Jn(r, h) { this._start_1 = r, this._endInclusive_1 = h; }
            z(Jn).get_start_iypx6h_k$ = function () { return this._start_1; }, z(Jn).get_endInclusive_r07xpi_k$ = function () { return this._endInclusive_1; }, z(Jn).lessThanOrEquals_wu9zzw_k$ = function (r, h) { return r <= h; }, z(Jn).lessThanOrEquals_r7k2jg_k$ = function (r, h) { var $ = typeof r == "number" ? r : Zr(); return this.lessThanOrEquals_wu9zzw_k$($, typeof h == "number" ? h : Zr()); }, z(Jn).isEmpty_y1axqb_k$ = function () { return !(this._start_1 <= this._endInclusive_1); }, z(Jn).equals = function (r) { var h; return r instanceof Jn ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this._start_1 === r._start_1 && this._endInclusive_1 === r._endInclusive_1 : h = !1, h; }, z(Jn).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, il(this._start_1)) + il(this._endInclusive_1) | 0; }, z(Jn).toString = function () { return "" + this._start_1 + ".." + this._endInclusive_1; };
            function Sa(r, h, $) { $ != null ? r.append_jgojdo_k$($(h)) : h == null || xu(h) ? r.append_jgojdo_k$(h) : h instanceof Dl ? r.append_58al37_k$(h.value_1) : r.append_jgojdo_k$(Tn(h)); }
            function Zn(r, h) { this.first_1 = r, this.second_1 = h; }
            z(Zn).toString = function () { return "(" + nn(this.first_1) + ", " + nn(this.second_1) + ")"; }, z(Zn).component1_7eebsc_k$ = function () { return this.first_1; }, z(Zn).component2_7eebsb_k$ = function () { return this.second_1; }, z(Zn).hashCode = function () { var r = this.first_1 == null ? 0 : wn(this.first_1); return r = n(r, 31) + (this.second_1 == null ? 0 : wn(this.second_1)) | 0, r; }, z(Zn).equals = function (r) { return this === r ? !0 : !(!(r instanceof Zn) || !pr(this.first_1, r.first_1) || !pr(this.second_1, r.second_1)); };
            function Zs(r, h) { return new Zn(r, h); }
            function $a(r, h, $) { this.first_1 = r, this.second_1 = h, this.third_1 = $; }
            return z($a).toString = function () { return "(" + nn(this.first_1) + ", " + nn(this.second_1) + ", " + nn(this.third_1) + ")"; }, z($a).component1_7eebsc_k$ = function () { return this.first_1; }, z($a).component2_7eebsb_k$ = function () { return this.second_1; }, z($a).component3_7eebsa_k$ = function () { return this.third_1; }, z($a).hashCode = function () { var r = this.first_1 == null ? 0 : wn(this.first_1); return r = n(r, 31) + (this.second_1 == null ? 0 : wn(this.second_1)) | 0, r = n(r, 31) + (this.third_1 == null ? 0 : wn(this.third_1)) | 0, r; }, z($a).equals = function (r) { return this === r ? !0 : !(!(r instanceof $a) || !pr(this.first_1, r.first_1) || !pr(this.second_1, r.second_1) || !pr(this.third_1, r.third_1)); }, z(Cr).containsAllEntries_m9iqdx_k$ = s, ea = new cl, pl = null, jo = new Pu, Ge = new We, gt = new ct, vr = new Gt, aa = new Cn, Qa = new Oa, t.$_$ = t.$_$ || {}, t.$_$.a = be, t.$_$.b = ea, t.$_$.c = Mt, t.$_$.d = an, t.$_$.e = Qi, t.$_$.f = vl, t.$_$.g = rs, t.$_$.h = Du, t.$_$.i = xh, t.$_$.j = No, t.$_$.k = sn, t.$_$.l = hn, t.$_$.m = wr, t.$_$.n = Ma, t.$_$.o = Nr, t.$_$.p = lr, t.$_$.q = zr, t.$_$.r = la, t.$_$.s = M, t.$_$.t = vt, t.$_$.u = Cu, t.$_$.v = hi, t.$_$.w = Ar, t.$_$.x = ah, t.$_$.y = Lt, t.$_$.z = Sn, t.$_$.a1 = Mu, t.$_$.b1 = Qt, t.$_$.c1 = Fr, t.$_$.d1 = j, t.$_$.e1 = br, t.$_$.f1 = qr, t.$_$.g1 = d, t.$_$.h1 = y, t.$_$.i1 = mr, t.$_$.j1 = p, t.$_$.k1 = _, t.$_$.l1 = ve, t.$_$.m1 = Ot, t.$_$.n1 = mt, t.$_$.o1 = k, t.$_$.p1 = Ji, t.$_$.q1 = Yt, t.$_$.r1 = Zi, t.$_$.s1 = Nt, t.$_$.t1 = ae, t.$_$.u1 = E, t.$_$.v1 = Pt, t.$_$.w1 = qe, t.$_$.x1 = _r, t.$_$.y1 = b, t.$_$.z1 = Re, t.$_$.a2 = W, t.$_$.b2 = Wt, t.$_$.c2 = g, t.$_$.d2 = we, t.$_$.e2 = kr, t.$_$.f2 = yr, t.$_$.g2 = u, t.$_$.h2 = In, t.$_$.i2 = De, t.$_$.j2 = Qe, t.$_$.k2 = $t, t.$_$.l2 = Kn, t.$_$.m2 = ya, t.$_$.n2 = Ui, t.$_$.o2 = Xl, t.$_$.p2 = pu, t.$_$.q2 = Ul, t.$_$.r2 = wo, t.$_$.s2 = Ms, t.$_$.t2 = Gn, t.$_$.u2 = si, t.$_$.v2 = Ra, t.$_$.w2 = Gl, t.$_$.x2 = Yf, t.$_$.y2 = ll, t.$_$.z2 = As, t.$_$.a3 = Ii, t.$_$.b3 = $i, t.$_$.c3 = Df, t.$_$.d3 = vo, t.$_$.e3 = ko, t.$_$.f3 = pr, t.$_$.g3 = il, t.$_$.h3 = wn, t.$_$.i3 = Ke, t.$_$.j3 = ja, t.$_$.k3 = Mi, t.$_$.l3 = xt, t.$_$.m3 = nl, t.$_$.n3 = Os, t.$_$.o3 = ku, t.$_$.p3 = z, t.$_$.q3 = tc, t.$_$.r3 = Tn, t.$_$.s3 = xe, t.$_$.t3 = Ya, t.$_$.u3 = Ia, t.$_$.v3 = mo, t.$_$.w3 = Ff, t.$_$.x3 = tu, t.$_$.y3 = Pl, t.$_$.z3 = po, t.$_$.a4 = pn, t.$_$.b4 = Yi, t.$_$.c4 = fs, t.$_$.d4 = eu, t.$_$.e4 = qn, t.$_$.f4 = ha, t.$_$.g4 = Pf, t.$_$.h4 = Ga, t.$_$.i4 = tl, t.$_$.j4 = Io, t.$_$.k4 = Kt, t.$_$.l4 = qt, t.$_$.m4 = Zr, t.$_$.n4 = $a, t.$_$.o4 = ic, t.$_$.p4 = ac, t.$_$.q4 = wu, t.$_$.r4 = Zs, t;
        }), (function (t) {
            {
                if (typeof e["kotlin-kotlin-stdlib"] > "u")
                    throw new Error("Error loading module 'umamo-reference'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'umamo-reference'.");
                e["umamo-reference"] = t(typeof e["umamo-reference"] > "u" ? {} : e["umamo-reference"], e["kotlin-kotlin-stdlib"]);
            }
        })(function (t, n) {
            var a = Math.imul, i = Math.hypot, s = n.$_$.p3, l = n.$_$.k3, o = n.$_$.g2, c = n.$_$.b, u = n.$_$.z1, _ = n.$_$.i3, p = n.$_$.q3, v = n.$_$.r3, d = n.$_$.k, g = n.$_$.k1, k = n.$_$.j1, y = n.$_$.a, j = n.$_$.l1, b = n.$_$.l4, E = n.$_$.v2, M = n.$_$.x2, R = n.$_$.s2, q = n.$_$.t2, S = n.$_$.m3, F = n.$_$.b1, B = n.$_$.h3, ne = n.$_$.f3, Y = n.$_$.z3, ce = n.$_$.k2, Q = n.$_$.w, he = n.$_$.r1, ve = n.$_$.u3, J = n.$_$.h, we = n.$_$.r4, ae = n.$_$.e, W = n.$_$.d, Re = n.$_$.i1, qe = n.$_$.e3, De = n.$_$.v, mt = n.$_$.a4, Nt = n.$_$.q4, Lt = n.$_$.p1, $t = n.$_$.s1, Fr = n.$_$.i2, vt = n.$_$.m, Qe = n.$_$.l3, Wt = n.$_$.o, In = n.$_$.w1, kr = n.$_$.q1, Sn = n.$_$.c1, la = n.$_$.t, yr = n.$_$.l, _r = n.$_$.t3, ri = n.$_$.y, Pt = n.$_$.j2, Dt = n.$_$.m1, rn = n.$_$.f4, ba = n.$_$.e4, Rt = n.$_$.o3, ha = n.$_$.n1, qn = n.$_$.d4, Ia = n.$_$.b2, po = n.$_$.g1, Yi = n.$_$.h2, pn = n.$_$.y3, Ya = n.$_$.e2, Pl = n.$_$.a1, eu = n.$_$.c2, tu = n.$_$.a2, mo = n.$_$.g, Ff = n.$_$.m4, Pf = n.$_$.n, Ga = n.$_$.f, tl = n.$_$.j, ni = n.$_$.e1, $s = n.$_$.z, ru = n.$_$.x1, xs = n.$_$.d3, Ll = n.$_$.o1, Dl = n.$_$.i, En = n.$_$.r, wr = n.$_$.i4, Ea = n.$_$.h4, Ma = n.$_$.g4, ua = n.$_$.q, Lf = n.$_$.f2, Kt = n.$_$.u2, nn = n.$_$.w2, ki = n.$_$.o2, Gi = n.$_$.p2, Qn = n.$_$.g3, qt = n.$_$.p4, rl = n.$_$.b4, $i = n.$_$.a3, vo = n.$_$.b3, go = n.$_$.j4, nl = n.$_$.l2, Df = n.$_$.q2, xi = n.$_$.r2, bs = n.$_$.x3, Is = n.$_$.c4, nu = n.$_$.w3, al = n.$_$.m2, Xi = n.$_$.k4, bi = n.$_$.j3, au = n.$_$.n3, iu = n.$_$.p, Bl = n.$_$.v1, il = n.$_$.t1, sl = n.$_$.c3, Es = n.$_$.d1, ai = n.$_$.y1, su = n.$_$.h1, ol = n.$_$.o4, ou = n.$_$.y2, Hl = n.$_$.c, lu = n.$_$.s3, hu = n.$_$.d2, uu = n.$_$.u, Aa = n.$_$.f1, Yl = n.$_$.s, fu = n.$_$.n4, cu = n.$_$.u1, wo = n.$_$.v3, Ms = n.$_$.x, Ii = n.$_$.z2, ii = n.$_$.n2;
            l(Gn, "Math"), _(si, "ReferenceSortedSet"), _(oi, "Candidates"), _(Ra, "Poisson"), _(ln, "Structured"), _(Xa, "Result"), _(Rs, "Cubic"), _(Vn, "Domain"), _(ll, "SolidAlphaMask"), _(li, "BandedMesh"), _($o, "EdgeIndex"), _(Cs, "FillCandidate"), _(z, "sam$kotlin_Comparator$0", y, y, [go, vo]), _(Ei, "sam$kotlin_Comparator$0", y, y, [go, vo]), _(Mn), _(Ki), _(mn), l(Ss, "AdaptiveMeshGenerator"), _(xt, "Result"), l(nh, "AlphaEdgePreprocessor"), _(xu, "ReducedAlpha"), l(Ts, "MeshResolution"), l(Fs, "MeshWrap"), _(Ps, "MeshFillAlgorithm", y, Xi), _(_l, "MeshEdgeMode", y, Xi), bi(lr), _(Zi, "PoissonFillParameters", Zi), bi(ju), _(Ca, "LatticeFillParameters", Ca), bi(Cu), _(hi, "PavingFillParameters", hi), l(Xn, "MeshFillRanges"), bi(ta), _(Fn, "MeshFillParameters", Fn), l(an, "EdgeBandBuilder"), _(Zt, "Point"), _(xr, "Triangle"), _(fi, "Edge"), _(Ua, "LocalMesh"), bi(uh), _(es, "SegmentGrid"), _(_i, "SegmentIndex"), _(Bs, "Kind", y, Xi), _(Ni, "Region"), _(Hs, "Layout"), _(yh, "Options"), _(Ys, "SizingField"), _(Ja, "LatticeTriangle"), _(zi, "RightTriangle"), _(Oi, "LatticeEdge"), _(Si, "EquilateralTriangle"), _(za, "RowStep"), l(qo, "StructuredMeshFill"), _(Xu, "AlphaAnalysis"), _(sn, "AlphaContour"), _(ra, "AlphaMask"), bi(Uu), _(ga, "ContourPointBuffer", ga), bi(Ju), _(hs, "IntStack", hs), _(Ks, "LayerBounds");
            function Gn() { this.PI_1 = 3.141592653589793; }
            s(Gn).toRadians_sjqwz3_k$ = function (f) { return f * (3.141592653589793 / 180); };
            var du;
            function si(f) { this.entries_1 = o(f); }
            s(si).plusAssign_b6hx6c_k$ = function (f) { this.entries_1.add_utx5q5_k$(f); }, s(si).toList_edfyo7_k$ = function () { return u(this.entries_1); };
            function fa(f) { return new si(f.slice()); }
            function As(f, m, w, x, I, A) {
                for (var C = cr, O = 0, T = w.length, L = new Int8Array(T); O < T;) {
                    var U = O;
                    L[U] = p(w[U]), O = O + 1 | 0;
                }
                var H = C.generate$default_jgojso_k$(f, m, L, 1, x, x, 0, oc().get_c1px32_k$(I), x / 3, ic().get_c1px32_k$(A)), G;
                e: if (H == null) {
                    var D = "Required value was null.";
                    throw d(v(D));
                }
                else {
                    G = H;
                    break e;
                }
                var Z = G, V = g(Z.positions_1, ","), te = k(Z.indices_1, ",");
                return '{"positions":[' + V + '],"indices":[' + te + '],"boundaryLoops":[' + j(Z.boundaryLoops_1, ",", y, y, y, y, Bf) + "]}";
            }
            function Bf(f) { return "[" + k(f, ",") + "]"; }
            function oi(f, m, w) { this.points_1 = f, this.spacing_1 = m, this.unit_1 = w; }
            function Ra(f, m, w) { this.parameters_1 = f, this.spacing_1 = m, this.unit_1 = w; }
            function ln(f, m, w, x) { this.kind_1 = f, this.options_1 = m, this.spacing_1 = w, this.unit_1 = x; }
            function yo(f, m) {
                for (var w = 16; w < a(m, 2);)
                    w = w << 1;
                return w;
            }
            function Ui(f, m, w, x) {
                for (var I = E(m, new b(2135587861, -1640531527)), A = R(M(I, 32)) & (w.length - 1 | 0); x[A] >= 0 && !q(w[A], m);)
                    A = (A + 1 | 0) & (w.length - 1 | 0);
                return A;
            }
            function _u(f) {
                var m = f.keys_1, w = f.ids_1;
                f.keys_1 = S(a(m.length, 2));
                for (var x = f, I = 0, A = f.keys_1.length, C = new Int32Array(A); I < A;)
                    C[I] = -1, I = I + 1 | 0;
                x.ids_1 = C;
                var O = 0, T = m.length - 1 | 0;
                if (O <= T)
                    do {
                        var L = O;
                        if (O = O + 1 | 0, w[L] >= 0) {
                            var U = Ui(f, m[L], f.keys_1, f.ids_1);
                            f.keys_1[U] = m[L], f.ids_1[U] = w[L];
                        }
                    } while (O <= T);
            }
            function Xa(f, m, w, x, I, A) { x = x === y ? F() : x, I = I === y ? F() : I, A = A === y ? F() : A, this.positions_1 = f, this.indices_1 = m, this.boundaryLoops_1 = w, this.middleLoops_1 = x, this.innerLoops_1 = I, this.spinePaths_1 = A; }
            s(Xa).copy_pjdeho_k$ = function (f, m, w, x, I, A) { return new Xa(f, m, w, x, I, A); }, s(Xa).copy$default_321fji_k$ = function (f, m, w, x, I, A, C) { return f = f === y ? this.positions_1 : f, m = m === y ? this.indices_1 : m, w = w === y ? this.boundaryLoops_1 : w, x = x === y ? this.middleLoops_1 : x, I = I === y ? this.innerLoops_1 : I, A = A === y ? this.spinePaths_1 : A, C === y ? this.copy_pjdeho_k$(f, m, w, x, I, A) : C.copy_pjdeho_k$.call(this, f, m, w, x, I, A); }, s(Xa).toString = function () { return "Result(positions=" + v(this.positions_1) + ", indices=" + v(this.indices_1) + ", boundaryLoops=" + v(this.boundaryLoops_1) + ", middleLoops=" + v(this.middleLoops_1) + ", innerLoops=" + v(this.innerLoops_1) + ", spinePaths=" + v(this.spinePaths_1) + ")"; }, s(Xa).hashCode = function () { var f = B(this.positions_1); return f = a(f, 31) + B(this.indices_1) | 0, f = a(f, 31) + B(this.boundaryLoops_1) | 0, f = a(f, 31) + B(this.middleLoops_1) | 0, f = a(f, 31) + B(this.innerLoops_1) | 0, f = a(f, 31) + B(this.spinePaths_1) | 0, f; }, s(Xa).equals = function (f) { return this === f ? !0 : !(!(f instanceof Xa) || !ne(this.positions_1, f.positions_1) || !ne(this.indices_1, f.indices_1) || !ne(this.boundaryLoops_1, f.boundaryLoops_1) || !ne(this.middleLoops_1, f.middleLoops_1) || !ne(this.innerLoops_1, f.innerLoops_1) || !ne(this.spinePaths_1, f.spinePaths_1)); };
            function Rs(f, m, w, x) { this.p0__1 = f, this.c1__1 = m, this.c2__1 = w, this.p1__1 = x; }
            s(Rs).toString = function () { return "Cubic(p0=" + this.p0__1.toString() + ", c1=" + this.c1__1.toString() + ", c2=" + this.c2__1.toString() + ", p1=" + this.p1__1.toString() + ")"; }, s(Rs).hashCode = function () { var f = this.p0__1.hashCode(); return f = a(f, 31) + this.c1__1.hashCode() | 0, f = a(f, 31) + this.c2__1.hashCode() | 0, f = a(f, 31) + this.p1__1.hashCode() | 0, f; }, s(Rs).equals = function (f) { return this === f ? !0 : !(!(f instanceof Rs) || !this.p0__1.equals(f.p0__1) || !this.c1__1.equals(f.c1__1) || !this.c2__1.equals(f.c2__1) || !this.p1__1.equals(f.p1__1)); };
            function Vn(f, m, w) { this.raw_1 = f, this.guides_1 = m, this.interleaved_1 = w; }
            s(Vn).toString = function () { return "Domain(raw=" + v(this.raw_1) + ", guides=" + v(this.guides_1) + ", interleaved=" + v(this.interleaved_1) + ")"; }, s(Vn).hashCode = function () { var f = B(this.raw_1); return f = a(f, 31) + B(this.guides_1) | 0, f = a(f, 31) + B(this.interleaved_1) | 0, f; }, s(Vn).equals = function (f) { return this === f ? !0 : !(!(f instanceof Vn) || !ne(this.raw_1, f.raw_1) || !ne(this.guides_1, f.guides_1) || !ne(this.interleaved_1, f.interleaved_1)); };
            function ll(f, m, w) { this.width_1 = f, this.height_1 = m, this.rgba_1 = w; }
            s(ll).isSolid_2dxgyn_k$ = function (f, m) { return (0 <= f ? f < this.width_1 : !1) && (0 <= m ? m < this.height_1 : !1) && (this.rgba_1[a(a(m, this.width_1) + f | 0, 4) + 3 | 0] & 255) !== 0; };
            function Gl(f, m, w, x, I, A, C, O, T, L, U, H, G, D, Z) {
                Z = Z === y ? 0 : Z;
                var V = Y(I, 1, 255), te = fl.process_qf7m5l_k$(m, w, x, V), ee = te == null ? null : te.rgba_1, K = ee ?? new Int8Array(x.length), re = 0, se = a(m, w);
                if (re < se)
                    do {
                        var ue = re;
                        re = re + 1 | 0;
                        var ie = a(ue, 4) + 3 | 0, le = x[ie] & 255;
                        if (le < V)
                            K[ie] = 0;
                        else {
                            var de = te == null ? null : te.hardThreshold_1;
                            le >= (de ?? V) && (K[ie] = -1);
                        }
                    } while (re < se);
                Z > 0 && bo().close_kdh6em_k$(m, w, K, Z);
                var fe = ls(m, w, K, 1, .35), ye;
                if (fe == null)
                    return null;
                ye = fe;
                var me = ye, $e = ls(m, w, K, 1, 1), xe = $e == null ? null : $e.contours_1, Ie;
                if (xe == null)
                    return null;
                Ie = xe;
                for (var Ee = Ie, Ce = ce(me.contours_1, Ee), Se = ve(he(Q(Ce, 10)), 16), Me = J(Se), ze = Ce.iterator_jk1svi_k$(); ze.hasNext_bitz1p_k$();) {
                    var Ne = ze.next_20eer_k$(), Be = Ne.component1_7eebsc_k$(), Ye = Ne.component2_7eebsb_k$(), Te = we(Be.points_1, Ye.points_1);
                    Me.put_4fpzoq_k$(Te.first_1, Te.second_1);
                }
                for (var Xe = Me, Pe = me.contours_1, He = ae(), ut = Pe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$();
                    !We.isHole_1 && We.points_1.length >= 6 && He.add_utx5q5_k$(We);
                }
                var Ge = He;
                if (Ge.isEmpty_y1axqb_k$())
                    return null;
                for (var Fe = W(Q(Ge, 10)), Ve = Ge.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                    var et = Ve.next_20eer_k$(), pt = er(cr, et.points_1);
                    Fe.add_utx5q5_k$(pt);
                }
                var st = Fe, ot = Re(st), it;
                e: {
                    var tt = ot.iterator_jk1svi_k$();
                    if (!tt.hasNext_bitz1p_k$()) {
                        it = null;
                        break e;
                    }
                    var nt = tt.next_20eer_k$();
                    if (!tt.hasNext_bitz1p_k$()) {
                        it = nt;
                        break e;
                    }
                    var Ue = nt, rt = st.get_c1px32_k$(Ue);
                    do {
                        var ct = tt.next_20eer_k$(), gt = st.get_c1px32_k$(ct);
                        qe(rt, gt) < 0 && (nt = ct, rt = gt);
                    } while (tt.hasNext_bitz1p_k$());
                    it = nt;
                }
                var lt = it, wt;
                if (lt == null)
                    return null;
                wt = lt;
                for (var Mt = wt, yt = 6 * D * D, bt = 24 * D * D, ft = st.get_c1px32_k$(Mt) * 2e-4, Ft = Math.min(bt, ft), At = Math.max(yt, Ft), jt = ae(), It = 0, Ct = Ge.iterator_jk1svi_k$(); Ct.hasNext_bitz1p_k$();) {
                    var zt = Ct.next_20eer_k$(), Xt = It;
                    It = Xt + 1 | 0;
                    var Bt = De(Xt);
                    (Bt === Mt || st.get_c1px32_k$(Bt) >= At) && jt.add_utx5q5_k$(zt);
                }
                var Ht = jt;
                if (Ht.isEmpty_y1axqb_k$())
                    return null;
                for (var ht = new ll(m, w, K), Vt = m * w / (1200 * .8660254037844386), Yt = Math.sqrt(Vt), Qt = 6 * D, Ot = Math.max(Qt, A), mr = 6 * D, Et = Math.max(mr, C), ur = Math.max(Et, Yt), Tt = W(Q(Ht, 10)), Gt = Ht.iterator_jk1svi_k$(); Gt.hasNext_bitz1p_k$();) {
                    var vr = Gt.next_20eer_k$(), ir = vr.points_1;
                    Tt.add_utx5q5_k$(ir);
                }
                for (var sr = Tt, gr = 0, rr = sr.get_size_woubt6_k$(), br = Array(rr); gr < rr;)
                    br[gr] = ae(), gr = gr + 1 | 0;
                for (var Ir = br, Ar = me.contours_1, Xr = ae(), Sr = Ar.iterator_jk1svi_k$(); Sr.hasNext_bitz1p_k$();) {
                    var Er = Sr.next_20eer_k$();
                    Er.isHole_1 && Er.points_1.length >= 6 && (D <= 1 || er(cr, Er.points_1) >= 2 * D * D) && Xr.add_utx5q5_k$(Er);
                }
                var qr = Xr.iterator_jk1svi_k$();
                e: for (; qr.hasNext_bitz1p_k$();) {
                    var Nr = qr.next_20eer_k$(), Ur = new Zt(Nr.points_1[0], Nr.points_1[1]), zr = Re(sr), Wr = ae(), Lr = zr.first_1, Jr = zr.last_1;
                    if (Lr <= Jr)
                        do {
                            var Rr = Lr;
                            Lr = Lr + 1 | 0;
                            var jn = Rr;
                            ts(Ur, Ul(cr, sr.get_c1px32_k$(jn))) && Wr.add_utx5q5_k$(Rr);
                        } while (Rr !== Jr);
                    var Vr;
                    t: {
                        var Dr = Wr.iterator_jk1svi_k$();
                        if (!Dr.hasNext_bitz1p_k$()) {
                            Vr = null;
                            break t;
                        }
                        var Kr = Dr.next_20eer_k$();
                        if (!Dr.hasNext_bitz1p_k$()) {
                            Vr = Kr;
                            break t;
                        }
                        var on = Kr, en = er(cr, sr.get_c1px32_k$(on));
                        do {
                            var kn = Dr.next_20eer_k$(), Pn = er(cr, sr.get_c1px32_k$(kn));
                            qe(en, Pn) > 0 && (Kr = kn, en = Pn);
                        } while (Dr.hasNext_bitz1p_k$());
                        Vr = Kr;
                    }
                    var Ln = Vr, wa;
                    if (Ln == null)
                        continue e;
                    wa = Ln;
                    var na = wa, Dn = Ir[na], Or = Nr.points_1;
                    Dn.add_utx5q5_k$(Or);
                }
                var vn;
                switch (U.ordinal_1) {
                    case 0:
                        vn = new Ra(G.poisson_1, ur, D);
                        break;
                    case 2:
                        vn = new oi(Qf(f, ht, ur), ur, D);
                        break;
                    case 1:
                        vn = new ln(cc(), rh(G.quadtree_1), ur, D);
                        break;
                    case 3:
                        vn = new ln(So(), rh(G.fractal_1), ur, D);
                        break;
                    case 4:
                        var $n = G.paving_1;
                        vn = new ln(os(), new yh(Zl(cr, $n.edgeRatio_1), Ql(cr, $n.gradation_1), y, mt($n.maxRows_1, Ai().maxRows_1)), ur, D);
                        break;
                    default:
                        Nt();
                        break;
                }
                var Kn = vn, gn = ae(), Cn = ae(), aa = ae(), Br = ae(), ya = ae(), Fi = ae(), Nn = ae(), Za = Re(sr), mi = W(Q(Za, 10)), Tr = Za.first_1, xn = Za.last_1;
                if (Tr <= xn)
                    do {
                        var jr = Tr;
                        Tr = Tr + 1 | 0;
                        for (var ia = jr, Oa = $t(Lt(sr.get_c1px32_k$(ia)), Ir[ia]), Qa = W(Q(Oa, 10)), bn = 0, ka = Oa.iterator_jk1svi_k$(); ka.hasNext_bitz1p_k$();) {
                            var un = ka.next_20eer_k$(), fs = bn;
                            bn = fs + 1 | 0;
                            var Js = De(fs), Jn = pl(Ul(cr, un), Js === 0);
                            Qa.add_utx5q5_k$(Jn);
                        }
                        for (var Sa = Qa, Zn = W(Q(Oa, 10)), Zs = 0, $a = Oa.iterator_jk1svi_k$(); $a.hasNext_bitz1p_k$();) {
                            var r = $a.next_20eer_k$(), h = Zs;
                            Zs = h + 1 | 0;
                            var $ = De(h), N = Un, P = cr, X = Xe.get_wei43m_k$(r), _e = N.orientInterleaved_y4fxqo_k$(Wf(P, X ?? r, Ot, D), $ === 0);
                            Zn.add_utx5q5_k$(_e);
                        }
                        for (var je = Zn, Le = je, Je = W(Q(Le, 10)), dt = Le.iterator_jk1svi_k$(); dt.hasNext_bitz1p_k$();) {
                            var kt = dt.next_20eer_k$(), at = Un.stations_q0n09y_k$(kt);
                            Je.add_utx5q5_k$(at);
                        }
                        var Ut = Je;
                        if (!Ri(Ut)) {
                            Ut = Sa;
                            for (var fn = W(Q(Sa, 10)), qa = Sa.iterator_jk1svi_k$(); qa.hasNext_bitz1p_k$();) {
                                var Bn = qa.next_20eer_k$(), Ta = Un.interleave_sjs30i_k$(Bn);
                                fn.add_utx5q5_k$(Ta);
                            }
                            je = fn;
                        }
                        var Pi = new Vn(Sa, Ut, je);
                        mi.add_utx5q5_k$(Pi);
                    } while (jr !== xn);
                for (var Hn = mi, Fa = W(Q(Hn, 10)), Va = 0, ei = Hn.iterator_jk1svi_k$(); ei.hasNext_bitz1p_k$();) {
                    var Pa = ei.next_20eer_k$(), Li = Va;
                    Va = Li + 1 | 0;
                    var cs = De(Li), vi = Fr(Hn), La;
                    e: {
                        var gi;
                        if (Qe(vi, vt) ? gi = vi.isEmpty_y1axqb_k$() : gi = !1, gi) {
                            La = !1;
                            break e;
                        }
                        for (var To = vi.iterator_jk1svi_k$(); To.hasNext_bitz1p_k$();) {
                            var Qs = To.next_20eer_k$(), Fo = Qs.component1_7eebsc_k$(), Po = Qs.component2_7eebsb_k$(), Di;
                            if (Fo !== cs) {
                                var Vs = Pa.guides_1, ds;
                                t: {
                                    var Lo;
                                    if (Qe(Vs, vt) ? Lo = Vs.isEmpty_y1axqb_k$() : Lo = !1, Lo) {
                                        ds = !1;
                                        break t;
                                    }
                                    for (var wl = Vs.iterator_jk1svi_k$(); wl.hasNext_bitz1p_k$();) {
                                        var wi = wl.next_20eer_k$(), Bi = $t(Po.raw_1, Po.guides_1), _s;
                                        r: {
                                            var yi;
                                            if (Qe(Bi, vt) ? yi = Bi.isEmpty_y1axqb_k$() : yi = !1, yi) {
                                                _s = !1;
                                                break r;
                                            }
                                            for (var eo = Bi.iterator_jk1svi_k$(); eo.hasNext_bitz1p_k$();) {
                                                var Do = eo.next_20eer_k$();
                                                if (ml(wi, Do)) {
                                                    _s = !0;
                                                    break r;
                                                }
                                            }
                                            _s = !1;
                                        }
                                        if (_s) {
                                            ds = !0;
                                            break t;
                                        }
                                    }
                                    ds = !1;
                                }
                                Di = ds;
                            }
                            else
                                Di = !1;
                            if (Di) {
                                La = !0;
                                break e;
                            }
                        }
                        La = !1;
                    }
                    var Bo = La, Ho;
                    if (Bo) {
                        for (var yl = Pa.raw_1, Da = W(Q(yl, 10)), Yo = yl.iterator_jk1svi_k$(); Yo.hasNext_bitz1p_k$();) {
                            var to = Yo.next_20eer_k$(), Eh = Un.interleave_sjs30i_k$(to);
                            Da.add_utx5q5_k$(Eh);
                        }
                        Ho = new Vn(Pa.raw_1, Pa.raw_1, Da);
                    }
                    else
                        Ho = Pa;
                    var Mh = Ho;
                    Fa.add_utx5q5_k$(Mh);
                }
                for (var kl = Fa, ro = kl.iterator_jk1svi_k$(), no = 0; ro.hasNext_bitz1p_k$();) {
                    var ao = no;
                    no = no + 1 | 0;
                    for (var io = ro.next_20eer_k$(), ps = io.raw_1, so = io.guides_1, $l = ae(), xl = 0, bl = kl.iterator_jk1svi_k$(); bl.hasNext_bitz1p_k$();) {
                        var dc = bl.next_20eer_k$(), Qu = xl;
                        xl = Qu + 1 | 0, De(Qu) !== ao && $l.add_utx5q5_k$(dc);
                    }
                    for (var Go = $l, Td = ae(), Fd = Go.iterator_jk1svi_k$(); Fd.hasNext_bitz1p_k$();) {
                        var Pd = Fd.next_20eer_k$(), Em = $t(Pd.raw_1, Pd.guides_1);
                        Wt(Td, Em);
                    }
                    var Ah = Td, zn = null;
                    if (ps.get_size_woubt6_k$() === 1) {
                        var Ld = new Float64Array([1, .5, .25, 0]), Vu = 0, Mm = Ld.length;
                        e: for (; Vu < Mm;) {
                            var _c = Ld[Vu];
                            Vu = Vu + 1 | 0;
                            var Dd = _c < .5 ? .25 : 1, pc = pu(f, In(ps), Ah, Ot, _c, Dd, H, D);
                            if (pc != null && Wi(Go, Nn, pc)) {
                                zn = pc;
                                break e;
                            }
                            if (H) {
                                var mc = pu(f, In(ps), Ah, Ot, _c, Dd, !1, D);
                                if (mc != null && Wi(Go, Nn, mc)) {
                                    zn = mc;
                                    break e;
                                }
                            }
                        }
                    }
                    if (zn == null && !T.equals(Mo())) {
                        var Bd = new Float64Array([1, .6, .35]), ef = 0, Am = Bd.length;
                        e: for (; ef < Am;) {
                            var Rm = Bd[ef];
                            ef = ef + 1 | 0;
                            var vc = Gf(f, io, Kn, L * Rm, T, Ah);
                            if (vc != null && Wi(Go, Nn, vc)) {
                                zn = vc;
                                break e;
                            }
                        }
                    }
                    var Hd = new Float64Array([1, .5, .25, .125, .0625]), tf = 0, jm = Hd.length;
                    e: for (; tf < jm;) {
                        var Yd = Hd[tf];
                        if (tf = tf + 1 | 0, zn != null)
                            break e;
                        var gc = mu(f, so, Kn, Yd, Ah, O, H);
                        if (gc != null && Wi(Go, Nn, gc))
                            zn = gc;
                        else if (H) {
                            var wc = mu(f, so, Kn, Yd, Ah, O, !1);
                            wc != null && Wi(Go, Nn, wc) && (zn = wc);
                        }
                    }
                    if (zn == null) {
                        var Gd = kr([so, ps]).iterator_jk1svi_k$();
                        e: for (; Gd.hasNext_bitz1p_k$();) {
                            for (var yc = Gd.next_20eer_k$(), kc = { _v: 0 }, Xd = W(Q(yc, 10)), Ud = yc.iterator_jk1svi_k$(); Ud.hasNext_bitz1p_k$();) {
                                for (var Wd = Ud.next_20eer_k$(), rf = 0, Kd = Wd.get_size_woubt6_k$(), Jd = new Int32Array(Kd); rf < Kd;) {
                                    var Zd = rf;
                                    Jd[Zd] = kc._v + Zd | 0, rf = rf + 1 | 0;
                                }
                                kc._v = kc._v + Wd.get_size_woubt6_k$() | 0, Xd.add_utx5q5_k$(Jd);
                            }
                            var Cm = Xd, Qd = (H ? kr([!0, !1]) : Lt(!1)).iterator_jk1svi_k$();
                            t: for (; Qd.hasNext_bitz1p_k$();) {
                                var Nm = Qd.next_20eer_k$(), Vd = hl(f, yc, Kn, Nm), e_;
                                if (Vd == null)
                                    continue t;
                                e_ = Vd;
                                var zm = e_, t_ = new li(zm, Cm, F(), F());
                                if (Wi(Go, Nn, t_, !0)) {
                                    zn = t_;
                                    break t;
                                }
                            }
                            if (zn != null)
                                break e;
                        }
                    }
                    if (zn == null)
                        return null;
                    var Om = zn;
                    Nn.add_utx5q5_k$(Om);
                    var Xo = gn.get_size_woubt6_k$(), Sm = zn.mesh_1.points_1;
                    Wt(gn, Sm);
                    for (var r_ = zn.mesh_1.triangles_1, n_ = W(Q(r_, 10)), a_ = r_.iterator_jk1svi_k$(); a_.hasNext_bitz1p_k$();) {
                        var $c = a_.next_20eer_k$(), qm = new xr($c.a_1 + Xo | 0, $c.b_1 + Xo | 0, $c.c_1 + Xo | 0);
                        n_.add_utx5q5_k$(qm);
                    }
                    Wt(Cn, n_);
                    var Tm = Ns(Xo, zn.boundaries_1);
                    Wt(aa, Tm);
                    var Fm = Ns(Xo, zn.middle_1);
                    Wt(Br, Fm);
                    var Pm = Ns(Xo, zn.inner_1);
                    Wt(ya, Pm);
                    var Lm = Ns(Xo, zn.spines_1);
                    Wt(Fi, Lm);
                }
                if (Cn.isEmpty_y1axqb_k$() || gn.get_size_woubt6_k$() >= 65535)
                    return null;
                var xc = new Float32Array(a(gn.get_size_woubt6_k$(), 2)), Rh = 0, i_ = gn.get_size_woubt6_k$() - 1 | 0;
                if (Rh <= i_)
                    do {
                        var nf = Rh;
                        Rh = Rh + 1 | 0, xc[a(nf, 2)] = gn.get_c1px32_k$(nf).x_1, xc[a(nf, 2) + 1 | 0] = gn.get_c1px32_k$(nf).y_1;
                    } while (Rh <= i_);
                var Il = new Int32Array(a(Cn.get_size_woubt6_k$(), 3)), jh = 0, s_ = Cn.get_size_woubt6_k$() - 1 | 0;
                if (jh <= s_)
                    do {
                        var El = jh;
                        jh = jh + 1 | 0;
                        var oo = Cn.get_c1px32_k$(El);
                        Il[a(El, 3)] = oo.a_1, $r(gn.get_c1px32_k$(oo.a_1), gn.get_c1px32_k$(oo.b_1), gn.get_c1px32_k$(oo.c_1)) < 0 ? (Il[a(El, 3) + 1 | 0] = oo.b_1, Il[a(El, 3) + 2 | 0] = oo.c_1) : (Il[a(El, 3) + 1 | 0] = oo.c_1, Il[a(El, 3) + 2 | 0] = oo.b_1);
                    } while (jh <= s_);
                return new Xa(xc, Il, aa, Br, ya, Fi);
            }
            function Hf(f, m, w) {
                for (var x = w, I = 0, A = m.positions_1.length, C = new Float32Array(A); I < A;) {
                    var O = I;
                    C[O] = m.positions_1[O] * x, I = I + 1 | 0;
                }
                return m.copy$default_321fji_k$(C);
            }
            function li(f, m, w, x, I) { I = I === y ? F() : I, this.mesh_1 = f, this.boundaries_1 = m, this.middle_1 = w, this.inner_1 = x, this.spines_1 = I; }
            s(li).toString = function () { return "BandedMesh(mesh=" + this.mesh_1.toString() + ", boundaries=" + v(this.boundaries_1) + ", middle=" + v(this.middle_1) + ", inner=" + v(this.inner_1) + ", spines=" + v(this.spines_1) + ")"; }, s(li).hashCode = function () { var f = this.mesh_1.hashCode(); return f = a(f, 31) + B(this.boundaries_1) | 0, f = a(f, 31) + B(this.middle_1) | 0, f = a(f, 31) + B(this.inner_1) | 0, f = a(f, 31) + B(this.spines_1) | 0, f; }, s(li).equals = function (f) { return this === f ? !0 : !(!(f instanceof li) || !this.mesh_1.equals(f.mesh_1) || !ne(this.boundaries_1, f.boundaries_1) || !ne(this.middle_1, f.middle_1) || !ne(this.inner_1, f.inner_1) || !ne(this.spines_1, f.spines_1)); };
            function Xl(f, m, w, x) {
                x = x === y ? !1 : x;
                var I;
                e: {
                    var A;
                    if (Qe(m, vt) ? A = m.isEmpty_y1axqb_k$() : A = !1, A) {
                        I = !1;
                        break e;
                    }
                    for (var C = m.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                        var O = C.next_20eer_k$(), T;
                        t: {
                            var L;
                            if (Qe(w, vt) ? L = w.isEmpty_y1axqb_k$() : L = !1, L) {
                                T = !1;
                                break t;
                            }
                            for (var U = w.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                                var H = U.next_20eer_k$(), G;
                                if (!x)
                                    G = ml(O, H);
                                else {
                                    var D = Re(O), Z;
                                    r: {
                                        var V;
                                        if (Qe(D, vt) ? V = D.isEmpty_y1axqb_k$() : V = !1, V) {
                                            Z = !1;
                                            break r;
                                        }
                                        var te = D.first_1, ee = D.last_1;
                                        if (te <= ee)
                                            do {
                                                var K = te;
                                                te = te + 1 | 0;
                                                var re = K, se = Re(H), ue;
                                                n: {
                                                    var ie;
                                                    if (Qe(se, vt) ? ie = se.isEmpty_y1axqb_k$() : ie = !1, ie) {
                                                        ue = !1;
                                                        break n;
                                                    }
                                                    var le = se.first_1, de = se.last_1;
                                                    if (le <= de)
                                                        do {
                                                            var fe = le;
                                                            le = le + 1 | 0;
                                                            var ye = fe;
                                                            if (An(O.get_c1px32_k$(re), O.get_c1px32_k$((re + 1 | 0) % O.get_size_woubt6_k$() | 0), H.get_c1px32_k$(ye), H.get_c1px32_k$((ye + 1 | 0) % H.get_size_woubt6_k$() | 0))) {
                                                                ue = !0;
                                                                break n;
                                                            }
                                                        } while (fe !== de);
                                                    ue = !1;
                                                }
                                                if (ue) {
                                                    Z = !0;
                                                    break r;
                                                }
                                            } while (K !== ee);
                                        Z = !1;
                                    }
                                    G = Z;
                                }
                                if (G) {
                                    T = !0;
                                    break t;
                                }
                            }
                            T = !1;
                        }
                        if (T) {
                            I = !0;
                            break e;
                        }
                    }
                    I = !1;
                }
                if (I)
                    return !0;
                var me, $e = Sn(m), xe;
                e: {
                    var Ie;
                    if (Qe($e, vt) ? Ie = $e.isEmpty_y1axqb_k$() : Ie = !1, Ie) {
                        xe = !1;
                        break e;
                    }
                    for (var Ee = $e.iterator_jk1svi_k$(); Ee.hasNext_bitz1p_k$();) {
                        var Ce = Ee.next_20eer_k$();
                        if (wu(Ce, w)) {
                            xe = !0;
                            break e;
                        }
                    }
                    xe = !1;
                }
                if (xe)
                    me = !0;
                else {
                    var Se = Sn(w), Me;
                    e: {
                        var ze;
                        if (Qe(Se, vt) ? ze = Se.isEmpty_y1axqb_k$() : ze = !1, ze) {
                            Me = !1;
                            break e;
                        }
                        for (var Ne = Se.iterator_jk1svi_k$(); Ne.hasNext_bitz1p_k$();) {
                            var Be = Ne.next_20eer_k$();
                            if (wu(Be, m)) {
                                Me = !0;
                                break e;
                            }
                        }
                        Me = !1;
                    }
                    me = Me;
                }
                return me;
            }
            function pu(f, m, w, x, I, A, C, O) {
                for (var T = W(Q(m, 10)), L = m.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var U = L.next_20eer_k$(), H = U.x_1;
                    T.add_utx5q5_k$(H);
                }
                for (var G = la(T), D = W(Q(m, 10)), Z = m.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                    var V = Z.next_20eer_k$(), te = V.y_1;
                    D.add_utx5q5_k$(te);
                }
                for (var ee = la(D), K = 0, re = m.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    var se = re.next_20eer_k$(), ue = K;
                    K = ue + (se.x_1 - G) * (se.x_1 - G);
                }
                for (var ie = K, le = 0, de = m.iterator_jk1svi_k$(); de.hasNext_bitz1p_k$();) {
                    var fe = de.next_20eer_k$(), ye = le;
                    le = ye + (fe.y_1 - ee) * (fe.y_1 - ee);
                }
                for (var me = le, $e = 0, xe = m.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                    var Ie = xe.next_20eer_k$(), Ee = $e;
                    $e = Ee + (Ie.x_1 - G) * (Ie.y_1 - ee);
                }
                var Ce = $e, Se = 2 * Ce, Me = ie - me, ze = Math.atan2(Se, Me) * .5, Ne, Be = Math.sin(ze);
                if (Math.abs(Be) < .08)
                    Ne = 0;
                else {
                    var Ye = Math.cos(ze);
                    Math.abs(Ye) < .08 ? Ne = 3.141592653589793 * .5 : Ne = ze;
                }
                for (var Te = Ne, Xe = Math.cos(Te), Pe = Math.sin(Te), He = W(Q(m, 10)), ut = m.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$(), Ge = new Zt(We.x_1 * Xe + We.y_1 * Pe, -We.x_1 * Pe + We.y_1 * Xe);
                    He.add_utx5q5_k$(Ge);
                }
                var Fe = He, Ve = Fe.iterator_jk1svi_k$();
                if (!Ve.hasNext_bitz1p_k$())
                    throw yr();
                for (var et = Ve.next_20eer_k$().x_1; Ve.hasNext_bitz1p_k$();) {
                    var pt = Ve.next_20eer_k$().x_1, st = et;
                    et = Math.min(st, pt);
                }
                var ot = et, it = Fe.iterator_jk1svi_k$();
                if (!it.hasNext_bitz1p_k$())
                    throw yr();
                for (var tt = it.next_20eer_k$().x_1; it.hasNext_bitz1p_k$();) {
                    var nt = it.next_20eer_k$().x_1, Ue = tt;
                    tt = Math.max(Ue, nt);
                }
                var rt = tt, ct = rt - ot, gt = ci(m), lt = Math.abs(gt) / (2 * _r(ct, 1e-8));
                if (lt <= 0 || ct < lt * 7 || lt > x * .45)
                    return null;
                for (var wt = W(Q(Fe, 10)), Mt = Fe.iterator_jk1svi_k$(); Mt.hasNext_bitz1p_k$();) {
                    var yt = Mt.next_20eer_k$(), bt = yt.x_1;
                    wt.add_utx5q5_k$(bt);
                }
                var ft = u(ri(wt)), Ft = Pt(ft), At;
                e: {
                    var jt;
                    if (Qe(Ft, vt) ? jt = Ft.isEmpty_y1axqb_k$() : jt = !1, jt) {
                        At = !1;
                        break e;
                    }
                    for (var It = Ft.iterator_jk1svi_k$(); It.hasNext_bitz1p_k$();) {
                        var Ct = It.next_20eer_k$(), zt = Ct.component1_7eebsc_k$(), Xt = Ct.component2_7eebsb_k$(), Bt;
                        if (Xt - zt <= 1e-6)
                            Bt = !1;
                        else {
                            var Ht = yu(Fe, (zt + Xt) * .5), ht;
                            if (Ht.get_size_woubt6_k$() < 2 || (Ht.get_size_woubt6_k$() % 2 | 0) !== 0)
                                ht = !0;
                            else {
                                var Vt = ba(rn(1, Dt(Ht)), 2), Yt;
                                t: {
                                    var Qt;
                                    if (Qe(Vt, vt) ? Qt = Vt.isEmpty_y1axqb_k$() : Qt = !1, Qt) {
                                        Yt = !1;
                                        break t;
                                    }
                                    var Ot = Vt.first_1, mr = Vt.last_1, Et = Vt.step_1;
                                    if (Et > 0 && Ot <= mr || Et < 0 && mr <= Ot)
                                        do {
                                            var ur = Ot;
                                            Ot = Ot + Et | 0;
                                            var Tt = ur;
                                            if (Ht.get_c1px32_k$(Tt + 1 | 0) - Ht.get_c1px32_k$(Tt) > .75 * O) {
                                                Yt = !0;
                                                break t;
                                            }
                                        } while (ur !== mr);
                                    Yt = !1;
                                }
                                ht = Yt;
                            }
                            Bt = ht;
                        }
                        if (Bt) {
                            At = !0;
                            break e;
                        }
                    }
                    At = !1;
                }
                if (At)
                    return null;
                var Gt = m.iterator_jk1svi_k$();
                if (!Gt.hasNext_bitz1p_k$())
                    throw yr();
                var vr = Gt.next_20eer_k$(), ir;
                e: {
                    var sr = w.iterator_jk1svi_k$();
                    if (!sr.hasNext_bitz1p_k$()) {
                        ir = null;
                        break e;
                    }
                    for (var gr = sr.next_20eer_k$(), rr = Ci(vr, gr), br = Math.sqrt(rr); sr.hasNext_bitz1p_k$();) {
                        var Ir = sr.next_20eer_k$(), Ar = Ci(vr, Ir), Xr = Math.sqrt(Ar), Sr = br;
                        br = Math.min(Sr, Xr);
                    }
                    ir = br;
                }
                for (var Er = ir, qr = Er ?? 1 / 0; Gt.hasNext_bitz1p_k$();) {
                    var Nr = Gt.next_20eer_k$(), Ur;
                    e: {
                        var zr = w.iterator_jk1svi_k$();
                        if (!zr.hasNext_bitz1p_k$()) {
                            Ur = null;
                            break e;
                        }
                        for (var Wr = zr.next_20eer_k$(), Lr = Ci(Nr, Wr), Jr = Math.sqrt(Lr); zr.hasNext_bitz1p_k$();) {
                            var Rr = zr.next_20eer_k$(), jn = Ci(Nr, Rr), Vr = Math.sqrt(jn), Dr = Jr;
                            Jr = Math.min(Dr, Vr);
                        }
                        Ur = Jr;
                    }
                    var Kr = Ur, on = Kr ?? 1 / 0, en = qr;
                    qr = Math.min(en, on);
                }
                var kn = qr, Pn = 6 * O, Ln = x * .16, wa = Math.min(Pn, Ln), na = kn * .24, Dn = Math.min(wa, na) * I, Or = x * .5, vn = 3 * O, $n = (lt + Dn * 2) * 1.25, Kn = Math.max(vn, $n), gn = Math.min(Or, Kn) * A, Cn = ct / gn, aa = Math.ceil(Cn), Br = Y(Rt(aa), 2, 480), ya = Br + 1 | 0, Fi = W(ya), Nn = 0;
                if (Nn < ya)
                    do {
                        var Za = Nn;
                        Nn = Nn + 1 | 0;
                        var mi = ot + ct * Za / Br;
                        Fi.add_utx5q5_k$(mi);
                    } while (Nn < ya);
                var Tr = Fi, xn = new Float64Array(Tr.get_size_woubt6_k$()), jr = new Float64Array(Tr.get_size_woubt6_k$()), ia = 0, Oa = Tr.get_size_woubt6_k$() - 1 | 0;
                if (ia <= Oa)
                    do {
                        var Qa = ia;
                        ia = ia + 1 | 0;
                        var bn = yu(Fe, Tr.get_c1px32_k$(Qa));
                        if (bn.isEmpty_y1axqb_k$())
                            return null;
                        xn[Qa] = Sn(bn), jr[Qa] = ha(bn);
                    } while (ia <= Oa);
                var ka = 0;
                if (ka < Br)
                    do {
                        var un = ka;
                        ka = ka + 1 | 0;
                        var fs = 0, Js = 0, Jn = Fe.iterator_jk1svi_k$();
                        e: for (; Jn.hasNext_bitz1p_k$();) {
                            var Sa = Jn.next_20eer_k$();
                            if (Sa.x_1 < Tr.get_c1px32_k$(un) || Sa.x_1 > Tr.get_c1px32_k$(un + 1 | 0))
                                continue e;
                            var Zn = (Sa.x_1 - Tr.get_c1px32_k$(un)) / (Tr.get_c1px32_k$(un + 1 | 0) - Tr.get_c1px32_k$(un)), Zs = fs, $a = xn[un] * (1 - Zn) + xn[un + 1 | 0] * Zn - Sa.y_1;
                            fs = Math.max(Zs, $a);
                            var r = Js, h = Sa.y_1 - jr[un] * (1 - Zn) - jr[un + 1 | 0] * Zn;
                            Js = Math.max(r, h);
                        }
                        xn[un] = xn[un] - fs;
                        var $ = un + 1 | 0;
                        xn[$] = xn[$] - fs, jr[un] = jr[un] + Js;
                        var N = un + 1 | 0;
                        jr[N] = jr[N] + Js;
                    } while (ka < Br);
                var P = ae(), X = 0, _e = Tr.get_size_woubt6_k$() - 1 | 0;
                if (X <= _e)
                    do {
                        var je = X;
                        X = X + 1 | 0;
                        for (var Le = (xn[je] + jr[je]) * .5, Je = (jr[je] - xn[je]) * .5 + Dn, dt = .25 * O, kt = Math.max(Je, dt), at = kr([-1, 1]).iterator_jk1svi_k$(); at.hasNext_bitz1p_k$();) {
                            var Ut = at.next_20eer_k$(), fn = Le + kt * Ut, qa = ar(new Zt(Tr.get_c1px32_k$(je) * Xe - fn * Pe, Tr.get_c1px32_k$(je) * Pe + fn * Xe));
                            P.add_utx5q5_k$(qa);
                        }
                    } while (X <= _e);
                var Bn = ae(), Ta = 0;
                if (Ta < Br)
                    do {
                        var Pi = Ta;
                        Ta = Ta + 1 | 0;
                        var Hn = a(Pi, 2), Fa = Hn + 2 | 0, Va = Fa + 1 | 0, ei = Hn + 1 | 0;
                        if ((Pi % 2 | 0) === 0) {
                            var Pa = new xr(Hn, Fa, Va);
                            Bn.add_utx5q5_k$(Pa);
                            var Li = new xr(Hn, Va, ei);
                            Bn.add_utx5q5_k$(Li);
                        }
                        else {
                            var cs = new xr(Hn, Fa, ei);
                            Bn.add_utx5q5_k$(cs);
                            var vi = new xr(Fa, Va, ei);
                            Bn.add_utx5q5_k$(vi);
                        }
                    } while (Ta < Br);
                var La;
                e: {
                    var gi;
                    if (Qe(Bn, vt) ? gi = Bn.isEmpty_y1axqb_k$() : gi = !1, gi) {
                        La = !1;
                        break e;
                    }
                    for (var To = Bn.iterator_jk1svi_k$(); To.hasNext_bitz1p_k$();) {
                        var Qs = To.next_20eer_k$();
                        if ($r(P.get_c1px32_k$(Qs.a_1), P.get_c1px32_k$(Qs.b_1), P.get_c1px32_k$(Qs.c_1)) <= 1e-5) {
                            La = !0;
                            break e;
                        }
                    }
                    La = !1;
                }
                if (La)
                    return null;
                var Fo = Re(Tr), Po = W(Q(Fo, 10)), Di = Fo.first_1, Vs = Fo.last_1;
                if (Di <= Vs)
                    do {
                        var ds = Di;
                        Di = Di + 1 | 0;
                        var Lo = ds, wl = a(Lo, 2);
                        Po.add_utx5q5_k$(wl);
                    } while (ds !== Vs);
                var wi = Po, Bi = qn(Re(Tr)), _s = W(Q(Bi, 10)), yi = Bi.first_1, eo = Bi.last_1, Do = Bi.step_1;
                if (Do > 0 && yi <= eo || Do < 0 && eo <= yi)
                    do {
                        var Bo = yi;
                        yi = yi + Do | 0;
                        var Ho = Bo, yl = a(Ho, 2) + 1 | 0;
                        _s.add_utx5q5_k$(yl);
                    } while (Bo !== eo);
                for (var Da = Ia($t(wi, _s)), Yo = W(Da.length), to = 0, Eh = Da.length; to < Eh;) {
                    var Mh = Da[to];
                    to = to + 1 | 0;
                    var kl = P.get_c1px32_k$(Mh);
                    Yo.add_utx5q5_k$(kl);
                }
                if (!Ri(Lt(Yo)))
                    return null;
                if (C) {
                    var ro = po(Da), no = W(Q(ro, 10)), ao = ro.first_1, io = ro.last_1;
                    if (ao <= io)
                        do {
                            var ps = ao;
                            ao = ao + 1 | 0;
                            var so = ps, $l = yn(Da[so], Da[(so + 1 | 0) % Da.length | 0]);
                            no.add_utx5q5_k$($l);
                        } while (ps !== io);
                    var xl = Yi(no), bl = P.get_size_woubt6_k$();
                    if (!Jl(f, P, Bn, xl, Zr(bl)))
                        return null;
                }
                return new li(new Ua(P, Bn), Lt(Da), F(), F());
            }
            function Ul(f, m) {
                var w = m.length / 2 | 0, x = W(w), I = 0;
                if (I < w)
                    do {
                        var A = I;
                        I = I + 1 | 0;
                        var C = new Zt(m[a(A, 2)], m[a(A, 2) + 1 | 0]);
                        x.add_utx5q5_k$(C);
                    } while (I < w);
                return x;
            }
            function Yf(f, m, w, x) {
                var I = Re(m), A = W(Q(I, 10)), C = I.first_1, O = I.last_1;
                if (C <= O)
                    do {
                        var T = C;
                        C = C + 1 | 0;
                        for (var L = T, U = m.get_c1px32_k$(((L + m.get_size_woubt6_k$() | 0) - 1 | 0) % m.get_size_woubt6_k$() | 0), H = m.get_c1px32_k$(L), G = m.get_c1px32_k$((L + 1 | 0) % m.get_size_woubt6_k$() | 0), D = _r(tr(U, H), 1e-8), Z = _r(tr(H, G), 1e-8), V = -(H.y_1 - U.y_1) / D - (G.y_1 - H.y_1) / Z, te = (H.x_1 - U.x_1) / D + (G.x_1 - H.x_1) / Z, ee = i(V, te), K = _r(ee, 1e-8), re = ae(), se = x.iterator_jk1svi_k$(); se.hasNext_bitz1p_k$();) {
                            var ue = se.next_20eer_k$();
                            ue !== m && re.add_utx5q5_k$(ue);
                        }
                        var ie;
                        e: {
                            var le = re.iterator_jk1svi_k$();
                            if (!le.hasNext_bitz1p_k$()) {
                                ie = null;
                                break e;
                            }
                            for (var de = le.next_20eer_k$(), fe = Ci(H, de), ye = Math.sqrt(fe); le.hasNext_bitz1p_k$();) {
                                var me = le.next_20eer_k$(), $e = Ci(H, me), xe = Math.sqrt($e), Ie = ye;
                                ye = Math.min(Ie, xe);
                            }
                            ie = ye;
                        }
                        var Ee = ie, Ce = Ee ?? 1 / 0, Se = Math.min(D, Z), Me = Math.min(Se, Ce) * .3, ze = pn(w, -Me, Me), Ne = ar(new Zt(H.x_1 + V / K * ze, H.y_1 + te / K * ze));
                        A.add_utx5q5_k$(Ne);
                    } while (T !== O);
                return A;
            }
            function mu(f, m, w, x, I, A, C) {
                var O = A * x, T;
                if (O > 1e-4) {
                    for (var L = W(Q(m, 10)), U = m.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                        var H = U.next_20eer_k$(), G = Yf(cr, H, -O, $t(m, I));
                        L.add_utx5q5_k$(G);
                    }
                    T = L;
                }
                else
                    T = m;
                var D = T;
                if (!Ri(D))
                    return null;
                var Z = hl(f, D, w, C), V;
                if (Z == null)
                    return null;
                V = Z;
                for (var te = V, ee = { _v: 0 }, K = W(Q(D, 10)), re = D.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    for (var se = re.next_20eer_k$(), ue = 0, ie = se.get_size_woubt6_k$(), le = new Int32Array(ie); ue < ie;) {
                        var de = ue;
                        le[de] = ee._v + de | 0, ue = ue + 1 | 0;
                    }
                    ee._v = ee._v + se.get_size_woubt6_k$() | 0, K.add_utx5q5_k$(le);
                }
                var fe = K;
                return new li(te, fe, F(), F());
            }
            function Gf(f, m, w, x, I, A) {
                var C = Un.build_hz8kn9_k$(m.interleaved_1, I, x, A), O;
                if (C == null)
                    return null;
                O = C;
                for (var T = O, L = Un.rowStaggered_et5rm9_k$(I), U = W(Q(T, 10)), H = T.iterator_jk1svi_k$(); H.hasNext_bitz1p_k$();) {
                    var G = H.next_20eer_k$(), D = ha(G);
                    U.add_utx5q5_k$(D);
                }
                var Z = hl(f, U, w, !1), V;
                if (Z == null)
                    return null;
                V = Z;
                for (var te = V, ee = Ya(te.points_1), K = Ya(te.triangles_1), re = { _v: 0 }, se = W(Q(T, 10)), ue = T.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                    for (var ie = ue.next_20eer_k$(), le = 0, de = ha(ie).get_size_woubt6_k$(), fe = new Int32Array(de); le < de;) {
                        var ye = le;
                        fe[ye] = re._v + ye | 0, le = le + 1 | 0;
                    }
                    re._v = re._v + fe.length | 0, se.add_utx5q5_k$(fe);
                }
                for (var me = se, $e = W(Q(T, 10)), xe = 0, Ie = T.iterator_jk1svi_k$(); Ie.hasNext_bitz1p_k$();) {
                    var Ee = Ie.next_20eer_k$(), Ce = xe;
                    xe = Ce + 1 | 0;
                    var Se = De(Ce), Me = Re(Ee), ze = W(Q(Me, 10)), Ne = Me.first_1, Be = Me.last_1;
                    if (Ne <= Be)
                        do {
                            var Ye = Ne;
                            Ne = Ne + 1 | 0;
                            var Te = Ye, Xe;
                            if (Te === Dt(Ee))
                                Xe = me.get_c1px32_k$(Se);
                            else {
                                for (var Pe = 0, He = Ee.get_c1px32_k$(Te).get_size_woubt6_k$(), ut = new Int32Array(He); Pe < He;) {
                                    var We = Pe;
                                    ee.add_utx5q5_k$(Ee.get_c1px32_k$(Te).get_c1px32_k$(We)), ut[We] = Dt(ee), Pe = Pe + 1 | 0;
                                }
                                Xe = ut;
                            }
                            var Ge = Xe;
                            ze.add_utx5q5_k$(Ge);
                        } while (Ye !== Be);
                    $e.add_utx5q5_k$(ze);
                }
                for (var Fe = $e, Ve = Fe.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                    var et = Ve.next_20eer_k$(), pt = Un.stripTriangles_rmzodi_k$(et, L);
                    Wt(K, pt);
                }
                var st;
                e: {
                    var ot;
                    if (Qe(K, vt) ? ot = K.isEmpty_y1axqb_k$() : ot = !1, ot) {
                        st = !1;
                        break e;
                    }
                    for (var it = K.iterator_jk1svi_k$(); it.hasNext_bitz1p_k$();) {
                        var tt = it.next_20eer_k$(), nt = $r(ee.get_c1px32_k$(tt.a_1), ee.get_c1px32_k$(tt.b_1), ee.get_c1px32_k$(tt.c_1));
                        if (Math.abs(nt) <= 1e-8) {
                            st = !0;
                            break e;
                        }
                    }
                    st = !1;
                }
                if (st)
                    return null;
                for (var Ue = W(Q(Fe, 10)), rt = Fe.iterator_jk1svi_k$(); rt.hasNext_bitz1p_k$();) {
                    var ct = rt.next_20eer_k$(), gt = Sn(ct);
                    Ue.add_utx5q5_k$(gt);
                }
                for (var lt = Ue, wt = ae(), Mt = K.iterator_jk1svi_k$(); Mt.hasNext_bitz1p_k$();) {
                    var yt = Mt.next_20eer_k$(), bt = Qr(yt);
                    Wt(wt, bt);
                }
                for (var ft = new Mn(wt), Ft = Pl(ft), At = ae(), jt = lt.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                    var It = jt.next_20eer_k$(), Ct = po(It), zt = W(Q(Ct, 10)), Xt = Ct.first_1, Bt = Ct.last_1;
                    if (Xt <= Bt)
                        do {
                            var Ht = Xt;
                            Xt = Xt + 1 | 0;
                            var ht = Ht, Vt = yn(It[ht], It[(ht + 1 | 0) % It.length | 0]);
                            zt.add_utx5q5_k$(Vt);
                        } while (Ht !== Bt);
                    var Yt = zt;
                    Wt(At, Yt);
                }
                var Qt = Yi(At), Ot;
                e: {
                    if (Ft.isEmpty_y1axqb_k$()) {
                        Ot = !1;
                        break e;
                    }
                    for (var mr = Ft.get_entries_p20ztl_k$().iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                        var Et = mr.next_20eer_k$(), ur = Et.get_key_18j28a_k$(), Tt = Et.get_value_j01efc_k$();
                        if (Tt !== (Qt.contains_aljjnj_k$(ur) ? 1 : 2)) {
                            Ot = !0;
                            break e;
                        }
                    }
                    Ot = !1;
                }
                if (Ot)
                    return null;
                var Gt;
                if (I.equals(qu())) {
                    for (var vr = W(Q(Fe, 10)), ir = Fe.iterator_jk1svi_k$(); ir.hasNext_bitz1p_k$();) {
                        var sr = ir.next_20eer_k$(), gr = sr.get_c1px32_k$(1);
                        vr.add_utx5q5_k$(gr);
                    }
                    Gt = vr;
                }
                else
                    Gt = F();
                var rr = Gt;
                return new li(new Ua(ee, K), lt, rr, me);
            }
            function hl(f, m, w, x) { var I; return w instanceof oi ? I = js(f, m, w.points_1, w.spacing_1, x, y, w.unit_1) : w instanceof Ra ? I = Ri(m) ? js(f, m, eh(f, m, w.parameters_1, w.spacing_1, w.unit_1), w.spacing_1, x, y, w.unit_1) : null : w instanceof ln ? I = nr(f, m, w, x) : Nt(), I; }
            function nr(f, m, w, x) {
                if (!Ri(m))
                    return null;
                for (var I = hr.layout_wrt6m0_k$(w.kind_1, m, w.spacing_1, w.options_1), A = w.options_1.edgeRatio_1, C = Math.ceil(A), O = Rt(C) + 2 | 0, T = Math.max(4, O), L = ae(), U = m.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                    var H = U.next_20eer_k$(), G = Re(H), D = W(Q(G, 10)), Z = G.first_1, V = G.last_1;
                    if (Z <= V)
                        do {
                            var te = Z;
                            Z = Z + 1 | 0;
                            var ee = te, K = tr(H.get_c1px32_k$(ee), H.get_c1px32_k$((ee + 1 | 0) % H.get_size_woubt6_k$() | 0));
                            D.add_utx5q5_k$(K);
                        } while (te !== V);
                    var re = D;
                    Wt(L, re);
                }
                var se = u(L), ue = se.get_c1px32_k$(se.get_size_woubt6_k$() / 2 | 0);
                if (I == null)
                    return xo(m, I, w, x);
                for (var ie = 0, le = m.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                    var de = le.next_20eer_k$(), fe = ie;
                    ie = fe + de.get_size_woubt6_k$() | 0;
                }
                for (var ye = ie, me = Ya(I.points_1), $e = Ya(I.triangles_1), xe = I.regions_1.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                    for (var Ie = xe.next_20eer_k$(), Ee = Ie.loops_1, Ce = W(Q(Ee, 10)), Se = Ee.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                        for (var Me = Se.next_20eer_k$(), ze = W(Me.length), Ne = 0, Be = Me.length; Ne < Be;) {
                            var Ye = Me[Ne];
                            Ne = Ne + 1 | 0;
                            var Te = me.get_c1px32_k$(Ye);
                            ze.add_utx5q5_k$(Te);
                        }
                        Ce.add_utx5q5_k$(ze);
                    }
                    for (var Xe = Ce, Pe = Ie.loops_1, He = ae(), ut = Pe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                        var We = ut.next_20eer_k$(), Ge = eu(We);
                        Wt(He, Ge);
                    }
                    for (var Fe = He, Ve = W(Q(Fe, 10)), et = Fe.iterator_jk1svi_k$(); et.hasNext_bitz1p_k$();) {
                        var pt = et.next_20eer_k$(), st = x && pt < ye;
                        Ve.add_utx5q5_k$(st);
                    }
                    var ot = tu(Ve), it = Ie.candidates_1, tt = it, nt;
                    e: {
                        for (var Ue = 0, rt = ot.length; Ue < rt;) {
                            var ct = ot[Ue];
                            if (Ue = Ue + 1 | 0, ct) {
                                nt = !0;
                                break e;
                            }
                        }
                        nt = !1;
                    }
                    var gt = js(f, Xe, tt, Ie.spacing_1, nt, ot, w.unit_1), lt;
                    if (gt == null)
                        return xo(m, I, w, x);
                    lt = gt;
                    var wt = lt, Mt = 0;
                    if (Mt < 3)
                        e: do {
                            Mt = Mt + 1 | 0;
                            var yt = wt, bt = Ie.spacing_1 * .8660254037844386, ft = Xf(f, yt, T, bt, ue, Ke(Fe, ye));
                            if (ft.isEmpty_y1axqb_k$())
                                break e;
                            it = $t(it, ft);
                            var Ft = it, At;
                            t: {
                                for (var jt = 0, It = ot.length; jt < It;) {
                                    var Ct = ot[jt];
                                    if (jt = jt + 1 | 0, Ct) {
                                        At = !0;
                                        break t;
                                    }
                                }
                                At = !1;
                            }
                            var zt = js(f, Xe, Ft, Ie.spacing_1, At, ot, w.unit_1), Xt;
                            if (zt == null)
                                break e;
                            Xt = zt, wt = Xt;
                        } while (Mt < 3);
                    for (var Bt = new Int32Array(wt.points_1.get_size_woubt6_k$()), Ht = 0, ht = Ie.loops_1.iterator_jk1svi_k$(); ht.hasNext_bitz1p_k$();)
                        for (var Vt = ht.next_20eer_k$(), Yt = 0, Qt = Vt.length; Yt < Qt;) {
                            var Ot = Vt[Yt];
                            Yt = Yt + 1 | 0;
                            var mr = Ht;
                            Ht = mr + 1 | 0, Bt[mr] = Ot;
                        }
                    var Et = Ht, ur = wt.points_1.get_size_woubt6_k$();
                    if (Et < ur)
                        do {
                            var Tt = Et;
                            Et = Et + 1 | 0;
                            var Gt = wt.points_1.get_c1px32_k$(Tt);
                            me.add_utx5q5_k$(Gt), Bt[Tt] = Dt(me);
                        } while (Et < ur);
                    for (var vr = wt.triangles_1, ir = W(Q(vr, 10)), sr = vr.iterator_jk1svi_k$(); sr.hasNext_bitz1p_k$();) {
                        var gr = sr.next_20eer_k$(), rr = new xr(Bt[gr.a_1], Bt[gr.b_1], Bt[gr.c_1]);
                        ir.add_utx5q5_k$(rr);
                    }
                    Wt($e, ir);
                }
                var br;
                e: {
                    var Ir;
                    if (Qe($e, vt) ? Ir = $e.isEmpty_y1axqb_k$() : Ir = !1, Ir) {
                        br = !1;
                        break e;
                    }
                    for (var Ar = $e.iterator_jk1svi_k$(); Ar.hasNext_bitz1p_k$();) {
                        var Xr = Ar.next_20eer_k$(), Sr = $r(me.get_c1px32_k$(Xr.a_1), me.get_c1px32_k$(Xr.b_1), me.get_c1px32_k$(Xr.c_1));
                        if (Math.abs(Sr) <= 1e-8) {
                            br = !0;
                            break e;
                        }
                    }
                    br = !1;
                }
                if (br)
                    return xo(m, I, w, x);
                for (var Er = 0, qr = mo(), Nr = m.iterator_jk1svi_k$(); Nr.hasNext_bitz1p_k$();) {
                    var Ur = Nr.next_20eer_k$(), zr = 0, Wr = Ur.get_size_woubt6_k$() - 1 | 0;
                    if (zr <= Wr)
                        do {
                            var Lr = zr;
                            zr = zr + 1 | 0;
                            var Jr = yn(Er + Lr | 0, Er + ((Lr + 1 | 0) % Ur.get_size_woubt6_k$() | 0) | 0);
                            qr.add_utx5q5_k$(Jr);
                        } while (zr <= Wr);
                    Er = Er + Ur.get_size_woubt6_k$() | 0;
                }
                for (var Rr = ae(), jn = $e.iterator_jk1svi_k$(); jn.hasNext_bitz1p_k$();) {
                    var Vr = jn.next_20eer_k$(), Dr = Qr(Vr);
                    Wt(Rr, Dr);
                }
                var Kr = new Ki(Rr), on = Pl(Kr), en, kn;
                e: {
                    if (on.isEmpty_y1axqb_k$()) {
                        kn = !1;
                        break e;
                    }
                    for (var Pn = on.get_entries_p20ztl_k$().iterator_jk1svi_k$(); Pn.hasNext_bitz1p_k$();) {
                        var Ln = Pn.next_20eer_k$(), wa = Ln.get_key_18j28a_k$(), na = Ln.get_value_j01efc_k$();
                        if (na !== (qr.contains_aljjnj_k$(wa) ? 1 : 2)) {
                            kn = !0;
                            break e;
                        }
                    }
                    kn = !1;
                }
                if (kn)
                    en = !0;
                else {
                    var Dn;
                    e: {
                        var Or;
                        if (Qe(qr, vt) ? Or = qr.isEmpty_y1axqb_k$() : Or = !1, Or) {
                            Dn = !1;
                            break e;
                        }
                        for (var vn = qr.iterator_jk1svi_k$(); vn.hasNext_bitz1p_k$();) {
                            var $n = vn.next_20eer_k$();
                            if (!(Qe(on, Pf) ? on : Ff()).containsKey_aw81wo_k$($n)) {
                                Dn = !0;
                                break e;
                            }
                        }
                        Dn = !1;
                    }
                    en = Dn;
                }
                return en || ((me.get_size_woubt6_k$() - on.get_size_woubt6_k$() | 0) + $e.get_size_woubt6_k$() | 0) !== (2 - m.get_size_woubt6_k$() | 0) ? xo(m, I, w, x) : new Ua(me, $e);
            }
            function Xf(f, m, w, x, I, A) {
                for (var C = Ga(), O = m.triangles_1.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();)
                    for (var T = O.next_20eer_k$(), L = new Int32Array([T.a_1, T.b_1, T.c_1]), U = 0, H = L.length; U < H;) {
                        var G = L[U];
                        U = U + 1 | 0;
                        var D = C.get_wei43m_k$(G), Z;
                        if (D == null) {
                            var V = tl();
                            C.put_4fpzoq_k$(G, V), Z = V;
                        }
                        else
                            Z = D;
                        var te = Z, ee = kr([T.a_1, T.b_1, T.c_1]);
                        Wt(te, ee);
                    }
                for (var K = ae(), re = C.get_entries_p20ztl_k$().iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    var se = re.next_20eer_k$(), ue;
                    e: {
                        var ie = se.get_key_18j28a_k$(), le = se.get_value_j01efc_k$();
                        if (A(ie)) {
                            ue = null;
                            break e;
                        }
                        for (var de = ae(), fe = le.iterator_jk1svi_k$(); fe.hasNext_bitz1p_k$();) {
                            var ye = fe.next_20eer_k$();
                            A(ye) && de.add_utx5q5_k$(ye);
                        }
                        var me = de;
                        if (me.get_size_woubt6_k$() <= w) {
                            ue = null;
                            break e;
                        }
                        for (var $e = 0, xe = me.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                            var Ie = xe.next_20eer_k$(), Ee = $e;
                            $e = Ee + m.points_1.get_c1px32_k$(Ie).x_1;
                        }
                        for (var Ce = $e / me.get_size_woubt6_k$(), Se = 0, Me = me.iterator_jk1svi_k$(); Me.hasNext_bitz1p_k$();) {
                            var ze = Me.next_20eer_k$(), Ne = Se;
                            Se = Ne + m.points_1.get_c1px32_k$(ze).y_1;
                        }
                        var Be = Se, Ye = new Zt(Ce, Be / me.get_size_woubt6_k$()), Te = tr(Ye, m.points_1.get_c1px32_k$(ie)), Xe = Te * .5, Pe = Math.min(x, Xe);
                        if (Pe < I) {
                            ue = null;
                            break e;
                        }
                        ue = Gr(Ye, m.points_1.get_c1px32_k$(ie), Pe / Te);
                    }
                    var He = ue;
                    He == null || K.add_utx5q5_k$(He);
                }
                return K;
            }
            function Uf(f, m) {
                for (var w = ni(m), x = 0, I = W(Q(m, 10)), A = m.iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                    var C = A.next_20eer_k$(), O = C.get_size_woubt6_k$(), T = W(O), L = 0;
                    if (L < O)
                        do {
                            var U = L;
                            L = L + 1 | 0;
                            var H = x + U | 0;
                            T.add_utx5q5_k$(H);
                        } while (L < O);
                    x = x + C.get_size_woubt6_k$() | 0, I.add_utx5q5_k$(T);
                }
                for (var G = I, D = Ya(Sn(G)), Z = $s(G, 1), V = Vf(w), te = new z(V), ee = ru(Z, te).iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                    var K = ee.next_20eer_k$(), re;
                    e: {
                        var se = K.iterator_jk1svi_k$();
                        if (!se.hasNext_bitz1p_k$())
                            throw yr();
                        var ue = se.next_20eer_k$();
                        if (!se.hasNext_bitz1p_k$()) {
                            re = ue;
                            break e;
                        }
                        var ie = ue, le = w.get_c1px32_k$(ie).x_1;
                        do {
                            var de = se.next_20eer_k$(), fe = w.get_c1px32_k$(de).x_1;
                            qe(le, fe) < 0 && (ue = de, le = fe);
                        } while (se.hasNext_bitz1p_k$());
                        re = ue;
                    }
                    var ye = re, me = w.get_c1px32_k$(ye), $e = ri(D), xe = ec(me, w), Ie = new z(xe), Ee = ru($e, Ie), Ce;
                    e: {
                        for (var Se = Ee.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                            var Me = Se.next_20eer_k$(), ze = w.get_c1px32_k$(Me), Ne;
                            if (Vi(Gr(me, ze, .5), m)) {
                                var Be = $t(G, Lt(D)), Ye;
                                t: {
                                    var Te;
                                    if (Qe(Be, vt) ? Te = Be.isEmpty_y1axqb_k$() : Te = !1, Te) {
                                        Ye = !0;
                                        break t;
                                    }
                                    for (var Xe = Be.iterator_jk1svi_k$(); Xe.hasNext_bitz1p_k$();) {
                                        var Pe = Xe.next_20eer_k$(), He = Re(Pe), ut;
                                        r: {
                                            var We;
                                            if (Qe(He, vt) ? We = He.isEmpty_y1axqb_k$() : We = !1, We) {
                                                ut = !0;
                                                break r;
                                            }
                                            var Ge = He.first_1, Fe = He.last_1;
                                            if (Ge <= Fe)
                                                do {
                                                    var Ve = Ge;
                                                    Ge = Ge + 1 | 0;
                                                    var et = Ve, pt = Pe.get_c1px32_k$(et), st = Pe.get_c1px32_k$((et + 1 | 0) % Pe.get_size_woubt6_k$() | 0);
                                                    if (!(!An(me, ze, w.get_c1px32_k$(pt), w.get_c1px32_k$(st)) && (pt === ye || pt === Me || !ji(w.get_c1px32_k$(pt), me, ze)) && (st === ye || st === Me || !ji(w.get_c1px32_k$(st), me, ze)))) {
                                                        ut = !1;
                                                        break r;
                                                    }
                                                } while (Ve !== Fe);
                                            ut = !0;
                                        }
                                        if (!ut) {
                                            Ye = !1;
                                            break t;
                                        }
                                    }
                                    Ye = !0;
                                }
                                Ne = Ye;
                            }
                            else
                                Ne = !1;
                            if (Ne) {
                                Ce = Me;
                                break e;
                            }
                        }
                        Ce = null;
                    }
                    var ot = Ce, it;
                    if (ot == null)
                        return null;
                    it = ot;
                    var tt = it, nt = D.indexOf_si1fv9_k$(tt), Ue = K.indexOf_si1fv9_k$(ye), rt = K.get_size_woubt6_k$(), ct = W(rt), gt = 0;
                    if (gt < rt)
                        do {
                            var lt = gt;
                            gt = gt + 1 | 0;
                            var wt = K.get_c1px32_k$((Ue + lt | 0) % K.get_size_woubt6_k$() | 0);
                            ct.add_utx5q5_k$(wt);
                        } while (gt < rt);
                    var Mt = $t(ct, kr([ye, tt]));
                    D.addAll_h0epyi_k$(nt + 1 | 0, Mt);
                }
                return D;
            }
            function Wf(f, m, w, x) {
                var I = m.length / 2 | 0, A = W(I), C = 0;
                if (C < I)
                    do {
                        var O = C;
                        C = C + 1 | 0;
                        var T = new Zt(m[a(O, 2)], m[a(O, 2) + 1 | 0]);
                        A.add_utx5q5_k$(T);
                    } while (C < I);
                var L = A, U = 0;
                if (U < 2)
                    do
                        U = U + 1 | 0, L = Kf(cr, L);
                    while (U < 2);
                for (var H = new Float64Array([1, .55, .25, 0]), G = 0, D = H.length; G < D;) {
                    var Z = H[G];
                    G = G + 1 | 0;
                    var V = ko(f, L, w, Z, x), te = Re(V), ee;
                    e: {
                        var K;
                        if (Qe(te, vt) ? K = te.isEmpty_y1axqb_k$() : K = !1, K) {
                            ee = !1;
                            break e;
                        }
                        var re = te.first_1, se = te.last_1;
                        if (re <= se)
                            do {
                                var ue = re;
                                re = re + 1 | 0;
                                var ie = ue;
                                if (tr(V.get_c1px32_k$(ie), V.get_c1px32_k$((ie + 1 | 0) % V.get_size_woubt6_k$() | 0)) < .075) {
                                    ee = !0;
                                    break e;
                                }
                            } while (ue !== se);
                        ee = !1;
                    }
                    var le = ee;
                    if (V.get_size_woubt6_k$() >= 6 && !le && !ch(V))
                        return V;
                }
                return Un.interleave_sjs30i_k$(Ul(f, m));
            }
            function Kf(f, m) {
                if (m.get_size_woubt6_k$() < 3)
                    return m;
                var w = m.get_size_woubt6_k$(), x = W(w), I = 0;
                if (I < w)
                    do {
                        var A = I;
                        I = I + 1 | 0;
                        var C = m.get_c1px32_k$(((A - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), O = m.get_c1px32_k$(A), T = m.get_c1px32_k$((A + 1 | 0) % m.get_size_woubt6_k$() | 0), L = O.x_1 - C.x_1, U = O.y_1 - C.y_1, H = T.x_1 - O.x_1, G = T.y_1 - O.y_1, D = i(L, U), Z = _r(D, 1e-8), V = i(H, G), te = _r(V, 1e-8), ee = pn((L * H + U * G) / (Z * te), -1, 1), K = Math.acos(ee) / 3.141592653589793, re = (C.x_1 + O.x_1 * 2 + T.x_1) * .25, se = (C.y_1 + O.y_1 * 2 + T.y_1) * .25, ue = re - O.x_1, ie = se - O.y_1, le = i(ue, ie), de = .55 * (1 - K * .62), fe;
                        le > de && le > 1e-8 ? fe = de / le : fe = 1;
                        var ye = fe, me = new Zt(O.x_1 + ue * ye, O.y_1 + ie * ye);
                        x.add_utx5q5_k$(me);
                    } while (I < w);
                return x;
            }
            function ko(f, m, w, x, I) {
                if (m.get_size_woubt6_k$() < 3)
                    return F();
                var A = m.get_size_woubt6_k$(), C = W(A), O = 0;
                if (O < A)
                    do {
                        var T = O;
                        O = O + 1 | 0;
                        var L = m.get_c1px32_k$(((T - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), U = m.get_c1px32_k$((T + 1 | 0) % m.get_size_woubt6_k$() | 0), H = U.x_1 - L.x_1, G = U.y_1 - L.y_1, D = i(H, G), Z = _r(D, 1e-8), V = new Zt((U.x_1 - L.x_1) / Z, (U.y_1 - L.y_1) / Z);
                        C.add_utx5q5_k$(V);
                    } while (O < A);
                for (var te = C, ee = 0, K = m.get_size_woubt6_k$(), re = new Float64Array(K); ee < K;) {
                    var se = ee, ue = m.get_c1px32_k$(((se - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), ie = m.get_c1px32_k$(se), le = m.get_c1px32_k$((se + 1 | 0) % m.get_size_woubt6_k$() | 0), de = ie.x_1 - ue.x_1, fe = ie.y_1 - ue.y_1, ye = le.x_1 - ie.x_1, me = le.y_1 - ie.y_1, $e = i(de, fe), xe = _r($e, 1e-8), Ie = i(ye, me), Ee = _r(Ie, 1e-8), Ce = pn((de * ye + fe * me) / (xe * Ee), -1, 1), Se = Math.acos(Ce), Me = Se / 3.141592653589793;
                    re[se] = Math.min(xe, Ee) * .24 * (1 - Me * .8) * x, ee = ee + 1 | 0;
                }
                for (var ze = re, Ne = 10 * I, Be = 3.5 * I, Ye = w * .14, Te = Math.max(Be, Ye), Xe = Math.min(Ne, Te), Pe = 0, He = m.get_size_woubt6_k$(), ut = new Float64Array(He); Pe < He;) {
                    var We = Pe;
                    ut[We] = vu(cr, m, We, Xe), Pe = Pe + 1 | 0;
                }
                for (var Ge = ut, Fe = 0, Ve = m.get_size_woubt6_k$(), et = xs(Ve); Fe < Ve;) {
                    var pt = Fe;
                    et[pt] = Ge[pt] >= 1.2, Fe = Fe + 1 | 0;
                }
                var st = et, ot = m.get_size_woubt6_k$(), it = W(ot), tt = 0;
                if (tt < ot)
                    do {
                        var nt = tt;
                        tt = tt + 1 | 0;
                        var Ue = (nt + 1 | 0) % m.get_size_woubt6_k$() | 0, rt = m.get_c1px32_k$(Ue).x_1 - m.get_c1px32_k$(nt).x_1, ct = m.get_c1px32_k$(Ue).y_1 - m.get_c1px32_k$(nt).y_1, gt = i(rt, ct), lt = ze[nt], wt = gt / 3, Mt = Math.min(lt, wt), yt = ze[Ue], bt = gt / 3, ft = Math.min(yt, bt), Ft = st[nt] ? zs(m.get_c1px32_k$(nt), m.get_c1px32_k$(Ue)) : te.get_c1px32_k$(nt), At = st[Ue] ? zs(m.get_c1px32_k$(nt), m.get_c1px32_k$(Ue)) : te.get_c1px32_k$(Ue), jt = new Rs(m.get_c1px32_k$(nt), new Zt(m.get_c1px32_k$(nt).x_1 + Ft.x_1 * Mt, m.get_c1px32_k$(nt).y_1 + Ft.y_1 * Mt), new Zt(m.get_c1px32_k$(Ue).x_1 - At.x_1 * ft, m.get_c1px32_k$(Ue).y_1 - At.y_1 * ft), m.get_c1px32_k$(Ue));
                        it.add_utx5q5_k$(jt);
                    } while (tt < ot);
                for (var It = it, Ct = ae(), zt = new Int32Array(It.get_size_woubt6_k$()), Xt = It.iterator_jk1svi_k$(), Bt = 0; Xt.hasNext_bitz1p_k$();) {
                    var Ht = Bt;
                    Bt = Bt + 1 | 0;
                    var ht = Xt.next_20eer_k$();
                    zt[Ht] = Ct.get_size_woubt6_k$();
                    var Vt = tr(ht.p0__1, ht.c1__1) + tr(ht.c1__1, ht.c2__1) + tr(ht.c2__1, ht.p1__1), Yt = 1.25 * I, Qt = 3 * I, Ot = w * .08, mr = Math.min(Qt, Ot), Et = Math.max(Yt, mr), ur = Vt / Et, Tt = Math.ceil(ur), Gt = Y(Rt(Tt), 6, 128), vr = 0;
                    if (vr < Gt)
                        do {
                            var ir = vr;
                            vr = vr + 1 | 0;
                            var sr = th(f, ht, ir / Gt);
                            Ct.add_utx5q5_k$(sr);
                        } while (vr < Gt);
                }
                if (Ct.get_size_woubt6_k$() < 3)
                    return F();
                for (var gr = 0, rr = Ct.get_size_woubt6_k$(), br = new Float64Array(rr); gr < rr;) {
                    var Ir = gr, Ar = Ct.get_c1px32_k$(((Ir - 1 | 0) + Ct.get_size_woubt6_k$() | 0) % Ct.get_size_woubt6_k$() | 0), Xr = Ct.get_c1px32_k$(Ir), Sr = Ct.get_c1px32_k$((Ir + 1 | 0) % Ct.get_size_woubt6_k$() | 0), Er = Xr.x_1 - Ar.x_1, qr = Xr.y_1 - Ar.y_1, Nr = Sr.x_1 - Xr.x_1, Ur = Sr.y_1 - Xr.y_1, zr = i(Er, qr), Wr = _r(zr, 1e-8), Lr = i(Nr, Ur), Jr = _r(Lr, 1e-8), Rr = pn((Er * Nr + qr * Ur) / (Wr * Jr), -1, 1), jn = Math.acos(Rr), Vr = (Wr + Jr) * .5, Dr = jn / Vr, Kr;
                    if (Dr <= 1e-7)
                        Kr = w;
                    else {
                        var on = 6.8 * I / Dr;
                        Kr = Math.sqrt(on);
                    }
                    var en = Kr, kn = 3.5 * I, Pn = w / 12, Ln = Math.max(kn, Pn), wa = pn(en, Ln, w);
                    br[Ir] = pn(w / wa, 1, 12), gr = gr + 1 | 0;
                }
                var na = br, Dn = new Float64Array(Ct.get_size_woubt6_k$() + 1 | 0), Or = 0, vn = Ct.get_size_woubt6_k$() - 1 | 0;
                if (Or <= vn)
                    do {
                        var $n = Or;
                        Or = Or + 1 | 0;
                        var Kn = ($n + 1 | 0) % Ct.get_size_woubt6_k$() | 0, gn = (na[$n] + na[Kn]) * .5;
                        Dn[$n + 1 | 0] = Dn[$n] + tr(Ct.get_c1px32_k$($n), Ct.get_c1px32_k$(Kn)) * gn;
                    } while (Or <= vn);
                var Cn = fa([0]), aa = 0, Br = m.get_size_woubt6_k$() - 1 | 0;
                if (aa <= Br)
                    do {
                        var ya = aa;
                        aa = aa + 1 | 0, Ge[ya] >= .7 && Cn.plusAssign_b6hx6c_k$(zt[ya]);
                    } while (aa <= Br);
                return Wl(f, Ct, Dn, Cn.toList_edfyo7_k$(), w);
            }
            function vu(f, m, w, x) {
                for (var I = w, A = 0, C = 0; A < x && C < (m.get_size_woubt6_k$() - 1 | 0);) {
                    var O = ((I - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0;
                    A = A + tr(m.get_c1px32_k$(I), m.get_c1px32_k$(O)), I = O, C = C + 1 | 0;
                }
                var T = w, L = 0;
                for (C = 0; L < x && C < (m.get_size_woubt6_k$() - 1 | 0);) {
                    var U = (T + 1 | 0) % m.get_size_woubt6_k$() | 0;
                    L = L + tr(m.get_c1px32_k$(T), m.get_c1px32_k$(U)), T = U, C = C + 1 | 0;
                }
                var H = m.get_c1px32_k$(w), G = H.x_1 - m.get_c1px32_k$(I).x_1, D = H.y_1 - m.get_c1px32_k$(I).y_1, Z = m.get_c1px32_k$(T).x_1 - H.x_1, V = m.get_c1px32_k$(T).y_1 - H.y_1, te = i(G, D), ee = _r(te, 1e-8), K = i(Z, V), re = _r(K, 1e-8), se = pn((G * Z + D * V) / (ee * re), -1, 1);
                return Math.acos(se);
            }
            function Wl(f, m, w, x, I) {
                var A = Ll(w);
                if (A <= 1e-8)
                    return F();
                var C = ae(), O = 0, T = 0, L = x.get_size_woubt6_k$() - 1 | 0;
                if (T <= L)
                    do {
                        var U = T;
                        T = T + 1 | 0;
                        var H = x.get_c1px32_k$(U), G = x.get_c1px32_k$((U + 1 | 0) % x.get_size_woubt6_k$() | 0), D = w[H], Z = G > H ? w[G] : A + w[G], V = _r(Z - D, 1e-8), te = V / I, ee = Math.ceil(te), K = ve(Rt(ee), x.get_size_woubt6_k$() === 1 ? 3 : 1);
                        O = O + K | 0;
                        var re = 0, se = a(K, 2);
                        if (re < se)
                            do {
                                var ue = re;
                                re = re + 1 | 0;
                                var ie = D + V * ue / a(K, 2), le = Jf(f, m, w, ie);
                                C.add_utx5q5_k$(le);
                            } while (re < se);
                    } while (T <= L);
                if (O > 480 && x.get_size_woubt6_k$() < 480) {
                    var de = O / 480, fe = Math.max(1.1, de);
                    return Wl(f, m, w, x, I * fe);
                }
                return C;
            }
            function Jf(f, m, w, x) {
                for (var I = Ll(w), A = (x % I + I) % I, C = 0, O = m.get_size_woubt6_k$() - 1 | 0; C < O;) {
                    var T = ((C + O | 0) + 1 | 0) >>> 1 | 0;
                    w[T] <= A ? C = T : O = T - 1 | 0;
                }
                var L = (C + 1 | 0) % m.get_size_woubt6_k$() | 0, U = _r(w[C + 1 | 0] - w[C], 1e-8);
                return Gr(m.get_c1px32_k$(C), m.get_c1px32_k$(L), (A - w[C]) / U);
            }
            function js(f, m, w, x, I, A, C) {
                if (A = A === y ? null : A, C = C === y ? 1 : C, !Ri(m))
                    return null;
                var O = Ya(ni(m)), T = Uf(f, m), L;
                if (T == null)
                    return null;
                L = T;
                for (var U = L, H = W(Q(U, 10)), G = U.iterator_jk1svi_k$(); G.hasNext_bitz1p_k$();) {
                    var D = G.next_20eer_k$(), Z = O.get_c1px32_k$(D);
                    H.add_utx5q5_k$(Z);
                }
                var V = pr(f, H), te;
                if (V == null)
                    te = null;
                else {
                    for (var ee = W(Q(V, 10)), K = V.iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                        var re = K.next_20eer_k$(), se = new xr(U.get_c1px32_k$(re.a_1), U.get_c1px32_k$(re.b_1), U.get_c1px32_k$(re.c_1));
                        ee.add_utx5q5_k$(se);
                    }
                    te = ee;
                }
                var ue = te, ie = ue == null ? null : Ya(ue), le;
                if (ie == null)
                    return null;
                le = ie;
                for (var de = le, fe = 0, ye = tl(), me = m.iterator_jk1svi_k$(); me.hasNext_bitz1p_k$();) {
                    var $e = me.next_20eer_k$(), xe = 0, Ie = $e.get_size_woubt6_k$() - 1 | 0;
                    if (xe <= Ie)
                        do {
                            var Ee = xe;
                            xe = xe + 1 | 0;
                            var Ce = yn(fe + Ee | 0, fe + ((Ee + 1 | 0) % $e.get_size_woubt6_k$() | 0) | 0);
                            ye.add_utx5q5_k$(Ce);
                        } while (xe <= Ie);
                    fe = fe + $e.get_size_woubt6_k$() | 0;
                }
                for (var Se = w.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                    var Me = Se.next_20eer_k$(), ze;
                    if (Vi(Me, m)) {
                        var Ne;
                        e: {
                            var Be;
                            if (Qe(m, vt) ? Be = m.isEmpty_y1axqb_k$() : Be = !1, Be) {
                                Ne = !0;
                                break e;
                            }
                            for (var Ye = m.iterator_jk1svi_k$(); Ye.hasNext_bitz1p_k$();) {
                                var Te = Ye.next_20eer_k$();
                                if (!(Ci(Me, Te) > C * C)) {
                                    Ne = !1;
                                    break e;
                                }
                            }
                            Ne = !0;
                        }
                        ze = Ne;
                    }
                    else
                        ze = !1;
                    ze && Tn(f, Me, O, de);
                }
                for (var Xe = 0, Pe = m.iterator_jk1svi_k$(); Pe.hasNext_bitz1p_k$();) {
                    var He = Pe.next_20eer_k$(), ut = Xe;
                    Xe = ut + He.get_size_woubt6_k$() | 0;
                }
                var We = Xe, Ge = Mi(We, A);
                Jt(f, O, de, ye, Ge, I);
                var Fe = 512, Ve = 0;
                if (Ve < 4)
                    e: do {
                        if (Ve = Ve + 1 | 0, Fe <= 0)
                            break e;
                        var et = Kl(f, O, de, ye, x, Fe);
                        if (et === 0)
                            break e;
                        Fe = Fe - et | 0, Jt(f, O, de, ye, Ge, I);
                    } while (Ve < 4);
                if (I && !Jl(f, O, de, ye, Ge))
                    return null;
                var pt;
                e: {
                    var st;
                    if (Qe(de, vt) ? st = de.isEmpty_y1axqb_k$() : st = !1, st) {
                        pt = !1;
                        break e;
                    }
                    for (var ot = de.iterator_jk1svi_k$(); ot.hasNext_bitz1p_k$();) {
                        var it = ot.next_20eer_k$(), tt = $r(O.get_c1px32_k$(it.a_1), O.get_c1px32_k$(it.b_1), O.get_c1px32_k$(it.c_1));
                        if (Math.abs(tt) <= 1e-8) {
                            pt = !0;
                            break e;
                        }
                    }
                    pt = !1;
                }
                if (pt)
                    return null;
                for (var nt = ae(), Ue = de.iterator_jk1svi_k$(); Ue.hasNext_bitz1p_k$();) {
                    var rt = Ue.next_20eer_k$(), ct = Qr(rt);
                    Wt(nt, ct);
                }
                for (var gt = new mn(nt), lt = Pl(gt), wt, Mt = Dl(), yt = lt.get_entries_p20ztl_k$().iterator_jk1svi_k$(); yt.hasNext_bitz1p_k$();) {
                    var bt = yt.next_20eer_k$();
                    bt.get_value_j01efc_k$() === 1 && Mt.put_4fpzoq_k$(bt.get_key_18j28a_k$(), bt.get_value_j01efc_k$());
                }
                if (!ne(Mt.get_keys_wop4xp_k$(), ye))
                    wt = !0;
                else {
                    var ft = lt.get_values_ksazhn_k$(), Ft;
                    e: {
                        var At;
                        if (Qe(ft, vt) ? At = ft.isEmpty_y1axqb_k$() : At = !1, At) {
                            Ft = !1;
                            break e;
                        }
                        for (var jt = ft.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                            var It = jt.next_20eer_k$();
                            if (!(1 <= It && It <= 2)) {
                                Ft = !0;
                                break e;
                            }
                        }
                        Ft = !1;
                    }
                    wt = Ft;
                }
                return wt || ((O.get_size_woubt6_k$() - lt.get_size_woubt6_k$() | 0) + de.get_size_woubt6_k$() | 0) !== (2 - m.get_size_woubt6_k$() | 0) ? null : new Ua(O, de);
            }
            function Kl(f, m, w, x, I, A) {
                if (A <= 0)
                    return 0;
                var C = I * I * 1.72 * 1.72, O = 0;
                e: for (; O < A;) {
                    var T = En(w), L = wr(T, ja), U = Ma(Ea(L, tc(x))), H;
                    t: {
                        var G = U.iterator_jk1svi_k$();
                        if (!G.hasNext_bitz1p_k$()) {
                            H = null;
                            break t;
                        }
                        var D = G.next_20eer_k$();
                        if (!G.hasNext_bitz1p_k$()) {
                            H = D;
                            break t;
                        }
                        var Z = D, V = Pr(m.get_c1px32_k$(Z.low_1), m.get_c1px32_k$(Z.high_1));
                        do {
                            var te = G.next_20eer_k$(), ee = Pr(m.get_c1px32_k$(te.low_1), m.get_c1px32_k$(te.high_1));
                            qe(V, ee) < 0 && (D = te, V = ee);
                        } while (G.hasNext_bitz1p_k$());
                        H = D;
                    }
                    var K = H, re;
                    if (K == null)
                        break e;
                    re = K;
                    var se = re, ue = Pr(m.get_c1px32_k$(se.low_1), m.get_c1px32_k$(se.high_1));
                    if (ue <= C)
                        break e;
                    var ie = Gr(m.get_c1px32_k$(se.low_1), m.get_c1px32_k$(se.high_1), .5);
                    if (!Tn(f, ie, m, w))
                        break e;
                    O = O + 1 | 0;
                }
                return O;
            }
            function Jl(f, m, w, x, I) {
                for (;;) {
                    var A = En(w), C = wr(A, ku), O;
                    e: {
                        for (var T = C.iterator_jk1svi_k$(); T.hasNext_bitz1p_k$();) {
                            var L = T.next_20eer_k$();
                            if (I(L.low_1) && I(L.high_1) && !x.contains_aljjnj_k$(L)) {
                                O = L;
                                break e;
                            }
                        }
                        O = null;
                    }
                    var U = O, H;
                    if (U == null)
                        return !0;
                    H = U;
                    var G = H;
                    if (!wn(f, G, m, w))
                        return !1;
                }
            }
            function wn(f, m, w, x) {
                var I = ar(Gr(w.get_c1px32_k$(m.low_1), w.get_c1px32_k$(m.high_1), .5)), A;
                e: {
                    var C;
                    if (Qe(w, vt) ? C = w.isEmpty_y1axqb_k$() : C = !1, C) {
                        A = !1;
                        break e;
                    }
                    for (var O = w.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                        var T = O.next_20eer_k$();
                        if (Pr(T, I) < 1e-8) {
                            A = !0;
                            break e;
                        }
                    }
                    A = !1;
                }
                if (A)
                    return !1;
                var L = Re(x), U = ae(), H = L.first_1, G = L.last_1;
                if (H <= G)
                    do {
                        var D = H;
                        H = H + 1 | 0;
                        var Z = D;
                        Qr(x.get_c1px32_k$(Z)).contains_aljjnj_k$(m) && U.add_utx5q5_k$(D);
                    } while (D !== G);
                var V = U;
                if (V.isEmpty_y1axqb_k$())
                    return !1;
                for (var te = w.get_size_woubt6_k$(), ee = ae(), K = V.iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                    var re = K.next_20eer_k$(), se = di(x.get_c1px32_k$(re), m), ue = kr([new xr(m.low_1, te, se), new xr(te, m.high_1, se)]);
                    Wt(ee, ue);
                }
                var ie = ee;
                w.add_utx5q5_k$(I);
                var le;
                e: {
                    var de;
                    if (Qe(ie, vt) ? de = ie.isEmpty_y1axqb_k$() : de = !1, de) {
                        le = !1;
                        break e;
                    }
                    for (var fe = ie.iterator_jk1svi_k$(); fe.hasNext_bitz1p_k$();) {
                        var ye = fe.next_20eer_k$(), me = $r(w.get_c1px32_k$(ye.a_1), w.get_c1px32_k$(ye.b_1), w.get_c1px32_k$(ye.c_1));
                        if (Math.abs(me) < 1e-5) {
                            le = !0;
                            break e;
                        }
                    }
                    le = !1;
                }
                if (le)
                    return w.removeAt_6niowx_k$(te), !1;
                for (var $e = ua(V).iterator_jk1svi_k$(); $e.hasNext_bitz1p_k$();) {
                    var xe = $e.next_20eer_k$();
                    x.removeAt_6niowx_k$(xe);
                }
                return Wt(x, ie), !0;
            }
            function pr(f, m) {
                if (m.get_size_woubt6_k$() < 3)
                    return null;
                var w = ci(m) >= 0 ? 1 : -1, x = Lf(Re(m)), I = ae(), A = a(m.get_size_woubt6_k$(), m.get_size_woubt6_k$()), C = 0;
                e: for (;;) {
                    var O;
                    if (x.get_size_woubt6_k$() > 3) {
                        var T = A;
                        A = T - 1 | 0, O = T > 0;
                    }
                    else
                        O = !1;
                    if (!O)
                        break e;
                    var L = !1, U = 0, H = x.get_size_woubt6_k$() - 1 | 0;
                    if (U <= H)
                        t: do {
                            var G = U;
                            U = U + 1 | 0;
                            var D = (C + G | 0) % x.get_size_woubt6_k$() | 0, Z = x.get_c1px32_k$(((D - 1 | 0) + x.get_size_woubt6_k$() | 0) % x.get_size_woubt6_k$() | 0), V = x.get_c1px32_k$(D), te = x.get_c1px32_k$((D + 1 | 0) % x.get_size_woubt6_k$() | 0);
                            if ($r(m.get_c1px32_k$(Z), m.get_c1px32_k$(V), m.get_c1px32_k$(te)) * w <= 1e-8)
                                continue t;
                            var ee = !1, K = x.iterator_jk1svi_k$();
                            r: for (; K.hasNext_bitz1p_k$();) {
                                var re = K.next_20eer_k$();
                                if (m.get_c1px32_k$(re).equals(m.get_c1px32_k$(Z)) || m.get_c1px32_k$(re).equals(m.get_c1px32_k$(V)) || m.get_c1px32_k$(re).equals(m.get_c1px32_k$(te)))
                                    continue r;
                                if (fh(m.get_c1px32_k$(re), m.get_c1px32_k$(Z), m.get_c1px32_k$(V), m.get_c1px32_k$(te))) {
                                    ee = !0;
                                    break r;
                                }
                            }
                            if (ee)
                                continue t;
                            var se = new xr(Z, V, te);
                            I.add_utx5q5_k$(se), x.removeAt_6niowx_k$(D), C = ((D - 1 | 0) + x.get_size_woubt6_k$() | 0) % x.get_size_woubt6_k$() | 0, L = !0;
                            break t;
                        } while (U <= H);
                    if (!L)
                        return null;
                }
                var ue;
                if (x.get_size_woubt6_k$() === 3) {
                    var ie = $r(m.get_c1px32_k$(x.get_c1px32_k$(0)), m.get_c1px32_k$(x.get_c1px32_k$(1)), m.get_c1px32_k$(x.get_c1px32_k$(2)));
                    ue = Math.abs(ie) > 1e-8;
                }
                else
                    ue = !1;
                if (ue) {
                    var le = new xr(x.get_c1px32_k$(0), x.get_c1px32_k$(1), x.get_c1px32_k$(2));
                    I.add_utx5q5_k$(le);
                }
                var de;
                return I.isEmpty_y1axqb_k$() ? de = null : de = I, de;
            }
            function Tn(f, m, w, x) {
                var I = ar(m), A;
                e: {
                    var C;
                    if (Qe(w, vt) ? C = w.isEmpty_y1axqb_k$() : C = !1, C) {
                        A = !1;
                        break e;
                    }
                    for (var O = w.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                        var T = O.next_20eer_k$();
                        if (Pr(T, I) < 1e-8) {
                            A = !0;
                            break e;
                        }
                    }
                    A = !1;
                }
                if (A)
                    return !1;
                var L;
                e: {
                    for (var U = 0, H = x.iterator_jk1svi_k$(); H.hasNext_bitz1p_k$();) {
                        var G = H.next_20eer_k$();
                        if (fh(I, w.get_c1px32_k$(G.a_1), w.get_c1px32_k$(G.b_1), w.get_c1px32_k$(G.c_1))) {
                            L = U;
                            break e;
                        }
                        U = U + 1 | 0;
                    }
                    L = -1;
                }
                var D = L;
                if (D < 0)
                    return !1;
                var Z = x.get_c1px32_k$(D), V = Qr(Z), te;
                e: {
                    for (var ee = V.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                        var K = ee.next_20eer_k$();
                        if (ji(I, w.get_c1px32_k$(K.low_1), w.get_c1px32_k$(K.high_1))) {
                            te = K;
                            break e;
                        }
                    }
                    te = null;
                }
                var re = te, se = w.get_size_woubt6_k$();
                if (re == null) {
                    var ue;
                    e: {
                        var ie;
                        if (Qe(V, vt) ? ie = V.isEmpty_y1axqb_k$() : ie = !1, ie) {
                            ue = !1;
                            break e;
                        }
                        for (var le = V.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                            var de = le.next_20eer_k$(), fe = $r(w.get_c1px32_k$(de.low_1), w.get_c1px32_k$(de.high_1), I);
                            if (Math.abs(fe) < 1e-5) {
                                ue = !0;
                                break e;
                            }
                        }
                        ue = !1;
                    }
                    if (ue)
                        return !1;
                    w.add_utx5q5_k$(I), x.removeAt_6niowx_k$(D);
                    var ye = new xr(Z.a_1, Z.b_1, se);
                    x.add_utx5q5_k$(ye);
                    var me = new xr(Z.b_1, Z.c_1, se);
                    x.add_utx5q5_k$(me);
                    var $e = new xr(Z.c_1, Z.a_1, se);
                    return x.add_utx5q5_k$($e), !0;
                }
                var xe = Re(x), Ie = ae(), Ee = xe.first_1, Ce = xe.last_1;
                if (Ee <= Ce)
                    do {
                        var Se = Ee;
                        Ee = Ee + 1 | 0;
                        var Me = Se;
                        Qr(x.get_c1px32_k$(Me)).contains_aljjnj_k$(re) && Ie.add_utx5q5_k$(Se);
                    } while (Se !== Ce);
                for (var ze = Ie, Ne = W(Q(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                    var Ye = Be.next_20eer_k$(), Te = x.get_c1px32_k$(Ye);
                    Ne.add_utx5q5_k$(Te);
                }
                var Xe = Ne, Pe;
                e: {
                    var He;
                    if (Qe(Xe, vt) ? He = Xe.isEmpty_y1axqb_k$() : He = !1, He) {
                        Pe = !1;
                        break e;
                    }
                    for (var ut = Xe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                        var We = ut.next_20eer_k$(), Ge = w.get_c1px32_k$(di(We, re)), Fe, Ve = $r(w.get_c1px32_k$(re.low_1), I, Ge);
                        if (Math.abs(Ve) < 1e-5)
                            Fe = !0;
                        else {
                            var et = $r(I, w.get_c1px32_k$(re.high_1), Ge);
                            Fe = Math.abs(et) < 1e-5;
                        }
                        if (Fe) {
                            Pe = !0;
                            break e;
                        }
                    }
                    Pe = !1;
                }
                if (Pe)
                    return !1;
                w.add_utx5q5_k$(I);
                for (var pt = ua(ze).iterator_jk1svi_k$(); pt.hasNext_bitz1p_k$();) {
                    var st = pt.next_20eer_k$();
                    x.removeAt_6niowx_k$(st);
                }
                for (var ot = Xe.iterator_jk1svi_k$(); ot.hasNext_bitz1p_k$();) {
                    var it = ot.next_20eer_k$(), tt = di(it, re), nt = new xr(re.low_1, se, tt);
                    x.add_utx5q5_k$(nt);
                    var Ue = new xr(se, re.high_1, tt);
                    x.add_utx5q5_k$(Ue);
                }
                return !0;
            }
            function Jt(f, m, w, x, I, A) {
                var C;
                I === y ? C = rc : C = I, I = C, A = A === y ? !1 : A;
                for (var O = Y(a(w.get_size_woubt6_k$(), 2), 32, 512), T = new $o(x.get_size_woubt6_k$()), L = x.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var U = L.next_20eer_k$();
                    T.add_47dnct_k$(ul(f, U.low_1, U.high_1));
                }
                var H = 0;
                if (H < O)
                    do {
                        H = H + 1 | 0;
                        var G = w.get_size_woubt6_k$(), D = new $o(a(G, 3)), Z = new Int32Array(a(G, 3)), V = new Int32Array(a(G, 3)), te = new Int32Array(a(G, 3)), ee = new Int32Array(a(G, 3)), K = new Int32Array(a(G, 3)), re = 0;
                        if (re < G)
                            do {
                                var se = re;
                                re = re + 1 | 0;
                                var ue = w.get_c1px32_k$(se), ie = 0;
                                if (ie < 3)
                                    do {
                                        var le = ie;
                                        ie = ie + 1 | 0;
                                        var de;
                                        switch (le) {
                                            case 0:
                                                de = ue.a_1;
                                                break;
                                            case 1:
                                                de = ue.b_1;
                                                break;
                                            default:
                                                de = ue.c_1;
                                                break;
                                        }
                                        var fe;
                                        switch (le) {
                                            case 0:
                                                fe = ue.b_1;
                                                break;
                                            case 1:
                                                fe = ue.c_1;
                                                break;
                                            default:
                                                fe = ue.a_1;
                                                break;
                                        }
                                        var ye = de, me = fe, $e = Math.min(ye, me), xe = de, Ie = fe, Ee = Math.max(xe, Ie), Ce = D.add_47dnct_k$(ul(cr, $e, Ee));
                                        K[Ce] === 0 ? (Z[Ce] = $e, V[Ce] = Ee, te[Ce] = se) : K[Ce] === 1 && (ee[Ce] = se), K[Ce] = K[Ce] + 1 | 0;
                                    } while (ie < 3);
                            } while (re < G);
                        var Se = xs(G), Me = 0, ze = 0, Ne = D.size_1;
                        if (ze < Ne)
                            e: do {
                                var Be = ze;
                                if (ze = ze + 1 | 0, K[Be] !== 2 || T.contains_f9h079_k$(ul(cr, Z[Be], V[Be])))
                                    continue e;
                                var Ye = new fi(Z[Be], V[Be]), Te = te[Be], Xe = ee[Be];
                                if (Se[Te] || Se[Xe])
                                    continue e;
                                var Pe = di(w.get_c1px32_k$(Te), Ye), He = di(w.get_c1px32_k$(Xe), Ye);
                                if (Pe === He)
                                    continue e;
                                var ut = cr, We = Math.min(Pe, He), Ge = Math.max(Pe, He), Fe = ul(ut, We, Ge);
                                if (T.contains_f9h079_k$(Fe) || D.contains_f9h079_k$(Fe))
                                    continue e;
                                var Ve, et;
                                if (A ? et = I(Math.min(Pe, He)) : et = !1, et ? Ve = I(Math.max(Pe, He)) : Ve = !1, Ve || !gu(cr, Ye, Pe, He, m))
                                    continue e;
                                var pt = A && I(Ye.low_1) && I(Ye.high_1);
                                if (!pt && !Zf(cr, m.get_c1px32_k$(He), Ye.low_1, Ye.high_1, Pe, m))
                                    continue e;
                                w.set_82063s_k$(Te, new xr(Pe, He, Ye.low_1)), w.set_82063s_k$(Xe, new xr(He, Pe, Ye.high_1)), Se[Te] = !0, Se[Xe] = !0, Me = Me + 1 | 0;
                            } while (ze < Ne);
                        if (Me === 0)
                            return c;
                    } while (H < O);
            }
            function ul(f, m, w) { return Gi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function $o(f) {
                this.keys_1 = S(yo(this, f));
                for (var m = this, w = 0, x = this.keys_1.length, I = new Int32Array(x); w < x;)
                    I[w] = -1, w = w + 1 | 0;
                m.ids_1 = I, this.size_1 = 0;
            }
            s($o).add_47dnct_k$ = function (f) {
                a(this.size_1 + 1 | 0, 2) > this.keys_1.length && _u(this);
                var m = Ui(this, f, this.keys_1, this.ids_1);
                if (this.ids_1[m] >= 0)
                    return this.ids_1[m];
                this.keys_1[m] = f, this.ids_1[m] = this.size_1;
                var w = this.size_1;
                return this.size_1 = w + 1 | 0, w;
            }, s($o).contains_f9h079_k$ = function (f) { return this.ids_1[Ui(this, f, this.keys_1, this.ids_1)] >= 0; };
            function gu(f, m, w, x, I) { var A = $r(I.get_c1px32_k$(m.low_1), I.get_c1px32_k$(m.high_1), I.get_c1px32_k$(w)), C = $r(I.get_c1px32_k$(m.low_1), I.get_c1px32_k$(m.high_1), I.get_c1px32_k$(x)), O = $r(I.get_c1px32_k$(w), I.get_c1px32_k$(x), I.get_c1px32_k$(m.low_1)), T = $r(I.get_c1px32_k$(w), I.get_c1px32_k$(x), I.get_c1px32_k$(m.high_1)); return A * C < -1e-8 && O * T < -1e-8; }
            function Zf(f, m, w, x, I, A) {
                var C = A.get_c1px32_k$(w), O = A.get_c1px32_k$(x), T = A.get_c1px32_k$(I), L = 2 * (C.x_1 * (O.y_1 - T.y_1) + O.x_1 * (T.y_1 - C.y_1) + T.x_1 * (C.y_1 - O.y_1));
                if (Math.abs(L) < 1e-8)
                    return !1;
                var U = C.x_1 * C.x_1 + C.y_1 * C.y_1, H = O.x_1 * O.x_1 + O.y_1 * O.y_1, G = T.x_1 * T.x_1 + T.y_1 * T.y_1, D = (U * (O.y_1 - T.y_1) + H * (T.y_1 - C.y_1) + G * (C.y_1 - O.y_1)) / L, Z = (U * (T.x_1 - O.x_1) + H * (C.x_1 - T.x_1) + G * (O.x_1 - C.x_1)) / L, V = Pr(new Zt(D, Z), C), te = Pr(new Zt(D, Z), m), ee = V * 1e-10;
                return te < V - Math.max(1e-7, ee);
            }
            function Qf(f, m, w) {
                for (var x = ae(), I = w * .8660254037844386, A = 0, C = m.height_1 * .5, O = I * .5, T = Math.min(C, O); T < m.height_1;) {
                    for (var L = w * .5 + ((A & 1) === 0 ? 0 : w * .5); L < m.width_1;) {
                        var U = L, H = Math.floor(U), G = Rt(H), D = T, Z = Math.floor(D);
                        if (m.isSolid_2dxgyn_k$(G, Rt(Z))) {
                            var V = new Zt(L, T);
                            x.add_utx5q5_k$(V);
                        }
                        L = L + w;
                    }
                    A = A + 1 | 0, T = T + I;
                }
                return x;
            }
            function Cs(f, m, w) { this.point_1 = f, this.radius_1 = m, this.priority_1 = w; }
            s(Cs).toString = function () { return "FillCandidate(point=" + this.point_1.toString() + ", radius=" + this.radius_1 + ", priority=" + this.priority_1 + ")"; }, s(Cs).hashCode = function () { var f = this.point_1.hashCode(); return f = a(f, 31) + Qn(this.radius_1) | 0, f = a(f, 31) + Qn(this.priority_1) | 0, f; }, s(Cs).equals = function (f) { return this === f ? !0 : !(!(f instanceof Cs) || !this.point_1.equals(f.point_1) || !ne(this.radius_1, f.radius_1) || !ne(this.priority_1, f.priority_1)); };
            function Zl(f, m) { var w; qt(m) ? w = m : w = null; var x = w; return rl(x ?? 2, Ai().edgeRatio_1); }
            function Ql(f, m) { var w; qt(m) ? w = m : w = null; var x = w; return rl(x ?? 1, Ai().gradation_1); }
            function Vl(f, m, w, x) { var I = (a(m, 521288629) + a(w, 1597334677) | 0) + a(x, 73244475) | 0; return I = a(I ^ (I >>> 16 | 0), 73244475), I = a(I ^ (I >>> 16 | 0), 73244475), $i(ki(Kt(I ^ (I >>> 16 | 0)), new b(-1, 0))) / 4294967296; }
            function eh(f, m, w, x, I) {
                for (var A = ae(), C = m.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    var O = C.next_20eer_k$(), T = Re(O), L = W(Q(T, 10)), U = T.first_1, H = T.last_1;
                    if (U <= H)
                        do {
                            var G = U;
                            U = U + 1 | 0;
                            var D = G, Z = tr(O.get_c1px32_k$(D), O.get_c1px32_k$((D + 1 | 0) % O.get_size_woubt6_k$() | 0));
                            L.add_utx5q5_k$(Z);
                        } while (G !== H);
                    var V = L;
                    Wt(A, V);
                }
                var te = u(A), ee = _r(te.get_c1px32_k$(te.get_size_woubt6_k$() / 2 | 0), 2 * I), K = ee * Zl(f, w.edgeRatio_1), re = 4 * I, se = 4 * I, ue = Math.max(se, x), ie = pn(K, re, ue), le = Ql(f, w.gradation_1), de = w.jitter_1, fe;
                qt(de) ? fe = de : fe = null;
                var ye = fe, me = rl(ye ?? .45, Ai().jitter_1), $e = ie * .8660254037844386, xe = new _i(m, ie), Ie = ni(m), Ee = ie * .72, Ce = ae(), Se = Ie.iterator_jk1svi_k$();
                if (!Se.hasNext_bitz1p_k$())
                    throw yr();
                for (var Me = Se.next_20eer_k$().y_1; Se.hasNext_bitz1p_k$();) {
                    var ze = Se.next_20eer_k$().y_1, Ne = Me;
                    Me = Math.min(Ne, ze);
                }
                var Be = Me / Ee, Ye = Math.floor(Be), Te = Rt(Ye), Xe = Ie.iterator_jk1svi_k$();
                if (!Xe.hasNext_bitz1p_k$())
                    throw yr();
                for (var Pe = Xe.next_20eer_k$().y_1; Xe.hasNext_bitz1p_k$();) {
                    var He = Xe.next_20eer_k$().y_1, ut = Pe;
                    Pe = Math.max(ut, He);
                }
                var We = Pe / Ee, Ge = Math.ceil(We), Fe = Rt(Ge);
                if (Te <= Fe)
                    do {
                        var Ve = Te;
                        Te = Te + 1 | 0;
                        var et = Ie.iterator_jk1svi_k$();
                        if (!et.hasNext_bitz1p_k$())
                            throw yr();
                        for (var pt = et.next_20eer_k$().x_1; et.hasNext_bitz1p_k$();) {
                            var st = et.next_20eer_k$().x_1, ot = pt;
                            pt = Math.min(ot, st);
                        }
                        var it = pt / Ee, tt = Math.floor(it), nt = Rt(tt), Ue = Ie.iterator_jk1svi_k$();
                        if (!Ue.hasNext_bitz1p_k$())
                            throw yr();
                        for (var rt = Ue.next_20eer_k$().x_1; Ue.hasNext_bitz1p_k$();) {
                            var ct = Ue.next_20eer_k$().x_1, gt = rt;
                            rt = Math.max(gt, ct);
                        }
                        var lt = rt / Ee, wt = Math.ceil(lt), Mt = Rt(wt);
                        if (nt <= Mt)
                            e: do {
                                var yt = nt;
                                nt = nt + 1 | 0;
                                var bt = (yt + .5 + (Vl(f, yt, Ve, 1) - .5) * me) * Ee, ft = (Ve + .5 + (Vl(f, yt, Ve, 2) - .5) * me) * Ee, Ft = new Zt(bt, ft);
                                if (!Vi(Ft, m))
                                    continue e;
                                var At = xe.distance_enor6e_k$(Ft);
                                if (At < $e * .8)
                                    continue e;
                                var jt = At - $e, It = ie + le * Math.max(0, jt), Ct = Math.max(ie, x), zt = pn(It, ie, Ct), Xt = new Cs(Ft, zt, Vl(f, yt, Ve, 3));
                                Ce.add_utx5q5_k$(Xt);
                            } while (yt !== Mt);
                    } while (Ve !== Fe);
                var Bt = ie / 1.4142135623730951, Ht = Math.max(ie, x) / Bt, ht = Math.ceil(Ht), Vt = Rt(ht) + 1 | 0, Yt = ae(), Qt = Ga(), Ot = nc, mr = new Ei(Ot), Et = $u(mr), ur = new Ei(Et), Tt = ru(Ce, ur).iterator_jk1svi_k$();
                e: for (; Tt.hasNext_bitz1p_k$();) {
                    var Gt = Tt.next_20eer_k$();
                    if (Yt.get_size_woubt6_k$() >= 1200)
                        break e;
                    var vr = Gt.point_1.x_1 / Bt, ir = Math.floor(vr), sr = Rt(ir), gr = Gt.point_1.y_1 / Bt, rr = Math.floor(gr), br = Rt(rr), Ir = !0, Ar = -Vt | 0;
                    if (Ar <= Vt)
                        do {
                            var Xr = Ar;
                            Ar = Ar + 1 | 0;
                            var Sr = -Vt | 0;
                            if (Sr <= Vt)
                                do {
                                    var Er = Sr;
                                    Sr = Sr + 1 | 0;
                                    for (var qr = Qt.get_wei43m_k$(Os(sr + Er | 0, br + Xr | 0)), Nr = (qr ?? F()).iterator_jk1svi_k$(); Nr.hasNext_bitz1p_k$();) {
                                        var Ur = Nr.next_20eer_k$(), zr = Yt.get_c1px32_k$(Ur), Wr = (Gt.radius_1 + zr.radius_1) * .5;
                                        Pr(Gt.point_1, zr.point_1) < Wr * Wr && (Ir = !1);
                                    }
                                } while (Er !== Vt);
                        } while (Xr !== Vt);
                    if (!Ir)
                        continue e;
                    var Lr = Os(sr, br), Jr = Qt.get_wei43m_k$(Lr), Rr;
                    if (Jr == null) {
                        var jn = ae();
                        Qt.put_4fpzoq_k$(Lr, jn), Rr = jn;
                    }
                    else
                        Rr = Jr;
                    var Vr = Rr, Dr = Yt.get_size_woubt6_k$();
                    Vr.add_utx5q5_k$(Dr), Yt.add_utx5q5_k$(Gt);
                }
                for (var Kr = W(Q(Yt, 10)), on = Yt.iterator_jk1svi_k$(); on.hasNext_bitz1p_k$();) {
                    var en = on.next_20eer_k$(), kn = en.point_1;
                    Kr.add_utx5q5_k$(kn);
                }
                return Kr;
            }
            function th(f, m, w) { var x = 1 - w, I = x * x * x, A = 3 * x * x * w, C = 3 * x * w * w, O = w * w * w; return new Zt(m.p0__1.x_1 * I + m.c1__1.x_1 * A + m.c2__1.x_1 * C + m.p1__1.x_1 * O, m.p0__1.y_1 * I + m.c1__1.y_1 * A + m.c2__1.y_1 * C + m.p1__1.y_1 * O); }
            function er(f, m) {
                var w = 0, x = m.length / 2 | 0, I = 0;
                if (I < x)
                    do {
                        var A = I;
                        I = I + 1 | 0;
                        var C = (A + 1 | 0) % x | 0;
                        w = w + (m[a(A, 2)] * m[a(C, 2) + 1 | 0] - m[a(C, 2)] * m[a(A, 2) + 1 | 0]);
                    } while (I < x);
                var O = w;
                return Math.abs(O) * .5;
            }
            function z(f) { this.function_1 = f; }
            s(z).compare_bczr_k$ = function (f, m) { return this.function_1(f, m); }, s(z).compare = function (f, m) { return this.compare_bczr_k$(f, m); }, s(z).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, s(z).equals = function (f) {
                var m;
                if (f != null && Qe(f, go)) {
                    var w;
                    f != null && Qe(f, vo) ? w = ne(this.getFunctionDelegate_jtodtf_k$(), f.getFunctionDelegate_jtodtf_k$()) : w = !1, m = w;
                }
                else
                    m = !1;
                return m;
            }, s(z).hashCode = function () { return B(this.getFunctionDelegate_jtodtf_k$()); };
            function Ei(f) { this.function_1 = f; }
            s(Ei).compare_bczr_k$ = function (f, m) { return this.function_1(f, m); }, s(Ei).compare = function (f, m) { return this.compare_bczr_k$(f, m); }, s(Ei).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, s(Ei).equals = function (f) {
                var m;
                if (f != null && Qe(f, go)) {
                    var w;
                    f != null && Qe(f, vo) ? w = ne(this.getFunctionDelegate_jtodtf_k$(), f.getFunctionDelegate_jtodtf_k$()) : w = !1, m = w;
                }
                else
                    m = !1;
                return m;
            }, s(Ei).hashCode = function () { return B(this.getFunctionDelegate_jtodtf_k$()); };
            function rh(f) { var m = Zl(cr, f.edgeRatio_1), w = Ql(cr, f.gradation_1), x = du, I = f.angle_1, A; qt(I) ? A = I : A = null; var C = A; return new yh(m, w, x.toRadians_sjqwz3_k$(rl(C ?? 0, Ai().angle_1))); }
            function Wi(f, m, w, x) {
                x = x === y ? !1 : x;
                for (var I = w.boundaries_1, A = W(Q(I, 10)), C = I.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    for (var O = C.next_20eer_k$(), T = W(O.length), L = 0, U = O.length; L < U;) {
                        var H = O[L];
                        L = L + 1 | 0;
                        var G = w.mesh_1.points_1.get_c1px32_k$(H);
                        T.add_utx5q5_k$(G);
                    }
                    A.add_utx5q5_k$(T);
                }
                var D = A, Z, V;
                e: {
                    var te;
                    if (Qe(f, vt) ? te = f.isEmpty_y1axqb_k$() : te = !1, te) {
                        V = !0;
                        break e;
                    }
                    for (var ee = f.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                        var K = ee.next_20eer_k$();
                        if (Xl(cr, D, K.raw_1, x) || Xl(cr, D, K.guides_1, x)) {
                            V = !1;
                            break e;
                        }
                    }
                    V = !0;
                }
                if (V) {
                    var re;
                    e: {
                        var se;
                        if (Qe(m, vt) ? se = m.isEmpty_y1axqb_k$() : se = !1, se) {
                            re = !0;
                            break e;
                        }
                        for (var ue = m.iterator_jk1svi_k$(); ue.hasNext_bitz1p_k$();) {
                            for (var ie = ue.next_20eer_k$(), le = cr, de = ie.boundaries_1, fe = W(Q(de, 10)), ye = de.iterator_jk1svi_k$(); ye.hasNext_bitz1p_k$();) {
                                for (var me = ye.next_20eer_k$(), $e = W(me.length), xe = 0, Ie = me.length; xe < Ie;) {
                                    var Ee = me[xe];
                                    xe = xe + 1 | 0;
                                    var Ce = ie.mesh_1.points_1.get_c1px32_k$(Ee);
                                    $e.add_utx5q5_k$(Ce);
                                }
                                fe.add_utx5q5_k$($e);
                            }
                            if (Xl(le, D, fe, x)) {
                                re = !1;
                                break e;
                            }
                        }
                        re = !0;
                    }
                    Z = re;
                }
                else
                    Z = !1;
                return Z;
            }
            function Ns(f, m) {
                for (var w = W(Q(m, 10)), x = m.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    for (var I = x.next_20eer_k$(), A = 0, C = I.length, O = new Int32Array(C); A < C;) {
                        var T = A;
                        O[T] = I[T] + f | 0, A = A + 1 | 0;
                    }
                    w.add_utx5q5_k$(O);
                }
                return w;
            }
            function wu(f, m) {
                var w;
                if (Vi(f, m)) {
                    var x;
                    e: {
                        var I;
                        if (Qe(m, vt) ? I = m.isEmpty_y1axqb_k$() : I = !1, I) {
                            x = !0;
                            break e;
                        }
                        for (var A = m.iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                            var C = A.next_20eer_k$();
                            if (!(Ci(f, C) > 1e-12)) {
                                x = !1;
                                break e;
                            }
                        }
                        x = !0;
                    }
                    w = x;
                }
                else
                    w = !1;
                return w;
            }
            function yu(f, m) {
                var w = ae(), x = 0, I = f.get_size_woubt6_k$() - 1 | 0;
                if (x <= I)
                    e: do {
                        var A = x;
                        x = x + 1 | 0;
                        var C = f.get_c1px32_k$(A), O = f.get_c1px32_k$((A + 1 | 0) % f.get_size_woubt6_k$() | 0), T, L = C.x_1, U = O.x_1;
                        if (m < Math.min(L, U) - 1e-7)
                            T = !0;
                        else {
                            var H = C.x_1, G = O.x_1;
                            T = m > Math.max(H, G) + 1e-7;
                        }
                        if (T)
                            continue e;
                        var D = C.x_1 - O.x_1;
                        if (Math.abs(D) < 1e-8) {
                            var Z = C.y_1;
                            w.add_utx5q5_k$(Z);
                            var V = O.y_1;
                            w.add_utx5q5_k$(V);
                        }
                        else {
                            var te = C.y_1 + pn((m - C.x_1) / (O.x_1 - C.x_1), 0, 1) * (O.y_1 - C.y_1);
                            w.add_utx5q5_k$(te);
                        }
                    } while (x <= I);
                for (var ee = ae(), K = u(w).iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                    var re = K.next_20eer_k$();
                    (ee.isEmpty_y1axqb_k$() || re - ha(ee) > 1e-6) && ee.add_utx5q5_k$(re);
                }
                return ee;
            }
            function Zr(f) { return function (m) { return m < f; }; }
            function Mn(f) { this.$this_1 = f; }
            s(Mn).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(Mn).keyOf_qdhuon_k$ = function (f) { return f; }, s(Mn).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function xo(f, m, w, x) { var I = cr, A = m == null ? null : m.interior_1, C = A ?? F(), O = js(I, f, C, w.spacing_1, x, y, w.unit_1); return O ?? js(cr, f, F(), w.spacing_1, x, y, w.unit_1); }
            function Ke(f, m) { return function (w) { return w < f.get_size_woubt6_k$() && f.get_c1px32_k$(w) < m; }; }
            function Ki(f) { this.$this_1 = f; }
            s(Ki).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(Ki).keyOf_qdhuon_k$ = function (f) { return f; }, s(Ki).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function Vf(f) {
                return function (m, w) {
                    var x = w.iterator_jk1svi_k$();
                    if (!x.hasNext_bitz1p_k$())
                        throw yr();
                    for (var I = x.next_20eer_k$(), A = f.get_c1px32_k$(I).x_1; x.hasNext_bitz1p_k$();) {
                        var C = x.next_20eer_k$(), O = f.get_c1px32_k$(C).x_1, T = A;
                        A = Math.max(T, O);
                    }
                    var L = A, U = m.iterator_jk1svi_k$();
                    if (!U.hasNext_bitz1p_k$())
                        throw yr();
                    for (var H = U.next_20eer_k$(), G = f.get_c1px32_k$(H).x_1; U.hasNext_bitz1p_k$();) {
                        var D = U.next_20eer_k$(), Z = f.get_c1px32_k$(D).x_1, V = G;
                        G = Math.max(V, Z);
                    }
                    var te = G;
                    return nl(L, te);
                };
            }
            function ec(f, m) { return function (w, x) { var I = Pr(f, m.get_c1px32_k$(w)), A = Pr(f, m.get_c1px32_k$(x)); return nl(I, A); }; }
            function zs(f, m) { var w = m.x_1 - f.x_1, x = m.y_1 - f.y_1, I = i(w, x), A = _r(I, 1e-8); return new Zt((m.x_1 - f.x_1) / A, (m.y_1 - f.y_1) / A); }
            function Mi(f, m) { return function (w) { return w < f && (m == null || m[w]); }; }
            function mn(f) { this.$this_1 = f; }
            s(mn).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(mn).keyOf_qdhuon_k$ = function (f) { return f; }, s(mn).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function ja(f) { return En(Qr(f)); }
            function tc(f) { return function (m) { return !f.contains_aljjnj_k$(m); }; }
            function ku(f) { return En(Qr(f)); }
            function rc(f) { return !1; }
            function Os(f, m) { return Df(nn(Kt(f), 32), ki(Kt(m), new b(-1, 0))); }
            function nc(f, m) { var w = f.radius_1, x = m.radius_1; return nl(w, x); }
            function $u(f) {
                return function (m, w) {
                    var x = f.compare(m, w), I;
                    if (x !== 0)
                        I = x;
                    else {
                        var A = m.priority_1, C = w.priority_1;
                        I = nl(A, C);
                    }
                    return I;
                };
            }
            function Ss() { this.FILTER_PASSES_1 = 2, this.FILTER_MAX_OFFSET_1 = .55, this.CURVE_CHORD_ERROR_1 = .85, this.MAX_CONTOUR_FAN_1 = 4, this.POISSON_RIM_TOLERANCE_1 = .8, this.SQRT3_2__1 = .8660254037844386, this.FAN_REPAIR_PASSES_1 = 3, this.CORNER_TURN_1 = 1.2, this.MAX_CURVE_DENSITY_1 = 12, this.MAX_BOUNDARY_POINTS_PER_LOOP_1 = 480, this.MAX_QUALITY_REFINEMENT_POINTS_1 = 512, this.MAX_INTERIOR_SAMPLES_1 = 1200, this.MAX_INTERNAL_EDGE_FACTOR_1 = 1.72; }
            s(Ss).generate_3vrhsf_k$ = function (f, m, w, x, I, A, C, O, T, L, U, H, G, D, Z) {
                var V, te, ee, K, re, se;
                if (f <= 0 || m <= 0)
                    se = !0;
                else {
                    var ue = Kt(f), ie = E(ue, Kt(m)), le = E(ie, Kt(4));
                    se = xi(le, Kt(w.length)) > 0;
                }
                if (se ? re = !0 : re = !qt(I), re ? K = !0 : K = !qt(A), K ? ee = !0 : ee = !qt(C), ee ? te = !0 : te = !qt(T), te ? V = !0 : V = T < 0, V)
                    return null;
                var de = qt(D) && D > 1 ? D : 1, fe = ah.reduce_harxjw_k$(f, m, w, de > 1 ? G / de : G);
                if (fe != null) {
                    var ye = G / fe.scale_1, me = Gl(cr, fe.width_1, fe.height_1, fe.rgba_1, x, I * ye, A * ye, C * ye, O, T * ye, L, U, H, ye, bo().radius_skxq5c_k$(Z, ye));
                    return me == null ? null : Hf(cr, me, fe.scale_1);
                }
                var $e;
                de > 1 ? $e = Math.max(1, G) : $e = 1;
                var xe = $e;
                return Gl(this, f, m, w, x, I * xe, A * xe, C * xe, O, T * xe, L, U, H, xe, bo().radius_skxq5c_k$(Z, xe));
            }, s(Ss).generate$default_jgojso_k$ = function (f, m, w, x, I, A, C, O, T, L, U, H, G, D, Z, V) {
                A = A === y ? I * 1.35 : A;
                var te;
                if (C === y) {
                    var ee = I * .1, K = Math.max(.8, ee);
                    te = Math.min(2.75, K);
                }
                else
                    te = C;
                return C = te, O = O === y ? Mo() : O, T = T === y ? 10 : T, L = L === y ? ca() : L, U = U === y ? !1 : U, H = H === y ? new Fn : H, G = G === y ? 1 : G, D = D === y ? 1 : D, Z = Z === y ? 0 : Z, V === y ? this.generate_3vrhsf_k$(f, m, w, x, I, A, C, O, T, L, U, H, G, D, Z) : V.generate_3vrhsf_k$.call(this, f, m, w, x, I, A, C, O, T, L, U, H, G, D, Z);
            };
            var cr;
            function xt(f, m, w) { this.rgba_1 = f, this.hardThreshold_1 = m, this.opaquePixels_1 = w; }
            s(xt).toString = function () { return "Result(rgba=" + v(this.rgba_1) + ", hardThreshold=" + this.hardThreshold_1 + ", opaquePixels=" + this.opaquePixels_1 + ")"; }, s(xt).hashCode = function () { var f = B(this.rgba_1); return f = a(f, 31) + this.hardThreshold_1 | 0, f = a(f, 31) + this.opaquePixels_1 | 0, f; }, s(xt).equals = function (f) { return this === f ? !0 : !(!(f instanceof xt) || !ne(this.rgba_1, f.rgba_1) || this.hardThreshold_1 !== f.hardThreshold_1 || this.opaquePixels_1 !== f.opaquePixels_1); };
            function qs(f, m, w, x) { return f[a(a(x, m) + w | 0, 4) + 3 | 0] & 255; }
            function nh() { }
            s(nh).process_qf7m5l_k$ = function (f, m, w, x) {
                if (f <= 0 || m <= 0)
                    return null;
                var I = a(f, m), A = new Int8Array(I), C = new Int8Array(I), O = 0;
                if (O < m)
                    do {
                        var T = O;
                        O = O + 1 | 0;
                        var L = 0;
                        if (L < f)
                            do {
                                var U = L;
                                L = L + 1 | 0;
                                var H = U - 1 | 0, G = Math.max(0, H), D = qs(w, f, G, T), Z = qs(w, f, U, T), V = qs(w, f, bs(U + 1 | 0, f - 1 | 0), T);
                                A[a(T, f) + U | 0] = p((((D + a(Z, 2) | 0) + V | 0) + 2 | 0) / 4 | 0);
                            } while (L < f);
                    } while (O < m);
                var te = new Int32Array(256), ee = 0, K = 0;
                if (K < m)
                    do {
                        var re = K;
                        K = K + 1 | 0;
                        var se = re - 1 | 0, ue = Math.max(0, se), ie = bs(re + 1 | 0, m - 1 | 0), le = 0;
                        if (le < f)
                            do {
                                var de = le;
                                le = le + 1 | 0;
                                var fe = ((((A[a(ue, f) + de | 0] & 255) + a(A[a(re, f) + de | 0] & 255, 2) | 0) + (A[a(ie, f) + de | 0] & 255) | 0) + 2 | 0) / 4 | 0;
                                C[a(re, f) + de | 0] = p(fe), fe > 0 && (te[fe] = te[fe] + 1 | 0, ee = ee + 1 | 0);
                            } while (le < f);
                    } while (K < m);
                if (ee === 0)
                    return null;
                var ye = ee * .95, me = Math.ceil(ye), $e = ve(Rt(me), 1), xe = 0, Ie = 255, Ee = 1;
                if (Ee <= 255)
                    e: do {
                        var Ce = Ee;
                        if (Ee = Ee + 1 | 0, xe = xe + te[Ce] | 0, xe >= $e) {
                            Ie = Ce;
                            break e;
                        }
                    } while (Ee <= 255);
                var Se = Y(x, 1, 255), Me = Rt(Ie * .45 + .5), ze = Math.max(Se, Me), Ne = new Int8Array(a(I, 4)), Be = 0, Ye = 0;
                if (Ye < I)
                    do {
                        var Te = Ye;
                        Ye = Ye + 1 | 0, (C[Te] & 255) >= ze && (Ne[a(Te, 4) + 3 | 0] = -1, Be = Be + 1 | 0);
                    } while (Ye < I);
                return Be === 0 ? null : new xt(Ne, ze, Be);
            };
            var fl;
            function xu(f, m, w, x) { this.width_1 = f, this.height_1 = m, this.rgba_1 = w, this.scale_1 = x; }
            function be(f, m, w) {
                var x = new Int32Array(a(m + 1 | 0, 2)), I = 0;
                if (I < m)
                    do {
                        var A = I;
                        I = I + 1 | 0;
                        var C = A * f, O = Math.floor(C), T = Y(Rt(O), 0, w - 1 | 0), L = (A + 1 | 0) * f, U = Math.ceil(L), H = Y(Rt(U), T + 1 | 0, w);
                        x[a(A, 2)] = T, x[a(A, 2) + 1 | 0] = H;
                    } while (I < m);
                return x;
            }
            function Ts() { this.REFERENCE_SIDE_1 = 2048, this.MIN_REDUCTION_1 = 1.05, this.MAX_DETAIL_1 = 4, this.MAX_WORKING_PIXELS_1 = 1048576; }
            s(Ts).reduce_harxjw_k$ = function (f, m, w, x) {
                if (!qt(x) || x < 1.05 || f <= 0 || m <= 0)
                    return null;
                var I = x, A = f / I, C = Math.ceil(A), O = Rt(C), T = Math.max(1, O), L = m / I, U = Math.ceil(L), H = Rt(U), G = Math.max(1, H), D = be(I, T, f), Z = be(I, G, m), V = new Int8Array(a(T, m)), te = 0;
                if (te < m)
                    do {
                        var ee = te;
                        te = te + 1 | 0;
                        var K = a(ee, f), re = 0;
                        if (re < T)
                            do {
                                var se = re;
                                re = re + 1 | 0;
                                var ue = 0, ie = D[a(se, 2)], le = D[a(se, 2) + 1 | 0];
                                if (ie < le)
                                    e: do {
                                        var de = ie;
                                        ie = ie + 1 | 0;
                                        var fe = w[a(K + de | 0, 4) + 3 | 0] & 255;
                                        if (fe > ue && (ue = fe, ue === 255))
                                            break e;
                                    } while (ie < le);
                                V[a(ee, T) + se | 0] = p(ue);
                            } while (re < T);
                    } while (te < m);
                var ye = new Int8Array(a(a(T, G), 4)), me = 0;
                if (me < G)
                    do {
                        var $e = me;
                        me = me + 1 | 0;
                        var xe = Z[a($e, 2)], Ie = Z[a($e, 2) + 1 | 0], Ee = 0;
                        if (Ee < T)
                            do {
                                var Ce = Ee;
                                Ee = Ee + 1 | 0;
                                var Se = 0, Me = xe;
                                if (Me < Ie)
                                    e: do {
                                        var ze = Me;
                                        Me = Me + 1 | 0;
                                        var Ne = V[a(ze, T) + Ce | 0] & 255;
                                        if (Ne > Se && (Se = Ne, Se === 255))
                                            break e;
                                    } while (Me < Ie);
                                ye[a(a($e, T) + Ce | 0, 4) + 3 | 0] = p(Se);
                            } while (Ee < T);
                    } while (me < G);
                return new xu(T, G, ye, I);
            };
            var ah;
            function bu(f, m, w, x) { return (m[x] + x * x - (m[w] + w * w)) / (2 * (x - w | 0)); }
            function Fs() { ih = this, this.range_1 = Is(0, 64), this.INF_1 = 536870911; }
            s(Fs).radius_skxq5c_k$ = function (f, m) { return !qt(f) || f <= 0 ? 0 : nu(f, this.range_1.get_endInclusive_r07xpi_k$()) * m / 2; }, s(Fs).close_kdh6em_k$ = function (f, m, w, x) {
                if (!(x >= .5) || f <= 0 || m <= 0)
                    return !1;
                var I = Math.ceil(x), A = Rt(I) + 1 | 0, C = f + a(A, 2) | 0, O = m + a(A, 2) | 0, T = xs(a(C, O)), L = !1, U = 0;
                if (U < m)
                    do {
                        var H = U;
                        U = U + 1 | 0;
                        var G = a(H + A | 0, C) + A | 0, D = 0;
                        if (D < f)
                            do {
                                var Z = D;
                                D = D + 1 | 0, w[a(a(H, f) + Z | 0, 4) + 3 | 0] !== 0 && (T[G + Z | 0] = !0, L = !0);
                            } while (D < f);
                    } while (U < m);
                if (!L)
                    return !1;
                for (var V = x * x, te = this.squaredDistance_tnqrzu_k$(C, O, T), ee = 0, K = a(C, O), re = xs(K); ee < K;) {
                    var se = ee;
                    re[se] = te[se] > V, ee = ee + 1 | 0;
                }
                var ue = re, ie = this.squaredDistance_tnqrzu_k$(C, O, ue), le = !1, de = 0;
                if (de < m)
                    do {
                        var fe = de;
                        de = de + 1 | 0;
                        var ye = a(fe + A | 0, C) + A | 0, me = 0;
                        if (me < f)
                            do {
                                var $e = me;
                                me = me + 1 | 0;
                                var xe = a(a(fe, f) + $e | 0, 4) + 3 | 0;
                                w[xe] === 0 && ie[ye + $e | 0] > V && (w[xe] = -1, le = !0);
                            } while (me < f);
                    } while (de < m);
                return le;
            }, s(Fs).squaredDistance_tnqrzu_k$ = function (f, m, w) {
                var x = new Int32Array(a(f, m)), I = 0;
                if (I < f)
                    do {
                        var A = I;
                        I = I + 1 | 0;
                        var C = -1, O = 0;
                        if (O < m)
                            do {
                                var T = O;
                                O = O + 1 | 0;
                                var L = a(T, f) + A | 0;
                                w[L] && (C = T), x[L] = C < 0 ? 536870911 : T - C | 0;
                            } while (O < m);
                        C = -1;
                        var U = m - 1 | 0;
                        if (0 <= U)
                            do {
                                var H = U;
                                U = U + -1 | 0;
                                var G = a(H, f) + A | 0;
                                w[G] && (C = H), C >= 0 && (C - H | 0) < x[G] && (x[G] = C - H | 0);
                            } while (0 <= U);
                        var D = 0;
                        if (D < m)
                            do {
                                var Z = D;
                                D = D + 1 | 0;
                                var V = a(Z, f) + A | 0, te = x[V];
                                x[V] = te >= 536870911 ? 536870911 : a(te, te);
                            } while (D < m);
                    } while (I < f);
                var ee = new Int32Array(f), K = new Int32Array(f), re = new Float64Array(f + 1 | 0), se = 0;
                if (se < m)
                    e: do {
                        var ue = se;
                        se = se + 1 | 0;
                        var ie = a(ue, f), le = 0;
                        if (le < f)
                            do {
                                var de = le;
                                le = le + 1 | 0, ee[de] = x[ie + de | 0];
                            } while (le < f);
                        var fe = -1, ye = 0;
                        if (ye < f)
                            t: do {
                                var me = ye;
                                if (ye = ye + 1 | 0, ee[me] >= 536870911)
                                    continue t;
                                if (fe < 0) {
                                    fe = 0, K[0] = me, re[0] = -1 / 0, re[1] = 1 / 0;
                                    continue t;
                                }
                                var $e = bu(this, ee, K[fe], me);
                                r: for (; $e <= re[fe];) {
                                    if (fe = fe - 1 | 0, fe < 0)
                                        break r;
                                    $e = bu(this, ee, K[fe], me);
                                }
                                fe < 0 ? (fe = 0, K[0] = me, re[0] = -1 / 0) : (fe = fe + 1 | 0, K[fe] = me, re[fe] = $e), re[fe + 1 | 0] = 1 / 0;
                            } while (ye < f);
                        if (fe < 0)
                            continue e;
                        var xe = 0, Ie = 0;
                        if (Ie < f)
                            do {
                                var Ee = Ie;
                                for (Ie = Ie + 1 | 0; re[xe + 1 | 0] < Ee;)
                                    xe = xe + 1 | 0;
                                var Ce = Ee - K[xe] | 0, Se = ie + Ee | 0, Me = a(Ce, Ce) + ee[K[xe]] | 0, ze = Math.max(0, Me);
                                x[Se] = bs(ze, 536870911);
                            } while (Ie < f);
                    } while (se < m);
                return x;
            };
            var ih;
            function bo() { return ih == null && new Fs, ih; }
            var Iu, Eu, Io, Mu, sh;
            function ac() { return [ca(), Nu(), zu(), Ou(), Su()]; }
            function ic() { return oh == null && (oh = al(ac())), oh; }
            var Au;
            function Eo() {
                if (Au)
                    return c;
                Au = !0, Iu = new Ps("GRADED_POISSON", 0), Eu = new Ps("ADAPTIVE_QUADTREE", 1), Io = new Ps("SIMPLE_TRIANGLES", 2), Mu = new Ps("TRIANGLE_FRACTAL", 3), sh = new Ps("CONTOUR_PAVING", 4);
            }
            var oh;
            function Ps(f, m) { Xi.call(this, f, m); }
            var cl, ea, lh;
            function sc() { return [Mo(), hh(), qu()]; }
            function oc() { return dl == null && (dl = al(sc())), dl; }
            var Ru;
            function Ji() {
                if (Ru)
                    return c;
                Ru = !0, cl = new _l("SINGLE", 0), ea = new _l("DOUBLE", 1), lh = new _l("TRIPLE", 2);
            }
            var dl;
            function _l(f, m) { Xi.call(this, f, m); }
            function lr() { }
            function Zi(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? .45 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.jitter_1 = w; }
            s(Zi).toString = function () { return "PoissonFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", jitter=" + this.jitter_1 + ")"; }, s(Zi).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + Qn(this.jitter_1) | 0, f; }, s(Zi).equals = function (f) { return this === f ? !0 : !(!(f instanceof Zi) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || !ne(this.jitter_1, f.jitter_1)); };
            function ju() { }
            function Ca(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? 0 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.angle_1 = w; }
            s(Ca).toString = function () { return "LatticeFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", angle=" + this.angle_1 + ")"; }, s(Ca).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + Qn(this.angle_1) | 0, f; }, s(Ca).equals = function (f) { return this === f ? !0 : !(!(f instanceof Ca) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || !ne(this.angle_1, f.angle_1)); };
            function Cu() { }
            function hi(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? 12 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.maxRows_1 = w; }
            s(hi).toString = function () { return "PavingFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", maxRows=" + this.maxRows_1 + ")"; }, s(hi).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + this.maxRows_1 | 0, f; }, s(hi).equals = function (f) { return this === f ? !0 : !(!(f instanceof hi) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || this.maxRows_1 !== f.maxRows_1); };
            function Xn() { ui = this, this.edgeRatio_1 = Is(1, 4), this.gradation_1 = Is(.25, 4), this.jitter_1 = Is(0, 1), this.angle_1 = Is(0, 90), this.maxRows_1 = au(0, 24); }
            var ui;
            function Ai() { return ui == null && new Xn, ui; }
            function ta() { }
            function Fn(f, m, w, x) { f = f === y ? new Zi : f, m = m === y ? new Ca : m, w = w === y ? new Ca(y, 2) : w, x = x === y ? new hi : x, this.poisson_1 = f, this.quadtree_1 = m, this.fractal_1 = w, this.paving_1 = x; }
            s(Fn).toString = function () { return "MeshFillParameters(poisson=" + this.poisson_1.toString() + ", quadtree=" + this.quadtree_1.toString() + ", fractal=" + this.fractal_1.toString() + ", paving=" + this.paving_1.toString() + ")"; }, s(Fn).hashCode = function () { var f = this.poisson_1.hashCode(); return f = a(f, 31) + this.quadtree_1.hashCode() | 0, f = a(f, 31) + this.fractal_1.hashCode() | 0, f = a(f, 31) + this.paving_1.hashCode() | 0, f; }, s(Fn).equals = function (f) { return this === f ? !0 : !(!(f instanceof Fn) || !this.poisson_1.equals(f.poisson_1) || !this.quadtree_1.equals(f.quadtree_1) || !this.fractal_1.equals(f.fractal_1) || !this.paving_1.equals(f.paving_1)); };
            function ca() { return Eo(), Iu; }
            function Nu() { return Eo(), Eu; }
            function zu() { return Eo(), Io; }
            function Ou() { return Eo(), Mu; }
            function Su() { return Eo(), sh; }
            function Mo() { return Ji(), cl; }
            function hh() { return Ji(), ea; }
            function qu() { return Ji(), lh; }
            function lc(f, m, w, x) {
                var I = m.length, A = m.slice(), C = w.slice(), O = 0;
                if (O < I)
                    e: do {
                        var T = O;
                        if (O = O + 1 | 0, !x[T])
                            continue e;
                        var L = ((T - 1 | 0) + I | 0) % I | 0, U = (T + 1 | 0) % I | 0, H = m[L] + m[T] * 2 + m[U], G = w[L] + w[T] * 2 + w[U], D = i(H, G);
                        D > 1e-9 && (A[T] = H / D, C[T] = G / D);
                    } while (O < I);
                var Z = A.length, V = A;
                iu(V, m, 0, 0, Z);
                var te = C.length, ee = C;
                iu(ee, w, 0, 0, te);
            }
            function Qi(f, m, w, x) {
                for (var I = ni(m), A = { _v: 0 }, C = W(Q(m, 10)), O = m.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                    for (var T = O.next_20eer_k$(), L = 0, U = T.get_size_woubt6_k$(), H = new Int32Array(U); L < U;) {
                        var G = L;
                        H[G] = A._v + G | 0, L = L + 1 | 0;
                    }
                    A._v = A._v + T.get_size_woubt6_k$() | 0, C.add_utx5q5_k$(H);
                }
                var D = C, Z = new Int32Array(I.get_size_woubt6_k$()), V = 0, te = m.get_size_woubt6_k$() - 1 | 0;
                if (V <= te)
                    do {
                        var ee = V;
                        V = V + 1 | 0;
                        var K = 0, re = D.get_c1px32_k$(ee).length - 1 | 0;
                        if (K <= re)
                            do {
                                var se = K;
                                K = K + 1 | 0, Z[D.get_c1px32_k$(ee)[se]] = a(se, 2) + (w[ee] ? 1 : 0) | 0;
                            } while (K <= re);
                    } while (V <= te);
                for (var ue = tl(), ie = f.stripTriangles_rmzodi_k$(D, w).iterator_jk1svi_k$(); ie.hasNext_bitz1p_k$();) {
                    var le = ie.next_20eer_k$(), de = I.get_c1px32_k$(le.a_1), fe = I.get_c1px32_k$(le.b_1), ye = I.get_c1px32_k$(le.c_1), me = Pr(de, fe), $e = Pr(fe, ye), xe = Pr(ye, de), Ie = Math.max($e, xe), Ee = Math.max(me, Ie), Ce = $r(de, fe, ye), Se = Ee * x;
                    if (Ce <= Math.max(1e-8, Se)) {
                        var Me = Z[le.a_1];
                        ue.add_utx5q5_k$(Me);
                        var ze = Z[le.b_1];
                        ue.add_utx5q5_k$(ze);
                        var Ne = Z[le.c_1];
                        ue.add_utx5q5_k$(Ne);
                    }
                }
                return ue;
            }
            function Tu(f, m) {
                for (var w = xs(f), x = m.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var I = x.next_20eer_k$(), A = -3;
                    if (A <= 3)
                        do {
                            var C = A;
                            A = A + 1 | 0, w[(((I + C | 0) % f | 0) + f | 0) % f | 0] = !0;
                        } while (A <= 3);
                }
                return w;
            }
            function an() { this.THICKNESS_SHARE_1 = .45, this.WIDTH_SLOPE_1 = .4, this.FOLD_ITERATIONS_1 = 16, this.FOLD_REACH_1 = 3, this.FOLD_SHRINK_1 = .75, this.SLIVER_RATIO_1 = .2, this.FOLD_RATIO_1 = 1e-4, this.MIN_OUTWARD_1 = 2, this.MIN_OUTWARD_SHARE_1 = .3, this.NARROW_SCALE_1 = .35, this.NARROW_FRACTION_1 = .3; }
            s(an).interleave_sjs30i_k$ = function (f) {
                var m = Re(f), w = ae(), x = m.first_1, I = m.last_1;
                if (x <= I)
                    do {
                        var A = x;
                        x = x + 1 | 0;
                        var C = A, O = kr([f.get_c1px32_k$(C), ar(Gr(f.get_c1px32_k$(C), f.get_c1px32_k$((C + 1 | 0) % f.get_size_woubt6_k$() | 0), .5))]);
                        Wt(w, O);
                    } while (A !== I);
                return w;
            }, s(an).orientInterleaved_y4fxqo_k$ = function (f, m) {
                if (ci(f) > 0 === m) {
                    for (var w = W(Q(f, 10)), x = f.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                        var I = x.next_20eer_k$(), A = ar(I);
                        w.add_utx5q5_k$(A);
                    }
                    return w;
                }
                for (var C = Bl(f), O = il($s(C, 1), Sn(C)), T = W(Q(O, 10)), L = O.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var U = L.next_20eer_k$(), H = ar(U);
                    T.add_utx5q5_k$(H);
                }
                return T;
            }, s(an).stations_q0n09y_k$ = function (f) {
                for (var m = ae(), w = 0, x = f.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var I = x.next_20eer_k$(), A = w;
                    w = A + 1 | 0, (De(A) % 2 | 0) === 0 && m.add_utx5q5_k$(I);
                }
                return m;
            }, s(an).rowOffsets_c7y14t_k$ = function (f, m) {
                var w;
                switch (f.ordinal_1) {
                    case 0:
                        w = new Float64Array([0]);
                        break;
                    case 1:
                        w = new Float64Array([-m * .5, m * .5]);
                        break;
                    case 2:
                        w = new Float64Array([-m, 0, m]);
                        break;
                    default:
                        Nt();
                        break;
                }
                return w;
            }, s(an).rowStaggered_et5rm9_k$ = function (f) {
                var m;
                switch (f.ordinal_1) {
                    case 0:
                        m = sl([!1]);
                        break;
                    case 1:
                        m = sl([!1, !0]);
                        break;
                    case 2:
                        m = sl([!1, !0, !1]);
                        break;
                    default:
                        Nt();
                        break;
                }
                return m;
            }, s(an).build_hz8kn9_k$ = function (f, m, w, x) {
                var I;
                if (m.equals(Mo()) || w <= .001)
                    I = !0;
                else {
                    var A;
                    e: {
                        var C;
                        if (Qe(f, vt) ? C = f.isEmpty_y1axqb_k$() : C = !1, C) {
                            A = !1;
                            break e;
                        }
                        for (var O = f.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                            var T = O.next_20eer_k$();
                            if (T.get_size_woubt6_k$() < 6 || (T.get_size_woubt6_k$() % 2 | 0) !== 0) {
                                A = !0;
                                break e;
                            }
                        }
                        A = !1;
                    }
                    I = A;
                }
                if (I)
                    return null;
                for (var L = this.rowOffsets_c7y14t_k$(m, w), U = this.rowStaggered_et5rm9_k$(m), H = -Es(L), G = Ll(L), D = new _i(f, w), Z = x.isEmpty_y1axqb_k$() ? null : new _i(x, w), V = ae(), te = f.iterator_jk1svi_k$(); te.hasNext_bitz1p_k$();) {
                    for (var ee = te.next_20eer_k$(), K = ee.get_size_woubt6_k$(), re = this.smoothedNormals$default_5qrp5l_k$(ee), se = re.component1_7eebsc_k$(), ue = re.component2_7eebsb_k$(), ie = 0, le = new Float64Array(K); ie < K;) {
                        var de = ie;
                        le[de] = tr(ee.get_c1px32_k$(de), ee.get_c1px32_k$((de + 1 | 0) % K | 0)), ie = ie + 1 | 0;
                    }
                    for (var fe = le, ye = new Float64Array(K), me = new Float64Array(K), $e = ai(fe).get_c1px32_k$(K / 2 | 0) * 2, xe = .3 * $e, Ie = Math.max(2, xe), Ee = Math.min(H, Ie), Ce = 0, Se = new Float64Array(K); Ce < K;)
                        Se[Ce] = 1, Ce = Ce + 1 | 0;
                    var Me = Se, ze = new Float64Array(K), Ne = null, Be = null, Ye = (H + G) / .45 * 1.01 + 1e-6, Te = 0;
                    if (Te <= 16)
                        e: do {
                            var Xe = Te;
                            Te = Te + 1 | 0;
                            var Pe = 0;
                            if (Pe < K)
                                do {
                                    var He = Pe;
                                    Pe = Pe + 1 | 0;
                                    var ut = ee.get_c1px32_k$(He);
                                    ye[He] = .45 * D.rayDistance_wtp2i6_k$(ut, se[He], ue[He], Ye);
                                    var We = .45 * D.rayDistance_wtp2i6_k$(ut, -se[He], -ue[He], Ye);
                                    if (Z != null) {
                                        var Ge = We, Fe = .45 * Z.rayDistance_wtp2i6_k$(ut, -se[He], -ue[He], Ye);
                                        We = Math.min(Ge, Fe);
                                    }
                                    me[He] = We;
                                } while (Pe < K);
                            for (var Ve = 0, et = new Float64Array(K); Ve < K;) {
                                var pt = Ve, st = me[pt], ot = Math.min(H, st);
                                et[pt] = Math.max(ot, Ee) * Me[pt], Ve = Ve + 1 | 0;
                            }
                            var it = et;
                            this.minSmooth_pw27yc_k$(it, fe, .4);
                            for (var tt = 0, nt = new Float64Array(K); tt < K;) {
                                var Ue = tt, rt = it[Ue] - me[Ue];
                                nt[Ue] = Math.max(0, rt), tt = tt + 1 | 0;
                            }
                            var ct = nt, gt = ct.slice();
                            this.maxSmooth_lfr7y_k$(ct, fe, .4);
                            var lt = 0;
                            if (lt < K)
                                do {
                                    var wt = lt;
                                    lt = lt + 1 | 0;
                                    var Mt = gt[wt], yt = ct[wt], bt = ye[wt] - G, ft = Math.max(0, bt), Ft = Math.min(yt, ft);
                                    ct[wt] = Math.max(Mt, Ft);
                                } while (lt < K);
                            for (var At = 0, jt = new Float64Array(K); At < K;) {
                                var It = At, Ct = (ye[It] - ct[It]) / G, zt = Math.min(1, Ct);
                                jt[It] = _r(zt, 0) * Me[It], At = At + 1 | 0;
                            }
                            ze = jt, this.minSmooth_pw27yc_k$(ze, fe, .4 / G);
                            var Xt = su(L), Bt = W(Q(Xt, 10)), Ht = Xt.first_1, ht = Xt.last_1;
                            if (Ht <= ht)
                                do {
                                    var Vt = Ht;
                                    Ht = Ht + 1 | 0;
                                    var Yt = Vt, Qt = U[Yt] ? 1 : 0, Ot = K / 2 | 0, mr = W(Ot), Et = 0;
                                    if (Et < Ot)
                                        do {
                                            var ur = Et;
                                            Et = Et + 1 | 0;
                                            var Tt = a(ur, 2) + Qt | 0, Gt = L[Yt] < 0 ? L[Yt] / H * it[Tt] : L[Yt] * ze[Tt], vr = ct[Tt] + Gt, ir = ar(new Zt(ee.get_c1px32_k$(Tt).x_1 + se[Tt] * vr, ee.get_c1px32_k$(Tt).y_1 + ue[Tt] * vr));
                                            mr.add_utx5q5_k$(ir);
                                        } while (Et < Ot);
                                    Bt.add_utx5q5_k$(mr);
                                } while (Vt !== ht);
                            var sr = Bt, gr = Qi(this, sr, U, .2);
                            if (gr.isEmpty_y1axqb_k$()) {
                                Ne = sr;
                                break e;
                            }
                            var rr = Qi(this, sr, U, 1e-4);
                            rr.isEmpty_y1axqb_k$() && (Be = sr);
                            var br = Tu(K, gr), Ir = 0;
                            if (Ir < 2)
                                do
                                    Ir = Ir + 1 | 0, lc(Un, se, ue, br);
                                while (Ir < 2);
                            var Ar;
                            if ((Xe % 2 | 0) === 1 ? Ar = !rr.isEmpty_y1axqb_k$() : Ar = !1, Ar) {
                                var Xr = Tu(K, rr), Sr = 0;
                                if (Sr < K)
                                    do {
                                        var Er = Sr;
                                        Sr = Sr + 1 | 0, Xr[Er] && (Me[Er] = Me[Er] * .75);
                                    } while (Sr < K);
                            }
                        } while (Te <= 16);
                    var qr = Ne;
                    if (Ne = qr ?? Be, Ne == null)
                        return null;
                    for (var Nr = 0, Ur = ze, zr = 0, Wr = Ur.length; zr < Wr;) {
                        var Lr = Ur[zr];
                        zr = zr + 1 | 0, Lr < .35 && (Nr = Nr + 1 | 0);
                    }
                    if (Nr > K * .3)
                        return null;
                    var Jr = Ne;
                    V.add_utx5q5_k$(Jr);
                }
                var Rr = 0, jn = L.length - 1 | 0;
                if (Rr <= jn)
                    do {
                        var Vr = Rr;
                        Rr = Rr + 1 | 0;
                        for (var Dr = W(Q(V, 10)), Kr = V.iterator_jk1svi_k$(); Kr.hasNext_bitz1p_k$();) {
                            var on = Kr.next_20eer_k$(), en = on.get_c1px32_k$(Vr);
                            Dr.add_utx5q5_k$(en);
                        }
                        if (!Ri(Dr))
                            return null;
                    } while (Rr <= jn);
                return V;
            }, s(an).stripTriangles_rmzodi_k$ = function (f, m) {
                var w = ae(), x = 0, I = Dt(f);
                if (x < I)
                    do {
                        var A = x;
                        x = x + 1 | 0;
                        for (var C = f.get_c1px32_k$(A + 1 | 0).length, O = 0, T = new Int32Array(C); O < C;) {
                            var L = O;
                            T[L] = m[A] ? ((L - 1 | 0) + C | 0) % C | 0 : L, O = O + 1 | 0;
                        }
                        var U = T, H = this.zipRows_5apa29_k$(f.get_c1px32_k$(A), f.get_c1px32_k$(A + 1 | 0), U);
                        Wt(w, H);
                    } while (x < I);
                return w;
            }, s(an).zipRows_5apa29_k$ = function (f, m, w) {
                var x = f.length, I = m.length, A = ae(), C = 0;
                if (C < I)
                    do {
                        var O = C;
                        C = C + 1 | 0;
                        var T = w[O], L = (((w[(O + 1 | 0) % I | 0] - T | 0) % x | 0) + x | 0) % x | 0;
                        L === 0 && (L = x);
                        var U = T + ((L + 1 | 0) / 2 | 0) | 0, H = T, G = T + L | 0;
                        if (H < G)
                            do {
                                var D = H;
                                H = H + 1 | 0;
                                var Z = D < U ? m[O] : m[(O + 1 | 0) % I | 0], V = new xr(f[D % x | 0], f[(D + 1 | 0) % x | 0], Z);
                                A.add_utx5q5_k$(V);
                            } while (H < G);
                        var te = new xr(f[U % x | 0], m[(O + 1 | 0) % I | 0], m[O]);
                        A.add_utx5q5_k$(te);
                    } while (C < I);
                return A;
            }, s(an).smoothedNormals_3j97ky_k$ = function (f, m) {
                var w = f.get_size_woubt6_k$(), x = { _v: new Float64Array(w) }, I = { _v: new Float64Array(w) }, A = 0;
                if (A < w)
                    do {
                        var C = A;
                        A = A + 1 | 0;
                        var O = f.get_c1px32_k$(((C - 1 | 0) + w | 0) % w | 0), T = f.get_c1px32_k$((C + 1 | 0) % w | 0), L = T.x_1 - O.x_1, U = T.y_1 - O.y_1, H = i(L, U), G = _r(H, 1e-8);
                        x._v[C] = (T.x_1 - O.x_1) / G, I._v[C] = (T.y_1 - O.y_1) / G;
                    } while (A < w);
                var D = 0;
                if (D < m)
                    do {
                        D = D + 1 | 0;
                        var Z = new Float64Array(w), V = new Float64Array(w), te = 0;
                        if (te < w)
                            do {
                                var ee = te;
                                te = te + 1 | 0;
                                var K = ((ee - 1 | 0) + w | 0) % w | 0, re = (ee + 1 | 0) % w | 0, se = x._v[K] + x._v[ee] * 2 + x._v[re], ue = I._v[K] + I._v[ee] * 2 + I._v[re], ie = i(se, ue);
                                ie < 1e-9 ? (Z[ee] = x._v[ee], V[ee] = I._v[ee]) : (Z[ee] = se / ie, V[ee] = ue / ie);
                            } while (te < w);
                        x._v = Z, I._v = V;
                    } while (D < m);
                for (var le = 0, de = new Float64Array(w); le < w;) {
                    var fe = le;
                    de[fe] = -I._v[fe], le = le + 1 | 0;
                }
                for (var ye = 0, me = new Float64Array(w); ye < w;) {
                    var $e = ye;
                    me[$e] = x._v[$e], ye = ye + 1 | 0;
                }
                return we(de, me);
            }, s(an).smoothedNormals$default_5qrp5l_k$ = function (f, m, w) { return m = m === y ? 2 : m, w === y ? this.smoothedNormals_3j97ky_k$(f, m) : w.smoothedNormals_3j97ky_k$.call(this, f, m); }, s(an).minSmooth_pw27yc_k$ = function (f, m, w) {
                var x = f.length, I = 0;
                if (I < 2)
                    do {
                        I = I + 1 | 0;
                        var A = 1;
                        if (A <= x)
                            do {
                                var C = A;
                                A = A + 1 | 0;
                                var O = C % x | 0, T = C - 1 | 0, L = f[O], U = f[T] + w * m[T];
                                f[O] = Math.min(L, U);
                            } while (C !== x);
                        var H = x - 1 | 0;
                        if (0 <= H)
                            do {
                                var G = H;
                                H = H + -1 | 0;
                                var D = (G + 1 | 0) % x | 0, Z = f[G], V = f[D] + w * m[G];
                                f[G] = Math.min(Z, V);
                            } while (0 <= H);
                    } while (I < 2);
            }, s(an).maxSmooth_lfr7y_k$ = function (f, m, w) {
                var x = f.length, I = 0;
                if (I < 2)
                    do {
                        I = I + 1 | 0;
                        var A = 1;
                        if (A <= x)
                            do {
                                var C = A;
                                A = A + 1 | 0;
                                var O = C % x | 0, T = C - 1 | 0, L = f[O], U = f[T] - w * m[T];
                                f[O] = Math.max(L, U);
                            } while (C !== x);
                        var H = x - 1 | 0;
                        if (0 <= H)
                            do {
                                var G = H;
                                H = H + -1 | 0;
                                var D = (G + 1 | 0) % x | 0, Z = f[G], V = f[D] - w * m[G];
                                f[G] = Math.max(Z, V);
                            } while (0 <= H);
                    } while (I < 2);
            };
            var Un;
            function Zt(f, m) { this.x_1 = f, this.y_1 = m; }
            s(Zt).toString = function () { return "Point(x=" + this.x_1 + ", y=" + this.y_1 + ")"; }, s(Zt).hashCode = function () { var f = Qn(this.x_1); return f = a(f, 31) + Qn(this.y_1) | 0, f; }, s(Zt).equals = function (f) { return this === f ? !0 : !(!(f instanceof Zt) || !ne(this.x_1, f.x_1) || !ne(this.y_1, f.y_1)); };
            function xr(f, m, w) { this.a_1 = f, this.b_1 = m, this.c_1 = w; }
            s(xr).toString = function () { return "Triangle(a=" + this.a_1 + ", b=" + this.b_1 + ", c=" + this.c_1 + ")"; }, s(xr).hashCode = function () { var f = this.a_1; return f = a(f, 31) + this.b_1 | 0, f = a(f, 31) + this.c_1 | 0, f; }, s(xr).equals = function (f) { return this === f ? !0 : !(!(f instanceof xr) || this.a_1 !== f.a_1 || this.b_1 !== f.b_1 || this.c_1 !== f.c_1); };
            function fi(f, m) { this.low_1 = f, this.high_1 = m; }
            s(fi).toString = function () { return "Edge(low=" + this.low_1 + ", high=" + this.high_1 + ")"; }, s(fi).hashCode = function () { var f = this.low_1; return f = a(f, 31) + this.high_1 | 0, f; }, s(fi).equals = function (f) { return this === f ? !0 : !(!(f instanceof fi) || this.low_1 !== f.low_1 || this.high_1 !== f.high_1); };
            function Ua(f, m) { this.points_1 = f, this.triangles_1 = m; }
            s(Ua).toString = function () { return "LocalMesh(points=" + v(this.points_1) + ", triangles=" + v(this.triangles_1) + ")"; }, s(Ua).hashCode = function () { var f = B(this.points_1); return f = a(f, 31) + B(this.triangles_1) | 0, f; }, s(Ua).equals = function (f) { return this === f ? !0 : !(!(f instanceof Ua) || !ne(this.points_1, f.points_1) || !ne(this.triangles_1, f.triangles_1)); };
            function ar(f) { return new Zt(f.x_1, f.y_1); }
            function pl(f, m) {
                for (var w = ci(f) > 0 === m ? f : Bl(f), x = W(Q(w, 10)), I = w.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var A = I.next_20eer_k$(), C = ar(A);
                    x.add_utx5q5_k$(C);
                }
                return x;
            }
            function Vi(f, m) {
                var w;
                if (ts(f, Sn(m))) {
                    var x = $s(m, 1), I;
                    e: {
                        var A;
                        if (Qe(x, vt) ? A = x.isEmpty_y1axqb_k$() : A = !1, A) {
                            I = !0;
                            break e;
                        }
                        for (var C = x.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                            var O = C.next_20eer_k$();
                            if (ts(f, O)) {
                                I = !1;
                                break e;
                            }
                        }
                        I = !0;
                    }
                    w = I;
                }
                else
                    w = !1;
                return w;
            }
            function ml(f, m) {
                if (f.isEmpty_y1axqb_k$() || m.isEmpty_y1axqb_k$())
                    return !1;
                var w = new es(m), x = Re(f), I;
                e: {
                    var A;
                    if (Qe(x, vt) ? A = x.isEmpty_y1axqb_k$() : A = !1, A) {
                        I = !1;
                        break e;
                    }
                    var C = x.first_1, O = x.last_1;
                    if (C <= O)
                        do {
                            var T = C;
                            C = C + 1 | 0;
                            var L = T, U = f.get_c1px32_k$(L), H = f.get_c1px32_k$((L + 1 | 0) % f.get_size_woubt6_k$() | 0), G = U.x_1, D = H.x_1, Z = Math.min(G, D), V = U.y_1, te = H.y_1, ee = Math.min(V, te), K = U.x_1, re = H.x_1, se = Math.max(K, re), ue = U.y_1, ie = H.y_1, le = Math.max(ue, ie), de;
                            t: {
                                var fe = w.columnOf_s8nawp_k$(Z - 1e-5), ye = w.columnOf_s8nawp_k$(se + 1e-5), me = w.rowOf_3xk8eb_k$(ee - 1e-5), $e = w.rowOf_3xk8eb_k$(le + 1e-5), xe = me;
                                if (xe <= $e)
                                    do {
                                        var Ie = xe;
                                        xe = xe + 1 | 0;
                                        var Ee = fe;
                                        if (Ee <= ye)
                                            do {
                                                var Ce = Ee;
                                                Ee = Ee + 1 | 0;
                                                for (var Se = w.bucket_1dg40o_k$(a(Ie, w.get_columnCount_s7j9ue_k$()) + Ce | 0), Me = 0, ze = Se.length; Me < ze;) {
                                                    var Ne = Se[Me];
                                                    Me = Me + 1 | 0;
                                                    var Be = m.get_c1px32_k$(Ne), Ye = m.get_c1px32_k$((Ne + 1 | 0) % m.get_size_woubt6_k$() | 0);
                                                    if (An(U, H, Be, Ye) || ji(U, Be, Ye) || ji(H, Be, Ye) || ji(Be, U, H) || ji(Ye, U, H)) {
                                                        de = !0;
                                                        break t;
                                                    }
                                                }
                                            } while (Ce !== ye);
                                    } while (Ie !== $e);
                                de = !1;
                            }
                            if (de) {
                                I = !0;
                                break e;
                            }
                        } while (T !== O);
                    I = !1;
                }
                return I;
            }
            function Ls(f, m) { var w = (m - f.minX_1) / f.cell_1, x = Math.floor(w); return Y(Rt(x), 0, f.columns_1 - 1 | 0); }
            function Ds(f, m) { var w = (m - f.minY_1) / f.cell_1, x = Math.floor(w); return Y(Rt(x), 0, f.rows_1 - 1 | 0); }
            function uh() { this.SLACK_1 = 1e-5; }
            function es(f) {
                this.loop_1 = f;
                var m = 1 / 0, w = 1 / 0, x = -1 / 0, I = -1 / 0, A = 0, C = 0, O = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (C <= O)
                    do {
                        var T = C;
                        C = C + 1 | 0;
                        var L = this.loop_1.get_c1px32_k$(T), U = m, H = L.x_1;
                        m = Math.min(U, H);
                        var G = w, D = L.y_1;
                        w = Math.min(G, D);
                        var Z = x, V = L.x_1;
                        x = Math.max(Z, V);
                        var te = I, ee = L.y_1;
                        I = Math.max(te, ee), A = A + tr(L, this.loop_1.get_c1px32_k$((T + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0));
                    } while (C <= O);
                this.minX_1 = m - 1e-5, this.minY_1 = w - 1e-5;
                var K = x - m, re = I - w, se = Math.max(K, re) + 1e-5 * 2, ue = this, ie = A / ve(this.loop_1.get_size_woubt6_k$(), 1) * 2, le = se / 64, de = Math.max(ie, le);
                ue.cell_1 = _r(de, .001);
                var fe = this, ye = (x + 1e-5 - this.minX_1) / this.cell_1, me = Math.floor(ye);
                fe.columns_1 = Y(Rt(me) + 1 | 0, 1, 65);
                var $e = this, xe = (I + 1e-5 - this.minY_1) / this.cell_1, Ie = Math.floor(xe);
                $e.rows_1 = Y(Rt(Ie) + 1 | 0, 1, 65);
                var Ee = new Int32Array(a(this.columns_1, this.rows_1)), Ce = 0, Se = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (Ce <= Se)
                    do {
                        var Me = Ce;
                        Ce = Ce + 1 | 0;
                        var ze = this.loop_1.get_c1px32_k$(Me), Ne = this.loop_1.get_c1px32_k$((Me + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Be = ze.x_1, Ye = Ne.x_1, Te = Math.min(Be, Ye), Xe = Ls(this, Te - 1e-5), Pe = ze.x_1, He = Ne.x_1, ut = Math.max(Pe, He), We = Ls(this, ut + 1e-5), Ge = ze.y_1, Fe = Ne.y_1, Ve = Math.min(Ge, Fe), et = Ds(this, Ve - 1e-5), pt = ze.y_1, st = Ne.y_1, ot = Math.max(pt, st), it = Ds(this, ot + 1e-5), tt = et;
                        if (tt <= it)
                            do {
                                var nt = tt;
                                tt = tt + 1 | 0;
                                var Ue = Xe;
                                if (Ue <= We)
                                    do {
                                        var rt = Ue;
                                        Ue = Ue + 1 | 0;
                                        var ct = a(nt, this.columns_1) + rt | 0;
                                        Ee[ct] = Ee[ct] + 1 | 0;
                                    } while (rt !== We);
                            } while (nt !== it);
                    } while (Ce <= Se);
                for (var gt = 0, lt = Ee.length, wt = Array(lt); gt < lt;) {
                    var Mt = gt;
                    wt[Mt] = new Int32Array(Ee[Mt]), gt = gt + 1 | 0;
                }
                var yt = wt, bt = new Int32Array(Ee.length), ft = 0, Ft = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (ft <= Ft)
                    do {
                        var At = ft;
                        ft = ft + 1 | 0;
                        var jt = this.loop_1.get_c1px32_k$(At), It = this.loop_1.get_c1px32_k$((At + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Ct = jt.x_1, zt = It.x_1, Xt = Math.min(Ct, zt), Bt = Ls(this, Xt - 1e-5), Ht = jt.x_1, ht = It.x_1, Vt = Math.max(Ht, ht), Yt = Ls(this, Vt + 1e-5), Qt = jt.y_1, Ot = It.y_1, mr = Math.min(Qt, Ot), Et = Ds(this, mr - 1e-5), ur = jt.y_1, Tt = It.y_1, Gt = Math.max(ur, Tt), vr = Ds(this, Gt + 1e-5), ir = Et;
                        if (ir <= vr)
                            do {
                                var sr = ir;
                                ir = ir + 1 | 0;
                                var gr = Bt;
                                if (gr <= Yt)
                                    do {
                                        var rr = gr;
                                        gr = gr + 1 | 0;
                                        var br = a(sr, this.columns_1) + rr | 0, Ir = yt[br], Ar = bt[br];
                                        bt[br] = Ar + 1 | 0, Ir[Ar] = At;
                                    } while (rr !== Yt);
                            } while (sr !== vr);
                    } while (ft <= Ft);
                this.buckets_1 = yt;
            }
            s(es).get_columnCount_s7j9ue_k$ = function () { return this.columns_1; }, s(es).columnOf_s8nawp_k$ = function (f) { return Ls(this, f); }, s(es).rowOf_3xk8eb_k$ = function (f) { return Ds(this, f); }, s(es).bucket_1dg40o_k$ = function (f) { return this.buckets_1[f]; };
            function Ri(f) {
                var m;
                if (f.isEmpty_y1axqb_k$())
                    m = !0;
                else {
                    var w;
                    e: {
                        var x;
                        if (Qe(f, vt) ? x = f.isEmpty_y1axqb_k$() : x = !1, x) {
                            w = !1;
                            break e;
                        }
                        for (var I = f.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                            var A = I.next_20eer_k$(), C, O;
                            if (A.get_size_woubt6_k$() < 3)
                                O = !0;
                            else {
                                var T = ci(A);
                                O = Math.abs(T) < 1e-6;
                            }
                            if (O ? C = !0 : C = ch(A), C) {
                                w = !0;
                                break e;
                            }
                        }
                        w = !1;
                    }
                    m = w;
                }
                if (m)
                    return !1;
                var L = 0, U = f.get_size_woubt6_k$() - 1 | 0;
                if (L <= U)
                    do {
                        var H = L;
                        L = L + 1 | 0;
                        var G = 0;
                        if (G < H)
                            do {
                                var D = G;
                                if (G = G + 1 | 0, ml(f.get_c1px32_k$(H), f.get_c1px32_k$(D)) || D === 0 && !ts(f.get_c1px32_k$(H).get_c1px32_k$(0), f.get_c1px32_k$(0)) || D > 0 && (ts(f.get_c1px32_k$(H).get_c1px32_k$(0), f.get_c1px32_k$(D)) || ts(f.get_c1px32_k$(D).get_c1px32_k$(0), f.get_c1px32_k$(H))))
                                    return !1;
                            } while (G < H);
                    } while (L <= U);
                return !0;
            }
            function ts(f, m) {
                for (var w = !1, x = ha(m), I = m.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var A = I.next_20eer_k$();
                    if (A.y_1 > f.y_1 != x.y_1 > f.y_1) {
                        var C = (x.x_1 - A.x_1) * (f.y_1 - A.y_1) / (x.y_1 - A.y_1) + A.x_1;
                        f.x_1 < C && (w = !w);
                    }
                    x = A;
                }
                return w;
            }
            function fh(f, m, w, x) { var I = $r(m, w, f), A = $r(w, x, f), C = $r(x, m, f), O = I < -1e-8 || A < -1e-8 || C < -1e-8, T = I > 1e-8 || A > 1e-8 || C > 1e-8; return !(O && T); }
            function ji(f, m, w) {
                var x = _r(tr(m, w), 1e-8), I = $r(m, w, f);
                if (Math.abs(I) / x > 1e-7)
                    return !1;
                var A, C, O, T = m.x_1, L = w.x_1, U = Math.min(T, L);
                if (f.x_1 >= U - 1e-7) {
                    var H = m.x_1, G = w.x_1, D = Math.max(H, G);
                    O = f.x_1 <= D + 1e-7;
                }
                else
                    O = !1;
                if (O) {
                    var Z = m.y_1, V = w.y_1, te = Math.min(Z, V);
                    C = f.y_1 >= te - 1e-7;
                }
                else
                    C = !1;
                if (C) {
                    var ee = m.y_1, K = w.y_1, re = Math.max(ee, K);
                    A = f.y_1 <= re + 1e-7;
                }
                else
                    A = !1;
                return A;
            }
            function vl(f, m, w) { var x = w.x_1 - m.x_1, I = w.y_1 - m.y_1, A = x * x + I * I, C; A <= 1e-8 ? C = 0 : C = ((f.x_1 - m.x_1) * x + (f.y_1 - m.y_1) * I) / A; var O = pn(C, 0, 1), T = m.x_1 + x * O - f.x_1, L = m.y_1 + I * O - f.y_1; return T * T + L * L; }
            function Ci(f, m) {
                var w = 1 / 0, x = 0, I = m.get_size_woubt6_k$() - 1 | 0;
                if (x <= I)
                    do {
                        var A = x;
                        x = x + 1 | 0;
                        var C = w, O = vl(f, m.get_c1px32_k$(A), m.get_c1px32_k$((A + 1 | 0) % m.get_size_woubt6_k$() | 0));
                        w = Math.min(C, O);
                    } while (x <= I);
                return w;
            }
            function ch(f) {
                if (f.get_size_woubt6_k$() < 4)
                    return !1;
                var m = new es(f), w = 0, x = f.get_size_woubt6_k$() - 1 | 0;
                if (w <= x)
                    do {
                        var I = w;
                        w = w + 1 | 0;
                        var A = (I + 1 | 0) % f.get_size_woubt6_k$() | 0, C = f.get_c1px32_k$(I), O = f.get_c1px32_k$(A), T = C.x_1, L = O.x_1, U = Math.min(T, L), H = C.y_1, G = O.y_1, D = Math.min(H, G), Z = C.x_1, V = O.x_1, te = Math.max(Z, V), ee = C.y_1, K = O.y_1, re = Math.max(ee, K), se;
                        e: {
                            var ue = m.columnOf_s8nawp_k$(U - 1e-5), ie = m.columnOf_s8nawp_k$(te + 1e-5), le = m.rowOf_3xk8eb_k$(D - 1e-5), de = m.rowOf_3xk8eb_k$(re + 1e-5), fe = le;
                            if (fe <= de)
                                do {
                                    var ye = fe;
                                    fe = fe + 1 | 0;
                                    var me = ue;
                                    if (me <= ie)
                                        do {
                                            var $e = me;
                                            me = me + 1 | 0;
                                            for (var xe = m.bucket_1dg40o_k$(a(ye, m.get_columnCount_s7j9ue_k$()) + $e | 0), Ie = 0, Ee = xe.length; Ie < Ee;) {
                                                var Ce = xe[Ie];
                                                Ie = Ie + 1 | 0;
                                                var Se;
                                                t: {
                                                    if (Ce <= I) {
                                                        Se = !1;
                                                        break t;
                                                    }
                                                    var Me = (Ce + 1 | 0) % f.get_size_woubt6_k$() | 0;
                                                    if (A === Ce || Me === I) {
                                                        Se = !1;
                                                        break t;
                                                    }
                                                    if (I === 0 && Me === 0) {
                                                        Se = !1;
                                                        break t;
                                                    }
                                                    Se = An(f.get_c1px32_k$(I), f.get_c1px32_k$(A), f.get_c1px32_k$(Ce), f.get_c1px32_k$(Me));
                                                }
                                                if (Se) {
                                                    se = !0;
                                                    break e;
                                                }
                                            }
                                        } while ($e !== ie);
                                } while (ye !== de);
                            se = !1;
                        }
                        if (se)
                            return !0;
                    } while (w <= x);
                return !1;
            }
            function An(f, m, w, x) { var I = $r(f, m, w), A = $r(f, m, x), C = $r(w, x, f), O = $r(w, x, m); return I * A < -1e-8 && C * O < -1e-8; }
            function Wa(f, m, w, x, I) {
                var A = I.x_1 - x.x_1, C = I.y_1 - x.y_1, O = m * C - w * A;
                if (Math.abs(O) < 1e-12)
                    return 1 / 0;
                var T = x.x_1 - f.x_1, L = x.y_1 - f.y_1, U = (T * C - L * A) / O, H = (T * w - L * m) / O;
                return U > 1e-6 && H >= -1e-9 && H <= 1 + 1e-9 ? U : 1 / 0;
            }
            function Gr(f, m, w) { return new Zt(f.x_1 + (m.x_1 - f.x_1) * w, f.y_1 + (m.y_1 - f.y_1) * w); }
            function ci(f) {
                var m = 0, w = 0, x = f.get_size_woubt6_k$() - 1 | 0;
                if (w <= x)
                    do {
                        var I = w;
                        w = w + 1 | 0;
                        var A = (I + 1 | 0) % f.get_size_woubt6_k$() | 0;
                        m = m + (f.get_c1px32_k$(I).x_1 * f.get_c1px32_k$(A).y_1 - f.get_c1px32_k$(A).x_1 * f.get_c1px32_k$(I).y_1);
                    } while (w <= x);
                return m;
            }
            function Qr(f) { return kr([yn(f.a_1, f.b_1), yn(f.b_1, f.c_1), yn(f.c_1, f.a_1)]); }
            function di(f, m) { return f.a_1 !== m.low_1 && f.a_1 !== m.high_1 ? f.a_1 : f.b_1 !== m.low_1 && f.b_1 !== m.high_1 ? f.b_1 : f.c_1; }
            function yn(f, m) { var w = Math.min(f, m), x = Math.max(f, m); return new fi(w, x); }
            function tr(f, m) { var w = f.x_1 - m.x_1, x = f.y_1 - m.y_1; return i(w, x); }
            function Pr(f, m) { var w = f.x_1 - m.x_1, x = f.y_1 - m.y_1; return w * w + x * x; }
            function $r(f, m, w) { return (m.x_1 - f.x_1) * (w.y_1 - f.y_1) - (m.y_1 - f.y_1) * (w.x_1 - f.x_1); }
            function dh(f, m, w) { var x = tr(f, m), I = tr(m, w), A = tr(w, f), C = ph(I, x, A), O = ph(A, x, I), T = ph(x, I, A), L = Math.min(O, T); return Math.min(C, L); }
            function rs(f, m) { var w = (m - f.minX_1) / f.cell_1, x = Math.floor(w); return Y(Rt(x), 0, f.columns_1 - 1 | 0); }
            function Ao(f, m) { var w = (m - f.minY_1) / f.cell_1, x = Math.floor(w); return Y(Rt(x), 0, f.rows_1 - 1 | 0); }
            function _h(f, m, w, x, I, A) {
                var C = f.starts_1.get_c1px32_k$(A), O = f.ends_1.get_c1px32_k$(A);
                if (vl(m, C, O) < 1e-10)
                    return c;
                var T = w._v, L = Wa(m, x, I, C, O);
                w._v = Math.min(T, L);
            }
            function _i(f, m) {
                var w = this;
                w.starts_1 = ae();
                var x = this;
                x.ends_1 = ae();
                for (var I = f.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var A = I.next_20eer_k$(), C = 0, O = A.get_size_woubt6_k$() - 1 | 0;
                    if (C <= O)
                        do {
                            var T = C;
                            C = C + 1 | 0;
                            var L = this.starts_1, U = A.get_c1px32_k$(T);
                            L.add_utx5q5_k$(U);
                            var H = this.ends_1, G = A.get_c1px32_k$((T + 1 | 0) % A.get_size_woubt6_k$() | 0);
                            H.add_utx5q5_k$(G);
                        } while (C <= O);
                }
                var D = ni(f), Z = this, V;
                e: {
                    var te = D.iterator_jk1svi_k$();
                    if (!te.hasNext_bitz1p_k$()) {
                        V = null;
                        break e;
                    }
                    for (var ee = te.next_20eer_k$().x_1; te.hasNext_bitz1p_k$();) {
                        var K = te.next_20eer_k$().x_1, re = ee;
                        ee = Math.min(re, K);
                    }
                    V = ee;
                }
                var se = V;
                Z.minX_1 = se ?? 0;
                var ue = this, ie;
                e: {
                    var le = D.iterator_jk1svi_k$();
                    if (!le.hasNext_bitz1p_k$()) {
                        ie = null;
                        break e;
                    }
                    for (var de = le.next_20eer_k$().y_1; le.hasNext_bitz1p_k$();) {
                        var fe = le.next_20eer_k$().y_1, ye = de;
                        de = Math.min(ye, fe);
                    }
                    ie = de;
                }
                var me = ie;
                ue.minY_1 = me ?? 0;
                var $e;
                e: {
                    var xe = D.iterator_jk1svi_k$();
                    if (!xe.hasNext_bitz1p_k$()) {
                        $e = null;
                        break e;
                    }
                    for (var Ie = xe.next_20eer_k$().x_1; xe.hasNext_bitz1p_k$();) {
                        var Ee = xe.next_20eer_k$().x_1, Ce = Ie;
                        Ie = Math.max(Ce, Ee);
                    }
                    $e = Ie;
                }
                var Se = $e, Me = Se ?? 1, ze;
                e: {
                    var Ne = D.iterator_jk1svi_k$();
                    if (!Ne.hasNext_bitz1p_k$()) {
                        ze = null;
                        break e;
                    }
                    for (var Be = Ne.next_20eer_k$().y_1; Ne.hasNext_bitz1p_k$();) {
                        var Ye = Ne.next_20eer_k$().y_1, Te = Be;
                        Be = Math.max(Te, Ye);
                    }
                    ze = Be;
                }
                var Xe = ze, Pe = Xe ?? 1, He = Me - this.minX_1, ut = Pe - this.minY_1, We = Math.max(He, ut), Ge = _r(We, 1), Fe = this, Ve = Ge / 256, et = Math.max(m, Ve);
                Fe.cell_1 = _r(et, 1);
                var pt = this, st = (Me - this.minX_1) / this.cell_1, ot = Math.ceil(st);
                pt.columns_1 = ve(Rt(ot) + 1 | 0, 1);
                var it = this, tt = (Pe - this.minY_1) / this.cell_1, nt = Math.ceil(tt);
                it.rows_1 = ve(Rt(nt) + 1 | 0, 1);
                for (var Ue = 0, rt = a(this.columns_1, this.rows_1), ct = Array(rt); Ue < rt;)
                    ct[Ue] = ae(), Ue = Ue + 1 | 0;
                var gt = ct, lt = 0, wt = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                if (lt <= wt)
                    do {
                        var Mt = lt;
                        lt = lt + 1 | 0;
                        var yt = this.starts_1.get_c1px32_k$(Mt), bt = this.ends_1.get_c1px32_k$(Mt), ft = yt.x_1, Ft = bt.x_1, At = Math.min(ft, Ft), jt = rs(this, At), It = yt.x_1, Ct = bt.x_1, zt = Math.max(It, Ct), Xt = rs(this, zt), Bt = yt.y_1, Ht = bt.y_1, ht = Math.min(Bt, Ht), Vt = Ao(this, ht), Yt = yt.y_1, Qt = bt.y_1, Ot = Math.max(Yt, Qt), mr = Ao(this, Ot), Et = Vt;
                        if (Et <= mr)
                            do {
                                var ur = Et;
                                Et = Et + 1 | 0;
                                var Tt = jt;
                                if (Tt <= Xt)
                                    do {
                                        var Gt = Tt;
                                        Tt = Tt + 1 | 0, gt[a(ur, this.columns_1) + Gt | 0].add_utx5q5_k$(Mt);
                                    } while (Gt !== Xt);
                            } while (ur !== mr);
                    } while (lt <= wt);
                for (var vr = this, ir = 0, sr = gt.length, gr = Array(sr); ir < sr;) {
                    var rr = ir;
                    gr[rr] = Ia(gt[rr]), ir = ir + 1 | 0;
                }
                vr.buckets_1 = gr;
            }
            s(_i).distance_enor6e_k$ = function (f) {
                if (this.starts_1.isEmpty_y1axqb_k$())
                    return 1 / 0;
                var m = rs(this, f.x_1), w = Ao(this, f.y_1), x = this.minX_1 - f.x_1, I = f.x_1 - (this.minX_1 + this.columns_1 * this.cell_1), A = Math.max(x, I), C = this.minY_1 - f.y_1, O = f.y_1 - (this.minY_1 + this.rows_1 * this.cell_1), T = Math.max(C, O), L = Math.max(A, T), U = _r(L, 0), H = 1 / 0, G = this.columns_1, D = this.rows_1, Z = Math.max(G, D), V = 0;
                if (V <= Z)
                    e: do {
                        var te = V;
                        V = V + 1 | 0;
                        var ee;
                        if (H < 1 / 0) {
                            var K = H;
                            ee = Math.sqrt(K) <= U + ve(te - 1 | 0, 0) * this.cell_1;
                        }
                        else
                            ee = !1;
                        if (ee)
                            break e;
                        var re = w - te | 0, se = w + te | 0;
                        if (re <= se)
                            t: do {
                                var ue = re;
                                if (re = re + 1 | 0, ue < 0 || ue >= this.rows_1)
                                    continue t;
                                for (var ie = ue === (w - te | 0) || ue === (w + te | 0), le = m - te | 0; le <= (m + te | 0);) {
                                    if (0 <= le && le < this.columns_1)
                                        for (var de = this.buckets_1[a(ue, this.columns_1) + le | 0], fe = 0, ye = de.length; fe < ye;) {
                                            var me = de[fe];
                                            fe = fe + 1 | 0;
                                            var $e = H, xe = vl(f, this.starts_1.get_c1px32_k$(me), this.ends_1.get_c1px32_k$(me));
                                            H = Math.min($e, xe);
                                        }
                                    le = le + (ie || te === 0 ? 1 : a(2, te)) | 0;
                                }
                            } while (ue !== se);
                    } while (te !== Z);
                var Ie = H;
                return Math.sqrt(Ie);
            }, s(_i).rayDistance_wtp2i6_k$ = function (f, m, w, x) {
                var I = { _v: 1 / 0 };
                if (!ol(x)) {
                    var A = 0, C = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                    if (A <= C)
                        do {
                            var O = A;
                            A = A + 1 | 0, _h(this, f, I, m, w, O);
                        } while (A <= C);
                    return I._v;
                }
                if (this.starts_1.isEmpty_y1axqb_k$() || f.x_1 + x < this.minX_1 || f.y_1 + x < this.minY_1 || f.x_1 - x > this.minX_1 + this.columns_1 * this.cell_1 || f.y_1 - x > this.minY_1 + this.rows_1 * this.cell_1)
                    return I._v;
                var T = rs(this, f.x_1 - x), L = rs(this, f.x_1 + x), U = Ao(this, f.y_1 - x), H = Ao(this, f.y_1 + x), G = U;
                if (G <= H)
                    do {
                        var D = G;
                        G = G + 1 | 0;
                        var Z = T;
                        if (Z <= L)
                            do {
                                var V = Z;
                                Z = Z + 1 | 0;
                                for (var te = this.buckets_1[a(D, this.columns_1) + V | 0], ee = 0, K = te.length; ee < K;) {
                                    var re = te[ee];
                                    ee = ee + 1 | 0, _h(this, f, I, m, w, re);
                                }
                            } while (V !== L);
                    } while (D !== H);
                return I._v;
            };
            function ph(f, m, w) {
                if (m <= 1e-8 || w <= 1e-8)
                    return 0;
                var x = pn((m * m + w * w - f * f) / (2 * m * w), -1, 1);
                return Math.acos(x);
            }
            var da, mh, vh, gh;
            function wh() {
                if (gh)
                    return c;
                gh = !0, da = new Bs("QUADTREE", 0), mh = new Bs("TRIANGLE_FRACTAL", 1), vh = new Bs("CONTOUR_PAVING", 2);
            }
            function Bs(f, m) { Xi.call(this, f, m); }
            function Ni(f, m, w) { this.loops_1 = f, this.candidates_1 = m, this.spacing_1 = w; }
            function Hs(f, m, w, x) { this.points_1 = f, this.triangles_1 = m, this.regions_1 = w, this.interior_1 = x; }
            function yh(f, m, w, x) { w = w === y ? 0 : w, x = x === y ? 24 : x, this.edgeRatio_1 = f, this.gradation_1 = m, this.angle_1 = w, this.maxRows_1 = x; }
            function Ys(f, m, w, x, I) { this.loops_1 = f, this.fine_1 = m, this.first_1 = w, this.coarse_1 = x, this.gradation_1 = I, this.index_1 = new _i(this.loops_1, this.fine_1); }
            s(Ys).distance_enor6e_k$ = function (f) { return this.index_1.distance_enor6e_k$(f); }, s(Ys).inside_xxxi33_k$ = function (f) { return Vi(f, this.loops_1); }, s(Ys).target_nopobv_k$ = function (f) { return pn(this.first_1 + this.gradation_1 * f, this.first_1, this.coarse_1); };
            function ns(f, m, w, x) {
                for (var I = ae(), A = m.iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                    var C = A.next_20eer_k$(), O = Re(C), T = W(Q(O, 10)), L = O.first_1, U = O.last_1;
                    if (L <= U)
                        do {
                            var H = L;
                            L = L + 1 | 0;
                            var G = H, D = tr(C.get_c1px32_k$(G), C.get_c1px32_k$((G + 1 | 0) % C.get_size_woubt6_k$() | 0));
                            T.add_utx5q5_k$(D);
                        } while (H !== U);
                    var Z = T;
                    Wt(I, Z);
                }
                var V = u(I), te = _r(V.get_c1px32_k$(V.get_size_woubt6_k$() / 2 | 0), 2), ee = Math.max(w, te);
                return new Ys(m, te, pn(te * x.edgeRatio_1, te, ee), ee, x.gradation_1);
            }
            function Ka(f, m, w, x, I) {
                var A = ns(f, w, x, I), C;
                switch (m.ordinal_1) {
                    case 0:
                        C = as(f, A, Gs(f, A));
                        break;
                    case 1:
                        C = as(f, A, Fu(f, A));
                        break;
                    case 2:
                        C = $h(f, A, I);
                        break;
                    default:
                        Nt();
                        break;
                }
                return C;
            }
            function Ja(f, m, w, x) { this.a_1 = f, this.b_1 = m, this.c_1 = w, this.size_1 = x; }
            function Wn(f, m, w) { return Gi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function _a(f, m) { return R(ou(m, 32)); }
            function pa(f, m) { return R(m); }
            function kh(f, m) {
                var w = ni(m), x = w.iterator_jk1svi_k$();
                if (!x.hasNext_bitz1p_k$())
                    throw yr();
                for (var I = x.next_20eer_k$().x_1; x.hasNext_bitz1p_k$();) {
                    var A = x.next_20eer_k$().x_1, C = I;
                    I = Math.min(C, A);
                }
                var O = I, T = w.iterator_jk1svi_k$();
                if (!T.hasNext_bitz1p_k$())
                    throw yr();
                for (var L = T.next_20eer_k$().y_1; T.hasNext_bitz1p_k$();) {
                    var U = T.next_20eer_k$().y_1, H = L;
                    L = Math.min(H, U);
                }
                var G = L, D = w.iterator_jk1svi_k$();
                if (!D.hasNext_bitz1p_k$())
                    throw yr();
                for (var Z = D.next_20eer_k$().x_1; D.hasNext_bitz1p_k$();) {
                    var V = D.next_20eer_k$().x_1, te = Z;
                    Z = Math.max(te, V);
                }
                var ee = Z, K = w.iterator_jk1svi_k$();
                if (!K.hasNext_bitz1p_k$())
                    throw yr();
                for (var re = K.next_20eer_k$().y_1; K.hasNext_bitz1p_k$();) {
                    var se = K.next_20eer_k$().y_1, ue = re;
                    re = Math.max(ue, se);
                }
                var ie = re;
                return new Float64Array([O, G, ee, ie]);
            }
            function Ro(f, m, w, x, I, A, C) {
                if (A <= C * 1.0001)
                    return !1;
                var O = new Zt((w.x_1 + x.x_1 + I.x_1) / 3, (w.y_1 + x.y_1 + I.y_1) / 3), T = tr(O, w), L = tr(O, x), U = tr(O, I), H = Math.max(L, U), G = Math.max(T, H), D = m.distance_enor6e_k$(O), Z = m.inside_xxxi33_k$(O);
                if (!Z && D > G)
                    return !1;
                var V;
                if (Z) {
                    var te = D - G * .5;
                    V = Math.max(0, te);
                }
                else
                    V = 0;
                var ee = V;
                return A > m.target_nopobv_k$(ee) * 1.0001;
            }
            function zi(f, m, w) { this.apex_1 = f, this.left_1 = m, this.right_1 = w, this.leaf_1 = !0; }
            function Oi(f, m) { this.low_1 = f, this.high_1 = m; }
            s(Oi).toString = function () { return "LatticeEdge(low=" + this.low_1.toString() + ", high=" + this.high_1.toString() + ")"; }, s(Oi).hashCode = function () { var f = this.low_1.hashCode(); return f = a(f, 31) + this.high_1.hashCode() | 0, f; }, s(Oi).equals = function (f) { return this === f ? !0 : !(!(f instanceof Oi) || !q(this.low_1, f.low_1) || !q(this.high_1, f.high_1)); };
            function pi(f, m, w) { return xi(m, w) < 0 ? new Oi(m, w) : new Oi(w, m); }
            function Gs(f, m) {
                var w = kh(f, m.loops_1), x = w[0], I = w[1], A = w[2], C = w[3], O = m.coarse_1 / m.first_1, T = Math.log(O), L = T / Math.log(2), U = Math.floor(L), H = Rt(U), G = Math.max(0, H), D = bs(G, 10), Z = 1 << (D + 1 | 0), V = m.coarse_1 / Z, te = (A - x) / m.coarse_1, ee = Math.ceil(te), K = Rt(ee), re = Math.max(1, K), se = (C - I) / m.coarse_1, ue = Math.ceil(se), ie = Rt(ue), le = Math.max(1, ie), de = x - (re * m.coarse_1 - (A - x)) * .5, fe = I - (le * m.coarse_1 - (C - I)) * .5, ye = Lu(de, V, fe), me = Ga(), $e = ae(), xe = Hl(), Ie = 0;
                if (Ie < le)
                    do {
                        var Ee = Ie;
                        Ie = Ie + 1 | 0;
                        var Ce = 0;
                        if (Ce < re)
                            do {
                                var Se = Ce;
                                Ce = Ce + 1 | 0;
                                var Me = a(Se, Z), ze = a(Ee, Z), Ne = Wn(f, Me, ze), Be = Wn(f, Me + Z | 0, ze), Ye = Wn(f, Me + Z | 0, ze + Z | 0), Te = Wn(f, Me, ze + Z | 0);
                                ((Se + Ee | 0) % 2 | 0) === 0 ? (Xs($e, xe, me, new zi(Be, Ne, Ye)), Xs($e, xe, me, new zi(Te, Ye, Ne))) : (Xs($e, xe, me, new zi(Ne, Te, Be)), Xs($e, xe, me, new zi(Ye, Be, Te)));
                            } while (Ce < re);
                    } while (Ie < le);
                e: for (;;) {
                    if (xe.isEmpty_y1axqb_k$())
                        break e;
                    var Xe = xe.removeFirst_58pi0k_k$();
                    if (!Xe.leaf_1)
                        continue e;
                    var Pe = ye(Xe.apex_1);
                    Ro(f, m, Pe, ye(Xe.left_1), ye(Xe.right_1), tr(Pe, ye(Xe.left_1)), m.first_1) && No($e, me, xe, Xe);
                }
                for (var He = ae(), ut = $e.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$();
                    We.leaf_1 && He.add_utx5q5_k$(We);
                }
                for (var Ge = W(Q(He, 10)), Fe = He.iterator_jk1svi_k$(); Fe.hasNext_bitz1p_k$();) {
                    var Ve = Fe.next_20eer_k$(), et = new Ja(Ve.apex_1, Ve.left_1, Ve.right_1, tr(ye(Ve.apex_1), ye(Ve.left_1)));
                    Ge.add_utx5q5_k$(et);
                }
                var pt = Ge;
                return we(pt, ye);
            }
            function Si(f, m, w, x) { this.a_1 = f, this.b_1 = m, this.c_1 = w, this.size_1 = x; }
            function Fu(f, m) {
                var w = kh(f, m.loops_1), x = m.coarse_1 / m.first_1, I = Math.log(x), A = Math.log(2), C = Rt(lu(I / A)), O = Math.max(0, C), T = bs(O, 10), L = 1 << T, U = m.coarse_1 / L, H = m.coarse_1 * .8660254037844386, G = (w[3] - w[1]) / H, D = Math.ceil(G), Z = Rt(D), V = Math.max(1, Z), te = w[1] - (V * H - (w[3] - w[1])) * .5, ee = w[0], K = fc(ee, U, te), re = mo(), se = tl(), ue = Hl(), ie = w[2] - w[0], le = -1;
                if (le <= V)
                    do {
                        var de = le;
                        le = le + 1 | 0;
                        var fe = a(de, L), ye = (-fe | 0) * .5 / L, me = Math.floor(ye), $e = Rt(me) - 1 | 0, xe = (ie / U - fe * .5) / L, Ie = Math.ceil(xe), Ee = Rt(Ie) + 1 | 0, Ce = $e;
                        if (Ce <= Ee)
                            do {
                                var Se = Ce;
                                Ce = Ce + 1 | 0;
                                var Me = a(Se, L);
                                Us(se, ue, re, new Si(Wn(f, Me, fe), Wn(f, Me + L | 0, fe), Wn(f, Me, fe + L | 0), L)), Us(se, ue, re, new Si(Wn(f, Me + L | 0, fe), Wn(f, Me + L | 0, fe + L | 0), Wn(f, Me, fe + L | 0), L));
                            } while (Se !== Ee);
                    } while (de !== V);
                e: for (;;) {
                    var ze;
                    if (ue.isEmpty_y1axqb_k$() ? ze = !1 : ze = se.get_size_woubt6_k$() < 24e3, !ze)
                        break e;
                    var Ne = ue.removeFirst_58pi0k_k$();
                    if (!se.contains_aljjnj_k$(Ne) || Ne.size_1 < 2)
                        continue e;
                    Ro(f, m, K(Ne.a_1), K(Ne.b_1), K(Ne.c_1), Ne.size_1 * U, m.first_1 * 1.4142135623730951) && Hu(se, ue, re, Ne);
                }
                ue.clear_j9egeb_k$();
                do {
                    var Be = !1, Ye = hu(se).iterator_jk1svi_k$();
                    e: for (; Ye.hasNext_bitz1p_k$();) {
                        var Te = Ye.next_20eer_k$();
                        if (!se.contains_aljjnj_k$(Te) || Te.size_1 < 2 || se.get_size_woubt6_k$() >= 24e3)
                            continue e;
                        var Xe = 0, Pe = !1, He = Yu(Te).iterator_jk1svi_k$();
                        t: for (; He.hasNext_bitz1p_k$();) {
                            var ut = He.next_20eer_k$(), We = ut.component1_7eebsc_k$(), Ge = ut.component2_7eebsb_k$();
                            if (!re.contains_aljjnj_k$(Ti(We, Ge)))
                                continue t;
                            if (Xe = Xe + 1 | 0, (Te.size_1 % 4 | 0) === 0) {
                                var Fe = (_a(f, Ge) - _a(f, We) | 0) / 4 | 0, Ve = (pa(f, Ge) - pa(f, We) | 0) / 4 | 0;
                                (re.contains_aljjnj_k$(Wn(f, _a(f, We) + Fe | 0, pa(f, We) + Ve | 0)) || re.contains_aljjnj_k$(Wn(f, _a(f, We) + a(Fe, 3) | 0, pa(f, We) + a(Ve, 3) | 0))) && (Pe = !0);
                            }
                        }
                        (Pe || Xe === 3) && (Hu(se, ue, re, Te), Be = !0);
                    }
                } while (Be);
                for (var et = ae(), pt = se.iterator_jk1svi_k$(); pt.hasNext_bitz1p_k$();) {
                    var st = pt.next_20eer_k$(), ot = st.size_1 * U, it = kr([st.a_1, st.b_1, st.c_1]), tt;
                    if (st.size_1 < 2) {
                        var nt = W(3), Ue = 0;
                        if (Ue < 3)
                            do
                                Ue = Ue + 1 | 0, nt.add_utx5q5_k$(!1);
                            while (Ue < 3);
                        tt = nt;
                    }
                    else {
                        var rt = W(3), ct = 0;
                        if (ct < 3)
                            do {
                                var gt = ct;
                                ct = ct + 1 | 0;
                                var lt = re.contains_aljjnj_k$(Ti(it.get_c1px32_k$(gt), it.get_c1px32_k$((gt + 1 | 0) % 3 | 0)));
                                rt.add_utx5q5_k$(lt);
                            } while (ct < 3);
                        tt = rt;
                    }
                    var wt = tt, Mt;
                    e: {
                        var yt;
                        if (Qe(wt, vt) ? yt = wt.isEmpty_y1axqb_k$() : yt = !1, yt) {
                            Mt = 0;
                            break e;
                        }
                        for (var bt = 0, ft = wt.iterator_jk1svi_k$(); ft.hasNext_bitz1p_k$();) {
                            var Ft = ft.next_20eer_k$();
                            Ft && (bt = bt + 1 | 0, uu(bt));
                        }
                        Mt = bt;
                    }
                    switch (Mt) {
                        case 0:
                            var At = new Ja(st.a_1, st.b_1, st.c_1, ot);
                            et.add_utx5q5_k$(At);
                            break;
                        case 1:
                            var jt = wt.indexOf_si1fv9_k$(!0), It = it.get_c1px32_k$(jt), Ct = it.get_c1px32_k$((jt + 1 | 0) % 3 | 0), zt = it.get_c1px32_k$((jt + 2 | 0) % 3 | 0), Xt = Ti(It, Ct), Bt = new Ja(It, Xt, zt, ot * .5);
                            et.add_utx5q5_k$(Bt);
                            var Ht = new Ja(Xt, Ct, zt, ot * .5);
                            et.add_utx5q5_k$(Ht);
                            break;
                        default:
                            var ht = wt.indexOf_si1fv9_k$(!1), Vt = it.get_c1px32_k$(ht), Yt = it.get_c1px32_k$((ht + 1 | 0) % 3 | 0), Qt = it.get_c1px32_k$((ht + 2 | 0) % 3 | 0), Ot = Ti(Yt, Qt), mr = Ti(Qt, Vt), Et = new Ja(Qt, mr, Ot, ot * .5);
                            et.add_utx5q5_k$(Et);
                            var ur = new Ja(mr, Vt, Yt, ot * .5);
                            et.add_utx5q5_k$(ur);
                            var Tt = new Ja(mr, Yt, Ot, ot * .5);
                            et.add_utx5q5_k$(Tt);
                            break;
                    }
                }
                return we(et, K);
            }
            function as(f, m, w) {
                var x = w.component1_7eebsc_k$(), I = w.component2_7eebsb_k$(), A = Ga(), C = Ga(), O = Ga(), T = ae(), L = ae(), U = x.iterator_jk1svi_k$();
                e: for (; U.hasNext_bitz1p_k$();) {
                    var H = U.next_20eer_k$(), G = .6 * H.size_1;
                    if (bh(C, A, I, m, H.a_1) < G || bh(C, A, I, m, H.b_1) < G || bh(C, A, I, m, H.c_1) < G)
                        continue e;
                    var D = ma(A, I, H.a_1), Z = ma(A, I, H.b_1), V = ma(A, I, H.c_1), te = kr([Gr(D, Z, .5), Gr(Z, V, .5), Gr(V, D, .5), new Zt((D.x_1 + Z.x_1 + V.x_1) / 3, (D.y_1 + Z.y_1 + V.y_1) / 3)]), ee;
                    t: {
                        var K;
                        if (Qe(te, vt) ? K = te.isEmpty_y1axqb_k$() : K = !1, K) {
                            ee = !1;
                            break t;
                        }
                        for (var re = te.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                            var se = re.next_20eer_k$();
                            if (Ws(m, se) < G * .5) {
                                ee = !0;
                                break t;
                            }
                        }
                        ee = !1;
                    }
                    if (ee)
                        continue e;
                    for (var ue = kr([H.a_1, H.b_1, H.c_1]), ie = W(Q(ue, 10)), le = ue.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                        var de = le.next_20eer_k$(), fe = O.get_wei43m_k$(de), ye;
                        if (fe == null) {
                            var me = ma(A, I, de);
                            T.add_utx5q5_k$(me);
                            var $e = Dt(T);
                            O.put_4fpzoq_k$(de, $e), ye = $e;
                        }
                        else
                            ye = fe;
                        var xe = ye;
                        ie.add_utx5q5_k$(xe);
                    }
                    var Ie = ie, Ee;
                    $r(D, Z, V) > 0 ? Ee = new Int32Array([Ie.get_c1px32_k$(0), Ie.get_c1px32_k$(1), Ie.get_c1px32_k$(2)]) : Ee = new Int32Array([Ie.get_c1px32_k$(0), Ie.get_c1px32_k$(2), Ie.get_c1px32_k$(1)]);
                    var Ce = Ee;
                    L.add_utx5q5_k$(Ce);
                }
                for (var Se = ni(m.loops_1), Me = { _v: 0 }, ze = m.loops_1, Ne = W(Q(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                    for (var Ye = Be.next_20eer_k$(), Te = 0, Xe = Ye.get_size_woubt6_k$(), Pe = new Int32Array(Xe); Te < Xe;) {
                        var He = Te;
                        Pe[He] = Me._v + He | 0, Te = Te + 1 | 0;
                    }
                    Me._v = Me._v + Ye.get_size_woubt6_k$() | 0, Ne.add_utx5q5_k$(Pe);
                }
                var ut = Ne, We = hc(f, L);
                if (We.isEmpty_y1axqb_k$())
                    return new Hs(Se, F(), Lt(new Ni(ut, F(), m.fine_1)), T);
                for (var Ge = Ga(), Fe = Ya(Se), Ve = W(Q(We, 10)), et = We.iterator_jk1svi_k$(); et.hasNext_bitz1p_k$();) {
                    var pt = et.next_20eer_k$(), st = new xr(va(Ge, Fe, T, pt[0]), va(Ge, Fe, T, pt[1]), va(Ge, Fe, T, pt[2]));
                    Ve.add_utx5q5_k$(st);
                }
                for (var ot = Ve, it = W(Q(ot, 10)), tt = ot.iterator_jk1svi_k$(); tt.hasNext_bitz1p_k$();) {
                    var nt = tt.next_20eer_k$(), Ue = new Int32Array([nt.a_1, nt.b_1, nt.c_1]);
                    it.add_utx5q5_k$(Ue);
                }
                var rt = jo(f, it), ct;
                if (rt == null)
                    return null;
                ct = rt;
                var gt = ct;
                Pu(f, Fe, ot, gt, m);
                var lt = Na(f, Fe, ut, gt), wt;
                if (lt == null)
                    return null;
                wt = lt;
                for (var Mt = wt, yt = W(Q(Mt, 10)), bt = Mt.iterator_jk1svi_k$(); bt.hasNext_bitz1p_k$();) {
                    for (var ft = bt.next_20eer_k$(), Ft = hr, At = W(Q(ft, 10)), jt = ft.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                        for (var It = jt.next_20eer_k$(), Ct = W(It.length), zt = 0, Xt = It.length; zt < Xt;) {
                            var Bt = It[zt];
                            zt = zt + 1 | 0;
                            var Ht = Fe.get_c1px32_k$(Bt);
                            Ct.add_utx5q5_k$(Ht);
                        }
                        At.add_utx5q5_k$(Ct);
                    }
                    var ht = new Ni(ft, Ft.hexLattice_4y830_k$(At, m.first_1, 1), m.first_1);
                    yt.add_utx5q5_k$(ht);
                }
                return new Hs(Fe, ot, yt, T);
            }
            function hc(f, m) {
                var w = m, x = 0;
                if (x < 64)
                    do {
                        x = x + 1 | 0;
                        for (var I = mo(), A = w.iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                            var C = A.next_20eer_k$(), O = 0;
                            if (O <= 2)
                                do {
                                    var T = O;
                                    O = O + 1 | 0;
                                    var L = gl(hr, C[T], C[(T + 1 | 0) % 3 | 0]);
                                    I.add_utx5q5_k$(L);
                                } while (O <= 2);
                        }
                        for (var U = Ga(), H = new Int32Array(w.get_size_woubt6_k$()), G = w.iterator_jk1svi_k$(), D = 0; G.hasNext_bitz1p_k$();) {
                            var Z = D;
                            D = D + 1 | 0;
                            var V = G.next_20eer_k$(), te = 0;
                            if (te <= 2)
                                do {
                                    var ee = te;
                                    te = te + 1 | 0;
                                    var K = V[ee], re = V[(ee + 1 | 0) % 3 | 0];
                                    if (!I.contains_aljjnj_k$(gl(hr, re, K))) {
                                        H[Z] = H[Z] + 1 | 0;
                                        var se = U.get_wei43m_k$(K), ue = (se ?? 0) + 1 | 0;
                                        U.put_4fpzoq_k$(K, ue);
                                    }
                                } while (te <= 2);
                        }
                        for (var ie = Dl(), le = U.get_entries_p20ztl_k$().iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                            var de = le.next_20eer_k$();
                            de.get_value_j01efc_k$() > 1 && ie.put_4fpzoq_k$(de.get_key_18j28a_k$(), de.get_value_j01efc_k$());
                        }
                        for (var fe = ie.get_keys_wop4xp_k$(), ye = w, me = ae(), $e = 0, xe = ye.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                            var Ie = xe.next_20eer_k$(), Ee = $e;
                            $e = Ee + 1 | 0;
                            var Ce = De(Ee), Se;
                            if (H[Ce] < 3) {
                                var Me;
                                if (H[Ce] > 0) {
                                    var ze;
                                    e: {
                                        for (var Ne = 0, Be = Ie.length; Ne < Be;) {
                                            var Ye = Ie[Ne];
                                            if (Ne = Ne + 1 | 0, fe.contains_aljjnj_k$(Ye)) {
                                                ze = !0;
                                                break e;
                                            }
                                        }
                                        ze = !1;
                                    }
                                    Me = ze;
                                }
                                else
                                    Me = !1;
                                Se = !Me;
                            }
                            else
                                Se = !1;
                            Se && me.add_utx5q5_k$(Ie);
                        }
                        var Te = me;
                        if (Te.get_size_woubt6_k$() === w.get_size_woubt6_k$())
                            return w;
                        w = Te;
                    } while (x < 64);
                return w;
            }
            function gl(f, m, w) { return Gi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function Pu(f, m, w, x, I) {
                for (var A = Ga(), C = w.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();)
                    for (var O = C.next_20eer_k$(), T = new Int32Array([O.a_1, O.b_1, O.c_1]), L = 0, U = T.length; L < U;) {
                        var H = T[L];
                        L = L + 1 | 0;
                        var G = A.get_wei43m_k$(H), D;
                        if (G == null) {
                            var Z = ae();
                            A.put_4fpzoq_k$(H, Z), D = Z;
                        }
                        else
                            D = G;
                        D.add_utx5q5_k$(O);
                    }
                var V = 0;
                if (V < 2)
                    do {
                        V = V + 1 | 0;
                        for (var te = x.iterator_jk1svi_k$(); te.hasNext_bitz1p_k$();) {
                            var ee = te.next_20eer_k$(), K = 0, re = ee.length;
                            e: for (; K < re;) {
                                var se = K, ue = ee[K];
                                K = K + 1 | 0;
                                var ie = m.get_c1px32_k$(ue), le = I.distance_enor6e_k$(ie), de = .8660254037844386 * .5 * (tr(ie, m.get_c1px32_k$(ee[(se + 1 | 0) % ee.length | 0])) + tr(ie, m.get_c1px32_k$(ee[((se - 1 | 0) + ee.length | 0) % ee.length | 0]))), fe = I.distance_enor6e_k$(new Zt(ie.x_1 + .5, ie.y_1)) - I.distance_enor6e_k$(new Zt(ie.x_1 - .5, ie.y_1)), ye = I.distance_enor6e_k$(new Zt(ie.x_1, ie.y_1 + .5)) - I.distance_enor6e_k$(new Zt(ie.x_1, ie.y_1 - .5)), me = i(fe, ye);
                                if (me < 1e-6)
                                    continue e;
                                var $e = Aa(A, ue).iterator_jk1svi_k$();
                                if (!$e.hasNext_bitz1p_k$())
                                    throw yr();
                                for (var xe = $e.next_20eer_k$(), Ie = kr([xe.a_1, xe.b_1, xe.c_1]), Ee = ae(), Ce = Ie.iterator_jk1svi_k$(); Ce.hasNext_bitz1p_k$();) {
                                    var Se = Ce.next_20eer_k$();
                                    Se !== ue && Ee.add_utx5q5_k$(Se);
                                }
                                var Me = Ee.iterator_jk1svi_k$();
                                if (!Me.hasNext_bitz1p_k$())
                                    throw yr();
                                for (var ze = Me.next_20eer_k$(), Ne = tr(m.get_c1px32_k$(ze), ie); Me.hasNext_bitz1p_k$();) {
                                    var Be = Me.next_20eer_k$(), Ye = tr(m.get_c1px32_k$(Be), ie), Te = Ne;
                                    Ne = Math.min(Te, Ye);
                                }
                                for (var Xe = Ne; $e.hasNext_bitz1p_k$();) {
                                    for (var Pe = $e.next_20eer_k$(), He = kr([Pe.a_1, Pe.b_1, Pe.c_1]), ut = ae(), We = He.iterator_jk1svi_k$(); We.hasNext_bitz1p_k$();) {
                                        var Ge = We.next_20eer_k$();
                                        Ge !== ue && ut.add_utx5q5_k$(Ge);
                                    }
                                    var Fe = ut.iterator_jk1svi_k$();
                                    if (!Fe.hasNext_bitz1p_k$())
                                        throw yr();
                                    for (var Ve = Fe.next_20eer_k$(), et = tr(m.get_c1px32_k$(Ve), ie); Fe.hasNext_bitz1p_k$();) {
                                        var pt = Fe.next_20eer_k$(), st = tr(m.get_c1px32_k$(pt), ie), ot = et;
                                        et = Math.min(ot, st);
                                    }
                                    var it = et, tt = Xe;
                                    Xe = Math.min(tt, it);
                                }
                                var nt = Xe, Ue = .4 * nt, rt = pn(de - le, -Ue, Ue), ct = 0;
                                if (ct < 4)
                                    t: do {
                                        ct = ct + 1 | 0;
                                        var gt = rt;
                                        if (Math.abs(gt) < .25)
                                            break t;
                                        var lt = ar(new Zt(ie.x_1 + fe / me * rt, ie.y_1 + ye / me * rt));
                                        if (Ih(I, A, m, ue, lt, de)) {
                                            m.set_82063s_k$(ue, lt);
                                            break t;
                                        }
                                        rt = rt * .5;
                                    } while (ct < 4);
                            }
                        }
                    } while (V < 2);
            }
            function jo(f, m) {
                for (var w = mo(), x = m.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var I = x.next_20eer_k$(), A = 0;
                    if (A <= 2)
                        do {
                            var C = A;
                            A = A + 1 | 0;
                            var O = gl(f, I[C], I[(C + 1 | 0) % 3 | 0]);
                            w.add_utx5q5_k$(O);
                        } while (A <= 2);
                }
                for (var T = Ga(), L = m.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var U = L.next_20eer_k$(), H = 0;
                    if (H <= 2)
                        do {
                            var G = H;
                            H = H + 1 | 0;
                            var D = U[G], Z = U[(G + 1 | 0) % 3 | 0];
                            if (!w.contains_aljjnj_k$(gl(f, Z, D)) && T.put_4fpzoq_k$(D, Z) != null)
                                return null;
                        } while (H <= 2);
                }
                var V = ae(), te = mo(), ee = T.get_keys_wop4xp_k$().iterator_jk1svi_k$();
                e: for (; ee.hasNext_bitz1p_k$();) {
                    var K = ee.next_20eer_k$();
                    if (te.contains_aljjnj_k$(K))
                        continue e;
                    for (var re = ae(), se = K; !te.contains_aljjnj_k$(se);) {
                        var ue = se;
                        te.add_utx5q5_k$(ue);
                        var ie = se;
                        re.add_utx5q5_k$(ie);
                        var le = T.get_wei43m_k$(se), de;
                        if (le == null)
                            return null;
                        de = le, se = de;
                    }
                    if (se !== K || re.get_size_woubt6_k$() < 3)
                        return null;
                    var fe = Ia(re);
                    V.add_utx5q5_k$(fe);
                }
                return V;
            }
            function Na(f, m, w, x) {
                for (var I = $t(w, x), A = W(Q(I, 10)), C = I.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    for (var O = C.next_20eer_k$(), T = W(O.length), L = 0, U = O.length; L < U;) {
                        var H = O[L];
                        L = L + 1 | 0;
                        var G = m.get_c1px32_k$(H);
                        T.add_utx5q5_k$(G);
                    }
                    A.add_utx5q5_k$(T);
                }
                for (var D = A, Z = W(Q(D, 10)), V = D.iterator_jk1svi_k$(); V.hasNext_bitz1p_k$();) {
                    var te = V.next_20eer_k$(), ee = ci(te);
                    Z.add_utx5q5_k$(ee);
                }
                for (var K = Z, re = 0, se = I.get_size_woubt6_k$(), ue = new Int32Array(se); re < se;)
                    ue[re] = -1, re = re + 1 | 0;
                var ie = ue, le = 0, de = I.get_size_woubt6_k$() - 1 | 0;
                if (le <= de)
                    do {
                        var fe = le;
                        le = le + 1 | 0;
                        var ye = -1, me = 0, $e = I.get_size_woubt6_k$() - 1 | 0;
                        if (me <= $e)
                            e: do {
                                var xe = me;
                                me = me + 1 | 0;
                                var Ie;
                                if (fe === xe)
                                    Ie = !0;
                                else {
                                    var Ee = K.get_c1px32_k$(xe), Ce = Math.abs(Ee), Se = K.get_c1px32_k$(fe);
                                    Ie = Ce <= Math.abs(Se);
                                }
                                if (Ie || !ts(D.get_c1px32_k$(fe).get_c1px32_k$(0), D.get_c1px32_k$(xe)))
                                    continue e;
                                var Me;
                                if (ye < 0)
                                    Me = !0;
                                else {
                                    var ze = K.get_c1px32_k$(xe), Ne = Math.abs(ze), Be = K.get_c1px32_k$(ye);
                                    Me = Ne < Math.abs(Be);
                                }
                                Me && (ye = xe);
                            } while (me <= $e);
                        ie[fe] = ye;
                    } while (le <= de);
                var Ye = Re(I), Te;
                e: {
                    var Xe;
                    if (Qe(Ye, vt) ? Xe = Ye.isEmpty_y1axqb_k$() : Xe = !1, Xe) {
                        Te = !1;
                        break e;
                    }
                    var Pe = Ye.first_1, He = Ye.last_1;
                    if (Pe <= He)
                        do {
                            var ut = Pe;
                            Pe = Pe + 1 | 0;
                            var We = ut;
                            if (!zo(w, K, We) && (ie[We] < 0 || !zo(w, K, ie[We]))) {
                                Te = !0;
                                break e;
                            }
                        } while (ut !== He);
                    Te = !1;
                }
                if (Te)
                    return null;
                var Ge = Re(I), Fe;
                e: {
                    var Ve;
                    if (Qe(Ge, vt) ? Ve = Ge.isEmpty_y1axqb_k$() : Ve = !1, Ve) {
                        Fe = !1;
                        break e;
                    }
                    var et = Ge.first_1, pt = Ge.last_1;
                    if (et <= pt)
                        do {
                            var st = et;
                            et = et + 1 | 0;
                            var ot = st;
                            if (ot > 0 && zo(w, K, ot) && (ie[ot] < 0 || zo(w, K, ie[ot]))) {
                                Fe = !0;
                                break e;
                            }
                        } while (st !== pt);
                    Fe = !1;
                }
                if (Fe)
                    return null;
                var it = Re(I), tt = ae(), nt = it.first_1, Ue = it.last_1;
                if (nt <= Ue)
                    do {
                        var rt = nt;
                        nt = nt + 1 | 0;
                        var ct = rt;
                        zo(w, K, ct) && tt.add_utx5q5_k$(rt);
                    } while (rt !== Ue);
                for (var gt = W(Q(tt, 10)), lt = tt.iterator_jk1svi_k$(); lt.hasNext_bitz1p_k$();) {
                    var wt = lt.next_20eer_k$(), Mt = Lt(ss(K, I, wt, !0)), yt = Re(I), bt = ae(), ft = yt.first_1, Ft = yt.last_1;
                    if (ft <= Ft)
                        do {
                            var At = ft;
                            ft = ft + 1 | 0, ie[At] === wt && bt.add_utx5q5_k$(At);
                        } while (At !== Ft);
                    for (var jt = W(Q(bt, 10)), It = bt.iterator_jk1svi_k$(); It.hasNext_bitz1p_k$();) {
                        var Ct = It.next_20eer_k$(), zt = ss(K, I, Ct, !1);
                        jt.add_utx5q5_k$(zt);
                    }
                    var Xt = $t(Mt, jt);
                    gt.add_utx5q5_k$(Xt);
                }
                return gt;
            }
            function $h(f, m, w) {
                for (var x = Ya(ni(m.loops_1)), I = { _v: 0 }, A = m.loops_1, C = W(Q(A, 10)), O = A.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                    for (var T = O.next_20eer_k$(), L = 0, U = T.get_size_woubt6_k$(), H = new Int32Array(U); L < U;) {
                        var G = L;
                        H[G] = I._v + G | 0, L = L + 1 | 0;
                    }
                    I._v = I._v + T.get_size_woubt6_k$() | 0, C.add_utx5q5_k$(H);
                }
                for (var D = Ya(C), Z = new Float64Array(D.get_size_woubt6_k$()), V = 0, te = D.get_size_woubt6_k$(), ee = xs(te); V < te;)
                    ee[V] = !0, V = V + 1 | 0;
                var K = ee, re = ae(), se = Y(w.maxRows_1, 0, 24), ue = 0;
                if (ue < se)
                    do {
                        ue = ue + 1 | 0;
                        e: {
                            var ie;
                            t: {
                                for (var le = 0, de = K.length; le < de;) {
                                    var fe = K[le];
                                    if (le = le + 1 | 0, fe) {
                                        ie = !1;
                                        break t;
                                    }
                                }
                                ie = !0;
                            }
                            if (ie)
                                break e;
                            var ye = 0, me = D.get_size_woubt6_k$() - 1 | 0;
                            if (ye <= me)
                                t: do {
                                    var $e = ye;
                                    if (ye = ye + 1 | 0, !K[$e])
                                        continue t;
                                    var xe = D.get_c1px32_k$($e), Ie = Co(hr, m, x, D, $e, Z[$e]);
                                    if (Ie == null) {
                                        K[$e] = !1;
                                        continue t;
                                    }
                                    for (var Ee = Ie.component1_7eebsc_k$(), Ce = Ie.component2_7eebsb_k$(), Se = Ie.component3_7eebsa_k$(), Me = 0, ze = Ee.get_size_woubt6_k$(), Ne = new Int32Array(ze); Me < ze;) {
                                        var Be = Me;
                                        Ne[Be] = x.get_size_woubt6_k$() + Be | 0, Me = Me + 1 | 0;
                                    }
                                    var Ye = Ne;
                                    Wt(x, Ee);
                                    var Te = Un.zipRows_5apa29_k$(xe, Ye, Ce);
                                    Wt(re, Te), D.set_82063s_k$($e, Ye), Z[$e] = Z[$e] + Se;
                                } while (ye <= me);
                        }
                    } while (ue < se);
                for (var Xe = W(Q(D, 10)), Pe = D.iterator_jk1svi_k$(); Pe.hasNext_bitz1p_k$();) {
                    for (var He = Pe.next_20eer_k$(), ut = W(He.length), We = 0, Ge = He.length; We < Ge;) {
                        var Fe = He[We];
                        We = We + 1 | 0;
                        var Ve = x.get_c1px32_k$(Fe);
                        ut.add_utx5q5_k$(Ve);
                    }
                    Xe.add_utx5q5_k$(ut);
                }
                var et = Xe;
                if (!Ri(et))
                    return null;
                for (var pt = 0, st = m.loops_1.iterator_jk1svi_k$(); st.hasNext_bitz1p_k$();) {
                    var ot = st.next_20eer_k$(), it = pt;
                    pt = it + ot.get_size_woubt6_k$() | 0;
                }
                var tt = pt, nt = $s(x, tt), Ue = ns(f, et, m.coarse_1, w), rt = as(f, Ue, Fu(f, Ue));
                if (rt == null) {
                    var ct = f.hexLattice$default_75mfjf_k$(et, Ue.coarse_1);
                    return new Hs(x, re, Lt(new Ni(hu(D), ct, Ue.first_1)), $t(nt, ct));
                }
                for (var gt = ae(), lt = D.iterator_jk1svi_k$(); lt.hasNext_bitz1p_k$();) {
                    var wt = lt.next_20eer_k$(), Mt = eu(wt);
                    Wt(gt, Mt);
                }
                var yt = gt, bt = x.get_size_woubt6_k$() - yt.get_size_woubt6_k$() | 0, ft = $s(rt.points_1, yt.get_size_woubt6_k$());
                Wt(x, ft);
                for (var Ft = rt.triangles_1, At = W(Q(Ft, 10)), jt = Ft.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                    var It = jt.next_20eer_k$(), Ct = new xr(Oo(yt, bt, It.a_1), Oo(yt, bt, It.b_1), Oo(yt, bt, It.c_1));
                    At.add_utx5q5_k$(Ct);
                }
                Wt(re, At);
                for (var zt = rt.regions_1, Xt = W(Q(zt, 10)), Bt = zt.iterator_jk1svi_k$(); Bt.hasNext_bitz1p_k$();) {
                    for (var Ht = Bt.next_20eer_k$(), ht = Ht.loops_1, Vt = W(Q(ht, 10)), Yt = ht.iterator_jk1svi_k$(); Yt.hasNext_bitz1p_k$();) {
                        for (var Qt = Yt.next_20eer_k$(), Ot = 0, mr = Qt.length, Et = new Int32Array(mr); Ot < mr;) {
                            var ur = Ot;
                            Et[ur] = Oo(yt, bt, Qt[ur]), Ot = Ot + 1 | 0;
                        }
                        Vt.add_utx5q5_k$(Et);
                    }
                    var Tt = new Ni(Vt, Ht.candidates_1, Ht.spacing_1);
                    Xt.add_utx5q5_k$(Tt);
                }
                var Gt = Xt;
                return new Hs(x, re, Gt, $t(nt, rt.interior_1));
            }
            function za(f, m, w) { this.positions_1 = f, this.anchors_1 = m, this.step_1 = w; }
            s(za).component1_7eebsc_k$ = function () { return this.positions_1; }, s(za).component2_7eebsb_k$ = function () { return this.anchors_1; }, s(za).component3_7eebsa_k$ = function () { return this.step_1; }, s(za).toString = function () { return "RowStep(positions=" + v(this.positions_1) + ", anchors=" + v(this.anchors_1) + ", step=" + this.step_1 + ")"; }, s(za).hashCode = function () { var f = B(this.positions_1); return f = a(f, 31) + B(this.anchors_1) | 0, f = a(f, 31) + Qn(this.step_1) | 0, f; }, s(za).equals = function (f) { return this === f ? !0 : !(!(f instanceof za) || !ne(this.positions_1, f.positions_1) || !ne(this.anchors_1, f.anchors_1) || !ne(this.step_1, f.step_1)); };
            function Co(f, m, w, x, I, A) {
                for (var C = x.get_c1px32_k$(I), O = W(C.length), T = 0, L = C.length; T < L;) {
                    var U = C[T];
                    T = T + 1 | 0;
                    var H = w.get_c1px32_k$(U);
                    O.add_utx5q5_k$(H);
                }
                var G = O, D = G.get_size_woubt6_k$();
                if (D < 6)
                    return null;
                for (var Z = 0, V = new Float64Array(D); Z < D;) {
                    var te = Z;
                    V[te] = tr(G.get_c1px32_k$(te), G.get_c1px32_k$((te + 1 | 0) % D | 0)), Z = Z + 1 | 0;
                }
                var ee = V, K = Yl(ee), re = m.target_nopobv_k$(A), se = D >= 12 && re >= K * 1.41 && K * 2 <= m.coarse_1 * 1.41;
                if (!se && re >= m.coarse_1 * .95)
                    return null;
                var ue = se ? 2 * .8660254037844386 : .8660254037844386, ie = Un, le = 2 * ue * ue, de = Math.ceil(le), fe = Rt(de), ye = Math.max(2, fe), me = ie.smoothedNormals_3j97ky_k$(G, ye), $e = me.component1_7eebsc_k$(), xe = me.component2_7eebsb_k$(), Ie, Ee, Ce, Se;
                if (se) {
                    for (var Me = D / 2 | 0, ze = 0, Ne = new Int32Array(Me); ze < Me;) {
                        var Be = ze;
                        Ne[Be] = (a(2, Be) + 1 | 0) % D | 0, ze = ze + 1 | 0;
                    }
                    Ie = Ne;
                    for (var Ye = Ie, Te = W(Ye.length), Xe = 0, Pe = Ye.length; Xe < Pe;) {
                        var He = Ye[Xe];
                        Xe = Xe + 1 | 0;
                        var ut = G.get_c1px32_k$(He);
                        Te.add_utx5q5_k$(ut);
                    }
                    Ee = Te;
                    for (var We = Ie, Ge = W(We.length), Fe = 0, Ve = We.length; Fe < Ve;) {
                        var et = We[Fe];
                        Fe = Fe + 1 | 0;
                        var pt = we($e[et], xe[et]);
                        Ge.add_utx5q5_k$(pt);
                    }
                    Ce = Ge;
                    for (var st = 0, ot = new Float64Array(Me); st < Me;) {
                        var it = st, tt = Ie[it], nt = (ee[((tt - 1 | 0) + D | 0) % D | 0] + ee[tt]) * .5;
                        ot[it] = 2 * .8660254037844386 * (nt + K) * .5, st = st + 1 | 0;
                    }
                    Se = ot;
                }
                else {
                    for (var Ue = 0, rt = new Int32Array(D); Ue < D;) {
                        var ct = Ue;
                        rt[ct] = ct, Ue = Ue + 1 | 0;
                    }
                    Ie = rt;
                    var gt = W(D), lt = 0;
                    if (lt < D)
                        do {
                            var wt = lt;
                            lt = lt + 1 | 0;
                            var Mt = Gr(G.get_c1px32_k$(wt), G.get_c1px32_k$((wt + 1 | 0) % D | 0), .5);
                            gt.add_utx5q5_k$(Mt);
                        } while (lt < D);
                    Ee = gt;
                    var yt = W(D), bt = 0;
                    if (bt < D)
                        do {
                            var ft = bt;
                            bt = bt + 1 | 0;
                            var Ft = $e[ft] + $e[(ft + 1 | 0) % D | 0], At = xe[ft] + xe[(ft + 1 | 0) % D | 0], jt = i(Ft, At), It = _r(jt, 1e-9), Ct = we(Ft / It, At / It);
                            yt.add_utx5q5_k$(Ct);
                        } while (bt < D);
                    Ce = yt;
                    for (var zt = 0, Xt = new Float64Array(D); zt < D;) {
                        var Bt = zt;
                        Xt[Bt] = .8660254037844386 * (ee[Bt] + K) * .5, zt = zt + 1 | 0;
                    }
                    Se = Xt;
                }
                for (var Ht = W(Q(x, 10)), ht = x.iterator_jk1svi_k$(); ht.hasNext_bitz1p_k$();) {
                    for (var Vt = ht.next_20eer_k$(), Yt = W(Vt.length), Qt = 0, Ot = Vt.length; Qt < Ot;) {
                        var mr = Vt[Qt];
                        Qt = Qt + 1 | 0;
                        var Et = w.get_c1px32_k$(mr);
                        Yt.add_utx5q5_k$(Et);
                    }
                    Ht.add_utx5q5_k$(Yt);
                }
                for (var ur = new _i(Ht, K), Tt = Ee.get_size_woubt6_k$(), Gt = 0, vr = new Float64Array(Tt); Gt < Tt;) {
                    var ir = Gt, sr = Se[ir], gr = .45 * ur.rayDistance_wtp2i6_k$(Ee.get_c1px32_k$(ir), Ce.get_c1px32_k$(ir).first_1, Ce.get_c1px32_k$(ir).second_1, Se[ir] / .45 * 1.01 + 1e-6);
                    vr[ir] = Math.min(sr, gr), Gt = Gt + 1 | 0;
                }
                for (var rr = vr, br = 0, Ir = new Float64Array(Tt); br < Tt;) {
                    var Ar = br;
                    Ir[Ar] = tr(Ee.get_c1px32_k$(Ar), Ee.get_c1px32_k$((Ar + 1 | 0) % Tt | 0)), br = br + 1 | 0;
                }
                var Xr = Ir;
                Un.minSmooth_pw27yc_k$(rr, Xr, .4);
                var Sr = rn(0, Tt), Er;
                e: {
                    var qr;
                    if (Qe(Sr, vt) ? qr = Sr.isEmpty_y1axqb_k$() : qr = !1, qr) {
                        Er = !1;
                        break e;
                    }
                    var Nr = Sr.first_1, Ur = Sr.last_1;
                    if (Nr <= Ur)
                        do {
                            var zr = Nr;
                            Nr = Nr + 1 | 0;
                            var Wr = zr;
                            if (rr[Wr] < Se[Wr] * .6) {
                                Er = !0;
                                break e;
                            }
                        } while (zr !== Ur);
                    Er = !1;
                }
                if (Er)
                    return null;
                var Lr = W(Tt), Jr = 0;
                if (Jr < Tt)
                    do {
                        var Rr = Jr;
                        Jr = Jr + 1 | 0;
                        var jn = ar(new Zt(Ee.get_c1px32_k$(Rr).x_1 + Ce.get_c1px32_k$(Rr).first_1 * rr[Rr], Ee.get_c1px32_k$(Rr).y_1 + Ce.get_c1px32_k$(Rr).second_1 * rr[Rr]));
                        Lr.add_utx5q5_k$(jn);
                    } while (Jr < Tt);
                var Vr = Lr, Dr;
                if (ch(Vr))
                    Dr = !0;
                else {
                    var Kr = ci(Vr);
                    Dr = Math.abs(Kr) < 1e-6;
                }
                if (Dr)
                    return null;
                for (var on = x.iterator_jk1svi_k$(), en = 0; on.hasNext_bitz1p_k$();) {
                    var kn = en;
                    en = en + 1 | 0;
                    var Pn = on.next_20eer_k$(), Ln;
                    if (kn !== I) {
                        for (var wa = W(Pn.length), na = 0, Dn = Pn.length; na < Dn;) {
                            var Or = Pn[na];
                            na = na + 1 | 0;
                            var vn = w.get_c1px32_k$(Or);
                            wa.add_utx5q5_k$(vn);
                        }
                        Ln = ml(Vr, wa);
                    }
                    else
                        Ln = !1;
                    if (Ln)
                        return null;
                }
                for (var $n = $t(G, Vr), Kn = 0, gn = new Int32Array(D); Kn < D;) {
                    var Cn = Kn;
                    gn[Cn] = Cn, Kn = Kn + 1 | 0;
                }
                for (var aa = gn, Br = 0, ya = new Int32Array(Tt); Br < Tt;) {
                    var Fi = Br;
                    ya[Fi] = D + Fi | 0, Br = Br + 1 | 0;
                }
                for (var Nn = ya, Za = Un.zipRows_5apa29_k$(aa, Nn, Ie).iterator_jk1svi_k$(); Za.hasNext_bitz1p_k$();) {
                    var mi = Za.next_20eer_k$(), Tr = $n.get_c1px32_k$(mi.a_1), xn = $n.get_c1px32_k$(mi.b_1), jr = $n.get_c1px32_k$(mi.c_1), ia = Pr(Tr, xn), Oa = Pr(xn, jr), Qa = Pr(jr, Tr), bn = Math.max(Oa, Qa), ka = Math.max(ia, bn);
                    if ($r(Tr, xn, jr) <= ka * .08)
                        return null;
                }
                return new za(Vr, Ie, Yl(rr));
            }
            function qi(f, m, w) { var x = Math.cos(w), I = Math.sin(w), A = m.x_1 - f.x_1, C = m.y_1 - f.y_1; return new Zt(f.x_1 + A * x - C * I, f.y_1 + A * I + C * x); }
            function Cr(f, m, w) { return ar(qi(m, w, f.angle_1)); }
            function Lu(f, m, w) { return function (x) { return new Zt(f + _a(hr, x) * m, w + pa(hr, x) * m); }; }
            function Xs(f, m, w, x) {
                f.add_utx5q5_k$(x), m.add_utx5q5_k$(x);
                for (var I = kr([pi(hr, x.apex_1, x.left_1), pi(hr, x.apex_1, x.right_1), pi(hr, x.left_1, x.right_1)]).iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var A = I.next_20eer_k$(), C = w.get_wei43m_k$(A), O;
                    if (C == null) {
                        var T = ae();
                        w.put_4fpzoq_k$(A, T), O = T;
                    }
                    else
                        O = C;
                    O.add_utx5q5_k$(x);
                }
            }
            function xh(f, m) {
                m.leaf_1 = !1;
                for (var w = kr([pi(hr, m.apex_1, m.left_1), pi(hr, m.apex_1, m.right_1), pi(hr, m.left_1, m.right_1)]).iterator_jk1svi_k$(); w.hasNext_bitz1p_k$();) {
                    var x = w.next_20eer_k$(), I = f.get_wei43m_k$(x);
                    I?.remove_cedx0m_k$(m);
                }
            }
            function uc(f) { return ((_a(hr, f.left_1) + _a(hr, f.right_1) | 0) % 2 | 0) === 0 && ((pa(hr, f.left_1) + pa(hr, f.right_1) | 0) % 2 | 0) === 0; }
            function Du(f, m) {
                var w = f.get_wei43m_k$(pi(hr, m.left_1, m.right_1)), x;
                if (w == null)
                    x = null;
                else {
                    var I;
                    e: {
                        for (var A = w.iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                            var C = A.next_20eer_k$();
                            if (C !== m && C.leaf_1) {
                                I = C;
                                break e;
                            }
                        }
                        I = null;
                    }
                    x = I;
                }
                return x;
            }
            function is(f, m) { return pi(hr, f.left_1, f.right_1).equals(pi(hr, m.left_1, m.right_1)); }
            function Bu(f, m, w, x) { var I = Wn(hr, (_a(hr, x.left_1) + _a(hr, x.right_1) | 0) / 2 | 0, (pa(hr, x.left_1) + pa(hr, x.right_1) | 0) / 2 | 0); xh(f, x), Xs(m, w, f, new zi(I, x.left_1, x.apex_1)), Xs(m, w, f, new zi(I, x.apex_1, x.right_1)); }
            function No(f, m, w, x, I) {
                if (I = I === y ? 0 : I, !x.leaf_1)
                    return !0;
                if (!uc(x) || I > 64 || f.get_size_woubt6_k$() > 24e3)
                    return !1;
                var A = Du(m, x);
                return A != null && !is(x, A) && (!No(f, m, w, A, I + 1 | 0) || (A = Du(m, x), A != null && !is(x, A))) ? !1 : (Bu(m, f, w, x), A != null && Bu(m, f, w, A), !0);
            }
            function fc(f, m, w) { return function (x) { var I = _a(hr, x), A = pa(hr, x); return new Zt(f + (I + A * .5) * m, w + A * .8660254037844386 * m); }; }
            function Us(f, m, w, x) { f.add_utx5q5_k$(x), m.add_utx5q5_k$(x); var I = x.a_1; w.add_utx5q5_k$(I); var A = x.b_1; w.add_utx5q5_k$(A); var C = x.c_1; w.add_utx5q5_k$(C); }
            function Ti(f, m) { return Wn(hr, (_a(hr, f) + _a(hr, m) | 0) / 2 | 0, (pa(hr, f) + pa(hr, m) | 0) / 2 | 0); }
            function Hu(f, m, w, x) { f.remove_cedx0m_k$(x); var I = Ti(x.a_1, x.b_1), A = Ti(x.b_1, x.c_1), C = Ti(x.c_1, x.a_1), O = x.size_1 / 2 | 0; Us(f, m, w, new Si(x.a_1, I, C, O)), Us(f, m, w, new Si(I, x.b_1, A, O)), Us(f, m, w, new Si(C, A, x.c_1, O)), Us(f, m, w, new Si(A, C, I, O)); }
            function Yu(f) { return kr([we(f.a_1, f.b_1), we(f.b_1, f.c_1), we(f.c_1, f.a_1)]); }
            function ma(f, m, w) {
                var x = f.get_wei43m_k$(w), I;
                if (x == null) {
                    var A = ar(m(w));
                    f.put_4fpzoq_k$(w, A), I = A;
                }
                else
                    I = x;
                return I;
            }
            function Ws(f, m) { return f.inside_xxxi33_k$(m) ? f.distance_enor6e_k$(m) : -1; }
            function bh(f, m, w, x, I) {
                var A = f.get_wei43m_k$(I), C;
                if (A == null) {
                    var O = Ws(x, ma(m, w, I));
                    f.put_4fpzoq_k$(I, O), C = O;
                }
                else
                    C = A;
                return C;
            }
            function va(f, m, w, x) {
                var I = f.get_wei43m_k$(x), A;
                if (I == null) {
                    var C = w.get_c1px32_k$(x);
                    m.add_utx5q5_k$(C);
                    var O = Dt(m);
                    f.put_4fpzoq_k$(x, O), A = O;
                }
                else
                    A = I;
                return A;
            }
            function Gu(f, m, w, x) { return new fu(m.a_1 === w ? x : f.get_c1px32_k$(m.a_1), m.b_1 === w ? x : f.get_c1px32_k$(m.b_1), m.c_1 === w ? x : f.get_c1px32_k$(m.c_1)); }
            function Ih(f, m, w, x, I, A) {
                if (!f.inside_xxxi33_k$(I) || f.distance_enor6e_k$(I) < .5 * A)
                    return !1;
                var C = Aa(m, x), O;
                e: {
                    var T;
                    if (Qe(C, vt) ? T = C.isEmpty_y1axqb_k$() : T = !1, T) {
                        O = !0;
                        break e;
                    }
                    for (var L = C.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                        var U = L.next_20eer_k$(), H = Gu(w, U, x, I), G = H.component1_7eebsc_k$(), D = H.component2_7eebsb_k$(), Z = H.component3_7eebsa_k$(), V = Gu(w, U, x, w.get_c1px32_k$(x)), te = V.component1_7eebsc_k$(), ee = V.component2_7eebsb_k$(), K = V.component3_7eebsa_k$(), re;
                        if ($r(G, D, Z) > 1e-8) {
                            var se = dh(G, D, Z), ue = dh(te, ee, K);
                            re = se >= Math.min(.35, ue);
                        }
                        else
                            re = !1;
                        if (!re) {
                            O = !1;
                            break e;
                        }
                    }
                    O = !0;
                }
                return O;
            }
            function ss(f, m, w, x) { return f.get_c1px32_k$(w) > 0 === x ? m.get_c1px32_k$(w) : cu(m.get_c1px32_k$(w)); }
            function zo(f, m, w) { return w === 0 || w >= f.get_size_woubt6_k$() && m.get_c1px32_k$(w) < 0; }
            function Oo(f, m, w) { return w < f.get_size_woubt6_k$() ? f.get_c1px32_k$(w) : w + m | 0; }
            function cc() { return wh(), da; }
            function So() { return wh(), mh; }
            function os() { return wh(), vh; }
            function qo() { this.CLEARANCE_1 = .6, this.RIM_REACH_1 = .4, this.RIM_PASSES_1 = 2, this.RIM_MIN_ANGLE_1 = .35, this.GAP_CLEARANCE_1 = 1, this.SQRT3_2__1 = .8660254037844386, this.SQRT2__1 = 1.4142135623730951, this.MAX_CORE_TRIANGLES_1 = 24e3, this.MAX_ROWS_1 = 24; }
            s(qo).layout_wrt6m0_k$ = function (f, m, w, x) {
                var I;
                if (m.isEmpty_y1axqb_k$())
                    I = !0;
                else {
                    var A;
                    e: {
                        var C;
                        if (Qe(m, vt) ? C = m.isEmpty_y1axqb_k$() : C = !1, C) {
                            A = !1;
                            break e;
                        }
                        for (var O = m.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                            var T = O.next_20eer_k$();
                            if (T.get_size_woubt6_k$() < 3) {
                                A = !0;
                                break e;
                            }
                        }
                        A = !1;
                    }
                    I = A;
                }
                if (I)
                    return null;
                var L;
                if (f.equals(os()))
                    L = !0;
                else {
                    var U = x.angle_1;
                    L = Math.abs(U) < 1e-9;
                }
                if (L)
                    return Ka(this, f, m, w, x);
                var H = ni(m), G = H.iterator_jk1svi_k$();
                if (!G.hasNext_bitz1p_k$())
                    throw yr();
                for (var D = G.next_20eer_k$().x_1; G.hasNext_bitz1p_k$();) {
                    var Z = G.next_20eer_k$().x_1, V = D;
                    D = Math.min(V, Z);
                }
                var te = D, ee = H.iterator_jk1svi_k$();
                if (!ee.hasNext_bitz1p_k$())
                    throw yr();
                for (var K = ee.next_20eer_k$().x_1; ee.hasNext_bitz1p_k$();) {
                    var re = ee.next_20eer_k$().x_1, se = K;
                    K = Math.max(se, re);
                }
                var ue = (te + K) * .5, ie = H.iterator_jk1svi_k$();
                if (!ie.hasNext_bitz1p_k$())
                    throw yr();
                for (var le = ie.next_20eer_k$().y_1; ie.hasNext_bitz1p_k$();) {
                    var de = ie.next_20eer_k$().y_1, fe = le;
                    le = Math.min(fe, de);
                }
                var ye = le, me = H.iterator_jk1svi_k$();
                if (!me.hasNext_bitz1p_k$())
                    throw yr();
                for (var $e = me.next_20eer_k$().y_1; me.hasNext_bitz1p_k$();) {
                    var xe = me.next_20eer_k$().y_1, Ie = $e;
                    $e = Math.max(Ie, xe);
                }
                for (var Ee = $e, Ce = new Zt(ue, (ye + Ee) * .5), Se = W(Q(m, 10)), Me = m.iterator_jk1svi_k$(); Me.hasNext_bitz1p_k$();) {
                    for (var ze = Me.next_20eer_k$(), Ne = W(Q(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                        var Ye = Be.next_20eer_k$(), Te = qi(Ce, Ye, -x.angle_1);
                        Ne.add_utx5q5_k$(Te);
                    }
                    Se.add_utx5q5_k$(Ne);
                }
                var Xe = Ka(this, f, Se, w, x), Pe;
                if (Xe == null)
                    return null;
                Pe = Xe;
                for (var He = Pe, ut = H.get_size_woubt6_k$(), We = $s(He.points_1, ut), Ge = W(Q(We, 10)), Fe = We.iterator_jk1svi_k$(); Fe.hasNext_bitz1p_k$();) {
                    var Ve = Fe.next_20eer_k$(), et = Cr(x, Ce, Ve);
                    Ge.add_utx5q5_k$(et);
                }
                for (var pt = $t(H, Ge), st = He.regions_1, ot = W(Q(st, 10)), it = st.iterator_jk1svi_k$(); it.hasNext_bitz1p_k$();) {
                    for (var tt = it.next_20eer_k$(), nt = tt.candidates_1, Ue = W(Q(nt, 10)), rt = nt.iterator_jk1svi_k$(); rt.hasNext_bitz1p_k$();) {
                        var ct = rt.next_20eer_k$(), gt = Cr(x, Ce, ct);
                        Ue.add_utx5q5_k$(gt);
                    }
                    var lt = new Ni(tt.loops_1, Ue, tt.spacing_1);
                    ot.add_utx5q5_k$(lt);
                }
                for (var wt = ot, Mt = He.interior_1, yt = W(Q(Mt, 10)), bt = Mt.iterator_jk1svi_k$(); bt.hasNext_bitz1p_k$();) {
                    var ft = bt.next_20eer_k$(), Ft = Cr(x, Ce, ft);
                    yt.add_utx5q5_k$(Ft);
                }
                return new Hs(pt, He.triangles_1, wt, yt);
            }, s(qo).hexLattice_4y830_k$ = function (f, m, w) {
                if (m <= 0)
                    return F();
                var x = kh(this, f), I = new _i(f, m), A = m * .8660254037844386, C = ae(), O = (x[3] - x[1]) / A, T = Math.floor(O), L = Rt(T), U = x[1] + (x[3] - x[1] - L * A) * .5, H = 0;
                if (H <= L)
                    do {
                        var G = H;
                        H = H + 1 | 0;
                        for (var D = U + G * A, Z = x[0] + ((G % 2 | 0) === 0 ? 0 : m * .5); Z <= x[2];) {
                            var V = new Zt(Z, D);
                            Vi(V, f) && I.distance_enor6e_k$(V) >= w * m && C.add_utx5q5_k$(V), Z = Z + m;
                        }
                    } while (G !== L);
                return C;
            }, s(qo).hexLattice$default_75mfjf_k$ = function (f, m, w, x) { return w = w === y ? .6 : w, x === y ? this.hexLattice_4y830_k$(f, m, w) : x.hexLattice_4y830_k$.call(this, f, m, w); };
            var hr;
            function Xu(f, m, w) { this.opaqueBounds_1 = f, this.opaquePixelCount_1 = m, this.contours_1 = w; }
            function sn(f, m) { this.points_1 = f, this.isHole_1 = m; }
            function ls(f, m, w, x, I) {
                if (x = x === y ? 1 : x, I = I === y ? 1 : I, f <= 0 || m <= 0)
                    return null;
                if (!q(Kt(w.length), E(E(Kt(f), Kt(m)), new b(4, 0)))) {
                    var A = "rgba size " + w.length + " does not match " + f + " x " + m + " x 4";
                    throw d(v(A));
                }
                if (!(1 <= x && x <= 255)) {
                    var C = "alphaThreshold must be in 1..255 (0 marks everything opaque, 256 nothing): " + x;
                    throw d(v(C));
                }
                var O = wo(I, 0), T = a(f, m), L = S((T + 63 | 0) >>> 6 | 0), U = 0, H = 2147483647, G = -1, D = 2147483647, Z = -1, V = 0, te = 0;
                if (te < m)
                    do {
                        var ee = te;
                        te = te + 1 | 0;
                        var K = 0;
                        if (K < f)
                            do {
                                var re = K;
                                K = K + 1 | 0;
                                var se = w[a(V, 4) + 3 | 0] & 255;
                                se >= x && (U = U + 1 | 0, L[V >>> 6 | 0] = Gi(L[V >>> 6 | 0], nn(new b(1, 0), V & 63)), ee < H && (H = ee), ee > G && (G = ee), re < D && (D = re), re > Z && (Z = re)), V = V + 1 | 0;
                            } while (K < f);
                    } while (te < m);
                if (U === 0)
                    return null;
                var ue = new Ks(D, H, (Z - D | 0) + 1 | 0, (G - H | 0) + 1 | 0), ie = new ra(f, m, L), le = Rn(ie, ue), de;
                if (O > 0) {
                    for (var fe = W(Q(le, 10)), ye = le.iterator_jk1svi_k$(); ye.hasNext_bitz1p_k$();) {
                        var me = ye.next_20eer_k$(), $e = Zu(me.points_1, O), xe;
                        $e === me.points_1 ? xe = me : xe = new sn($e, me.isHole_1);
                        var Ie = xe;
                        fe.add_utx5q5_k$(Ie);
                    }
                    de = fe;
                }
                else
                    de = le;
                var Ee = de;
                return new Xu(ue, U, Ee);
            }
            function ra(f, m, w) { this.width_1 = f, this.height_1 = m, this.words_1 = w; }
            s(ra).isOpaque_3y60tn_k$ = function (f, m) {
                if (f < 0 || f >= this.width_1 || m < 0 || m >= this.height_1)
                    return !1;
                var w = a(m, this.width_1) + f | 0;
                return !q(ki(this.words_1[w >>> 6 | 0], nn(new b(1, 0), w & 63)), new b(0, 0));
            };
            function Uu() { this.INITIAL_CAPACITY_1 = 32; }
            function ga() { this.storage_1 = new Int32Array(32), this.size_1 = 0; }
            s(ga).add_6jazo1_k$ = function (f, m) { (this.size_1 + 2 | 0) > this.storage_1.length && (this.storage_1 = Ms(this.storage_1, a(this.storage_1.length, 2))), this.storage_1[this.size_1] = f, this.storage_1[this.size_1 + 1 | 0] = m, this.size_1 = this.size_1 + 2 | 0; }, s(ga).toArray_jjyjqa_k$ = function () { return Ms(this.storage_1, this.size_1); };
            function Wu(f) {
                var m = new b(0, 0), w = f.length / 2 | 0, x = 0;
                if (x < w)
                    do {
                        var I = x;
                        x = x + 1 | 0;
                        var A = (I + 1 | 0) === w ? 0 : I + 1 | 0, C = Kt(f[a(I, 2)]), O = Kt(f[a(I, 2) + 1 | 0]), T = Kt(f[a(A, 2)]), L = Kt(f[a(A, 2) + 1 | 0]);
                        m = ii(m, Ii(E(C, L), E(T, O)));
                    } while (x < w);
                return m;
            }
            function Rn(f, m) {
                var w = ae(), x = S((a(f.width_1, f.height_1) + 63 | 0) >>> 6 | 0), I = m.top_1, A = m.top_1 + m.height_1 | 0;
                if (I < A)
                    do {
                        var C = I;
                        I = I + 1 | 0;
                        var O = m.left_1, T = m.left_1 + m.width_1 | 0;
                        if (O < T)
                            e: do {
                                var L = O;
                                if (O = O + 1 | 0, !f.isOpaque_3y60tn_k$(L, C) || f.isOpaque_3y60tn_k$(L, C - 1 | 0))
                                    continue e;
                                var U = a(C, f.width_1) + L | 0;
                                if (!q(ki(x[U >>> 6 | 0], nn(new b(1, 0), U & 63)), new b(0, 0)))
                                    continue e;
                                w.add_utx5q5_k$(Ku(f, x, L, C));
                            } while (O < T);
                    } while (I < A);
                return w;
            }
            function Ku(f, m, w, x) {
                var I = new ga, A = w, C = x, O = 1, T = 0;
                I.add_6jazo1_k$(A, C);
                e: for (;;) {
                    if (O === 1) {
                        var L = a(C, f.width_1) + A | 0;
                        m[L >>> 6 | 0] = Gi(m[L >>> 6 | 0], nn(new b(1, 0), L & 63));
                    }
                    A = A + O | 0, C = C + T | 0;
                    var U = f.isOpaque_3y60tn_k$(A + (((O + T | 0) - 1 | 0) / 2 | 0) | 0, C + (((T - O | 0) - 1 | 0) / 2 | 0) | 0), H = f.isOpaque_3y60tn_k$(A + (((O - T | 0) - 1 | 0) / 2 | 0) | 0, C + (((T + O | 0) - 1 | 0) / 2 | 0) | 0), G, D;
                    if (U && H ? (G = T, D = -O | 0) : H ? (G = O, D = T) : (G = -T | 0, D = O), A === w && C === x && G === 1 && D === 0)
                        break e;
                    (G !== O || D !== T) && I.add_6jazo1_k$(A, C), O = G, T = D;
                }
                var Z = I.toArray_jjyjqa_k$();
                return new sn(Z, xi(Wu(Z), new b(0, 0)) < 0);
            }
            function Ju() { this.INITIAL_CAPACITY_1 = 64; }
            function hs() { this.storage_1 = new Int32Array(64), this.size_1 = 0; }
            s(hs).push_w5xqdu_k$ = function (f) { this.size_1 === this.storage_1.length && (this.storage_1 = Ms(this.storage_1, a(this.storage_1.length, 2))), this.storage_1[this.size_1] = f, this.size_1 = this.size_1 + 1 | 0; }, s(hs).pop_2dsh_k$ = function () { return this.size_1 = this.size_1 - 1 | 0, this.storage_1[this.size_1]; }, s(hs).isNotEmpty_cjxbwk_k$ = function () { return this.size_1 > 0; };
            function Zu(f, m) {
                var w = f.length / 2 | 0;
                if (w < 4)
                    return f;
                var x = 0, I = new b(-1, -1), A = 1;
                if (A < w)
                    do {
                        var C = A;
                        A = A + 1 | 0;
                        var O = Kt(f[a(C, 2)] - f[0] | 0), T = Kt(f[a(C, 2) + 1 | 0] - f[1] | 0), L = ii(E(O, O), E(T, T));
                        xi(L, I) > 0 && (I = L, x = C);
                    } while (A < w);
                var U = xs(w);
                U[0] = !0, U[x] = !0;
                var H = m * m, G = new hs;
                G.push_w5xqdu_k$(0), G.push_w5xqdu_k$(x), G.push_w5xqdu_k$(x), G.push_w5xqdu_k$(w);
                e: for (; G.isNotEmpty_cjxbwk_k$();) {
                    var D = G.pop_2dsh_k$(), Z = G.pop_2dsh_k$();
                    if ((D - Z | 0) < 2)
                        continue e;
                    var V = a(Z % w | 0, 2), te = a(D % w | 0, 2), ee = -1, K = -1, re = Z + 1 | 0;
                    if (re < D)
                        do {
                            var se = re;
                            re = re + 1 | 0;
                            var ue = a(se % w | 0, 2), ie = us(f[ue], f[ue + 1 | 0], f[V], f[V + 1 | 0], f[te], f[te + 1 | 0]);
                            ie > K && (K = ie, ee = se);
                        } while (re < D);
                    K > H && (U[ee % w | 0] = !0, G.push_w5xqdu_k$(Z), G.push_w5xqdu_k$(ee), G.push_w5xqdu_k$(ee), G.push_w5xqdu_k$(D));
                }
                var le = 0, de = 0;
                if (de < w)
                    do {
                        var fe = de;
                        de = de + 1 | 0, U[fe] && (le = le + 1 | 0);
                    } while (de < w);
                if (le < 3 || le === w)
                    return f;
                var ye = new Int32Array(a(le, 2)), me = 0, $e = 0;
                if ($e < w)
                    do {
                        var xe = $e;
                        $e = $e + 1 | 0, U[xe] && (ye[me] = f[a(xe, 2)], ye[me + 1 | 0] = f[a(xe, 2) + 1 | 0], me = me + 2 | 0);
                    } while ($e < w);
                return ye;
            }
            function us(f, m, w, x, I, A) {
                var C = Kt(I - w | 0), O = Kt(A - x | 0), T = Kt(f - w | 0), L = Kt(m - x | 0), U = ii(E(C, C), E(O, O));
                if (q(U, new b(0, 0)))
                    return $i(ii(E(T, T), E(L, L)));
                var H = ii(E(T, C), E(L, O));
                if (xi(H, new b(0, 0)) <= 0)
                    return $i(ii(E(T, T), E(L, L)));
                if (xi(H, U) >= 0) {
                    var G = Kt(f - I | 0), D = Kt(m - A | 0);
                    return $i(ii(E(G, G), E(D, D)));
                }
                var Z = Ii(E(T, O), E(L, C));
                return $i(Z) * $i(Z) / $i(U);
            }
            function Ks(f, m, w, x) { this.left_1 = f, this.top_1 = m, this.width_1 = w, this.height_1 = x; }
            s(Ks).toString = function () { return "LayerBounds(left=" + this.left_1 + ", top=" + this.top_1 + ", width=" + this.width_1 + ", height=" + this.height_1 + ")"; }, s(Ks).hashCode = function () { var f = this.left_1; return f = a(f, 31) + this.top_1 | 0, f = a(f, 31) + this.width_1 | 0, f = a(f, 31) + this.height_1 | 0, f; }, s(Ks).equals = function (f) { return this === f ? !0 : !(!(f instanceof Ks) || this.left_1 !== f.left_1 || this.top_1 !== f.top_1 || this.width_1 !== f.width_1 || this.height_1 !== f.height_1); }, du = new Gn, cr = new Ss, fl = new nh, ah = new Ts, Un = new an, hr = new qo;
            function hn(f) { f.adaptiveMeshOracle = As; }
            return hn(t), t;
        }), e["umamo-reference"];
    }).call({}).adaptiveMeshOracle;
    function ld(e, t, { spacing: n = 12, edgeMode: a = 0, id: i = `mesh:${t.id}` } = {}) {
        if (!Number.isInteger(n) || n < 4 || n > 64)
            throw new RangeError("Automatic mesh spacing must be an integer from 4 to 64");
        if (a !== 0 && a !== 1 && a !== 2)
            throw new RangeError("Invalid automatic mesh edge mode");
        if (t.kind !== "raster" || !t.textureId)
            throw new RangeError(`Automatic mesh requires raster texture: ${t.id}`);
        const s = e.textures?.find(g => g.id === t.textureId);
        if (!s)
            throw new RangeError(`Missing raster texture: ${t.id}`);
        const [l, o, c, u] = t.bounds;
        if (c - l !== s.width || u - o !== s.height)
            throw new RangeError(`Automatic mesh requires unscaled raster bounds: ${t.id}`);
        if (s.width * s.height > 1048576)
            throw new RangeError("Automatic mesh pixel budget");
        if (!s.rgba.some((g, k) => k % 4 === 3 && g > 0))
            throw new RangeError(`Empty raster silhouette: ${t.id}`);
        const _ = JSON.parse(Vp(s.width, s.height, Int32Array.from(s.rgba), n, a, 0)), p = _.positions.map((g, k) => g + (k % 2 === 0 ? l : o)), v = _.positions.map((g, k) => g / (k % 2 === 0 ? s.width : s.height)), d = _.indices;
        if (p.length > 131072)
            throw new RangeError("Automatic mesh vertex budget");
        if (d.length > 196608)
            throw new RangeError("Automatic mesh triangle budget");
        if (!d.length)
            throw new RangeError(`Empty raster silhouette: ${t.id}`);
        if (e.meshes.some(g => g.id === i))
            throw new RangeError(`Generated mesh ID collision: ${i}`);
        return { id: i, parentId: null, textureId: s.id, uvs: new Float32Array(v), grid: { axes: [], cellCount: 1 }, forms: [new Float32Array(p)], indices: new Uint16Array(d) };
    }
    function hd(e) {
        const t = e.authoring?.generation;
        if (t?.generated) {
            if (!(Object.keys(t.pendingClassifications).length || t.refreshLayerIds.length || e.authoring.layers.some(B => B.kind === "raster" && !t.referenceLayerIds.includes(B.id) && !t.layerIds.includes(B.id))))
                return e;
            if (!t.baseline)
                throw new RangeError("Generation baseline missing; cannot safely migrate legacy workspace");
            const g = hd({ ...e, meshes: e.authoring?.regeneration ? t1(e) : e.meshes, parameters: e.parameters.filter(B => !t.baseline.parameters.some(ne => ne.id === B.id)), authoring: { ...e.authoring, warps: e.authoring.warps?.filter(B => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(B.id)), hairPhysics: e.authoring.hairPhysics?.filter(B => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(B.id)), appearanceForms: [], regeneration: void 0, generation: { ...t, generated: !1 } } }), k = t.baseline, y = (B, ne) => JSON.stringify(B) === JSON.stringify(ne), j = (B, ne, Y) => {
                const ce = {};
                for (const Q of new Set([...Object.keys(B), ...Object.keys(ne), ...Object.keys(Y)])) {
                    const he = (J, we, ae) => {
                        if (y(we, J))
                            return ae;
                        if (we === void 0 || ae === void 0)
                            return we;
                        if (Array.isArray(J) && Array.isArray(we) && Array.isArray(ae) && J.length === we.length && J.length === ae.length && J.every(W => W && typeof W == "object" && !Array.isArray(W)))
                            return ae.map((W, Re) => he(J[Re], we[Re], W));
                        if (J && we && ae && typeof J == "object" && typeof we == "object" && typeof ae == "object" && !Array.isArray(J) && !Array.isArray(we) && !Array.isArray(ae)) {
                            const W = J, Re = we, qe = ae;
                            return Object.fromEntries([...new Set([...Object.keys(W), ...Object.keys(Re), ...Object.keys(qe)])].map(De => [De, he(W[De], Re[De], qe[De])]).filter(([, De]) => De !== void 0));
                        }
                        return we;
                    }, ve = he(B[Q], ne[Q], Y[Q]);
                    ve !== void 0 && (ce[Q] = ve);
                }
                return ce;
            }, b = B => Object.fromEntries(B.map(ne => [ne.id, ne])), E = structuredClone(Object.values(j(b(k.parameters), b(e.parameters.filter(B => k.parameters.some(ne => ne.id === B.id))), b(g.parameters.filter(B => !e.parameters.some(ne => ne.id === B.id) || k.parameters.some(ne => ne.id === B.id)))))), M = B => Object.fromEntries(B.map(ne => [ne.meshId, ne])), R = M(k.appearance), q = M(e.authoring.appearanceForms ?? []), S = Object.values(j(R, q, M(g.authoring.appearanceForms ?? []))).map(B => {
                const ne = R[B.meshId], Y = q[B.meshId], ce = g.authoring.appearanceForms?.find(we => we.meshId === B.meshId);
                if (!ne || !Y || !ce || y(ne, Y) || y(ne, ce))
                    return B;
                const Q = new Map;
                for (const we of [ne, Y, ce])
                    for (const ae of we.axes)
                        Q.set(ae.parameterId, [...new Set([...Q.get(ae.parameterId) ?? [], ...ae.keys])].sort((W, Re) => W - Re));
                const he = [...Q].filter(([we]) => g.parameters.some(ae => ae.id === we)).map(([we, ae]) => ({ parameterId: we, keys: ae })), ve = fr(he), J = (we, ae) => {
                    const W = cn(fr(we.axes), Object.fromEntries(we.axes.map(qe => [qe.parameterId, Math.max(qe.keys[0], Math.min(qe.keys.at(-1), ae[qe.parameterId] ?? e.parameters.find(De => De.id === qe.parameterId)?.defaultValue ?? qe.keys[0]))])));
                    if (!W)
                        throw new RangeError("Cannot sample regeneration channel residual");
                    const Re = { opacity: 0, drawOrder: 0, multiply: [0, 0, 0], screen: [0, 0, 0] };
                    for (const qe of W) {
                        const De = we.forms[qe.linearIndex];
                        Re.opacity += De.opacity * qe.weight, Re.drawOrder += De.drawOrder * qe.weight;
                        for (let mt = 0; mt < 3; mt++)
                            Re.multiply[mt] += De.multiply[mt] * qe.weight, Re.screen[mt] += De.screen[mt] * qe.weight;
                    }
                    return Re;
                };
                return { ...ce, axes: he, forms: Array.from({ length: ve.cellCount }, (we, ae) => {
                        const W = {};
                        let Re = 1;
                        for (const Nt of he)
                            W[Nt.parameterId] = Nt.keys[Math.floor(ae / Re) % Nt.keys.length], Re *= Nt.keys.length;
                        const qe = J(ne, W), De = J(Y, W), mt = J(ce, W);
                        return { opacity: mt.opacity + De.opacity - qe.opacity, drawOrder: mt.drawOrder + De.drawOrder - qe.drawOrder, multiply: mt.multiply.map((Nt, Lt) => Nt + De.multiply[Lt] - qe.multiply[Lt]), screen: mt.screen.map((Nt, Lt) => Nt + De.screen[Lt] - qe.screen[Lt]) };
                    }) };
            });
            for (const B of [...S, ...e.authoring.appearanceForms ?? []])
                for (const ne of B.axes) {
                    const Y = E.find(ce => ce.id === ne.parameterId);
                    Y && (Y.min = Math.min(Y.min, ...ne.keys), Y.max = Math.max(Y.max, ...ne.keys));
                }
            const F = e.authoring?.regeneration ? kf({ ...e, authoring: { ...e.authoring, appearanceForms: [] } }, Ml(g)).document : g;
            return { ...g, meshes: F.meshes, parameters: [...F.parameters.filter(B => !g.parameters.some(ne => ne.id === B.id) && F.meshes.some(ne => ne.grid.axes.some(Y => Y.parameterId === B.id))), ...e.parameters.filter(B => !k.parameters.some(ne => ne.id === B.id)), ...E], authoring: { ...g.authoring, regeneration: F.authoring?.regeneration, appearanceForms: S } };
        }
        if (e.authoring) {
            const d = [...e.meshes], g = e.authoring.layers.map(k => {
                if (k.meshId || e.authoring?.generation?.referenceLayerIds.includes(k.id) || k.kind === "group")
                    return k;
                const y = ld({ ...e, meshes: d }, k);
                return d.push(y), { ...k, meshId: y.id };
            });
            e = { ...e, meshes: d, authoring: { ...e.authoring, layers: g } };
        }
        const n = e.authoring;
        if (!n?.layers.length)
            throw new RangeError("rig_generate requires authoring layers");
        const a = n.layers.filter(d => d.kind === "raster" && !n.generation?.referenceLayerIds.includes(d.id)), i = [], s = new Map;
        for (const d of a) {
            const g = Yn(e, d.id), k = g.parameter.trim(), y = g.type === "PRESET" && g.role === "IRIDES" && (g.side === "LEFT" || g.side === "RIGHT") && !k && g.switch_id === 0, j = g.type === "PRESET" && g.role === "EYEBROW" && (g.side === "LEFT" || g.side === "RIGHT") && !k && g.switch_id === 0, b = g.type === "PRESET" && g.role === "EYEWHITE" && (g.side === "LEFT" || g.side === "RIGHT") && !k && g.switch_id === 0, E = g.type === "PRESET" && g.role === "MOUTH" && g.side === "NONE" && !k && g.switch_id === 0;
            if (g.type === "PRESET" && ["FRONT_HAIR", "BACK_HAIR", "FACE", "FACE_DETAIL", "NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR", "HEADWEAR", "EAR", "NOSE"].includes(g.role) && (g.side === "NONE" || g.role === "LEGWEAR" || g.role === "FOOTWEAR" || g.role === "HANDWEAR" && (g.side === "LEFT" || g.side === "RIGHT")) && !k && g.switch_id === 0)
                continue;
            if (!b && !E && !j && !y && (g.type === "PRESET" || !k || g.role !== "UNKNOWN" || g.side !== "NONE"))
                throw new RangeError(`Unsupported rig_generate classification: ${d.id}; supported: UNKNOWN/NONE custom TOGGLE or SWITCH with parameter`);
            if (!d.meshId)
                throw new RangeError(`Layer has no editable mesh: ${d.id}`);
            for (const R of [d.meshId]) {
                if (!e.meshes.some(q => q.id === R))
                    throw new RangeError(`Missing mesh: ${R}`);
                if (a.some(q => q.id !== d.id && q.meshId === R))
                    throw new RangeError(`Shared generated mesh: ${R}`);
                if (n.appearanceForms?.some(q => q.meshId === R))
                    throw new RangeError(`Existing appearance edits require unsupported generation baseline: ${R}`);
            }
            if (j || y || b || E) {
                const R = E ? "ParamMouthForm" : b ? `ParamEye${g.side === "LEFT" ? "L" : "R"}Open` : y ? "ParamEyeBallForm" : g.side === "LEFT" ? "ParamBrowLY" : "ParamBrowRY";
                if (e.parameters.some(S => S.id === R))
                    throw new RangeError(`Existing parameter: ${R}`);
                const q = e.meshes.find(S => S.id === d.meshId);
                if (q.grid.axes.length || q.parentId !== null)
                    throw new RangeError("Eyebrow preset requires an unrigged canvas-space mesh");
                i.push({ meshId: d.meshId, parameterId: R, height: d.bounds[3], expression: E ? "mouth" : b ? "blink" : void 0, bounds: d.bounds, ...y ? { pivot: Zp(e.textures?.find(S => S.id === d.textureId), d.bounds) } : {} });
                continue;
            }
            const M = s.get(k);
            if (M && M.type !== g.type)
                throw new RangeError(`Conflicting parameter types: ${k}`);
            if (e.parameters.some(R => R.id === k))
                throw new RangeError(`Existing parameter requires unsupported generation baseline: ${k}`);
            M ? M.ids.push(g.switch_id) : s.set(k, { type: g.type, ids: [g.switch_id] });
        }
        const l = [], o = new Map;
        for (const [d, g] of s) {
            const k = g.type === "TOGGLE" ? [0, 1] : [...new Set(g.ids)].sort((y, j) => y - j);
            if (k.length < 2)
                throw new RangeError(`Switch requires at least two distinct IDs: ${d}`);
            o.set(d, k), l.push({ id: d, name: d, min: k[0], max: k[k.length - 1], defaultValue: k[0] });
        }
        const c = [];
        for (const d of a) {
            if (Yn(e, d.id).type === "PRESET")
                continue;
            const g = Yn(e, d.id), k = g.parameter.trim(), y = o.get(k);
            for (const j of [d.meshId]) {
                const b = n.appearances?.find(E => E.meshId === j);
                c.push({ meshId: j, axes: [{ parameterId: k, keys: y }], forms: y.map(E => ({ opacity: g.type === "TOGGLE" ? E : E === g.switch_id ? 1 : 0, drawOrder: b?.drawOrder ?? 0, multiply: b?.multiply ?? [1, 1, 1], screen: b?.screen ?? [0, 0, 0] })) });
            }
        }
        const u = Xp(e, a.map(d => ({ ...d, classificationOverride: Yn(e, d.id) })), l), _ = [...e.meshes];
        for (const d of new Set(i.map(g => g.parameterId)))
            l.push({ id: d, min: d.endsWith("Open") ? 0 : -1, max: 1, defaultValue: d.endsWith("Open") ? 1 : 0 });
        i.some(d => d.expression === "mouth") && l.push({ id: "ParamMouthOpenY", min: 0, max: 1, defaultValue: 0 });
        for (const d of i) {
            const g = _.findIndex(b => b.id === d.meshId), k = _[g], y = n.canvas.height, j = d.expression ? Kp(Array.from(k.forms[0]), d.bounds, [0, 0, n.canvas.width, y], d.expression) : d.pivot ? Jp(k.forms[0], ...d.pivot, y, y) : Qp(k.forms[0].length / 2, d.height, y);
            _[g] = { ...k, grid: fr(d.expression === "mouth" ? [{ parameterId: d.parameterId, keys: [-1, 0, 1] }, { parameterId: "ParamMouthOpenY", keys: [0, 1] }] : [{ parameterId: d.parameterId, keys: d.expression === "blink" ? [0, 1] : [-1, 0, 1] }]), forms: j.map(b => Float32Array.from(k.forms[0], (E, M) => Math.fround(E + Math.fround(b[M] * (d.expression ? 1 : y))))) };
        }
        const p = { ...e, parameters: [...e.parameters, ...l], meshes: _, authoring: { ...n, ...u, appearanceForms: [...n.appearanceForms ?? [], ...c], layers: n.layers.map(d => a.includes(d) ? { ...d, classificationOverride: Yn(e, d.id) } : d), generation: { generated: !0, layerIds: a.map(d => d.id), pendingClassifications: {}, referenceLayerIds: [...n.generation?.referenceLayerIds ?? []], refreshLayerIds: [], baseline: { parameters: structuredClone(l.filter(d => c.some(g => g.axes.some(k => k.parameterId === d.id)) || i.some(g => g.parameterId === d.id))), appearance: structuredClone(c) } } } }, v = Yp(p);
        return kf(v, Ml(v), !0).document;
    }
    const e1 = [{ type: "rig.generate", schema: oe({ type: { const: "rig.generate" } }), parse(e) { return ge(e, ["type"]), { type: "rig.generate" }; }, apply(e, t) {
                if (t.type !== "rig.generate")
                    throw new RangeError("Command mismatch");
                return hd(e);
            } }];
    function t1(e) {
        const t = e.authoring.regeneration.baseline;
        return e.meshes.map(n => {
            const a = t.meshes.find(o => o.id === n.id);
            if (!a)
                return n;
            const i = fr(a.grid), s = cn(i, Object.fromEntries(i.axes.map(o => { const c = t.parameters.find(u => u.id === o.parameterId); return [o.parameterId, c?.defaultValue ?? 0]; })));
            if (!s)
                throw new RangeError("Cannot sample generated neutral geometry");
            const l = new Float32Array(a.forms[0].length);
            for (let o = 0; o < l.length; o++) {
                let c = 0;
                for (const u of s)
                    c += a.forms[u.linearIndex][o] * u.weight;
                l[o] = c;
            }
            return { ...n, grid: fr([]), forms: [l] };
        });
    }
    const If = { type: "array", items: pe }, r1 = [{ type: "layer.tag", schema: oe({ type: { const: "layer.tag" }, layer_ids: { type: "array", items: pe, minItems: 1, maxItems: 128, uniqueItems: !0 }, set: If, add: If, remove: If }, ["type", "layer_ids"]), parse(e) {
                if (ge(e, ["type", "layer_ids", "set", "add", "remove"]), !Array.isArray(e.layer_ids) || e.layer_ids.length < 1 || e.layer_ids.length > 128)
                    throw new RangeError("Give 1..128 layer_ids");
                const t = e.layer_ids.map(ke);
                if (new Set(t).size !== t.length)
                    throw new RangeError("layer_ids repeats a layer");
                const n = { type: "layer.tag", layer_ids: t };
                for (const a of ["set", "add", "remove"])
                    e[a] !== void 0 && (n[a] = Ch(e[a]));
                if (n.set === void 0 && !n.add?.length && !n.remove?.length)
                    throw new RangeError("Give set, add or remove");
                if (n.set !== void 0 && (n.add?.length || n.remove?.length))
                    throw new RangeError("Use set or add/remove, not both");
                return n;
            }, apply(e, t) {
                if (t.type !== "layer.tag")
                    throw new RangeError("Invalid layer tag");
                const n = structuredClone(e);
                for (const a of t.layer_ids) {
                    const i = n.authoring?.layers.find(s => s.id === a);
                    if (!i)
                        throw new RangeError("Layer not found: " + a);
                    i.tags = Ch(t.set ?? [...(i.tags ?? []).filter(s => !t.remove?.includes(s)), ...t.add ?? []]), Ac(i.tags);
                }
                return n;
            } }], n1 = [{ type: "reference.edit", schema: oe({ type: { const: "reference.edit" }, action: { enum: ["create", "update", "delete", "order", "fit"] }, id: pe, index: { type: "integer", minimum: 0 }, textureId: pe, rect: oe({ left: { type: "number" }, top: { type: "number" }, width: { type: "number" }, height: { type: "number" } }), rotation: { type: "number" }, flipX: { type: "boolean" }, flipY: { type: "boolean" }, pins: { type: "array", maxItems: 256, items: { type: "object", minProperties: 1, additionalProperties: { type: "number" } } }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["type", "action", "id"]), parse(e) {
                const t = ke(e.action);
                if (!["create", "update", "delete", "order", "fit"].includes(t))
                    throw new RangeError("Invalid reference action");
                ge(e, ["type", "action", "id", ...t === "order" ? ["index"] : t === "fit" ? ["rect"] : t === "delete" ? [] : ["textureId", "rect", "rotation", "opacity", "flipX", "flipY", "pins"]]);
                const n = ke(e.id);
                if (n.length > 256)
                    throw new RangeError("Reference id budget");
                const a = { type: "reference.edit", action: t, id: n };
                if (t === "order" && (a.index = Ae(e.index), !Number.isInteger(a.index) || a.index < 0))
                    throw new RangeError("Invalid order index");
                for (const i of ["flipX", "flipY"])
                    if (e[i] !== void 0) {
                        if (typeof e[i] != "boolean")
                            throw new RangeError("Expected boolean");
                        a[i] = e[i];
                    }
                if (e.pins !== void 0) {
                    if (!Array.isArray(e.pins) || e.pins.length > 256)
                        throw new RangeError("Pin budget");
                    a.pins = e.pins.map(i => {
                        if (!dn(i) || !Object.keys(i).length)
                            throw new RangeError("Expected parameter pose");
                        return Object.fromEntries(Object.entries(i).map(([s, l]) => [s, Ae(l)]));
                    });
                }
                if (e.textureId !== void 0 && (a.textureId = ke(e.textureId)), e.rect !== void 0) {
                    if (!dn(e.rect))
                        throw new RangeError("Expected rectangle");
                    if (ge(e.rect, ["left", "top", "width", "height"]), a.rect = { left: Ae(e.rect.left), top: Ae(e.rect.top), width: Ae(e.rect.width), height: Ae(e.rect.height) }, Object.values(a.rect).some(i => Math.abs(i) > 1e6) || a.rect.width <= 0 || a.rect.height <= 0)
                        throw new RangeError("Invalid reference rectangle");
                }
                if (e.rotation !== void 0 && (a.rotation = Ae(e.rotation), Math.abs(a.rotation) > 36e4))
                    throw new RangeError("Rotation budget");
                if (e.opacity !== void 0 && (a.opacity = Ae(e.opacity), a.opacity < 0 || a.opacity > 1))
                    throw new RangeError("Opacity range");
                if (t === "create" && (!a.textureId || !a.rect))
                    throw new RangeError("Creation requires textureId and rect (Web has no source canvas)");
                if (t === "update" && Object.keys(a).length === 3)
                    throw new RangeError("Empty reference update");
                return a;
            }, apply(e, t) {
                if (t.type !== "reference.edit")
                    throw new RangeError("Wrong command");
                const n = [...e.viewAssets?.references ?? []], a = n.findIndex(i => i.id === t.id);
                if (t.action === "create" ? a !== -1 : a === -1)
                    throw new RangeError("Reference id missing or already exists");
                if (t.action === "delete")
                    n.splice(a, 1);
                else if (t.action === "order") {
                    if (t.index >= n.length)
                        throw new RangeError("Reference order index");
                    n.splice(t.index, 0, n.splice(a, 1)[0]);
                }
                else {
                    const i = n[a], s = t.textureId ?? i?.textureId;
                    if (!e.textures?.some(c => c.id === s))
                        throw new RangeError("Unknown registered texture");
                    let l = t.rect ?? i?.rect;
                    if (t.action === "fit") {
                        const c = e.textures.find(d => d.id === s), u = t.rect ?? { left: -1, top: -1, width: 2, height: 2 }, _ = Math.min(u.width / c.width, u.height / c.height), p = c.width * _, v = c.height * _;
                        l = { left: u.left + (u.width - p) / 2, top: u.top + (u.height - v) / 2, width: p, height: v };
                    }
                    const o = { ...i, ...t.flipX !== void 0 ? { flipX: t.flipX } : {}, ...t.flipY !== void 0 ? { flipY: t.flipY } : {}, ...t.pins !== void 0 ? { pins: t.pins } : {}, id: t.id, textureId: s, rect: l, rotation: t.action === "fit" ? 0 : t.rotation ?? i?.rotation ?? 0, opacity: t.opacity ?? i?.opacity ?? .5 };
                    t.action === "create" ? n.push(o) : n[a] = o;
                }
                return { ...e, viewAssets: { references: n, materials: e.viewAssets?.materials ?? [] } };
            } }];
    function a1(e, t, n) {
        const a = e.authoring, i = a?.warps ?? [];
        for (const s of t) {
            const l = i.filter(c => c.meshIds.includes(s.id));
            let o = l.find(c => !l.some(u => u.parentId === c.id));
            for (; o;) {
                const c = sa(fr(o.axes), o.forms.map(y => Float32Array.from(y)), n);
                if (!c)
                    throw new RangeError("Missing warp form");
                const u = Array.from(c), _ = [...a?.swings?.filter(y => y.warpId === o.id) ?? []], p = y => y.swingNative && (y.swingNative.shape.fulcrum === "TOP" || y.swingNative.shape.fulcrum === "BOTTOM") == (y.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                _.sort((y, j) => p(y) - p(j));
                for (const y of _) {
                    if (y.swingNative) {
                        const M = y.swingNative, R = M.parameterIds.map(S => { const F = e.parameters.find(ne => ne.id === S), B = n[S] ?? F.defaultValue; return B >= F.defaultValue ? (B - F.defaultValue) / (F.max - F.defaultValue || 1) : (B - F.defaultValue) / (F.defaultValue - F.min || 1); }), q = Zc(u, o.rows, o.cols, M.shape, R, Array.from(c), M.scale[0], M.scale[1]);
                        c.set(q);
                        continue;
                    }
                    const j = e.parameters.find(M => M.id === y.parameterId), b = n[j.id] ?? j.defaultValue, E = b >= j.defaultValue ? (b - j.defaultValue) / (j.max - j.defaultValue || 1) : (b - j.defaultValue) / (j.defaultValue - j.min || 1);
                    for (let M = 0; M < c.length; M += 2) {
                        const R = Math.floor(M / 2 / (o.cols + 1)) / o.rows;
                        c[M + (y.axis === "x" ? 0 : 1)] = c[M + (y.axis === "x" ? 0 : 1)] + E * y.amplitude * R;
                    }
                }
                const [v, d, g, k] = o.bounds;
                for (let y = 0; y < s.positions.length; y += 2) {
                    const j = (s.positions[y] - v) / g, b = (s.positions[y + 1] - d) / k;
                    qh(c, o.cols, o.rows, o.bilinear, j, b, s.positions, y) || Th(c, o.cols, o.rows, j, b, s.positions, y);
                }
                o = i.find(y => y.id === o.parentId);
            }
        }
        for (const s of a?.glues ?? []) {
            const l = t.find(u => u.id === s.meshA), o = t.find(u => u.id === s.meshB);
            if (!l || !o)
                continue;
            const c = gf(e, s.id, n);
            for (const u of s.pairs)
                for (let _ = 0; _ < 2; _++) {
                    const p = u.a * 2 + _, v = u.b * 2 + _, d = l.positions[p], g = o.positions[v];
                    l.positions[p] = d + (g - d) * u.weightA * c, o.positions[v] = g + (d - g) * u.weightB * c;
                }
        }
    }
    function ud(e, t, n, a) {
        const i = e.authoring?.appearances?.find(_ => _.meshId === t)?.partId ?? null, s = b_(e, t, i ?? a), l = e.authoring?.appearanceForms?.find(_ => _.meshId === t);
        s.visible = Ba(e, { kind: "mesh", id: t })?.visible ?? s.visible;
        const o = Object.fromEntries(e.parameters.map(_ => [_.id, Math.max(_.min, Math.min(_.max, n[_.id] ?? _.defaultValue))]));
        if (l) {
            const _ = cn(fr(l.axes), o);
            if (!_)
                s.visible = !1;
            else {
                let p = 0, v = 0;
                const d = [0, 0, 0], g = [0, 0, 0];
                for (const k of _) {
                    const y = l.forms[k.linearIndex];
                    p += y.opacity * k.weight, v += y.drawOrder * k.weight;
                    for (const j of [0, 1, 2])
                        d[j] += y.multiply[j] * k.weight, g[j] += y.screen[j] * k.weight;
                }
                s.opacity *= p, s.drawOrder = v, s.multiply = d, s.screen = g;
            }
        }
        Object.assign(s, Ba(e, { kind: "mesh", id: t })), Object.assign(s, vf(s, Ko(e, { kind: "mesh", id: t }, o)));
        const c = sp(e, t, o);
        s.opacity *= c.opacity, s.multiply = s.multiply.map((_, p) => _ * c.multiply[p]), s.screen = s.screen.map((_, p) => _ + c.screen[p] - _ * c.screen[p]);
        let u = s.partId;
        for (; u !== null && u !== a;) {
            const _ = e.authoring.parts.find(v => v.id === u), p = e.authoring?.partForms?.find(v => v.partId === u);
            if (e.authoring?.objectBlendShapes?.some(v => v.target.kind === "part" && v.target.id === u) || Ba(e, { kind: "part", id: u })) {
                const v = vf(Fh(e, { kind: "part", id: u }, o), Ko(e, { kind: "part", id: u }, o));
                p && !_.offscreen && Ba(e, { kind: "part", id: u })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(k => k.target.kind === "part" && k.target.id === u) && (v.opacity *= _.opacity), s.opacity *= v.opacity;
                const d = [0, 0, 0], g = [0, 0, 0];
                for (const k of [0, 1, 2]) {
                    g[k] = s.screen[k] * v.multiply[k] * (1 - v.screen[k]) + v.screen[k];
                    const y = s.multiply[k] * (1 - s.screen[k]) * v.multiply[k] * (1 - v.screen[k]);
                    d[k] = 1 - g[k] > 1e-12 ? y / (1 - g[k]) : 0;
                }
                s.multiply = d, s.screen = g;
            }
            else if (p) {
                const v = cn(fr(p.axes), o);
                if (!v)
                    s.opacity = 0;
                else {
                    let d = 0;
                    const g = [0, 0, 0], k = [0, 0, 0];
                    for (const b of v) {
                        const E = p.forms[b.linearIndex];
                        d += E.opacity * b.weight;
                        for (const M of [0, 1, 2])
                            g[M] += (E.multiply?.[M] ?? 1) * b.weight, k[M] += (E.screen?.[M] ?? 0) * b.weight;
                    }
                    s.opacity *= d * (_.offscreen ? 1 : _.opacity);
                    const y = [0, 0, 0], j = [0, 0, 0];
                    for (const b of [0, 1, 2]) {
                        j[b] = s.screen[b] * g[b] * (1 - k[b]) + k[b];
                        const E = s.multiply[b] * (1 - s.screen[b]) * g[b] * (1 - k[b]);
                        y[b] = 1 - j[b] > 1e-12 ? E / (1 - j[b]) : 0;
                    }
                    s.multiply = y, s.screen = j;
                }
            }
            else
                s.opacity *= _.opacity;
            s.visible &&= Ba(e, { kind: "part", id: _.id })?.visible ?? _.visible, u = _.parentId;
        }
        return s;
    }
    function Ef(e, t) {
        const n = e.authoring?.bones ?? [], a = new Map;
        function i(s) {
            const l = a.get(s);
            if (l)
                return l;
            const o = n.find(y => y.id === s), c = e.parameters.find(y => y.id === o.parameterId), u = Math.max(c.min, Math.min(c.max, t[o.parameterId] ?? c.defaultValue)) * o.direction * Math.PI / 180, _ = Math.cos(u), p = Math.sin(u), [v, d] = o.head, g = [_, p, -p, _, v - _ * v + p * d, d - p * v - _ * d], k = Al(o.parentId === null ? lo : i(o.parentId), g);
            return a.set(s, k), k;
        }
        for (const s of n)
            i(s.id);
        return a;
    }
    function i1(e, t, n, a, i = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return lo;
        const s = e.authoring?.skins?.find(o => o.meshId === t);
        if (s) {
            const o = s.vertices[n];
            if (!o.length)
                return lo;
            if (s.mode === "joint-angle" && o.length === 2) {
                const u = a.get(o[0].boneId), _ = e.authoring.bones.find(j => j.id === o[1].boneId), p = e.parameters.find(j => j.id === _.parameterId), v = Math.max(p.min, Math.min(p.max, i[p.id] ?? p.defaultValue)) * _.direction * o[1].weight * Math.PI / 180, d = Math.cos(v), g = Math.sin(v), [k, y] = _.head;
                return Al(u, [d, g, -g, d, k - d * k + g * y, y - g * k - d * y]);
            }
            const c = [0, 0, 0, 0, 0, 0];
            for (const u of o) {
                const _ = a.get(u.boneId);
                for (const p of [0, 1, 2, 3, 4, 5])
                    c[p] += u.weight * _[p];
            }
            return c;
        }
        const l = e.authoring?.bones.find(o => o.drawableIds.includes(t));
        return l ? a.get(l.id) : lo;
    }
    function Mf(e, t) { const n = Ef(e, t); return (e.authoring?.bones ?? []).map(a => ({ id: a.id, head: ho(n.get(a.id), ...a.head), tail: ho(n.get(a.id), ...a.tail) })); }
    function ti(e, t) {
        St(e);
        const n = {};
        for (const o of e.parameters) {
            const c = t[o.id] ?? o.defaultValue;
            if (!Number.isFinite(c))
                throw new RangeError("Invalid parameter input");
            n[o.id] = Math.fround(Math.min(o.max, Math.max(o.min, c)));
        }
        const a = Ef(e, n), i = new Map(e.rotations.map(o => [o.id, o])), s = [...e.meshes].sort((o, c) => ud(e, o.id, n).drawOrder - ud(e, c.id, n).drawOrder).flatMap(o => {
            const c = Ba(e, { kind: "mesh", id: o.id })?.positions, u = c ? Float32Array.from(c) : sa(o.grid, o.forms, n);
            if (!u)
                return [];
            const _ = Ko(e, { kind: "mesh", id: o.id }, n).positions;
            if (_)
                for (let k = 0; k < u.length; k++)
                    u[k] = u[k] + _[k];
            const p = [];
            let v = o.parentId;
            for (; v !== null;) {
                const k = i.get(v);
                p.push(df({ ...k.transform, angleDegrees: Math.fround(k.transform.angleDegrees + Math.fround((k.angleParameterId === null ? 0 : n[k.angleParameterId]) * k.degreesPerUnit)) })), v = k.parentId;
            }
            let d = lo;
            for (const k of p)
                d = Al([k.c12, k.c14, k.c15, k.c13, k.ox, k.oy], d);
            const g = [];
            for (let k = 0; k < u.length; k += 2) {
                const y = Al(i1(e, o.id, k / 2, a, n), d);
                g.push(y);
                const j = ho(y, u[k], u[k + 1]);
                u[k] = j[0], u[k + 1] = j[1];
            }
            if (u.some(k => !Number.isFinite(k)))
                throw new RangeError("Deformation overflow");
            return [{ id: o.id, positions: u, indices: o.indices, chain: p, vertexTransforms: g }];
        }), l = ip(e, n);
        for (const o of s) {
            const c = l.find(u => u.id === o.id);
            c && (o.positions = c.positions);
        }
        return a1(e, s, n), s;
    }
    const s1 = (e, t) => Math.hypot(e.x - t.x, e.y - t.y);
    function fd(e, t) { return e.points.map(n => ({ x: t[n.a * 2] * n.wa + t[n.b * 2] * n.wb + t[n.c * 2] * n.wc, y: t[n.a * 2 + 1] * n.wa + t[n.b * 2 + 1] * n.wb + t[n.c * 2 + 1] * n.wc })); }
    function cd(e, t) {
        const n = e.length, a = s => e[t.closed ? (s + n) % n : Math.max(0, Math.min(n - 1, s))], i = [];
        for (let s = 0; s < (t.closed ? n : n - 1); s++)
            for (let l = 0; l < 8; l++) {
                const o = l / 8, c = u => { const [_, p, v, d] = [a(s - 1)[u], a(s)[u], a(s + 1)[u], a(s + 2)[u]]; return t.points[s].corner || t.points[(s + 1) % n].corner ? p + (v - p) * o : .5 * (2 * p + (-_ + v) * o + (2 * _ - 5 * p + 4 * v - d) * o * o + (-_ + 3 * p - 3 * v + d) * o * o * o); };
                i.push({ x: c("x"), y: c("y") });
            }
        return i.push(t.closed ? e[0] : e[n - 1]), i;
    }
    function o1(e, t, n, a, i) {
        const s = t.filter(y => y.drawableId === n.drawableId && y.editLevel === n.editLevel), l = s.reduce((y, j) => y + (j.closed ? j.points.length : j.points.length - 1) * 8 + 1, 0);
        if (e.length * l > 6e6 || s.reduce((y, j) => y + j.points.length, 0) * e.length > 6e6)
            throw new RangeError("Path displacement budget exceeded");
        const o = [], c = [], u = [], _ = s.flatMap(y => { const j = fd(y, e), b = y.id === n.id ? a : j, E = cd(j, y); return o.push(...E), c.push(...cd(b, y)), u.push(...E.map(() => Math.max(1e-9, y.width) * (.02 + y.hardness / 100))), y.points.map((M, R) => ({ p: M, target: b[R] })); });
        if (e.length * o.length > 6e6)
            throw new RangeError("Path displacement budget exceeded");
        const p = [...e];
        for (let y = 0; y < e.length; y += 2) {
            const j = e[y], b = e[y + 1], E = o.findIndex(ve => s1(ve, { x: j, y: b }) < 1e-9);
            if (E >= 0) {
                p[y] = c[E].x, p[y + 1] = c[E].y;
                continue;
            }
            const M = o.map((ve, J) => 1 / ((j - ve.x) ** 2 + (b - ve.y) ** 2 + u[J] ** 2 * .05 + 1e-20)), R = M.reduce((ve, J) => ve + J, 0);
            let q = 0, S = 0, F = 0, B = 0;
            M.forEach((ve, J) => { const we = ve / R; q += o[J].x * we, S += o[J].y * we, F += c[J].x * we, B += c[J].y * we; });
            let ne = 0, Y = 0;
            M.forEach((ve, J) => { const we = o[J].x - q, ae = o[J].y - S, W = c[J].x - F, Re = c[J].y - B; ne += ve * (we * W + ae * Re), Y += ve * (we * Re - ae * W); });
            const ce = Math.hypot(ne, Y), Q = ce < 1e-20 ? 1 : ne / ce, he = ce < 1e-20 ? 0 : Y / ce;
            p[y] = F + Q * (j - q) - he * (b - S), p[y + 1] = B + he * (j - q) + Q * (b - S);
        }
        let v = 1 / 0, d = -1 / 0;
        e.forEach(y => { v = Math.min(v, y), d = Math.max(d, y); });
        const g = Math.max(1e-7, (d - v) * 1e-5);
        for (let y = 0; y < 100; y++) {
            let j = 0;
            for (const { p: b, target: E } of _) {
                const M = fd({ ...n, points: [b] }, p)[0], R = E.x - M.x, q = E.y - M.y;
                j = Math.max(j, Math.hypot(R, q));
                const S = b.wa ** 2 + b.wb ** 2 + b.wc ** 2;
                for (const [F, B] of [[b.a, b.wa], [b.b, b.wb], [b.c, b.wc]])
                    p[F * 2] = p[F * 2] + R * B / S, p[F * 2 + 1] = p[F * 2 + 1] + q * B / S;
            }
            if (j < g)
                break;
        }
        if (!p.every(Number.isFinite))
            throw new RangeError("Deformation overflow");
        const k = p.filter((y, j) => j % 2 === 0).map((y, j) => Math.hypot(y - e[j * 2], p[j * 2 + 1] - e[j * 2 + 1]));
        return { positions: p, vertex_count: k.length, max_displacement: k.reduce((y, j) => Math.max(y, j), 0), mean_displacement: k.reduce((y, j) => y + j, 0) / k.length };
    }
    function Af(e) {
        if (!Array.isArray(e) || !e.length || e.length > 256)
            throw new RangeError("Select 1 to 256 vertices");
        for (let t = 0; t < e.length; t++) {
            const n = e[t];
            if (!Object.hasOwn(e, t) || n === null || typeof n != "object" || !Number.isInteger(n.vertex) || n.vertex < 0 || !Array.isArray(n.target) || n.target.length !== 2 || !Object.hasOwn(n.target, 0) || !Object.hasOwn(n.target, 1) || !Number.isFinite(n.target[0]) || !Number.isFinite(n.target[1]))
                throw new RangeError("Invalid vertex/target");
        }
    }
    function l1(e, t, n, a, i = "drag") { return Af(a), Rf(e, t, a.map(({ vertex: s, target: l }) => ({ meshId: n, vertex: s, target: l })), i); }
    function Rf(e, t, n, a = "drag") {
        if (St(e), !["drag", "uncapped"].includes(a))
            throw new RangeError("Invalid inverse mode");
        Af(n);
        const i = new Map, s = (p, v) => JSON.stringify([p, v]), l = p => {
            let v = p;
            for (; i.has(v) && i.get(v) !== v;)
                v = i.get(v);
            i.set(v, v);
            let d = p;
            for (; d !== v;) {
                const g = i.get(d);
                if (i.set(d, v), g === void 0)
                    break;
                d = g;
            }
            return v;
        };
        for (const p of e.authoring?.glues ?? [])
            for (const v of p.pairs) {
                const d = l(s(p.meshA, v.a)), g = l(s(p.meshB, v.b));
                d !== g && i.set(d, g);
            }
        const o = new Map, c = new Set;
        for (const p of n) {
            const v = s(p.meshId, p.vertex);
            if (c.has(v))
                throw new RangeError("Invalid or duplicate mesh vertex target");
            c.add(v);
            const d = l(v), g = o.get(d) ?? [];
            if (g.push(p), o.set(d, g), g.length > 16)
                throw new RangeError("Joint inverse coupled block budget exceeded (16 vertices)");
        }
        let u = e;
        for (const p of o.values())
            u = h1(u, t, p);
        const _ = new Map(ti(u, t).map(p => [p.id, p.positions]));
        for (const p of n) {
            const v = _.get(p.meshId);
            if (Math.hypot(v[2 * p.vertex] - p.target[0], v[2 * p.vertex + 1] - p.target[1]) > .001)
                throw new RangeError("Joint inverse final forward verification failed");
        }
        return u;
    }
    function h1(e, t, n) {
        if (Af(n), t === null || typeof t != "object" || Array.isArray(t) || !Object.values(t).every(Number.isFinite))
            throw new RangeError("Invalid pose");
        const a = {};
        for (const v of e.parameters) {
            const d = t[v.id] ?? v.defaultValue;
            if (!Number.isFinite(d))
                throw new RangeError("Invalid pose");
            Object.defineProperty(a, v.id, { value: Math.min(v.max, Math.max(v.min, d)), enumerable: !0 });
        }
        const i = new Map;
        for (const { meshId: v, vertex: d } of n) {
            if (typeof v != "string")
                throw new RangeError("Invalid mesh ID");
            let g = i.get(v);
            if (!g) {
                const k = e.meshes.find(b => b.id === v);
                if (!k)
                    throw new RangeError("Missing mesh");
                const y = Ba(e, { kind: "mesh", id: v })?.positions, j = cn(k.grid, a);
                if (!y && (!j || j.length !== 1 || j[0].weight !== 1))
                    throw new RangeError("Select an exact keyform before editing");
                g = { mesh: k, index: y ? -1 : j[0].linearIndex, seen: new Set }, i.set(v, g);
            }
            if (d >= g.mesh.forms[0].length / 2)
                throw new RangeError("Invalid vertex/target");
            if (g.seen.has(d))
                throw new RangeError("Duplicate vertex");
            g.seen.add(d);
        }
        const s = n.flatMap(({ meshId: v, vertex: d }) => [{ meshId: v, coordinate: 2 * d }, { meshId: v, coordinate: 2 * d + 1 }]), l = n.flatMap(v => [...v.target]), o = v => {
            const d = new Map([...i].map(([g, { mesh: k, index: y }]) => [g, (y < 0 ? Ba(e, { kind: "mesh", id: g }).positions : k.forms[y]).slice()]));
            return s.forEach(({ meshId: g, coordinate: k }, y) => { d.get(g)[k] = v[y]; }), { ...e, ...e.authoring ? { authoring: { ...e.authoring, objectChannelOverrides: e.authoring.objectChannelOverrides?.map(g => { const k = g.target.kind === "mesh" ? i.get(g.target.id) : void 0; return !k || k.index >= 0 ? g : { ...g, channels: { ...g.channels, positions: Array.from(d.get(g.target.id)) } }; }) } } : {}, meshes: e.meshes.map(g => {
                    const k = i.get(g.id);
                    if (!k || k.index < 0)
                        return g;
                    const y = g.forms.slice();
                    return y[k.index] = new Float32Array(d.get(g.id)), { ...g, forms: y };
                }) };
        }, c = v => {
            const d = new Map(ti(o(v), a).map(k => [k.id, k.positions])), g = s.map(({ meshId: k, coordinate: y }) => {
                const j = d.get(k);
                if (!j)
                    throw new RangeError("Missing evaluated mesh");
                return j[y];
            });
            if (!g.every(Number.isFinite))
                throw new RangeError("Unreachable nonfinite target");
            return g;
        };
        let u = s.map(({ meshId: v, coordinate: d }) => { const { mesh: g, index: k } = i.get(v); return (k < 0 ? Ba(e, { kind: "mesh", id: v }).positions : g.forms[k])[d]; });
        const _ = v => Math.max(...v.map(Math.abs)), p = 2e-5;
        for (let v = 0; v < 24; v++) {
            const d = c(u), g = l.map((b, E) => b - d[E]), k = u.map(() => u.map(() => 0));
            for (let b = 0; b < u.length; b++) {
                const E = .001 * Math.max(1, Math.abs(u[b])), M = u.slice(), R = u.slice();
                M[b] += E, R[b] -= E;
                const q = c(M), S = c(R);
                for (let F = 0; F < u.length; F++)
                    k[F][b] = (q[F] - S[F]) / (2 * E);
            }
            const y = u1(k, g);
            if (_(g) <= p) {
                const b = o(u);
                return St(b), b;
            }
            let j = !1;
            for (let b = 1; b >= 1 / 1024; b /= 2) {
                const E = u.map((R, q) => R + b * y[q]), M = c(E);
                if (_(l.map((R, q) => R - M[q])) < _(g)) {
                    u = E, j = !0;
                    break;
                }
            }
            if (!j)
                throw new RangeError("Unreachable vertex targets (no descent)");
        }
        throw new RangeError("Unreachable vertex targets (iteration budget)");
    }
    function u1(e, t) {
        const n = t.length, a = Math.max(...e.flat().map(Math.abs)), i = e.map((l, o) => [...l, t[o]]);
        for (let l = 0; l < n; l++) {
            let o = l;
            for (let c = l + 1; c < n; c++)
                Math.abs(i[c][l]) > Math.abs(i[o][l]) && (o = c);
            if (!Number.isFinite(a) || Math.abs(i[o][l]) <= Math.max(1e-7, a * 1e-4))
                throw new RangeError("Singular or ill-conditioned vertex response");
            [i[l], i[o]] = [i[o], i[l]];
            for (let c = l + 1; c < n; c++) {
                const u = i[c][l] / i[l][l];
                for (let _ = l; _ <= n; _++)
                    i[c][_] -= u * i[l][_];
            }
        }
        const s = Array(n).fill(0);
        for (let l = n - 1; l >= 0; l--) {
            let o = i[l][n];
            for (let c = l + 1; c < n; c++)
                o -= i[l][c] * s[c];
            s[l] = o / i[l][l];
        }
        if (!s.every(Number.isFinite))
            throw new RangeError("Unreachable vertex targets");
        return s;
    }
    const f1 = oe({ a: { type: "integer", minimum: 0 }, b: { type: "integer", minimum: 0 }, c: { type: "integer", minimum: 0 }, wa: { type: "number" }, wb: { type: "number" }, wc: { type: "number" }, corner: { type: "boolean" } }), c1 = oe({ id: pe, drawableId: pe, points: { type: "array", minItems: 2, maxItems: 128, items: f1 }, width: { type: "number", minimum: 0 }, hardness: { type: "number", minimum: 0, maximum: 100 }, closed: { type: "boolean" }, editLevel: { enum: [2, 3] } }), d1 = [{ type: "path.deform", schema: oe({ type: { const: "path.deform" }, id: pe, parameters: { type: "object", additionalProperties: { type: "number" } }, moved_points: { type: "array", minItems: 2, maxItems: 128, items: oe({ x: { type: "number" }, y: { type: "number" } }) } }), parse(e) {
                ge(e, ["type", "id", "parameters", "moved_points"]);
                const t = ke(e.id);
                if (!dn(e.parameters))
                    throw new RangeError("Expected explicit key parameters");
                const n = Object.fromEntries(Object.entries(e.parameters).map(([i, s]) => [i, Ae(s)]));
                if (!Array.isArray(e.moved_points) || e.moved_points.length < 2 || e.moved_points.length > 128)
                    throw new RangeError("Expected 2–128 moved points");
                const a = e.moved_points.map(i => (ge(i, ["x", "y"]), { x: Ae(i.x), y: Ae(i.y) }));
                return { type: "path.deform", id: t, parameters: n, moved_points: a };
            }, apply(e, t) {
                const n = e.deformPaths?.find(l => l.id === t.id);
                if (!n)
                    throw new RangeError("Unknown path");
                const a = e.meshes.find(l => l.id === n.drawableId);
                if (Object.keys(t.parameters).some(l => !e.parameters.some(o => o.id === l)))
                    throw new RangeError("Unknown key parameter");
                for (const [l, o] of Object.entries(t.parameters)) {
                    const c = e.parameters.find(u => u.id === l);
                    if (o < c.min || o > c.max)
                        throw new RangeError("Key parameter outside range");
                }
                for (const l of a.grid.axes)
                    if (!Object.hasOwn(t.parameters, l.parameterId))
                        throw new RangeError("KEY_INCOMPLETE");
                const i = ti(e, t.parameters).find(l => l.id === a.id), { positions: s } = o1(Array.from(i.positions), e.deformPaths, n, t.moved_points);
                return Rf(e, t.parameters, Array.from(a.forms[0]).map((l, o) => o).filter(l => l % 2 === 0).map(l => ({ meshId: a.id, vertex: l / 2, target: [s[l], s[l + 1]] })), "uncapped");
            } }, { type: "path.put", schema: oe({ type: { const: "path.put" }, path: c1 }), parse(e) {
                if (ge(e, ["type", "path"]), !dn(e.path))
                    throw new RangeError("Expected path");
                const t = e.path;
                if (ge(t, ["id", "drawableId", "points", "width", "hardness", "closed", "editLevel"]), ke(t.id), ke(t.drawableId), !Array.isArray(t.points) || t.points.length > 128)
                    throw new RangeError("Invalid path points");
                return { type: "path.put", path: structuredClone(t) };
            }, apply(e, t) {
                if (t.type !== "path.put")
                    throw new RangeError("Invalid path command");
                const n = [...e.deformPaths ?? []], a = n.findIndex(s => s.id === t.path.id);
                a < 0 ? n.push(structuredClone(t.path)) : n[a] = structuredClone(t.path);
                const i = { ...e, deformPaths: n };
                return Ic(i), St(i), i;
            } }, { type: "path.delete", schema: oe({ type: { const: "path.delete" }, id: pe }), parse(e) { return ge(e, ["type", "id"]), { type: "path.delete", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "path.delete")
                    throw new RangeError("Invalid path command");
                if (!e.deformPaths?.some(a => a.id === t.id))
                    throw new RangeError("Unknown path");
                const n = { ...e, deformPaths: e.deformPaths.filter(a => a.id !== t.id) };
                return St(n), n;
            } }], dd = ["png", "bmp", "tif", "tiff", "webp", "jpg", "jpeg", "psd", "svg"], _1 = [...dd, "json", "zip"];
    function p1(e, t = !1) {
        const n = e.split("/");
        if (!e || e.length > 1024 || e.includes("\\") || Array.from(e).some(s => s.charCodeAt(0) < 32 || s.charCodeAt(0) === 127 || s === ":") || n.some(s => !s || s === "." || s === ".."))
            throw new Error("Material paths must be safe relative paths");
        if (t && n.some(s => s.startsWith(".")))
            return null;
        const a = n.at(-1).split(".").slice(1).at(-1)?.toLowerCase();
        return a && (t ? dd : _1).includes(a) ? a : null;
    }
    function m1(e) {
        if (e.length < 1 || e.length > 4096)
            throw new Error("Give 1..4096 files");
        let t = 0;
        const n = new Set, a = [];
        for (const s of e) {
            if (t += s.size, t > 256 * 1024 * 1024)
                throw new Error("An import reads at most 256 MiB");
            const l = s.webkitRelativePath || s.name, o = p1(l, !!s.webkitRelativePath);
            if (!o)
                continue;
            if (n.has(l))
                throw new Error("Duplicate material path");
            n.add(l);
            const c = l.split("/"), u = c.pop();
            a.push({ file: s, name: u.slice(0, u.lastIndexOf(".")), folder: c, extension: o });
        }
        const i = new Intl.Collator("en", { numeric: !0, sensitivity: "variant" });
        return a.sort((s, l) => {
            const o = [...s.folder, s.file.name], c = [...l.folder, l.file.name];
            for (let u = 0; u < Math.min(o.length, c.length); u++) {
                const _ = i.compare(o[u], c[u]);
                if (_)
                    return _;
            }
            return o.length - c.length;
        });
    }
    const v1 = [{ type: "material.pixel", schema: oe({ type: { const: "material.pixel" }, id: pe, name: pe }), parse(e) { return ge(e, ["type", "id", "name"]), { type: "material.pixel", id: ke(e.id), name: ke(e.name) }; }, apply(e, t) {
                if (t.type !== "material.pixel")
                    throw new RangeError("Invalid pixel material");
                const n = structuredClone(e.materialLibrary ?? { folders: [], items: [] });
                if ([...n.items, ...n.folders].some(i => i.id === t.id))
                    throw new RangeError("Duplicate material id");
                n.items.push({ id: t.id, name: t.name, folderId: null, path: `${t.name}.png` });
                const a = { ...e, materialLibrary: n };
                return St(a), a;
            } }, { type: "material.edit", schema: oe({ type: { const: "material.edit" }, action: { enum: ["folder", "rename", "move", "delete", "tags", "placement"] }, ids: { type: "array", minItems: 1, maxItems: 1024, items: pe }, name: pe, parentId: { type: ["string", "null"] }, tags: { type: "array", maxItems: 32, items: pe }, rect: { type: ["object", "null"] }, from: pe }, ["type", "action", "ids"]), parse(e) {
                const t = ke(e.action);
                if (!["folder", "rename", "move", "delete", "tags", "placement"].includes(t))
                    throw new RangeError("Invalid material action");
                if (ge(e, ["type", "action", "ids", ...t === "folder" || t === "rename" ? ["name"] : [], ...t === "folder" || t === "move" ? ["parentId"] : [], ...t === "tags" ? ["tags"] : [], ...t === "placement" ? ["rect", "from"] : []]), !Array.isArray(e.ids) || e.ids.length < 1 || e.ids.length > 1024 || new Set(e.ids).size !== e.ids.length)
                    throw new RangeError("Give 1..1024 distinct ids");
                const n = e.ids.map(ke);
                if ((t === "folder" || t === "rename") && n.length !== 1)
                    throw new RangeError("Expected one id");
                const a = { type: "material.edit", action: t, ids: n };
                if (t === "tags") {
                    if (!Array.isArray(e.tags) || e.tags.length > 32)
                        throw new RangeError("Give at most 32 tags");
                    a.tags = [...new Set(e.tags.map(i => ke(i).normalize("NFKC").trim().toLowerCase()))];
                }
                if (t === "placement") {
                    if (n.length !== 1 || Object.hasOwn(e, "rect") === Object.hasOwn(e, "from"))
                        throw new RangeError("Give one id and either rect (or null) or from");
                    Object.hasOwn(e, "rect") ? a.rect = structuredClone(e.rect) : a.from = ke(e.from);
                }
                if (t === "folder" || t === "rename") {
                    const i = ke(e.name).trim();
                    if (!i || i.length > 128 || [...i].some(s => s.charCodeAt(0) < 32 || s.charCodeAt(0) >= 127 && s.charCodeAt(0) <= 159) || /[/\\]/.test(i) || i === "." || i === "..")
                        throw new RangeError("Invalid material name");
                    a.name = i;
                }
                if ((t === "folder" || t === "move") && (a.parentId = e.parentId === null ? null : ke(e.parentId)), t === "folder" && !/^[A-Za-z0-9_.:-]{1,64}$/.test(n[0]))
                    throw new RangeError("Invalid folder id");
                return a;
            }, apply(e, t) {
                if (t.type !== "material.edit")
                    throw new RangeError("Invalid material command");
                const n = structuredClone(e.materialLibrary ?? { folders: [], items: [] }), a = [...n.folders, ...n.items];
                if ((t.action === "folder" || t.action === "move") && t.parentId !== null && !n.folders.some(s => s.id === t.parentId))
                    throw new RangeError("Material folder not found");
                if (t.action === "folder") {
                    if (a.some(s => s.id === t.ids[0]))
                        throw new RangeError("Id already exists");
                    n.folders.push({ id: t.ids[0], name: t.name, parentId: t.parentId });
                }
                else {
                    for (const s of t.ids)
                        if (!a.some(l => l.id === s))
                            throw new RangeError("Material not found");
                    if (t.action === "tags" || t.action === "placement")
                        for (const s of t.ids) {
                            const l = n.items.find(o => o.id === s);
                            if (t.action === "tags") {
                                a.find(o => o.id === s).tags = t.tags;
                                continue;
                            }
                            if (!l)
                                throw new RangeError("Material item not found");
                            {
                                const o = t.from === void 0 ? void 0 : n.items.find(c => c.id === t.from);
                                if (t.from !== void 0 && !o?.placement)
                                    throw new RangeError("Source has no placement");
                                l.placement = structuredClone(o ? o.placement : t.rect);
                            }
                        }
                    if (t.action === "rename" && (a.find(s => s.id === t.ids[0]).name = t.name), t.action === "move")
                        for (const s of t.ids) {
                            const l = n.folders.find(o => o.id === s);
                            if (l) {
                                if (t.parentId !== null && Uo(n, t.parentId).some(o => o.id === s))
                                    throw new RangeError("Folder cycle");
                                l.parentId = t.parentId;
                            }
                            else
                                n.items.find(o => o.id === s).folderId = t.parentId;
                        }
                    if (t.action === "delete") {
                        const s = new Set(t.ids);
                        for (const l of n.folders)
                            Uo(n, l.id).some(o => s.has(o.id)) && s.add(l.id);
                        n.items = n.items.filter(l => !s.has(l.id) && (l.folderId === null || !s.has(l.folderId))), n.folders = n.folders.filter(l => !s.has(l.id));
                    }
                }
                for (const s of n.items) {
                    const l = s.path.match(/\.[^./]+$/)?.[0] ?? "";
                    s.path = [...Uo(n, s.folderId).reverse().map(o => o.name), s.name + l].join("/");
                }
                const i = { ...e, materialLibrary: n };
                return St(i), i;
            } }, { type: "material.import", schema: oe({ type: { const: "material.import" }, paths: { type: "array", maxItems: 4096, items: pe }, parentId: { type: ["string", "null"] } }, ["type", "paths"]), parse(e) {
                if (ge(e, ["type", "paths", "parentId"]), !Array.isArray(e.paths) || e.paths.length > 4096 || e.paths.some(t => typeof t != "string" || t.length > 1024))
                    throw new RangeError("Invalid material paths");
                return { type: "material.import", paths: [...e.paths], ...Object.hasOwn(e, "parentId") && { parentId: e.parentId === null ? null : ke(e.parentId) } };
            }, apply(e, t) {
                if (t.type !== "material.import")
                    throw new RangeError("Invalid material command");
                const n = structuredClone(e.materialLibrary ?? { folders: [], items: [] }), a = t.parentId ?? null, i = Uo(n, a).reverse().map(_ => `${_.name}/`).join(""), s = m1(t.paths.map(_ => { const p = new File([], _.split("/").at(-1)); return Object.defineProperty(p, "webkitRelativePath", { value: _ }), p; }));
                let l = 0;
                const o = new Set([...n.folders, ...n.items].map(_ => _.id)), c = () => {
                    let _;
                    do
                        _ = `material-${++l}`;
                    while (o.has(_));
                    return o.add(_), _;
                };
                for (const _ of s) {
                    let p = a;
                    for (const v of _.folder) {
                        let d = n.folders.find(g => g.parentId === p && g.name === v);
                        d || (d = { id: c(), name: v, parentId: p }, n.folders.push(d)), p = d.id;
                    }
                    n.items.push({ id: c(), name: _.name, folderId: p, path: i + _.file.webkitRelativePath });
                }
                const u = { ...e, materialLibrary: n };
                return St(u), u;
            } }], Ze = Math.fround, jf = e => Math.max(0, Math.min(1, e)), ql = (e, t, n) => {
        const a = Ze(Ae(e));
        if (!Number.isFinite(a) || a < t || a > n)
            throw new RangeError("Gesture value out of range");
        return a;
    }, g1 = 16e6, w1 = 4194304;
    function y1(e, t, n) {
        if (e * t > w1)
            throw new RangeError("Gesture texture pixel budget exceeded");
        let a = e * t * n.length;
        for (const i of n)
            for (let s = 0; s < Math.max(1, i.points.length - 1); s++) {
                const l = i.points[s], o = i.points[Math.min(s + 1, i.points.length - 1)], c = Math.max(0, Math.floor(Ze(Ze(Math.min(l[0], o[0]) - i.radius) - 1))), u = Math.min(e - 1, Math.ceil(Ze(Ze(Math.max(l[0], o[0]) + i.radius) + 1))), _ = Math.max(0, Math.floor(Ze(Ze(Math.min(l[1], o[1]) - i.radius) - 1))), p = Math.min(t - 1, Math.ceil(Ze(Ze(Math.max(l[1], o[1]) + i.radius) + 1)));
                if (a += Math.max(0, u - c + 1) * Math.max(0, p - _ + 1), a > g1)
                    throw new RangeError("Gesture pixel visit budget exceeded");
            }
    }
    function k1(e, t, n, a) {
        const i = new Uint8Array(t * n), s = a.radius, l = Ze(s * (a.mode === "pencil" ? 1 : a.hardness)), o = a.points.length === 1 ? [[a.points[0], a.points[0]]] : a.points.slice(1).map((u, _) => [a.points[_], u]);
        for (const [u, _] of o) {
            const [p, v] = u, [d, g] = _, k = Ze(d - p), y = Ze(g - v), j = Ze(Ze(k * k) + Ze(y * y)), b = Math.max(0, Math.floor(Ze(Ze(Math.min(p, d) - s) - 1))), E = Math.min(t - 1, Math.ceil(Ze(Ze(Math.max(p, d) + s) + 1))), M = Math.max(0, Math.floor(Ze(Ze(Math.min(v, g) - s) - 1))), R = Math.min(n - 1, Math.ceil(Ze(Ze(Math.max(v, g) + s) + 1)));
            for (let q = M; q <= R; q++)
                for (let S = b; S <= E; S++) {
                    const F = Ze(S + .5), B = Ze(q + .5), ne = j <= Ze(1e-6) ? 0 : jf(Ze(Ze(Ze(Ze(F - p) * k) + Ze(Ze(B - v) * y)) / j)), Y = Ze(F - Ze(p + Ze(ne * k))), ce = Ze(B - Ze(v + Ze(ne * y))), Q = Ze(Ze(Y * Y) + Ze(ce * ce));
                    if (Q >= Ze(s * s))
                        continue;
                    const he = Ze(Math.sqrt(Q));
                    let ve = 0;
                    if (Ze(s - l) > .5 && Q <= Ze(l * l))
                        ve = 1;
                    else if (he < s)
                        if (Ze(s - l) <= .5)
                            ve = a.mode === "pencil" ? 1 : Math.min(1, Ze(Ze(s + .5) - he));
                        else {
                            const ae = jf(Ze(Ze(he - l) / Ze(s - l)));
                            ve = Ze(1 - Ze(Ze(ae * ae) * Ze(3 - Ze(2 * ae))));
                        }
                    const J = Math.trunc(Ze(Ze(ve * 255) + .5)), we = q * t + S;
                    i[we] = Math.max(i[we], J);
                }
        }
        const c = Ze(jf(a.opacity) * Ze(a.color[3] / 255));
        for (let u = 0; u < i.length; u++) {
            const _ = Ze(Ze(i[u] / 255) * c);
            if (_ <= 0)
                continue;
            const p = u * 4, v = Ze(e[p + 3] / 255), d = Ze(1 - _);
            if (a.mode === "eraser") {
                e[p + 3] = Math.trunc(Ze(Ze(Ze(v * d) * 255) + .5));
                continue;
            }
            const g = Ze(v * d), k = Ze(_ + g);
            for (let y = 0; y < 3; y++)
                e[p + y] = Math.trunc(Ze(Ze(Ze(a.color[y] * _) + Ze(e[p + y] * g)) / k));
            e[p + 3] = Math.trunc(Ze(Ze(k * 255) + .5));
        }
    }
    const $1 = [{ type: "texture.gesture", schema: oe({ type: { const: "texture.gesture" }, textureId: pe, gestures: { type: "array", minItems: 1, maxItems: 64, items: oe({ mode: { enum: ["brush", "pencil", "eraser"] }, points: { type: "array", minItems: 1, maxItems: 512, items: { type: "array", items: _t, minItems: 2, maxItems: 2 } }, color: { type: "array", items: { type: "integer", minimum: 0, maximum: 255 }, minItems: 4, maxItems: 4 }, radius: { type: "number", minimum: .5, maximum: 512 }, hardness: { type: "number", minimum: 0, maximum: 1 }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["mode", "points"]) } }), parse(e) {
                if (ge(e, ["type", "textureId", "gestures"]), !Array.isArray(e.gestures) || e.gestures.length < 1 || e.gestures.length > 64)
                    throw new RangeError("Expected 1..64 gestures");
                const t = e.gestures.map(n => {
                    if (!n || typeof n != "object" || Array.isArray(n))
                        throw new TypeError("Expected gesture");
                    const a = n;
                    if (ge(a, ["mode", "points", "color", "radius", "hardness", "opacity"]), a.mode !== "brush" && a.mode !== "pencil" && a.mode !== "eraser")
                        throw new RangeError("Unknown gesture mode");
                    if (!Array.isArray(a.points) || a.points.length < 1 || a.points.length > 512)
                        throw new RangeError("Expected 1..512 points");
                    const i = a.points.map(l => {
                        if (!Array.isArray(l) || l.length !== 2)
                            throw new RangeError("Expected point");
                        return [ql(l[0], -34028234663852886e22, 34028234663852886e22), ql(l[1], -34028234663852886e22, 34028234663852886e22)];
                    }), s = a.color ?? [0, 0, 0, 255];
                    if (!Array.isArray(s) || s.length !== 4 || s.some(l => !Number.isInteger(l) || l < 0 || l > 255))
                        throw new RangeError("Expected RGBA bytes");
                    return { mode: a.mode, points: i, color: [...s], radius: ql(a.radius ?? 8, .5, 512), hardness: ql(a.hardness ?? 1, 0, 1), opacity: ql(a.opacity ?? 1, 0, 1) };
                });
                return { type: "texture.gesture", textureId: ke(e.textureId), gestures: t };
            }, apply(e, t) {
                if (t.type !== "texture.gesture")
                    throw new RangeError("Command mismatch");
                const n = (e.textures ?? []).find(i => i.id === t.textureId);
                if (!n)
                    throw new RangeError(`Unknown texture: ${t.textureId}`);
                y1(n.width, n.height, t.gestures);
                const a = n.rgba.slice();
                for (const i of t.gestures)
                    k1(a, n.width, n.height, i);
                for (let i = 0; i < a.length; i += 4)
                    a[i + 3] === 0 && a.fill(0, i, i + 4);
                return { ...e, textures: (e.textures ?? []).map(i => i.id === n.id ? { ...i, rgba: a } : i) };
            } }], x1 = [{ type: "texture.assign", schema: oe({ type: { const: "texture.assign" }, meshId: pe, textureId: pe }), parse(e) { return ge(e, ["type", "meshId", "textureId"]), { type: "texture.assign", meshId: ke(e.meshId), textureId: ke(e.textureId) }; }, apply(e, t) {
                if (t.type !== "texture.assign")
                    throw new RangeError("Wrong command");
                if (!e.meshes.some(a => a.id === t.meshId))
                    throw new RangeError("Mesh not found");
                if (!(e.textures ?? []).some(a => a.id === t.textureId))
                    throw new RangeError("Texture not found");
                const n = e.meshes.find(a => a.id === t.meshId);
                if (!n.uvs)
                    throw new RangeError("Texture assignment requires mesh UVs");
                return n.textureId === t.textureId ? e : { ...e, meshes: e.meshes.map(a => a.id === t.meshId ? { ...a, textureId: t.textureId } : a) };
            } }], b1 = [{ type: "texture.adjust", schema: oe({ type: { const: "texture.adjust" }, textureId: pe, flip: { enum: ["horizontal", "vertical"] }, hue: { type: "number", minimum: -180, maximum: 180 }, saturation: { type: "number", minimum: -100, maximum: 100 }, lightness: { type: "number", minimum: -100, maximum: 100 }, contrast: { type: "number", minimum: -100, maximum: 100 } }, ["type", "textureId"]), parse(e) {
                ge(e, ["type", "textureId", "flip", "hue", "saturation", "lightness", "contrast"]);
                const t = (o, c) => {
                    const u = e[o] === void 0 ? 0 : Math.fround(Ae(e[o]));
                    if (!Number.isFinite(u) || Math.abs(u) > c)
                        throw new RangeError(`Invalid ${o}`);
                    return u;
                }, n = e.flip;
                if (n !== void 0 && n !== "horizontal" && n !== "vertical")
                    throw new RangeError("Invalid flip");
                const a = t("hue", 180), i = t("saturation", 100), s = t("lightness", 100), l = t("contrast", 100);
                if (!n && !a && !i && !s && !l)
                    throw new RangeError("Give flip or colour adjustment");
                return { type: "texture.adjust", textureId: ke(e.textureId), ...n ? { flip: n } : {}, hue: a, saturation: i, lightness: s, contrast: l };
            }, apply(e, t) {
                if (t.type !== "texture.adjust")
                    throw new Error("Command mismatch");
                const n = e.textures?.find(i => i.id === t.textureId);
                if (!n)
                    throw new RangeError("Texture not found");
                const a = new Uint8Array(n.rgba.length);
                for (let i = 0; i < n.height; i++)
                    for (let s = 0; s < n.width; s++) {
                        const l = ((t.flip === "vertical" ? n.height - 1 - i : i) * n.width + (t.flip === "horizontal" ? n.width - 1 - s : s)) * 4;
                        a.set(n.rgba.subarray(l, l + 4), (i * n.width + s) * 4);
                    }
                return I1(a, t), { ...e, textures: e.textures.map(i => i.id === n.id ? { ...i, rgba: a } : i) };
            } }];
    function I1(e, t) {
        const n = Math.fround, a = (g, k) => n(g + k), i = (g, k) => n(g - k), s = (g, k) => n(g * k), l = (g, k) => n(g / k), o = g => n(a(n(g % 1), 1) % 1), c = l(n(t.hue ?? 0), 360), u = l(n(t.saturation ?? 0), 100), _ = l(n(t.lightness ?? 0), 100), p = n(t.contrast ?? 0), v = p >= 0 ? a(1, l(s(3, p), 100)) : a(1, l(p, 100)), d = (g, k, y) => { const j = o(y); return j < l(1, 6) ? a(g, s(s(i(k, g), 6), j)) : j < .5 ? k : j < l(2, 3) ? a(g, s(s(i(k, g), i(l(2, 3), j)), 6)) : g; };
        for (let g = 0; g < e.length; g += 4) {
            if (e[g + 3] === 0)
                continue;
            let k = l(e[g], 255), y = l(e[g + 1], 255), j = l(e[g + 2], 255);
            if (c || u || _) {
                const b = Math.max(k, y, j), E = Math.min(k, y, j);
                let M = l(a(b, E), 2), R = 0, q = 0;
                if (b !== E) {
                    const B = i(b, E);
                    q = M > .5 ? l(B, i(i(2, b), E)) : l(B, a(b, E)), R = l(b === k ? a(l(i(y, j), B), y < j ? 6 : 0) : b === y ? a(l(i(j, k), B), 2) : a(l(i(k, y), B), 4), 6);
                }
                R = o(a(R, c)), q = Uh(s(q, a(1, u))), M = _ >= 0 ? a(M, s(i(1, M), _)) : s(M, a(1, _));
                const S = M < .5 ? s(M, a(1, q)) : i(a(M, q), s(M, q)), F = i(s(2, M), S);
                k = d(F, S, a(R, l(1, 3))), y = d(F, S, R), j = d(F, S, i(R, l(1, 3)));
            }
            p !== 0 && (k = a(s(i(k, .5), v), .5), y = a(s(i(y, .5), v), .5), j = a(s(i(j, .5), v), .5)), e[g] = Math.trunc(a(s(Uh(k), 255), .5)), e[g + 1] = Math.trunc(a(s(Uh(y), 255), .5)), e[g + 2] = Math.trunc(a(s(Uh(j), 255), .5));
        }
    }
    const Uh = e => Math.min(1, Math.max(0, e));
    function _d(e) { let t = 1; return e.map(n => { const a = t; return t *= n.keys.length, a; }); }
    function pd(e, t) { return e.reduce((n, a, i) => n + a * t[i], 0); }
    function E1(e, t, n) { return t.map((a, i) => Math.floor(e / n[i]) % a.keys.length); }
    function M1(e) {
        const t = e.axes.reduce((i, s) => i * s.keys.length, 1);
        if (e.cells.length !== t || e.axes.some(i => !i.keys.length))
            return !1;
        const n = _d(e.axes), a = new Set;
        for (const i of e.cells) {
            if (i.coordinate.length !== e.axes.length || i.coordinate.some((s, l) => !Number.isInteger(s) || s < 0 || s >= e.axes[l].keys.length))
                return !1;
            a.add(pd(i.coordinate, n));
        }
        return a.size === t;
    }
    function A1(e, t, n, a = () => !0) {
        if (!M1(e))
            return { kind: "reduced", grid: e };
        let i = e, s = 0;
        for (; s < i.axes.length;) {
            if (!a(i.axes[s])) {
                s++;
                continue;
            }
            const l = new Map;
            let o = !0;
            for (const c of i.cells) {
                const u = c.coordinate.filter((_, p) => p !== s).join(",");
                if (l.has(u) && !t.isExactlyEqual(l.get(u), c.form)) {
                    o = !1;
                    break;
                }
                l.set(u, c.form);
            }
            if (o && i.axes.length > 1)
                i = { axes: i.axes.filter((c, u) => u !== s), cells: i.cells.filter(c => c.coordinate[s] === 0).map(c => ({ coordinate: c.coordinate.filter((u, _) => _ !== s), form: c.form })) };
            else {
                if (o)
                    return { kind: "constant", form: i.cells[0].form };
                s++;
            }
        }
        return i.axes.length ? n === "flag" ? { kind: "reduced", grid: i } : { kind: "reduced", grid: R1(i, t) } : { kind: "constant", form: i.cells[0].form };
    }
    function R1(e, t) {
        if (new Set(e.axes.map(c => c.parameterId)).size !== e.axes.length || e.axes.some(c => Array.from(c.keys).some((u, _) => _ > 0 && !(c.keys[_ - 1] < u))))
            return e;
        const n = _d(e.axes), a = new Array(e.cells.length);
        for (const c of e.cells)
            a[pd(c.coordinate, n)] = c.form;
        const i = c => E1(c, e.axes, n), s = (c, u) => a.flatMap((_, p) => { const v = i(p); return v[c] === 0 && (!u || v.every((d, g) => g === c || u[g][d])) ? [p] : []; }), l = e.axes.map(c => Array(c.keys.length).fill(!0));
        for (let c = 0; c < e.axes.length; c++) {
            const u = s(c), _ = n[c];
            let p = 0;
            for (let v = 1; v < e.axes[c].keys.length - 1; v++) {
                const d = v + 1;
                u.every(k => { const y = a[k + p * _]; return t.isExactlyEqual(y, a[k + v * _]) && t.isExactlyEqual(y, a[k + d * _]); }) ? l[c][v] = !1 : p = v;
            }
        }
        for (;;) {
            const c = new Array(a.length);
            for (let p = 0; p < a.length; p++)
                i(p).every((v, d) => l[d][v]) && (c[p] = a[p]);
            const u = l.map(p => [...p]);
            for (let p = 0; p < e.axes.length; p++) {
                const v = e.axes[p].keys, d = u[p], g = s(p, u), k = n[p];
                for (let y = 0; y < v.length; y++) {
                    if (d[y])
                        continue;
                    let j = y - 1, b = y + 1;
                    for (; !d[j];)
                        j--;
                    for (; !d[b];)
                        b++;
                    const E = v[j], M = v[b], R = v[y];
                    if (Math.abs(R - E) <= .001 || Math.abs(R - M) <= .001 || R - E < .0015 || M - R < .0015)
                        continue;
                    const q = (R - E) / (M - E);
                    for (const S of g) {
                        const F = c[S + j * k], B = c[S + b * k];
                        F !== void 0 && B !== void 0 && (c[S + y * k] = t.interpolate(F, B, q));
                    }
                    d[y] = !0;
                }
            }
            let _ = !1;
            for (let p = 0; p < a.length; p++)
                c[p] !== void 0 && t.isExactlyEqual(a[p], c[p]) || i(p).forEach((v, d) => { l[d][v] || (l[d][v] = !0, _ = !0); });
            if (!_)
                break;
        }
        if (l.every(c => c.every(Boolean)))
            return e;
        const o = l.map(c => { let u = 0; return c.map(_ => _ ? u++ : -1); });
        return { axes: e.axes.map((c, u) => ({ parameterId: c.parameterId, keys: c.keys.filter((_, p) => l[u][p]) })), cells: e.cells.filter(c => c.coordinate.every((u, _) => l[_][u])).map(c => ({ coordinate: c.coordinate.map((u, _) => o[_][u]), form: c.form })) };
    }
    const j1 = { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 256, items: { type: "number" } } }) }, C1 = oe({ type: { const: "native_cascade.grid" }, targetId: pe, axes: j1, compact: { type: "boolean" } }, ["type", "targetId", "axes"]);
    function md(e) {
        if (ge(e, ["type", "targetId", "axes", "compact"]), e.type !== "native_cascade.grid")
            throw new RangeError("Expected native_cascade.grid");
        const t = ke(e.targetId);
        if (e.compact !== void 0 && typeof e.compact != "boolean")
            throw new RangeError("Expected boolean compact");
        if (!Array.isArray(e.axes) || e.axes.length > 4)
            throw new RangeError("Native grid axis budget exceeded");
        const n = e.axes.map(i => {
            if (ge(i, ["parameterId", "keys"]), !Array.isArray(i.keys) || !i.keys.length || i.keys.length > 256)
                throw new RangeError("Invalid native grid keys");
            return { parameterId: ke(i.parameterId), keys: i.keys.map(Ae) };
        });
        if (fr(n).cellCount > 256)
            throw new RangeError("Native grid cell budget exceeded");
        return { type: "native_cascade.grid", targetId: t, axes: n, ...e.compact === void 0 ? {} : { compact: e.compact } };
    }
    function Tl(e, t) { return [e.opacity ?? 1, ...e.multiplyColor ?? [1, 1, 1, 1], ...e.screenColor ?? [0, 0, 0, 0], 0, ...t ? e.controlPoints ?? [] : [...e.origin ?? [0, 0], e.angleDegrees ?? 0, e.scale ?? 1]]; }
    function N1(e, t) { return Float32Array.from(Tl(e, t)); }
    function z1(e, t) {
        const n = md(t);
        St(e);
        const a = e.authoring?.nativeCascade?.deformers.find(d => d.id === n.targetId);
        if (!a)
            throw new RangeError("Native deformer target not found");
        for (const d of n.axes) {
            const g = e.parameters.find(y => y.id === d.parameterId);
            if (!g || g.kind === "blend_shape")
                throw new RangeError("Native grid requires a normal parameter");
            const k = a.grid.axes.find(y => y.parameterId === d.parameterId);
            for (const y of d.keys)
                if (y < g.min || y > g.max || k && (y < k.keys[0] || y > k.keys.at(-1)))
                    throw new RangeError("Native grid key outside parameter or authored range");
        }
        const i = fr(a.grid.axes), s = fr(n.axes), l = jl(a.grid), o = l.map(d => N1(d, a.type === "warp")), c = [];
        for (let d = 0; d < s.cellCount; d++) {
            let g = d;
            const k = s.axes.map(R => { const q = g % R.keys.length; return g = Math.floor(g / R.keys.length), q; }), y = Object.fromEntries(e.parameters.map(R => [R.id, R.defaultValue]));
            if (s.axes.forEach((R, q) => { y[R.parameterId] = R.keys[k[q]]; }), !cn(i, y))
                throw new RangeError("Cannot resample outside existing native grid");
            const b = sa(i, o, y);
            if (!b)
                throw new RangeError("Cannot sample native grid");
            const E = Array.from(b), M = { opacity: E[0], multiplyColor: E.slice(1, 5), screenColor: E.slice(5, 9) };
            if (a.type === "warp")
                M.controlPoints = E.slice(10);
            else {
                M.origin = E.slice(10, 12), M.angleDegrees = E[12], M.scale = E[13];
                let R = 0, q = 1;
                for (const S of i.axes) {
                    let F = 0;
                    for (; F + 1 < S.keys.length && S.keys[F + 1] <= Math.fround(y[S.parameterId]);)
                        F++;
                    R += F * q, q *= S.keys.length;
                }
                M.reflectX = l[R].reflectX ?? !1, M.reflectY = l[R].reflectY ?? !1;
            }
            c.push({ coordinate: k, form: M });
        }
        const u = a.type === "warp", _ = n.compact ? A1({ axes: s.axes, cells: c }, { isExactlyEqual: (d, g) => { const k = Tl(d, u), y = Tl(g, u); return Object.is(d.reflectX, g.reflectX) && Object.is(d.reflectY, g.reflectY) && k.length === y.length && k.every((j, b) => Object.is(j, y[b])); }, interpolate: (d, g, k) => { const y = Tl(d, u), j = Tl(g, u), b = y.map((E, M) => (1 - k) * E + k * j[M]); return { ...d, opacity: b[0], multiplyColor: b.slice(1, 5), screenColor: b.slice(5, 9), ...u ? { controlPoints: b.slice(10) } : { origin: b.slice(10, 12), angleDegrees: b[12], scale: b[13] } }; } }, c.some(d => d.form.reflectX !== c[0].form.reflectX || d.form.reflectY !== c[0].form.reflectY) ? "flag" : void 0, d => { const g = e.parameters.find(k => k.id === d.parameterId); return d.keys[0] === g.min && d.keys.at(-1) === g.max; }) : void 0, p = _ ? _.kind === "constant" ? { axes: [], cells: [{ coordinate: [], form: _.form }] } : { axes: _.grid.axes.map(d => ({ parameterId: d.parameterId, keys: Array.from(d.keys) })), cells: _.grid.cells.map(d => ({ coordinate: [...d.coordinate], form: d.form })) } : { axes: n.axes, cells: c }, v = structuredClone(e);
        return v.authoring.nativeCascade.deformers.find(d => d.id === n.targetId).grid = p, St(v), v;
    }
    const O1 = [{ type: "native_cascade.grid", schema: C1, parse: md, apply: z1 }], Cf = ["opacity", "scale", "angleDegrees"], Nf = ["reflectX", "reflectY"], zf = { origin: 2, controlPoints: void 0, multiplyColor: 4, screenColor: 4 }, S1 = [...Cf, ...Nf, ...Object.keys(zf)], vd = { type: "number" }, q1 = { type: "array", items: { type: "integer", minimum: 0 } }, gd = oe({ ...Object.fromEntries(Cf.map(e => [e, vd])), ...Object.fromEntries(Nf.map(e => [e, { type: "boolean" }])), ...Object.fromEntries(Object.entries(zf).map(([e, t]) => [e, { type: "array", items: vd, ...t === void 0 ? {} : { minItems: t, maxItems: t } }])) }, []), T1 = oe({ type: { const: "native_cascade.form" }, targetId: pe, coordinate: q1, form: gd, merge: { type: "boolean", default: !0 } }, ["type", "targetId", "coordinate", "form"]);
    function F1(e) {
        ge(e, S1);
        for (const t of Cf)
            t in e && Ae(e[t]);
        for (const t of Nf)
            if (t in e && typeof e[t] != "boolean")
                throw new RangeError(`Expected boolean ${t}`);
        for (const [t, n] of Object.entries(zf)) {
            if (!(t in e))
                continue;
            const a = e[t];
            if (!Array.isArray(a) || n !== void 0 && a.length !== n)
                throw new RangeError(`Invalid ${t} vector`);
            for (const i of a)
                Ae(i);
        }
        return structuredClone(e);
    }
    function wd(e) {
        if (ge(e, ["type", "targetId", "coordinate", "form", "merge"]), e.type !== "native_cascade.form")
            throw new RangeError("Expected native form command");
        const t = ke(e.targetId);
        if (!Array.isArray(e.coordinate))
            throw new RangeError("Expected cell coordinate");
        const n = Array.from(e.coordinate, a => {
            const i = Ae(a);
            if (!Number.isSafeInteger(i) || i < 0)
                throw new RangeError("Invalid cell index");
            return i;
        });
        if ("merge" in e && typeof e.merge != "boolean")
            throw new RangeError("Expected boolean merge");
        return { type: "native_cascade.form", targetId: t, coordinate: n, form: F1(e.form), merge: e.merge !== !1 };
    }
    function P1(e, t) {
        const n = wd(t), a = structuredClone(e), i = a.authoring?.nativeCascade?.deformers.find(l => l.id === n.targetId);
        if (!i)
            throw new RangeError("Native deformer target not found");
        const s = i.grid.cells.find(l => l.coordinate.length === n.coordinate.length && l.coordinate.every((o, c) => o === n.coordinate[c]));
        if (!s)
            throw new RangeError("Native form coordinate must identify an existing cell");
        return s.form = n.merge ? { ...s.form, ...n.form } : n.form, St(a), a;
    }
    const L1 = [{ type: "native_cascade.form", schema: T1, parse: wd, apply: P1 }], Vo = { type: "number" }, Wh = e => ({ type: "array", items: Vo, ...e === void 0 ? {} : { minItems: e, maxItems: e } }), D1 = oe({ positions: Wh(), opacity: Vo, drawOrder: Vo, multiply: Wh(3), screen: Wh(3), intensity: Vo }, []), yd = e => ({ anyOf: [{ type: "null" }, e] }), kd = { type: "array", items: oe({ parameterId: pe, points: { type: "array", items: oe({ value: Vo, weight: Vo }) } }) }, B1 = e => oe({ parameterId: pe, keys: Wh(), neutralIndex: { type: "integer", minimum: 0 }, forms: { type: "array", items: yd(e) }, limits: kd }, ["parameterId", "keys", "neutralIndex", "forms"]), Of = ["put", "remove", "patch_key", "set_limits"];
    function $d(e, t) {
        const n = t ? gd : D1;
        switch (e) {
            case "put": return { binding: B1(n) };
            case "remove": return {};
            case "patch_key": return { index: { type: "integer", minimum: 0 }, form: yd(n) };
            case "set_limits": return { limits: kd };
        }
    }
    function el(e, t, n) { return oe({ ...n ? { mode: { const: "morph" }, state: pe, action: { const: e } } : { type: { const: `morph.${e}` } }, target: oe({ kind: { enum: t ? ["native"] : ["mesh", "part", "glue"] }, id: pe }), bindingId: pe, ...$d(e, t) }); }
    Of.flatMap(e => [el(e, !1, !0), el(e, !0, !0)]);
    function Kh(e, t) {
        const n = () => { throw new RangeError("Invalid morph field"); };
        if (Array.isArray(t.anyOf)) {
            for (const a of t.anyOf)
                try {
                    Kh(e, a);
                    return;
                }
                catch { }
            n();
        }
        switch ("const" in t && e !== t.const && n(), Array.isArray(t.enum) && !t.enum.includes(e) && n(), t.type) {
            case "null":
                e !== null && n();
                break;
            case "string":
                ke(e);
                break;
            case "boolean":
                typeof e != "boolean" && n();
                break;
            case "number":
            case "integer": {
                const a = Ae(e);
                t.type === "integer" && !Number.isSafeInteger(a) && n(), typeof t.minimum == "number" && a < t.minimum && n();
                break;
            }
            case "array": {
                if (!Array.isArray(e))
                    return n();
                typeof t.minItems == "number" && e.length < t.minItems && n(), typeof t.maxItems == "number" && e.length > t.maxItems && n();
                for (const a of e)
                    Kh(a, t.items);
                break;
            }
            case "object": {
                const a = t.properties;
                ge(e, Object.keys(a));
                for (const i of t.required)
                    Object.hasOwn(e, i) || n();
                for (const i of Object.keys(e))
                    Kh(e[i], a[i]);
            }
        }
    }
    function H1(e) { return Kh(e, { anyOf: Of.flatMap(t => [el(t, !1, !1), el(t, !0, !1)]) }), structuredClone(e); }
    function xd(e, t) {
        if (t.type === "morph.put")
            return structuredClone(t.binding);
        if (!e)
            throw new RangeError("Unknown morph binding");
        if (t.type === "morph.remove")
            return;
        if (t.type === "morph.set_limits")
            return { ...e, limits: structuredClone(t.limits) };
        if (t.index >= e.forms.length)
            throw new RangeError("Morph key index out of range");
        const n = [...e.forms];
        return n[t.index] = structuredClone(t.form), { ...e, forms: n };
    }
    function Y1(e, t) {
        const { target: n, bindingId: a } = t;
        if (!e.authoring)
            throw new RangeError("Morph authoring data required");
        let i;
        if (n.kind === "native") {
            const s = e.authoring?.nativeCascade, l = s?.deformers.find(v => v.id === n.id);
            if (!s || !l)
                throw new RangeError("Unknown native morph target");
            const o = l.blendShapes ?? [], c = o.find(v => v.id === a), u = xd(c, t), _ = u ? { ...u, id: a } : void 0, p = c ? o.flatMap(v => v.id === a ? _ ? [_] : [] : [v]) : [...o, _];
            i = { ...e, authoring: { ...e.authoring, nativeCascade: { ...s, deformers: s.deformers.map(v => v.id === n.id ? { ...v, blendShapes: p } : v) } } };
        }
        else {
            if (!(n.kind === "mesh" ? e.meshes : n.kind === "part" ? e.authoring.parts : e.authoring.glues)?.some(p => p.id === n.id))
                throw new RangeError("Unknown object morph target");
            const l = e.authoring?.objectBlendShapes ?? [], o = l.find(p => p.id === a);
            if (o && (o.target.kind !== n.kind || o.target.id !== n.id))
                throw new RangeError("Object morph binding id collision");
            const c = xd(o?.binding, t), u = c ? { id: a, target: { kind: n.kind, id: n.id }, binding: c } : void 0, _ = o ? l.flatMap(p => p.id === a ? u ? [u] : [] : [p]) : [...l, u];
            i = { ...e, authoring: { ...e.authoring, objectBlendShapes: _ } };
        }
        return St(i), i;
    }
    const G1 = Of.map(e => ({ type: `morph.${e}`, schema: { ...oe({ type: { const: `morph.${e}` }, target: {}, bindingId: {}, ...Object.fromEntries(Object.keys($d(e, !1)).map(t => [t, {}])) }), anyOf: [el(e, !1, !1), el(e, !0, !1)] }, parse(t) {
            const n = H1(t);
            if (n.type !== `morph.${e}`)
                throw new RangeError("Wrong morph action");
            return n;
        }, apply: Y1 })), X1 = [{ type: "object_channels.put", schema: oe({ type: { const: "object_channels.put" }, entries: { anyOf: [{ type: "array", items: { type: "object" } }, { type: "null" }] } }), parse(e) {
                if (ge(e, ["type", "entries"]), e.entries !== null && !Array.isArray(e.entries))
                    throw new RangeError("Invalid object overrides");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "object_channels.put")
                    throw new RangeError("Object override command");
                const n = { canvas: { width: 512, height: 512 }, layers: [], bones: [], ...e.authoring };
                t.entries === null ? delete n.objectChannelOverrides : n.objectChannelOverrides = structuredClone(t.entries);
                const a = { ...e, authoring: n };
                return St(a), a;
            } }, { type: "object_blends.put", schema: oe({ type: { const: "object_blends.put" }, shapes: { anyOf: [{ type: "array", items: { type: "object" } }, { type: "null" }] } }), parse(e) {
                if (ge(e, ["type", "shapes"]), e.shapes !== null && !Array.isArray(e.shapes))
                    throw new RangeError("Invalid object blends");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "object_blends.put")
                    throw new RangeError("Object blend command");
                const n = { canvas: { width: 512, height: 512 }, layers: [], bones: [], ...e.authoring };
                t.shapes === null ? delete n.objectBlendShapes : n.objectBlendShapes = structuredClone(t.shapes);
                const a = { ...e, authoring: n };
                return St(a), a;
            } }, { type: "native_cascade.geometry_override", schema: oe({ type: { const: "native_cascade.geometry_override" }, nodeId: { type: "string" }, geometry: { anyOf: [{ type: "null" }, { type: "object" }] } }), parse(e) {
                if (ge(e, ["type", "nodeId", "geometry"]), typeof e.nodeId != "string" || !e.nodeId || e.geometry === void 0 || e.geometry !== null && (typeof e.geometry != "object" || Array.isArray(e.geometry)))
                    throw new RangeError("Invalid geometry override");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "native_cascade.geometry_override")
                    throw new RangeError("Native geometry command");
                const n = e.authoring?.nativeCascade;
                if (!n || !n.deformers.some(i => i.id === t.nodeId))
                    throw new RangeError("Missing native override node");
                const a = { ...e, authoring: { ...e.authoring, nativeCascade: { ...n, deformers: n.deformers.map(i => {
                                if (i.id !== t.nodeId)
                                    return i;
                                const s = { ...i };
                                return t.geometry === null ? delete s.geometryOverrides : s.geometryOverrides = structuredClone(t.geometry), s;
                            }) } } };
                return St(a), a;
            } }, { type: "native_cascade.override", schema: oe({ type: { const: "native_cascade.override" }, nodeId: { type: "string" }, channels: { anyOf: [{ type: "object" }, { type: "null" }] } }), parse(e) {
                if (ge(e, ["type", "nodeId", "channels"]), typeof e.nodeId != "string" || !e.nodeId || e.channels === void 0 || e.channels !== null && (typeof e.channels != "object" || Array.isArray(e.channels)))
                    throw new RangeError("Invalid channel override");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "native_cascade.override")
                    throw new RangeError("Override command");
                const n = e.authoring?.nativeCascade;
                if (!n?.deformers.some(i => i.id === t.nodeId))
                    throw new RangeError("Missing native override target");
                const a = { ...e, authoring: { ...e.authoring, nativeCascade: { ...n, deformers: n.deformers.map(i => {
                                if (i.id !== t.nodeId)
                                    return i;
                                const s = { ...i };
                                return t.channels === null ? delete s.channelOverrides : s.channelOverrides = structuredClone(t.channels), s;
                            }) } } };
                return St(a), a;
            } }, { type: "native_cascade.put", schema: oe({ type: { const: "native_cascade.put" }, cascade: { anyOf: [{ type: "object" }, { type: "null" }] } }), parse(e) {
                if (ge(e, ["type", "cascade"]), e.cascade !== null && (!e.cascade || typeof e.cascade != "object" || Array.isArray(e.cascade)))
                    throw new RangeError("Expected cascade");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "native_cascade.put")
                    throw new RangeError("Native command");
                if (!e.authoring)
                    throw new RangeError("Native cascade needs authoring");
                const n = { ...e.authoring };
                t.cascade === null ? delete n.nativeCascade : n.nativeCascade = structuredClone(t.cascade);
                const a = { ...e, authoring: n };
                return St(a), a;
            } }], U1 = oe({ id: pe, input: pe, output: pe, stiffness: { type: "number", minimum: .01, maximum: 400 }, damping: { type: "number", minimum: 0, maximum: 40 }, gain: { type: "number", minimum: -4, maximum: 4 } }), Sf = e => e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, W1 = [{ type: "spring.put", schema: oe({ type: { const: "spring.put" }, spring: U1 }), parse(e) { ge(e, ["type", "spring"]), ge(e.spring, ["id", "input", "output", "stiffness", "damping", "gain"]); const t = e.spring; return { type: "spring.put", spring: { id: ke(t.id), input: ke(t.input), output: ke(t.output), stiffness: Ae(t.stiffness), damping: Ae(t.damping), gain: Ae(t.gain) } }; }, apply(e, t) {
                if (t.type !== "spring.put")
                    throw new RangeError("Command mismatch");
                const n = Sf(e);
                return { ...e, authoring: { ...n, parameterSprings: [...(n.parameterSprings ?? []).filter(a => a.id !== t.spring.id), { ...t.spring }] } };
            } }, { type: "spring.remove", schema: oe({ type: { const: "spring.remove" }, id: pe }), parse(e) { return ge(e, ["type", "id"]), { type: "spring.remove", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "spring.remove")
                    throw new RangeError("Command mismatch");
                const n = Sf(e);
                if (!n.parameterSprings?.some(a => a.id === t.id))
                    throw new RangeError("Unknown spring");
                return { ...e, authoring: { ...n, parameterSprings: n.parameterSprings.filter(a => a.id !== t.id) } };
            } }, { type: "canvas.settings", schema: oe({ type: { const: "canvas.settings" }, width: On, height: On }), parse(e) {
                ge(e, ["type", "width", "height"]);
                const t = Ae(e.width), n = Ae(e.height);
                if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || t > 16384 || n > 16384 || t * n > 64 * 1024 * 1024)
                    throw new RangeError("Canvas size budget");
                return { type: "canvas.settings", width: t, height: n };
            }, apply(e, t) {
                if (t.type !== "canvas.settings")
                    throw new RangeError("Command mismatch");
                return { ...e, authoring: { ...Sf(e), canvas: { width: t.width, height: t.height } } };
            } }], K1 = [{ type: "texture.paint", schema: oe({ type: { const: "texture.paint" }, textureId: pe, strokes: { type: "array", minItems: 1, maxItems: 64, items: oe({ x: _t, y: _t, radius: { type: "number", exclusiveMinimum: 0, maximum: 4096 }, color: { type: "array", items: { type: "integer", minimum: 0, maximum: 255 }, minItems: 4, maxItems: 4 }, tolerance: { type: "integer", minimum: 0, maximum: 255 }, opacity: { type: "number", minimum: 0, maximum: 1 }, mode: { enum: ["replace", "over", "erase", "clear", "bucket"] } }, ["x", "y", "radius", "color", "mode"]) } }), parse(e) {
                if (ge(e, ["type", "textureId", "strokes"]), !Array.isArray(e.strokes) || e.strokes.length < 1 || e.strokes.length > 64)
                    throw new RangeError("Expected 1..64 paint strokes");
                return { type: "texture.paint", textureId: ke(e.textureId), strokes: e.strokes.map(t => {
                        ge(t, ["x", "y", "radius", "color", "mode", "tolerance", "opacity"]);
                        const n = Ae(t.x), a = Ae(t.y), i = Ae(t.radius);
                        if (i <= 0 || i > 4096 || Math.abs(n) > 16384 || Math.abs(a) > 16384 || !Array.isArray(t.color) || t.color.length !== 4 || t.color.some(c => typeof c != "number" || !Number.isInteger(c) || c < 0 || c > 255) || !["replace", "over", "erase", "clear", "bucket"].includes(String(t.mode)))
                            throw new RangeError("Invalid paint stroke");
                        const s = t.mode, l = t.tolerance === void 0 ? 0 : Ae(t.tolerance), o = t.opacity === void 0 ? 1 : Ae(t.opacity);
                        if (!Number.isInteger(l) || l < 0 || l > 255 || o < 0 || o > 1)
                            throw new RangeError("Invalid bucket tolerance or opacity");
                        if (s !== "bucket" && (t.tolerance !== void 0 || t.opacity !== void 0))
                            throw new RangeError("Tolerance and opacity are bucket-only");
                        return { ...s === "bucket" ? { tolerance: l, opacity: o } : {}, x: n, y: a, radius: i, color: t.color, mode: t.mode };
                    }) };
            }, apply(e, t) {
                if (t.type !== "texture.paint")
                    throw new RangeError("Command mismatch");
                const n = e.textures?.find(s => s.id === t.textureId);
                if (!n)
                    throw new RangeError("Unknown texture");
                if (t.strokes.reduce((s, l) => {
                    if (l.mode === "clear" || l.mode === "bucket")
                        return s + n.width * n.height;
                    const o = Math.max(0, Math.min(n.width, Math.ceil(l.x + l.radius)) - Math.max(0, Math.floor(l.x - l.radius))), c = Math.max(0, Math.min(n.height, Math.ceil(l.y + l.radius)) - Math.max(0, Math.floor(l.y - l.radius)));
                    return s + o * c;
                }, 0) > 16 * 1024 * 1024)
                    throw new RangeError("Paint work budget exceeded");
                const i = n.rgba.slice();
                for (const s of t.strokes) {
                    if (s.mode === "clear") {
                        i.fill(0);
                        continue;
                    }
                    if (s.mode === "bucket") {
                        const _ = Math.trunc(Math.fround(s.x)), p = Math.trunc(Math.fround(s.y));
                        if (_ < 0 || p < 0 || _ >= n.width || p >= n.height)
                            continue;
                        const v = p * n.width + _, d = i.slice(v * 4, v * 4 + 4), g = [...s.color];
                        if (g[3] = Math.trunc(Math.fround(g[3] * Math.fround(s.opacity ?? 1))), d.every((M, R) => M === g[R]))
                            continue;
                        const k = new Uint8Array(n.width * n.height), y = new Uint32Array(k.length);
                        let j = 0, b = 0;
                        const E = M => { k[M] || (k[M] = 1, y[b++] = M); };
                        for (E(v); j < b;) {
                            const M = y[j++];
                            if (!d.every((q, S) => Math.abs(i[M * 4 + S] - q) <= (s.tolerance ?? 0)))
                                continue;
                            i.set(g, M * 4);
                            const R = M % n.width;
                            R > 0 && E(M - 1), R + 1 < n.width && E(M + 1), M >= n.width && E(M - n.width), M + n.width < k.length && E(M + n.width);
                        }
                        continue;
                    }
                    const [l, o, c, u] = s.color;
                    for (let _ = Math.max(0, Math.floor(s.y - s.radius)); _ < Math.min(n.height, Math.ceil(s.y + s.radius)); _++)
                        for (let p = Math.max(0, Math.floor(s.x - s.radius)); p < Math.min(n.width, Math.ceil(s.x + s.radius)); p++) {
                            if ((p + .5 - s.x) ** 2 + (_ + .5 - s.y) ** 2 > s.radius ** 2)
                                continue;
                            const v = (_ * n.width + p) * 4;
                            if (s.mode === "replace")
                                i.set(s.color, v);
                            else if (s.mode === "erase")
                                i[v + 3] = Math.round(i[v + 3] * (1 - u / 255));
                            else {
                                const d = u / 255, g = i[v + 3] / 255, k = d + g * (1 - d);
                                if (k > 0) {
                                    for (const [y, j] of [l, o, c].entries())
                                        i[v + y] = Math.round((j * d + i[v + y] * g * (1 - d)) / k);
                                    i[v + 3] = Math.round(k * 255);
                                }
                            }
                        }
                }
                return { ...e, textures: e.textures.map(s => s.id === n.id ? { ...n, rgba: i } : s) };
            } }];
    function J1(e, t, n) {
        const a = e.authoring;
        if (!a)
            return a;
        const i = new Set(t), s = Y => n.filter(ce => ce.sources.some(Q => Q.meshId === Y)), l = new Set(a.layers.map(Y => Y.id)), o = new Map, c = a.layers.flatMap(Y => {
            if (!Y.meshId || !i.has(Y.meshId))
                return [Y];
            const Q = s(Y.meshId).map((he, ve) => {
                let J = Y.id;
                if (ve) {
                    let we = 1;
                    for (; l.has(`${Y.id}.piece${we}`);)
                        we++;
                    J = `${Y.id}.piece${we}`, l.add(J);
                }
                return { ...Y, id: J, meshId: he.mesh.id };
            });
            return o.set(Y.id, Q.map(he => he.id)), Q;
        }), u = c.flatMap(Y => Y.meshId ? [Y.meshId] : []);
        if (new Set(u).size !== u.length)
            throw new RangeError("Cannot merge distinct source-layer identities; consolidate provenance explicitly");
        const _ = Y => [...new Set(Y.flatMap(ce => o.get(ce) ?? [ce]))], p = a.generation ? { ...a.generation, layerIds: _(a.generation.layerIds), referenceLayerIds: _(a.generation.referenceLayerIds), refreshLayerIds: _(a.generation.refreshLayerIds), pendingClassifications: Object.fromEntries(Object.entries(a.generation.pendingClassifications).flatMap(([Y, ce]) => (o.get(Y) ?? [Y]).map(Q => [Q, structuredClone(ce)]))), ...a.generation.baseline ? { baseline: { ...a.generation.baseline, appearance: a.generation.baseline.appearance.flatMap(Y => i.has(Y.meshId) ? s(Y.meshId).map(ce => ({ ...Y, meshId: ce.mesh.id })) : [Y]) } } : {} } : void 0, v = a.nativeCascade ? structuredClone(a.nativeCascade) : void 0;
        if (v) {
            const Y = v.bindings.filter(ce => !i.has(ce.meshId));
            for (const ce of n) {
                const Q = [...new Set(ce.sources.map(ve => ve.meshId))], he = Q.map(ve => v.bindings.find(J => J.meshId === ve));
                if (he.some(Boolean)) {
                    if (he.some(ve => !ve) || new Set(he.map(ve => ve.parentId)).size !== 1)
                        throw new RangeError("Cannot merge different native coordinate spaces");
                    Y.push({ meshId: ce.mesh.id, parentId: he[0].parentId });
                }
            }
            v.bindings = Y, v.renderGroups && (v.renderGroups = v.renderGroups.map(ce => { const Q = ce.flatMap(he => i.has(he.id) ? s(he.id).map(ve => ({ ...he, id: ve.mesh.id })) : [he]); return Q.filter((he, ve) => Q.findIndex(J => J.type === he.type && J.id === he.id) === ve); }));
        }
        const d = a.regeneration ? { ...a.regeneration, issues: [...a.regeneration.issues ?? [], ...t.map(Y => ({ kind: "ASSOCIATION_KEPT", target: Y, field: "meshes" }))] } : void 0, g = (a.vertexGroups ?? []).filter(Y => !i.has(Y.meshId));
        for (const Y of n) {
            const ce = (a.vertexGroups ?? []).filter(Q => Y.sources.some(he => he.meshId === Q.meshId));
            for (const Q of new Set(ce.map(he => JSON.stringify([he.name, he.kind])))) {
                const he = ce.filter(J => JSON.stringify([J.name, J.kind]) === Q), ve = he[0];
                g.push({ ...ve, meshId: Y.mesh.id, weights: Y.sources.map(J => he.find(we => we.meshId === J.meshId)?.weights[J.index] ?? 0) });
            }
        }
        const k = (a.appearanceForms ?? []).filter(Y => !i.has(Y.meshId));
        for (const Y of n) {
            const ce = (a.appearanceForms ?? []).filter(Q => Y.sources.some(he => he.meshId === Q.meshId));
            if (ce.length) {
                if (new Set(ce.map(({ meshId: Q, ...he }) => JSON.stringify(he))).size > 1 || new Set(Y.sources.map(Q => Q.meshId)).size !== ce.length)
                    throw new RangeError("Incompatible animated appearance");
                k.push({ ...ce[0], meshId: Y.mesh.id });
            }
        }
        const y = (a.masks ?? []).flatMap(Y => {
            const ce = i.has(Y.meshId) ? s(Y.meshId).map(he => he.mesh.id) : [Y.meshId], Q = [...new Set(Y.maskedBy.flatMap(he => i.has(he) ? s(he).map(ve => ve.mesh.id) : [he]))];
            return ce.map(he => {
                if (Q.includes(he))
                    throw new RangeError("Merge would internalize mask");
                return { ...Y, meshId: he, maskedBy: Q };
            });
        }), j = Array.from(new Map(y.map(Y => [Y.meshId, Y])).values());
        for (const Y of y)
            if (JSON.stringify(j.find(ce => ce.meshId === Y.meshId)) !== JSON.stringify(Y))
                throw new RangeError("Incompatible merged masks");
        const b = (a.objectChannelOverrides ?? []).filter(Y => Y.target.kind !== "mesh" || !i.has(Y.target.id));
        for (const Y of n) {
            const ce = (a.objectChannelOverrides ?? []).filter(Q => Q.target.kind === "mesh" && Y.sources.some(he => he.meshId === Q.target.id));
            if (ce.length) {
                if (new Set(ce.map(Q => JSON.stringify(Q.channels))).size > 1)
                    throw new RangeError("Incompatible channel overrides");
                b.push({ target: { kind: "mesh", id: Y.mesh.id }, channels: structuredClone(ce[0].channels) });
            }
        }
        const E = (a.objectBlendShapes ?? []).filter(Y => Y.target.kind !== "mesh" || !i.has(Y.target.id));
        for (const Y of n) {
            const ce = (a.objectBlendShapes ?? []).filter(he => he.target.kind === "mesh" && Y.sources.some(ve => ve.meshId === he.target.id)), Q = new Map;
            for (const he of ce) {
                const { forms: ve, ...J } = he.binding, we = JSON.stringify(J);
                Q.set(we, [...Q.get(we) ?? [], he]);
            }
            for (const he of Q.values()) {
                const ve = he[0], J = ve.binding.forms.map((ae, W) => {
                    const Re = he.map(De => De.binding.forms[W]);
                    if (Re.every(De => De === null))
                        return null;
                    const qe = Re.filter(De => De !== null).map(De => { const { positions: mt, ...Nt } = De; return Nt; });
                    if (new Set(qe.map(De => JSON.stringify(De))).size > 1)
                        throw new RangeError("Incompatible morph channels");
                    return { ...qe[0], positions: Y.sources.flatMap(De => { const mt = he.find($t => $t.target.id === De.meshId), Nt = mt?.binding.forms[W], Lt = e.meshes.find($t => $t.id === De.meshId); return [Nt?.positions?.[De.index * 2] ?? Lt.forms[0][De.index * 2], Nt?.positions?.[De.index * 2 + 1] ?? Lt.forms[0][De.index * 2 + 1]]; }) };
                }), we = n.length === 1 ? ve.id : `${ve.id}.piece${n.indexOf(Y)}`;
                E.push({ ...ve, id: we, target: { kind: "mesh", id: Y.mesh.id }, binding: { ...ve.binding, forms: J } });
            }
        }
        const M = (a.appearances ?? []).filter(Y => !i.has(Y.meshId));
        for (const Y of n) {
            const ce = [...new Set(Y.sources.map(Q => Q.meshId))].flatMap(Q => a.appearances?.filter(he => he.meshId === Q) ?? []);
            if (ce.length) {
                const Q = ce.map(({ meshId: he, ...ve }) => JSON.stringify(ve));
                if (new Set(Q).size > 1)
                    throw new RangeError("Incompatible appearance dependencies");
                M.push({ ...ce[0], meshId: Y.mesh.id });
            }
        }
        const R = (a.skins ?? []).filter(Y => !i.has(Y.meshId));
        for (const Y of n) {
            const ce = Y.sources.map(he => a.skins?.find(ve => ve.meshId === he.meshId)), Q = ce.filter(Boolean);
            if (Q.length) {
                if (Q.length !== ce.length || new Set(Q.map(he => he.mode ?? "joint-angle")).size > 1)
                    throw new RangeError("Incompatible skin modes");
                R.push({ meshId: Y.mesh.id, mode: Q[0].mode, vertices: Y.sources.map((he, ve) => structuredClone(ce[ve].vertices[he.index])) });
            }
        }
        const q = a.bones.map(Y => ({ ...Y, drawableIds: [...new Set(Y.drawableIds.flatMap(ce => i.has(ce) ? s(ce).map(Q => Q.mesh.id) : [ce]))] })), S = a.warps?.map(Y => ({ ...Y, meshIds: [...new Set(Y.meshIds.flatMap(ce => i.has(ce) ? s(ce).map(Q => Q.mesh.id) : [ce]))] })), F = new Map, B = new Set([...a.warps ?? [], ...a.glues ?? [], ...a.swings ?? []].map(Y => Y.id)), ne = (a.glues ?? []).flatMap(Y => {
            if (!i.has(Y.meshA) && !i.has(Y.meshB))
                return [Y];
            const ce = (J, we) => i.has(J) ? n.flatMap(ae => ae.sources.flatMap((W, Re) => W.meshId === J && W.index === we ? [{ meshId: ae.mesh.id, index: Re }] : [])) : [{ meshId: J, index: we }], Q = new Map, he = (J, we) => { const ae = ce(J, we); return ae.filter(W => W.meshId === J).slice(0, 1).length ? ae.filter(W => W.meshId === J).slice(0, 1) : ae.slice(0, 1); };
            for (const J of Y.pairs)
                for (const we of he(Y.meshA, J.a))
                    for (const ae of he(Y.meshB, J.b)) {
                        if (we.meshId === ae.meshId)
                            throw new RangeError("Merge would internalize glue; detach it explicitly");
                        const W = JSON.stringify([we.meshId, ae.meshId]), Re = Q.get(W) ?? { meshA: we.meshId, meshB: ae.meshId, pairs: [] };
                        Re.pairs.push({ ...J, a: we.index, b: ae.index }), Q.set(W, Re);
                    }
            if (!Q.size)
                throw new RangeError("Topology would empty glue; detach it explicitly");
            const ve = [...Q.values()].map((J, we) => {
                let ae = Y.id;
                if (we) {
                    let W = 1;
                    for (; B.has(`${Y.id}.piece${W}`);)
                        W++;
                    ae = `${Y.id}.piece${W}`, B.add(ae);
                }
                return { ...Y, ...J, id: ae };
            });
            return F.set(Y.id, ve.map(J => J.id)), ve;
        });
        return { ...a, layers: c, ...p ? { generation: p } : {}, ...v ? { nativeCascade: v } : {}, ...d ? { regeneration: d } : {}, ...a.vertexGroups ? { vertexGroups: g } : {}, ...a.appearanceForms ? { appearanceForms: k } : {}, ...a.masks ? { masks: j } : {}, ...a.objectChannelOverrides ? { objectChannelOverrides: b } : {}, ...a.objectBlendShapes ? { objectBlendShapes: E.flatMap(Y => {
                    if (Y.target.kind !== "glue" || !F.has(Y.target.id))
                        return [Y];
                    const ce = new Set(E.map(Q => Q.id));
                    return F.get(Y.target.id).map((Q, he) => {
                        let ve = Y.id;
                        if (he) {
                            let J = 1;
                            for (; ce.has(`${Y.id}.piece${J}`);)
                                J++;
                            ve = `${Y.id}.piece${J}`, ce.add(ve);
                        }
                        return { ...structuredClone(Y), id: ve, target: { kind: "glue", id: Q } };
                    });
                }) } : {}, bones: q, ...a.appearances ? { appearances: M } : {}, ...a.skins ? { skins: R } : {}, ...a.warps ? { warps: S } : {}, ...a.glues ? { glues: ne } : {} };
    }
    function Z1(e, t) {
        const n = t.type === "mesh.object.split" ? [t.meshId] : t.meshIds;
        if (!n.length || new Set(n).size !== n.length || !t.newMeshId.trim() || [...e.meshes, ...e.rotations, ...e.authoring?.parts ?? [], ...e.authoring?.layers ?? [], ...e.authoring?.nativeCascade?.deformers ?? []].some(p => p.id === t.newMeshId))
            throw new RangeError("Invalid or duplicate mesh identity");
        const a = n.map(p => {
            const v = e.meshes.find(d => d.id === p);
            if (!v)
                throw new RangeError("Missing mesh");
            return v;
        }), i = a[0], s = new Map;
        function l(p, v, d) { const g = [...new Set(v.flatMap(y => Array.from(p.indices.slice(y * 3, y * 3 + 3))))].sort((y, j) => y - j); s.set(d, g.map(y => ({ meshId: p.id, index: y }))); const k = new Map(g.map((y, j) => [y, j])); return { ...p, id: d, forms: p.forms.map(y => Float32Array.from(g.flatMap(j => [y[j * 2], y[j * 2 + 1]]))), indices: Uint16Array.from(v.flatMap(y => Array.from(p.indices.slice(y * 3, y * 3 + 3), j => k.get(j)))), ...p.uvs ? { uvs: Float32Array.from(g.flatMap(y => [p.uvs[y * 2], p.uvs[y * 2 + 1]])) } : {} }; }
        let o;
        if (t.type === "mesh.object.split") {
            const p = i.indices.length / 3;
            if (!t.triangles.length || t.triangles.length >= p || new Set(t.triangles).size !== t.triangles.length || t.triangles.some(v => !Number.isInteger(v) || v < 0 || v >= p))
                throw new RangeError("Select a proper nonempty face subset");
            o = [l(i, Array.from({ length: p }, (v, d) => d).filter(v => !t.triangles.includes(v)), i.id), l(i, t.triangles, t.newMeshId)];
        }
        else {
            if (a.length < 2 || a.some(d => d.parentId !== i.parentId || d.textureId !== i.textureId || !!d.uvs != !!i.uvs || JSON.stringify(d.grid) !== JSON.stringify(i.grid) || d.forms.length !== i.forms.length))
                throw new RangeError("Merge needs compatible parent, texture and keyform grids");
            let p = 0;
            const v = [];
            for (const d of a)
                v.push(...Array.from(d.indices, g => g + p)), p += d.forms[0].length / 2;
            if (p > 65536)
                throw new RangeError("Merged vertex budget");
            o = [{ ...i, id: t.newMeshId, forms: i.forms.map((d, g) => Float32Array.from(a.flatMap(k => Array.from(k.forms[g])))), indices: Uint16Array.from(v), ...i.uvs ? { uvs: Float32Array.from(a.flatMap(d => Array.from(d.uvs))) } : {} }];
        }
        t.type === "mesh.object.merge" && s.set(t.newMeshId, a.flatMap(p => Array.from({ length: p.forms[0].length / 2 }, (v, d) => ({ meshId: p.id, index: d }))));
        const c = J1(e, n, o.map(p => ({ mesh: p, sources: s.get(p.id) }))), u = e.deformPaths?.flatMap(p => {
            if (!n.includes(p.drawableId))
                return [p];
            const v = o.flatMap(d => { const g = s.get(d.id), k = p.points.map(y => { const j = b => g.findIndex(E => E.meshId === p.drawableId && E.index === b); return { ...y, a: j(y.a), b: j(y.b), c: j(y.c) }; }); return k.every(y => y.a >= 0 && y.b >= 0 && y.c >= 0) ? [{ ...p, id: d.id === p.drawableId ? p.id : `${p.id}.${d.id}`, drawableId: d.id, points: k }] : []; });
            if (!v.length)
                throw new RangeError("Deform path crosses split pieces; split the path explicitly before topology");
            return v;
        }), _ = { ...e, ...c ? { authoring: c } : {}, ...u ? { deformPaths: u } : {}, meshes: e.meshes.flatMap(p => p.id === n[0] ? o : n.includes(p.id) ? [] : [p]) };
        return St(_), _;
    }
    function qf(e, t, n, a, i = .5, s) {
        St(e);
        const l = e.meshes.find(_ => _.id === t);
        if (!l)
            throw new RangeError("Missing mesh");
        if (s !== "preserve" && e.authoring?.glues?.some(_ => _.meshA === t || _.meshB === t))
            throw new RangeError("Glue edge split requires an explicit seam interpolation policy");
        const o = l.forms[0].length / 2;
        if (!Number.isInteger(n) || !Number.isInteger(a) || n < 0 || a < 0 || n >= o || a >= o || n === a || !Number.isFinite(i) || i <= 0 || i >= 1)
            throw new RangeError("Invalid split edge or interpolation fraction");
        if (o >= 65536 || (o + 1) * 2 * l.forms.length > 16e6)
            throw new RangeError("Topology vertex/form budget");
        const c = [];
        let u = 0;
        for (let _ = 0; _ < l.indices.length; _ += 3) {
            const p = Array.from(l.indices.subarray(_, _ + 3));
            let v = !1;
            for (let d = 0; d < 3; d++) {
                const g = p[d], k = p[(d + 1) % 3], y = p[(d + 2) % 3];
                if (g === n && k === a || g === a && k === n) {
                    if (new Set(p).size !== 3)
                        throw new RangeError("Cannot split degenerate triangle");
                    c.push(g, o, y, o, k, y), u++, v = !0;
                    break;
                }
            }
            v || c.push(...p);
        }
        if (!u)
            throw new RangeError("Vertices do not form a triangle edge");
        if (u > 2)
            throw new RangeError("Cannot split non-manifold edge");
        return lf(e, t, [...Array.from({ length: o }, (_, p) => ({ kind: "FromOld", index: p })), { kind: "LerpOf", a: n, b: a, t: i }], c);
    }
    function Q1(e, t, n, a, i = .5, s = "constant") {
        St(e);
        const l = e.authoring?.glues?.find(g => g.id === t);
        if (!l || l.meshA === l.meshB)
            throw new RangeError("Missing or same-mesh seam");
        if (!Number.isInteger(n) || !Number.isInteger(a) || n === a)
            throw new RangeError("Invalid seam pair indices");
        const o = l.pairs[n], c = l.pairs[a];
        if (!o || !c || o.a === c.a || o.b === c.b)
            throw new RangeError("Invalid seam endpoints");
        if (l.pairs.length >= 4096)
            throw new RangeError("Seam pair budget exceeded");
        if (!["constant", "interpolate-authored", "exact"].includes(s))
            throw new RangeError("Unsupported seam weight policy");
        if (s === "constant" && (o.weightA !== c.weightA || o.weightB !== c.weightB))
            throw new RangeError("Unsupported nonlinear seam weight mix");
        if (s === "exact") {
            const g = e.meshes.find(j => j.id === l.meshA), k = e.meshes.find(j => j.id === l.meshB), y = e.authoring;
            if (g.parentId !== k.parentId || JSON.stringify(g.grid) !== JSON.stringify(k.grid) || y?.nativeCascade || y?.skins?.length || y?.bones?.length || y?.warps?.length || y?.objectBlendShapes?.some(j => j.target.kind === "mesh") || y?.objectChannelOverrides?.some(j => j.target.kind === "mesh") || y?.glues?.some(j => j.id !== l.id && [j.meshA, j.meshB].some(b => b === g.id || b === k.id)))
                throw new RangeError("Exact seam requires a shared affine pipeline and unmodified matching grids");
            for (let j = 0; j < g.forms.length; j++)
                for (let b = 0; b < 2; b++)
                    if (k.forms[j][o.b * 2 + b] - g.forms[j][o.a * 2 + b] !== k.forms[j][c.b * 2 + b] - g.forms[j][c.a * 2 + b])
                        throw new RangeError("Exact seam requires equal endpoint displacement in every form");
        }
        const u = e.meshes.find(g => g.id === l.meshA).forms[0].length / 2, _ = e.meshes.find(g => g.id === l.meshB).forms[0].length / 2, p = qf(e, l.meshA, o.a, c.a, i, "preserve"), v = qf(p, l.meshB, o.b, c.b, i, "preserve"), d = { ...v, authoring: { ...v.authoring, glues: v.authoring.glues.map(g => g.id === t ? { ...g, pairs: [...g.pairs, { a: u, b: _, weightA: o.weightA + (c.weightA - o.weightA) * i, weightB: o.weightB + (c.weightB - o.weightB) * i }] } : g) } };
        return St(d), d;
    }
    function V1(e, t, n, a, i = "identical", s) {
        if (St(e), !["identical", "average_linear", "average_joint_pair"].includes(i) || a !== "center" && i !== "identical")
            throw new RangeError("Skin averaging requires center merge");
        const l = e.meshes.find(b => b.id === t);
        if (!l)
            throw new RangeError("Missing mesh");
        const o = l.forms[0].length / 2;
        if (!["first", "last", "center"].includes(a) || !Array.isArray(n) || n.length < 2 || n.length > o || Object.keys(n).length !== n.length || new Set(n).size !== n.length)
            throw new RangeError("Expected two or more unique ordered vertices and first/last/center target");
        for (let b = 0; b < n.length; b++)
            if (!Object.hasOwn(n, b) || !Number.isInteger(n[b]) || n[b] < 0 || n[b] >= o)
                throw new RangeError("Invalid merge vertex");
        const c = new Set(n), u = a === "last" ? n.at(-1) : n[0];
        if (s !== "remap") {
            for (const b of e.authoring?.glues ?? [])
                for (const E of b.pairs)
                    if (b.meshA === t && c.has(E.a) || b.meshB === t && c.has(E.b))
                        throw new RangeError("Cannot merge vertices participating in a glue pair");
        }
        const _ = Array.from({ length: o }, (b, E) => E).filter(b => !c.has(b));
        if (_.push(u), _.length < 3)
            throw new RangeError("Must retain at least three vertices");
        const p = [];
        for (let b = 0; b < l.indices.length; b += 3) {
            const E = Array.from(l.indices.slice(b, b + 3), M => c.has(M) ? u : M);
            new Set(E).size === 3 && p.push(...E);
        }
        if (!p.length)
            throw new RangeError("Must retain at least one triangle");
        let v = e.authoring?.skins;
        const d = e.authoring?.skins?.find(b => b.meshId === t);
        if (a === "center" && d) {
            const b = M => JSON.stringify([...d.vertices[M]].sort((R, q) => R.boneId.localeCompare(q.boneId))), E = b(n[0]);
            if (n.some(M => b(M) !== E)) {
                if (i === "identical")
                    throw new RangeError("Center merge requires identical skin influences");
                if (d.mode === "joint-angle") {
                    if (i !== "average_joint_pair")
                        throw new RangeError("Joint-angle averaging requires explicit pair policy");
                    const S = d.vertices[n[0]].map(B => B.boneId).sort();
                    if (S.length !== 2 || n.some(B => JSON.stringify(d.vertices[B].map(ne => ne.boneId).sort()) !== JSON.stringify(S)))
                        throw new RangeError("Joint-angle averaging requires the same parent-child pair");
                    const F = e.authoring.bones;
                    if (!S.some((B, ne) => F.find(Y => Y.id === B)?.parentId === S[1 - ne]))
                        throw new RangeError("Joint-angle pair must be parent-child");
                }
                else if (i === "average_joint_pair")
                    throw new RangeError("Joint pair policy requires joint-angle skin");
                if (n.some(S => !d.vertices[S].length))
                    throw new RangeError("Cannot average identity and bone skin");
                const M = new Map;
                for (const S of [...n].sort((F, B) => F - B))
                    for (const F of d.vertices[S])
                        M.set(F.boneId, (M.get(F.boneId) ?? 0) + F.weight / n.length);
                if (M.size > 4)
                    throw new RangeError("Averaged skin exceeds four influences");
                const R = [...M.values()].reduce((S, F) => S + F, 0), q = [...M].sort(([S], [F]) => S.localeCompare(F)).map(([S, F]) => ({ boneId: S, weight: F / R }));
                d.mode === "joint-angle" && q.length === 2 && e.authoring.bones.find(S => S.id === q[0].boneId)?.parentId === q[1].boneId && q.reverse(), v = v.map(S => S !== d ? S : { ...S, vertices: _.map((F, B) => B === _.length - 1 ? q : S.vertices[F]) });
            }
        }
        const g = _.map((b, E) => a === "center" && E === _.length - 1 ? { kind: "AverageOf", indices: [...n] } : { kind: "FromOld", index: b }), k = Array.from({ length: o }, (b, E) => c.has(E) ? [_.length - 1] : [_.indexOf(E)]), y = p.map(b => _.indexOf(b)), j = Sh(e, t, g, y, k, v !== e.authoring?.skins ? v : void 0);
        return St(j), j;
    }
    function em(e, t, n, a, i = "reject") {
        St(e);
        const s = e.meshes.find(d => d.id === t);
        if (!s)
            throw new RangeError("Missing mesh");
        const l = s.forms[0].length / 2, o = () => new RangeError("Vertices must be a nonempty unique dense integer selection");
        if (!Array.isArray(n) || !n.length || n.length > l || Object.keys(n).length !== n.length)
            throw o();
        const c = new Set;
        for (let d = 0; d < n.length; d++) {
            const g = n[d];
            if (!Object.prototype.hasOwnProperty.call(n, d) || !Number.isInteger(g) || g < 0 || g >= l || c.has(g))
                throw o();
            c.add(g);
        }
        const u = Array.from({ length: l }, (d, g) => g).filter(d => !c.has(d)), _ = new Int32Array(l).fill(-1);
        u.forEach((d, g) => { _[d] = g; });
        const p = [];
        for (let d = 0; d < s.indices.length; d += 3) {
            const g = Array.from(s.indices.slice(d, d + 3), k => _[k]);
            g.every(k => k >= 0) && p.push(...g);
        }
        const v = Sh(e, t, u.map(d => ({ kind: "FromOld", index: d })), p, void 0, void 0, a, i);
        return St(v), v;
    }
    function tm(e, t, n, a) {
        if (St(e), a !== void 0 && !["keep-original", "keep-welded"].includes(a))
            throw new RangeError("Unsupported duplication seam policy");
        const i = e.meshes.find(p => p.id === t);
        if (!i)
            throw new RangeError("Missing mesh");
        if (a === void 0 && e.authoring?.glues?.some(p => p.meshA === t || p.meshB === t))
            throw new RangeError("Glue duplication requires an explicit seam identity policy");
        const s = i.forms[0].length / 2;
        if (!Array.isArray(n) || !n.length || Object.keys(n).length !== n.length || n.length > s || n.some(p => !Number.isInteger(p) || p < 0 || p >= s) || new Set(n).size !== n.length)
            throw new RangeError("Expected nonempty unique vertex indices");
        const l = [...n].sort((p, v) => p - v), o = s + l.length;
        if (o > 65536 || o * 2 * i.forms.length > 16e6)
            throw new RangeError("Topology vertex/form budget");
        const c = new Map(l.map((p, v) => [p, s + v])), u = Array.from(i.indices);
        for (let p = 0; p < i.indices.length; p += 3) {
            const v = Array.from(i.indices.subarray(p, p + 3));
            v.every(d => c.has(d)) && u.push(...v.map(d => c.get(d)));
        }
        let _ = lf(e, t, [...Array.from({ length: s }, (p, v) => v), ...l].map(p => ({ kind: "FromOld", index: p })), u);
        return a === "keep-welded" && (_ = hf(_, t, Array.from({ length: s }, (p, v) => c.has(v) ? [v, c.get(v)] : [v]))), St(_), _;
    }
    function rm(e, t, n, a) {
        const i = fr(e.axes.filter(l => l.parameterId !== n).map(l => ({ parameterId: l.parameterId, keys: Array.from(l.keys) }))), s = [];
        for (let l = 0; l < i.cellCount; l++) {
            let o = l;
            const c = { [n]: a };
            for (const p of i.axes)
                c[p.parameterId] = p.keys[o % p.keys.length], o = Math.floor(o / p.keys.length);
            const u = cn(e, c);
            if (!u)
                throw new RangeError("Default outside mesh axis coverage; cannot bake invisible keyform");
            const _ = new Float32Array(t[0].length);
            for (let p = 0; p < _.length; p++) {
                let v = Math.fround(0);
                for (const d of u)
                    v = Math.fround(v + Math.fround(t[d.linearIndex][p] * d.weight));
                _[p] = v;
            }
            s.push(_);
        }
        return { grid: i, forms: s };
    }
    function bd(e, t, n, a, i, s) {
        const l = fr(e), o = fr(e.filter(u => u.parameterId !== n)), c = [];
        for (let u = 0; u < o.cellCount; u++) {
            let _ = u;
            const p = { [n]: a };
            for (const g of o.axes)
                p[g.parameterId] = g.keys[_ % g.keys.length], _ = Math.floor(_ / g.keys.length);
            const v = cn(l, p);
            if (!v)
                throw new RangeError("Default outside appearance axis coverage; cannot bake invisible keyform");
            const d = new Array(i(t[0]).length).fill(0);
            for (const g of v) {
                const k = i(t[g.linearIndex]);
                for (let y = 0; y < d.length; y++)
                    d[y] = d[y] + k[y] * g.weight;
            }
            c.push(s(d));
        }
        return { axes: e.filter(u => u.parameterId !== n), forms: c };
    }
    const Jh = (e, t) => [e[t], e[t + 1], e[t + 2]];
    function nm(e, t, n, a) { return bd(e, t, n, a, i => [i.opacity, i.drawOrder, ...i.multiply, ...i.screen], i => ({ opacity: i[0], drawOrder: i[1], multiply: Jh(i, 2), screen: Jh(i, 5) })); }
    function am(e, t, n, a) { return bd(e, t, n, a, i => [i.opacity, ...i.multiply ?? [1, 1, 1], ...i.screen ?? [0, 0, 0]], i => ({ opacity: i[0], multiply: Jh(i, 1), screen: Jh(i, 4) })); }
    function Id(e, t, n) {
        St(e);
        const a = e.parameters.find(_ => _.id === t);
        if (!a)
            throw new RangeError("Missing parameter");
        if (n !== "reject" && n !== "bake_default")
            throw new RangeError("Invalid parameter deletion policy");
        const i = e.authoring;
        if (i?.bones.some(_ => _.parameterId === t) || i?.expressions?.some(_ => _.parameters.some(p => p.parameterId === t)) || i?.motions?.some(_ => _.curves.some(p => p.parameterId === t)) || e.p1Effects?.physics?.input === t || e.p1Effects?.physics?.output === t)
            throw new RangeError("Parameter has non-mesh bindings; removal/baking is not supported for these consumers");
        if ((e.rotations.some(_ => _.angleParameterId === t) || e.meshes.some(_ => _.grid.axes.some(p => p.parameterId === t)) || i?.appearanceForms?.some(_ => _.axes.some(p => p.parameterId === t)) || i?.partForms?.some(_ => _.axes.some(p => p.parameterId === t))) && n === "reject")
            throw new RangeError("Parameter is bound; choose bake_default to collapse mesh/rotation/appearance/Part bindings");
        const o = i ? { ...i, ...i.appearanceForms ? { appearanceForms: i.appearanceForms.map(_ => _.axes.some(p => p.parameterId === t) ? { ..._, ...nm(_.axes, _.forms, t, a.defaultValue) } : _) } : {}, ...i.partForms ? { partForms: i.partForms.map(_ => _.axes.some(p => p.parameterId === t) ? { ..._, ...am(_.axes, _.forms, t, a.defaultValue) } : _) } : {} } : void 0, c = e.rotations.map(_ => _.angleParameterId !== t ? _ : { ..._, angleParameterId: null, degreesPerUnit: 0, transform: { ..._.transform, angleDegrees: Math.fround(_.transform.angleDegrees + Math.fround(Math.fround(a.defaultValue) * _.degreesPerUnit)) } }), u = { ...e, rotations: c, ...o ? { authoring: o } : {}, parameters: e.parameters.filter(_ => _.id !== t), meshes: e.meshes.map(_ => _.grid.axes.some(p => p.parameterId === t) ? { ..._, ...rm(_.grid, _.forms, t, a.defaultValue) } : _) };
        return St(u), u;
    }
    const Fl = e => Math.max(0, Math.min(1, e));
    function im(e, t) {
        for (const d of ["value", "start", "end"])
            if (t[d] !== void 0 && (typeof t[d] != "number" || !Number.isFinite(t[d])))
                throw new RangeError("Invalid rule number");
        for (const d of ["from", "to", "rect"])
            if (t[d] !== void 0 && (!Array.isArray(t[d]) || t[d].some(g => typeof g != "number" || !Number.isFinite(g))))
                throw new RangeError("Invalid rule vector");
        if (t.space !== void 0 && !["first-form-local", "default-pose-local", "default-pose-canvas"].includes(t.space))
            throw new RangeError("Unsupported vertex group coordinate space");
        const n = e.meshes.find(d => d.id === t.meshId);
        if (!n)
            throw new RangeError("Missing mesh");
        if (typeof t.name != "string" || !t.name.trim() || t.name.length > 256)
            throw new RangeError("Invalid group name");
        const a = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, i = a.vertexGroups?.find(d => d.meshId === t.meshId && d.name === t.name), s = t.kind ?? i?.kind ?? "pin", l = t.mode ?? "replace";
        if (!Cc.includes(s) || !["replace", "max", "min", "add", "subtract"].includes(l))
            throw new RangeError("Invalid group kind/mode");
        const o = d => {
            if (!Number.isFinite(d))
                throw new RangeError("Non-finite rule number");
            return d;
        }, c = Object.fromEntries(e.parameters.map(d => [d.id, d.defaultValue]));
        let u = t.space === "default-pose-local" && (t.rule === "gradient" || t.rule === "region") ? sa(n.grid, n.forms, c) : n.forms[0];
        if (!u)
            throw new RangeError("Default pose outside mesh axis coverage");
        if (t.space === "default-pose-canvas" && (t.rule === "gradient" || t.rule === "region")) {
            if (!e.authoring)
                throw new RangeError("Canvas coordinate rules require explicit authoring canvas dimensions");
            const d = ti(e, {}).find(y => y.id === n.id);
            if (!d)
                throw new RangeError("Default pose outside mesh axis coverage");
            const { width: g, height: k } = e.authoring.canvas;
            if (u = Float32Array.from(d.positions, (y, j) => j % 2 ? (1 - y) * k / 2 : (y + 1) * g / 2), u.some(y => !Number.isFinite(y)))
                throw new RangeError("Canvas coordinate overflow");
        }
        const _ = Fl(o(t.value ?? 1)), p = new Array(u.length / 2).fill(0), v = new Set;
        switch (t.rule) {
            case "fill":
                p.fill(_);
                break;
            case "outline": {
                const d = new Map;
                for (let g = 0; g < n.indices.length; g += 3)
                    for (let k = 0; k < 3; k++) {
                        const y = n.indices[g + k], j = n.indices[g + (k + 1) % 3], b = `${Math.min(y, j)}:${Math.max(y, j)}`, E = d.get(b);
                        E ? E.count++ : d.set(b, { a: y, b: j, count: 1 });
                    }
                for (const g of d.values())
                    g.count === 1 && (p[g.a] = _, p[g.b] = _, v.add(g.a), v.add(g.b));
                break;
            }
            case "gradient": {
                if (!t.from || !t.to || t.from.length !== 2 || t.to.length !== 2)
                    throw new RangeError("Gradient requires from/to");
                [...t.from, ...t.to].forEach(o);
                const d = t.to[0] - t.from[0], g = t.to[1] - t.from[1], k = o(d * d + g * g);
                if (k <= 1e-10)
                    throw new RangeError("Gradient from/to must differ");
                const y = Fl(o(t.start ?? 0)), j = Fl(o(t.end ?? 1));
                for (let b = 0; b < p.length; b++) {
                    const E = Fl(((u[b * 2] - t.from[0]) * d + (u[b * 2 + 1] - t.from[1]) * g) / k);
                    p[b] = y + (j - y) * E;
                }
                break;
            }
            case "region": {
                if (!t.rect || t.rect.length !== 4)
                    throw new RangeError("Region requires rect");
                t.rect.forEach(o);
                const [d, g, k, y] = t.rect;
                for (let j = 0; j < p.length; j++) {
                    const b = u[j * 2], E = u[j * 2 + 1];
                    b >= Math.min(d, k) && b <= Math.max(d, k) && E >= Math.min(g, y) && E <= Math.max(g, y) && (p[j] = _, v.add(j));
                }
                break;
            }
            default: throw new RangeError("Unsupported vertex group rule (glue is not ported)");
        }
        for (let d = 0; d < p.length; d++) {
            const g = i?.weights[d] ?? 0, k = (t.rule === "outline" || t.rule === "region") && !v.has(d) ? g : p[d];
            p[d] = Fl(l === "max" ? Math.max(g, k) : l === "min" ? Math.min(g, k) : l === "add" ? g + k : l === "subtract" ? g - k : k);
        }
        return { ...e, authoring: { ...a, vertexGroups: [...a.vertexGroups?.filter(d => d.meshId !== t.meshId || d.name !== t.name) ?? [], { meshId: t.meshId, name: t.name, kind: s, weights: p }] } };
    }
    function sm(e, t, n, a) {
        const i = e.meshes.find(u => u.id === t), s = Object.fromEntries(e.parameters.map(u => [u.id, u.defaultValue])), l = cn(i.grid, s)?.find(u => u.linearIndex === n)?.weight ?? 0;
        let o = 0;
        for (const u of e.authoring?.objectBlendShapes ?? []) {
            if (u.target.kind !== "mesh" || u.target.id !== t)
                continue;
            const _ = u.binding;
            for (const p of _f(_, a[_.parameterId], a))
                _.forms[p.index]?.positions !== void 0 && (o += p.weight);
        }
        const c = 1 - l * o;
        if (!Number.isFinite(c) || Math.abs(c) < 1e-7)
            throw new RangeError("Morph reference inverse is singular; edit morph form or another key");
        return c;
    }
    function om(e, t, n, a, i) {
        const s = e.authoring?.glues ?? [];
        if (!s.some(p => p.meshA === n || p.meshB === n))
            return null;
        const l = new Map(e.meshes.map(p => [p.id, new Float64Array(p.forms[0].length / 2)]));
        l.get(n)[a] = 1;
        for (const p of s) {
            const v = l.get(p.meshA), d = l.get(p.meshB);
            for (const g of p.pairs) {
                const k = v[g.a], y = d[g.b], j = g.weightA * gf(e, p.id, t), b = g.weightB * gf(e, p.id, t);
                v[g.a] = k + (y - k) * j, d[g.b] = y + (k - y) * b;
            }
        }
        const o = l.get(n)[a];
        if (!Number.isFinite(o) || Math.abs(o) < 1e-8)
            throw new RangeError("Glue target is singular for selected vertex; edit coupled vertices");
        const c = ti(e, t).find(p => p.id === n).positions, u = { ...e, authoring: { ...e.authoring, glues: [], objectChannelOverrides: e.authoring?.objectChannelOverrides?.filter(p => p.target.kind !== "glue"), objectBlendShapes: e.authoring?.objectBlendShapes?.filter(p => p.target.kind !== "glue") } }, _ = ti(u, t).find(p => p.id === n).positions;
        return { document: u, target: [_[a * 2] + (i[0] - c[a * 2]) / o, _[a * 2 + 1] + (i[1] - c[a * 2 + 1]) / o], gain: o };
    }
    function Ed(e, t, n, a, i, s = "drag") {
        St(e);
        const l = e.meshes.find(M => M.id === n);
        if (!l)
            throw new RangeError("Missing mesh");
        if (!Number.isInteger(a) || a < 0 || a >= l.forms[0].length / 2 || !i.every(Number.isFinite))
            throw new RangeError("Invalid vertex/target");
        const o = {};
        for (const M of e.parameters)
            o[M.id] = Math.min(M.max, Math.max(M.min, t[M.id] ?? M.defaultValue));
        const c = cn(l.grid, o);
        if (!c || c.length !== 1 || c[0].weight !== 1)
            throw new RangeError("Select an exact keyform before editing");
        const u = om(e, o, n, a, i);
        if (u) {
            const R = { ...Ed(u.document, t, n, a, u.target, s), authoring: e.authoring }, q = ti(R, o).find(F => F.id === n).positions, S = Math.hypot(q[a * 2] - i[0], q[a * 2 + 1] - i[1]);
            if (!Number.isFinite(S) || S > 1e-4 * Math.max(1, Math.abs(i[0]), Math.abs(i[1])))
                throw new RangeError("Glue inverse residual exceeded tolerance");
            return St(R), R;
        }
        if (e.authoring?.warps?.some(M => M.meshIds.includes(n)))
            throw new RangeError("Legacy warp inverse editing unsupported; edit local form");
        const _ = c[0].linearIndex, p = l.forms[_], v = sm(e, n, _, o), d = Ko(e, { kind: "mesh", id: n }, o).positions, g = [p[a * 2] + (d?.[a * 2] ?? 0), p[a * 2 + 1] + (d?.[a * 2 + 1] ?? 0)], k = op(e, o, n, i, g, s === "uncapped");
        let y;
        if (k) {
            if (!k.converged || !k.local.every(Number.isFinite))
                throw new RangeError("Native inverse did not converge; edit local form");
            y = k.local;
        }
        else {
            const M = ti(e, t).find(q => q.id === n);
            if (!M)
                throw new RangeError("Hidden mesh");
            const R = M.vertexTransforms[a];
            if (Math.max(...R.slice(0, 4).map(Math.abs)) < 1e-8)
                throw new RangeError("Singular skin transform");
            y = ho(uf(R), ...i);
        }
        const j = l.forms.slice(), b = Float32Array.from(j[_]);
        b[a * 2] = p[a * 2] + (y[0] - g[0]) / v, b[a * 2 + 1] = p[a * 2 + 1] + (y[1] - g[1]) / v, j[_] = b;
        const E = { ...e, meshes: e.meshes.map(M => M.id === n ? { ...M, forms: j } : M) };
        if (St(E), d) {
            const M = ti(E, o).find(q => q.id === n).positions, R = Math.hypot(M[a * 2] - i[0], M[a * 2 + 1] - i[1]);
            if (!Number.isFinite(R) || R > 1e-4 * Math.max(1, ...i.map(Math.abs)))
                throw new RangeError("Morph inverse residual exceeded tolerance");
        }
        return E;
    }
    const lm = [...["mesh.object.split", "mesh.object.merge"].map(e => ({ type: e, schema: oe({ type: { const: e }, meshId: pe, meshIds: { type: "array", items: pe }, newMeshId: pe, triangles: { type: "array", items: On } }), parse(t) {
                if (e === "mesh.object.split") {
                    if (ge(t, ["type", "meshId", "newMeshId", "triangles"]), !Array.isArray(t.triangles))
                        throw new RangeError("Expected faces");
                    return { type: e, meshId: ke(t.meshId), newMeshId: ke(t.newMeshId), triangles: t.triangles.map(tn) };
                }
                if (ge(t, ["type", "meshIds", "newMeshId"]), !Array.isArray(t.meshIds))
                    throw new RangeError("Expected meshes");
                return { type: e, meshIds: t.meshIds.map(ke), newMeshId: ke(t.newMeshId) };
            }, apply(t, n) {
                if (n.type !== "mesh.object.split" && n.type !== "mesh.object.merge")
                    throw new RangeError("Command mismatch");
                return Z1(t, n);
            } })), { type: "mesh.sources", schema: oe({ type: { const: "mesh.sources" }, meshId: pe, sources: { type: "array", minItems: 3, maxItems: 65536, items: { type: "object" } }, indices: { type: "array", maxItems: 3e6, items: On } }), parse(e) {
                if (ge(e, ["type", "meshId", "sources", "indices"]), !Array.isArray(e.sources) || !Array.isArray(e.indices))
                    throw new RangeError("Expected source/index arrays");
                return { type: "mesh.sources", meshId: ke(e.meshId), sources: _n(e.sources), indices: e.indices.map(tn) };
            }, apply: (e, t) => lf(e, t.meshId, t.sources, t.indices) }, { type: "vertex.move_across", schema: oe({ type: { const: "vertex.move_across" }, parameters: { type: "object", additionalProperties: _t }, inverseMode: { enum: ["drag", "uncapped"] }, vertices: { type: "array", minItems: 1, maxItems: 256, items: oe({ meshId: pe, vertex: On, target: fo }) } }, ["type", "parameters", "vertices"]), parse(e) {
                if (ge(e, ["type", "parameters", "vertices", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 256)
                    throw new RangeError("Invalid pose or vertex selection");
                if (e.inverseMode !== void 0 && !["drag", "uncapped"].includes(e.inverseMode))
                    throw new RangeError("Invalid inverse mode");
                const t = {};
                for (const [a, i] of Object.entries(e.parameters))
                    Object.defineProperty(t, a, { value: Ae(i), enumerable: !0 });
                const n = e.vertices.map(a => {
                    if (ge(a, ["meshId", "vertex", "target"]), !dn(a) || !Array.isArray(a.target) || a.target.length !== 2)
                        throw new RangeError("Invalid vertex target");
                    return { meshId: ke(a.meshId), vertex: tn(a.vertex), target: [Ae(a.target[0]), Ae(a.target[1])] };
                });
                if (new Set(n.map(a => JSON.stringify([a.meshId, a.vertex]))).size !== n.length)
                    throw new RangeError("Duplicate vertex");
                return { type: "vertex.move_across", parameters: t, vertices: n, ...e.inverseMode === void 0 ? {} : { inverseMode: e.inverseMode } };
            }, apply(e, t) {
                if (t.type !== "vertex.move_across")
                    throw new RangeError("Command type mismatch");
                return Rf(e, t.parameters, t.vertices, t.inverseMode);
            } }, { type: "vertex.move_many", schema: oe({ type: { const: "vertex.move_many" }, meshId: pe, parameters: { type: "object", additionalProperties: _t }, inverseMode: { enum: ["drag", "uncapped"] }, vertices: { type: "array", minItems: 1, maxItems: 256, items: oe({ vertex: On, target: fo }) } }, ["type", "meshId", "parameters", "vertices"]), parse(e) {
                if (ge(e, ["type", "meshId", "parameters", "vertices", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 256)
                    throw new RangeError("Invalid pose or vertex selection");
                if (e.inverseMode !== void 0 && !["drag", "uncapped"].includes(e.inverseMode))
                    throw new RangeError("Invalid inverse mode");
                const t = {};
                for (const [a, i] of Object.entries(e.parameters))
                    Object.defineProperty(t, a, { value: Ae(i), enumerable: !0 });
                const n = e.vertices.map(a => {
                    if (ge(a, ["vertex", "target"]), !dn(a) || !Array.isArray(a.target) || a.target.length !== 2)
                        throw new RangeError("Invalid vertex target");
                    return { vertex: tn(a.vertex), target: [Ae(a.target[0]), Ae(a.target[1])] };
                });
                if (new Set(n.map(a => a.vertex)).size !== n.length)
                    throw new RangeError("Duplicate vertex");
                return { type: "vertex.move_many", meshId: ke(e.meshId), parameters: t, vertices: n, ...e.inverseMode === void 0 ? {} : { inverseMode: e.inverseMode } };
            }, apply(e, t) {
                if (t.type !== "vertex.move_many")
                    throw new RangeError("Command type mismatch");
                return l1(e, t.parameters, t.meshId, t.vertices, t.inverseMode);
            } }, { type: "mesh.vertices.merge", schema: oe({ type: { const: "mesh.vertices.merge" }, seamPolicy: { const: "remap" }, meshId: pe, target: { enum: ["first", "last", "center"] }, skinPolicy: { enum: ["identical", "average_linear", "average_joint_pair"] }, vertices: { type: "array", minItems: 2, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices", "target"]), parse(e) {
                if (ge(e, ["type", "meshId", "vertices", "target", "skinPolicy", "seamPolicy"]), e.seamPolicy !== void 0 && e.seamPolicy !== "remap")
                    throw new RangeError("Unsupported seam policy");
                if (e.skinPolicy !== void 0 && !["identical", "average_linear", "average_joint_pair"].includes(e.skinPolicy))
                    throw new RangeError("Invalid skin policy");
                if (!Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 65536)
                    throw new RangeError("Invalid vertex selection");
                const t = e.vertices.map(tn);
                if (new Set(t).size !== t.length)
                    throw new RangeError("Duplicate vertex selection");
                if (!["first", "last", "center"].includes(e.target))
                    throw new RangeError("Unsupported merge target");
                return { type: "mesh.vertices.merge", ...e.seamPolicy === "remap" ? { seamPolicy: e.seamPolicy } : {}, meshId: ke(e.meshId), vertices: t, target: e.target, ...e.skinPolicy === void 0 ? {} : { skinPolicy: e.skinPolicy } };
            }, apply(e, t) {
                if (t.type !== "mesh.vertices.merge")
                    throw new RangeError("Command type mismatch");
                return V1(e, t.meshId, t.vertices, t.target, t.skinPolicy, t.seamPolicy);
            } }, { type: "mesh.vertices.delete", schema: oe({ type: { const: "mesh.vertices.delete" }, seamPolicy: { const: "drop-pairs" }, emptyGluePolicy: { enum: ["reject", "remove", "cascade"] }, meshId: pe, vertices: { type: "array", minItems: 1, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices"]), parse(e) {
                if (ge(e, ["type", "meshId", "vertices", "seamPolicy", "emptyGluePolicy"]), e.emptyGluePolicy !== void 0 && e.emptyGluePolicy !== "reject" && e.emptyGluePolicy !== "remove" && e.emptyGluePolicy !== "cascade")
                    throw new RangeError("Unsupported empty glue policy");
                if (e.seamPolicy !== void 0 && e.seamPolicy !== "drop-pairs")
                    throw new RangeError("Unsupported seam policy");
                if (!Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 65536)
                    throw new RangeError("Invalid vertex selection");
                const t = e.vertices.map(tn);
                if (new Set(t).size !== t.length)
                    throw new RangeError("Duplicate vertex selection");
                return { type: "mesh.vertices.delete", meshId: ke(e.meshId), vertices: t, ...e.seamPolicy === "drop-pairs" ? { seamPolicy: e.seamPolicy } : {}, ...e.emptyGluePolicy !== void 0 ? { emptyGluePolicy: e.emptyGluePolicy } : {} };
            }, apply(e, t) {
                if (t.type !== "mesh.vertices.delete")
                    throw new RangeError("Command type mismatch");
                return em(e, t.meshId, t.vertices, t.seamPolicy, t.emptyGluePolicy);
            } }, { type: "mesh.vertices.duplicate", schema: oe({ type: { const: "mesh.vertices.duplicate" }, meshId: pe, seamPolicy: { enum: ["keep-original", "keep-welded"] }, vertices: { type: "array", minItems: 1, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices"]), parse(e) {
                if (ge(e, ["type", "meshId", "vertices", "seamPolicy"]), e.seamPolicy !== void 0 && !["keep-original", "keep-welded"].includes(e.seamPolicy))
                    throw new RangeError("Unsupported duplication seam policy");
                if (!Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 65536)
                    throw new RangeError("Invalid vertex selection");
                const t = e.vertices.map(tn);
                if (new Set(t).size !== t.length)
                    throw new RangeError("Duplicate vertex selection");
                return { type: "mesh.vertices.duplicate", meshId: ke(e.meshId), vertices: t, ...e.seamPolicy === "keep-original" || e.seamPolicy === "keep-welded" ? { seamPolicy: e.seamPolicy } : {} };
            }, apply(e, t) {
                if (t.type !== "mesh.vertices.duplicate")
                    throw new RangeError("Command type mismatch");
                return tm(e, t.meshId, t.vertices, t.seamPolicy);
            } }, { type: "mesh.seam.split", schema: oe({ type: { const: "mesh.seam.split" }, glueId: pe, weightPolicy: { enum: ["constant", "interpolate-authored", "exact"] }, first: On, second: On, t: { type: "number", exclusiveMinimum: 0, exclusiveMaximum: 1 } }, ["type", "glueId", "first", "second"]), parse(e) {
                if (ge(e, ["type", "glueId", "first", "second", "t", "weightPolicy"]), e.weightPolicy !== void 0 && e.weightPolicy !== "constant" && e.weightPolicy !== "interpolate-authored" && e.weightPolicy !== "exact")
                    throw new RangeError("Unsupported seam weight policy");
                const t = e.t === void 0 ? .5 : Ae(e.t);
                if (t <= 0 || t >= 1)
                    throw new RangeError("Invalid split fraction");
                return { type: "mesh.seam.split", glueId: ke(e.glueId), ...e.weightPolicy !== void 0 ? { weightPolicy: e.weightPolicy } : {}, first: tn(e.first), second: tn(e.second), t };
            }, apply(e, t) {
                if (t.type !== "mesh.seam.split")
                    throw new RangeError("Command type mismatch");
                return Q1(e, t.glueId, t.first, t.second, t.t, t.weightPolicy);
            } }, { type: "mesh.edge.split", schema: oe({ type: { const: "mesh.edge.split" }, seamPolicy: { const: "preserve" }, meshId: pe, a: On, b: On, t: { type: "number", exclusiveMinimum: 0, exclusiveMaximum: 1 } }, ["type", "meshId", "a", "b"]), parse(e) {
                if (ge(e, ["type", "meshId", "a", "b", "t", "seamPolicy"]), e.seamPolicy !== void 0 && e.seamPolicy !== "preserve")
                    throw new RangeError("Unsupported seam policy");
                const t = e.t === void 0 ? .5 : Ae(e.t);
                if (t <= 0 || t >= 1)
                    throw new RangeError("Invalid split fraction");
                return { type: "mesh.edge.split", ...e.seamPolicy === "preserve" ? { seamPolicy: e.seamPolicy } : {}, meshId: ke(e.meshId), a: tn(e.a), b: tn(e.b), t };
            }, apply(e, t) {
                if (t.type !== "mesh.edge.split")
                    throw new RangeError("Command type mismatch");
                return qf(e, t.meshId, t.a, t.b, t.t, t.seamPolicy);
            } }, { type: "mesh.reindex", schema: oe({ type: { const: "mesh.reindex" }, meshId: pe, order: { type: "array", minItems: 3, maxItems: 65536, items: { type: "integer", minimum: 0, maximum: 65535 } } }, ["type", "meshId", "order"]), parse(e) {
                if (ge(e, ["type", "meshId", "order"]), !Array.isArray(e.order) || e.order.length < 3 || e.order.length > 65536)
                    throw new RangeError("Invalid vertex order");
                return { type: "mesh.reindex", meshId: ke(e.meshId), order: e.order.map(tn) };
            }, apply(e, t) {
                if (t.type !== "mesh.reindex")
                    throw new RangeError("Command type mismatch");
                return M_(e, t.meshId, t.order);
            } }, { type: "parameter.rename", schema: oe({ type: { const: "parameter.rename" }, parameterId: pe, name: { type: "string", maxLength: 256 } }, ["type", "parameterId", "name"]), parse(e) {
                if (ge(e, ["type", "parameterId", "name"]), typeof e.name != "string" || e.name.length > 256)
                    throw new RangeError("Invalid parameter name");
                return { type: "parameter.rename", parameterId: ke(e.parameterId), name: e.name };
            }, apply(e, t) {
                if (t.type !== "parameter.rename")
                    throw new RangeError("Command type mismatch");
                if (!e.parameters.some(a => a.id === t.parameterId))
                    throw new RangeError("Missing parameter");
                const n = t.name.trim();
                return n ? { ...e, parameters: e.parameters.map(a => a.id === t.parameterId ? { ...a, name: n } : a) } : e;
            } }, { type: "parameter.remove", schema: oe({ type: { const: "parameter.remove" }, parameterId: pe, bindingPolicy: { enum: ["reject", "bake_default"], description: "Default reject. bake_default collapses mesh geometry, rotation, appearance and Part axes; bone/motion/physics references explicitly reject." } }, ["type", "parameterId"]), parse(e) {
                if (ge(e, ["type", "parameterId", "bindingPolicy"]), e.bindingPolicy !== void 0 && e.bindingPolicy !== "reject" && e.bindingPolicy !== "bake_default")
                    throw new RangeError("Invalid binding policy");
                return { type: "parameter.remove", parameterId: ke(e.parameterId), bindingPolicy: e.bindingPolicy ?? "reject" };
            }, apply(e, t) {
                if (t.type !== "parameter.remove")
                    throw new RangeError("Command type mismatch");
                return Id(e, t.parameterId, t.bindingPolicy);
            } }, { type: "vertex_group.rule", schema: oe({ type: { const: "vertex_group.rule" }, rule: oe({ space: { enum: ["first-form-local", "default-pose-local", "default-pose-canvas"], description: "Canvas is top-left origin, y down, in explicit authoring canvas pixels at document defaults after rotation and skinning." }, meshId: pe, name: pe, kind: { enum: ["pin", "stiffness", "mass", "damping", "wind", "goal"] }, rule: { enum: ["fill", "outline", "gradient", "region"] }, value: _t, from: fo, to: fo, start: _t, end: _t, rect: { type: "array", items: _t, minItems: 4, maxItems: 4 }, mode: { enum: ["replace", "max", "min", "add", "subtract"] } }, ["meshId", "name", "rule"]) }), parse(e) { return ge(e, ["type", "rule"]), ge(e.rule, ["space", "meshId", "name", "kind", "rule", "value", "from", "to", "start", "end", "rect", "mode"]), { type: "vertex_group.rule", rule: structuredClone(e.rule) }; }, apply(e, t) {
                if (t.type !== "vertex_group.rule")
                    throw new RangeError("Command type mismatch");
                return im(e, t.rule);
            } }, { type: "vertex_group.remove", schema: oe({ type: { const: "vertex_group.remove" }, meshId: pe, name: pe }), parse(e) { return ge(e, ["type", "meshId", "name"]), { type: "vertex_group.remove", meshId: ke(e.meshId), name: ke(e.name) }; }, apply(e, t) {
                if (t.type !== "vertex_group.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.meshes.some(a => a.id === t.meshId))
                        throw new RangeError("Missing mesh");
                    const n = e.authoring;
                    return n ? { ...e, authoring: { ...n, vertexGroups: n.vertexGroups?.filter(a => a.meshId !== t.meshId || a.name !== t.name) } } : e;
                }
            } }, { type: "layer.unbind", schema: oe({ type: { const: "layer.unbind" }, layerId: pe }), parse(e) { return ge(e, ["type", "layerId"]), { type: "layer.unbind", layerId: ke(e.layerId) }; }, apply(e, t) {
                if (t.type !== "layer.unbind")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.layers.some(a => a.id === t.layerId))
                        throw new RangeError("Missing layer");
                    return { ...e, authoring: { ...n, layers: n.layers.map(a => {
                                if (a.id !== t.layerId)
                                    return a;
                                const { meshId: i, ...s } = a;
                                return s;
                            }) } };
                }
            } }, { type: "layer.update", schema: oe({ type: { const: "layer.update" }, layerId: pe, name: pe, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["type", "layerId"]), parse(e) {
                if (ge(e, ["type", "layerId", "name", "visible", "opacity"]), e.visible !== void 0 && typeof e.visible != "boolean")
                    throw new RangeError("Expected visibility boolean");
                return { type: "layer.update", layerId: ke(e.layerId), ...e.name !== void 0 ? { name: ke(e.name) } : {}, ...e.visible !== void 0 ? { visible: e.visible } : {}, ...e.opacity !== void 0 ? { opacity: Ae(e.opacity) } : {} };
            }, apply(e, t) {
                if (t.type !== "layer.update")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.layers.some(a => a.id === t.layerId))
                        throw new RangeError("Missing layer");
                    return { ...e, authoring: { ...n, layers: n.layers.map(a => a.id === t.layerId ? { ...a, ...t.name !== void 0 ? { name: t.name } : {}, ...t.visible !== void 0 ? { visible: t.visible } : {}, ...t.opacity !== void 0 ? { opacity: t.opacity } : {} } : a) } };
                }
            } }, { type: "artmesh.create", schema: oe({ type: { const: "artmesh.create" }, meshId: pe, layerId: pe }), parse(e) { return ge(e, ["type", "meshId", "layerId"]), { type: "artmesh.create", meshId: ke(e.meshId), layerId: ke(e.layerId) }; }, apply(e, t) {
                if (t.type !== "artmesh.create")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring, a = n?.layers.find(p => p.id === t.layerId);
                    if (!n || !a || a.kind !== "raster" || !a.textureId || a.meshId)
                        throw new RangeError("Layer needs an unbound raster texture");
                    if (e.meshes.some(p => p.id === t.meshId))
                        throw new RangeError("Mesh already exists");
                    const [i, s, l, o] = a.bounds, c = n.canvas.width, u = n.canvas.height, _ = Float32Array.from([i / c * 2 - 1, 1 - o / u * 2, l / c * 2 - 1, 1 - o / u * 2, l / c * 2 - 1, 1 - s / u * 2, i / c * 2 - 1, 1 - s / u * 2]);
                    return { ...e, meshes: [...e.meshes, { id: t.meshId, parentId: null, textureId: a.textureId, uvs: Float32Array.from([0, 1, 1, 1, 1, 0, 0, 0]), grid: { axes: [], cellCount: 1 }, forms: [_], indices: Uint16Array.from([0, 1, 2, 0, 2, 3]) }], authoring: { ...n, layers: n.layers.map(p => p.id === a.id ? { ...p, meshId: t.meshId } : p) } };
                }
            } }, { type: "texture.remove", schema: oe({ type: { const: "texture.remove" }, textureId: pe }), parse(e) { return ge(e, ["type", "textureId"]), { type: "texture.remove", textureId: ke(e.textureId) }; }, apply(e, t) {
                if (t.type !== "texture.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.textures?.some(n => n.id === t.textureId))
                        throw new RangeError("Missing texture");
                    return { ...e, textures: e.textures.filter(n => n.id !== t.textureId) };
                }
            } }, { type: "texture.put", schema: oe({ type: { const: "texture.put" }, texture: oe({ id: pe, width: { type: "integer", minimum: 1, maximum: 1048576 }, height: { type: "integer", minimum: 1, maximum: 1048576 }, rgba: { type: "array", maxItems: 4194304, items: { type: "integer", minimum: 0, maximum: 255 } } }) }), parse(e) {
                ge(e, ["type", "texture"]), ge(e.texture, ["id", "width", "height", "rgba"]);
                const t = e.texture;
                if (!Array.isArray(t.rgba) || t.rgba.length > 4194304)
                    throw new RangeError("Invalid RGBA budget");
                const n = t.rgba.map(a => {
                    const i = tn(a);
                    if (i > 255)
                        throw new RangeError("Invalid RGBA byte");
                    return i;
                });
                return { type: "texture.put", texture: { id: ke(t.id), width: tn(t.width), height: tn(t.height), rgba: Uint8Array.from(n) } };
            }, apply(e, t) {
                if (t.type !== "texture.put")
                    throw new RangeError("Command type mismatch");
                return { ...e, textures: e.textures?.some(n => n.id === t.texture.id) ? e.textures.map(n => n.id === t.texture.id ? _n(t.texture) : n) : [...e.textures ?? [], _n(t.texture)] };
            } }, { type: "mesh.put", schema: oe({ type: { const: "mesh.put" }, mesh: oe({ id: pe, parentId: uo, axes: { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: { type: "array", maxItems: 131072, items: _t } }, indices: { type: "array", maxItems: 196608, items: { type: "integer", minimum: 0, maximum: 65535 } }, textureId: pe, uvs: { type: "array", maxItems: 131072, items: _t } }, ["id", "parentId", "axes", "forms", "indices"]) }), parse(e) {
                ge(e, ["type", "mesh"]), ge(e.mesh, ["id", "parentId", "axes", "forms", "indices", "textureId", "uvs"]);
                const t = e.mesh, n = (o, c) => {
                    if (!Array.isArray(o) || o.length > c)
                        throw new RangeError("Invalid array budget");
                    return o;
                }, a = n(t.axes, 4).map(o => (ge(o, ["parameterId", "keys"]), { parameterId: ke(o.parameterId), keys: Float32Array.from(n(o.keys, 32).map(Ae)) })), i = n(t.forms, 256).map(o => Float32Array.from(n(o, 131072).map(Ae))), s = n(t.indices, 196608).map(o => {
                    const c = tn(o);
                    if (c > 65535)
                        throw new RangeError("Index overflow");
                    return c;
                });
                return { type: "mesh.put", mesh: { ...{ id: ke(t.id), parentId: t.parentId === null ? null : ke(t.parentId), grid: { axes: a, cellCount: i.length }, forms: i, indices: Uint16Array.from(s) }, ...t.textureId !== void 0 ? { textureId: ke(t.textureId) } : {}, ...t.uvs !== void 0 ? { uvs: Float32Array.from(n(t.uvs, 131072).map(Ae)) } : {} } };
            }, apply(e, t) {
                if (t.type !== "mesh.put")
                    throw new RangeError("Command type mismatch");
                return { ...e, meshes: e.meshes.some(n => n.id === t.mesh.id) ? e.meshes.map(n => n.id === t.mesh.id ? _n(t.mesh) : n) : [...e.meshes, _n(t.mesh)] };
            } }, { type: "parameter.put", schema: oe({ type: { const: "parameter.put" }, parameter: oe({ id: pe, min: _t, max: _t, defaultValue: _t, kind: { enum: ["normal", "blend_shape"] }, repeat: { type: "boolean" } }, ["id", "min", "max", "defaultValue"]) }, ["type", "parameter"]), parse(e) {
                ge(e, ["type", "parameter"]), ge(e.parameter, ["id", "min", "max", "defaultValue", "kind", "repeat"]);
                const t = e.parameter;
                if (t.kind !== void 0 && t.kind !== "normal" && t.kind !== "blend_shape")
                    throw new RangeError("Invalid parameter kind");
                if (t.repeat !== void 0 && typeof t.repeat != "boolean")
                    throw new RangeError("Invalid parameter repeat");
                return { type: "parameter.put", parameter: { id: ke(t.id), min: Ae(t.min), max: Ae(t.max), defaultValue: Ae(t.defaultValue), ...t.kind !== void 0 ? { kind: t.kind } : {}, ...t.repeat !== void 0 ? { repeat: t.repeat } : {} } };
            }, apply(e, t) {
                if (t.type !== "parameter.put")
                    throw new RangeError("Command type mismatch");
                const { min: n, max: a } = t.parameter, i = o => Math.max(n, Math.min(a, o)), s = e.authoring, l = s?.motions ? { authoring: { ...s, motions: s.motions.map(o => ({ ...o, curves: o.curves.map(c => c.parameterId !== t.parameter.id ? c : { ...c, keys: c.keys.map(u => { const _ = i(u.value), p = v => [v[0], i(u.value + v[1]) - _]; return { ...u, value: _, inHandle: p(u.inHandle), outHandle: p(u.outHandle) }; }) }) })) } } : {};
                return { ...e, ...l, parameters: e.parameters.some(o => o.id === t.parameter.id) ? e.parameters.map(o => o.id === t.parameter.id ? { ...o, ..._n(t.parameter) } : o) : [...e.parameters, _n(t.parameter)] };
            } }, { type: "rotation.put", schema: oe({ type: { const: "rotation.put" }, rotation: oe({ id: pe, parentId: uo, angleParameterId: uo, degreesPerUnit: _t, transform: oe({ angleDegrees: _t, scale: _t, flipX: { type: "boolean" }, flipY: { type: "boolean" }, ox: _t, oy: _t }, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]) }, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]) }, ["type", "rotation"]), parse(e) {
                ge(e, ["type", "rotation"]), ge(e.rotation, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]);
                const t = e.rotation;
                ge(t.transform, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]);
                const n = t.transform;
                if (typeof n.flipX != "boolean" || typeof n.flipY != "boolean")
                    throw new RangeError("Expected boolean");
                return { type: "rotation.put", rotation: { id: ke(t.id), parentId: t.parentId === null ? null : ke(t.parentId), angleParameterId: t.angleParameterId === null ? null : ke(t.angleParameterId), degreesPerUnit: Ae(t.degreesPerUnit), transform: { angleDegrees: Ae(n.angleDegrees), scale: Ae(n.scale), flipX: n.flipX, flipY: n.flipY, ox: Ae(n.ox), oy: Ae(n.oy) } } };
            }, apply(e, t) {
                if (t.type !== "rotation.put")
                    throw new RangeError("Command type mismatch");
                return { ...e, rotations: e.rotations.some(n => n.id === t.rotation.id) ? e.rotations.map(n => n.id === t.rotation.id ? _n(t.rotation) : n) : [...e.rotations, _n(t.rotation)] };
            } }, { type: "node.remove", schema: oe({ type: { const: "node.remove" }, nodeId: pe }, ["type", "nodeId"]), parse(e) { return ge(e, ["type", "nodeId"]), { type: "node.remove", nodeId: ke(e.nodeId) }; }, apply(e, t) {
                if (t.type !== "node.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (e.parameters.some(n => n.id === t.nodeId))
                        return Id(e, t.nodeId, "reject");
                    if (![...e.parameters, ...e.rotations, ...e.meshes].some(n => n.id === t.nodeId))
                        throw new RangeError("Missing node");
                    return { ...e, parameters: e.parameters.filter(n => n.id !== t.nodeId), rotations: e.rotations.filter(n => n.id !== t.nodeId), meshes: e.meshes.filter(n => n.id !== t.nodeId) };
                }
            } }, { type: "mesh.reparent", schema: oe({ type: { const: "mesh.reparent" }, meshId: pe, parentId: uo }, ["type", "meshId", "parentId"]), parse(e) { return ge(e, ["type", "meshId", "parentId"]), { type: "mesh.reparent", meshId: ke(e.meshId), parentId: e.parentId === null ? null : ke(e.parentId) }; }, apply(e, t) {
                if (t.type !== "mesh.reparent")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.meshes.some(n => n.id === t.meshId))
                        throw new RangeError("Missing mesh");
                    return { ...e, meshes: e.meshes.map(n => n.id === t.meshId ? { ...n, parentId: t.parentId } : n) };
                }
            } }, { type: "mesh.form", schema: oe({ type: { const: "mesh.form" }, meshId: pe, form: On, positions: { type: "array", maxItems: 131072, items: _t } }, ["type", "meshId", "form", "positions"]), parse(e) {
                if (ge(e, ["type", "meshId", "form", "positions"]), !Array.isArray(e.positions) || e.positions.length > 131072)
                    throw new RangeError("Invalid positions");
                return { type: "mesh.form", meshId: ke(e.meshId), form: tn(e.form), positions: e.positions.map(Ae) };
            }, apply(e, t) {
                if (t.type !== "mesh.form")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.meshes.find(a => a.id === t.meshId);
                    if (!n || !Number.isSafeInteger(t.form) || t.form < 0 || t.form >= n.forms.length || t.positions.length !== n.forms[0].length || !t.positions.every(Number.isFinite))
                        throw new RangeError("Invalid mesh form");
                    return { ...e, meshes: e.meshes.map(a => a === n ? { ...a, forms: a.forms.map((i, s) => s === t.form ? Float32Array.from(t.positions) : i) } : a) };
                }
            } }, { type: "parameter.default", schema: oe({ type: { const: "parameter.default" }, parameterId: pe, value: _t }), parse(e) { return ge(e, ["type", "parameterId", "value"]), { type: "parameter.default", parameterId: ke(e.parameterId), value: Ae(e.value) }; }, apply(e, t) {
                if (t.type !== "parameter.default")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.parameters.some(a => a.id === t.parameterId))
                        throw new RangeError("Missing parameter");
                    const n = { ...e, parameters: e.parameters.map(a => a.id === t.parameterId ? { ...a, defaultValue: t.value } : a) };
                    return St(n), n;
                }
            } }, { type: "vertex.move", schema: oe({ type: { const: "vertex.move" }, meshId: pe, vertex: On, inverseMode: { enum: ["drag", "uncapped"] }, parameters: { type: "object", additionalProperties: _t }, target: { type: "array", items: _t, minItems: 2, maxItems: 2 } }, ["type", "meshId", "vertex", "parameters", "target"]), parse(e) {
                if (ge(e, ["type", "meshId", "vertex", "parameters", "target", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.target) || e.target.length !== 2)
                    throw new RangeError("Invalid pose or target");
                if (e.inverseMode !== void 0 && !["drag", "uncapped"].includes(e.inverseMode))
                    throw new RangeError("Invalid inverse mode");
                const t = {};
                for (const [n, a] of Object.entries(e.parameters))
                    Object.defineProperty(t, n, { value: Ae(a), enumerable: !0 });
                return { type: "vertex.move", ...e.inverseMode === void 0 ? {} : { inverseMode: e.inverseMode }, meshId: ke(e.meshId), vertex: tn(e.vertex), parameters: t, target: [Ae(e.target[0]), Ae(e.target[1])] };
            }, apply(e, t) {
                if (t.type !== "vertex.move")
                    throw new RangeError("Command type mismatch");
                {
                    if (t.target.length !== 2)
                        throw new RangeError("Expected two target coordinates");
                    for (const [n, a] of Object.entries(t.parameters)) {
                        const i = e.parameters.find(s => s.id === n);
                        if (!i || !Number.isFinite(a) || a < i.min || a > i.max)
                            throw new RangeError("Invalid pose parameter");
                    }
                    return Ed(e, t.parameters, t.meshId, t.vertex, t.target, t.inverseMode);
                }
            } }], hm = oe({ id: pe, name: pe, fadeIn: { type: "number", minimum: 0 }, fadeOut: { type: "number", minimum: 0 }, parameters: { type: "array", maxItems: 256, items: oe({ parameterId: pe, value: _t, blend: { enum: ["Add", "Multiply", "Overwrite"] } }) } }), um = ["put", "remove", "apply"].map(e => ({ type: `expression.${e}`, schema: oe({ type: { const: `expression.${e}` }, ...e === "put" ? { expression: hm } : { id: pe, ...e === "apply" ? { weight: { type: "number", minimum: 0, maximum: 1 } } : {} } }), parse(t) { return ge(t, e === "put" ? ["type", "expression"] : e === "apply" ? ["type", "id", "weight"] : ["type", "id"]), e === "put" ? { type: "expression.put", expression: structuredClone(t.expression) } : e === "apply" ? { type: "expression.apply", id: ke(t.id), weight: Ae(t.weight) } : { type: "expression.remove", id: ke(t.id) }; }, apply(t, n) {
            if (n.type !== "expression.put" && n.type !== "expression.remove" && n.type !== "expression.apply")
                throw new RangeError("Command mismatch");
            const a = t.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, i = a.expressions ?? [];
            if (n.type === "expression.put")
                return of(n.expression, t), { ...t, authoring: { ...a, expressions: [...i.filter(o => o.id !== n.expression.id), structuredClone(n.expression)] } };
            const s = i.find(o => o.id === n.id);
            if (!s)
                throw new RangeError("Missing expression");
            if (n.type === "expression.remove")
                return { ...t, authoring: { ...a, expressions: i.filter(o => o.id !== n.id) } };
            const l = y_(t, s, {}, n.weight);
            return { ...t, parameters: t.parameters.map(o => ({ ...o, defaultValue: l[o.id] })) };
        } })), fm = ["linear", "bezier", "stepped", "inverse-stepped"];
    function Zh(e, t, n = t) {
        if (!e || typeof e != "object" || Array.isArray(e) || n.some(a => !(a in e)) || Object.keys(e).some(a => !t.includes(a)))
            throw new RangeError("Unsupported motion3 fields");
        return e;
    }
    function Hi(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid motion3 number");
        return e;
    }
    function Md(e) {
        const t = Hi(e);
        if (t < 0 || t > 3600)
            throw new RangeError("Invalid motion fade");
        return t;
    }
    function cm(e, t, n) {
        const a = Zh(e, ["Version", "Meta", "Curves", "UserData", "FadeInTime", "FadeOutTime"], ["Version", "Meta", "Curves"]);
        if (a.Version !== 3)
            throw new RangeError("Motion3 version must be 3");
        const i = Zh(a.Meta, ["Duration", "Fps", "Loop", "AreBeziersRestricted", "CurveCount", "TotalSegmentCount", "TotalPointCount", "UserDataCount", "TotalUserDataSize"], ["Duration", "Fps", "Loop", "CurveCount", "TotalSegmentCount", "TotalPointCount"]);
        if (typeof i.Loop != "boolean" || Hi(i.Fps) < 1 || Hi(i.Fps) > 120 || i.AreBeziersRestricted !== void 0 && typeof i.AreBeziersRestricted != "boolean")
            throw new RangeError("Invalid motion3 metadata");
        const s = a.UserData ?? [];
        if (!Array.isArray(s) || s.length > 4096)
            throw new RangeError("Event budget");
        let l = 0, o = -1;
        const c = s.map(v => {
            const d = Zh(v, ["Time", "Value"]), g = Hi(d.Time);
            if (g < 0 || g > Hi(i.Duration) || g < o || typeof d.Value != "string")
                throw new RangeError("Invalid motion event");
            if (o = g, l += new TextEncoder().encode(d.Value).length, l > 65536)
                throw new RangeError("Event byte budget");
            return { time: g, value: d.Value };
        });
        if (i.UserDataCount !== void 0 && i.UserDataCount !== c.length || i.TotalUserDataSize !== void 0 && i.TotalUserDataSize !== l)
            throw new RangeError("Event inventory mismatch");
        if (!Array.isArray(a.Curves) || a.Curves.length > 256 || i.CurveCount !== a.Curves.length)
            throw new RangeError("Motion curve count");
        let u = 0, _ = 0;
        const p = a.Curves.map(v => {
            const d = Zh(v, ["Target", "Id", "Segments", "FadeInTime", "FadeOutTime"], ["Target", "Id", "Segments"]);
            if (d.Target !== "Parameter" || typeof d.Id != "string" || !d.Id || !Array.isArray(d.Segments) || d.Segments.length < 2 || d.Segments.length > 28674)
                throw new RangeError("Unsupported motion3 curve");
            const g = d.Segments.map(Hi);
            let k = 2;
            const y = (E, M) => ({ time: E, value: M, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }), j = [y(g[0], g[1])];
            for (_++; k < g.length;) {
                const E = g[k++];
                if (!Number.isInteger(E) || E < 0 || E > 3)
                    throw new RangeError("Unknown segment");
                const M = E === 1 ? 6 : 2;
                if (k + M > g.length)
                    throw new RangeError("Truncated motion segment");
                const R = j.at(-1), q = g[k + M - 2], S = g[k + M - 1], F = q - R.time;
                if (F <= 0)
                    throw new RangeError("Motion times must increase");
                R.interpolation = fm[E];
                const B = y(q, S);
                if (E === 1) {
                    const ne = (g[k] - R.time) / F, Y = (q - g[k + 2]) / F;
                    if (ne < 0 || ne > 1 || Y < 0 || Y > 1)
                        throw new RangeError("Bezier handles outside segment");
                    R.outHandle = [ne, g[k + 1] - R.value], B.inHandle = [Y, g[k + 3] - S];
                }
                if (j.push(B), u++, _ += E === 1 ? 3 : 1, k += M, j.length > 4096 || _ > 196608)
                    throw new RangeError("Motion point budget");
            }
            const b = E => {
                const M = Hi(E);
                if (M < -1 || M > 3600)
                    throw new RangeError("Invalid curve fade");
                return M;
            };
            return { parameterId: d.Id, keys: j, ...d.FadeInTime !== void 0 ? { fadeIn: b(d.FadeInTime) } : {}, ...d.FadeOutTime !== void 0 ? { fadeOut: b(d.FadeOutTime) } : {} };
        });
        if (i.TotalSegmentCount !== u || i.TotalPointCount !== _)
            throw new RangeError("Motion segment inventory mismatch");
        return { id: t, name: n, duration: Hi(i.Duration), fps: Hi(i.Fps), loop: i.Loop, curves: p, ...a.FadeInTime !== void 0 ? { fadeIn: Md(a.FadeInTime) } : {}, ...a.FadeOutTime !== void 0 ? { fadeOut: Md(a.FadeOutTime) } : {}, ...c.length ? { events: c } : {} };
    }
    const Ad = (e, t, n, a, i) => { const s = 1 - i; return s * s * s * e + 3 * s * s * i * t + 3 * s * i * i * n + i * i * i * a; };
    function dm(e, t) {
        if (t <= e[0].time)
            return e[0].value;
        if (t >= e.at(-1).time)
            return e.at(-1).value;
        let n = 0;
        for (; e[n + 1].time <= t;)
            n++;
        const a = e[n], i = e[n + 1], s = i.time - a.time;
        if (t === a.time || a.interpolation === "stepped")
            return a.value;
        if (a.interpolation === "inverse-stepped")
            return i.value;
        const l = (t - a.time) / s;
        if (a.interpolation === "linear")
            return a.value + (i.value - a.value) * l;
        let o = 0, c = 1;
        for (let u = 0; u < 40; u++) {
            const _ = (o + c) / 2;
            Ad(0, a.outHandle[0], 1 - i.inHandle[0], 1, _) < l ? o = _ : c = _;
        }
        return Ad(a.value, a.value + a.outHandle[1], i.value + i.inHandle[1], i.value, (o + c) / 2);
    }
    function _m(e, t, n) {
        if (!Number.isFinite(n))
            throw new RangeError("Invalid motion time");
        const a = e.authoring?.motions?.find(l => l.id === t);
        if (!a)
            throw new RangeError("Missing motion");
        const i = a.loop ? (n % a.duration + a.duration) % a.duration : Math.max(0, Math.min(a.duration, n)), s = Object.fromEntries(e.parameters.map(l => [l.id, l.defaultValue]));
        for (const l of a.curves) {
            const o = e.parameters.find(c => c.id === l.parameterId);
            s[o.id] = Math.max(o.min, Math.min(o.max, dm(l.keys, i)));
        }
        return s;
    }
    const pm = [{ type: "motion.import", schema: oe({ type: { const: "motion.import" }, motionId: pe, name: pe, data: { type: "object" } }), parse(e) { return ge(e, ["type", "motionId", "name", "data"]), { type: "motion.put", motion: cm(e.data, ke(e.motionId), ke(e.name)) }; }, apply(e, t) {
                if (t.type !== "motion.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, motions: [...n.motions?.filter(a => a.id !== t.motion.id) ?? [], _n(t.motion)] } };
                }
            } }, { type: "motion.remove", schema: oe({ type: { const: "motion.remove" }, motionId: pe }), parse(e) { return ge(e, ["type", "motionId"]), { type: "motion.remove", motionId: ke(e.motionId) }; }, apply(e, t) {
                if (t.type !== "motion.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.motions?.some(a => a.id === t.motionId))
                        throw new RangeError("Missing motion");
                    return { ...e, authoring: { ...n, motions: n.motions.filter(a => a.id !== t.motionId) } };
                }
            } }, { type: "motion.apply", schema: oe({ type: { const: "motion.apply" }, motionId: pe, time: _t }), parse(e) { return ge(e, ["type", "motionId", "time"]), { type: "motion.apply", motionId: ke(e.motionId), time: Ae(e.time) }; }, apply(e, t) {
                if (t.type !== "motion.apply")
                    throw new RangeError("Command type mismatch");
                {
                    const n = _m(e, t.motionId, t.time);
                    return { ...e, parameters: e.parameters.map(a => ({ ...a, defaultValue: n[a.id] })) };
                }
            } }, { type: "motion.put", schema: oe({ type: { const: "motion.put" }, motion: oe({ fadeIn: { type: "number", minimum: 0, maximum: 3600 }, fadeOut: { type: "number", minimum: 0, maximum: 3600 }, events: { type: "array", maxItems: 4096, items: oe({ time: { type: "number", minimum: 0 }, value: { type: "string" } }) }, id: pe, name: pe, fps: { type: "number", minimum: 1, maximum: 120 }, duration: { type: "number", exclusiveMinimum: 0, maximum: 3600 }, loop: { type: "boolean" }, curves: { type: "array", maxItems: 256, items: oe({ fadeIn: { type: "number", minimum: -1, maximum: 3600 }, fadeOut: { type: "number", minimum: -1, maximum: 3600 }, parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 4096, items: oe({ time: { type: "number", minimum: 0 }, value: _t, interpolation: { enum: ["linear", "stepped", "inverse-stepped", "bezier"] }, outHandle: Yc, inHandle: Yc }) } }, ["parameterId", "keys"]) } }, ["id", "name", "duration", "loop", "curves"]) }), parse(e) {
                ge(e, ["type", "motion"]), ge(e.motion, ["id", "name", "duration", "loop", "curves", "events", "fadeIn", "fadeOut", "fps"]);
                const t = e.motion;
                if (typeof t.loop != "boolean" || !Array.isArray(t.curves) || t.curves.length > 256)
                    throw new RangeError("Invalid motion");
                const n = i => {
                    if (!Array.isArray(i) || i.length !== 2)
                        throw new RangeError("Expected handle");
                    return [Ae(i[0]), Ae(i[1])];
                };
                let a;
                if (t.events !== void 0) {
                    if (!Array.isArray(t.events) || t.events.length > 4096)
                        throw new RangeError("Event budget");
                    a = t.events.map(i => {
                        if (ge(i, ["time", "value"]), typeof i.value != "string")
                            throw new RangeError("Invalid event value");
                        return { time: Ae(i.time), value: i.value };
                    });
                }
                return { type: "motion.put", motion: { ...t.fps !== void 0 ? { fps: Ae(t.fps) } : {}, ...t.fadeIn !== void 0 ? { fadeIn: Ae(t.fadeIn) } : {}, ...t.fadeOut !== void 0 ? { fadeOut: Ae(t.fadeOut) } : {}, ...a ? { events: a } : {}, id: ke(t.id), name: ke(t.name), duration: Ae(t.duration), loop: t.loop, curves: t.curves.map(i => {
                            if (ge(i, ["parameterId", "keys", "fadeIn", "fadeOut"]), !Array.isArray(i.keys) || i.keys.length > 4096)
                                throw new RangeError("Key budget");
                            return { ...i.fadeIn !== void 0 ? { fadeIn: Ae(i.fadeIn) } : {}, ...i.fadeOut !== void 0 ? { fadeOut: Ae(i.fadeOut) } : {}, parameterId: ke(i.parameterId), keys: i.keys.map(s => {
                                    if (ge(s, ["time", "value", "interpolation", "outHandle", "inHandle"]), !["linear", "stepped", "inverse-stepped", "bezier"].includes(String(s.interpolation)))
                                        throw new RangeError("Unknown interpolation");
                                    return { time: Ae(s.time), value: Ae(s.value), interpolation: s.interpolation, outHandle: n(s.outHandle), inHandle: n(s.inHandle) };
                                }) };
                        }) } };
            }, apply(e, t) {
                if (t.type !== "motion.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, motions: [...n.motions?.filter(a => a.id !== t.motion.id) ?? [], _n(t.motion)] } };
                }
            } }], mm = [{ type: "part.forms.remove", schema: oe({ type: { const: "part.forms.remove" }, partId: pe }), parse(e) { return ge(e, ["type", "partId"]), { type: "part.forms.remove", partId: ke(e.partId) }; }, apply(e, t) {
                if (t.type !== "part.forms.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.partForms?.some(a => a.partId === t.partId))
                        throw new RangeError("Missing part animation");
                    return { ...e, authoring: { ...n, partForms: n.partForms.filter(a => a.partId !== t.partId) } };
                }
            } }, { type: "part.forms", schema: oe({ type: { const: "part.forms" }, animation: oe({ partId: pe, axes: { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: oe({ opacity: { type: "number", minimum: 0, maximum: 1 }, multiply: Zo, screen: Zo }, ["opacity"]) } }) }), parse(e) {
                ge(e, ["type", "animation"]), ge(e.animation, ["partId", "axes", "forms"]);
                const t = e.animation;
                if (!Array.isArray(t.axes) || t.axes.length > 4 || !Array.isArray(t.forms) || t.forms.length > 256)
                    throw new RangeError("Part form budget");
                return { type: "part.forms", animation: { partId: ke(t.partId), axes: t.axes.map(n => {
                            if (ge(n, ["parameterId", "keys"]), !Array.isArray(n.keys) || n.keys.length > 32)
                                throw new RangeError("Axis budget");
                            return { parameterId: ke(n.parameterId), keys: n.keys.map(Ae) };
                        }), forms: t.forms.map(n => {
                            ge(n, ["opacity", "multiply", "screen"]);
                            const a = i => {
                                if (!Array.isArray(i) || i.length !== 3)
                                    throw new RangeError("Expected RGB");
                                return [Ae(i[0]), Ae(i[1]), Ae(i[2])];
                            };
                            return { opacity: Ae(n.opacity), ...n.multiply !== void 0 ? { multiply: a(n.multiply) } : {}, ...n.screen !== void 0 ? { screen: a(n.screen) } : {} };
                        }) } };
            }, apply(e, t) {
                if (t.type !== "part.forms")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n)
                        throw new RangeError("Missing parts");
                    return { ...e, authoring: { ...n, partForms: [...n.partForms?.filter(a => a.partId !== t.animation.partId) ?? [], _n(t.animation)] } };
                }
            } }, { type: "mask.remove", schema: oe({ type: { const: "mask.remove" }, meshId: pe }), parse(e) { return ge(e, ["type", "meshId"]), { type: "mask.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "mask.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.masks?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing mask");
                    return { ...e, authoring: { ...n, masks: n.masks.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "mask.put", schema: oe({ type: { const: "mask.put" }, mask: oe({ meshId: pe, maskedBy: { type: "array", maxItems: 64, items: pe }, invert: { type: "boolean" }, culling: { type: "boolean" } }) }), parse(e) {
                ge(e, ["type", "mask"]), ge(e.mask, ["meshId", "maskedBy", "invert", "culling"]);
                const t = e.mask;
                if (!Array.isArray(t.maskedBy) || t.maskedBy.length > 64 || typeof t.invert != "boolean" || typeof t.culling != "boolean")
                    throw new RangeError("Invalid mask");
                return { type: "mask.put", mask: { meshId: ke(t.meshId), maskedBy: t.maskedBy.map(ke), invert: t.invert, culling: t.culling } };
            }, apply(e, t) {
                if (t.type !== "mask.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, masks: [...n.masks?.filter(a => a.meshId !== t.mask.meshId) ?? [], _n(t.mask)] } };
                }
            } }, { type: "appearance.forms.remove", schema: oe({ type: { const: "appearance.forms.remove" }, meshId: pe }), parse(e) { return ge(e, ["type", "meshId"]), { type: "appearance.forms.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "appearance.forms.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.appearanceForms?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing appearance animation");
                    return { ...e, authoring: { ...n, appearanceForms: n.appearanceForms.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "appearance.forms", schema: oe({ type: { const: "appearance.forms" }, animation: oe({ meshId: pe, axes: { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: oe({ opacity: { type: "number", minimum: 0, maximum: 1 }, drawOrder: { type: "number", minimum: -1e6, maximum: 1e6 }, multiply: Zo, screen: Zo }) } }) }), parse(e) {
                ge(e, ["type", "animation"]), ge(e.animation, ["meshId", "axes", "forms"]);
                const t = e.animation;
                if (!Array.isArray(t.axes) || t.axes.length > 4 || !Array.isArray(t.forms) || t.forms.length > 256)
                    throw new RangeError("Appearance form budget");
                const n = a => {
                    if (!Array.isArray(a) || a.length !== 3)
                        throw new RangeError("Expected RGB");
                    return [Ae(a[0]), Ae(a[1]), Ae(a[2])];
                };
                return { type: "appearance.forms", animation: { meshId: ke(t.meshId), axes: t.axes.map(a => {
                            if (ge(a, ["parameterId", "keys"]), !Array.isArray(a.keys) || a.keys.length > 32)
                                throw new RangeError("Axis key budget");
                            return { parameterId: ke(a.parameterId), keys: a.keys.map(Ae) };
                        }), forms: t.forms.map(a => (ge(a, ["opacity", "drawOrder", "multiply", "screen"]), { opacity: Ae(a.opacity), drawOrder: Ae(a.drawOrder), multiply: n(a.multiply), screen: n(a.screen) })) } };
            }, apply(e, t) {
                if (t.type !== "appearance.forms")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, appearanceForms: [...n.appearanceForms?.filter(a => a.meshId !== t.animation.meshId) ?? [], _n(t.animation)] } };
                }
            } }, { type: "part.remove", schema: oe({ type: { const: "part.remove" }, partId: pe }), parse(e) { return ge(e, ["type", "partId"]), { type: "part.remove", partId: ke(e.partId) }; }, apply(e, t) {
                if (t.type !== "part.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.parts?.some(a => a.id === t.partId))
                        throw new RangeError("Missing part");
                    return { ...e, authoring: { ...n, parts: n.parts.filter(a => a.id !== t.partId) } };
                }
            } }, { type: "appearance.remove", schema: oe({ type: { const: "appearance.remove" }, meshId: pe }), parse(e) { return ge(e, ["type", "meshId"]), { type: "appearance.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "appearance.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.appearances?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing appearance");
                    return { ...e, authoring: { ...n, appearances: n.appearances.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "part.put", schema: oe({ type: { const: "part.put" }, part: oe({ id: pe, name: pe, parentId: uo, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 }, offscreen: { type: "boolean" }, composite: oe({ color: { enum: Nc }, alpha: { enum: zc }, maskedBy: { type: "array", items: pe, maxItems: 64 }, invertMask: { type: "boolean" } }, ["color", "alpha"]) }, ["id", "name", "parentId", "visible", "opacity"]) }), parse(e) {
                if (ge(e, ["type", "part"]), ge(e.part, ["id", "name", "parentId", "visible", "opacity", "offscreen", "composite"]), e.part.offscreen !== void 0 && typeof e.part.offscreen != "boolean")
                    throw new RangeError("Invalid offscreen");
                const t = e.part;
                if (typeof t.visible != "boolean")
                    throw new RangeError("Expected visibility");
                return { type: "part.put", part: { ...t.offscreen === void 0 ? {} : { offscreen: t.offscreen }, ...t.composite === void 0 ? {} : { composite: structuredClone(t.composite) }, id: ke(t.id), name: ke(t.name), parentId: t.parentId === null ? null : ke(t.parentId), visible: t.visible, opacity: Ae(t.opacity) } };
            }, apply(e, t) {
                if (t.type !== "part.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, parts: [...n.parts?.filter(a => a.id !== t.part.id) ?? [], _n(t.part)] } };
                }
            } }, { type: "appearance.put", schema: oe({ type: { const: "appearance.put" }, appearance: oe({ meshId: pe, partId: uo, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 }, drawOrder: { type: "number", minimum: -1e6, maximum: 1e6 }, multiply: Zo, screen: Zo, blend: { enum: ["normal", "additive", "multiplicative"] } }) }), parse(e) {
                ge(e, ["type", "appearance"]), ge(e.appearance, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]);
                const t = e.appearance, n = a => {
                    if (!Array.isArray(a) || a.length !== 3)
                        throw new RangeError("Expected RGB");
                    return [Ae(a[0]), Ae(a[1]), Ae(a[2])];
                };
                if (typeof t.visible != "boolean" || !["normal", "additive", "multiplicative"].includes(String(t.blend)))
                    throw new RangeError("Invalid appearance");
                return { type: "appearance.put", appearance: { meshId: ke(t.meshId), partId: t.partId === null ? null : ke(t.partId), visible: t.visible, opacity: Ae(t.opacity), drawOrder: Ae(t.drawOrder), multiply: n(t.multiply), screen: n(t.screen), blend: t.blend } };
            }, apply(e, t) {
                if (t.type !== "appearance.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, appearances: [...n.appearances?.filter(a => a.meshId !== t.appearance.meshId) ?? [], _n(t.appearance)] } };
                }
            } }];
    function vm(e, t = {}) {
        const n = Mf(e, t);
        if (!e.authoring?.nativeCascade || e.authoring.skeletonEnabled === !1)
            return n;
        const a = Object.fromEntries(e.parameters.map(p => [p.id, p.defaultValue])), i = Jo(e, a), s = { ...a, ...t }, l = Jo(e, s), o = Cl(i, a).worlds, c = Cl(l, s).worlds, u = new Map, _ = p => {
            const v = u.get(p);
            if (v)
                return v;
            const d = e.authoring.bones.find(E => E.id === p), g = `DeformSkel_${d.id.replace(/[^\p{L}\p{N}_]/gu, "")}`, k = (d.role ?? "").toUpperCase(), y = ["UPPER_BODY", "LOWER_BODY"].includes(k) ? c.has("DeformSkelTorso") ? "DeformSkelTorso" : void 0 : c.has(g) ? g : ["THIGH", "SHIN", "FOOT", "LEG", "CALF"].includes(k) && c.has("DeformLegs") ? "DeformLegs" : void 0, j = d.deformerId ?? y;
            let b;
            if (j) {
                const E = o.get(j), M = c.get(j);
                if (!E || !M)
                    throw new RangeError("Missing bone native frame");
                b = R => {
                    const q = E.inverse?.(R[0], -R[1], [R[0], -R[1]]);
                    if (!q?.converged || q.residual > .001)
                        throw new RangeError("Cannot invert bone rest frame");
                    const S = M.apply(...q.local);
                    return [S[0], -S[1]];
                };
            }
            else {
                const E = d.parentId ? _(d.parentId) : R => R, M = (s[d.parameterId] ?? 0) * d.direction * Math.PI / 180;
                b = R => { const q = R[0] - d.head[0], S = R[1] - d.head[1]; return E([d.head[0] + Math.cos(M) * q - Math.sin(M) * S, d.head[1] + Math.sin(M) * q + Math.cos(M) * S]); };
            }
            return u.set(p, b), b;
        };
        return n.map(p => { const v = e.authoring.bones.find(g => g.id === p.id), d = _(v.id); return { ...p, head: d(v.head), tail: d(v.tail) }; });
    }
    function Rd(e, t, n = 3) {
        if (!Number.isInteger(n) || n < 1 || n > 128)
            throw new RangeError("Invalid IK chain length");
        const a = [], i = new Set;
        let s = e.find(l => l.id === t);
        for (; s && a.length < n;) {
            if (i.has(s.id))
                throw new RangeError("Cyclic IK ancestry");
            i.add(s.id), a.push(s);
            const l = e.find(o => o.id === s.parentId);
            if (l && ["UPPER_BODY", "LOWER_BODY", "ROOT", "ANCHOR"].includes((l.role ?? "").toUpperCase()))
                break;
            s = l;
        }
        return a;
    }
    function jd(e) { let t = e % 360; return t > 180 && (t -= 360), t <= -180 && (t += 360), t; }
    function Cd(e, t, n, a, i, s, l = []) {
        const o = e.length / 2 - 1;
        if (!Number.isInteger(o) || o < 1 || n.length !== o || a.length !== o || !Number.isInteger(i) || i < 1 || !Number.isFinite(s) || s < 0 || l.length !== 0 && l.length !== o || [...e, ...t, ...n, ...a, ...l].some(v => !Number.isFinite(v)) || n.some((v, d) => v > a[d]))
            throw new RangeError("Invalid constrained CCD input");
        const c = e.length / 2 - 1, u = [...e], _ = Array(c).fill(0), p = (v, d) => {
            const g = Math.min(n[v], a[v]), k = Math.max(n[v], a[v]), y = Math.max(g, Math.min(k, _[v] + d)), j = y - _[v];
            if (Math.abs(j) < 1e-9)
                return;
            _[v] = y;
            const b = j * Math.PI / 180, E = Math.cos(b), M = Math.sin(b), R = u[v * 2], q = u[v * 2 + 1];
            for (let S = v + 1; S <= c; S++) {
                const F = u[S * 2] - R, B = u[S * 2 + 1] - q;
                u[S * 2] = R + E * F - M * B, u[S * 2 + 1] = q + M * F + E * B;
            }
        };
        for (let v = 0; v < c; v++)
            Number.isFinite(l[v]) && Math.abs(l[v]) > 1e-9 && p(v, l[v]);
        for (let v = 0; v < i; v++) {
            for (let d = c - 1; d >= 0; d--) {
                const g = u[c * 2] - u[d * 2], k = u[c * 2 + 1] - u[d * 2 + 1], y = t[0] - u[d * 2], j = t[1] - u[d * 2 + 1];
                Math.hypot(g, k) < 1e-9 || Math.hypot(y, j) < 1e-9 || p(d, jd((Math.atan2(j, y) - Math.atan2(k, g)) * 180 / Math.PI));
            }
            if (Math.hypot(u[c * 2] - t[0], u[c * 2 + 1] - t[1]) < s)
                break;
        }
        return _;
    }
    function gm(e) {
        if (St(e), e.authoring?.skeletonEnabled === !1)
            return e;
        const t = e.authoring?.bones ?? [], n = [], a = l => {
            if (n.some(c => c.id === l))
                return;
            const o = t.find(c => c.id === l);
            o.parentId && a(o.parentId), n.push(o);
        };
        t.forEach(l => a(l.id));
        const i = n.filter(l => l.ikTarget?.enabled);
        let s = e;
        for (let l = 0; l < 8; l++) {
            let o = !0;
            for (const c of i) {
                const u = c.ikTarget, _ = c.ik ?? { chainLength: 3, iterations: 32, tolerance: .001, bendDirection: 0 }, p = Object.fromEntries(s.parameters.map(R => [R.id, R.defaultValue])), v = vm(s, p), d = v.find(R => R.id === c.id);
                if (Math.hypot(d.tail[0] - u.x, d.tail[1] - u.y) <= _.tolerance)
                    continue;
                o = !1;
                const g = Rd(t, c.id, _.chainLength).reverse(), k = g.map(R => v.find(q => q.id === R.id)), y = k.flatMap(R => [...R.head]);
                y.push(...d.tail);
                const j = [], b = [], E = g.map(() => 0);
                g.forEach((R, q) => {
                    const S = s.parameters.find(ne => ne.id === R.parameterId), F = (S.min - p[S.id]) * R.direction, B = (S.max - p[S.id]) * R.direction;
                    if (j[q] = Math.min(F, B), b[q] = Math.max(F, B), q > 0 && _.bendDirection) {
                        const ne = k[q], Y = k[q - 1], ce = jd((Math.atan2(ne.tail[1] - ne.head[1], ne.tail[0] - ne.head[0]) - Math.atan2(Y.tail[1] - Y.head[1], Y.tail[0] - Y.head[0])) * 180 / Math.PI), Q = _.bendDirection;
                        j[q] = Math.max(j[q], (Q > 0 ? 0 : -180) - ce), b[q] = Math.min(b[q], (Q > 0 ? 180 : 0) - ce), j[q] > b[q] && (j[q] = 0, b[q] = 0), Math.abs(ce) < .01 && (E[q] = Q, E[0] = -Q * .5);
                    }
                });
                const M = Cd(y, [u.x, u.y], j, b, _.iterations, _.tolerance, E);
                g.forEach((R, q) => { const S = s.parameters.find(F => F.id === R.parameterId); p[S.id] = Math.max(S.min, Math.min(S.max, p[S.id] + M[q] / R.direction)); }), s = { ...s, parameters: s.parameters.map(R => ({ ...R, defaultValue: p[R.id] })) };
            }
            if (o)
                break;
        }
        return s;
    }
    function wm(e, t, n) {
        if (St(e), !t.length || t.length > 256 || new Set(t).size !== t.length || n.length > 4)
            throw new RangeError("Invalid rig bake selection");
        const a = new Set(t), i = fr(n);
        if (i.cellCount > 256 || i.axes.some(u => u.keys.length > 32))
            throw new RangeError("Bake keyform budget");
        for (const u of i.axes) {
            const _ = e.parameters.find(p => p.id === u.parameterId);
            if (!_ || u.keys.some(p => p < _.min || p > _.max))
                throw new RangeError("Invalid bake axis range");
        }
        const s = t.map(u => {
            const _ = e.meshes.find(p => p.id === u);
            if (!_)
                throw new RangeError("Missing bake mesh");
            return _;
        }), l = u => {
            if (!i.axes.some(_ => _.parameterId === u))
                throw new RangeError(`Missing dependent bake axis: ${u}`);
        };
        for (const u of s) {
            for (const d of u.grid.axes) {
                const g = i.axes.find(k => k.parameterId === d.parameterId);
                if (!g || Array.from(d.keys).some(k => !Array.from(g.keys).includes(k)))
                    throw new RangeError("Bake must preserve every existing key");
            }
            let _ = u.parentId;
            for (; _ !== null;) {
                const d = e.rotations.find(g => g.id === _);
                d.angleParameterId !== null && l(d.angleParameterId), _ = d.parentId;
            }
            const p = e.authoring?.skins?.find(d => d.meshId === u.id), v = new Set([...p?.vertices.flatMap(d => d.map(g => g.boneId)) ?? [], ...e.authoring?.bones.filter(d => d.drawableIds.includes(u.id)).map(d => d.id) ?? []]);
            for (const d of v) {
                let g = e.authoring.bones.find(k => k.id === d);
                for (; g;)
                    l(g.parameterId), g = e.authoring.bones.find(k => k.id === g.parentId);
            }
        }
        if (s.reduce((u, _) => u + _.forms[0].length, 0) * i.cellCount > 4e6 || e.meshes.reduce((u, _) => u + _.forms[0].length, 0) * i.cellCount > 8e6)
            throw new RangeError("Rig bake work budget");
        const o = new Map(t.map(u => [u, []]));
        for (let u = 0; u < i.cellCount; u++) {
            let _ = u;
            const p = Object.fromEntries(e.parameters.map(d => [d.id, d.defaultValue]));
            for (const d of i.axes)
                p[d.parameterId] = d.keys[_ % d.keys.length], _ = Math.floor(_ / d.keys.length);
            const v = ti(e, p);
            for (const d of t) {
                const g = v.find(k => k.id === d);
                if (!g)
                    throw new RangeError("Bake pose hides a selected mesh");
                o.get(d).push(Float32Array.from(g.positions));
            }
        }
        const c = { ...e, meshes: e.meshes.map(u => a.has(u.id) ? { ...u, parentId: null, grid: i, forms: o.get(u.id) } : u), ...e.authoring ? { authoring: { ...e.authoring, bones: e.authoring.bones.map(u => ({ ...u, drawableIds: u.drawableIds.filter(_ => !a.has(_)) })), ...e.authoring.skins ? { skins: e.authoring.skins.filter(u => !a.has(u.meshId)) } : {} } } : {} };
        return St(c), c;
    }
    function Nd(e, t) {
        const n = e.authoring, a = n?.skins?.find(o => o.meshId === t.meshId), i = e.meshes.find(o => o.id === t.meshId);
        if (!n || !a || !i)
            throw new RangeError("Missing skin");
        let s = a.vertices.map(o => o.map(c => ({ ...c })));
        const l = o => {
            if (!Number.isSafeInteger(o) || o < 0 || o >= s.length)
                throw new RangeError("Invalid weight vertex");
        };
        if (t.type === "skin.weights") {
            if (!t.edits.length || t.edits.length > 65536 || new Set(t.edits.map(o => o.vertex)).size !== t.edits.length)
                throw new RangeError("Invalid weight edits");
            for (const o of t.edits)
                l(o.vertex), s[o.vertex] = o.weights.map(c => ({ ...c }));
        }
        else {
            if (!t.vertices.length || t.vertices.length > 65536 || new Set(t.vertices).size !== t.vertices.length || !Number.isInteger(t.iterations) || t.iterations < 1 || t.iterations > 50 || !Number.isFinite(t.strength) || t.strength < 0 || t.strength > 1 || s.length * t.iterations > 1e6)
                throw new RangeError("Invalid smoothing budget");
            t.vertices.forEach(l);
            const o = Array.from({ length: s.length }, () => new Set);
            for (let u = 0; u < i.indices.length; u += 3) {
                const _ = Array.from(i.indices.slice(u, u + 3));
                for (const p of _)
                    for (const v of _)
                        p !== v && o[p].add(v);
            }
            const c = u => {
                const _ = [...u].filter(([, d]) => d > 0).sort((d, g) => g[1] - d[1] || d[0].localeCompare(g[0]));
                let p = _.slice(0, 4);
                if (a.mode === "joint-angle" && _.length) {
                    const d = _[0], g = n.bones.find(y => y.id === d[0]).parentId, k = _.slice(1).find(([y]) => y === g || n.bones.find(j => j.id === y).parentId === d[0]);
                    p = k ? [d, k] : [d], k && g === k[0] && p.reverse();
                }
                const v = p.reduce((d, [, g]) => d + g, 0);
                return p.map(([d, g]) => ({ boneId: d, weight: g / v }));
            };
            for (let u = 0; u < t.iterations; u++) {
                const _ = s;
                s = _.slice();
                for (const p of t.vertices) {
                    const v = o[p];
                    if (!v.size)
                        continue;
                    const d = new Map;
                    for (const g of _[p])
                        d.set(g.boneId, g.weight * (1 - t.strength));
                    for (const g of v)
                        for (const k of _[g])
                            d.set(k.boneId, (d.get(k.boneId) ?? 0) + k.weight * t.strength / v.size);
                    s[p] = c(d);
                }
            }
        }
        return { ...e, authoring: { ...n, skins: n.skins.map(o => o === a ? { ...a, vertices: s } : o) } };
    }
    const zd = e => { const t = Math.max(1e-9, Math.hypot(e.tailX - e.headX, e.tailY - e.headY)); return [(e.tailX - e.headX) / t, (e.tailY - e.headY) / t]; };
    function ym(e, t, n = new Uint16Array) {
        if (!t.length)
            return [];
        const a = g => {
            const k = t[g], y = t[k.parent], j = zd(k);
            if (!y)
                return j;
            const b = zd(y), E = b[0] + j[0], M = b[1] + j[1], R = Math.hypot(E, M);
            return R < 1e-6 ? j : [E / R, M / R];
        }, i = (g, k, y) => { const j = t[y], b = a(y); return (g - j.headX) * b[0] + (k - j.headY) * b[1]; }, s = t.map((g, k) => t.map((y, j) => y.parent === k ? j : -1).filter(y => y >= 0)), l = (g, k) => {
            let y = 0, j = 1 / 0;
            for (let b = 0; b < t.length; b++) {
                const E = t[b], M = E.tailX - E.headX, R = E.tailY - E.headY, q = M * M + R * R, S = q > 1e-12 ? Math.min(1, Math.max(0, ((g - E.headX) * M + (k - E.headY) * R) / q)) : 0, F = Math.hypot(g - E.headX - S * M, k - E.headY - S * R);
                F < j && (y = b, j = F);
            }
            return y;
        }, o = [];
        for (let g = 0; g < e.length; g += 2) {
            const k = e[g], y = e[g + 1], j = l(k, y);
            let b, E = 1 / 0;
            const M = (q, S) => {
                const F = t[S].blend;
                if (F <= 0)
                    return;
                const B = i(k, y, S);
                if (!(S === j ? B < F : B > -F) || Math.abs(B) >= E)
                    return;
                E = Math.abs(B);
                const ne = Math.min(1, Math.max(0, (B + F) / (2 * F))), Y = Math.fround(ne * ne * (3 - 2 * ne));
                b = Y <= 0 ? { from: q, to: q, weight: 0 } : Y >= 1 ? { from: S, to: S, weight: 0 } : { from: q, to: S, weight: Y };
            }, R = t[j].parent;
            R >= 0 && M(R, j);
            for (const q of s[j])
                M(j, q);
            o.push(b ?? { from: j, to: j, weight: 0 });
        }
        if (!n.length)
            return o;
        const c = Array.from({ length: o.length }, () => new Map), u = (g, k) => {
            if (g === k)
                return;
            const y = Math.hypot(Math.fround(e[g * 2] - e[k * 2]), Math.fround(e[g * 2 + 1] - e[k * 2 + 1]));
            c[g].set(k, Math.min(c[g].get(k) ?? 1 / 0, y)), c[k].set(g, Math.min(c[k].get(g) ?? 1 / 0, y));
        };
        for (let g = 0; g < n.length; g += 3) {
            const k = n[g], y = n[g + 1], j = n[g + 2];
            u(k, y), u(y, j), u(j, k);
        }
        const _ = g => {
            const k = new Float64Array(o.length).fill(1 / 0), y = [], j = E => {
                let M = y.length;
                for (y.push(E); M > 0;) {
                    const R = M - 1 >> 1;
                    if (y[R][0] <= E[0])
                        break;
                    y[M] = y[R], M = R;
                }
                y[M] = E;
            }, b = () => {
                const E = y[0], M = y.pop();
                if (y.length) {
                    let R = 0;
                    for (; R * 2 + 1 < y.length;) {
                        let q = R * 2 + 1;
                        if (q + 1 < y.length && y[q + 1][0] < y[q][0] && q++, y[q][0] >= M[0])
                            break;
                        y[R] = y[q], R = q;
                    }
                    y[R] = M;
                }
                return E;
            };
            for (const E of g)
                k[E] = 0, j([0, E]);
            for (; y.length;) {
                const [E, M] = b();
                if (!(E > k[M]))
                    for (const [R, q] of c[M]) {
                        const S = E + q;
                        S < k[R] && (k[R] = S, j([S, R]));
                    }
            }
            return k;
        }, p = o.slice(), v = g => g.from === g.to || g.weight <= 0, d = g => { const k = Math.max(0, Math.min(1, g)); return k * k * (3 - 2 * k); };
        for (let g = 0; g < t.length; g++) {
            const k = t[g], y = k.parent, j = k.blend;
            if (y < 0 || j <= 0)
                continue;
            const b = a(g), E = p.map((F, B) => i(e[B * 2], e[B * 2 + 1], g)), M = p.flatMap((F, B) => F.from === y && v(F) && E[B] <= -j ? [B] : []), R = p.flatMap((F, B) => F.from === g && v(F) && E[B] >= j ? [B] : []);
            if (!M.length || !R.length)
                continue;
            const q = _(M), S = _(R);
            for (let F = 0; F < p.length; F++) {
                const B = p[F], ne = E[F];
                if (![y, g].includes(B.from) || ![y, g].includes(B.to) || Math.abs(ne) >= j || !Number.isFinite(q[F] + S[F]) || q[F] + S[F] <= 1e-9)
                    continue;
                const Y = e[F * 2] - k.headX, ce = e[F * 2 + 1] - k.headY, Q = Math.abs(-Y * b[1] + ce * b[0]), he = B.from === g ? 1 : v(B) ? 0 : B.weight, ve = q[F] / (q[F] + S[F]), J = Math.fround(Math.max(0, Math.min(1, he + (ve - he) * d(Q / j) * Math.max(0, Math.min(1, 1 - (ne / j) ** 2)))));
                o[F] = J <= 0 ? { from: y, to: y, weight: 0 } : J >= 1 ? { from: g, to: g, weight: 0 } : { from: y, to: g, weight: J };
            }
        }
        return o;
    }
    const Od = e => { let t = e % 360; return t > 180 && (t -= 360), t <= -180 && (t += 360), t; }, Qh = (e, t) => Math.atan2(t, e) * 180 / Math.PI;
    function km(e, t, n, a, i, s, l) {
        const o = i - e, c = s - t, u = Math.hypot(o, c);
        if (u < 1e-9)
            return [e + n, t];
        const _ = o / u, p = c / u, v = Math.max(Math.abs(n - a) + 1e-6, Math.min(n + a - 1e-6, u)), d = (n * n - a * a + v * v) / (2 * v), g = Math.sqrt(Math.max(0, n * n - d * d));
        return [e + _ * d - p * g * l, t + p * d + _ * g * l];
    }
    function Tf(e, t) {
        const n = new Map;
        for (const [a, i] of Object.entries(t)) {
            const s = e.authoring?.bones.find(o => o.id === a), l = e.parameters.find(o => o.id === s?.parameterId);
            if (!s || !l || !Number.isFinite(i) || i < l.min || i > l.max)
                throw new RangeError("Invalid bone pose value");
            if (n.has(l.id) && n.get(l.id) !== i)
                throw new RangeError("Conflicting shared pose parameter");
            n.set(l.id, i);
        }
        return { ...e, parameters: e.parameters.map(a => n.has(a.id) ? { ...a, defaultValue: n.get(a.id) } : a) };
    }
    function $m(e, t, n, a, i) {
        St(e);
        const s = e.authoring, l = s?.chains?.find(R => R.id === t);
        if (!s || !l || n.length !== 2 || !n.every(Number.isFinite) || !Number.isInteger(a) || a < 1 || a > 128 || !Number.isFinite(i) || i < 1e-8 || i > 1)
            throw new RangeError("Invalid IK request");
        const o = s.bones.find(R => R.id === l.boneIds.at(-1))?.ik;
        o && (a = o.iterations, i = o.tolerance);
        const c = new Set(Rd(s.bones, l.boneIds.at(-1), Math.min(l.boneIds.length, o?.chainLength ?? l.boneIds.length)).map(R => R.id)), u = l.boneIds.filter(R => c.has(R)).map(R => s.bones.find(q => q.id === R)), _ = Object.fromEntries(e.parameters.map(R => [R.id, R.defaultValue])), p = (R, q) => { const S = u[R], F = e.parameters.find(B => B.id === S.parameterId); _[F.id] = Math.min(F.max, Math.max(F.min, q / S.direction)); };
        if (u.length === 2) {
            const R = u[0], q = u[1], S = Ef(e, _), F = ho(uf(R.parentId === null ? lo : S.get(R.parentId)), ...n), [B, ne] = R.head, Y = km(B, ne, Math.hypot(R.tail[0] - B, R.tail[1] - ne), Math.hypot(q.tail[0] - q.head[0], q.tail[1] - q.head[1]), ...F, o?.bendDirection ? -o.bendDirection : l.bend);
            p(0, Od(Qh(Y[0] - B, Y[1] - ne) - Qh(R.tail[0] - B, R.tail[1] - ne))), p(1, Od(Qh(F[0] - Y[0], F[1] - Y[1]) - Qh(q.tail[0] - q.head[0], q.tail[1] - q.head[1]) - _[R.parameterId] * R.direction));
        }
        let v = { ..._ }, d = 1 / 0;
        const g = () => { const R = Mf(e, _).find(S => S.id === u.at(-1).id).tail, q = Math.hypot(R[0] - n[0], R[1] - n[1]); q < d && (d = q, v = { ..._ }); };
        g();
        const k = Mf(e, _), y = u.map(R => k.find(q => q.id === R.id)), j = y.flatMap(R => [...R.head]);
        j.push(...y.at(-1).tail);
        const b = u.map(R => { const q = e.parameters.find(S => S.id === R.parameterId); return Math.min((q.min - _[q.id]) * R.direction, (q.max - _[q.id]) * R.direction); }), E = u.map(R => { const q = e.parameters.find(S => S.id === R.parameterId); return Math.max((q.min - _[q.id]) * R.direction, (q.max - _[q.id]) * R.direction); }), M = Cd(j, n, b, E, a, i);
        return u.forEach((R, q) => { _[R.parameterId] = _[R.parameterId] + M[q] / R.direction; }), g(), { ...e, parameters: e.parameters.map(R => ({ ...R, defaultValue: v[R.id] })) };
    }
    function Ha(e, t) {
        const n = e.authoring;
        if (!n)
            throw new RangeError("No skeleton authoring data");
        const a = (i, s) => {
            if (!i.some(s))
                throw new RangeError("Missing skeleton item");
            return i.filter(l => !s(l));
        };
        switch (t.type) {
            case "skin.auto": {
                const i = n.chains?.find(_ => _.id === t.chainId), s = e.meshes.find(_ => _.id === t.meshId);
                if (!i || !s || !Number.isFinite(t.blendWidth) || t.blendWidth <= 0 || t.blendWidth > 2)
                    throw new RangeError("Invalid automatic skin request");
                if (s.parentId !== null)
                    throw new RangeError("Automatic skin requires root mesh coordinates");
                const l = i.boneIds.map(_ => n.bones.find(p => p.id === _));
                if (s.forms[0].length / 2 * l.length > 1e6)
                    throw new RangeError("Automatic skin work budget");
                const o = sa(s.grid, s.forms, Object.fromEntries(e.parameters.map(_ => [_.id, _.defaultValue])));
                if (!o)
                    throw new RangeError("Automatic skin requires visible default keyform");
                const u = ym(o, l.map(_ => ({ parent: i.boneIds.indexOf(_.parentId ?? ""), headX: _.head[0], headY: _.head[1], tailX: _.tail[0], tailY: _.tail[1], blend: t.blendWidth })), s.indices).map(_ => _.from === _.to || _.weight <= 0 ? [{ boneId: l[_.from].id, weight: 1 }] : _.weight >= 1 ? [{ boneId: l[_.to].id, weight: 1 }] : [{ boneId: l[_.from].id, weight: 1 - _.weight }, { boneId: l[_.to].id, weight: _.weight }]);
                return { ...e, authoring: { ...n, bones: n.bones.map(_ => ({ ..._, drawableIds: _.drawableIds.filter(p => p !== s.id) })), skins: [...n.skins?.filter(_ => _.meshId !== s.id) ?? [], { meshId: s.id, mode: "joint-angle", vertices: u }] } };
            }
            case "pose.bake": {
                if (!t.meshIds.length || t.meshIds.length > 256 || new Set(t.meshIds).size !== t.meshIds.length)
                    throw new RangeError("Invalid bake mesh selection");
                for (const [o, c] of Object.entries(t.parameters)) {
                    const u = e.parameters.find(_ => _.id === o);
                    if (!u || !Number.isFinite(c) || c < u.min || c > u.max)
                        throw new RangeError("Invalid bake parameter");
                }
                const i = ti(e, t.parameters), s = new Set(t.meshIds), l = e.meshes.map(o => {
                    if (!s.has(o.id))
                        return o;
                    if (o.forms.length !== 1 || o.grid.axes.length || !cn(o.grid, {}))
                        throw new RangeError("Bake requires a static one-form mesh");
                    const c = i.find(u => u.id === o.id);
                    if (!c)
                        throw new RangeError("Cannot bake hidden mesh");
                    return { ...o, parentId: null, forms: [Float32Array.from(c.positions)] };
                });
                if (t.meshIds.some(o => !e.meshes.some(c => c.id === o)))
                    throw new RangeError("Missing bake mesh");
                return { ...e, meshes: l, authoring: { ...n, bones: n.bones.map(o => ({ ...o, drawableIds: o.drawableIds.filter(c => !s.has(c)) })), ...n.skins ? { skins: n.skins.filter(o => !s.has(o.meshId)) } : {} } };
            }
            case "chain.put": return { ...e, authoring: { ...n, chains: [...n.chains?.filter(i => i.id !== t.chain.id) ?? [], structuredClone(t.chain)] } };
            case "chain.remove": return { ...e, authoring: { ...n, chains: a(n.chains ?? [], i => i.id === t.chainId) } };
            case "skin.put": return { ...e, authoring: { ...n, skins: [...n.skins?.filter(i => i.meshId !== t.skin.meshId) ?? [], structuredClone(t.skin)] } };
            case "skin.remove": return { ...e, authoring: { ...n, skins: a(n.skins ?? [], i => i.meshId === t.meshId) } };
            case "pose.put": return { ...e, authoring: { ...n, poses: [...n.poses?.filter(i => i.id !== t.pose.id) ?? [], structuredClone(t.pose)] } };
            case "pose.remove": return { ...e, authoring: { ...n, poses: a(n.poses ?? [], i => i.id === t.poseId) } };
            case "pose.apply": {
                const i = n.poses?.find(s => s.id === t.poseId);
                if (!i)
                    throw new RangeError("Missing pose");
                return Tf(e, i.values);
            }
            case "pose.values": return Tf(e, t.values);
            case "pose.reset": return Tf(e, Object.fromEntries(n.bones.map(i => [i.id, 0])));
            case "skeleton.ik": return $m(e, t.chainId, t.target, t.iterations, t.tolerance);
        }
    }
    const xm = [{ type: "skeleton.targets.solve", schema: oe({ type: { const: "skeleton.targets.solve" } }), parse(e) { return ge(e, ["type"]), { type: "skeleton.targets.solve" }; }, apply(e) { return gm(e); } }, { type: "rig.bake", schema: oe({ type: { const: "rig.bake" }, meshIds: { type: "array", minItems: 1, maxItems: 256, items: pe }, axes: { type: "array", maxItems: 4, items: oe({ parameterId: pe, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) } }), parse(e) {
                if (ge(e, ["type", "meshIds", "axes"]), !Array.isArray(e.meshIds) || e.meshIds.length > 256 || !Array.isArray(e.axes) || e.axes.length > 4)
                    throw new RangeError("Bake array budget");
                return { type: "rig.bake", meshIds: e.meshIds.map(ke), axes: e.axes.map(t => {
                        if (ge(t, ["parameterId", "keys"]), !Array.isArray(t.keys) || t.keys.length > 32)
                            throw new RangeError("Bake axis budget");
                        return { parameterId: ke(t.parameterId), keys: t.keys.map(Ae) };
                    }) };
            }, apply(e, t) {
                if (t.type !== "rig.bake")
                    throw new RangeError("Command type mismatch");
                return wm(e, t.meshIds, t.axes);
            } }, { type: "skin.smooth", schema: oe({ type: { const: "skin.smooth" }, meshId: pe, vertices: { type: "array", minItems: 1, maxItems: 65536, items: On }, iterations: { type: "integer", minimum: 1, maximum: 50 }, strength: { type: "number", minimum: 0, maximum: 1 } }), parse(e) {
                if (ge(e, ["type", "meshId", "vertices", "iterations", "strength"]), !Array.isArray(e.vertices) || e.vertices.length > 65536)
                    throw new RangeError("Vertex budget");
                return { type: "skin.smooth", meshId: ke(e.meshId), vertices: e.vertices.map(tn), iterations: tn(e.iterations), strength: Ae(e.strength) };
            }, apply(e, t) {
                if (t.type !== "skin.smooth")
                    throw new RangeError("Command type mismatch");
                return Nd(e, t);
            } }, { type: "skin.weights", schema: oe({ type: { const: "skin.weights" }, meshId: pe, edits: { type: "array", minItems: 1, maxItems: 65536, items: oe({ vertex: On, weights: { type: "array", maxItems: 4, items: oe({ boneId: pe, weight: { type: "number", exclusiveMinimum: 0, maximum: 1 } }) } }) } }), parse(e) {
                if (ge(e, ["type", "meshId", "edits"]), !Array.isArray(e.edits) || e.edits.length > 65536)
                    throw new RangeError("Weight edit budget");
                return { type: "skin.weights", meshId: ke(e.meshId), edits: e.edits.map(t => {
                        if (ge(t, ["vertex", "weights"]), !Array.isArray(t.weights) || t.weights.length > 4)
                            throw new RangeError("Influence budget");
                        return { vertex: tn(t.vertex), weights: t.weights.map(n => (ge(n, ["boneId", "weight"]), { boneId: ke(n.boneId), weight: Ae(n.weight) })) };
                    }) };
            }, apply(e, t) {
                if (t.type !== "skin.weights")
                    throw new RangeError("Command type mismatch");
                return Nd(e, t);
            } }, { type: "skin.auto", schema: oe({ type: { const: "skin.auto" }, meshId: pe, chainId: pe, blendWidth: { type: "number", exclusiveMinimum: 0, maximum: 2 } }), parse(e) { return ge(e, ["type", "meshId", "chainId", "blendWidth"]), { type: "skin.auto", meshId: ke(e.meshId), chainId: ke(e.chainId), blendWidth: Ae(e.blendWidth) }; }, apply(e, t) {
                if (t.type !== "skin.auto")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.bake", schema: oe({ type: { const: "pose.bake" }, meshIds: { type: "array", minItems: 1, maxItems: 256, items: pe }, parameters: { type: "object", additionalProperties: _t } }), parse(e) {
                if (ge(e, ["type", "meshIds", "parameters"]), !Array.isArray(e.meshIds) || e.meshIds.length > 256 || !dn(e.parameters))
                    throw new RangeError("Invalid pose bake");
                return { type: "pose.bake", meshIds: e.meshIds.map(ke), parameters: Object.fromEntries(Object.entries(e.parameters).map(([t, n]) => [t, Ae(n)])) };
            }, apply(e, t) {
                if (t.type !== "pose.bake")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.reset", schema: oe({ type: { const: "pose.reset" } }), parse(e) { return ge(e, ["type"]), { type: "pose.reset" }; }, apply(e, t) {
                if (t.type !== "pose.reset")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "chain.remove", schema: oe({ type: { const: "chain.remove" }, chainId: pe }), parse(e) { return ge(e, ["type", "chainId"]), { type: "chain.remove", chainId: ke(e.chainId) }; }, apply(e, t) {
                if (t.type !== "chain.remove")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "skin.remove", schema: oe({ type: { const: "skin.remove" }, meshId: pe }), parse(e) { return ge(e, ["type", "meshId"]), { type: "skin.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "skin.remove")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.remove", schema: oe({ type: { const: "pose.remove" }, poseId: pe }), parse(e) { return ge(e, ["type", "poseId"]), { type: "pose.remove", poseId: ke(e.poseId) }; }, apply(e, t) {
                if (t.type !== "pose.remove")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.apply", schema: oe({ type: { const: "pose.apply" }, poseId: pe }), parse(e) { return ge(e, ["type", "poseId"]), { type: "pose.apply", poseId: ke(e.poseId) }; }, apply(e, t) {
                if (t.type !== "pose.apply")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.values", schema: oe({ type: { const: "pose.values" }, values: { type: "object", maxProperties: 256, additionalProperties: _t } }), parse(e) {
                const t = e.type === "pose.put";
                ge(e, t ? ["type", "pose"] : ["type", "values"]), t && ge(e.pose, ["id", "name", "values"]);
                const n = t ? e.pose : e;
                if (!dn(n.values) || Object.keys(n.values).length > 256)
                    throw new RangeError("Pose value budget");
                const a = Object.fromEntries(Object.entries(n.values).map(([i, s]) => [i, Ae(s)]));
                return t ? { type: "pose.put", pose: { id: ke(n.id), name: ke(n.name), values: a } } : { type: "pose.values", values: a };
            }, apply(e, t) {
                if (t.type !== "pose.values")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "pose.put", schema: oe({ type: { const: "pose.put" }, pose: oe({ id: pe, name: pe, values: { type: "object", maxProperties: 256, additionalProperties: _t } }) }), parse(e) {
                const t = e.type === "pose.put";
                ge(e, t ? ["type", "pose"] : ["type", "values"]), t && ge(e.pose, ["id", "name", "values"]);
                const n = t ? e.pose : e;
                if (!dn(n.values) || Object.keys(n.values).length > 256)
                    throw new RangeError("Pose value budget");
                const a = Object.fromEntries(Object.entries(n.values).map(([i, s]) => [i, Ae(s)]));
                return t ? { type: "pose.put", pose: { id: ke(n.id), name: ke(n.name), values: a } } : { type: "pose.values", values: a };
            }, apply(e, t) {
                if (t.type !== "pose.put")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "chain.put", schema: oe({ type: { const: "chain.put" }, chain: oe({ id: pe, name: pe, boneIds: { type: "array", minItems: 2, maxItems: 32, items: pe }, bend: { enum: [-1, 1] } }) }), parse(e) {
                ge(e, ["type", "chain"]), ge(e.chain, ["id", "name", "boneIds", "bend"]);
                const t = e.chain;
                if (!Array.isArray(t.boneIds) || t.boneIds.length > 32 || t.bend !== 1 && t.bend !== -1)
                    throw new RangeError("Invalid chain");
                return { type: "chain.put", chain: { id: ke(t.id), name: ke(t.name), boneIds: t.boneIds.map(ke), bend: t.bend } };
            }, apply(e, t) {
                if (t.type !== "chain.put")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "skin.put", schema: oe({ type: { const: "skin.put" }, skin: oe({ mode: { enum: ["linear", "joint-angle"] }, meshId: pe, vertices: { type: "array", maxItems: 65536, items: { type: "array", maxItems: 4, items: oe({ boneId: pe, weight: { type: "number", exclusiveMinimum: 0, maximum: 1 } }) } } }, ["meshId", "vertices"]) }), parse(e) {
                ge(e, ["type", "skin"]), ge(e.skin, ["meshId", "vertices", "mode"]);
                const t = e.skin;
                if (!Array.isArray(t.vertices) || t.vertices.length > 65536)
                    throw new RangeError("Skin vertex budget");
                const n = t.vertices.map(a => {
                    if (!Array.isArray(a) || a.length > 4)
                        throw new RangeError("Influence budget");
                    return a.map(i => (ge(i, ["boneId", "weight"]), { boneId: ke(i.boneId), weight: Ae(i.weight) }));
                });
                if (t.mode !== void 0 && t.mode !== "linear" && t.mode !== "joint-angle")
                    throw new RangeError("Unknown skin mode");
                return { type: "skin.put", skin: { meshId: ke(t.meshId), vertices: n, ...t.mode !== void 0 ? { mode: t.mode } : {} } };
            }, apply(e, t) {
                if (t.type !== "skin.put")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "skeleton.ik", schema: oe({ type: { const: "skeleton.ik" }, chainId: pe, target: fo, iterations: { type: "integer", minimum: 1, maximum: 128 }, tolerance: { type: "number", minimum: 1e-8, maximum: 1 } }), parse(e) {
                if (ge(e, ["type", "chainId", "target", "iterations", "tolerance"]), !Array.isArray(e.target) || e.target.length !== 2)
                    throw new RangeError("Expected IK target");
                return { type: "skeleton.ik", chainId: ke(e.chainId), target: [Ae(e.target[0]), Ae(e.target[1])], iterations: tn(e.iterations), tolerance: Ae(e.tolerance) };
            }, apply(e, t) {
                if (t.type !== "skeleton.ik")
                    throw new RangeError("Command type mismatch");
                return Ha(e, t);
            } }, { type: "bone.remove", schema: oe({ type: { const: "bone.remove" }, boneId: pe }), parse(e) { return ge(e, ["type", "boneId"]), { type: "bone.remove", boneId: ke(e.boneId) }; }, apply(e, t) {
                if (t.type !== "bone.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.bones.some(a => a.id === t.boneId))
                        throw new RangeError("Missing bone");
                    return { ...e, authoring: { ...n, bones: n.bones.filter(a => a.id !== t.boneId) } };
                }
            } }, { type: "bone.put", schema: oe({ type: { const: "bone.put" }, bone: oe({ deformerId: pe, ikTarget: { type: "object", properties: { x: _t, y: _t, enabled: { type: "boolean" } }, required: ["x", "y", "enabled"], additionalProperties: !1 }, ik: { type: "object", properties: { chainLength: { type: "integer", minimum: 1, maximum: 32 }, iterations: { type: "integer", minimum: 1, maximum: 256 }, tolerance: { type: "number", minimum: 1e-8, maximum: 1 }, bendDirection: { enum: [-1, 0, 1] } }, required: ["chainLength", "iterations", "tolerance", "bendDirection"], additionalProperties: !1 }, id: pe, name: pe, parentId: uo, head: fo, tail: fo, parameterId: pe, direction: { enum: [-1, 1] }, minAngle: _t, maxAngle: _t, drawableIds: { type: "array", maxItems: 256, items: pe } }, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"]) }), parse(e) {
                ge(e, ["type", "bone"]), ge(e.bone, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds", "role", "side", "ik", "ikTarget", "deformerId"]);
                const t = e.bone, n = a => {
                    if (!Array.isArray(a) || a.length !== 2)
                        throw new RangeError("Expected point");
                    return [Ae(a[0]), Ae(a[1])];
                };
                if (!Array.isArray(t.drawableIds) || t.drawableIds.length > 256)
                    throw new RangeError("Bone binding budget");
                return { type: "bone.put", bone: { ...t.deformerId === void 0 ? {} : { deformerId: ke(t.deformerId) }, ...t.ikTarget === void 0 ? {} : { ikTarget: _n(t.ikTarget) }, ...t.ik === void 0 ? {} : { ik: _n(t.ik) }, id: ke(t.id), name: ke(t.name), parentId: t.parentId === null ? null : ke(t.parentId), head: n(t.head), tail: n(t.tail), parameterId: ke(t.parameterId), direction: Ae(t.direction), minAngle: Ae(t.minAngle), maxAngle: Ae(t.maxAngle), drawableIds: t.drawableIds.map(ke), ...t.role !== void 0 ? { role: ke(t.role) } : {}, ...t.side !== void 0 ? { side: ke(t.side) } : {} } };
            }, apply(e, t) {
                if (t.type !== "bone.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, bones: n.bones.some(a => a.id === t.bone.id) ? n.bones.map(a => a.id === t.bone.id ? _n(t.bone) : a) : [...n.bones, _n(t.bone)] } };
                }
            } }], Vh = [...yp, ...kp, ...xp, ...bp, ...Ep, ...jp, ...Cp, ...Np, ...r1, ...e1, ...Dp, ...v1, ...n1, ...d1, ...dp, ...G1, ...X1, ...L1, ...O1, ...$f, ...W1, ...K1, ...$1, ...b1, ...x1, ...lm, ...um, ...pm, ...Jc, ...mm, ...xm], Sd = new Map(Vh.map(e => [e.type, e]));
    for (const e of Vh)
        if (e.schema.properties.type.const !== e.type)
            throw new Error("Command schema/name mismatch");
    if (Sd.size !== Vh.length)
        throw new Error("Duplicate built-in command");
    const qd = Vh.filter(e => e.type !== "mesh.object.merge");
    qd.map(e => e.schema), Object.freeze(qd.map(e => e.type));
    function bm(e, t) {
        if (t.type === "rig.regenerate")
            return Gc(e, t);
        const n = t.type === "bone.put" && (() => {
            const o = e.authoring?.bones.find(u => u.id === t.bone.id);
            if (!o)
                return !1;
            const c = u => JSON.stringify({ id: u.id, name: u.name, parentId: u.parentId, head: u.head, tail: u.tail, parameterId: u.parameterId, direction: u.direction, minAngle: u.minAngle, maxAngle: u.maxAngle, drawableIds: u.drawableIds, role: u.role, deformerId: u.deformerId, side: u.side });
            return c(o) === c(t.bone);
        })();
        if (e.authoring?.nativeCascade && t.type !== "native_cascade.put" && !n && /^(warp|swing|skin|bone)\./.test(t.type))
            throw new RangeError("Remove native cascade before editing legacy rig geometry");
        const a = e.authoring?.glues ?? [], i = e.authoring?.warps ?? [], s = "meshId" in t ? t.meshId : t.type === "mesh.put" ? t.mesh.id : null;
        if (s && a.some(o => o.meshA === s || o.meshB === s) && (t.type === "mesh.put" || t.type === "mesh.edge.split" && t.seamPolicy !== "preserve" || t.type === "mesh.vertices.duplicate" && t.seamPolicy === void 0))
            throw new RangeError("Remove glue before topology or inverse editing; remapping not supported");
        if (s && i.some(o => o.meshIds.includes(s)) && t.type === "vertex.move")
            throw new RangeError("Warp inverse canvas editing unsupported; edit local form instead");
        if (t.type === "rig.bake" && ((e.authoring?.warps?.length ?? 0) > 0 || (e.authoring?.glues?.length ?? 0) > 0))
            throw new RangeError("Warp/glue bake is unsupported; avoid applying deformation twice");
        if (t.type === "deformation.put" || t.type === "deformation.remove")
            return vp(e, t);
        const l = Sd.get(t.type);
        if (!l)
            throw new RangeError("Unsupported command");
        return l.apply(e, t);
    }
    function Im(e, t) {
        const n = e.authoring;
        if (!n)
            throw new RangeError("Expected source artwork");
        const a = [...e.meshes], i = new Set([...a.map(c => c.id), ...e.rotations.map(c => c.id), ...e.parameters.map(c => c.id), ...n.bones.map(c => c.id), ...(n.nativeCascade?.deformers ?? []).map(c => c.id)]), s = [];
        let l = 8388608;
        const o = n.layers.map(c => {
            if (c.kind !== "raster" || !c.textureId)
                return c;
            const u = { layerId: c.id, name: c.name };
            if (c.meshId)
                return s.push({ ...u, issue: "bound" }), c;
            const _ = e.textures?.find(d => d.id === c.textureId), p = (_?.width ?? 0) * (_?.height ?? 0);
            if (a.length >= 256 || t.mode !== "rectangle" && (p > l || p > 1048576))
                return s.push({ ...u, issue: "budget" }), c;
            l -= p;
            let v = `mesh-${c.id}`;
            for (let d = 1; i.has(v); d++)
                v = `mesh-${c.id}-${d}`;
            try {
                if (t.mode === "rectangle") {
                    const E = bm(e, { type: "artmesh.create", layerId: c.id, meshId: v });
                    return i.add(v), a.push(E.meshes.at(-1)), s.push({ ...u, meshId: v }), { ...c, meshId: v };
                }
                const d = ld(e, c, { ...t, id: v }), { width: g, height: k } = n.canvas, y = d.forms[0].map((E, M) => M % 2 === 0 ? E / g * 2 - 1 : 1 - E / k * 2);
                for (let E = 0; E < d.indices.length; E += 3) {
                    const M = 2 * d.indices[E], R = 2 * d.indices[E + 1], q = 2 * d.indices[E + 2];
                    (y[R] - y[M]) * (y[q + 1] - y[M + 1]) < (y[R + 1] - y[M + 1]) * (y[q] - y[M]) && ([d.indices[E + 1], d.indices[E + 2]] = [d.indices[E + 2], d.indices[E + 1]]);
                }
                const j = { ...d, forms: [y] }, b = { ...c, meshId: v };
                return St({ ...e, meshes: [...a, j], authoring: { ...n, layers: n.layers.map(E => E.id === c.id ? b : E) } }), i.add(v), a.push(j), s.push({ ...u, meshId: v }), b;
            }
            catch (d) {
                return s.push({ ...u, issue: "generation", detail: d instanceof Error ? d.message : String(d) }), c;
            }
        });
        return { document: { ...e, meshes: a, authoring: { ...n, layers: o } }, results: s };
    }
    self.onmessage = ({ data: e }) => {
        try {
            self.postMessage({ preview: Im(...e) });
        }
        catch (t) {
            self.postMessage({ error: String(t) });
        }
    };
})();
