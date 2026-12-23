(function () {
    "use strict";
    function bc(e) {
        const t = e.rigPhysics;
        if (t === void 0)
            return;
        const n = (l, o) => {
            if (!l || typeof l != "object" || Array.isArray(l) || Object.keys(l).some(d => !o.includes(d)))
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
            for (const d of l.segments) {
                if (n(d, ["length", "mobility", "delay", "acceleration"]), Object.values(d).forEach(a), !(d.length > 0) || !(d.delay > 0) || d.mobility < 0 || d.mobility > 1 || d.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(d).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const o = l.normalization;
            if (n(o, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(o).forEach(a), Object.keys(o).length !== 6 || !(o.positionMin < o.positionMax) || o.positionDefault < o.positionMin || o.positionDefault > o.positionMax || !(o.angleMin < o.angleMax) || o.angleDefault < o.angleMin || o.angleDefault > o.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [d, u] of [[l.inputs, !1], [l.outputs, !0]]) {
                if (!Array.isArray(d) || d.length > 64)
                    throw new RangeError("Physics link budget");
                const _ = new Set;
                for (const p of d) {
                    if (n(p, u ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !s.has(p.parameter) || _.has(p.parameter) || !Number.isFinite(p.weight) || p.weight < 0 || p.weight > 100 || !["x", "angle"].includes(p.type) || typeof p.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (_.add(p.parameter), u) {
                        const g = p;
                        if (!Number.isInteger(g.vertex) || g.vertex < 1 || g.vertex > l.segments.length || !Number.isFinite(g.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function d_(e) {
        const t = e.viewAssets;
        if (t) {
            if (Object.keys(t).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const n of [t.references, t.materials]) {
                if (!Array.isArray(n) || n.length > 256)
                    throw new RangeError("View asset budget");
                const a = new Set;
                for (const i of n) {
                    if (Object.keys(i).some(s => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(s)) || i.flipX !== void 0 && typeof i.flipX != "boolean" || i.flipY !== void 0 && typeof i.flipY != "boolean" || i.pins !== void 0 && (!Array.isArray(i.pins) || i.pins.length > 256 || i.pins.some(s => !s || typeof s != "object" || !Object.keys(s).length || Object.entries(s).some(([l, o]) => !e.parameters.some(d => d.id === l && o >= d.min && o <= d.max) || !Number.isFinite(o)))) || !i.id?.trim() || a.has(i.id) || !e.textures?.some(s => s.id === i.textureId) || !Number.isFinite(i.rotation) || !Number.isFinite(i.opacity) || i.opacity < 0 || i.opacity > 1 || !i.rect || Object.keys(i.rect).sort().join() !== "height,left,top,width" || !Object.values(i.rect).every(Number.isFinite) || i.rect.width <= 0 || i.rect.height <= 0)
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
            if (l.tags !== void 0 && (!Array.isArray(l.tags) || l.tags.length > 32 || new Set(l.tags).size !== l.tags.length || l.tags.some(o => typeof o != "string" || !o || o.length > 64 || /[\s,;#]/u.test(o) || [...o].some(d => d.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const t = new Set, n = l => typeof l == "string" && l.length > 0 && l.length <= 1024 && ![...l].some(o => o.charCodeAt(0) < 32 || o.charCodeAt(0) === 127);
        for (const l of [...e.folders, ...e.items]) {
            if (!l || typeof l != "object" || !n(l.id) || !n(l.name) || t.has(l.id))
                throw new RangeError("Invalid material metadata");
            t.add(l.id);
        }
        const a = l => n(l) && ![".", ".."].includes(l) && !/[\\/:]/.test(l), i = new Set;
        for (const l of e.folders) {
            if (Object.keys(l).some(d => !["id", "name", "parentId", "tags"].includes(d)) || !a(l.name) || l.parentId !== null && !n(l.parentId))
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
            const o = l.path.split("/"), d = o.pop(), u = Uo(e, l.folderId).reverse().map(_ => _.name).join("/");
            if (o.join("/") !== u || d.replace(/\.[^.]+$/, "") !== l.name || s.has(l.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (l.placement != null) {
                const _ = l.placement;
                if (Object.keys(_).sort().join(",") !== "height,left,top,width" || !Object.values(_).every(Number.isFinite) || _.width <= 0 || _.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            s.add(l.path);
        }
    }
    function sf(e) {
        if (!e || Object.keys(e).some(t => !["anchors", "head", "roll"].includes(t)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function __(e) {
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
                for (const d of o.generatedIds) {
                    const u = e.authoring?.swings?.find(_ => _.id === d);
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
    function p_(e) {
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
    function m_(e) { const t = Ch(e), n = Rc.filter(([, l]) => l.every(o => t.includes(o))), a = Math.max(0, ...n.map(([, l]) => l.length)), i = n.filter(([, l]) => l.length === a).map(([l]) => l), s = t.includes("left") && !t.includes("right") ? "LEFT" : t.includes("right") && !t.includes("left") ? "RIGHT" : "NONE"; return { tag: i.length === 1 ? i[0] : "UNKNOWN", side: s, candidates: i, ambiguous: i.length > 1, user: t.filter(l => !Mc.has(l)) }; }
    const of = Rc.map(([e]) => e);
    function Nh(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![...of, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function g_(e, t) {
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
    function v_(e) {
        const t = Float32Array.from(e);
        for (let n = 0; n < t.length; n++)
            if (!Number.isFinite(t[n]) || n > 0 && t[n] <= t[n - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return t;
    }
    const w_ = 1e6;
    function or(e) {
        const t = new Set;
        let n = 1;
        return { axes: e.map(i => {
                if (!i.parameterId || t.has(i.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                t.add(i.parameterId);
                const s = v_(i.keys);
                if (!s.length)
                    throw new RangeError("Grid axis must have keys");
                if (n *= s.length, !Number.isSafeInteger(n) || n > w_)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: i.parameterId, keys: s };
            }), cellCount: n };
    }
    function Al(e) { return structuredClone({ schemaVersion: 1, parameters: e.parameters, rotations: e.rotations, ...e.authoring?.nativeCascade ? { nativeCascade: e.authoring.nativeCascade } : {}, meshes: e.meshes.map(t => ({ id: t.id, parentId: t.parentId, ...t.textureId !== void 0 ? { textureId: t.textureId } : {}, ...t.uvs ? { uvs: Array.from(t.uvs) } : {}, grid: t.grid.axes.map(n => ({ parameterId: n.parameterId, keys: Array.from(n.keys) })), forms: t.forms.map(n => Array.from(n)), indices: Array.from(t.indices) })) }); }
    function zh(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(i => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(i)))
            throw new RangeError("Invalid generated rig");
        const t = e.meshes.map(i => {
            if (!i || Object.keys(i).some(s => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(s)) || !Array.isArray(i.grid) || i.grid.length > 4 || i.grid.some(s => !s || Object.keys(s).sort().join() !== "keys,parameterId" || typeof s.parameterId != "string" || !Array.isArray(s.keys) || s.keys.length > 256 || s.keys.some(l => typeof l != "number" || !Number.isFinite(l))) || !Array.isArray(i.indices) || i.indices.length > 393216 || i.indices.some(s => !Number.isInteger(s) || s < 0 || s > 65535) || !Array.isArray(i.forms) || i.forms.length > 256 || i.forms.some(s => !Array.isArray(s) || s.length > 131072 || s.some(l => typeof l != "number" || !Number.isFinite(l))) || i.uvs !== void 0 && (!Array.isArray(i.uvs) || i.uvs.some(s => typeof s != "number" || !Number.isFinite(s))))
                throw new RangeError("Invalid generated mesh");
            return { ...i, grid: or(i.grid), forms: i.forms.map(s => new Float32Array(s)), indices: new Uint16Array(i.indices), uvs: i.uvs ? new Float32Array(i.uvs) : void 0 };
        }), n = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: t, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, a = [...new Set(n.meshes.flatMap(i => i.textureId === void 0 ? [] : [i.textureId]))];
        return St({ ...n, textures: a.map(i => ({ id: i, width: 1, height: 1, rgba: new Uint8Array(4) })) }), n;
    }
    function y_(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(t => !["baseline", "generation", "version", "issues"].includes(t)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(t => !t || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(t.kind) || typeof t.target != "string" || t.field !== void 0 && typeof t.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            zh(e.baseline);
        }
    }
    function Ba(e, t) { return e.authoring?.objectChannelOverrides?.find(n => n.target.kind === t.kind && n.target.id === t.id)?.channels; }
    function k_(e) {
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
            const d = `${s}:${l}`;
            if (a.has(d))
                throw new RangeError("Duplicate override target");
            a.add(d), n(i.channels, s === "glue" ? ["intensity"] : s === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [u, _] of Object.entries(i.channels))
                if (u === "positions") {
                    const p = e.meshes.find(g => g.id === l)?.forms[0]?.length ?? 0;
                    if (s !== "mesh" || !Array.isArray(_) || _.length !== p || p < 6 || p > 131072 || p % 2 || Array.from(_).some(g => typeof g != "number" || !Number.isFinite(Math.fround(g))))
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
    function $_(e) {
        const t = e.authoring?.objectBlendShapes;
        if (t === void 0)
            return;
        const n = () => { throw new RangeError("Invalid object blend shape"); }, a = (u, _, p = []) => { (!u || typeof u != "object" || Array.isArray(u) || _.some(g => !(g in u)) || Object.keys(u).some(g => ![..._, ...p].includes(g))) && n(); }, i = u => typeof u == "number" && Number.isFinite(u), s = u => i(u) && u >= 0 && u <= 1, l = u => e.parameters.find(_ => _.id === u) ?? n();
        (!Array.isArray(t) || t.length > 1024) && n();
        const o = new Set;
        let d = 0;
        for (const u of t) {
            a(u, ["id", "target", "binding"]), (typeof u.id != "string" || !u.id.length || u.id.length > 256 || o.has(u.id)) && n(), o.add(u.id), a(u.target, ["kind", "id"]);
            const { kind: _, id: p } = u.target;
            typeof p != "string" && n();
            const g = e.meshes.find(k => k.id === p);
            (_ === "mesh" ? g : _ === "part" ? e.authoring?.parts?.find(k => k.id === p) : _ === "glue" && e.authoring?.glues?.find(k => k.id === p)) || n();
            const c = u.binding;
            a(c, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const v = l(c.parameterId);
            (!Array.isArray(c.keys) || c.keys.length < 2 || c.keys.length > 64 || c.keys.some((k, y) => !i(k) || k < v.min || k > v.max || y > 0 && k <= c.keys[y - 1]) || !Number.isInteger(c.neutralIndex) || c.neutralIndex < 0 || c.neutralIndex >= c.keys.length || !Array.isArray(c.forms) || c.forms.length !== c.keys.length || c.forms[c.neutralIndex] !== null) && n();
            for (const k of c.forms)
                if (k !== null) {
                    a(k, [], _ === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : _ === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(k).length || n();
                    for (const y of ["opacity", "intensity"])
                        k[y] !== void 0 && !s(k[y]) && n();
                    k.drawOrder !== void 0 && (!i(k.drawOrder) || Math.abs(k.drawOrder) > 1e6) && n();
                    for (const y of ["multiply", "screen"])
                        k[y] !== void 0 && (!Array.isArray(k[y]) || k[y].length !== 3 || !k[y].every(s)) && n();
                    k.positions !== void 0 && (!Array.isArray(k.positions) || k.positions.length !== g.forms[0].length || !k.positions.every(i)) && n(), d += (k.positions?.length ?? 0) + 9, d > 1e6 && n();
                }
            if (c.limits !== void 0) {
                (!Array.isArray(c.limits) || c.limits.length > 64) && n();
                const k = new Set;
                for (const y of c.limits) {
                    a(y, ["parameterId", "points"]);
                    const M = l(y.parameterId);
                    k.has(y.parameterId) && n(), k.add(y.parameterId), (!Array.isArray(y.points) || !y.points.length || y.points.length > 64) && n(), y.points.forEach((b, E) => { a(b, ["value", "weight"]), (!i(b.value) || b.value < M.min || b.value > M.max || !s(b.weight) || E > 0 && b.value <= y.points[E - 1].value) && n(); });
                }
            }
        }
    }
    function jc(e) {
        const t = e.authoring?.nativeCascade;
        if (!t)
            return;
        const n = (u, _, p = []) => {
            if (!u || typeof u != "object" || Array.isArray(u) || _.some(g => !(g in u)) || Object.keys(u).some(g => ![..._, ...p].includes(g)))
                throw new RangeError(`Invalid native cascade fields: expected ${_.join(",")}; got ${Object.keys(u ?? {}).join(",")}`);
        };
        if (n(t, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), t.coordinateSpace !== "cubism-y-down" || !Array.isArray(t.deformers) || t.deformers.length > 256 || !Array.isArray(t.bindings) || t.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const a = new Set;
        let i = 0;
        for (const u of t.deformers) {
            if (n(u, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "handleLength", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof u.id != "string" || !u.id || u.id.length > 128 || a.has(u.id) || !["warp", "rotation"].includes(u.type))
                throw new RangeError("Native cascade node");
            if (u.partId != null && !e.authoring?.parts?.some(c => c.id === u.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const c of ["enabled", "visible"])
                if (u[c] !== void 0 && typeof u[c] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (a.add(u.id), u.parentId !== null && typeof u.parentId != "string")
                throw new RangeError("Native parent ID");
            if (u.baseAngle !== void 0 && !Number.isFinite(u.baseAngle))
                throw new RangeError("Native base angle");
            if (u.handleLength !== void 0 && (u.type !== "rotation" || typeof u.handleLength != "number" || !Number.isFinite(Math.fround(u.handleLength)) || u.handleLength < 1e-4))
                throw new RangeError("Invalid rotation placement");
            if (u.type === "warp" && (!Number.isInteger(u.rows) || !Number.isInteger(u.columns) || u.rows < 1 || u.columns < 1 || u.rows > 64 || u.columns > 64 || typeof u.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in u) {
                const c = u.geometryOverrides;
                n(c, [], u.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const v = y => typeof y == "number" && Number.isFinite(y) && Number.isFinite(Math.fround(y)), k = (y, M) => {
                    if (!Array.isArray(y) || y.length !== M || Object.keys(y).length !== M)
                        return !1;
                    for (let b = 0; b < M; b++)
                        if (!Object.prototype.hasOwnProperty.call(y, b) || !v(y[b]))
                            return !1;
                    return !0;
                };
                if (!c || "origin" in c && !k(c.origin, 2) || "angleDegrees" in c && !v(c.angleDegrees) || "scale" in c && (!v(c.scale) || c.scale < 0) || "controlPoints" in c && !k(c.controlPoints, 2 * (u.rows + 1) * (u.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (u.channelOverrides) {
                n(u.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const c = u.channelOverrides;
                if (c.opacity !== void 0 && (!Number.isFinite(c.opacity) || c.opacity < 0 || c.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const v of ["multiplyColor", "screenColor"])
                    if (c[v] !== void 0 && (!Array.isArray(c[v]) || c[v].length !== 4 || c[v].some(k => !Number.isFinite(k) || k < 0 || k > 1)))
                        throw new RangeError("Native override color");
                for (const v of ["reflectX", "reflectY"])
                    if (c[v] !== void 0 && (u.type !== "rotation" || typeof c[v] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (u.channelGrids !== void 0) {
                n(u.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [c, v] of Object.entries(u.channelGrids)) {
                    if (n(v, ["axes", "cells"]), !Array.isArray(v.axes) || v.axes.length > 8 || !Array.isArray(v.cells))
                        throw new RangeError("Native channel grid");
                    let k = 1;
                    const y = new Set;
                    for (const E of v.axes) {
                        n(E, ["parameterId", "keys"]);
                        const A = e.parameters.find(j => j.id === E.parameterId);
                        if (!A || y.has(E.parameterId) || !Array.isArray(E.keys) || !E.keys.length || E.keys.some((j, F) => typeof j != "number" || !Number.isFinite(Math.fround(j)) || j < A.min || j > A.max || Math.fround(j) < A.min || Math.fround(j) > A.max || F > 0 && Math.fround(j) <= Math.fround(E.keys[F - 1])))
                            throw new RangeError("Native channel axis");
                        if (y.add(E.parameterId), k *= E.keys.length, !Number.isSafeInteger(k) || k > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (i += k, i > 262144 || v.cells.length > k)
                        throw new RangeError("Native channel global budget");
                    const M = new Set, b = E => typeof E == "number" && Number.isFinite(E) && E >= 0 && E <= 1;
                    for (const E of v.cells) {
                        if (n(E, ["coordinate", "form"]), !Array.isArray(E.coordinate) || E.coordinate.length !== v.axes.length || E.coordinate.some((A, j) => !Number.isInteger(A) || A < 0 || A >= v.axes[j].keys.length) || M.has(E.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (M.add(E.coordinate.join(",")), c === "reflectX" || c === "reflectY") {
                            if (n(E.form, ["kind", "flag"]), E.form.kind !== "Flag" || typeof E.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (c === "opacity") {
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
            for (const c of u.grid.axes) {
                n(c, ["parameterId", "keys"]);
                const v = e.parameters.find(k => k.id === c.parameterId);
                if (!v || p.has(c.parameterId) || !Array.isArray(c.keys) || !c.keys.length || c.keys.some((k, y) => !Number.isFinite(k) || k < v.min || k > v.max || y > 0 && k <= c.keys[y - 1]))
                    throw new RangeError("Native axis");
                p.add(c.parameterId), _ *= c.keys.length;
            }
            if (!Number.isSafeInteger(_) || _ > 65536 || _ !== u.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const g = new Set;
            for (const c of u.grid.cells) {
                if (n(c, ["coordinate", "form"]), !Array.isArray(c.coordinate) || c.coordinate.length !== u.grid.axes.length || c.coordinate.some((k, y) => !Number.isInteger(k) || k < 0 || k >= u.grid.axes[y].keys.length) || g.has(c.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                g.add(c.coordinate.join(",")), n(c.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const v = c.form;
                for (const k of ["angleDegrees", "scale", "opacity"])
                    if (v[k] !== void 0 && (!Number.isFinite(v[k]) || k === "opacity" && (v[k] < 0 || v[k] > 1)))
                        throw new RangeError("Native scalar");
                for (const k of ["reflectX", "reflectY"])
                    if (v[k] !== void 0 && typeof v[k] != "boolean")
                        throw new RangeError("Native flag");
                for (const [k, y] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", u.type === "warp" ? 2 * (u.rows + 1) * (u.columns + 1) : 0]]) {
                    const M = v[k];
                    if (M !== void 0 && (!Array.isArray(M) || M.length !== y || M.some(b => !Number.isFinite(b))))
                        throw new RangeError("Native vector");
                    if ((k === "multiplyColor" || k === "screenColor") && M?.some(b => b < 0 || b > 1))
                        throw new RangeError("Native color range");
                    i += M?.length ?? 0;
                }
                if (u.type === "warp" && !v.controlPoints)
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
                if (n(p, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(c => c.id === p.parameterId) || typeof p.id != "string" || !p.id || _.has(p.id) || !Array.isArray(p.keys) || !Array.isArray(p.forms) || p.keys.length > 64 || p.keys.length !== p.forms.length || !Number.isInteger(p.neutralIndex) || p.neutralIndex < 0 || p.neutralIndex >= p.keys.length || p.keys[p.neutralIndex] !== 0 || p.keys.some((c, v) => !Number.isFinite(c) || v > 0 && c <= p.keys[v - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (_.add(p.id), p.forms[p.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const c of p.forms) {
                    if (c === null)
                        continue;
                    const v = { ...u, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: c }] } };
                    delete v.blendShapes, jc({ ...e, authoring: { ...e.authoring, nativeCascade: { ...t, deformers: [{ ...v, parentId: null }], bindings: [] } } });
                }
                if (p.limits !== void 0) {
                    if (!Array.isArray(p.limits) || p.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const c of p.limits) {
                        if (n(c, ["parameterId", "points"]), !e.parameters.some(v => v.id === c.parameterId) || !Array.isArray(c.points) || !c.points.length || c.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let v = 0; v < c.points.length; v++) {
                            const k = c.points[v];
                            if (n(k, ["value", "weight"]), !Number.isFinite(k.value) || !Number.isFinite(k.weight) || k.weight < 0 || k.weight > 1 || v > 0 && k.value <= c.points[v - 1].value)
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
        const d = new Set;
        for (const u of t.bindings) {
            if (n(u, ["meshId", "parentId"], ["skinPose"]), u.skinPose !== void 0 && (!u.skinPose || typeof u.skinPose != "object" || Array.isArray(u.skinPose) || Object.entries(u.skinPose).some(([p, g]) => { const c = e.parameters.find(v => v.id === p); return !c || typeof g != "number" || !Number.isFinite(g) || g < c.min || g > c.max; })))
                throw new RangeError("Invalid skin bind pose");
            const _ = e.meshes.find(p => p.id === u.meshId);
            if (!_ || d.has(u.meshId) || u.parentId !== null && !a.has(u.parentId))
                throw new RangeError("Native binding");
            if (d.add(u.meshId), _.parentId !== null || e.authoring?.warps?.some(p => p.meshIds.includes(_.id)))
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
        }, s = t.warps ?? [], l = t.glues ?? [], o = t.swings ?? [], d = t.modelPresets ?? [];
        if (![s, l, o, d].every(u => Array.isArray(u) && u.length <= 128))
            throw new RangeError("Deformation budget");
        for (const u of s) {
            if (a(u.id), i(u, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(u.cols) || !Number.isInteger(u.rows) || u.cols < 1 || u.rows < 1 || u.cols > 32 || u.rows > 32 || typeof u.bilinear != "boolean" || !Array.isArray(u.bounds) || u.bounds.length !== 4 || u.bounds.some(p => !Number.isFinite(p)) || u.bounds[2] <= 0 || u.bounds[3] <= 0 || !Array.isArray(u.meshIds) || !u.meshIds.length || new Set(u.meshIds).size !== u.meshIds.length || u.meshIds.some(p => !e.meshes.some(g => g.id === p)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(u.axes) || u.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (u.axes.some(p => !p || !Array.isArray(p.keys) || Object.keys(p).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const _ = or(u.axes);
            if (_.cellCount > 256 || u.axes.some(p => !e.parameters.some(g => g.id === p.parameterId && p.keys.every(c => c >= g.min && c <= g.max))) || !Array.isArray(u.forms) || u.forms.length !== _.cellCount || u.forms.some(p => !Array.isArray(p) || p.length !== (u.cols + 1) * (u.rows + 1) * 2 || p.some(g => !Number.isFinite(g))))
                throw new RangeError("Invalid warp forms");
        }
        for (const u of s) {
            if (u.parentId !== null && typeof u.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const _ = new Set([u.id]);
            let p = u.parentId;
            for (; p !== null;) {
                const g = s.find(c => c.id === p);
                if (!g || _.has(p) || u.meshIds.some(c => !g.meshIds.includes(c)))
                    throw new RangeError("Invalid warp hierarchy");
                if (_.size >= 32)
                    throw new RangeError("Warp nesting budget");
                _.add(p), p = g.parentId;
            }
        }
        for (const u of e.meshes) {
            const _ = s.filter(p => p.meshIds.includes(u.id));
            if (_.filter(p => !_.some(g => g.parentId === p.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const u of l) {
            a(u.id), i(u, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const _ = e.meshes.find(c => c.id === u.meshA), p = e.meshes.find(c => c.id === u.meshB);
            if (!_ || !p || _ === p || !Number.isFinite(u.intensity) || u.intensity < 0 || u.intensity > 1 || !Array.isArray(u.pairs) || !u.pairs.length || u.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const g = new Set;
            for (const c of u.pairs) {
                if (i(c, ["a", "b", "weightA", "weightB"]), !Number.isInteger(c.a) || !Number.isInteger(c.b) || c.a < 0 || c.b < 0 || c.a >= _.forms[0].length / 2 || c.b >= p.forms[0].length / 2 || ![c.weightA, c.weightB].every(v => Number.isFinite(v) && v >= 0 && v <= 1) || g.has(`${c.a}:${c.b}`))
                    throw new RangeError("Invalid glue pair");
                g.add(`${c.a}:${c.b}`);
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
                const g = u.swingAuthor;
                if (!g || typeof g != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(g.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: c, ...v } = u;
                if (Oh({ ...e, authoring: { ...t, swings: [{ ...v, swingNative: { ...u.swingNative, shape: { ...g, fulcrum: g.fulcrum === "AUTO" ? "TOP" : g.fulcrum } } }] } }), !u.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!u.swingNative)
                continue;
            const _ = u.swingNative;
            i(_, ["shape", "parameterIds", "scale"]);
            const p = _.shape;
            if (i(p, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), i(p.placement, ["tilt", "x", "y"]), p.version !== 1 || !["LATERAL", "VERTICAL"].includes(p.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(p.fulcrum) || typeof p.flip != "boolean" || !Number.isInteger(p.segments) || p.segments < 1 || p.segments > 3 || ![p.magnitude, p.lift, p.softness, p.zoom, p.parallel].every(g => Number.isFinite(g) && g >= 0 && g <= 1) || !Object.values(p.placement).every(g => Number.isFinite(g)) || Math.abs(p.placement.tilt) > 75 || Math.abs(p.placement.x) > 1 || Math.abs(p.placement.y) > 1 || !Array.isArray(_.parameterIds) || _.parameterIds.length !== p.segments || !_.parameterIds.every(g => e.parameters.some(c => c.id === g && c.min < c.max)) || !Array.isArray(_.scale) || _.scale.length !== 2 || !_.scale.every(g => Number.isFinite(g) && g > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const u of d) {
            if (a(u.id), i(u, ["id", "name", "parameters"]), typeof u.name != "string" || !u.name || u.name.length > 120 || !u.parameters || typeof u.parameters != "object" || Array.isArray(u.parameters) || Object.keys(u.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [_, p] of Object.entries(u.parameters)) {
                const g = e.parameters.find(c => c.id === _);
                if (!g || !Number.isFinite(p) || p < g.min || p > g.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function x_(e) {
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
    function b_(e) {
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
    function lf(e, t) {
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
    function I_(e) {
        const t = e.authoring?.expressions ?? [];
        if (!Array.isArray(t) || t.length > 128)
            throw new RangeError("Expression budget");
        const n = new Set;
        for (const a of t) {
            if (lf(a, e), n.has(a.id))
                throw new RangeError("Duplicate expression");
            n.add(a.id);
        }
    }
    function E_(e, t, n = {}, a = 1) {
        if (lf(t, e), !Number.isFinite(a) || a < 0 || a > 1)
            throw new RangeError("Invalid expression weight");
        return Object.fromEntries(e.parameters.map(i => {
            const s = n[i.id] ?? i.defaultValue;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid base value");
            const l = t.parameters.find(u => u.parameterId === i.id), o = l ? l.blend === "Add" ? s + l.value : l.blend === "Multiply" ? s * l.value : l.value : s, d = s * (1 - a) + o * a;
            if (!Number.isFinite(d))
                throw new RangeError("Expression overflow");
            return [i.id, Math.max(i.min, Math.min(i.max, d))];
        }));
    }
    function M_(e) {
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
                let o = -1, d = 0;
                for (const u of s.events) {
                    if (i(u, ["time", "value"]), !Number.isFinite(u.time) || u.time < 0 || u.time > s.duration || u.time < o || typeof u.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (o = u.time, d += new TextEncoder().encode(u.value).length, d > 65536)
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
                const d = e.parameters.find(_ => _.id === o.parameterId);
                if (!d || l.has(o.parameterId) || !Array.isArray(o.keys) || !o.keys.length || o.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                l.add(o.parameterId);
                let u = -1;
                for (const _ of o.keys) {
                    if (i(_, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++a > 65536 || !Number.isFinite(_.time) || _.time < 0 || _.time > s.duration || _.time <= u || !Number.isFinite(_.value) || _.value < d.min || _.value > d.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(_.interpolation))
                        throw new RangeError("Invalid motion key");
                    u = _.time;
                    for (const p of [_.outHandle, _.inHandle])
                        if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite) || p[0] < 0 || p[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function A_(e) {
        const t = e.authoring?.masks ?? [];
        if (!Array.isArray(t) || t.length > 256)
            throw new RangeError("Mask budget");
        const n = new Set;
        for (const l of t) {
            if (!l || Object.keys(l).sort().join("|") !== "culling|invert|maskedBy|meshId" || n.has(l.meshId) || !e.meshes.some(o => o.id === l.meshId) || !Array.isArray(l.maskedBy) || l.maskedBy.length > 64 || new Set(l.maskedBy).size !== l.maskedBy.length || typeof l.invert != "boolean" || typeof l.culling != "boolean")
                throw new RangeError("Invalid mask");
            n.add(l.meshId);
            for (const o of l.maskedBy)
                if (o === l.meshId || !e.meshes.some(d => d.id === o))
                    throw new RangeError("Invalid mask reference");
        }
        const a = new Map(t.map(l => [l.meshId, l])), i = new Map;
        function s(l, o) {
            if (o.has(l))
                throw new RangeError("Cyclic masks");
            const d = i.get(l);
            if (d !== void 0)
                return d;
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
    function R_(e) {
        const t = e.authoring;
        if (!t)
            return;
        const n = t.parts ?? [], a = t.appearances ?? [];
        if (!Array.isArray(n) || !Array.isArray(a) || n.length > 256 || a.length > 256)
            throw new RangeError("Appearance budget");
        const i = (g, c) => {
            if (!g || typeof g != "object" || Array.isArray(g) || Object.keys(g).sort().join("|") !== c.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, s = g => typeof g == "number" && Number.isFinite(g) && g >= 0 && g <= 1, l = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...t.bones, ...t.layers, ...t.chains ?? [], ...t.poses ?? []].map(g => g.id));
        for (const g of n) {
            if (g.composite && (!g.offscreen || Object.keys(g.composite).some(c => !["alpha", "color", "maskedBy", "invertMask"].includes(c)) || !Nc.includes(g.composite.color) || !zc.includes(g.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (g.composite?.maskedBy && (!Array.isArray(g.composite.maskedBy) || g.composite.maskedBy.length > 64 || new Set(g.composite.maskedBy).size !== g.composite.maskedBy.length || g.composite.maskedBy.some(c => !e.meshes.some(v => v.id === c))))
                throw new RangeError("Invalid Part mask sources");
            if (g.composite?.invertMask !== void 0 && typeof g.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (g.offscreen !== void 0 && typeof g.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (i(g, g.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...g.composite ? ["composite"] : [], ...g.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...g.groupMode !== void 0 ? ["groupMode"] : [], ...g.enabled !== void 0 ? ["enabled"] : [], ...g.composite ? ["composite"] : [], ...g.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof g.id != "string" || !g.id || g.id.length > 240 || l.has(g.id) || typeof g.name != "string" || typeof g.visible != "boolean" || !s(g.opacity) || g.drawOrder !== void 0 && (typeof g.drawOrder != "number" || !Number.isFinite(g.drawOrder)))
                throw new RangeError("Invalid part");
            l.add(g.id);
        }
        for (const g of n) {
            const c = new Set([g.id]);
            let v = g.parentId;
            for (; v !== null;) {
                const k = n.find(y => y.id === v);
                if (!k || c.has(v))
                    throw new RangeError("Part cycle or missing parent");
                c.add(v), v = k.parentId;
            }
        }
        const o = t.partForms ?? [];
        if (!Array.isArray(o) || o.length > 256)
            throw new RangeError("Part animation budget");
        const d = new Set;
        for (const g of o) {
            if (i(g, ["partId", "axes", "forms"]), !n.some(c => c.id === g.partId) || d.has(g.partId) || !Array.isArray(g.axes) || g.axes.length > 4 || !Array.isArray(g.forms) || g.forms.length > 256)
                throw new RangeError("Invalid part animation");
            d.add(g.partId);
            for (const c of g.axes) {
                i(c, ["parameterId", "keys"]);
                const v = e.parameters.find(k => k.id === c.parameterId);
                if (!v || !Array.isArray(c.keys) || !c.keys.length || c.keys.length > 32 || c.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < v.min || k > v.max))
                    throw new RangeError("Invalid part axis");
            }
            if (or(g.axes).cellCount !== g.forms.length)
                throw new RangeError("Part form coverage");
            for (const c of g.forms) {
                i(c, ["opacity", ...c.multiply !== void 0 ? ["multiply"] : [], ...c.screen !== void 0 ? ["screen"] : []]);
                for (const v of [c.multiply, c.screen])
                    if (v !== void 0 && (!Array.isArray(v) || v.length !== 3 || !v.every(s)))
                        throw new RangeError("Invalid part RGB");
                if (!s(c.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const u = new Set, _ = t.appearanceForms ?? [];
        if (!Array.isArray(_) || _.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const g of _) {
            if (i(g, ["meshId", "axes", "forms"]), !e.meshes.some(c => c.id === g.meshId) || u.has(g.meshId) || !Array.isArray(g.axes) || g.axes.length > 4 || !Array.isArray(g.forms) || g.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            u.add(g.meshId);
            for (const c of g.axes) {
                i(c, ["parameterId", "keys"]);
                const v = e.parameters.find(k => k.id === c.parameterId);
                if (!v || !Array.isArray(c.keys) || !c.keys.length || c.keys.length > 32 || c.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < v.min || k > v.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (or(g.axes).cellCount !== g.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const c of g.forms) {
                if (i(c, ["opacity", "drawOrder", "multiply", "screen"]), !s(c.opacity) || !Number.isFinite(c.drawOrder) || Math.abs(c.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const v of [c.multiply, c.screen])
                    if (!Array.isArray(v) || v.length !== 3 || !v.every(s))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const p = new Set;
        for (const g of a) {
            if (i(g, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(c => c.id === g.meshId) || p.has(g.meshId) || g.partId !== null && !n.some(c => c.id === g.partId) || typeof g.visible != "boolean" || !s(g.opacity) || typeof g.drawOrder != "number" || !Number.isFinite(g.drawOrder) || Math.abs(g.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(g.blend))
                throw new RangeError("Invalid mesh appearance");
            p.add(g.meshId);
            for (const c of [g.multiply, g.screen])
                if (!Array.isArray(c) || c.length !== 3 || !c.every(s))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function j_(e, t, n) {
        const a = e.authoring?.appearances?.find(l => l.meshId === t), i = a ? { ...a } : { meshId: t, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let s = i.partId;
        for (; s !== null && s !== n;) {
            const l = e.authoring.parts.find(o => o.id === s);
            i.visible &&= l.visible, i.opacity *= l.opacity, s = l.parentId;
        }
        return i;
    }
    const C_ = 32;
    function N_(e, t) { return t.parentId === e.id && Math.hypot(t.head[0] - e.tail[0], t.head[1] - e.tail[1]) <= 1e-5; }
    function z_(e) { return new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...e.authoring?.bones ?? [], ...e.authoring?.layers ?? []].map(t => t.id)); }
    function O_(e) {
        const t = e.authoring;
        if (!t)
            return;
        const n = t.chains ?? [], a = t.skins ?? [], i = t.poses ?? [];
        if (!Array.isArray(n) || !Array.isArray(a) || !Array.isArray(i) || n.length > 256 || a.length > 256 || i.length > 128)
            throw new RangeError("Skeleton collection budget");
        const s = z_(e), l = u => {
            if (typeof u != "string" || !u || u.length > 240 || s.has(u))
                throw new RangeError("Skeleton duplicate ID");
            s.add(u);
        }, o = (u, _) => {
            if (!u || typeof u != "object" || Array.isArray(u) || Object.keys(u).sort().join("|") !== _.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const u of n) {
            if (o(u, ["id", "name", "boneIds", "bend"]), l(u.id), typeof u.name != "string" || !Array.isArray(u.boneIds) || u.boneIds.length < 2 || u.boneIds.length > C_ || ![1, -1].includes(u.bend) || new Set(u.boneIds).size !== u.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let _ = 0; _ < u.boneIds.length; _++) {
                const p = t.bones.find(g => g.id === u.boneIds[_]);
                if (!p)
                    throw new RangeError("Missing chain bone");
                if (_) {
                    const g = t.bones.find(c => c.id === u.boneIds[_ - 1]);
                    if (!N_(g, p))
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(u.boneIds.map(_ => t.bones.find(p => p.id === _).parameterId)).size !== u.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const d = new Set;
        for (const u of a) {
            if (o(u, u.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), u.mode !== void 0 && !["linear", "joint-angle"].includes(u.mode))
                throw new RangeError("Unknown skin mode");
            const _ = e.meshes.find(p => p.id === u.meshId);
            if (!_ || d.has(u.meshId) || !Array.isArray(u.vertices) || u.vertices.length !== _.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (d.add(u.meshId), t.bones.some(p => p.drawableIds.includes(u.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const p of u.vertices) {
                if (!Array.isArray(p) || p.length > 4)
                    throw new RangeError("At most four influences");
                const g = new Set;
                let c = 0;
                for (const v of p) {
                    if (o(v, ["boneId", "weight"]), !t.bones.some(k => k.id === v.boneId) || g.has(v.boneId) || !Number.isFinite(v.weight) || v.weight <= 0 || v.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    g.add(v.boneId), c += v.weight;
                }
                if (u.mode === "joint-angle" && p.length > 1 && (p.length !== 2 || t.bones.find(v => v.id === p[1].boneId)?.parentId !== p[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (p.length && Math.abs(c - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const u of i) {
            if (o(u, ["id", "name", "values"]), l(u.id), typeof u.name != "string" || !u.values || typeof u.values != "object" || Array.isArray(u.values) || Object.keys(u.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [_, p] of Object.entries(u.values)) {
                const g = t.bones.find(v => v.id === _), c = e.parameters.find(v => v.id === g?.parameterId);
                if (!g || !c || typeof p != "number" || !Number.isFinite(p) || p < c.min || p > c.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function S_(e) {
        const t = e.authoring;
        if (!t)
            return;
        if (t.bezierWarps !== void 0) {
            if (!Array.isArray(t.bezierWarps) || t.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const d = new Set;
            for (const u of t.bezierWarps) {
                const _ = u.state, p = t.nativeCascade?.deformers.find(c => c.id === u.id), g = `${u.id}:${u.blendId ?? "base"}:${u.cell}`;
                if (!p || p.type !== "warp" || !Number.isInteger(u.cell) || !(u.blendId ? p.blendShapes?.find(c => c.id === u.blendId)?.forms[u.cell] : p.grid.cells[u.cell]) || d.has(g) || !_ || ![_.rows, _.columns].every(c => Number.isInteger(c) && c >= 1 && c <= 16) || !Array.isArray(_.anchors) || _.anchors.length !== (_.rows + 1) * (_.columns + 1) || !_.handles)
                    throw new RangeError("Invalid Bezier record");
                if (_.residual && _.residual.some(c => !Number.isFinite(c)))
                    throw new RangeError("Invalid Bezier residual");
                d.add(g);
                for (const c of [..._.anchors, ...Object.values(_.handles)])
                    if (!Array.isArray(c) || c.length !== 2 || c.some(v => !Number.isFinite(v)))
                        throw new RangeError("Invalid Bezier point");
                for (let c = 0; c <= _.rows; c++)
                    for (let v = 0; v <= _.columns; v++)
                        for (const k of ["left", "right", "top", "bottom"])
                            if (!_.handles[`${c}:${v}:${k}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (b_(e), t.skeletonCalibration && sf(t.skeletonCalibration), t.skeletonEnabled !== void 0 && typeof t.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const n = (d, u, _ = []) => {
            if (!d || typeof d != "object" || Array.isArray(d) || u.some(p => !(p in d)) || Object.keys(d).some(p => ![...u, ..._].includes(p)))
                throw new RangeError("Invalid authoring fields");
        };
        if (n(t, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), y_(t.regeneration), t.generation !== void 0 && g_(t.generation, t.layers), jc(e), x_(e), Oh(e), __(e), n(t.canvas, ["width", "height"]), !Array.isArray(t.layers) || !Array.isArray(t.bones))
            throw new RangeError("Authoring arrays required");
        for (const d of t.layers)
            n(d, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const d of t.layers)
            d.classificationOverride !== void 0 && Nh(d.classificationOverride), d.tags !== void 0 && Ac(d.tags);
        for (const d of t.bones) {
            if (n(d, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), d.deformerId !== void 0 && (typeof d.deformerId != "string" || !t.nativeCascade?.deformers.some(u => u.id === d.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (d.role !== void 0 && (typeof d.role != "string" || !d.role))
                throw new RangeError("Invalid bone role");
            if (d.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(d.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(d.drawableIds) || d.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(t.canvas.width) || !Number.isInteger(t.canvas.height) || t.canvas.width < 1 || t.canvas.height < 1 || t.canvas.width * t.canvas.height > 16777216 || t.layers.length > 256 || t.bones.length > 256)
            throw new RangeError("Authoring budget");
        const a = new Set, i = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(d => d.id)), s = d => {
            if (typeof d != "string" || !d || d.length > 240 || i.has(d))
                throw new RangeError("Authoring duplicate ID");
            i.add(d);
        };
        function l(d) {
            const u = new Map(d.map(_ => [_.id, _]));
            for (const _ of d) {
                const p = new Set([_.id]);
                let g = _.parentId;
                for (; g !== null;) {
                    if (p.has(g) || !u.has(g))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    p.add(g), g = u.get(g).parentId;
                }
            }
        }
        for (const d of t.layers) {
            if (s(d.id), d.meshId) {
                if (a.has(d.meshId))
                    throw new RangeError("Duplicate layer mesh");
                a.add(d.meshId);
            }
            if (typeof d.name != "string" || typeof d.visible != "boolean" || !["group", "raster"].includes(d.kind) || !Number.isFinite(d.opacity) || d.opacity < 0 || d.opacity > 1 || d.bounds.length !== 4 || !d.bounds.every(Number.isFinite) || d.bounds[2] < d.bounds[0] || d.bounds[3] < d.bounds[1])
                throw new RangeError("Invalid source layer");
            if (d.parentId !== null && !t.layers.some(u => u.id === d.parentId && u.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (d.textureId && !e.textures?.some(u => u.id === d.textureId) || d.meshId && !e.meshes.some(u => u.id === d.meshId))
                throw new RangeError("Missing layer resource");
        }
        O_(e), R_(e), $_(e), k_(e), p_(e), A_(e), I_(e), M_(e), l(t.layers), l(t.bones);
        const o = new Set;
        for (const d of t.bones) {
            if (d.ikTarget && (Object.keys(d.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(d.ikTarget.x) || !Number.isFinite(d.ikTarget.y) || typeof d.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (d.ik && (Object.keys(d.ik).some(_ => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(_)) || !Number.isInteger(d.ik.chainLength) || d.ik.chainLength < 1 || d.ik.chainLength > 32 || !Number.isInteger(d.ik.iterations) || d.ik.iterations < 1 || d.ik.iterations > 256 || !Number.isFinite(d.ik.tolerance) || d.ik.tolerance < 1e-8 || d.ik.tolerance > 1 || ![-1, 0, 1].includes(d.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            s(d.id);
            const u = e.parameters.find(_ => _.id === d.parameterId);
            if (!u || u.min < d.minAngle || u.max > d.maxAngle || typeof d.name != "string" || d.head.length !== 2 || d.tail.length !== 2 || ![...d.head, ...d.tail, d.minAngle, d.maxAngle, d.direction].every(_ => Number.isFinite(Math.fround(_))) || d.minAngle >= d.maxAngle || Math.hypot(d.tail[0] - d.head[0], d.tail[1] - d.head[1]) < 1e-8 || Math.abs(d.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const _ of d.drawableIds) {
                if (o.has(_) || !e.meshes.some(p => p.id === _))
                    throw new RangeError("Invalid or duplicate bone binding");
                o.add(_);
            }
        }
    }
    function St(e) {
        if (bc(e), e.materialLibrary !== void 0 && Ec(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && Ec(e.materialLibrary), S_(e), Ic(e), d_(e), e.schemaVersion !== 1)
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
            if (o.kind === "blend_shape" && (e.meshes.some(d => d.grid.axes.some(u => u.parameterId === o.id)) || e.rotations.some(d => d.angleParameterId === o.id) || e.authoring?.bones.some(d => d.parameterId === o.id) || e.authoring?.appearanceForms?.some(d => d.axes.some(u => u.parameterId === o.id)) || e.authoring?.partForms?.some(d => d.axes.some(u => u.parameterId === o.id)) || e.p1Effects?.physics?.input === o.id || e.p1Effects?.physics?.output === o.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (o.name !== void 0 && (typeof o.name != "string" || !o.name.trim() || o.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![o.min, o.max, o.defaultValue].every(d => Number.isFinite(Math.fround(d))) || o.min >= o.max || o.defaultValue < o.min || o.defaultValue > o.max)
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
            const d = e.p1Effects.physics;
            if (d && (!n.has(d.input) || !n.has(d.output) || d.input === d.output))
                throw new RangeError("Invalid physics references");
        }
        const s = new Map(e.rotations.map(o => [o.id, o]));
        for (const o of e.rotations)
            if (a(o.id), typeof o.transform.flipX != "boolean" || typeof o.transform.flipY != "boolean" || o.angleParameterId !== null && !n.has(o.angleParameterId) || o.angleParameterId === null && o.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(o.degreesPerUnit)) || ![o.transform.angleDegrees, o.transform.scale, o.transform.ox, o.transform.oy].every(d => Number.isFinite(Math.fround(d))))
                throw new RangeError("Invalid rotation reference/value");
        const l = o => {
            const d = new Set;
            for (; o !== null;) {
                if (d.has(o))
                    throw new RangeError("Cyclic parent");
                d.add(o);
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
            let d = 1;
            const u = new Set;
            for (const p of o.grid.axes) {
                if (!n.has(p.parameterId) || u.has(p.parameterId) || !p.keys.length)
                    throw new RangeError("Invalid grid axis");
                u.add(p.parameterId);
                for (let g = 0; g < p.keys.length; g++)
                    if (!Number.isFinite(p.keys[g]) || g > 0 && p.keys[g] <= p.keys[g - 1])
                        throw new RangeError("Invalid keys");
                d *= p.keys.length;
            }
            if (d !== o.grid.cellCount || d > 1e6 || o.forms.length !== d)
                throw new RangeError("Invalid grid size");
            const _ = o.forms[0]?.length ?? 0;
            if (_ !== 0 && _ < 6 || _ > 131072 || _ % 2 || o.forms.some(p => p.length !== _ || p.some(g => !Number.isFinite(g))))
                throw new RangeError("Invalid forms");
            if (o.textureId !== void 0 && (!i.has(o.textureId) || !o.uvs || o.uvs.length !== _ || o.uvs.some(p => !Number.isFinite(p))))
                throw new RangeError("Invalid texture reference/UV");
            if (o.textureId === void 0 && o.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!o.indices.length && _ !== 0 || o.indices.length > 196608 || o.indices.length % 3 || o.indices.some(p => p >= _ / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function hf(e, t, n, a) { St(e); const i = Sh(e, t, n, a); return St(i), i; }
    function Sh(e, t, n, a, i, s, l, o = "reject") {
        const d = e.meshes.find(b => b.id === t);
        if (!d)
            throw new RangeError("Missing mesh");
        const u = d.forms[0].length / 2;
        if (!Array.isArray(n) || n.length < 3 || n.length > 65536 || Object.keys(n).length !== n.length || n.length * 2 * d.forms.length > 16e6 || !Array.isArray(a) || a.length > 3e6 || a.length % 3 || Object.keys(a).length !== a.length || a.some(b => !Number.isInteger(b) || b < 0 || b >= n.length))
            throw new RangeError("Topology source/index budget or shape");
        let _ = 0;
        const p = n.map(b => {
            if (!b || typeof b != "object")
                throw new RangeError("Invalid source");
            let E;
            if (b.kind === "FromOld" && Object.keys(b).sort().join() === "index,kind")
                E = [[b.index, 1]];
            else if (b.kind === "AverageOf" && Object.keys(b).sort().join() === "indices,kind" && Array.isArray(b.indices) && b.indices.length && b.indices.length <= 65536 && Object.keys(b.indices).length === b.indices.length)
                E = b.indices.map(A => [A, 1 / b.indices.length]);
            else if (b.kind === "LerpOf" && Object.keys(b).sort().join() === "a,b,kind,t" && Number.isFinite(b.t) && b.t >= 0 && b.t <= 1)
                E = [[b.a, 1 - b.t], [b.b, b.t]];
            else if (b.kind === "BarycentricOf" && Object.keys(b).sort().join() === "a,b,c,kind,wa,wb,wc" && [b.wa, b.wb, b.wc].every(A => Number.isFinite(A) && A >= 0) && b.wa + b.wb + b.wc > 0)
                E = [[b.a, b.wa], [b.b, b.wb], [b.c, b.wc]];
            else if (b.kind === "WeightedOf" && Object.keys(b).sort().join() === "indices,kind,weights" && Array.isArray(b.indices) && Array.isArray(b.weights) && b.indices.length > 0 && b.indices.length <= 65536 && b.indices.length === b.weights.length && Object.keys(b.indices).length === b.indices.length && Object.keys(b.weights).length === b.weights.length && b.weights.every(A => Number.isFinite(A) && A >= 0) && b.weights.some(A => A > 0))
                E = b.indices.map((A, j) => [A, b.weights[j]]);
            else
                throw new RangeError("Invalid source");
            if (_ += E.length, _ > 1e6 || E.some(([A]) => !Number.isInteger(A) || A < 0 || A >= u))
                throw new RangeError("Source reference budget or index");
            return E.filter(([, A]) => A > 0);
        }), g = Array.from({ length: u }, () => []);
        n.forEach((b, E) => {
            const A = b.kind === "FromOld" ? [b.index] : b.kind === "AverageOf" ? b.indices : [];
            for (const j of A)
                g[j].length || g[j].push(E);
        });
        const c = F_(e, d, p.map(b => b[0][0]), l, i ?? g, o, a, !1);
        if (!s && n.every(b => b.kind === "FromOld"))
            return c;
        const v = b => p.map(E => E.length === 1 ? b[E[0][0]] : E.reduce((A, [j, F]) => A + b[j] * F, 0)), k = b => p.flatMap(E => [0, 1].map(A => E.length === 1 ? b[E[0][0] * 2 + A] : E.reduce((j, [F, N]) => j + b[F * 2 + A] * N, 0))), y = e.authoring;
        return { ...c, meshes: c.meshes.map(b => b.id !== t ? b : { ...b, indices: Uint16Array.from(a), forms: d.forms.map(E => Float32Array.from(k(E))), ...d.uvs ? { uvs: Float32Array.from(k(d.uvs)) } : {} }), ...y ? { authoring: { ...c.authoring, ...y.vertexGroups ? { vertexGroups: y.vertexGroups.map(b => b.meshId !== t ? b : { ...b, weights: v(b.weights) }) } : {}, ...y.skins ? { skins: s ?? y.skins.map(b => b.meshId !== t ? b : { ...b, vertices: p.map(E => {
                                const A = b.vertices[E[0][0]];
                                if (E.every(([N]) => JSON.stringify(b.vertices[N]) === JSON.stringify(A)))
                                    return A.map(N => ({ ...N }));
                                if (E.some(([N]) => !b.vertices[N].length))
                                    throw new RangeError("Cannot interpolate identity and bound skin sources");
                                const j = new Map;
                                E.forEach(([N, q]) => b.vertices[N].forEach(P => j.set(P.boneId, (j.get(P.boneId) ?? 0) + P.weight * q)));
                                const F = [...j].filter(([, N]) => N > 0).sort(([N], [q]) => N.localeCompare(q)).map(([N, q]) => ({ boneId: N, weight: q }));
                                if (F.length > 4)
                                    throw new RangeError("Source exceeds four skin influences budget");
                                if (b.mode === "joint-angle" && F.length > 1) {
                                    const N = new Map(y.bones.map(q => [q.id, q]));
                                    if (F.length !== 2)
                                        throw new RangeError("Joint-angle sources require one parent-child pair");
                                    if (N.get(F[0].boneId)?.parentId === F[1].boneId)
                                        F.reverse();
                                    else if (N.get(F[1].boneId)?.parentId !== F[0].boneId)
                                        throw new RangeError("Joint-angle sources require one parent-child pair");
                                }
                                return F;
                            }) }) } : {}, ...y.objectBlendShapes ? { objectBlendShapes: y.objectBlendShapes.map(b => b.target.kind !== "mesh" || b.target.id !== t ? b : { ...b, binding: { ...b.binding, forms: b.binding.forms.map(E => E?.positions ? { ...E, positions: k(E.positions) } : E) } }) } : {}, ...y.objectChannelOverrides ? { objectChannelOverrides: y.objectChannelOverrides.map(b => b.target.kind !== "mesh" || b.target.id !== t || !b.channels.positions ? b : { ...b, channels: { ...b.channels, positions: k(b.channels.positions) } }) } : {} } } : {} };
    }
    function uf(e, t, n, a = !1, i = "reject") {
        if (i !== "reject" && i !== "remove" && i !== "cascade")
            throw new RangeError("Unsupported empty glue policy");
        const s = e.authoring?.glues;
        if (!s)
            return e;
        const l = new Set, o = { ...e, authoring: { ...e.authoring, glues: s.map(d => {
                    if (d.meshA !== t && d.meshB !== t)
                        return d;
                    const u = [], _ = new Map;
                    for (const p of d.pairs) {
                        const g = d.meshA === t ? n[p.a] : [p.a], c = d.meshB === t ? n[p.b] : [p.b];
                        if ((!g.length || !c.length) && !a)
                            throw new RangeError("Cannot delete a vertex participating in a glue pair without drop-pairs policy");
                        for (const v of g)
                            for (const k of c) {
                                const y = `${v}:${k}`, M = _.get(y);
                                if (M) {
                                    if (M.weightA !== p.weightA || M.weightB !== p.weightB)
                                        throw new RangeError("Conflicting seam pair weights after remap");
                                    continue;
                                }
                                if (u.length >= 4096)
                                    throw new RangeError("Seam pair budget exceeded");
                                _.set(y, p), u.push({ ...p, a: v, b: k });
                            }
                    }
                    if (!u.length) {
                        if (!a || i !== "remove" && i !== "cascade")
                            throw new RangeError("Seam edit would empty glue; remove glue explicitly first");
                        const p = e.authoring;
                        if (i === "remove" && (p.objectBlendShapes?.some(g => g.target.kind === "glue" && g.target.id === d.id) || p.objectChannelOverrides?.some(g => g.target.kind === "glue" && g.target.id === d.id)))
                            throw new RangeError("Cannot remove referenced empty glue");
                        return l.add(d.id), null;
                    }
                    return { ...d, pairs: u };
                }).filter(d => d !== null) } };
        if (i === "cascade" && l.size) {
            const d = o.authoring;
            return { ...o, authoring: { ...d, ...d.objectBlendShapes ? { objectBlendShapes: d.objectBlendShapes.filter(u => u.target.kind !== "glue" || !l.has(u.target.id)) } : {}, ...d.objectChannelOverrides ? { objectChannelOverrides: d.objectChannelOverrides.filter(u => u.target.kind !== "glue" || !l.has(u.target.id)) } : {} } };
        }
        return o;
    }
    function q_(e, t, n) {
        St(e);
        const a = e.meshes.find(o => o.id === t);
        if (!a)
            throw new RangeError("Missing mesh");
        const i = a.forms[0].length / 2;
        if (!Array.isArray(n) || n.length !== i || Object.keys(n).length !== i || n.some(o => !Number.isInteger(o) || o < 0 || o >= i) || new Set(n).size !== i)
            throw new RangeError("Vertex order must be a complete permutation");
        const s = new Int32Array(i);
        n.forEach((o, d) => { s[o] = d; });
        const l = Sh(e, t, n.map(o => ({ kind: "FromOld", index: o })), Array.from(a.indices, o => s[o]));
        return St(l), l;
    }
    function F_(e, t, n, a, i, s = "reject", l, o = !0) {
        const d = t.id, u = new Int32Array(t.forms[0].length / 2).fill(-1);
        if (n.forEach((c, v) => { u[c] = v; }), n.length < 3)
            throw new RangeError("Must retain at least three vertices");
        e = uf(e, d, i ?? Array.from(u, c => c < 0 ? [] : [c]), a === "drop-pairs", s);
        let _ = [];
        for (let c = 0; c < t.indices.length; c += 3) {
            const v = u[t.indices[c]], k = u[t.indices[c + 1]], y = u[t.indices[c + 2]];
            v !== -1 && k !== -1 && y !== -1 && _.push(v, k, y);
        }
        if (l && (_ = Array.from(l)), !_.length)
            throw new RangeError("Must retain at least one triangle");
        const p = c => { const v = new Float32Array(n.length * 2); return n.forEach((k, y) => { v[y * 2] = c[k * 2], v[y * 2 + 1] = c[k * 2 + 1]; }), v; }, g = { ...t, forms: t.forms.map(p), indices: Uint16Array.from(_), ...t.uvs ? { uvs: p(t.uvs) } : {} };
        return Oc(e, d, g, n.map(c => [{ index: c, weight: 1 }]), o);
    }
    function Oc(e, t, n, a, i = !0) {
        const s = e.meshes.find(_ => _.id === t);
        if (!s || a.length !== n.forms[0].length / 2)
            throw new RangeError("Invalid provenance size");
        const l = s.forms[0].length / 2;
        for (const _ of a)
            if (!_.length || _.some(p => !Number.isInteger(p.index) || p.index < 0 || p.index >= l || !Number.isFinite(p.weight) || p.weight <= 0) || Math.abs(_.reduce((p, g) => p + g.weight, 0) - 1) > 1e-9)
                throw new RangeError("Invalid vertex provenance");
        const o = _ => a.flatMap(p => [0, 1].map(g => p.reduce((c, v) => c + _[v.index * 2 + g] * v.weight, 0))), d = e.authoring, u = { ...e, meshes: e.meshes.map(_ => _.id === t ? n : _), ...d ? { authoring: { ...d, ...d.objectBlendShapes ? { objectBlendShapes: d.objectBlendShapes.map(_ => _.target.kind !== "mesh" || _.target.id !== t ? _ : { ..._, binding: { ..._.binding, forms: _.binding.forms.map(p => p?.positions ? { ...p, positions: o(p.positions) } : p) } }) } : {}, ...d.objectChannelOverrides ? { objectChannelOverrides: d.objectChannelOverrides.map(_ => _.target.kind !== "mesh" || _.target.id !== t || !_.channels.positions ? _ : { ..._, channels: { ..._.channels, positions: o(_.channels.positions) } }) } : {}, ...d.skins ? { skins: d.skins.map(_ => _.meshId !== t ? _ : { ..._, vertices: a.map(p => {
                                const g = new Map;
                                for (const { index: c, weight: v } of p)
                                    for (const k of _.vertices[c])
                                        g.set(k.boneId, (g.get(k.boneId) ?? 0) + k.weight * v);
                                return Array.from(g, ([c, v]) => ({ boneId: c, weight: v })).filter(c => c.weight > 0);
                            }) }) } : {}, ...d.vertexGroups ? { vertexGroups: d.vertexGroups.map(_ => _.meshId !== t ? _ : { ..._, weights: a.map(p => p.reduce((g, c) => g + _.weights[c.index] * c.weight, 0)) }) } : {} } } : {} };
        return i && St(u), u;
    }
    function T_(e, t, n, a, i) {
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
                    const d = e.inverse(t[o], -t[o + 1], [s[o], s[o + 1]], !0);
                    s[o] = d.local[0], s[o + 1] = d.local[1];
                }
        }
        return s;
    }
    function P_(e) { const t = new Set, n = s => { s && t.add(s); }, a = s => s.axes.forEach(l => n(l.parameterId)); e.rotations.forEach(s => n(s.angleParameterId)), e.meshes.forEach(s => a(s.grid)); const i = e.authoring; return i?.bones.forEach(s => n(s.parameterId)), i?.warps?.forEach(a), i?.swings?.forEach(s => { n(s.parameterId), s.swingNative?.parameterIds.forEach(n); }), i?.modelPresets?.forEach(s => Object.keys(s.parameters).forEach(n)), i?.motions?.forEach(s => s.curves.forEach(l => n(l.parameterId))), i?.parameterSprings?.forEach(s => { n(s.input), n(s.output); }), i?.nativeCascade?.deformers.forEach(s => a(s.grid)), i?.nativeCascade?.deformers.forEach(s => { s.blendShapes?.forEach(l => { n(l.parameterId), l.limits?.forEach(o => n(o.parameterId)); }); }), i?.appearanceForms?.forEach(s => a(s)), i?.partForms?.forEach(s => a(s)), i?.objectBlendShapes?.forEach(s => { n(s.binding.parameterId), s.binding.limits?.forEach(l => n(l.parameterId)); }), i?.hairPhysics?.forEach(s => { n(s.output), s.inputs.forEach(l => n(l.parameterId)); }), n(e.p1Effects?.physics?.input), n(e.p1Effects?.physics?.output), t; }
    const Hi = [1, 0, 0, 1, 0, 0];
    function Rl(e, t) { const [n, a, i, s, l, o] = e, [d, u, _, p, g, c] = t; return [n * d + i * u, a * d + s * u, n * _ + i * p, a * _ + s * p, n * g + i * c + l, a * g + s * c + o]; }
    function gs(e, t, n) { return [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]]; }
    function ff(e) {
        const [t, n, a, i, s, l] = e, o = t * i - n * a, d = Math.max(Math.abs(t), Math.abs(n), Math.abs(a), Math.abs(i));
        if (!e.every(Number.isFinite) || !d || Math.abs(o) <= 1e-12 * d * d)
            throw new RangeError("Singular transform");
        return [i / o, -n / o, -a / o, t / o, (a * l - i * s) / o, (n * s - t * l) / o];
    }
    const vs = .001, L_ = .0015;
    function D_(e, t) {
        const n = t, a = e.length;
        if (a === 0)
            return { index: 0, fraction: 0 };
        const i = e[0];
        if (a === 1)
            return n > i - vs && n < i + vs ? { index: 0, fraction: 0 } : null;
        if (n < i - vs || n >= e[a - 1] + vs)
            return null;
        if (n < i + vs)
            return { index: 0, fraction: 0 };
        let s = 1;
        for (; s < a && e[s] + vs <= n;)
            s++;
        if (n <= e[s] - vs) {
            const l = e[s] - e[s - 1];
            return { index: s - 1, fraction: l >= L_ ? (n - e[s - 1]) / l : 0 };
        }
        return { index: s, fraction: 0 };
    }
    const Sc = Math.fround;
    function ln(e, t) {
        let n = [{ linearIndex: 0, weight: 1 }], a = 1;
        for (const i of e.axes) {
            const s = t[i.parameterId];
            if (s === void 0)
                throw new RangeError(`Missing parameter: ${i.parameterId}`);
            const l = D_(i.keys, s);
            if (!l)
                return null;
            if (l.fraction > 0) {
                const o = [];
                for (const d of n)
                    o.push({ linearIndex: d.linearIndex + l.index * a, weight: d.weight * (1 - l.fraction) }), o.push({ linearIndex: d.linearIndex + (l.index + 1) * a, weight: d.weight * l.fraction });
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
        const i = ln(e, n);
        if (!i)
            return null;
        const s = new Float32Array(a);
        for (const l of i) {
            const o = t[l.linearIndex];
            if (!o)
                throw new RangeError("Missing selected cell");
            for (let d = 0; d < a; d++)
                s[d] = Sc(s[d] + Sc(o[d] * l.weight));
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
    function B_(e, t) { return cf({ axes: e }, t)?.[0]?.linearIndex ?? null; }
    function cf(e, t) {
        const n = Object.create(null);
        for (const a of e.axes)
            n[a.parameterId] = t(a.parameterId);
        return ln({ axes: e.axes }, n);
    }
    function H_(e, t, n, a, i = null) { return Y_(e, t, a, i) ?? n; }
    function Y_(e, t, n, a = null) {
        if (a?.kind === "Scalar")
            return a.value;
        const i = e.get(t);
        if (!i)
            return null;
        const s = cf(i, n);
        if (!s)
            return null;
        const l = Wo(i);
        let o = 0, d = !1;
        for (const u of s) {
            const _ = l.get(u.linearIndex)?.form;
            _?.kind === "Scalar" && (d = !0, o += _.value * u.weight);
        }
        return d ? o : null;
    }
    function G_(e, t, n, a, i = null) {
        if (i?.kind === "Color")
            return i.color;
        const s = e.get(t);
        if (!s)
            return n;
        const l = cf(s, a);
        if (!l)
            return n;
        const o = Wo(s);
        let d = 0, u = 0, _ = 0, p = !1;
        for (const g of l) {
            const c = o.get(g.linearIndex)?.form;
            if (c?.kind !== "Color")
                continue;
            p = !0;
            const v = c.color;
            d += v.red * g.weight, u += v.green * g.weight, _ += v.blue * g.weight;
        }
        return p ? { red: d, green: u, blue: _ } : n;
    }
    function Fc(e, t, n, a, i = null) {
        if (i?.kind === "Flag")
            return i.flag;
        const s = e.get(t);
        if (!s)
            return n;
        const l = B_(s.axes, a);
        if (l === null)
            return n;
        const o = Wo(s).get(l)?.form;
        return o?.kind === "Flag" ? o.flag : n;
    }
    function X_(e, t) {
        const n = e.geometryGrid;
        if (!n)
            return null;
        const a = ln({ axes: n.axes }, Object.fromEntries(n.axes.map(l => [l.parameterId, t(l.parameterId)])));
        if (!a)
            return null;
        const i = new Float32Array(n.cells[0]?.form.positionDeltas.length ?? 0), s = Wo(n);
        for (const l of a) {
            const o = s.get(l.linearIndex)?.form;
            if (o)
                for (let d = 0; d < i.length; d++)
                    i[d] = i[d] + l.weight * o.positionDeltas[d];
        }
        return i;
    }
    function U_(e, t) {
        const n = X_(e, t);
        if (e.geometryGrid && n === null)
            return null;
        const a = e.mesh.positions.slice();
        if (n)
            for (let i = 0; i < a.length; i++)
                a[i] = a[i] + (n[i] ?? 0);
        return a;
    }
    function W_(e, t) {
        if (!e)
            return null;
        const n = ln({ axes: e.axes }, Object.fromEntries(e.axes.map(s => [s.parameterId, t(s.parameterId)])));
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
    function K_(e, t) {
        if (!e)
            return null;
        const n = ln({ axes: e.axes }, Object.fromEntries(e.axes.map(u => [u.parameterId, t(u.parameterId)])));
        if (!n)
            return null;
        const a = Wo(e);
        let i = 0, s = 0, l = 0, o = 0, d = !1;
        for (const u of n) {
            const _ = a.get(u.linearIndex)?.form;
            _ && (d = !0, i += u.weight * _.originX, s += u.weight * _.originY, l += u.weight * _.angle, o += u.weight * _.scale);
        }
        return d ? { originX: i, originY: s, angle: l, scale: o } : null;
    }
    const lr = Math.imul, ws = e => e | 0;
    function qh(e, t, n, a, i, s, l, o) {
        if (i < 0 || s < 0 || i >= 1 || s >= 1)
            return !1;
        const d = t + 1 | 0, u = t * i, _ = n * s, p = u - ws(u), g = _ - ws(_), c = lr(ws(_), d) + ws(u) | 0, v = lr(c, 2), k = lr(c + 1 | 0, 2), y = lr(c + d | 0, 2), M = lr((c + d | 0) + 1 | 0, 2);
        if (a) {
            const b = 1 - g;
            l[o] = e[k] * p * b + e[v] * (1 - p) * b + e[y] * (1 - p) * g + e[M] * p * g, l[o + 1 | 0] = b * e[k + 1 | 0] * p + e[v + 1 | 0] * (1 - p) * b + (1 - p) * e[y + 1 | 0] * g + p * e[M + 1 | 0] * g;
        }
        else if (p + g <= 1)
            l[o] = e[k] * p + e[v] * (1 - p - g) + e[y] * g, l[o + 1 | 0] = (1 - p - g) * e[v + 1 | 0] + e[k + 1 | 0] * p + e[y + 1 | 0] * g;
        else {
            const b = p - 1 + g;
            l[o] = e[y] * (1 - p) + e[M] * b + e[k] * (1 - g), l[o + 1 | 0] = b * e[M + 1 | 0] + (1 - p) * e[y + 1 | 0] + (1 - g) * e[k + 1 | 0];
        }
        return !0;
    }
    function Fh(e, t, n, a, i, s, l) {
        const o = t + 1 | 0, d = lr(n, o), u = e[0], _ = e[1], p = e[lr(t, 2)], g = e[lr(t, 2) + 1 | 0], c = e[lr(d, 2)], v = e[lr(d, 2) + 1 | 0], k = e[lr(t + d | 0, 2)], y = e[lr(t + d | 0, 2) + 1 | 0], M = t * a, b = n * i, E = (k - u + (p - c)) * .5, A = (k - u - (p - c)) * .5, j = (y - _ + (g - v)) * .5, F = (y - _ - (g - v)) * .5, N = (u + p + c + k) * .25 - (k - u) * .5, q = (_ + g + v + y) * .25 - (y - _) * .5;
        if (a <= -2 || a >= 3 || i <= -2 || i >= 3) {
            s[l] = E * a + N + A * i, s[l + 1 | 0] = F * i + j * a + q;
            return;
        }
        let P = 0, ne = 0, B = 0, ue = 0, K = 0, he = 0, me = 0, J = 0, _e = 0, ae = 0;
        if (a <= 0)
            if (P = (a + 2) * .5, _e = N - 2 * E, ae = q - 2 * j, i <= 0)
                me = u, J = _, ne = (i + 2) * .5, K = N - 2 * A, B = _e - 2 * A, he = q - 2 * F, ue = ae - 2 * F;
            else if (i < 1) {
                let W = ws(b), Re, qe;
                n === W ? (W = n - 1 | 0, qe = n, Re = n) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = b - W;
                const De = W / n;
                K = e[lr(lr(W, o), 2)], he = e[lr(lr(W, o), 2) + 1 | 0], me = e[lr(lr(qe, o), 2)], J = e[lr(lr(qe, o), 2) + 1 | 0], B = De * A + _e, ue = De * F + ae, _e = Re / n * A + _e, ae = Re / n * F + ae;
            }
            else
                K = c, he = v, ne = (i - 1) * .5, B = _e + A, ue = ae + F, _e = 3 * A + _e, me = 3 * A + N, ae = 3 * F + ae, J = 3 * F + q;
        else if (a < 1)
            if (i <= 0) {
                let W = ws(M), Re, qe, De;
                t === W ? (W = t - 1 | 0, Re = p, qe = g, De = t) : (Re = e[lr(W + 1 | 0, 2)], qe = e[lr(W + 1 | 0, 2) + 1 | 0], De = W + 1 | 0), J = qe, ne = (i + 2) * .5, P = M - W;
                const mt = W / t;
                _e = e[lr(W, 2)], ae = e[lr(W, 2) + 1 | 0], me = Re, B = mt * E + N - 2 * A, ue = mt * j + q - 2 * F, K = De / t * E + N - 2 * A, he = De / t * j + q - 2 * F;
            }
            else if (i >= 1) {
                let W = ws(M), Re, qe;
                t === W ? (W = t - 1 | 0, qe = t, Re = t) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = (i - 1) * .5, P = M - W;
                const De = W / t;
                B = e[lr(W + d | 0, 2)], ue = e[lr(W + d | 0, 2) + 1 | 0], K = e[lr(d + qe | 0, 2)], he = e[lr(d + qe | 0, 2) + 1 | 0], me = Re / t * E + N + 3 * A, _e = De * E + N + 3 * A, ae = De * j + q + 3 * F, J = Re / t * j + q + 3 * F;
            }
            else {
                s[l] = N + E * a + A * i, s[l + 1 | 0] = q + F * i + j * a;
                return;
            }
        else if (P = (a - 1) * .5, me = 3 * E + N, J = 3 * j + q, i <= 0)
            _e = p, ae = g, ne = (i + 2) * .5, B = N + E - 2 * A, K = me - 2 * A, he = J - 2 * F, ue = q + j - 2 * F;
        else if (i < 1) {
            let W = ws(b), Re, qe;
            n === W ? (W = n - 1 | 0, qe = n, Re = n) : (qe = W + 1 | 0, Re = W + 1 | 0), ne = b - W, B = e[lr(lr(W, o) + t | 0, 2)], ue = e[lr(lr(W, o) + t | 0, 2) + 1 | 0], _e = e[lr(lr(qe, o) + t | 0, 2)], ae = e[lr(lr(qe, o) + t | 0, 2) + 1 | 0];
            const De = W / n;
            K = De * A + me, he = De * F + J, me = Re / n * A + me, J = Re / n * F + J;
        }
        else
            B = k, ue = y, ne = (i - 1) * .5, K = me + A, he = J + F, _e = N + E + 3 * A, me = 3 * A + me, ae = q + j + 3 * F, J = 3 * F + J;
        P + ne <= 1 ? (s[l] = (K - B) * P + B + (_e - B) * ne, s[l + 1 | 0] = (he - ue) * P + ue + (ae - ue) * ne) : (s[l] = (_e - me) * (1 - P) + me + (K - me) * (1 - ne), s[l + 1 | 0] = (1 - P) * (ae - J) + J + (1 - ne) * (he - J));
    }
    const Tc = Math.imul;
    function ys(e, t, n, a, i, s, l, o) { qh(e, t, n, a, i, s, l, o) || Fh(e, t, n, i, s, l, o); }
    function J_(e, t, n, a, i, s) {
        var l = df(e.cp), o = a[i], d = a[i + 1 | 0], u = o, _ = d, p = 34028235e31, g = 0;
        if (g < 20)
            e: do {
                g = g + 1 | 0, ys(e.cp, e.cols, e.rows, e.bilinear, o, d, s, 0);
                var c = s[0] - t, v = s[1] - n, k = c * c + v * v;
                if (k < p && (p = k, u = o, _ = d), k <= l)
                    break e;
                ys(e.cp, e.cols, e.rows, e.bilinear, o + 1e-4, d, s, 0);
                var y = (s[0] - (c + t)) / 1e-4, M = (s[1] - (v + n)) / 1e-4;
                ys(e.cp, e.cols, e.rows, e.bilinear, o, d + 1e-4, s, 0);
                var b = (s[0] - (c + t)) / 1e-4, E = (s[1] - (v + n)) / 1e-4, A = y * E - b * M;
                if (Math.abs(A) < 1e-12)
                    break e;
                var j = (-c * E + b * v) / A, F = (-v * y + M * c) / A, N = j * j + F * F, q = Math.sqrt(N);
                if (q > .5) {
                    var P = .5 / q;
                    j = j * P, F = F * P;
                }
                o = o + j, d = d + F;
            } while (g < 20);
        a[i] = u, a[i + 1 | 0] = _;
    }
    function Z_(e, t, n, a, i, s, l) {
        var o = a[i], d = a[i + 1 | 0], u = o, _ = d, p = 34028235e31, g = 0;
        if (g < 24)
            e: do {
                g = g + 1 | 0, ys(e.cp, e.cols, e.rows, e.bilinear, o, d, l, 0);
                var c = l[0] - t, v = l[1] - n, k = c * c + v * v;
                if (k < p && (p = k, u = o, _ = d), k <= s)
                    break e;
                ys(e.cp, e.cols, e.rows, e.bilinear, o + 1e-4, d, l, 0);
                var y = (l[0] - (c + t)) / 1e-4, M = (l[1] - (v + n)) / 1e-4;
                ys(e.cp, e.cols, e.rows, e.bilinear, o, d + 1e-4, l, 0);
                var b = (l[0] - (c + t)) / 1e-4, E = (l[1] - (v + n)) / 1e-4, A = y * E - b * M;
                if (Math.abs(A) < 1e-12)
                    break e;
                o = o + (-c * E + b * v) / A, d = d + (-v * y + M * c) / A;
            } while (g < 24);
        a[i] = u, a[i + 1 | 0] = _;
    }
    function df(e) {
        var t = 34028235e31, n = -34028235e31, a = 34028235e31, i = -34028235e31, s = e.length / 2 | 0, l = 0;
        if (l < s)
            do {
                var o = l;
                l = l + 1 | 0;
                var d = e[Tc(o, 2)], u = e[Tc(o, 2) + 1 | 0], _ = t;
                t = Math.min(_, d);
                var p = n;
                n = Math.max(p, d);
                var g = a;
                a = Math.min(g, u);
                var c = i;
                i = Math.max(c, u);
            } while (l < s);
        var v = n - t, k = i - a, y = Math.max(v, k), M = 1e-5 * y, b = Math.max(M, 1e-6);
        return b * b;
    }
    function Q_(e, t, n, a, i, s) {
        if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || e.length !== 2 * (t + 1) * (n + 1) || [...e, ...i, ...s].some(u => !Number.isFinite(u)))
            throw new RangeError("Invalid inverse input");
        const l = Float32Array.from(s);
        J_({ cp: e, cols: t, rows: n, bilinear: a }, Math.fround(i[0]), Math.fround(i[1]), l, 0, new Float32Array(8));
        const o = new Float32Array(2);
        ys(e, t, n, a, l[0], l[1], o, 0);
        const d = Math.hypot(o[0] - i[0], o[1] - i[1]);
        return { local: l, residual: d, converged: d * d <= df(e) };
    }
    function V_(e, t, n, a, i, s) {
        if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || e.length !== 2 * (t + 1) * (n + 1) || [...e, ...i, ...s].some(_ => !Number.isFinite(_)))
            throw new RangeError("Invalid inverse input");
        const l = Float32Array.from(s), o = df(e);
        Z_({ cp: e, cols: t, rows: n, bilinear: a }, Math.fround(i[0]), Math.fround(i[1]), l, 0, o, new Float32Array(8));
        const d = new Float32Array(2);
        ys(e, t, n, a, l[0], l[1], d, 0);
        const u = Math.hypot(d[0] - i[0], d[1] - i[1]);
        return { local: l, residual: u, converged: u * u <= o };
    }
    const Mr = Math.fround;
    function _f(e) {
        const { angleDegrees: t, scale: n, flipX: a, flipY: i, ox: s, oy: l } = e;
        if (![t, n, s, l].every(c => Number.isFinite(Mr(c))))
            throw new RangeError("Invalid rotation");
        const o = Mr(Mr(Mr(t) * Mr(3.1415927)) / Mr(180)), d = Mr(Math.sin(o)), u = Mr(Math.cos(o)), _ = Mr(n), p = a ? -1 : 1, g = i ? -1 : 1;
        return { c12: Mr(Mr(u * _) * p), c13: Mr(Mr(g * u) * _), c14: Mr(Mr(p * _) * d), c15: Mr(Mr(-d * _) * g), ox: Mr(s), oy: Mr(l) };
    }
    function Pc(e, t, n) { return t = Mr(t), n = Mr(n), [Mr(Mr(Mr(e.c15 * n) + Mr(e.c12 * t)) + e.ox), Mr(Mr(Mr(n * e.c13) + Mr(t * e.c14)) + e.oy)]; }
    const dr = Math.fround, jl = dr(3.1415927);
    function ep(e, t) {
        const n = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || n.length !== 2 * (e.cols + 1) * (e.rows + 1) || n.some(a => !Number.isFinite(a)))
            throw new RangeError("Invalid cascade lattice");
        if (t)
            for (let a = 0; a < n.length; a += 2) {
                const i = t.apply(n[a], n[a + 1]);
                n[a] = i[0], n[a + 1] = i[1];
            }
        return { type: "warp", accY: t?.accY ?? 1, inverse(a, i, s, l = !1) { const o = (l ? V_ : Q_)(n, e.cols, e.rows, e.bilinear, [a, i], s); return { ...o, local: [o.local[0], o.local[1]] }; }, apply(a, i) { const s = new Float32Array(2); return qh(n, e.cols, e.rows, e.bilinear, dr(a), dr(i), s, 0) || Fh(n, e.cols, e.rows, dr(a), dr(i), s, 0), [s[0], s[1]]; } };
    }
    function tp(e, t) {
        const n = e.transform;
        let a = dr(n.ox), i = dr(n.oy), s = dr(n.angleDegrees);
        const l = dr((t?.accY ?? 1) * dr(n.scale));
        if (t) {
            const d = dr(t.type === "rotation" ? -10 : -.1), u = t.apply(a, i);
            let _ = 0, p = 0, g = dr(1);
            for (let v = 0; v < 10; v++) {
                let k = t.apply(a, dr(i + dr(d * g)));
                if (_ = dr(k[0] - u[0]), p = dr(k[1] - u[1]), _ !== 0 || p !== 0 || (k = t.apply(a, dr(i - dr(d * g))), _ = dr(u[0] - k[0]), p = dr(u[1] - k[1]), _ !== 0 || p !== 0))
                    break;
                g = dr(g * dr(.1));
            }
            let c = dr(dr(Math.atan2(d, 0)) - dr(Math.atan2(p, _)));
            for (; c > jl;)
                c = dr(c - dr(2 * jl));
            for (; c < -jl;)
                c = dr(c + dr(2 * jl));
            s = dr(s - dr(dr(c * 180) / jl)), a = u[0], i = u[1];
        }
        const o = _f({ ...n, angleDegrees: s, scale: l, ox: a, oy: i });
        return { type: "rotation", accY: l, apply: (d, u) => Pc(o, d, u), inverse(d, u, _) {
                const p = o.c12 * o.c13 - o.c15 * o.c14;
                if (Math.abs(p) < 1e-12)
                    return { local: _, residual: Math.hypot(d - o.ox, u - o.oy), converged: !1 };
                const g = d - o.ox, c = u - o.oy, v = [dr((g * o.c13 - o.c15 * c) / p), dr((o.c12 * c - o.c14 * g) / p)], k = Pc(o, ...v);
                return { local: v, residual: Math.hypot(k[0] - d, k[1] - u), converged: !0 };
            } };
    }
    function rp(e) {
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
            const d = o.parentId === null ? void 0 : i(o.parentId), u = o.type === "warp" ? ep(o, d) : tp(o, d);
            return a.delete(s), n.set(s, u), u;
        };
        for (const s of e)
            i(s.id);
        return n;
    }
    function Cl(e) {
        const t = or(e.axes), n = Array(t.cellCount);
        for (const a of e.cells) {
            if (a.coordinate.length !== t.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let i = 0;
            for (let s = 0; s < a.coordinate.length; s++) {
                const l = a.coordinate[s];
                if (!Number.isInteger(l) || l < 0 || l >= t.axes[s].keys.length)
                    throw new RangeError("Rig coordinate");
                i += l * t.axes.slice(0, s).reduce((o, d) => o * d.keys.length, 1);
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
    function np(e, t = {}) {
        const n = {};
        for (const i of e.parameters) {
            const s = t[i.id] ?? i.default;
            if (!Number.isFinite(s))
                throw new RangeError("Invalid rig parameter");
            n[i.id] = Math.fround(Math.max(i.minimum, Math.min(i.maximum, s)));
        }
        return { nodes: e.deformers.map(i => {
                const s = Cl(i.grid), l = or(i.grid.axes), o = p => ({ axes: l.axes, cells: i.grid.cells.map(g => ({ coordinate: g.coordinate, form: p(g.form) })) }), d = p => n[p] ?? 0;
                if (i.type === "warp") {
                    const p = W_(o(g => ({ controlPoints: Float32Array.from(g.controlPoints ?? []) })), d);
                    if (!p)
                        throw new RangeError("Missing warp form");
                    return { id: i.id, parentId: i.parentId, type: "warp", cols: i.columns, rows: i.rows, bilinear: i.bilinear ?? !1, controlPoints: p };
                }
                const u = K_(o(p => ({ originX: p.origin?.[0] ?? 0, originY: p.origin?.[1] ?? 0, angle: p.angleDegrees ?? 0, scale: p.scale ?? 1 })), d);
                if (!u)
                    throw new RangeError("Missing rotation form");
                let _ = 0;
                for (let p = 0; p < l.axes.length; p++) {
                    const g = l.axes[p], c = n[g.parameterId];
                    let v = 0;
                    for (; v + 1 < g.keys.length && g.keys[v + 1] <= c;)
                        v++;
                    _ += v * l.axes.slice(0, p).reduce((k, y) => k * y.keys.length, 1);
                }
                return { id: i.id, parentId: i.parentId, type: "rotation", transform: { ox: u.originX, oy: u.originY, angleDegrees: Math.fround((i.baseAngle ?? 0) + u.angle), scale: u.scale, flipX: s[_].reflectX ?? !1, flipY: s[_].reflectY ?? !1 } };
            }), values: n };
    }
    function Ko(e, t = {}) { const { nodes: n, values: a } = np(e, t); return { worlds: rp(n), values: a }; }
    function ap(e, t = {}) {
        const { worlds: n, values: a } = Ko(e, t);
        return e.drawables.map(i => {
            Cl(i.grid);
            const s = U_({ mesh: { positions: new Float32Array(i.positions) }, geometryGrid: { axes: or(i.grid.axes).axes, cells: i.grid.cells.map(d => ({ coordinate: d.coordinate, form: { positionDeltas: new Float32Array(d.form.vertexOffsets ?? i.positions.map(() => 0)) } })) } }, d => a[d] ?? 0);
            if (!s || s.length !== i.positions.length)
                throw new RangeError("Invalid mesh form");
            const l = new Float32Array(s.length), o = i.parentId === null ? void 0 : n.get(i.parentId);
            if (i.parentId !== null && !o)
                throw new RangeError("Missing mesh parent");
            for (let d = 0; d < l.length; d += 2) {
                const u = s[d], _ = s[d + 1], p = o?.apply(u, _) ?? [u, _];
                l[d] = p[0], l[d + 1] = -p[1];
            }
            return { id: i.id, positions: l };
        });
    }
    function ip(e, t, n, a) {
        const i = new Map;
        for (const u of [t, n])
            for (const _ of u.grid.axes) {
                const p = i.get(_.parameterId) ?? [];
                for (const g of _.keys)
                    p.some(c => Math.abs(c - g) < .001) || p.push(g);
                i.set(_.parameterId, p);
            }
        const s = or([...i].map(([u, _]) => ({ parameterId: u, keys: _.sort((p, g) => p - g) })));
        if (s.cellCount > 4096)
            throw new RangeError("Native regeneration form budget");
        const l = (u, _) => {
            const p = or(u.grid.axes), g = Cl(u.grid), c = { ..._ };
            for (const y of p.axes)
                c[y.parameterId] = Math.min(y.keys.at(-1), Math.max(y.keys[0], _[y.parameterId]));
            const v = y => {
                const M = sa(p, g.map(b => { const E = y(b); return new Float32Array(E.length % 2 ? [...E, 0] : E); }), c);
                if (!M)
                    throw new RangeError("Native regeneration sampling failed");
                return Array.from(M).slice(0, y(g[0]).length);
            }, k = y => v(M => [y(M)])[0];
            return { origin: v(y => y.origin ?? [0, 0]), angleDegrees: k(y => y.angleDegrees ?? 0), scale: k(y => y.scale ?? 1), ...u.type === "warp" ? { controlPoints: v(y => y.controlPoints) } : {}, opacity: k(y => y.opacity ?? 1), multiplyColor: v(y => y.multiplyColor ?? [1, 1, 1, 1]), screenColor: v(y => y.screenColor ?? [0, 0, 0, 0]), reflectX: ln(p, c).every(y => y.weight <= 0 || g[y.linearIndex].reflectX === !0), reflectY: ln(p, c).every(y => y.weight <= 0 || g[y.linearIndex].reflectY === !0) };
        }, o = Array.from({ length: s.cellCount }, (u, _) => {
            let p = _;
            const g = [], c = {};
            for (const b of s.axes) {
                const E = p % b.keys.length;
                g.push(E), c[b.parameterId] = b.keys[E], p = Math.floor(p / b.keys.length);
            }
            const v = l(e, c), k = l(t, c), y = l(n, c), M = { origin: k.origin, scale: k.scale, angleDegrees: Math.fround(k.angleDegrees + Math.fround(y.angleDegrees - v.angleDegrees)), reflectX: a(v.reflectX, k.reflectX, y.reflectX, n.id, "reflectX"), reflectY: a(v.reflectY, k.reflectY, y.reflectY, n.id, "reflectY"), opacity: a(v.opacity, k.opacity, y.opacity, n.id, "opacity"), multiplyColor: a(v.multiplyColor, k.multiplyColor, y.multiplyColor, n.id, "multiplyColor"), screenColor: a(v.screenColor, k.screenColor, y.screenColor, n.id, "screenColor"), ...t.type === "warp" ? { controlPoints: k.controlPoints.map((b, E) => Math.fround(b + Math.fround(y.controlPoints[E] - v.controlPoints[E]))) } : {} };
            return { coordinate: g, form: Object.fromEntries(Object.entries(M).filter(([, b]) => b !== void 0)) };
        }), d = { ...t, grid: { axes: s.axes.map(u => ({ parameterId: u.parameterId, keys: Array.from(u.keys) })), cells: o }, channelOverrides: a(e.channelOverrides, t.channelOverrides, n.channelOverrides, n.id, "channelOverrides"), geometryOverrides: a(e.geometryOverrides, t.geometryOverrides, n.geometryOverrides, n.id, "geometryOverrides"), blendShapes: a(e.blendShapes, t.blendShapes, n.blendShapes, n.id, "blendShapes") };
        return Object.fromEntries(Object.entries(d).filter(([, u]) => u !== void 0));
    }
    function Th(e, t, n) {
        const a = e.authoring?.bones ?? [], i = new Map;
        function s(l) {
            if (n?.has(l))
                return i.set(l, Hi), Hi;
            const o = i.get(l);
            if (o)
                return o;
            const d = a.find(M => M.id === l), u = e.parameters.find(M => M.id === d.parameterId), _ = Math.max(u.min, Math.min(u.max, t[d.parameterId] ?? u.defaultValue)) * d.direction * Math.PI / 180, p = Math.cos(_), g = Math.sin(_), [c, v] = d.head, k = [p, g, -g, p, c - p * c + g * v, v - g * c - p * v], y = Rl(d.parentId === null ? Hi : s(d.parentId), k);
            return i.set(l, y), y;
        }
        for (const l of a)
            s(l.id);
        return i;
    }
    function Lc(e, t, n, a, i = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return Hi;
        const s = e.authoring?.skins?.find(o => o.meshId === t);
        if (s) {
            const o = s.vertices[n];
            if (!o.length)
                return Hi;
            if (s.mode === "joint-angle" && o.length === 2) {
                const u = a.get(o[0].boneId), _ = e.authoring.bones.find(M => M.id === o[1].boneId), p = e.parameters.find(M => M.id === _.parameterId), g = Math.max(p.min, Math.min(p.max, i[p.id] ?? p.defaultValue)) * _.direction * o[1].weight * Math.PI / 180, c = Math.cos(g), v = Math.sin(g), [k, y] = _.head;
                return Rl(u, [c, v, -v, c, k - c * k + v * y, y - v * k - c * y]);
            }
            const d = [0, 0, 0, 0, 0, 0];
            for (const u of o) {
                const _ = a.get(u.boneId);
                for (const p of [0, 1, 2, 3, 4, 5])
                    d[p] += u.weight * _[p];
            }
            return d;
        }
        const l = e.authoring?.bones.find(o => o.drawableIds.includes(t));
        return l ? a.get(l.id) : Hi;
    }
    function pf(e, t) { const n = Th(e, t); return (e.authoring?.bones ?? []).map(a => ({ id: a.id, head: gs(n.get(a.id), ...a.head), tail: gs(n.get(a.id), ...a.tail) })); }
    function Dc(e, t) { const n = `DeformSkel_${e.id.replace(/[^\p{L}\p{N}_]/gu, "")}`, a = (e.role ?? "").toUpperCase(), i = ["UPPER_BODY", "LOWER_BODY"].includes(a) ? t.has("DeformSkelTorso") ? "DeformSkelTorso" : void 0 : t.has(n) ? n : ["THIGH", "SHIN", "FOOT", "LEG", "CALF"].includes(a) && t.has("DeformLegs") ? "DeformLegs" : void 0; return e.deformerId ?? i; }
    function sp(e, t, n, a = {}) {
        const i = e.parameters.filter(l => t.has(l.id));
        let s = 4;
        for (;;) {
            const l = i.map(o => {
                const d = Math.min(128, Math.max(1, Math.ceil((o.max - o.min) / s))), u = new Set([o.min, o.max, o.defaultValue, Math.min(o.max, Math.max(o.min, 0))].map(Math.fround));
                a[o.id] !== void 0 && u.add(Math.fround(a[o.id]));
                for (let _ = 1; _ < d; _++)
                    u.add(Math.fround(o.min + (o.max - o.min) * _ / d));
                return { parameterId: o.id, keys: [...u].sort((_, p) => _ - p) };
            });
            if (l.reduce((o, d) => o * d.keys.length, 1) <= n || i.every(o => o.max - o.min <= s))
                return l;
            s *= 1.25;
        }
    }
    function op(e, t, n) {
        const a = e.authoring;
        if (!a?.bones.length || a.skeletonEnabled === !1)
            return;
        const i = a.nativeCascade?.bindings.find(N => N.meshId === t);
        if (!i)
            return;
        const s = a.skins?.find(N => N.meshId === t), l = new Set(s ? s.vertices.flatMap(N => N.filter(q => q.weight > 0).map(q => q.boneId)) : a.bones.filter(N => N.drawableIds.includes(t)).map(N => N.id));
        if (!l.size)
            return;
        const o = new Map(a.nativeCascade.deformers.map(N => [N.id, N])), d = new Set;
        for (let N = i.parentId; N; N = o.get(N).parentId)
            d.add(N);
        const u = new Set(a.bones.filter(N => d.has(Dc(N, o) ?? "")).map(N => N.id));
        if ([...l].every(N => u.has(N)))
            return;
        const _ = new Set;
        for (const N of l) {
            const q = a.bones.find(P => P.id === N);
            u.has(N) || (_.add(q.parameterId), q.parentId && l.add(q.parentId));
        }
        const p = e.meshes.find(N => N.id === t), g = Object.fromEntries(e.parameters.map(N => [N.id, N.defaultValue])), c = { ...g };
        for (const N of _)
            c[N] = 0;
        const v = sa(p.grid, p.forms, { ...g, ...i.skinPose }) ?? p.forms[0], k = N => i.parentId ? n(i.parentId, N) : void 0, y = k(c), M = Math.min(4096, Math.floor(65536 / p.grid.cellCount), Math.floor(6e6 / ((200 + 24 * v.length) * p.grid.cellCount))), b = sp(e, _, M, i.skinPose), E = new Map;
        function A(N) {
            const q = Th(e, N, u), P = k(N), ne = new Float32Array(v.length);
            for (let B = 0; B < v.length; B += 2) {
                if (s && !s.vertices[B / 2].length)
                    continue;
                const ue = v[B], K = v[B + 1], [he, me] = y?.apply(ue, K) ?? [ue, K], [J, _e] = gs(Lc(e, t, B / 2, q, N), he, -me);
                let ae = P?.inverse?.(J, -_e, [ue, K], !0);
                if (P && ae && !ae.converged && (ae = P.inverse?.(J, -_e, [.5, .5], !0)), P && (!ae || !(ae.residual <= 1e-4 * Math.max(1, Math.abs(J), Math.abs(_e)))))
                    throw new RangeError("Cannot invert skinned mesh parent for " + t);
                ne[B] = (ae?.local[0] ?? J) - ue, ne[B + 1] = (ae?.local[1] ?? -_e) - K;
            }
            return ne;
        }
        const j = b.reduce((N, q) => N * q.keys.length, 1) <= 4096 ? or(b) : null;
        function F(N) {
            if (!j)
                return A({ ...g, ...Object.fromEntries(b.map(P => [P.parameterId, N[P.parameterId] ?? g[P.parameterId]])) });
            const q = new Float32Array(v.length);
            for (const P of ln(j, { ...g, ...N })) {
                let ne = E.get(P.linearIndex);
                if (!ne) {
                    const B = { ...g };
                    let ue = P.linearIndex;
                    for (const K of b)
                        B[K.parameterId] = K.keys[ue % K.keys.length], ue = Math.floor(ue / K.keys.length);
                    ne = A(B), E.set(P.linearIndex, ne);
                }
                for (let B = 0; B < q.length; B++)
                    q[B] = q[B] + P.weight * ne[B];
            }
            return q;
        }
        return { axes: b, sample: F };
    }
    function lp(e, t, n) {
        if (n <= 0)
            return [];
        var a = e.keys;
        if (a.length < 2)
            return [];
        for (var i = 0; (i + 1 | 0) < a.length && a[i + 1 | 0] <= t;)
            i = i + 1 | 0;
        var s = (i + 1 | 0) < a.length ? a[i + 1 | 0] - a[i] : 0, l = t <= a[0] || (i + 1 | 0) >= a.length ? 0 : s > 0 ? (t - a[i]) / s : 0, o = [], d = (1 - l) * n;
        i !== e.neutralIndex && d > 0 && o.push({ index: i, weight: d });
        var u = l * n;
        return l > 0 && (i + 1 | 0) !== e.neutralIndex && u > 0 && o.push({ index: i + 1 | 0, weight: u }), o;
    }
    function hp(e, t) {
        var n = 1;
        e: for (const c of e) {
            var a = c.points;
            if (a.length === 0)
                continue e;
            var i = t(c.parameterId), s;
            if (i <= a[0].value)
                s = a[0].weight;
            else if (i >= a[a.length - 1].value)
                s = a[a.length - 1].weight;
            else {
                for (var l = 0; (l + 1 | 0) < a.length && a[l + 1 | 0].value <= i;)
                    l = l + 1 | 0;
                var o = a[l], d = a[l + 1 | 0], u = d.value - o.value, _;
                if (u > 0) {
                    var p = (i - o.value) / u;
                    _ = o.weight + p * (d.weight - o.weight);
                }
                else
                    _ = o.weight;
                s = _;
            }
            var g = s;
            g < n && (n = g);
        }
        return n;
    }
    function mf(e, t, n) { return lp(e, t, hp(e.limits ?? [], a => n[a])); }
    const gf = (e, t) => e[t] ?? (t === "angleDegrees" ? 0 : 1), vf = (e, t, n) => e[t] ?? Array(n).fill(t === "multiplyColor" ? 1 : 0);
    function up(e, t, n, a) {
        if (!e.blendShapes?.length)
            return t;
        const i = or(e.grid.axes), s = e.grid.cells, l = Array(i.cellCount);
        for (const _ of s) {
            let p = 0, g = 1;
            for (let c = 0; c < _.coordinate.length; c++)
                p += _.coordinate[c] * g, g *= i.axes[c].keys.length;
            l[p] = _.form;
        }
        const o = _ => sa(i, l.map(p => Float32Array.of(gf(p, _), 0)), a)[0], d = (_, p) => sa(i, l.map(g => Float32Array.from(vf(g, _, p))), a), u = { ...t };
        for (const _ of e.blendShapes)
            for (const p of mf(_, n[_.parameterId], n)) {
                const g = _.forms[p.index];
                if (g) {
                    for (const c of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && c !== "opacity")
                            continue;
                        const v = (gf(g, c) - o(c)) * p.weight;
                        u[c] = (u[c] ?? gf(t, c)) + v;
                    }
                    for (const [c, v] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && c === "origin" || e.type === "rotation" && c === "controlPoints")
                            continue;
                        const k = d(c, v), y = vf(g, c, v), M = vf(u, c, v);
                        u[c] = Array.from({ length: v }, (b, E) => c.endsWith("Color") && E === 3 ? M[E] : M[E] + (y[E] - k[E]) * p.weight);
                    }
                }
            }
        u.opacity = Math.max(0, Math.min(1, u.opacity ?? 1));
        for (const _ of ["multiplyColor", "screenColor"])
            u[_] && (u[_] = u[_].map(p => Math.max(0, Math.min(1, p))));
        return u;
    }
    const Bc = e => Math.min(1, Math.max(0, e));
    function fp(e, t) {
        return Object.fromEntries(e.parameters.map(n => {
            const a = t[n.id] ?? n.defaultValue;
            if (!Number.isFinite(a))
                throw new RangeError("Invalid object blend input");
            return [n.id, Math.fround(Math.max(n.min, Math.min(n.max, a)))];
        }));
    }
    function cp(e, t, n) {
        const a = e.authoring?.parts ?? [], i = a.find(l => l.id === t);
        if (!i)
            throw new RangeError("Missing Part");
        if (i.drawOrder !== void 0)
            return i.drawOrder;
        const s = e.meshes.filter(l => {
            let o = e.authoring?.appearances?.find(d => d.meshId === l.id)?.partId ?? null;
            for (; o !== null;) {
                if (o === t)
                    return !0;
                o = a.find(d => d.id === o)?.parentId ?? null;
            }
            return !1;
        }).map(l => Ph(e, { kind: "mesh", id: l.id }, n).drawOrder);
        return s.length ? Math.min(...s) : 0;
    }
    function Ph(e, t, n, a = !0) {
        const i = e.authoring;
        if (t.kind === "glue")
            return { intensity: (a ? Ba(e, t)?.intensity : void 0) ?? i.glues.find(u => u.id === t.id).intensity };
        const s = t.kind === "part" ? i.parts.find(u => u.id === t.id) : void 0, l = i?.appearances?.find(u => u.meshId === t.id), o = { opacity: s?.opacity ?? l?.opacity ?? 1, multiply: l?.multiply ?? [1, 1, 1], screen: l?.screen ?? [0, 0, 0] };
        if (s && (o.drawOrder = cp(e, s.id, n)), !s) {
            const u = e.meshes.find(p => p.id === t.id), _ = sa(u.grid, u.forms, n);
            if (!_)
                throw new RangeError("Missing object blend mesh reference");
            o.positions = Array.from(_), o.drawOrder = l?.drawOrder ?? 0;
        }
        const d = s ? i?.partForms?.find(u => u.partId === t.id) : i?.appearanceForms?.find(u => u.meshId === t.id);
        if (d) {
            const u = ln(or(d.axes), n);
            if (!u)
                throw new RangeError("Missing object blend channel reference");
            let _ = 0, p = 0;
            const g = [0, 0, 0], c = [0, 0, 0];
            for (const v of u) {
                const k = d.forms[v.linearIndex];
                _ += v.weight * k.opacity, "drawOrder" in k && (p += v.weight * k.drawOrder);
                for (let y = 0; y < 3; y++)
                    g[y] += v.weight * (k.multiply?.[y] ?? 1), c[y] += v.weight * (k.screen?.[y] ?? 0);
            }
            o.opacity = s ? _ : o.opacity * _, o.multiply = g, o.screen = c, s || (o.drawOrder = p);
        }
        return a ? { ...o, ...Ba(e, t) } : o;
    }
    function dp(e, t) { return Ph(e, t, Object.fromEntries(e.parameters.map(n => [n.id, n.defaultValue])), !1); }
    function _p(e, t, n, a) {
        for (const i of ["opacity", "drawOrder", "intensity"])
            t[i] !== void 0 && (e[i] = (e[i] ?? 0) + a * (t[i] - n[i]));
        for (const i of ["positions", "multiply", "screen"])
            t[i] !== void 0 && (e[i] = t[i].map((s, l) => (e[i]?.[l] ?? 0) + a * (s - n[i][l])));
    }
    function Jo(e, t, n) {
        const a = e.authoring?.objectBlendShapes?.filter(o => o.target.kind === t.kind && o.target.id === t.id), i = {};
        if (!a?.length)
            return i;
        const s = fp(e, n), l = dp(e, t);
        for (const o of a) {
            const d = { ...o.binding, id: o.id, forms: o.binding.forms.map(() => null) };
            for (const u of mf(d, s[d.parameterId], s)) {
                const _ = o.binding.forms[u.index];
                _ && _p(i, _, l, u.weight);
            }
        }
        return i;
    }
    function wf(e, t) {
        const n = { ...e };
        for (const a of ["opacity", "intensity", "drawOrder"])
            t[a] !== void 0 && e[a] !== void 0 && (n[a] = a === "drawOrder" ? e[a] + t[a] : Bc(e[a] + t[a]));
        for (const a of ["positions", "multiply", "screen"])
            t[a] && e[a] && (n[a] = e[a].map((i, s) => a === "positions" ? i + t[a][s] : Bc(i + t[a][s])));
        return n;
    }
    function yf(e, t, n) { return wf(Ph(e, { kind: "glue", id: t }, n), Jo(e, { kind: "glue", id: t }, n)).intensity; }
    function Hc(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(t => ({ ...t, form: { ...t.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function pp(e, t, n) {
        const a = Hc(e), i = or(e.grid.axes), s = ln(i, t);
        if (!s)
            throw new RangeError("Native pose out of grid");
        const l = _ => { let p = _; const g = i.axes.map(c => { const v = p % c.keys.length; return p = Math.floor(p / c.keys.length), v; }); return a.grid.cells.find(c => c.coordinate.every((v, k) => v === g[k])).form; }, o = (_, p, g) => Array.from({ length: p }, (c, v) => s.reduce((k, y) => k + (l(y.linearIndex)[_]?.[v] ?? g) * y.weight, 0)), d = l(s[0].linearIndex), u = { opacity: s.reduce((_, p) => _ + (l(p.linearIndex).opacity ?? 1) * p.weight, 0), multiplyColor: o("multiplyColor", 4, 1), screenColor: o("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: o("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: o("origin", 2, 0), angleDegrees: s.reduce((_, p) => _ + (l(p.linearIndex).angleDegrees ?? 0) * p.weight, 0), scale: s.reduce((_, p) => _ + (l(p.linearIndex).scale ?? 1) * p.weight, 0), reflectX: d.reflectX ?? !1, reflectY: d.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: up(e, u, t, n) }] } };
    }
    function Zo(e, t = {}, n = !0) { return Yc(e, t, n)?.rig ?? null; }
    function Yc(e, t, n) {
        const a = e.authoring?.nativeCascade;
        if (!a)
            return null;
        const i = Object.fromEntries(e.parameters.map(o => [o.id, o.defaultValue])), s = Object.fromEntries(e.parameters.map(o => [o.id, Math.fround(Math.min(o.max, Math.max(o.min, t[o.id] ?? o.defaultValue)))]));
        return { rig: { parameters: e.parameters.map(o => ({ id: o.id, minimum: o.min, maximum: o.max, default: o.defaultValue })), deformers: a.deformers.map(o => {
                    let d = o;
                    if (o.channelGrids) {
                        const u = new Map(Object.entries(o.channelGrids).map(([p, g]) => [p, { axes: or(g.axes).axes, cells: g.cells }])), _ = p => s[p] ?? 0;
                        d = { ...o, grid: { ...o.grid, cells: o.grid.cells.map(p => { const g = { ...p.form, ...o.channelOverrides }, c = (v, k) => { const y = G_(u, v, { red: k[0], green: k[1], blue: k[2] }, _); return [y.red, y.green, y.blue]; }; return { ...p, form: { ...p.form, opacity: H_(u, "opacity", g.opacity ?? 1, _), reflectX: Fc(u, "reflectX", g.reflectX ?? !1, _), reflectY: Fc(u, "reflectY", g.reflectY ?? !1, _), multiplyColor: c("multiplyColor", g.multiplyColor ?? [1, 1, 1]), screenColor: c("screenColor", g.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                    }
                    return d.blendShapes?.length ? pp(d, s, i) : Hc(d);
                }), drawables: n ? a.bindings.map(o => {
                    const d = e.meshes.find(_ => _.id === o.meshId), u = Ba(e, { kind: "mesh", id: d.id })?.positions;
                    return { id: d.id, parentId: o.parentId, positions: Array.from(Jo(e, { kind: "mesh", id: d.id }, s).positions ?? Array(d.forms[0].length).fill(0)), grid: { axes: d.grid.axes.map(_ => ({ parameterId: _.parameterId, keys: Array.from(_.keys) })), cells: d.forms.map((_, p) => {
                                const g = [];
                                for (const c of d.grid.axes)
                                    g.push(p % c.keys.length), p = Math.floor(p / c.keys.length);
                                return { coordinate: g, form: { vertexOffsets: u ?? Array.from(_) } };
                            }) } };
                }) : [] }, values: s };
    }
    function Gc(e, t) { return op(e, t, (n, a) => Ko(Zo(e, a, !1), a).worlds.get(n)); }
    function mp(e, t) {
        const n = Zo(e, t);
        if (!n)
            return [];
        const a = n.drawables.map(i => { const s = Gc(e, i.id)?.sample(t); return s ? { ...i, positions: i.positions.map((l, o) => l + s[o]) } : i; });
        return ap({ ...n, drawables: a }, t);
    }
    function gp(e, t, n) {
        const a = e.authoring?.nativeCascade, i = a?.bindings.find(u => u.meshId === t), s = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] };
        let l = i?.parentId ?? null;
        if (l === null)
            return s;
        const { rig: o, values: d } = Yc(e, n, !1);
        for (; l !== null;) {
            const u = o.deformers.find(c => c.id === l);
            a.deformers.find(c => c.id === l).enabled === !1 && (s.opacity = 0);
            const p = Cl(u.grid), g = sa(or(u.grid.axes), p.map(c => Float32Array.of(c.opacity ?? 1, 0, ...(c.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(c.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), d);
            s.opacity = Math.fround(s.opacity * g[0]);
            for (let c = 0; c < 3; c++)
                s.multiply[c] = Math.fround(s.multiply[c] * g[2 + c]), s.screen[c] = Math.fround(s.screen[c] + g[5 + c] - Math.fround(s.screen[c] * g[5 + c]));
            l = u.parentId;
        }
        return s;
    }
    function vp(e, t, n, a, i, s = !1) {
        const l = e.authoring?.nativeCascade?.bindings.find(u => u.meshId === n);
        if (!l)
            return null;
        if (l.parentId === null)
            return { local: [a[0], -a[1]], residual: 0, converged: !0 };
        const o = Zo(e, t), d = Ko(o, t).worlds.get(l.parentId);
        if (!d?.inverse)
            throw new RangeError("Missing native inverse");
        return d.inverse(a[0], -a[1], i, s);
    }
    const xa = (e, t) => { const n = a => ArrayBuffer.isView(a) ? Array.from(a) : a; return JSON.stringify(e, (a, i) => n(i)) === JSON.stringify(t, (a, i) => n(i)); };
    function wp(e, t, n, a) { return xa(n, e) ? t : (xa(t, e) || xa(n, t) || a(), n); }
    function Lh(e) {
        if (St(e), e.meshes.some(t => t.forms.length > 4096))
            throw new RangeError("Regeneration form budget");
    }
    function Xc(e, t, n) {
        if (t === null)
            return Hi;
        const a = e.rotations.find(l => l.id === t);
        if (!a)
            throw new RangeError("Regeneration parent missing");
        const i = { ...a.transform };
        a.angleParameterId && (i.angleDegrees += (n[a.angleParameterId] ?? 0) * a.degreesPerUnit);
        const s = _f(i);
        return Rl(Xc(e, a.parentId, n), [s.c12, s.c14, s.c15, s.c13, s.ox, s.oy]);
    }
    function kf(e, t, n) {
        const a = e.authoring?.nativeCascade?.bindings.find(l => l.meshId === t.id);
        if (a) {
            const l = a.parentId === null ? void 0 : Ko(Zo(e, n), n).worlds.get(a.parentId);
            return { forward: (o, d) => l ? l.apply(o, d) : [o, d], backward: (o, d, u) => {
                    if (!l)
                        return [o, d];
                    if (!l.inverse)
                        throw new RangeError("Native parent inverse missing");
                    const _ = T_(l, Float32Array.of(o, -d), Float32Array.from(u), Float32Array.of(o, -d), new Set([0])), p = l.apply(_[0], _[1]);
                    if (Math.hypot(p[0] - o, p[1] - d) > .001)
                        throw new RangeError("Native residual inverse did not converge");
                    return [_[0], _[1]];
                } };
        }
        const i = Xc(e, t.parentId, n), s = ff(i);
        return { forward: (l, o) => gs(i, l, o), backward: (l, o) => gs(s, l, o) };
    }
    function yp(e) {
        const t = new Map;
        for (const a of e)
            for (const i of a.axes) {
                const s = t.get(i.parameterId) ?? [];
                for (const l of i.keys)
                    s.some(o => Math.abs(o - l) < vs) || s.push(l);
                t.set(i.parameterId, s);
            }
        const n = or([...t].map(([a, i]) => ({ parameterId: a, keys: i.sort((s, l) => s - l) })));
        if (n.cellCount > 4096)
            throw new RangeError("Regeneration union grid budget");
        return n;
    }
    function $f(e, t) {
        const n = { ...t };
        for (const i of e.grid.axes)
            n[i.parameterId] = Math.min(i.keys.at(-1), Math.max(i.keys[0], t[i.parameterId]));
        const a = sa(e.grid, e.forms, n);
        if (!a)
            throw new RangeError("Regeneration mesh sampling failed");
        return a;
    }
    function kp(e, t, n) {
        const a = { ...n };
        for (const i of e.axes)
            a[i.parameterId] = i.keys[t % i.keys.length], t = Math.floor(t / i.keys.length);
        return a;
    }
    function Dh(e, t) { return xa(e.indices, t.indices) && xa(e.uvs, t.uvs) && e.forms[0].length === t.forms[0].length; }
    function $p(e, t) {
        if (Dh(e, t))
            return Array.from({ length: t.forms[0].length / 2 }, (a, i) => ({ indices: [i], weights: [1] }));
        if (!e.uvs || !t.uvs || e.textureId !== t.textureId)
            throw new RangeError("Regeneration needs shared texture UV correspondence");
        if (t.uvs.length / 2 * e.indices.length > 4e6)
            throw new RangeError("Regeneration correspondence budget");
        const n = e.uvs;
        return Array.from({ length: t.uvs.length / 2 }, (a, i) => {
            const s = t.uvs[i * 2], l = t.uvs[i * 2 + 1];
            for (let o = 0; o < e.indices.length; o += 3) {
                const d = Array.from(e.indices.slice(o, o + 3)), [u, _, p] = d, g = n[u * 2], c = n[u * 2 + 1], v = n[_ * 2], k = n[_ * 2 + 1], y = n[p * 2], M = n[p * 2 + 1], b = (k - M) * (g - y) + (y - v) * (c - M);
                if (Math.abs(b) < 1e-12)
                    continue;
                const E = ((k - M) * (s - y) + (y - v) * (l - M)) / b, A = ((M - c) * (s - y) + (g - y) * (l - M)) / b, j = 1 - E - A;
                if (Math.min(E, A, j) >= -1e-6)
                    return { indices: d, weights: [E, A, j] };
            }
            throw new RangeError("Regeneration UV lies outside generated source");
        });
    }
    function xp(e, t) {
        return Float32Array.from({ length: t.length * 2 }, (n, a) => {
            const i = t[Math.floor(a / 2)];
            let s = 0;
            for (let l = 0; l < i.indices.length; l++)
                s += e[i.indices[l] * 2 + a % 2] * Math.fround(i.weights[l]);
            return s;
        });
    }
    function xf(e, t, n = !1, a = {}) {
        Lh(e);
        const i = { ...zh(t), textures: e.textures };
        Lh(i);
        const s = [];
        if (n) {
            if (Object.keys(a).length)
                throw new RangeError("Seed cannot remap topology");
            if (e.authoring?.regeneration)
                throw new RangeError("Regeneration already initialized");
            if (!xa(Al(e), Al(i)))
                throw new RangeError("Seed must match current generated document before edits");
            return { document: Uc(e, t, 0), issues: s };
        }
        const l = e.authoring?.regeneration;
        if (!l)
            throw new RangeError("Seed regeneration before authoring");
        const o = { ...zh(l.baseline), textures: e.textures };
        Lh(o);
        for (const [N, q] of Object.entries(a)) {
            if (!Array.isArray(q) || q.some(he => !Array.isArray(he) || !he.length || he.some(me => !me || !Number.isInteger(me.index) || !Number.isFinite(me.weight) || me.weight <= 0)))
                throw new RangeError("Invalid vertex provenance");
            const P = o.meshes.find(he => he.id === N), ne = i.meshes.find(he => he.id === N), B = e.meshes.find(he => he.id === N);
            if (!P || !ne || !B || B.forms.some(he => he.length !== P.forms[0].length))
                throw new RangeError("Provenance requires matching baseline and authored topology");
            const ue = Array.from({ length: P.forms[0].length / 2 }, (he, me) => q.flatMap((J, _e) => J.length === 1 && J[0].index === me ? [_e] : [])), K = (he, me) => { const J = me.forms.map(_e => new Float32Array(q.flatMap(ae => [0, 1].map(W => ae.reduce((Re, qe) => Re + _e[qe.index * 2 + W] * qe.weight, 0))))); return Oc(uf(he, N, ue), N, { ...me, forms: J, indices: ne.indices, ...ne.uvs ? { uvs: ne.uvs } : {} }, q); };
            e = K(e, B), o.meshes = K(o, P).meshes;
        }
        const d = (N, q, P, ne, B) => wp(N, q, P, () => s.push({ kind: "CONFLICT", target: ne, field: B })), u = (N, q, P, ne) => {
            const B = [];
            for (const ue of new Set([...q.map(K => K.id), ...P.map(K => K.id)])) {
                const K = N.find(J => J.id === ue), he = q.find(J => J.id === ue), me = P.find(J => J.id === ue);
                K ? me ? he ? B.push(ne(K, he, me)) : xa(K, me) || (B.push(me), s.push({ kind: "REMOVED_EDITED", target: ue })) : he && s.push({ kind: "AUTHORED_DELETED", target: ue }) : he && me ? B.push(d(void 0, he, me, ue, "added")) : B.push(me ?? he);
            }
            return B;
        }, _ = u(o.rotations, i.rotations, e.rotations, (N, q, P) => ({ ...P, parentId: d(N.parentId, q.parentId, P.parentId, P.id, "parent"), degreesPerUnit: d(N.degreesPerUnit, q.degreesPerUnit, P.degreesPerUnit, P.id, "degreesPerUnit"), transform: Object.fromEntries(Object.keys(P.transform).map(ne => { const B = ne; return [B, d(N.transform[B], q.transform[B], P.transform[B], P.id, B)]; })) })), p = u(o.parameters, i.parameters, e.parameters, (N, q, P) => d(N, q, P, P.id, "definition")), g = o.authoring?.nativeCascade, c = i.authoring?.nativeCascade, v = e.authoring?.nativeCascade, k = g || c || v ? { coordinateSpace: "cubism-y-down", deformers: u(g?.deformers ?? [], c?.deformers ?? [], v?.deformers ?? [], (N, q, P) => xa(P, N) ? q : xa(q, N) ? P : P.type !== N.type || q.type !== N.type || P.parentId !== N.parentId ? (s.push({ kind: "CONFLICT", target: P.id, field: "kind or authored parent; authored deformer retained" }), P) : q.parentId !== N.parentId || q.rows !== N.rows || q.columns !== N.columns ? (s.push({ kind: "CONFLICT", target: P.id, field: "generated frame owns reframed geometry; authored channels retained" }), { ...q, ...P.channelOverrides ? { channelOverrides: P.channelOverrides } : {}, ...P.blendShapes ? { blendShapes: P.blendShapes } : {} }) : ip(N, q, P, d)), bindings: u((g?.bindings ?? []).map(N => ({ ...N, id: N.meshId })), (c?.bindings ?? []).map(N => ({ ...N, id: N.meshId })), (v?.bindings ?? []).map(N => ({ ...N, id: N.meshId })), (N, q, P) => ({ ...P, parentId: d(N.parentId, q.parentId, P.parentId, P.id, "native parent") })).map(({ meshId: N, parentId: q }) => ({ meshId: N, parentId: q })) } : void 0, M = Object.entries(e.authoring ?? {}).filter(([N, q]) => !["canvas", "layers", "bones", "regeneration", "nativeCascade"].includes(N) && q !== void 0).length > 0 || !!e.p1Effects || !!e.authoring?.layers.length || !!e.authoring?.bones.length;
        if (M) {
            for (const N of e.rotations)
                _.some(q => q.id === N.id) || (_.push(N), s.push({ kind: "ASSOCIATION_KEPT", target: N.id }));
            for (const N of v?.deformers ?? [])
                k && !k.deformers.some(q => q.id === N.id) && (k.deformers.push(N), s.push({ kind: "ASSOCIATION_KEPT", target: N.id }));
        }
        const b = [], E = u(o.meshes, i.meshes, e.meshes, (N, q, P) => {
            if (!Dh(N, q) && M)
                return s.push({ kind: "CONFLICT", target: P.id, field: "source rebuild retained: authored associations require explicit migration" }), P;
            if (xa(P, N))
                return q;
            if (xa(q, N) && xa(o.rotations, _) && xa(o.authoring?.nativeCascade, k))
                return P;
            if (!Dh(N, P) || P.parentId !== N.parentId)
                return s.push({ kind: "CONFLICT", target: P.id, field: Dh(N, P) ? "authored reparent retained" : "authored topology retained" }), { ...P, textureId: d(N.textureId, q.textureId, P.textureId, P.id, "texture") };
            const ne = { ...P, parentId: q.parentId, textureId: d(N.textureId, q.textureId, P.textureId, P.id, "texture"), ...q.uvs ? { uvs: q.uvs } : {}, indices: q.indices, grid: yp([q.grid, P.grid, ...[o, i, e].flatMap(ue => {
                        const K = [];
                        for (const he of ue.rotations)
                            if (he.angleParameterId) {
                                const me = ue.parameters.find(J => J.id === he.angleParameterId);
                                K.push(or([{ parameterId: me.id, keys: [me.min, me.defaultValue, me.max].filter((J, _e, ae) => ae.indexOf(J) === _e).sort((J, _e) => J - _e) }]));
                            }
                        for (const he of ue.authoring?.nativeCascade?.deformers ?? [])
                            K.push(or(he.grid.axes));
                        return K;
                    })]), forms: q.forms }, B = { ...e, parameters: p, rotations: _, meshes: [ne], ...e.authoring ? { authoring: { ...e.authoring, nativeCascade: k } } : k ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: k } } : {} };
            try {
                const ue = $p(N, q), K = Object.fromEntries(p.map(he => [he.id, he.defaultValue]));
                return ne.forms = Array.from({ length: ne.grid.cellCount }, (he, me) => {
                    const J = kp(ne.grid, me, K), _e = $f(N, J), ae = $f(P, J), W = $f(q, J);
                    if (!_e || !ae || !W)
                        throw new RangeError("Regeneration grid sampling outside supported keys");
                    const Re = kf(o, N, J), qe = kf(e, P, J), De = kf(B, ne, J), mt = new Float32Array(_e.length);
                    for (let $t = 0; $t < _e.length; $t += 2) {
                        const Tr = Re.forward(_e[$t], _e[$t + 1]), gt = qe.forward(ae[$t], ae[$t + 1]);
                        mt[$t] = Math.fround(gt[0] - Tr[0]), mt[$t + 1] = Math.fround(gt[1] - Tr[1]);
                    }
                    const Nt = xp(mt, ue), Lt = new Float32Array(W.length);
                    for (let $t = 0; $t < W.length; $t += 2) {
                        const Tr = De.forward(W[$t], W[$t + 1]), gt = De.backward(Tr[0] + Nt[$t], Tr[1] + Nt[$t + 1], [W[$t], W[$t + 1]]);
                        Lt[$t] = gt[0], Lt[$t + 1] = gt[1];
                    }
                    return Lt;
                }), ne;
            }
            catch (ue) {
                return s.push({ kind: "CONFLICT", target: P.id, field: `geometry retained: ${ue instanceof Error ? ue.message : String(ue)}` }), P;
            }
        });
        if (M)
            for (const N of e.meshes)
                E.some(q => q.id === N.id) || (E.push(N), s.push({ kind: "ASSOCIATION_KEPT", target: N.id }));
        const A = P_({ ...e, rotations: _, meshes: E, authoring: e.authoring ? { ...e.authoring, nativeCascade: k } : void 0 });
        for (const N of [...e.parameters, ...o.parameters])
            A.has(N.id) && !p.some(q => q.id === N.id) && (p.push(N), s.push({ kind: "RETIRED_KEPT", target: N.id }));
        b.push(...E);
        const j = (N, q) => {
            for (const P of q)
                P.parentId !== null && !N.has(P.parentId) && (s.push({ kind: "REPARENTED", target: P.id, field: P.parentId }), P.parentId = null);
        };
        if (j(new Set(_.map(N => N.id)), [..._, ...b]), k) {
            const N = new Set(k.deformers.map(q => q.id));
            j(N, k.deformers), k.bindings = k.bindings.filter(q => E.some(P => P.id === q.meshId));
            for (const q of k.bindings)
                q.parentId !== null && !N.has(q.parentId) && (s.push({ kind: "REPARENTED", target: q.meshId, field: q.parentId }), q.parentId = null);
        }
        const F = Uc({ ...e, parameters: p, rotations: _, meshes: E, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...e.authoring, ...k ? { nativeCascade: k } : {} } }, Al(i), l.generation + 1);
        return F.authoring.regeneration.issues = structuredClone(s), Lh(F), { document: F, issues: s };
    }
    function Uc(e, t, n) { return { ...e, authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], ...e.authoring, regeneration: { version: 1, generation: n, baseline: structuredClone(t) } } }; }
    const dn = e => typeof e == "object" && e !== null && !Array.isArray(e);
    function we(e, t) {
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
    const ge = { type: "string", minLength: 1 }, _t = { type: "number" }, On = { type: "integer", minimum: 0 }, oe = (e, t = Object.keys(e)) => ({ type: "object", properties: e, required: t, additionalProperties: !1 }), uo = { anyOf: [ge, { type: "null" }] }, fo = { type: "array", items: _t, minItems: 2, maxItems: 2 }, Qo = { type: "array", minItems: 3, maxItems: 3, items: { type: "number", minimum: 0, maximum: 1 } }, Wc = { type: "array", minItems: 2, maxItems: 2, items: _t }, _n = e => structuredClone(e), bp = [{ type: "rig.regenerate", schema: oe({ type: { const: "rig.regenerate" }, generated: { type: "object" }, seed: { type: "boolean" }, provenance: { type: "object" } }), apply(e, t) {
                if (t.type !== "rig.regenerate")
                    throw new RangeError("Command type mismatch");
                return Kc(e, t);
            }, parse(e) {
                if (we(e, ["type", "generated", "seed", "provenance"]), !dn(e.generated) || typeof e.seed != "boolean")
                    throw new RangeError("Expected generated rig and seed flag");
                const t = e.generated;
                if (zh(t), e.provenance !== void 0 && !dn(e.provenance))
                    throw new RangeError("Expected provenance object");
                return { type: "rig.regenerate", generated: structuredClone(t), seed: e.seed, ...e.provenance ? { provenance: structuredClone(e.provenance) } : {} };
            } }];
    function Kc(e, t) { const n = xf(e, t.generated, t.seed, t.provenance); return { ...n.document, authoring: { ...n.document.authoring, regeneration: { ...n.document.authoring.regeneration, issues: n.issues } } }; }
    const Hr = Math.fround;
    function Jc(e, t) {
        const n = Object.fromEntries(e.parameters.map(A => [A.id, A.defaultValue])), a = A => sa(or(A.axes), A.forms.map(j => new Float32Array(j)), n) ?? new Float32Array(A.forms[0]), i = a(t), s = (A, j) => {
            let F = t.parentId;
            const N = new Set;
            for (; F !== null;) {
                if (N.has(F) || N.size >= 32)
                    throw new RangeError("Swing parent hierarchy budget");
                N.add(F);
                const q = e.authoring?.warps?.find(_e => _e.id === F);
                if (!q)
                    throw new RangeError("Missing swing parent");
                const [P, ne, B, ue] = q.bounds, K = (A - P) / B, he = (j - ne) / ue, me = a(q), J = new Float32Array(2);
                qh(me, q.cols, q.rows, q.bilinear, K, he, J, 0) || Fh(me, q.cols, q.rows, K, he, J, 0), A = J[0], j = J[1], F = q.parentId;
            }
            return [Hr(A), Hr(j)];
        }, l = i.filter((A, j) => j % 2 === 0), o = i.filter((A, j) => j % 2 === 1), d = Hr(Hr(Math.min(...l) + Math.max(...l)) / 2), u = Hr(Hr(Math.min(...o) + Math.max(...o)) / 2), _ = Math.max(Hr(Math.max(...l) - Math.min(...l)), Hr(Math.max(...o) - Math.min(...o))), p = Hr(Math.max(1, Hr(_ * Hr(.01)))), g = s(d, u), c = s(Hr(d + p), u), v = s(d, Hr(u + p)), k = A => Math.max(Hr(1e-6), Hr(Math.hypot(Hr(A[0] - g[0]), Hr(A[1] - g[1])) / p)), y = t.parentId === null ? [1, 1] : [k(c), k(v)], M = (A, j) => (A * (t.cols + 1) + j) * 2, b = (A, j) => s(Hr(Hr(i[A] + i[j]) * .5), Hr(Hr(i[A + 1] + i[j + 1]) * .5)), E = [["TOP", b(M(0, 0), M(0, t.cols))], ["BOTTOM", b(M(t.rows, 0), M(t.rows, t.cols))], ["LEFT", b(M(0, 0), M(t.rows, 0))], ["RIGHT", b(M(0, t.cols), M(t.rows, t.cols))]];
        return E.sort((A, j) => A[1][1] - j[1][1] || Math.abs(Hr(A[1][0] - g[0])) - Math.abs(Hr(j[1][0] - g[0]))), { rest: i, scale: y, fulcrum: E[0][0], height: Hr(Math.hypot(E.find(A => A[0] === "BOTTOM")[1][0] - E.find(A => A[0] === "TOP")[1][0], E.find(A => A[0] === "BOTTOM")[1][1] - E.find(A => A[0] === "TOP")[1][1])), width: Hr(Math.hypot(E.find(A => A[0] === "RIGHT")[1][0] - E.find(A => A[0] === "LEFT")[1][0], E.find(A => A[0] === "RIGHT")[1][1] - E.find(A => A[0] === "LEFT")[1][1])) };
    }
    function Nl(e) {
        const t = e.authoring?.swings;
        return !e.authoring || !t?.some(n => n.swingAuthor) ? e : { ...e, authoring: { ...e.authoring, swingAuthors: e.authoring.swingAuthors?.map(n => ({ ...n, motions: n.motions.map(a => { const i = t.find(s => a.generatedIds.includes(s.id)); return i?.swingAuthor ? { ...a, config: i.swingAuthor } : a; }) })), swings: t.map(n => {
                    if (!n.swingAuthor)
                        return n;
                    const a = e.authoring?.warps?.find(o => o.id === n.warpId);
                    if (!a)
                        throw new RangeError("Missing authored swing warp");
                    const i = Jc(e, a), s = { ...n.swingAuthor, fulcrum: n.swingAuthor.fulcrum === "AUTO" ? i.fulcrum : n.swingAuthor.fulcrum }, l = n.swingNative?.parameterIds ?? [n.parameterId];
                    if (l.length !== s.segments)
                        throw new RangeError("Swing segment parameter count");
                    return { ...n, swingNative: { shape: s, parameterIds: l, scale: i.scale } };
                }) } };
    }
    const Ip = oe({ id: ge, parentId: { anyOf: [{ type: "null" }, ge] }, meshIds: { type: "array", items: ge, minItems: 1, maxItems: 256 }, bounds: { type: "array", items: _t, minItems: 4, maxItems: 4 }, cols: { type: "integer", minimum: 1, maximum: 32 }, rows: { type: "integer", minimum: 1, maximum: 32 }, bilinear: { type: "boolean" }, axes: { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", items: _t, minItems: 1, maxItems: 256 } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: { type: "array", items: _t } } }), Ep = oe({ id: ge, meshA: ge, meshB: ge, intensity: { type: "number", minimum: 0, maximum: 1 }, pairs: { type: "array", minItems: 1, maxItems: 65536, items: oe({ a: { type: "integer", minimum: 0 }, b: { type: "integer", minimum: 0 }, weightA: { type: "number", minimum: 0, maximum: 1 }, weightB: { type: "number", minimum: 0, maximum: 1 } }) } }), Zc = { version: { const: 1 }, kind: { enum: ["LATERAL", "VERTICAL"] }, fulcrum: { enum: ["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"] }, flip: { type: "boolean" }, magnitude: { type: "number", minimum: 0, maximum: 1 }, lift: { type: "number", minimum: 0, maximum: 1 }, softness: { type: "number", minimum: 0, maximum: 1 }, zoom: { type: "number", minimum: 0, maximum: 1 }, segments: { type: "integer", minimum: 1, maximum: 3 }, parallel: { type: "number", minimum: 0, maximum: 1 }, placement: oe({ tilt: { type: "number", minimum: -75, maximum: 75 }, x: { type: "number", minimum: -1, maximum: 1 }, y: { type: "number", minimum: -1, maximum: 1 } }) }, Qc = oe({ id: ge, warpId: ge, parameterId: ge, amplitude: { type: "number", minimum: -10, maximum: 10 }, axis: { enum: ["x", "y"] }, swingAuthor: oe(Zc), swingNative: oe({ shape: oe({ ...Zc, fulcrum: { enum: ["TOP", "BOTTOM", "LEFT", "RIGHT"] } }), parameterIds: { type: "array", items: ge, minItems: 1, maxItems: 3 }, scale: { type: "array", items: { type: "number", exclusiveMinimum: 0 }, minItems: 2, maxItems: 2 } }) }, ["id", "warpId", "parameterId", "amplitude", "axis"]), Mp = oe({ id: ge, name: ge, parameters: { type: "object", maxProperties: 256, additionalProperties: _t } }), bf = [["warp", "warps", Ip], ["glue", "glues", Ep], ["swing", "swings", Qc], ["preset", "modelPresets", Mp]].flatMap(([e, t, n]) => [{ type: `${e}.put`, schema: oe({ type: { const: `${e}.put` }, value: n }), parse(a) {
                if (we(a, ["type", "value"]), !dn(a.value))
                    throw new RangeError("Expected deformation value");
                return { type: "deformation.put", kind: e, value: structuredClone(a.value) };
            }, apply(a, i) {
                if (i.type !== "deformation.put" || i.kind !== e)
                    throw new RangeError("Command mismatch");
                const s = a.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, l = s[t] ?? [];
                let o = Nl({ ...a, authoring: { ...s, [t]: l.some(d => d.id === i.value.id) ? l.map(d => d.id === i.value.id ? i.value : d) : [...l, i.value] } });
                if (e === "swing") {
                    const d = o.authoring.swings.find(c => c.id === i.value.id), u = d.swingNative?.parameterIds ?? [d.parameterId];
                    if (o.authoring.swings.some(c => c.id !== d.id && !(d.authorGroup && c.authorGroup === d.authorGroup) && (c.swingNative?.parameterIds ?? [c.parameterId]).some(v => u.includes(v))))
                        throw new RangeError("Another swing already drives these parameters");
                    const _ = [...o.parameters];
                    for (const c of u) {
                        const v = _.find(k => k.id === c);
                        if (v?.kind === "blend_shape")
                            throw new RangeError("Swing requires normal parameters");
                        v || _.push({ id: c, name: c, min: -1, max: 1, defaultValue: 0 });
                    }
                    const p = s.swings?.find(c => c.id === d.id), g = new Set([...u, ...p?.swingNative?.parameterIds ?? (p ? [p.parameterId] : [])]);
                    o = { ...o, parameters: _, ...o.rigPhysics ? { rigPhysics: { ...o.rigPhysics, groups: o.rigPhysics.groups.filter(c => c.id !== `PhysicsSwing_${d.id}` && !c.outputs.some(v => g.has(v.parameter))) } } : {} };
                }
                return Oh(o), o;
            } }, { type: `${e}.remove`, schema: oe({ type: { const: `${e}.remove` }, id: ge }), parse(a) { return we(a, ["type", "id"]), { type: "deformation.remove", kind: e, id: ke(a.id) }; }, apply(a, i) {
                if (i.type !== "deformation.remove" || i.kind !== e)
                    throw new RangeError("Command mismatch");
                const s = a.authoring;
                if (e === "swing" && s?.swings?.some(o => o.authorGroup === i.id)) {
                    const o = s.swings.filter(u => u.authorGroup === i.id), d = new Set(o.flatMap(u => u.swingNative?.parameterIds ?? [u.parameterId]));
                    return { ...a, rigPhysics: a.rigPhysics ? { ...a.rigPhysics, groups: a.rigPhysics.groups.filter(u => !u.outputs.some(_ => d.has(_.parameter))) } : void 0, authoring: { ...s, swings: s.swings.filter(u => u.authorGroup !== i.id), swingAuthors: s.swingAuthors?.filter(u => u.id !== i.id) } };
                }
                if (!s?.[t]?.some(o => o.id === i.id))
                    throw new RangeError("Missing deformation");
                const l = Nl({ ...a, authoring: { ...s, ...e === "swing" ? { swingAuthors: s.swingAuthors?.filter(o => !o.motions.some(d => d.generatedIds.includes(i.id))) } : {}, [t]: s[t].filter(o => o.id !== i.id) } });
                return Oh(l), l;
            } }]);
    function Ap(e, t) {
        if (t.type !== "deformation.put" && t.type !== "deformation.remove")
            throw new RangeError("Command mismatch");
        return bf.find(a => a.type === `${t.kind}.${t.type === "deformation.put" ? "put" : "remove"}`).apply(e, t);
    }
    function Rp(e, t, n) {
        const a = [], i = o => [(1 - o) ** 3, 3 * (1 - o) ** 2 * o, 3 * (1 - o) * o * o, o ** 3], s = (o, d) => e.anchors[o * (e.columns + 1) + d], l = (o, d, u) => e.handles[`${o}:${d}:${u}`];
        for (let o = 0; o <= t; o++)
            for (let d = 0; d <= n; d++) {
                const u = d / n * e.columns, _ = o / t * e.rows, p = Math.min(e.columns - 1, Math.floor(u)), g = Math.min(e.rows - 1, Math.floor(_)), c = [[s(g, p), l(g, p, "right"), l(g, p + 1, "left"), s(g, p + 1)], [l(g, p, "bottom"), [0, 0], [0, 0], l(g, p + 1, "bottom")], [l(g + 1, p, "top"), [0, 0], [0, 0], l(g + 1, p + 1, "top")], [s(g + 1, p), l(g + 1, p, "right"), l(g + 1, p + 1, "left"), s(g + 1, p + 1)]];
                for (const [y, M, b, E, A, j, F, N] of [[1, 1, 0, 1, 1, 0, 0, 0], [1, 2, 0, 2, 1, 3, 0, 3], [2, 1, 3, 1, 2, 0, 3, 0], [2, 2, 3, 2, 2, 3, 3, 3]])
                    c[y][M] = [0, 1].map(q => c[b][E][q] + c[A][j][q] - c[F][N][q]);
                const v = i(u - p), k = i(_ - g);
                for (let y = 0; y < 2; y++) {
                    let M = 0;
                    for (let b = 0; b < 4; b++)
                        for (let E = 0; E < 4; E++)
                            M += k[b] * v[E] * c[b][E][y];
                    a.push(M);
                }
            }
        if (e.residual) {
            if (e.residual.length !== a.length)
                throw new RangeError("Stale Bezier residual");
            return a.map((o, d) => o + e.residual[d]);
        }
        return a;
    }
    function jp(e) { return JSON.stringify(e); }
    function Vc(e) {
        const t = e.authoring;
        if (!t?.bezierWarps?.length)
            return e;
        const n = new Map(t.nativeCascade?.deformers.map(i => [i.id, i])), a = t.bezierWarps.filter(i => { const s = n.get(i.id); return s?.type === "warp" && (i.blendId ? s.blendShapes?.find(l => l.id === i.blendId)?.forms[i.cell] : s.grid.cells[i.cell]); });
        return a.length === t.bezierWarps.length ? e : { ...e, authoring: { ...t, bezierWarps: a } };
    }
    const Cp = [{ type: "native_cascade.bezier", schema: oe({ type: { const: "native_cascade.bezier" }, id: ge, cell: { type: "integer", minimum: 0 }, blendId: ge, state: { type: "object" } }, ["type", "id", "cell", "state"]), parse(e) { return we(e, ["type", "id", "cell", "state", "blendId"]), { type: "native_cascade.bezier", id: ke(e.id), cell: Ae(e.cell), ...e.blendId === void 0 ? {} : { blendId: ke(e.blendId) }, state: structuredClone(e.state) }; }, apply(e, t) {
                if (t.type !== "native_cascade.bezier")
                    throw new RangeError("Wrong command");
                const n = e.authoring?.nativeCascade?.deformers.find(l => l.id === t.id), a = t.state;
                if (!n || n.type !== "warp" || !Number.isInteger(t.cell) || !(t.blendId ? n.blendShapes?.find(l => l.id === t.blendId)?.forms[t.cell] : n.grid.cells[t.cell]) || ![a.rows, a.columns].every(l => Number.isInteger(l) && l >= 1 && l <= 16) || a.anchors.length !== (a.rows + 1) * (a.columns + 1) || [...a.anchors, ...Object.values(a.handles)].some(l => l.length !== 2 || l.some(o => !Number.isFinite(o))))
                    throw new RangeError("Invalid Bezier state");
                const i = Rp(a, n.rows, n.columns);
                if (i.some(l => !Number.isFinite(l)))
                    throw new RangeError("Invalid Bezier surface");
                const s = { id: t.id, cell: t.cell, ...t.blendId ? { blendId: t.blendId } : {}, state: structuredClone(a), basis: jp(i) };
                return { ...e, authoring: { ...e.authoring, bezierWarps: [...(e.authoring.bezierWarps ?? []).filter(l => l.id !== t.id || l.cell !== t.cell || l.blendId !== t.blendId), s], nativeCascade: { ...e.authoring.nativeCascade, deformers: e.authoring.nativeCascade.deformers.map(l => l.id !== t.id ? l : { ...l, ...t.blendId ? { blendShapes: l.blendShapes.map(o => o.id !== t.blendId ? o : { ...o, forms: o.forms.map((d, u) => u === t.cell ? { ...d, controlPoints: i } : d) }) } : {}, grid: { ...l.grid, cells: l.grid.cells.map((o, d) => !t.blendId && d === t.cell ? { ...o, form: { ...o.form, controlPoints: i } } : o) } }) } } };
            } }], Np = [{ type: "hierarchy.order", schema: oe({ type: { const: "hierarchy.order" }, id: ge, targetId: ge, domain: { enum: ["parts", "bones", "native", "meshes"] }, position: { enum: ["before", "after"] } }), parse(e) {
                if (we(e, ["type", "id", "targetId", "domain", "position"]), !["parts", "bones", "native", "meshes"].includes(String(e.domain)) || !["before", "after"].includes(String(e.position)))
                    throw new RangeError("Invalid ordering");
                return { type: "hierarchy.order", id: ke(e.id), targetId: ke(e.targetId), domain: e.domain, position: e.position };
            }, apply(e, t) {
                if (t.type !== "hierarchy.order")
                    throw new RangeError("Command mismatch");
                const n = a => {
                    const i = a.find(d => d.id === t.id), s = a.find(d => d.id === t.targetId);
                    if (!i || !s || i.id === s.id)
                        throw new RangeError("Invalid sibling target");
                    if (i.parentId !== s.parentId)
                        throw new RangeError("Ordering requires siblings; reparent first");
                    const l = a.filter(d => d.id !== i.id), o = l.findIndex(d => d.id === s.id);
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
    function zp(e, t) {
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
            const s = a[i - 1], l = a[i], o = l.time - s.time, d = (t - s.time) / o;
            let u = { ...s }, _ = { ...l, time: t, interpolation: s.interpolation };
            if (s.interpolation !== "bezier")
                _.value = s.interpolation === "stepped" ? s.value : s.interpolation === "inverse-stepped" ? l.value : s.value + (l.value - s.value) * d;
            else {
                const p = [s.time, s.value], g = [s.time + s.outHandle[0] * o, s.value + s.outHandle[1]], c = [l.time - l.inHandle[0] * o, l.value + l.inHandle[1]], v = [l.time, l.value], k = B => (1 - B) ** 3 * p[0] + 3 * (1 - B) ** 2 * B * g[0] + 3 * (1 - B) * B * B * c[0] + B ** 3 * v[0];
                let y = 0, M = 1;
                for (let B = 0; B < 28; B++) {
                    const ue = (y + M) / 2;
                    k(ue) < t ? y = ue : M = ue;
                }
                const b = (y + M) / 2, E = (B, ue) => B.map((K, he) => K + (ue[he] - K) * b), A = E(p, g), j = E(g, c), F = E(c, v), N = E(A, j), q = E(j, F), P = E(N, q), ne = Math.max(1e-4, t - s.time);
                u = { ...s, outHandle: [Math.max(0, Math.min(1, (A[0] - s.time) / ne)), A[1] - s.value] }, _ = { ..._, value: P[1], inHandle: [Math.max(0, Math.min(1, (t - N[0]) / ne)), N[1] - P[1]], outHandle: [1 / 3, 0] };
            }
            return [...a.slice(0, i - 1), u, _];
        };
        return { ...e, duration: t, events: e.events?.filter(a => a.time <= t), curves: e.curves.map(a => ({ ...a, keys: n(a.keys) })) };
    }
    const ks = 1e-4;
    function If(e) {
        const t = [];
        for (const n of [...e].sort((a, i) => a.time - i.time))
            t.length && Math.abs(t.at(-1).time - n.time) < ks ? t[t.length - 1] = n : t.push(n);
        return t;
    }
    function Bh(e, t) {
        if (t.action === "duration")
            return zp(e, t.duration);
        if (t.action === "pose" || t.action === "autoKey") {
            let s = e;
            const l = Math.max(0, Math.min(e.duration, t.time));
            for (const [o, d] of Object.entries(t.values)) {
                if (!Number.isFinite(d))
                    continue;
                const u = s.curves.find(p => p.parameterId === o);
                t.action === "autoKey" && l > ks && !u?.keys.some(p => p.time <= ks) && (s = Bh(s, { action: "set", parameterId: o, key: ed(0, t.initialValues?.[o] ?? 0) }));
                const _ = u?.keys.find(p => Math.abs(p.time - l) < ks);
                s = Bh(s, { action: "set", parameterId: o, key: _ ? { ..._, value: d } : ed(t.action === "autoKey" && !u && l <= ks ? 0 : l, d) });
            }
            return s;
        }
        if (t.action === "paste")
            return t.keys.length ? t.keys.reduce((s, { parameterId: l, key: o }) => Bh(s, { action: "set", parameterId: l, key: { ...o, time: Math.max(0, Math.min(e.duration, t.at + o.time)), value: o.value + t.valueOffset } }), e) : e;
        if (t.action === "simplify")
            return { ...e, curves: e.curves.map(s => {
                    if (!t.parameterIds.includes(s.parameterId) || s.keys.length <= 2)
                        return s;
                    const l = [];
                    for (let o = 0; o < s.keys.length; o++) {
                        const d = s.keys[o], u = s.keys[o + 1], _ = l.at(-1);
                        if (u && _ && d.interpolation === "linear" && _.interpolation === "linear") {
                            const p = _.value + (u.value - _.value) * (d.time - _.time) / Math.max(ks, u.time - _.time);
                            if (Math.abs(d.value - p) <= t.tolerance)
                                continue;
                        }
                        l.push(d);
                    }
                    return { ...s, keys: l };
                }) };
        if (t.action === "set") {
            if (t.key.time < 0 || t.key.time > e.duration)
                throw new RangeError("Key outside motion duration");
            const s = e.curves.find(o => o.parameterId === t.parameterId), l = { ...s ?? { parameterId: t.parameterId }, keys: If([...s?.keys ?? [], structuredClone(t.key)]) };
            return { ...e, curves: s ? e.curves.map(o => o === s ? l : o) : [...e.curves, l] };
        }
        const n = (s, l) => t.selection.some(o => o.parameterId === s && Math.abs(o.time - l.time) < ks);
        if (!t.selection.length || t.selection.some(s => !e.curves.some(l => l.parameterId === s.parameterId && l.keys.some(o => Math.abs(o.time - s.time) < ks))))
            throw new RangeError("Motion key selection not found");
        if (t.action === "scale")
            return { ...e, curves: e.curves.map(s => ({ ...s, keys: If(s.keys.map(l => n(s.parameterId, l) ? { ...l, time: Math.max(0, Math.min(e.duration, t.anchorTime + (l.time - t.anchorTime) * Math.max(.001, t.timeScale))), value: t.anchorValue + (l.value - t.anchorValue) * Math.max(.001, t.valueScale) } : l)) })) };
        const a = e.curves.flatMap(s => s.keys.filter(l => n(s.parameterId, l))), i = t.action === "move" ? Math.max(-Math.min(...a.map(s => s.time)), Math.min(e.duration - Math.max(...a.map(s => s.time)), t.deltaTime)) : 0;
        return { ...e, curves: e.curves.map(s => {
                const l = s.keys.filter(d => n(s.parameterId, d));
                if (!l.length)
                    return s;
                if (t.action === "delete")
                    return { ...s, keys: s.keys.filter(d => !n(s.parameterId, d)) };
                if (t.action === "interpolation")
                    return { ...s, keys: s.keys.map(d => n(s.parameterId, d) ? { ...d, interpolation: t.interpolation } : d) };
                const o = l.map(d => { let u = Math.max(0, Math.min(e.duration, d.time + i)); return t.snap > 0 && (u = Math.max(0, Math.min(e.duration, Math.floor(u / t.snap + .5) * t.snap))), { ...d, time: u, value: d.value + t.deltaValue }; });
                return { ...s, keys: If([...s.keys.filter(d => !n(s.parameterId, d)), ...o]) };
            }).filter(s => s.keys.length) };
    }
    function ed(e, t) { return { time: e, value: t, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }; }
    const Hh = { enum: ["linear", "stepped", "inverse-stepped", "bezier"] }, Yh = { type: "array", items: _t, minItems: 2, maxItems: 2 }, Gh = { type: "array", minItems: 1, maxItems: 4096, items: oe({ parameterId: ge, time: _t }) }, td = [{ type: "motion.keys", schema: oe({ type: { const: "motion.keys" }, motionId: ge, edit: { oneOf: [oe({ action: { const: "duration" }, duration: _t }), ...["pose", "autoKey"].map(e => oe({ action: { const: e }, values: { type: "object", additionalProperties: _t }, initialValues: { type: "object", additionalProperties: _t }, time: _t }, ["action", "values", "time"])), oe({ action: { const: "scale" }, selection: Gh, anchorTime: _t, anchorValue: _t, timeScale: _t, valueScale: _t }), oe({ action: { const: "paste" }, keys: { type: "array", maxItems: 4096, items: oe({ parameterId: ge, key: oe({ time: _t, value: _t, interpolation: Hh, outHandle: Yh, inHandle: Yh }) }) }, at: _t, valueOffset: _t }, ["action", "keys", "at"]), oe({ action: { const: "simplify" }, parameterIds: { type: "array", items: ge }, tolerance: { type: "number", minimum: 0 } }), oe({ action: { const: "set" }, parameterId: ge, key: oe({ time: _t, value: _t, interpolation: Hh, outHandle: Yh, inHandle: Yh }) }), oe({ action: { const: "move" }, selection: Gh, deltaTime: _t, deltaValue: _t, snap: { type: "number", minimum: 0 } }), oe({ action: { const: "delete" }, selection: Gh }), oe({ action: { const: "interpolation" }, selection: Gh, interpolation: Hh })] } }), parse(e) {
                if (we(e, ["type", "motionId", "edit"]), !dn(e.edit))
                    throw new RangeError("Expected motion key edit");
                const t = e.edit, n = ke(t.action), a = s => {
                    if (!Hh.enum.includes(s))
                        throw new RangeError("Invalid motion interpolation");
                    return s;
                };
                let i;
                if (n === "duration")
                    we(t, ["action", "duration"]), i = { action: n, duration: Ae(t.duration) };
                else if (n === "pose" || n === "autoKey") {
                    we(t, ["action", "values", "initialValues", "time"]);
                    const s = l => {
                        if (!dn(l))
                            throw new RangeError("Expected parameter values");
                        return Object.fromEntries(Object.entries(l).map(([o, d]) => [ke(o), Ae(d)]));
                    };
                    i = { action: n, values: s(t.values), ...t.initialValues === void 0 ? {} : { initialValues: s(t.initialValues) }, time: Ae(t.time) };
                }
                else if (n === "simplify") {
                    if (we(t, ["action", "parameterIds", "tolerance"]), !Array.isArray(t.parameterIds))
                        throw new RangeError("Expected tracks");
                    const s = Ae(t.tolerance);
                    if (s < 0)
                        throw new RangeError("Negative tolerance");
                    i = { action: n, parameterIds: t.parameterIds.map(ke), tolerance: s };
                }
                else if (n === "paste") {
                    if (we(t, ["action", "keys", "at", "valueOffset"]), !Array.isArray(t.keys) || t.keys.length > 4096)
                        throw new RangeError("Invalid clipboard");
                    i = { action: n, at: Ae(t.at), valueOffset: t.valueOffset === void 0 ? 0 : Ae(t.valueOffset), keys: t.keys.map(s => {
                            we(s, ["parameterId", "key"]);
                            const l = td[0].parse({ type: "motion.keys", motionId: e.motionId, edit: { action: "set", parameterId: s.parameterId, key: s.key } });
                            if (l.type !== "motion.keys" || l.edit.action !== "set")
                                throw new RangeError("Invalid pasted key");
                            return { parameterId: l.edit.parameterId, key: l.edit.key };
                        }) };
                }
                else if (n === "set") {
                    if (we(t, ["action", "parameterId", "key"]), !dn(t.key))
                        throw new RangeError("Expected key");
                    we(t.key, ["time", "value", "interpolation", "outHandle", "inHandle"]);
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
                    if (we(t, ["action", "selection", ...n === "move" ? ["deltaTime", "deltaValue", "snap"] : n === "scale" ? ["anchorTime", "anchorValue", "timeScale", "valueScale"] : n === "interpolation" ? ["interpolation"] : []]), !Array.isArray(t.selection) || !t.selection.length || t.selection.length > 4096)
                        throw new RangeError("Invalid key selection");
                    const s = t.selection.map(l => (we(l, ["parameterId", "time"]), { parameterId: ke(l.parameterId), time: Ae(l.time) }));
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
                let i = Bh(n, t.edit);
                return t.edit.action === "move" && (i = { ...i, curves: i.curves.map(s => { const l = e.parameters.find(o => o.id === s.parameterId); return { ...s, keys: s.keys.map(o => ({ ...o, value: Math.max(l.min, Math.min(l.max, o.value)) })) }; }) }), { ...e, authoring: { ...e.authoring, motions: e.authoring.motions.map(s => s === n ? i : s) } };
            } }], Op = [{ type: "skeleton.calibration", schema: oe({ type: { const: "skeleton.calibration" }, calibration: { anyOf: [{ type: "object" }, { type: "null" }] } }), parse(e) { return we(e, ["type", "calibration"]), e.calibration !== null && sf(e.calibration), { type: "skeleton.calibration", calibration: structuredClone(e.calibration) }; }, apply(e, t) {
                if (t.type !== "skeleton.calibration")
                    throw new RangeError("Command mismatch");
                const n = { ...e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] } };
                return t.calibration === null ? delete n.skeletonCalibration : (sf(t.calibration), n.skeletonCalibration = structuredClone(t.calibration)), { ...e, authoring: n };
            } }, { type: "skeleton.enabled", schema: oe({ type: { const: "skeleton.enabled" }, enabled: { type: "boolean" } }), parse(e) {
                if (we(e, ["type", "enabled"]), typeof e.enabled != "boolean")
                    throw new RangeError("Expected enabled flag");
                return { type: "skeleton.enabled", enabled: e.enabled };
            }, apply(e, t) {
                if (t.type !== "skeleton.enabled" || !e.authoring)
                    throw new RangeError("Missing skeleton");
                return { ...e, authoring: { ...e.authoring, skeletonEnabled: t.enabled } };
            } }], Sp = [{ type: "rig_physics.put", schema: oe({ type: { const: "rig_physics.put" }, physics: { type: "object" } }), parse(e) {
                if (we(e, ["type", "physics"]), !dn(e.physics))
                    throw new RangeError("Expected physics configuration");
                return { type: "rig_physics.put", physics: structuredClone(e.physics) };
            }, apply(e, t) {
                if (t.type !== "rig_physics.put")
                    throw new RangeError("Command mismatch");
                const n = { ...e, rigPhysics: structuredClone(t.physics) };
                return bc(n), n;
            } }];
    function qp(e, t) {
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
            const E = a.find(A => A.id === b);
            if (E) {
                const A = s.get(E.parentId) ?? [];
                A.includes(b) || A.push(b), s.set(E.parentId, A);
            }
            else if (n.some(A => A.id === b))
                i.set(b, b);
            else
                throw new RangeError(`Missing swing target ${b}`);
        }
        for (const [b, E] of s) {
            let A = 1;
            for (; [...n, ...a, ...e.rotations].some(he => he.id === `SwingWarp_${t.id}_${A}`);)
                A++;
            const j = `SwingWarp_${t.id}_${A}`, F = E.flatMap(he => Array.from((() => { const me = a.find(J => J.id === he); return sa(me.grid, me.forms, Object.fromEntries(e.parameters.map(J => [J.id, J.defaultValue]))) ?? me.forms[0]; })())), N = F.filter((he, me) => me % 2 === 0), q = F.filter((he, me) => me % 2 === 1), P = Math.min(...N), ne = Math.min(...q), B = Math.max(...N) - P, ue = Math.max(...q) - ne;
            if (!(B > 0 && ue > 0))
                throw new RangeError("Degenerate swing bounds");
            const K = [];
            for (let he = 0; he <= 2; he++)
                for (let me = 0; me <= 2; me++)
                    K.push(me / 2, he / 2);
            n.push({ id: j, parentId: b, meshIds: E, bounds: [P, ne, B, ue], cols: 2, rows: 2, bilinear: !1, axes: [], forms: [K] });
            for (const he of E) {
                const me = a.findIndex(J => J.id === he);
                a[me] = { ...a[me], parentId: j };
            }
            for (const he of E)
                i.set(he, j);
        }
        const l = t.name.replace(/[^a-zA-Z0-9_]/g, "") || "Swing", o = new Set((e.authoring?.swings ?? []).filter(b => b.id.startsWith(`${t.id}/`)).flatMap(b => b.swingNative?.parameterIds ?? [b.parameterId])), d = b => t.motions.map(E => Array.from({ length: E.shape.segments }, (A, j) => `ParamSwing${b}${t.motions.length > 1 ? E.shape.kind === "LATERAL" ? "_X" : "_Y" : ""}${E.shape.segments > 1 ? `_${j + 1}` : ""}`));
        let u = 1, _ = d(l);
        for (; _.flat().some(b => e.parameters.some(E => E.id === b) && !o.has(b));)
            _ = d(`${l}${++u}`);
        const p = [...new Set(t.targets.map(b => i.get(b)))];
        let g = { ...e, meshes: a, authoring: { ...e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, warps: n, swingAuthors: (e.authoring?.swingAuthors ?? []).filter(b => b.id !== t.id), swings: (e.authoring?.swings ?? []).filter(b => !b.id.startsWith(`${t.id}/`)) } };
        const c = bf.find(b => b.type === "swing.put");
        t.motions.forEach((b, E) => { const A = b.parameterIds ?? _[E]; p.forEach((j, F) => { const N = { id: `${t.id}/${E}/${F}`, authorGroup: t.id, warpId: j, parameterId: A[0], amplitude: 0, axis: b.shape.kind === "LATERAL" ? "x" : "y", swingAuthor: b.shape, swingNative: { shape: { ...b.shape, fulcrum: b.shape.fulcrum === "AUTO" ? "TOP" : b.shape.fulcrum }, parameterIds: A, scale: [1, 1] } }; g = c.apply(g, { type: "deformation.put", kind: "swing", value: { ...N } }); }); });
        const v = e.authoring?.swingAuthors?.find(b => b.id === t.id), k = (e.authoring?.swings ?? []).filter(b => b.authorGroup === t.id).map(b => b.id), y = g.authoring.swings.filter(b => b.authorGroup === t.id), M = y.map(b => b.id);
        return { ...g, authoring: { ...g.authoring, swingAuthors: [...(e.authoring?.swingAuthors ?? []).filter(b => b.id !== t.id), { id: t.id, name: t.name, targets: [...t.targets], motions: t.motions.map((b, E) => ({ config: structuredClone(b.shape), parameterIds: [...y.find(A => A.id.startsWith(`${t.id}/${E}/`)).swingNative.parameterIds], generatedIds: y.filter(A => A.id.startsWith(`${t.id}/${E}/`)).map(A => A.id) })), journal: [...v?.journal ?? [], { added: M.filter(b => !k.includes(b)), removed: k.filter(b => !M.includes(b)) }] }] } };
    }
    const Fp = [{ type: "swing.author", schema: oe({ type: { const: "swing.author" }, id: ge, name: ge, targets: { type: "array", items: ge, minItems: 1 }, motions: { type: "array", minItems: 1, items: oe({ shape: Qc.properties.swingAuthor, parameterIds: { type: "array", items: ge } }, ["shape"]) } }), parse(e) { return we(e, ["type", "id", "name", "targets", "motions"]), ke(e.id), ke(e.name), e; }, apply(e, t) { return qp(e, t); } }];
    function rd(e, t, n, a, i, s = e, l = 1, o = 1) {
        if (a.version !== 1 || e.length !== (t + 1) * (n + 1) * 2 || i.length !== a.segments || s.length % 2 || l <= 0 || o <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (i.every(Pt => Pt === 0))
            return [...s];
        const d = (Pt, Dt) => [e[(Pt * (n + 1) + Dt) * 2] * l, e[(Pt * (n + 1) + Dt) * 2 + 1] * o], u = (Pt, Dt) => [(Pt[0] + Dt[0]) / 2, (Pt[1] + Dt[1]) / 2], _ = u(d(0, 0), d(0, n)), p = u(d(t, 0), d(t, n)), g = u(d(0, 0), d(t, 0)), c = u(d(0, n), d(t, n)), v = a.fulcrum === "TOP" || a.fulcrum === "BOTTOM", [k, y] = a.fulcrum === "TOP" ? [_, p] : a.fulcrum === "BOTTOM" ? [p, _] : a.fulcrum === "LEFT" ? [g, c] : [c, g], M = y[0] - k[0], b = y[1] - k[1], E = Math.max(1e-4, Math.hypot(M, b)), A = v ? c[0] - g[0] : p[0] - _[0], j = v ? c[1] - g[1] : p[1] - _[1], F = -b * A + M * j < 0 ? -1 : 1, N = a.placement.tilt * Math.PI / 180, q = M / E * Math.cos(N) - F * b / E * Math.sin(N), P = b / E * Math.cos(N) + F * M / E * Math.sin(N), ne = a.kind === "LATERAL" ? c[0] - g[0] : p[0] - _[0], B = a.kind === "LATERAL" ? c[1] - g[1] : p[1] - _[1], ue = -P * ne + q * B < 0 ? -1 : 1, K = -P * ue, he = q * ue, me = Math.max(1e-4, v ? Math.hypot(c[0] - g[0], c[1] - g[1]) : Math.hypot(p[0] - _[0], p[1] - _[1])), J = k[0] + M * a.placement.x - F * b / E * me * a.placement.y, _e = k[1] + b * a.placement.x + F * M / E * me * a.placement.y, ae = a.segments, W = 1 + 3 * a.softness, Re = (Pt, Dt) => Math.max(0, Math.min(1, (Pt - Dt / ae) * ae)) ** W, qe = Pt => i.reduce((Dt, rn, ba) => Dt + rn * (a.flip ? -1 : 1) * Re(Pt, ba), 0) / ae, De = Pt => {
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
        const Tr = Nt ? (mt + Nt) / 2 : Lt, gt = [], Qe = [];
        let Wt = 1;
        for (let Pt = 0; Pt < s.length; Pt += 2) {
            const Dt = s[Pt] * l - J, rn = s[Pt + 1] * o - _e;
            gt.push(Dt * q + rn * P), Qe.push(Dt * K + rn * he), Wt = Math.max(Wt, gt.at(-1) / E);
        }
        const In = Wt / 256, kr = [0], Sn = [0], la = [];
        for (let Pt = 0; Pt <= 256; Pt++)
            la.push(Tr * qe(Pt * In));
        for (let Pt = 1; Pt <= 256; Pt++) {
            const Dt = Tr * qe((Pt - .5) * In);
            kr.push(kr[Pt - 1] + In * Math.cos(Dt)), Sn.push(Sn[Pt - 1] + In * Math.sin(Dt));
        }
        const yr = a.kind === "LATERAL" ? v : !v, _r = q * ne + P * B < 0 ? -1 : 1, ri = [...s];
        return gt.forEach((Pt, Dt) => {
            const rn = Pt / E;
            if (rn <= 0)
                return;
            let ba, Rt;
            if (yr) {
                const ha = Math.min(256, rn / In), qn = Math.min(255, Math.floor(ha)), Ia = ha - qn, po = (la[qn] + (la[qn + 1] - la[qn]) * Ia) * (1 - a.parallel), Gi = qe(rn), pn = Qe[Dt] * (1 + a.zoom * Math.abs(Gi));
                ba = (kr[qn] + (kr[qn + 1] - kr[qn]) * Ia) * E - pn * Math.sin(po) - a.lift * E * Gi * Gi, Rt = (Sn[qn] + (Sn[qn + 1] - Sn[qn]) * Ia) * E + pn * Math.cos(po);
            }
            else {
                const ha = .00390625, qn = Math.max(0, rn - ha), Ia = _r * a.magnitude * (qe(rn + ha) - qe(qn)) / (rn + ha - qn);
                ba = Pt + _r * a.magnitude * qe(rn) * E, Rt = Qe[Dt] / Math.sqrt(Math.max(.2, 1 + Ia)) * (1 + a.zoom * Math.abs(qe(rn)));
            }
            ri[Dt * 2] = (J + q * ba + K * Rt) / l, ri[Dt * 2 + 1] = (_e + P * ba + he * Rt) / o;
        }), ri;
    }
    const Tp = { HAIR: [[.22, .04, .6, 0, .7], [.1, 0, .5, .04, .5]], ACCESSORY: [[.3, .06, .1, 0, 0], [.14, 0, .2, 0, 0]], CLOTH: [[.16, .02, .8, .04, .6], [.08, 0, .7, .06, .5]] }, Pp = { HAIR: [.92, .9, 1.3, 1.6, 1.4], ACCESSORY: [.96, .6, 1.8, 1.8, 1.6], CLOTH: [.85, 1.2, .9, 1.3, 1.2] };
    function Lp(e, t) {
        const n = e.authoring, a = n?.swings?.find(A => A.id === t.id);
        if (!n || !a?.swingAuthor)
            throw new RangeError("Missing authored swing");
        const i = a.swingAuthor, s = i.kind === "VERTICAL", [l, o, d, u, _] = Tp[t.preset][s ? 1 : 0], p = { ...i, magnitude: l, lift: o, softness: d, zoom: u, parallel: _ };
        let g = Nl({ ...e, authoring: { ...n, swings: n.swings.map(A => A.id === t.id ? { ...A, swingAuthor: p } : A) } });
        const c = g.authoring.swings.find(A => A.id === t.id), v = c.swingNative.parameterIds;
        if (g.authoring.swings.some(A => A.id !== t.id && !(a.authorGroup && A.authorGroup === a.authorGroup) && (A.swingNative?.parameterIds ?? [A.parameterId]).some(j => v.includes(j))))
            throw new RangeError("Another swing already drives these parameters");
        const k = [...g.parameters];
        for (const A of v) {
            const j = k.find(F => F.id === A);
            if (j?.kind === "blend_shape")
                throw new RangeError("Swing requires normal parameters");
            j || k.push({ id: A, name: A, min: -1, max: 1, defaultValue: 0 });
        }
        const y = `PhysicsSwing_${t.id}`, M = [...(g.rigPhysics?.groups ?? []).filter(A => A.id !== y)], E = (s ? [["ParamAngleY", 60, "x"], ["ParamBodyAngleY", 40, "x"], ["ParamAngleZ", 20, "angle"]] : [["ParamAngleX", 60, "x"], ["ParamAngleZ", 60, "angle"], ["ParamBodyAngleX", 40, "x"], ["ParamBodyAngleZ", 40, "angle"]]).filter(([A]) => k.some(j => j.id === A) && !v.includes(A)).map(([A, j, F]) => ({ parameter: A, weight: j, type: F, reflect: !1 }));
        if (t.physics && E.length) {
            const A = g.authoring.warps.find(K => K.id === a.warpId), j = Jc(g, A), F = c.swingNative.shape.fulcrum, N = Math.fround(Math.max(3, Math.min(16, (F === "TOP" || F === "BOTTOM" ? j.height : j.width) / 30))), [q, P, ne, B, ue] = Pp[t.preset];
            M.push({ id: y, name: t.id, inputs: E, outputs: v.map((K, he) => ({ parameter: K, weight: 100, type: "angle", reflect: !1, vertex: he + 1, scale: s ? ue : B })), segments: v.map(() => ({ length: Math.fround(N / v.length), mobility: q, delay: P, acceleration: ne })), normalization: { positionMin: -10, positionDefault: 0, positionMax: 10, angleMin: -30, angleDefault: 0, angleMax: 30 } });
        }
        return g = { ...g, parameters: k, rigPhysics: { version: 1, fps: g.rigPhysics?.fps ?? null, groups: M } }, St(g), g;
    }
    const Dp = [{ type: "swing.preset", schema: oe({ type: { const: "swing.preset" }, id: ge, preset: { enum: ["HAIR", "ACCESSORY", "CLOTH"] }, physics: { type: "boolean" } }), parse(e) {
                if (we(e, ["type", "id", "preset", "physics"]), !["HAIR", "ACCESSORY", "CLOTH"].includes(String(e.preset)) || typeof e.physics != "boolean")
                    throw new RangeError("Invalid swing preset");
                return { type: "swing.preset", id: ke(e.id), preset: e.preset, physics: e.physics };
            }, apply(e, t) {
                if (t.type !== "swing.preset")
                    throw new RangeError("Command mismatch");
                return Lp(e, t);
            } }];
    function nd(e, t) {
        const n = e.authoring?.swings?.filter(c => c.authorGroup === t) ?? [];
        if (n.length) {
            let c = { ...e, authoring: { ...e.authoring, swingAuthors: e.authoring?.swingAuthors?.filter(v => v.id !== t) } };
            for (const v of n)
                c = nd(c, v.id);
            return c;
        }
        const a = e.authoring, i = a?.swings?.find(c => c.id === t);
        if (!a || !i?.swingAuthor || !i.swingNative)
            throw new RangeError("Missing authored swing");
        const s = i.swingNative, l = a.warps?.find(c => c.id === i.warpId);
        if (!l)
            throw new RangeError("Missing swing warp");
        const o = [...l.axes];
        for (const c of s.parameterIds) {
            const v = o.findIndex(y => y.parameterId === c), k = [...new Set([...v < 0 ? [] : o[v].keys, -1, 0, 1])].sort((y, M) => y - M);
            v < 0 ? o.push({ parameterId: c, keys: k }) : o[v] = { parameterId: c, keys: k };
        }
        const d = or(o);
        if (d.cellCount > 4096)
            throw new RangeError("Swing bake grid budget");
        const u = or(l.axes), _ = Object.fromEntries(e.parameters.map(c => [c.id, c.defaultValue])), p = Array.from({ length: d.cellCount }, (c, v) => {
            const k = { ..._ };
            let y = v;
            for (const E of o)
                k[E.parameterId] = E.keys[y % E.keys.length], y = Math.floor(y / E.keys.length);
            const M = { ...k };
            for (const E of s.parameterIds)
                M[E] = _[E] ?? 0;
            const b = Array.from(sa(u, l.forms.map(E => new Float32Array(E)), M) ?? new Float32Array(l.forms[0]));
            return rd(b, l.rows, l.cols, s.shape, s.parameterIds.map(E => k[E] ?? 0), b, ...s.scale).map(Math.fround);
        }), g = { ...e, authoring: { ...a, warps: a.warps.map(c => c.id === l.id ? { ...c, axes: o, forms: p } : c), swings: a.swings.filter(c => c.id !== t), swingAuthors: a.swingAuthors?.filter(c => !c.motions.some(v => v.generatedIds.includes(t))) } };
        return St(g), g;
    }
    const Bp = [{ type: "swing.bake", schema: oe({ type: { const: "swing.bake" }, id: ge }), parse(e) { return we(e, ["type", "id"]), { type: "swing.bake", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "swing.bake")
                    throw new RangeError("Command mismatch");
                return nd(e, t.id);
            } }], Hp = [{ type: "swing.regenerate", schema: oe({ type: { const: "swing.regenerate" }, id: ge }), parse(e) { return we(e, ["type", "id"]), { type: "swing.regenerate", id: ke(e.id) }; }, apply(e, t) {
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
    class Yp {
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
    function Vo(e) {
        if (!e.length)
            throw new RangeError("Missing anatomical bounds");
        const t = { left: Math.min(...e.map(n => n.bounds.left)), top: Math.min(...e.map(n => n.bounds.top)), right: Math.max(...e.map(n => n.bounds.right)), bottom: Math.max(...e.map(n => n.bounds.bottom)) };
        if (!Object.values(t).every(Number.isFinite) || t.right <= t.left || t.bottom <= t.top)
            throw new RangeError("Degenerate anatomical bounds");
        return t;
    }
    function ad(e) {
        const t = e.filter(_ => _.role === "FACE"), n = Vo(t), a = zl(n), i = Math.fround, s = e.filter(_ => (_.opaquePixels ?? 1) > 0), l = _ => { const p = Math.max(1, i(_.reduce((g, c) => g + (c.opaquePixels ?? 1), 0))); return [0, 1].map(g => i(i(_.reduce((c, v) => { const k = g === 0 ? v.centroidX ?? zl(v.bounds)[0] : v.centroidY ?? zl(v.bounds)[1]; return c + i(k * (v.opaquePixels ?? 1)); }, 0)) / p)); }, o = i(n.right - n.left), d = [];
        for (const [_, p] of [["EYEWHITE", 6], ["IRIDES", 5], ["EYELASH", 4], ["EYEBROW", 3], ["CLOSED_EYE", 2], ["EAR", 1]]) {
            const g = s.filter(E => E.role === _);
            if (g.length < 2)
                continue;
            const c = g.filter(E => E.side && E.side !== "NONE"), v = c.filter(E => E.side === "LEFT"), k = c.filter(E => E.side === "RIGHT");
            let y;
            if (v.length && k.length)
                y = [l(v), l(k)];
            else {
                if (c.length)
                    continue;
                {
                    const E = g.map(A => [A.centroidX ?? zl(A.bounds)[0], A.centroidY ?? zl(A.bounds)[1]]).sort((A, j) => A[0] - j[0]);
                    y = [E[0], E.at(-1)];
                }
            }
            y.sort((E, A) => E[0] - A[0]);
            const M = i(y[1][0] - y[0][0]);
            if (M < i(o * i(.08)))
                continue;
            const b = i(Math.atan2(i(y[1][1] - y[0][1]), M) * 180 / Math.PI);
            Math.abs(b) > 45 || d.push({ degrees: b, weight: i(p * Math.max(.2, Math.min(1, i(M / Math.max(o, 1))))) });
        }
        if (!d.length) {
            const _ = s.filter(g => ["EYEWHITE", "IRIDES", "EYELASH", "CLOSED_EYE", "EYEBROW"].includes(g.role)), p = s.filter(g => ["MOUTH", "TEETH", "TONGUE", "NOSE"].includes(g.role));
            if (_.length && p.length) {
                const g = l(_), c = l(p), v = i(c[1] - g[1]);
                if (v >= i(i(n.bottom - n.top) * i(.08))) {
                    const k = i(Math.atan2(-i(c[0] - g[0]), v) * 180 / Math.PI);
                    Math.abs(k) <= 45 && d.push({ degrees: k, weight: 1 });
                }
            }
        }
        let u = 0;
        if (d.length) {
            d.sort((v, k) => v.degrees - k.degrees);
            const _ = i(i(d.reduce((v, k) => v + k.weight, 0)) * .5);
            let p = 0;
            const g = d.find(v => (p = i(p + v.weight), p >= _)).degrees, c = d.filter(v => Math.abs(i(v.degrees - g)) <= 12);
            u = i(i(c.reduce((v, k) => v + i(k.degrees * k.weight), 0)) / Math.max(i(1e-4), i(c.reduce((v, k) => v + k.weight, 0)))), Math.abs(u) < .25 && (u = 0), u = Math.max(-45, Math.min(45, u));
        }
        return new Yp(Math.max(-45, Math.min(45, u)), ...a);
    }
    function Gp(e) {
        const t = e.filter(n => n.role === "TOPWEAR");
        if (!t.length)
            throw new RangeError("Body rig requires semantic TOPWEAR torso anatomy");
        return Vo(t);
    }
    const { abs: co, max: _o, sign: Xh, tanh: id } = Math, oa = (e, t, n) => Math.max(t, Math.min(n, e));
    class $s {
        constructor(t, n, a, i) { this.left = t, this.top = n, this.right = a, this.bottom = i; }
        left;
        top;
        right;
        bottom;
        get width() { return this.right - this.left; }
        get height() { return this.bottom - this.top; }
        get centerX() { return (this.left + this.right) / 2; }
        get centerY() { return (this.top + this.bottom) / 2; }
        static from(t) { return new $s(t.left, t.top, t.right, t.bottom); }
    }
    const Xp = { faceTurn: 11.2, faceTurnBase: 2, faceTilt: 6.2, faceLift: 1.8, faceArch: 4, faceCorner: 100, faceOutsideFollow: 1.8, yawEase: 32, pitchEase: 22, featurePlane: 5, headShellTurn: .9, headShellCrown: .4, headShellTilt: .8, faceContour: 1.8, faceLeanDown: 12, faceLeanUp: 8, displacementShift: 5.5, displacementNarrow: 15, displacementTilt: 5, displacementTwist: 3, eyeFarShrink: 8.5, eyeNearGrow: 1.2, eyeShift: 2, eyeTilt: 8, eyeLidCurve: 3, eyeTiltStretch: 7, irisShift: 5.5, irisKeepWidth: 5, irisTilt: 3.5, gazeX: 10, gazeY: 8.5, blinkDepth: 38, blinkCorner: 34, eyelashSquash: 88, irisJellyStretch: 11, irisJellySquash: 4.5, browLift: 12, browFarShrink: 10.5, browNearGrow: 1.8, browShift: 1.8, browTilt: 10.5, mouthSmile: 10.5, mouthSmileBase: 1.8, mouthFormWiden: 7, mouthClosedNarrow: 8, mouthSeam: 48, teethFade: 15, mouthShift: 5.8, mouthCornerLag: 8.5, mouthNearLag: 3.5, mouthTurnArch: 6, mouthTilt: 13, noseShift: 10.5, noseTilt: 10, earFade: 48, earFarShrink: 28, earShift: 3.5, frontHairTurn: 2, frontHairTilt: .6, frontHairPerspective: 10, backHairTurn: 1.8, frontHairSway: 12, frontHairCurl: 3, backHairSway: 10, backHairCurl: 2.5, hairRollHold: 80, turnDegrees: 12, armSwingDegrees: 4, hipShift: 2.5, turnFade: .5, sink: 3.5, rise: 1.2, kneesIn: 35, kneesInRest: 10, openShorten: 1.5, openWiden: 2, standStretch: 1.5, standNarrow: 1.5, leanDegrees: 28, leanBackDegrees: 12, pelvisShare: 30, headGrow: 15, chestGrow: 8, bodyShrink: 6, legShrink: 10, bodyZDegrees: 3, breathLift: 3, breathWiden: 2.5, torsoDepth: 70, turnCameraDistance: 3, leanCameraDistance: 9 };
    class Ef {
        constructor(t, n, a, i, s, l, o, d, u, _) { this.face = t, this.centerX = n, this.centerY = a, this.radiusX = i, this.radiusY = s, this.eyeLineY = l, this.noseLineY = o, this.mouthLineY = d, this.chinX = u, this.chinY = _; }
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
        static from(t) { const n = ad(t), a = t.filter(j => (j.opaquePixels ?? 1) > 0).map(j => ({ ...j, bounds: n.boundsToAligned(j.bounds) })), i = $s.from(n.boundsToAligned(Vo(t.filter(j => j.role === "FACE")))), s = j => { const F = a.filter(N => j.includes(N.role)); return F.length ? $s.from(Vo(F)) : void 0; }, l = ["EYEWHITE", "EYELASH", "EYE_CLOSE"], o = a.filter(j => l.includes(j.role)), d = o.length ? o : a.filter(j => j.role === "IRIDES"), u = [...new Set(d.map(j => j.side))].map(j => { const F = $s.from(Vo([...d.filter(N => N.side === j), ...a.filter(N => N.role === "IRIDES" && N.side === j)])); return new $s(F.left - 4, F.top - 4, F.right + 4, F.bottom + 4); }), _ = u.length ? $s.from(Vo(u.map(j => ({ role: "EYE", bounds: j })))) : void 0, p = u.filter(j => j.centerX < i.centerX).sort((j, F) => j.centerX - F.centerX)[0], g = u.filter(j => j.centerX > i.centerX).sort((j, F) => F.centerX - j.centerX)[0], c = p && g ? (p.centerX + g.centerX) / 2 : _?.centerX ?? i.centerX, v = _?.centerY ?? i.top + i.height * .38, k = s(["NOSE"]), y = s(["MOUTH", "TOOTH_T", "TOOTH_B", "TONGUE"]), M = y?.centerY ?? i.top + i.height * .7, b = k?.centerY ?? v + (M - v) * .52, E = oa(k ? c * .72 + k.centerX * .28 : y ? c * .82 + y.centerX * .18 : c, i.left + i.width * .3, i.right - i.width * .3), A = oa(v + (M - v) * .38, i.top + i.height * .3, i.top + i.height * .58); return new Ef(i, E, A, _o(1, E - i.left, i.right - E), _o(1, A - i.top, i.bottom - A), v, b, M, y ? E * .68 + y.centerX * .32 : E, i.bottom); }
        tuning = Xp;
        surfacePoint(t, n, a, i, s) {
            if (a == 0 && i == 0)
                return [t, n];
            const l = this.artisticYaw(a, s), o = this.artisticPitch(i, s), d = co(l), u = l == 0 ? 0 : Xh(l), _ = (t - this.centerX) / this.radiusX, p = (n - this.centerY) / this.radiusY, g = oa(_, -1, 1), c = oa(p, -1.2, 1.2), v = g * u, k = oa((p + .15) / 1.15, 0, 1), y = Math.pow(_o(0, 1 - g * g), 1.3), M = _o(0, 1 - c * .72 * (c * .72)), b = (this.tuning.faceTurnBase + this.perspectiveRollProfile(v) * this.tuning.faceTurn) / 100;
            let E = l * this.radiusX * b * (.9 + M * .1), A = -o * this.radiusY * this.tuning.faceLift / 100;
            A += o * c * this.radiusY * this.tuning.faceTilt / 100 * (.78 + y * .22), A += -o * y * this.radiusY * this.tuning.faceArch / 100;
            const j = l * o * this.tuning.faceCorner / 100;
            E += j * this.radiusX * y * (.012 + k * .018), A += j * this.radiusY * g * y * .028, A += -d * o * this.tuning.faceCorner / 100 * this.radiusY * y * (.007 + k * .008);
            const F = _o(0, co(_) - 1), N = _o(0, co(p) - 1), q = oa(1 - F * .62 - N * .38, .24, 1), P = l * this.radiusX * this.tuning.faceOutsideFollow / 100, ne = -o * this.radiusY * this.tuning.faceOutsideFollow / 100;
            return E = E * q + P * (1 - q), A = A * q + ne * (1 - q), [t + E, n + A];
        }
        featureOffset(t, n, a, i, s, l, o) {
            if (s == 0 && l == 0)
                return [0, 0];
            const d = this.artisticYaw(s, o), u = this.artisticPitch(l, o), _ = co(d), p = d == 0 ? 0 : Xh(d), g = n.left + a * n.width, c = g < this.centerX - this.radiusX * .025 ? -1 : g > this.centerX + this.radiusX * .025 ? 1 : n.centerX < this.centerX ? -1 : 1, v = p != 0 && c * p > 0, k = (a - .5) * 2, y = _o(0, 1 - k * k), M = d * u * this.tuning.featurePlane / 100;
            switch (t) {
                case "EYE": {
                    const b = Math.pow(_, 1.35), E = v ? 1 - this.tuning.eyeFarShrink / 100 * b : 1 + this.tuning.eyeNearGrow / 100 * b, A = p * _ * this.radiusX * this.tuning.eyeShift / 100 + (a - .5) * n.width * (E - 1);
                    let j = M * (g + A - this.centerX);
                    return j += -u * n.height * (this.tuning.eyeTilt + y * this.tuning.eyeLidCurve) / 100, j += u * (i - .5) * n.height * this.tuning.eyeTiltStretch / 100, [A, j];
                }
                case "IRIS": {
                    const b = (v ? this.tuning.irisKeepWidth : this.tuning.irisKeepWidth / 5) / 100 * _, E = (a - .5) * n.width * b - p * n.width * _ * this.tuning.irisShift / 100, A = -u * n.height * this.tuning.irisTilt / 100;
                    return [E, A];
                }
                case "BROW": {
                    const b = v ? 1 - _ * this.tuning.browFarShrink / 100 : 1 + _ * this.tuning.browNearGrow / 100, E = p * _ * this.radiusX * this.tuning.browShift / 100 + (a - .5) * n.width * (b - 1);
                    let A = M * (g + E - this.centerX);
                    return A += -u * n.height * (this.tuning.browTilt / 100 - y * .025), [E, A];
                }
                case "NOSE": {
                    const b = .58 + i * .52;
                    let E = p * _ * this.radiusX * this.tuning.noseShift / 100 * b;
                    E += p * _ * n.width * y * (i - .28) * .055;
                    let A = -u * n.height * (this.tuning.noseTilt / 100 + i * .19);
                    return A += _ * _ * n.height * y * .045, E += d * u * this.radiusX * (.018 + i * .014), A += -_ * u * n.height * i * .055, [E, A];
                }
                case "MOUTH": {
                    const b = k * p, E = oa((b + 1) * .5, 0, 1), A = Math.pow(co(k), 1.35) * (this.tuning.mouthNearLag + E * (this.tuning.mouthCornerLag - this.tuning.mouthNearLag)) / 100;
                    let j = p * _ * this.radiusX * this.tuning.mouthShift / 100 - p * _ * n.width * A;
                    j += d * u * n.width * (.028 + k * .018);
                    let F = M * (g + j - this.centerX);
                    return F += y * n.height * _ * this.tuning.mouthTurnArch / 100, F += -u * n.height * (this.tuning.mouthTilt / 100 + i * .12), F += -_ * u * y * n.height * .075, [j, F];
                }
                case "EAR": {
                    const b = v ? 1 - _ * this.tuning.earFarShrink / 100 : 1 + _ * .025, E = -p * _ * this.radiusX * this.tuning.earShift / 100 + (a - .5) * n.width * (b - 1), A = -u * n.height * .055 + d * u * k * n.height * .022;
                    return [E, A];
                }
            }
        }
        earOpacity(t, n, a) { const i = this.artisticYaw(n, a); return i == 0 || co(t.centerX - this.centerX) < this.radiusX * .08 ? 1 : Xh(t.centerX - this.centerX) * Xh(i) > 0 ? oa(1 - co(i) * this.tuning.earFade / 100, 0, 1) : 1; }
        artisticYaw(t, n) { return oa(id(t / this.tuning.yawEase) * oa(n, 0, 4), -4.6, 4.6); }
        artisticPitch(t, n) { return oa(id(t / this.tuning.pitchEase) * oa(n, 0, 4), -4.4, 4.4); }
        perspectiveRollProfile(t) { const n = oa(t, -1, 1), a = -.72, i = .08; return n < a ? this.smoothStep((n + 1) / (a + 1)) : n <= i ? 1 : 1 - this.smoothStep((n - i) / (1 - i)); }
        smoothStep(t) { const n = oa(t, 0, 1); return n * n * (3 - 2 * n); }
    }
    function Up(e, t) {
        const n = e.filter(c => c.role === "LEGWEAR" || c.role === "FOOTWEAR");
        if (!n.length)
            return [];
        const a = c => ({ left: Math.min(...c.map(v => v.bounds.left)), right: Math.max(...c.map(v => v.bounds.right)), top: Math.min(...c.map(v => v.bounds.top)), bottom: Math.max(...c.map(v => v.bounds.bottom)) }), i = a(n), s = e.filter(c => c.role === "BOTTOMWEAR"), l = a(e.filter(c => ["TOPWEAR", "BOTTOMWEAR"].includes(c.role))), o = (s.length ? a(s).top + (a(s).bottom - a(s).top) * .2 : l.top + (l.bottom - l.top) * .62) + t.length * .12;
        if (i.bottom < t.waistY + t.length || i.bottom - 1 <= o + 10)
            throw new RangeError("Standing rig requires leg anatomy extending below the hips");
        const d = n.filter(c => c.role === "FOOTWEAR"), u = d.length ? a(d) : void 0, _ = Math.max(o + 10, Math.min(i.bottom - 1, u ? u.top + (u.bottom - u.top) * .3 : i.bottom - (i.bottom - o) * .08)), p = ["LEFT", "RIGHT"], g = p.map(c => n.filter(v => v.side === c));
        return p.map((c, v) => { const k = g.every(b => b.length) ? a(g[v]) : void 0, y = k ? (k.left + k.right) / 2 : i.left + (i.right - i.left) * (v === 0 ? .75 : .25), M = y + (t.centerX - y) * .1; return { hipX: M, hipY: o, kneeX: (M + y) / 2, kneeY: (o + _) / 2, ankleX: y, ankleY: _, floorY: i.bottom }; });
    }
    const Ol = (e, t, n) => Math.max(t, Math.min(n, e)), Sl = e => { const t = Ol(e, 0, 1); return t * t * (3 - 2 * t); }, sd = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n], Uh = e => { const t = Math.max(1, Math.hypot(e.kneeX - e.hipX, e.kneeY - e.hipY)), n = Math.max(1, Math.hypot(e.ankleX - e.kneeX, e.ankleY - e.kneeY)); return { thigh: t, shin: n, reach: t + n }; };
    function Wp(e, t, n, a, i, s, l) { const { thigh: o, shin: d, reach: u } = Uh(e), _ = e.ankleX - e.hipX, p = e.ankleY - e.hipY, g = ((e.kneeX - e.hipX) * -p + (e.kneeY - e.hipY) * _) / Math.max(1e-6, Math.hypot(_, p)), c = i - n, v = s - a, k = Math.max(1e-6, Math.hypot(c, v)), y = Math.max(1, k / (u - 1e-6)), M = o * y, b = d * y, E = c / k, A = v / k, j = -A, F = E, N = Ol(k, Math.abs(M - b) + 1e-6, M + b - 1e-6), q = (M * M - b * b + N * N) / (2 * N), P = Math.sqrt(Math.max(0, M * M - q * q)), ne = Math.sign((t - e.hipX) * j) || 1, B = Math.sin(l * Math.PI / 180) * ne, ue = P <= Math.abs(g) ? Math.sign(g) * P : g + (-g * B + Math.sqrt((g * B) ** 2 - (g * g - P * P))) * B; return [n + E * q + j * ue, a + A * q + F * ue]; }
    function od(e, t, n, a, i, s) { const l = t[0] - e[0], o = t[1] - e[1], d = Math.max(1e-6, Math.hypot(l, o)), u = a[0] - n[0], _ = a[1] - n[1], p = Math.max(1e-6, Math.hypot(u, _)), g = ((i - e[0]) * l + (s - e[1]) * o) / (d * d), c = ((i - e[0]) * -o + (s - e[1]) * l) / d; return [n[0] + g * u - c * _ / p, n[1] + g * _ + c * u / p]; }
    function ld(e, t, n) {
        const a = (A, j) => e.length ? e.reduce((F, N) => F + A(N), 0) / e.length : j, i = a(A => A.hipX, t.centerX), s = a(A => A.hipY, t.waistY + t.length * .22), l = a(A => Uh(A).reach, t.length * 1.7), o = n.lift * l, d = n.tilt * Math.PI / 180, u = Math.cos(d), _ = Math.sin(d), p = A => (j, F) => [i + (j - i) * u - (F - s) * _ + n.shift * l, s + (j - i) * _ + (F - s) * u + (n.drop - n.rise - n.lift) * l + A], g = A => e.every(j => { const F = p(A)(j.hipX, j.hipY), N = Uh(j); return Math.hypot(j.ankleX - F[0], j.ankleY - o - F[1]) <= Ol(Math.hypot(j.ankleX - j.hipX, j.ankleY - j.hipY) / N.reach, .5, 1) * N.reach + n.rise * l + 1e-6; });
        let c = 0;
        if (!g(0)) {
            let A = 0, j = l * .25;
            for (let F = 0; F < 40; F++) {
                const N = (A + j) / 2;
                g(N) ? j = N : A = N;
            }
            c = j;
        }
        const v = p(c), k = e.map(A => { const j = v(A.hipX, A.hipY), F = [A.ankleX, A.ankleY - o]; return { h: j, a: F, k: Wp(A, i, ...j, ...F, n.kneeIn) }; }), y = e.length ? Math.max(...e.map(A => A.hipY)) : s, M = (A, j) => j <= A.hipY ? A.hipX : j < A.kneeY ? A.hipX + (A.kneeX - A.hipX) * Ol((j - A.hipY) / Math.max(1, A.kneeY - A.hipY), 0, 1) : j < A.ankleY ? A.kneeX + (A.ankleX - A.kneeX) * Ol((j - A.kneeY) / Math.max(1, A.ankleY - A.kneeY), 0, 1) : A.ankleX, b = (A, j, F) => {
            const N = e[A], q = k[A], P = [[N.hipX, N.hipY], [N.kneeX, N.kneeY], [N.ankleX, N.ankleY], [N.ankleX, Math.max(N.floorY, N.ankleY + 1)]];
            let ne = 1 / 0, B = 0, ue = 0;
            for (let W = 0; W < 3; W++) {
                const Re = P[W], qe = P[W + 1], De = qe[0] - Re[0], mt = qe[1] - Re[1], Nt = Math.max(1e-6, Math.hypot(De, mt));
                let Lt = ((j - Re[0]) * De + (F - Re[1]) * mt) / (Nt * Nt);
                W > 0 && (Lt = Math.max(0, Lt)), W < 2 && (Lt = Math.min(1, Lt));
                const $t = Math.hypot(j - Re[0] - De * Lt, F - Re[1] - mt * Lt);
                $t < ne - 1e-9 && (ne = $t, B = ue + Lt * Nt), ue += Nt;
            }
            const K = Uh(N), he = Sl((B + l * .05) / (2 * l * .05)), me = Sl((B - K.thigh + l * .07) / (2 * l * .07)), J = Sl((B - K.reach + l * .025) / (2 * l * .025)), _e = [[1 - he, v(j, F)], [he - me, od([N.hipX, N.hipY], [N.kneeX, N.kneeY], q.h, q.k, j, F)], [me - J, od([N.kneeX, N.kneeY], [N.ankleX, N.ankleY], q.k, q.a, j, F)], [J, [j, F - o]]], ae = [0, 0];
            for (const [W, Re] of _e)
                W > 0 && (ae[0] += W * Re[0], ae[1] += W * Re[1]);
            return ae;
        };
        return { pelvis: v, legPoint: (A, j) => {
                if (!e.length)
                    return [A, j];
                const F = v(A, j), N = Sl((j - y) / (.05 * l));
                if (N <= 0)
                    return F;
                let q;
                if (e.length === 1)
                    q = b(0, A, j);
                else {
                    const P = e[0].hipX <= e[1].hipX ? 0 : 1, ne = 1 - P, B = M(e[P], j), ue = M(e[ne], j), K = Math.max(1, Math.abs(ue - B) / 2), he = Sl(((A - (B + ue) / 2) / (K * .6) + 1) / 2), me = { i: P }, J = { i: ne };
                    q = sd(b(me.i, A, j), b(J.i, A, j), he);
                }
                return N >= 1 ? q : sd(F, q, N);
            } };
    }
    const xs = e => { const t = Math.max(0, Math.min(1, e)); return t * t * (3 - 2 * t); };
    function hd(e, t, n, a, i) {
        const s = n / 10, l = a / 10, o = i.centerX, d = i.waistY, u = i.length;
        let _ = e, p = t;
        const g = d - t;
        if (s !== 0) {
            const b = 12 * s * Math.PI / 180 * xs((g + u * .5) / (u * .5));
            if (b !== 0) {
                const E = i.halfWidth * 1.1, A = xs((i.shoulderY + u * .05 - t) / (u * .2)), j = E * (.7 + (.15 - .7) * A), F = (e - o) / E, N = 3 * u, q = i.shoulderY - u * .5, P = (ne, B) => (N - ne) / (N - B);
                if (Math.abs(F) < 1) {
                    const ne = Math.sqrt(1 - F * F), B = E * F * Math.cos(b) + j * ne * Math.sin(b), ue = -E * F * Math.sin(b) + j * ne * Math.cos(b), K = P(j * ne, ue);
                    _ = o + B * K, p = q + (t - q) * K;
                }
                else {
                    const ne = Math.sign(F), B = P(0, -ne * E * Math.sin(b));
                    _ = o + (ne * E * Math.cos(b) + e - o - ne * E) * B, p = q + (t - q) * B;
                }
            }
        }
        const c = u * .35, v = g <= -c ? 0 : g >= c ? g : (g + c) * (g + c) / (4 * c), k = xs(g / u), y = l < 0 ? -.015 * -l : .015 * l, M = l < 0 ? .02 * -l : -.015 * l;
        return p -= y * v, _ += (_ - o) * M * k, [_, p];
    }
    function ud(e, t, n, a, i, s, l, o) {
        const d = i.length, u = i.waistY, _ = i.centerX, p = Math.max(-1, Math.min(1, a / 10)), g = B => B <= 0 ? 0 : B >= 1 ? B - .5 : B * B * B * (1 - B * .5), c = B => o === void 0 || B >= o ? B : o - (o - B) * (1 - .1 * p), v = u - t, k = u - s, y = 1 + .15 * p, M = 1 + .08 * p, b = 1 - .06 * p, E = (b - 1) * 2 * d * .35 * g((v + d * .35) / (2 * d * .35)) + (y - b) * d * .1 * g((v - k) / (d * .1)), A = 1 + (M - 1) * xs(v / d) + (y - M) * xs((v - k) / (d * .1));
        if (e = _ + (e - _) * A, t = (t >= u ? c(t) : t + c(u) - u) - E, n === 0)
            return [e, t, A];
        const j = n / 10, F = (B, ue) => {
            const K = i.halfWidth * 1.1, he = (B - _) / K, me = xs((i.shoulderY + d * .05 - ue) / (d * .2)), J = Math.abs(he) >= 1 ? 0 : K * (.7 + (.15 - .7) * me) * Math.sqrt(1 - he * he), _e = j * (j > 0 ? 28 : 12) * Math.PI / 180, ae = Math.max(u, l), W = ae - ue, Re = In => _e * (.3 + .7 * xs((In - (ae - u) + d * .6) / (2 * d * .6))), qe = W / 24;
            let De = 0, mt = 0;
            for (let In = 0; In < 24; In++) {
                const kr = Re((In + .5) * qe);
                De += Math.cos(kr) * qe, mt += Math.sin(kr) * qe;
            }
            const Nt = K * .7 * .5, Lt = Re(W), $t = ae - (De - (J - Nt) * Math.sin(Lt)), Tr = Nt + mt + (J - Nt) * Math.cos(Lt), gt = 9 * d, Qe = i.shoulderY - d * .5, Wt = (gt - J) / (gt - Tr);
            return [_ + (B - _) * Wt, Qe + ($t - Qe) * Wt, Wt];
        }, N = xs((s - t) / (d * .1)), q = F(e, t);
        if (N === 0)
            return [q[0], q[1], A * q[2]];
        const P = F(_, s), ne = [P[0] + (e - _) * P[2], P[1] - (s - t) * P[2]];
        return [q[0] + (ne[0] - q[0]) * N, q[1] + (ne[1] - q[1]) * N, A * (q[2] + (P[2] - q[2]) * N)];
    }
    function Kp(e, t, n, a, i, s, l, o, d, u, _) { const p = ud(n, l.shoulderY, a, i, l, o, d, u), g = p[2] * (1 - .06 * Math.max(-1, Math.min(1, i / 10))), c = (e - n) * g, v = (t - l.shoulderY) * g, k = s === 0 ? p : _(p[0], p[1]), y = 4 * s / 10 * Math.PI / 180; return [k[0] + c * Math.cos(y) - v * Math.sin(y), k[1] + c * Math.sin(y) + v * Math.cos(y)]; }
    function Jp(...e) { const t = ud(...e); return [t[0], t[1]]; }
    function fd(e, t, n, a) { const i = Math.fround, s = i(n / 30), l = i(a / 30), o = i(Math.max(0, i(1 - i(i(i(e - .5) * 2) ** 2)))), d = i(i(e - .5) * 2); return [i(e + i(i(i(s * .9) * o) * .01)), i(i(t - i(i(i(i(l * .4) * o) * i(1 - t)) * .01)) + i(i(i(i(s * l) * d) * .8) * .01))]; }
    function Zp(e, t, n, a, i, s) { const l = Math.fround, [o, d, u, _] = i, [p, g, c, v] = s, k = me => Math.max(0, Math.min(1, me)), y = l(o + l(e * u)), M = l(d + l(t * _)), b = l(p + l(c * .5)), E = l(g + l(v * .92)), A = k(l(l(E - M) / Math.max(l(v * .75), 1))), j = l(l(A * A) * l(3 - l(2 * A))), F = l(l(l(l(n / 10) * 3) * l(Math.PI)) / 180), N = l(Math.cos(F)), q = l(Math.sin(F)), P = l(y - b), ne = l(M - E); let B = l(y + l(l(l(l(P * N) - l(ne * q)) - P) * j)), ue = l(M + l(l(l(l(P * q) + l(ne * N)) - ne) * j)); const K = l(g + l(v * .28)), he = k(l(1 - l(Math.abs(l(M - K)) / Math.max(l(v * .65), 1)))); return B = l(B + l(l(l(l(P * a) * he) * 2.5) / 100)), ue = l(ue - l(l(l(l(a * he) * v) * 3) / 100)), [l(l(B - o) / Math.max(u, 1)), l(l(ue - d) / Math.max(_, 1))]; }
    const cd = { type: { enum: ["PRESET", "TOGGLE", "SWITCH", "preset", "toggle", "switch"] }, role: { enum: [...of, "UNKNOWN", ...of.map(e => e.toLowerCase()), "unknown"] }, side: { enum: ["NONE", "LEFT", "RIGHT", "none", "left", "right"] }, parameter: { type: "string" }, switch_id: { type: "integer", minimum: 0 } };
    function Yn(e, t) {
        const n = e.authoring, a = n?.layers.find(s => s.id === t);
        if (!a)
            throw new RangeError(`Layer not found: ${t}`);
        const i = m_(a.tags ?? []);
        return n?.generation?.pendingClassifications[t] ?? a.classificationOverride ?? { type: "PRESET", role: i.tag ?? "UNKNOWN", side: i.side, parameter: "", switch_id: 0 };
    }
    const Qp = [{ type: "layer.classify", schema: oe({ type: { const: "layer.classify" }, layer_id: { type: "string", minLength: 1 }, classification: oe(cd, []) }), parse(e) {
                if (we(e, ["type", "layer_id", "classification"]), we(e.classification, Object.keys(cd)), !Object.keys(e.classification).length)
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
                const s = e.authoring, l = s.layers.find(d => d.id === n.layer_id), o = s.generation;
                if (o?.generated && o.layerIds.includes(l.id) && !o.referenceLayerIds.includes(l.id)) {
                    const d = l.classificationOverride ?? { ...Yn({ ...e, authoring: { ...s, generation: { ...o, pendingClassifications: {} } } }, l.id) };
                    JSON.stringify(d) === JSON.stringify(i) ? delete o.pendingClassifications[l.id] : o.pendingClassifications[l.id] = i;
                }
                else
                    l.classificationOverride = i;
                return e;
            } }], Vp = new Set(["FACE", "FACE_DETAIL", "FRONT_HAIR", "BACK_HAIR", "HEADWEAR", "IRIDES", "EYEBROW", "EYEWHITE", "EYELASH", "EYE_CLOSE", "EYEWEAR", "EARS", "EARWEAR", "NOSE", "MOUTH", "MOUTH_OPEN", "MOUTH_CLOSE", "TOOTH_T", "TOOTH_B", "TONGUE"]), e1 = new Set(["NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR"]);
    function t1(e) {
        const t = e.authoring;
        if (!t)
            return e;
        const n = t.layers.filter(J => J.meshId && Yn(e, J.id).type === "PRESET"), i = n.some(J => Yn(e, J.id).role === "FACE") ? n.filter(J => Vp.has(Yn(e, J.id).role)) : [], s = n.filter(J => e1.has(Yn(e, J.id).role));
        if (!i.length && !s.length)
            return e;
        if (t.nativeCascade || t.bones.length)
            throw new RangeError("Head/body generation cannot replace an authored cascade or skeleton");
        const l = n.map(J => { const ae = e.meshes.find(De => De.id === J.meshId).forms[0], W = Array.from(ae).filter((De, mt) => mt % 2 === 0), Re = Array.from(ae).filter((De, mt) => mt % 2 === 1), qe = Yn(e, J.id); return { role: qe.role, side: qe.side, bounds: { left: Math.min(...W), right: Math.max(...W), top: Math.min(...Re), bottom: Math.max(...Re) } }; }), o = i.length ? ad(l) : void 0, d = i.length ? Ef.from(l) : void 0, u = s.length ? Gp(l) : void 0, _ = u ? { centerX: (u.left + u.right) / 2, waistY: u.bottom, length: u.bottom - u.top } : void 0, p = _ ? Up(l, _) : [], g = new Set([...i, ...s].map(J => J.meshId)), c = e.meshes.filter(J => g.has(J.id)), v = c.flatMap(J => Array.from(J.forms[0]).filter((_e, ae) => ae % 2 === 0)), k = c.flatMap(J => Array.from(J.forms[0]).filter((_e, ae) => ae % 2 === 1)), y = Math.min(...v), M = Math.min(...k), b = Math.max(Math.max(...v) - y, 1), E = Math.max(Math.max(...k) - M, 1), A = [y, M, b, E], j = [...e.parameters], F = (J, _e, ae = 0) => {
            if (j.some(W => W.id === J))
                throw new RangeError(`Generated parameter collision: ${J}`);
            return j.push({ id: J, name: J, min: _e[0], max: _e.at(-1), defaultValue: ae }), { parameterId: J, keys: _e };
        };
        function N(J, _e) { const ae = J.reduce((W, Re) => W * Re.keys.length, 1); return { axes: J, cells: Array.from({ length: ae }, (W, Re) => { const qe = J.map(De => { const mt = Re % De.keys.length; return Re = Math.floor(Re / De.keys.length), mt; }); return { coordinate: qe, form: _e(J.map((De, mt) => De.keys[qe[mt]])) }; }) }; }
        const q = (J, _e, ae) => Array.from({ length: (J + 1) * (_e + 1) }, (W, Re) => ae(Re % (J + 1) / J, Math.floor(Re / (J + 1)) / _e)).flat(), P = "rig:follow:", ne = [{ id: P + "frame", parentId: null, type: "warp", columns: 1, rows: 1, bilinear: !0, grid: N([], () => ({ controlPoints: q(1, 1, (J, _e) => [y + J * b, M + _e * E]) })) }];
        if (u && s.length && ne.push({ id: P + "torso", parentId: P + "frame", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: N([F("ParamBodyAngleX", [-10, 0, 10]), F("ParamBodyAngleY", [-10, 0, 10])], J => ({ controlPoints: q(4, 6, (_e, ae) => { let W = hd(y + _e * b, M + ae * E, J[0], J[1], { centerX: (u.left + u.right) / 2, shoulderY: u.top, waistY: u.bottom, length: Math.max(1, u.bottom - u.top), halfWidth: Math.max(1, (u.right - u.left) / 2) }); return p.length && (W = ld(p, _, { shift: .025 * J[0] / 10, drop: .035 * Math.max(0, -J[1] / 10), rise: .012 * Math.max(0, J[1] / 10), kneeIn: 10 + 35 * Math.max(0, -J[1] / 10), lift: 0, tilt: 0 }).pelvis(...W)), [(W[0] - y) / b, (W[1] - M) / E]; }) })) }), u && s.length && ne.push({ id: P + "lean", parentId: P + "torso", type: "warp", columns: 4, rows: 6, bilinear: !0, grid: N([F("ParamBodyLean", [-10, 0, 10]), F("ParamBodyProportion", [-10, 0, 10])], J => ({ controlPoints: q(4, 6, (_e, ae) => { const W = Math.max(1, u.bottom - u.top), Re = Jp(y + _e * b, M + ae * E, J[0], J[1], { centerX: (u.left + u.right) / 2, shoulderY: u.top, waistY: u.bottom, length: W, halfWidth: Math.max(1, (u.right - u.left) / 2) }, Math.max(M, u.top - W * .12), u.bottom); return [(Re[0] - y) / b, (Re[1] - M) / E]; }) })) }), ne.push({ id: P + "secondary", parentId: P + (u && s.length ? "lean" : "frame"), type: "warp", columns: 4, rows: 6, bilinear: !0, grid: N([F("ParamBodyAngleZ", [-10, 0, 10]), F("ParamBreath", [0, .5, 1])], J => ({ controlPoints: q(4, 6, (_e, ae) => Zp(_e, ae, J[0], J[1], A, [u?.left ?? y, u?.top ?? M, u ? u.right - u.left : b, u ? u.bottom - u.top : E])) })) }), i.length) {
            const J = [(o.pivotX - y) / b, (o.pivotY - M) / E];
            ne.push({ id: P + "headRotation", parentId: P + "secondary", type: "rotation", baseAngle: 0, grid: N([F("ParamAngleZ", [-30, 0, 30])], _e => ({ origin: J, angleDegrees: _e[0], scale: 1 })) }), ne.push({ id: P + "headContainer", parentId: P + "headRotation", type: "warp", columns: 4, rows: 5, bilinear: !0, grid: N([F("ParamAngleX", [-30, 0, 30]), F("ParamAngleY", [-30, 0, 30])], _e => ({ controlPoints: q(4, 5, (ae, W) => { const Re = o, qe = Re.toAligned(y + ae * b, M + W * E), De = fd((qe[0] - y) / b, (qe[1] - M) / E, _e[0], _e[1]), mt = fd((qe[0] - y) / b, (qe[1] - M) / E, 0, 0), Nt = Re.toCanvas(qe[0] + (De[0] - mt[0]) * b, qe[1] + (De[1] - mt[1]) * E); return [(Nt[0] - y) / b - J[0], (Nt[1] - M) / E - J[1]]; }) })) });
        }
        const B = new Map, ue = { EYEWHITE: "EYE", EYELASH: "EYE", EYE_CLOSE: "EYE", EYEWEAR: "EYE", IRIDES: "IRIS", EYEBROW: "BROW", NOSE: "NOSE", MOUTH: "MOUTH", TOOTH_T: "MOUTH", TOOTH_B: "MOUTH", MOUTH_OPEN: "MOUTH", MOUTH_CLOSE: "MOUTH", TONGUE: "MOUTH", EARS: "EAR", EARWEAR: "EAR" };
        for (const J of i) {
            const _e = Yn(e, J.id).role;
            if (!["FACE", "FACE_DETAIL", ...Object.keys(ue)].includes(_e))
                continue;
            const ae = P + "face:" + J.id, W = ue[_e], Re = l[n.indexOf(J)], qe = l.filter(Qe => ue[Qe.role] === W && Qe.side === Re.side), De = qe.length ? { left: Math.min(...qe.map(Qe => Qe.bounds.left)), top: Math.min(...qe.map(Qe => Qe.bounds.top)), right: Math.max(...qe.map(Qe => Qe.bounds.right)), bottom: Math.max(...qe.map(Qe => Qe.bounds.bottom)) } : Re.bounds, mt = o.boundsToAligned(De), Nt = W === "IRIS" ? .28 : W === "BROW" || W === "MOUTH" ? .22 : W === "NOSE" ? .3 : W === "EAR" ? .12 : .18, Lt = (mt.right - mt.left) * Nt, $t = (mt.bottom - mt.top) * Nt, Tr = new $s(mt.left - Lt, mt.top - $t, mt.right + Lt, mt.bottom + $t), gt = ["ParamAngleX", "ParamAngleY"].map(Qe => ({ parameterId: Qe, keys: [-30, 0, 30] }));
            ne.push({ id: ae, parentId: P + "headContainer", type: "warp", columns: 8, rows: 8, bilinear: !0, grid: N(gt, Qe => ({ controlPoints: q(8, 8, (Wt, In) => { const kr = y + Wt * b, Sn = M + In * E, la = o.toAligned(kr, Sn), yr = d.surfacePoint(la[0], la[1], Qe[0], Qe[1], 1), _r = W ? d.featureOffset(W, Tr, (la[0] - Tr.left) / Tr.width, (la[1] - Tr.top) / Tr.height, Qe[0], Qe[1], 1) : [0, 0], ri = o.toCanvas(yr[0] + _r[0], yr[1] + _r[1]); return [(ri[0] - y) / b, (ri[1] - M) / E]; }) })), ...W === "EAR" ? { channelGrids: { opacity: { axes: [gt[0]], cells: [-30, 0, 30].map((Qe, Wt) => ({ coordinate: [Wt], form: { kind: "Scalar", value: d.earOpacity(Tr, Qe, 1) } })) } } } : {} }), B.set(J.meshId, ae);
        }
        const K = new Map;
        for (const J of ["LEFT", "RIGHT"]) {
            const _e = s.filter(qe => Yn(e, qe.id).role === "HANDWEAR" && Yn(e, qe.id).side === J);
            if (!_e.length)
                continue;
            if (!u || !_)
                throw new RangeError("Arms require torso anatomy");
            const ae = { ..._, shoulderY: u.top, halfWidth: (u.right - u.left) / 2 }, W = ae.centerX + (J === "LEFT" ? -1 : 1) * ae.halfWidth * .9, Re = P + "arm:" + J;
            ne.push({ id: Re, parentId: P + "frame", type: "warp", columns: 1, rows: 1, bilinear: !0, grid: N([{ parameterId: "ParamBodyAngleX", keys: [-10, 0, 10] }, { parameterId: "ParamBodyLean", keys: [-10, 0, 10] }, { parameterId: "ParamBodyProportion", keys: [-10, 0, 10] }], qe => ({ controlPoints: q(1, 1, (De, mt) => { const Nt = Kp(y + De * b, M + mt * E, W, qe[1], qe[2], qe[0], ae, u.top - ae.length * .08, p[0]?.hipY ?? u.bottom, p.length ? Math.max(...p.map(Lt => Lt.ankleY)) : void 0, (Lt, $t) => { let Tr = hd(Lt, $t, qe[0], 0, ae); return p.length && (Tr = ld(p, _, { shift: qe[0] / 10 * .025, tilt: 0, drop: 0, rise: 0, kneeIn: 0, lift: 0 }).pelvis(Tr[0], Tr[1])), Tr; }); return [(Nt[0] - y) / b, (Nt[1] - M) / E]; }) })) });
            for (const qe of _e)
                K.set(qe.meshId, Re);
        }
        if (s.some(J => Yn(e, J.id).role === "HANDWEAR" && !K.has(J.meshId)))
            throw new RangeError("Arms require explicit LEFT/RIGHT side");
        const he = new Set(i.map(J => J.meshId)), me = J => Float32Array.from(J, (_e, ae) => (_e - (ae % 2 ? M : y)) / (ae % 2 ? E : b));
        return { ...e, parameters: j, meshes: e.meshes.map(J => g.has(J.id) ? { ...J, parentId: null, forms: J.forms.map(me) } : J), authoring: { ...t, nativeCascade: { coordinateSpace: "cubism-y-down", deformers: ne, bindings: c.map(J => ({ meshId: J.id, parentId: B.get(J.id) ?? K.get(J.id) ?? P + (he.has(J.id) ? "headContainer" : "secondary") })) } } };
    }
    function r1(e, t, n) {
        const a = Math.fround, [i, s, l, o] = t.map(a);
        if (![i, s, l, o].every(Number.isFinite) || l <= 0 || o <= 0)
            throw new RangeError("Invalid hair frame");
        const d = Math.min(l, o), u = a(a(d * a(n ? .12 : .1)) / Math.max(l, a(1e-4))), _ = a(a(d * a(n ? .03 : .025)) / Math.max(o, a(1e-4)));
        return [-1, 0, 1].map(p => {
            const g = new Float32Array(e.length);
            for (let c = 0; c < e.length; c += 2) {
                const v = a(a(e[c] - i) / l), k = a(a(e[c + 1] - s) / o), y = a(a(k * k) * k), M = a(v + a(a(p * u) * y)), b = a(k - a(a(a(p * p) * _) * y));
                g[c] = a(M - v), g[c + 1] = a(b - k);
            }
            return g;
        });
    }
    function n1(e, t, n) {
        const a = [...e.authoring?.warps ?? []], i = [...e.authoring?.hairPhysics ?? []];
        for (const s of [!0, !1]) {
            const l = t.filter(k => s ? k.classificationOverride?.role === "FRONT_HAIR" : k.classificationOverride?.role === "BACK_HAIR");
            if (!l.length)
                continue;
            const o = s ? "ParamHairFront" : "ParamHairBack", d = s ? "generated-hair-front-physics" : "generated-hair-back-physics";
            if (a.some(k => k.id === d) || i.some(k => k.id === d))
                throw new RangeError("Generated hair physics ID collision");
            for (const k of [{ id: o, min: -1, max: 1, defaultValue: 0 }, { id: "ParamAngleX", min: -30, max: 30, defaultValue: 0 }, { id: "ParamAngleZ", min: -30, max: 30, defaultValue: 0 }, { id: "ParamBodyAngleX", min: -10, max: 10, defaultValue: 0 }, { id: "ParamBodyAngleZ", min: -10, max: 10, defaultValue: 0 }]) {
                const y = n.find(M => M.id === k.id) ?? e.parameters.find(M => M.id === k.id);
                if (y && (y.min !== k.min || y.max !== k.max || y.defaultValue !== 0))
                    throw new RangeError(`Incompatible hair parameter ${k.id}`);
                y || n.push(k);
            }
            const u = Math.min(...l.map(k => k.bounds[0])), _ = Math.min(...l.map(k => k.bounds[1])), p = Math.max(...l.map(k => k.bounds[0] + k.bounds[2])) - u, g = Math.max(...l.map(k => k.bounds[1] + k.bounds[3])) - _, c = new Float32Array(Array.from({ length: 50 }, (k, y) => y % 2 ? _ + Math.floor(y / 10) * g / 4 : u + Math.floor(y / 2) % 5 * p / 4)), v = r1(c, [u, _, p, g], s).map(k => Array.from(k, (y, M) => c[M] + y * (M % 2 ? g : p)));
            a.push({ id: d, parentId: null, meshIds: l.map(k => k.meshId), bounds: [u, _, p, g], rows: 4, cols: 4, bilinear: !1, axes: [{ parameterId: o, keys: [-1, 0, 1] }], forms: v }), i.push({ id: d, output: o, inputs: [{ parameterId: "ParamAngleX", weight: 60, type: "X", reflect: !1 }, { parameterId: "ParamAngleZ", weight: 60, type: "Angle", reflect: !1 }, { parameterId: "ParamBodyAngleX", weight: 40, type: "X", reflect: !1 }, { parameterId: "ParamBodyAngleZ", weight: 40, type: "Angle", reflect: !1 }], normalization: { position: [-10, 0, 10], angle: s ? [-10, 0, 10] : [-30, 0, 30] }, vertices: [{ x: 0, y: 0, mobility: 0, delay: 0, acceleration: 0, radius: 0 }, { x: 0, y: s ? 7.9 : 15, mobility: s ? .77 : .95, delay: s ? 1.45 : .8, acceleration: s ? .8 : 1.5, radius: s ? 7.9 : 15 }], vertexIndex: 1, scale: s ? 1.522 : 2.061, weight: 100, reflect: !1, angleScale: s ? 10 : 30 });
        }
        return { warps: a, hairPhysics: i };
    }
    const Oe = Math.fround;
    function a1(e, t, n, a, i) { const s = Math.max(-1, Math.min(1, Oe(Oe(e - Oe(a[0] + Oe(a[2] / 2))) / Math.max(Oe(a[2] * .5), 1e-4)))), l = Math.max(0, Oe(1 - Oe(s * s))), o = Oe(a[1] + Oe(Oe(a[3] * 34) / 100)), d = Oe(o + Oe(Math.max(1.5, Oe(Oe(a[3] * 38) / 100)) * l)), u = Math.max(.015, Math.min(.55, Oe(1.2 / Math.max(n[3], 1)))); return [e, Oe(d + Oe(Oe(t - i) * u))]; }
    function i1(e, t, n, a, i) {
        const s = Oe(n[0] + Oe(n[2] / 2)), l = Oe(Oe(e - s) / Math.max(Oe(n[2] * .5), 1e-4));
        i = Math.max(0, Math.min(1, i)), a = Math.max(-1, Math.min(1, a));
        const o = Oe(Oe(i * i) * Oe(3 - Oe(2 * i))), d = Oe(Oe(Oe(1 - .08) + Oe(o * .08)) + Oe(Oe(a * 7) / 100)), u = Oe(n[1] + Oe(Oe(n[3] * 48) / 100)), _ = Math.max(.018, Math.min(.12, Oe(1.25 / Math.max(n[3], 1)))), p = Oe(_ + Oe(o * Oe(1 - _))), g = [0, .1, .14, .14, .14, .1, 0].map((j, F) => [Oe(F / 6), Oe(j)]), c = Math.max(0, Math.min(1, Oe(Oe(l + 1) * .5))), v = c <= .5 ? 0 : 3, k = (j, F) => { const N = Oe(1 - j); return Oe(Oe(Oe(Oe(Oe(N * N) * N) * g[v][F]) + Oe(Oe(Oe(Oe(3 * N) * N) * j) * g[v + 1][F])) + Oe(Oe(Oe(Oe(Oe(3 * N) * j) * j) * g[v + 2][F]) + Oe(Oe(Oe(j * j) * j) * g[v + 3][F]))); };
        let y = 0, M = 1;
        for (let j = 0; j < 20; j++) {
            const F = Oe(Oe(y + M) * .5);
            k(F, 0) < c ? y = F : M = F;
        }
        const b = Oe(Oe(k(Oe(Oe(y + M) * .5), 1) * n[3]) * Oe(1 - o)), E = Math.min(1.35, Oe(Math.pow(Math.abs(l), 1.55))), A = Oe(Oe(Oe(Oe(-a * n[3]) * Oe(1.8 + Oe(E * 10.5))) / 100) * Oe(.72 + Oe(o * .28)));
        return [Oe(s + Oe(Oe(e - s) * d)), Oe(Oe(Oe(u + Oe(Oe(t - u) * p)) + A) + b)];
    }
    function s1(e, t, n, a) {
        const i = [];
        for (const s of a === "blink" ? [0, 1] : [-1, 0, 1])
            for (const l of a === "blink" ? [0] : [0, 1]) {
                const o = new Float32Array(e.length);
                for (let d = 0; d < e.length; d += 2) {
                    const u = Oe(e[d]), _ = Oe(e[d + 1]), p = a === "blink" ? a1(u, _, t, t, Oe(t[1] + Oe(t[3] / 2))) : i1(u, _, t, s, l);
                    o[d] = Oe(Oe(Oe(Oe(p[0] - u) / Math.max(n[2], 1e-4)) * (a === "blink" ? Oe(1 - s) : 1)) * n[2]), o[d + 1] = Oe(Oe(Oe(Oe(p[1] - _) / Math.max(n[3], 1e-4)) * (a === "blink" ? Oe(1 - s) : 1)) * n[3]);
                }
                i.push(o);
            }
        return i;
    }
    function o1(e, t, n, a, i, s = 4.5, l = 11) {
        const o = Math.fround;
        return [-1, 0, 1].map(d => {
            const u = new Float32Array(e.length), _ = o(1 - o(o(d * o(s)) / 100)), p = o(1 + o(o(d * o(l)) / 100));
            for (let g = 0; g < e.length; g += 2) {
                const c = o(e[g]), v = o(e[g + 1]), k = o(o(t) + o(o(c - o(t)) * _)), y = o(o(n) + o(o(v - o(n)) * p));
                u[g] = o(o(k - c) / Math.max(o(a), o(1e-4))), u[g + 1] = o(o(y - v) / Math.max(o(i), o(1e-4)));
            }
            return u;
        });
    }
    function l1(e, t, n = 8) {
        if (!e)
            throw new RangeError("Iris centroid requires source raster texture");
        if (t[2] - t[0] !== e.width || t[3] - t[1] !== e.height)
            throw new RangeError("Iris centroid requires unscaled source raster");
        let a = 0, i = 0, s = 0;
        for (let o = 0; o < e.height; o++)
            for (let d = 0; d < e.width; d++)
                e.rgba[(o * e.width + d) * 4 + 3] < n || (a++, i += d, s += o);
        const l = Math.fround;
        return a ? [l(t[0] + l(l(i) / a)), l(t[1] + l(l(s) / a))] : [l(l(t[0] + t[2]) / 2), l(l(t[1] + t[3]) / 2)];
    }
    function h1(e, t, n, a = 12) {
        const i = Math.fround;
        return [-1, 0, 1].map(s => {
            const l = new Float32Array(e * 2), o = i(i(i(i(-s * i(t)) * i(a)) / 100) / i(n));
            for (let d = 1; d < l.length; d += 2)
                l[d] = o;
            return l;
        });
    }
    const u1 = (function () {
        const e = {};
        return (function () { typeof e != "object" && (Object.defineProperty(Object.prototype, "__magic__", { get: function () { return this; }, configurable: !0 }), __magic__.globalThis = __magic__, delete Object.prototype.__magic__); })(), typeof Math.imul > "u" && (Math.imul = function (n, a) { return (n & 4294901760) * (a & 65535) + (n & 65535) * (a | 0) | 0; }), typeof ArrayBuffer.isView > "u" && (ArrayBuffer.isView = function (t) { return t != null && t.__proto__ != null && t.__proto__.__proto__ === Int8Array.prototype.__proto__; }), typeof Array.prototype.fill > "u" && Object.defineProperty(Array.prototype, "fill", { value: function (t) {
                if (this == null)
                    throw new TypeError("this is null or not defined");
                for (var n = Object(this), a = n.length >>> 0, i = arguments[1], s = i >> 0, l = s < 0 ? Math.max(a + s, 0) : Math.min(s, a), o = arguments[2], d = o === void 0 ? a : o >> 0, u = d < 0 ? Math.max(a + d, 0) : Math.min(d, a); l < u;)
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
            mn(l, "CharSequence"), mn(o, "Comparable"), Ke(d, "Number"), Ke(Rt), Ke(Dl, "Char", be, be, [o]), mn(wr, "Collection"), mn(En, "List", be, be, [wr]), mn(Ea, "Entry"), mn(Ma, "Map"), mn(ua, "Set", be, be, [wr]), ja(Lf), Ke(Kt, "Enum", be, be, [o]), ja(ki), Ke(qt, "Long", be, d, [o]), mn($i, "FunctionAdapter"), mn(Io, "Comparator"), Mi(dl, "Unit"), Ke(Fe, "AbstractCollection", be, be, [wr]), Ke(Xn, "AbstractMutableCollection", be, Fe, [wr]), Ke(ui, "IteratorImpl"), Ke(Ai, "ListIteratorImpl", be, ui), Ke(ta, "AbstractMutableList", be, Xn, [En, wr]), Ke(rt, "AbstractMap", be, be, [Ma]), Ke(Tn, "AbstractMutableMap", be, rt, [Ma]), Ke(ca, "AbstractMutableSet", be, Xn, [ua, wr]), ja(Mo), mn(Js, "RandomAccess"), Ke(ar, "ArrayList", Vi, ta, [En, wr, Js]), Ke(An, "HashMap", vl, Tn, [Ma]), Ke(Ka, "HashMapKeys", be, ca, [ua, wr]), Ke(Gr, "HashMapValues", be, Xn, [wr]), Ke(Qr, "HashMapEntrySetBase", be, ca, [ua, wr]), Ke(ci, "HashMapEntrySet", be, Qr), Ke(di), Ke(yn, "HashMapKeysDefault", be, ca), Ke(tr), Ke(Pr, "HashMapValuesDefault", be, Xn), Ke(da, "HashSet", ns, ca, [ua, wr]), ja(Lu), Ke(Na, "Itr"), Ke($h, "KeysItr", be, Na), Ke(za, "ValuesItr", be, Na), Ke(Co, "EntriesItr", be, Na), Ke(qi, "EntryRef", be, be, [Ea]);
            function s(r) {
                var h;
                e: {
                    var $;
                    if (xt(r, wr) ? $ = r.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !0;
                        break e;
                    }
                    for (var z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var L = z.next_20eer_k$(), X = L, pe;
                        if (X != null && xt(X, Ea) ? pe = this.containsOtherEntry_yvdc55_k$(X) : pe = !1, !pe) {
                            h = !1;
                            break e;
                        }
                    }
                    h = !0;
                }
                return h;
            }
            mn(Du, "InternalMap"), Ke(Cr, "InternalHashMap", Ys, be, [Du]), Ke(ss, "LinkedHashMap", xh, An, [Ma]), Ke(ma, "LinkedHashSet", No, da, [ua, wr]), Ke(fs, "Exception", Zu, Error), Ke(Rn, "RuntimeException", Wu, fs), Ke(os, "UnsupportedOperationException", ga, Rn), Ke(ls, "IllegalStateException", Oo, Rn), Ke(hs, "IllegalArgumentException", ur, Rn), Ke(w, "NoSuchElementException", un, Rn), Ke(S, "IndexOutOfBoundsException", I, Rn), Ke(G, "ArithmeticException", D, Rn), Ke(ee, "ConcurrentModificationException", Q, Rn), Ke(se, "NoWhenBranchMatchedException", re, Rn), Ke(le, "NullPointerException", ie, Rn), Ke(ye, "ClassCastException", ce, Rn), Ke(Ee, "KClassImpl"), Ke(Ie, "PrimitiveKClassImpl", be, Ee), Mi(Ce, "NothingKClassImpl", be, Ee), Ke(Be, "StringBuilder", Ne, be, [l]), Ke(Pe, "AbstractIterator"), Ke(He, "IteratorImpl"), Ke(ut, "ListIteratorImpl", be, He), ja(We), Ke(Te, "AbstractList", be, Fe, [En]), Ke(Ve), Ke(et), ja(it), Ke(lt, "AbstractSet", be, Fe, [ua]), Ke(tt, be, be, lt), Ke(Ue, be, be, Fe), ja(ct), ja(Xt), Ke(ht, "ArrayDeque", Mt, ta), Mi(Et, "EmptyList", be, be, [En, Js]), Mi(Gt, "EmptyIterator"), Ke(rr, "IndexedValue"), Ke(Ir, "IndexingIterable"), Ke(Xr, "IndexingIterator"), mn(Er, "MapWithDefault", be, be, [Ma]), Ke(Ur, "IntIterator"), Ke(Wr), Ke(Lr, "ReversedListReadOnly", be, Te), Ke(Dr), Ke(Kr, "FilteringSequence"), Ke(en), Ke(kn, "FlatteningSequence"), Ke(Pn, "DistinctSequence"), Ke(Ln, "DistinctIterator", be, Pe), Mi(Or, "EmptySet", be, be, [ua]), Mi(Cn, "NaturalOrderComparator", be, be, [Io]), Ke(Br, "EnumEntriesList", be, Te, [En, Js]), ja(mi), Ke(bn, "IntProgression"), mn(ka, "ClosedRange"), Ke(jr, "IntRange", be, bn, [ka]), Ke(ia, "IntProgressionIterator", be, Ur), ja(Oa), mn(fn, "ClosedFloatingPointRange", be, be, [ka]), Ke(Jn, "ClosedFloatRange", be, be, [fn]), Ke(Zn, "Pair"), Ke($a, "Triple");
            function l() { }
            function o() { }
            function d() { }
            function u(r) { return q(r, Gu(r.length)); }
            function _(r, h, $, z, L, X, pe) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, z = z === be ? "" : z, L = L === be ? -1 : L, X = X === be ? "..." : X, pe = pe === be ? null : pe, P(r, Ne(), h, $, z, L, X, pe).toString(); }
            function p(r, h, $, z, L, X, pe) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, z = z === be ? "" : z, L = L === be ? -1 : L, X = X === be ? "..." : X, pe = pe === be ? null : pe, ne(r, Ne(), h, $, z, L, X, pe).toString(); }
            function g(r, h, $, z, L, X, pe) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, z = z === be ? "" : z, L = L === be ? -1 : L, X = X === be ? "..." : X, pe = pe === be ? null : pe, B(r, Ne(), h, $, z, L, X, pe).toString(); }
            function c(r) { return new jr(0, ue(r)); }
            function v(r) {
                switch (r.length) {
                    case 0: return Qt();
                    case 1: return Zi(r[0]);
                    default: return j(r);
                }
            }
            function k(r) {
                if (r.length === 0)
                    throw m("Array is empty.");
                return r[K(r)];
            }
            function y(r) { return new jr(0, K(r)); }
            function M(r) {
                if (r.length === 0)
                    throw m("Array is empty.");
                return r[0];
            }
            function b(r) { var h = Iu(r); return Ls(h), Ps(h); }
            function E(r) {
                if (r.length === 0)
                    return r;
                var h = new Int32Array(r.length), $ = ue(r), z = 0;
                if (z <= $)
                    do {
                        var L = z;
                        z = z + 1 | 0, h[$ - L | 0] = r[L];
                    } while (L !== $);
                return h;
            }
            function A(r) {
                for (var h = 0, $ = 0, z = 0, L = r.length; z < L;) {
                    var X = r[z];
                    z = z + 1 | 0, h = h + X, $ = $ + 1 | 0;
                }
                return $ === 0 ? NaN : h / $;
            }
            function j(r) {
                for (var h = an(r.length), $ = 0, z = r.length; $ < z;) {
                    var L = r[$];
                    $ = $ + 1 | 0, h.add_utx5q5_k$(L);
                }
                return h;
            }
            function F(r, h) { return 0 <= h && h <= (r.length - 1 | 0) ? r[h] : null; }
            function N(r) { return r.length - 1 | 0; }
            function q(r, h) {
                for (var $ = 0, z = r.length; $ < z;) {
                    var L = r[$];
                    $ = $ + 1 | 0, h.add_utx5q5_k$(L);
                }
                return h;
            }
            function P(r, h, $, z, L, X, pe, je) {
                $ = $ === be ? ", " : $, z = z === be ? "" : z, L = L === be ? "" : L, X = X === be ? -1 : X, pe = pe === be ? "..." : pe, je = je === be ? null : je, h.append_jgojdo_k$(z);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        je != null ? h.append_jgojdo_k$(je(kt)) : h.append_jgojdo_k$(kt.toString());
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(pe), h.append_jgojdo_k$(L), h;
            }
            function ne(r, h, $, z, L, X, pe, je) {
                $ = $ === be ? ", " : $, z = z === be ? "" : z, L = L === be ? "" : L, X = X === be ? -1 : X, pe = pe === be ? "..." : pe, je = je === be ? null : je, h.append_jgojdo_k$(z);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        je != null ? h.append_jgojdo_k$(je(kt)) : h.append_jgojdo_k$(kt.toString());
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(pe), h.append_jgojdo_k$(L), h;
            }
            function B(r, h, $, z, L, X, pe, je) {
                $ = $ === be ? ", " : $, z = z === be ? "" : z, L = L === be ? "" : L, X = X === be ? -1 : X, pe = pe === be ? "..." : pe, je = je === be ? null : je, h.append_jgojdo_k$(z);
                var Le = 0, Je = 0, dt = r.length;
                e: for (; Je < dt;) {
                    var kt = r[Je];
                    if (Je = Je + 1 | 0, Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        Sa(h, kt, je);
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(pe), h.append_jgojdo_k$(L), h;
            }
            function ue(r) { return r.length - 1 | 0; }
            function K(r) { return r.length - 1 | 0; }
            function he(r, h) {
                if (h == null) {
                    var $ = 0, z = r.length - 1 | 0;
                    if ($ <= z)
                        do {
                            var L = $;
                            if ($ = $ + 1 | 0, r[L] == null)
                                return L;
                        } while ($ <= z);
                }
                else {
                    var X = 0, pe = r.length - 1 | 0;
                    if (X <= pe)
                        do {
                            var je = X;
                            if (X = X + 1 | 0, pr(h, r[je]))
                                return je;
                        } while (X <= pe);
                }
                return -1;
            }
            function me(r, h, $, z, L, X, pe) { return h = h === be ? ", " : h, $ = $ === be ? "" : $, z = z === be ? "" : z, L = L === be ? -1 : L, X = X === be ? "..." : X, pe = pe === be ? null : pe, J(r, Ne(), h, $, z, L, X, pe).toString(); }
            function J(r, h, $, z, L, X, pe, je) {
                $ = $ === be ? ", " : $, z = z === be ? "" : z, L = L === be ? "" : L, X = X === be ? -1 : X, pe = pe === be ? "..." : pe, je = je === be ? null : je, h.append_jgojdo_k$(z);
                var Le = 0, Je = r.iterator_jk1svi_k$();
                e: for (; Je.hasNext_bitz1p_k$();) {
                    var dt = Je.next_20eer_k$();
                    if (Le = Le + 1 | 0, Le > 1 && h.append_jgojdo_k$($), X < 0 || Le <= X)
                        Sa(h, dt, je);
                    else
                        break e;
                }
                return X >= 0 && Le > X && h.append_jgojdo_k$(pe), h.append_jgojdo_k$(L), h;
            }
            function _e(r) {
                if (xt(r, wr)) {
                    var h;
                    switch (r.get_size_woubt6_k$()) {
                        case 0:
                            h = Qt();
                            break;
                        case 1:
                            var $;
                            xt(r, En) ? $ = r.get_c1px32_k$(0) : $ = r.iterator_jk1svi_k$().next_20eer_k$(), h = Zi($);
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
                for (var h = go(r.get_size_woubt6_k$()), $ = 0, z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$(), X = $;
                    $ = X + 1 | 0, h[X] = L;
                }
                return h;
            }
            function Re(r) {
                if (xt(r, wr)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return _e(r);
                    var h = Ca(r), $ = Ts(h) ? h : Zr();
                    return Ls($), Ps($);
                }
                var z = yr(r);
                return ju(z), z;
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
                    var z = Zt(r);
                    return Nr(z, h), z;
                }
            }
            function Lt(r) { return _e(rn(r)); }
            function $t(r, h) {
                for (var $ = r.iterator_jk1svi_k$(), z = h.iterator_jk1svi_k$(), L = Ar(r, 10), X = Ar(h, 10), pe = Math.min(L, X), je = an(pe); $.hasNext_bitz1p_k$() && z.hasNext_bitz1p_k$();) {
                    var Le = $.next_20eer_k$(), Je = z.next_20eer_k$(), dt = Vs(Le, Je);
                    je.add_utx5q5_k$(dt);
                }
                return je;
            }
            function Tr(r) {
                if (r.isEmpty_y1axqb_k$())
                    throw m("List is empty.");
                return r.get_c1px32_k$(0);
            }
            function gt(r) {
                for (var h = 0, $ = 0, z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$();
                    h = h + L, $ = $ + 1 | 0, Nu($);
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
                    for (var z = Vi(), L = $.next_20eer_k$(); $.hasNext_bitz1p_k$();) {
                        var X = $.next_20eer_k$(), pe = L, je = Vs(pe, X);
                        z.add_utx5q5_k$(je), L = X;
                    }
                    h = z;
                }
                return h;
            }
            function Wt(r) {
                for (var h = new Int32Array(r.get_size_woubt6_k$()), $ = 0, z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$(), X = $;
                    $ = X + 1 | 0, h[X] = L;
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
                            xt(r, En) ? $ = r.get_c1px32_k$(0) : $ = r.iterator_jk1svi_k$().next_20eer_k$(), h = _l($);
                            break;
                        default:
                            h = Dt(r, Gu(r.get_size_woubt6_k$()));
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
                    throw sn(Fn($));
                }
                if (h === 0)
                    return _e(r);
                var z;
                if (xt(r, wr)) {
                    var L = r.get_size_woubt6_k$() - h | 0;
                    if (L <= 0)
                        return Qt();
                    if (L === 1)
                        return Zi(ri(r));
                    if (z = an(L), xt(r, En)) {
                        if (xt(r, Js)) {
                            var X = h, pe = r.get_size_woubt6_k$();
                            if (X < pe)
                                do {
                                    var je = X;
                                    X = X + 1 | 0, z.add_utx5q5_k$(r.get_c1px32_k$(je));
                                } while (X < pe);
                        }
                        else
                            for (var Le = r.listIterator_70e65o_k$(h); Le.hasNext_bitz1p_k$();) {
                                var Je = Le.next_20eer_k$();
                                z.add_utx5q5_k$(Je);
                            }
                        return z;
                    }
                }
                else
                    z = Vi();
                for (var dt = 0, kt = r.iterator_jk1svi_k$(); kt.hasNext_bitz1p_k$();) {
                    var at = kt.next_20eer_k$();
                    dt >= h ? z.add_utx5q5_k$(at) : dt = dt + 1 | 0;
                }
                return ir(z);
            }
            function la(r) { return new Rt(r); }
            function yr(r) { return xt(r, wr) ? kr(r) : Dt(r, Vi()); }
            function _r(r, h) {
                if (xt(r, wr)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return _e(r);
                    var $ = Ca(r), z = Ts($) ? $ : Zr();
                    return ih(z, h), Ps(z);
                }
                var L = yr(r);
                return pl(L, h), L;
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
                    return _e(r);
                var $ = yr(r);
                return Mu($), $;
            }
            function Dt(r, h) {
                for (var $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$();
                    h.add_utx5q5_k$(z);
                }
                return h;
            }
            function rn(r) { var h; return xt(r, wr) ? h = Ks(r) : h = Dt(r, No()), h; }
            function ba(r) { return function () { return r.iterator_jk1svi_k$(); }; }
            function Rt(r) { this.$this_asSequence_1 = r; }
            O(Rt).iterator_jk1svi_k$ = function () { return this.$this_asSequence_1.iterator_jk1svi_k$(); };
            function ha(r, h) { return h <= -2147483648 ? xn().EMPTY_1 : qs(r, h - 1 | 0); }
            function qn(r, h) { return Qs(h > 0, h), Va.fromClosedRange_y6bqsv_k$(r.first_1, r.last_1, r.step_1 > 0 ? h : -h | 0); }
            function Ia(r, h) { return r < h ? h : r; }
            function po(r, h, $) {
                if (h > $)
                    throw sn("Cannot coerce value to an empty range: maximum " + $ + " is less than minimum " + h + ".");
                return r < h ? h : r > $ ? $ : r;
            }
            function Gi(r, h) {
                if (h.isEmpty_y1axqb_k$())
                    throw sn("Cannot coerce value to an empty range: " + Fn(h) + ".");
                return h.lessThanOrEquals_r7k2jg_k$(r, h.get_start_iypx6h_k$()) && !h.lessThanOrEquals_r7k2jg_k$(h.get_start_iypx6h_k$(), r) ? h.get_start_iypx6h_k$() : h.lessThanOrEquals_r7k2jg_k$(h.get_endInclusive_r07xpi_k$(), r) && !h.lessThanOrEquals_r7k2jg_k$(r, h.get_endInclusive_r07xpi_k$()) ? h.get_endInclusive_r07xpi_k$() : r;
            }
            function pn(r, h) {
                if (xt(h, fn))
                    return Gi(r, h);
                if (h.isEmpty_y1axqb_k$())
                    throw sn("Cannot coerce value to an empty range: " + Fn(h) + ".");
                return r < h.get_start_iypx6h_k$() ? h.get_start_iypx6h_k$() : r > h.get_endInclusive_r07xpi_k$() ? h.get_endInclusive_r07xpi_k$() : r;
            }
            function Ga(r, h) { return r < h ? h : r; }
            function Pl(r, h, $) {
                if (h > $)
                    throw sn("Cannot coerce value to an empty range: maximum " + $ + " is less than minimum " + h + ".");
                return r < h ? h : r > $ ? $ : r;
            }
            function tu(r) { return Va.fromClosedRange_y6bqsv_k$(r.last_1, r.first_1, -r.step_1 | 0); }
            function ru(r, h) { return r > h ? h : r; }
            function mo(r, h) { return r < h ? h : r; }
            function Tf(r, h) { return r > h ? h : r; }
            function Pf(r) { return ni(r, bs); }
            function Xa(r, h) { return new Kr(r, !0, h); }
            function rl(r, h) { return new kn(r, h, jn()); }
            function ni(r, h) { return new Pn(r, h); }
            function bs(r) { return r; }
            function nu(r) { return r; }
            function Is(r) { return r; }
            function Ll(r) { return String.fromCharCode(r); }
            function Dl() { }
            function En() { }
            function wr() { }
            function Ea() { }
            function Ma() { }
            function ua() { }
            function Lf() { }
            function Kt(r, h) { this.name_1 = r, this.ordinal_1 = h; }
            O(Kt).compareTo_30rs7w_k$ = function (r) { return ko(this.ordinal_1, r.ordinal_1); }, O(Kt).compareTo_hpufkf_k$ = function (r) { return this.compareTo_30rs7w_k$(r instanceof Kt ? r : Zr()); }, O(Kt).equals = function (r) { return this === r; }, O(Kt).hashCode = function () { return Ns(this); }, O(Kt).toString = function () { return this.name_1; };
            function nn(r) { var h = r == null ? null : Fn(r); return h ?? "null"; }
            function ki() { Xi = this, this.MIN_VALUE_1 = new qt(0, -2147483648), this.MAX_VALUE_1 = new qt(-1, 2147483647), this.SIZE_BYTES_1 = 8, this.SIZE_BITS_1 = 64; }
            var Xi;
            function Qn() { return Xi == null && new ki, Xi; }
            function qt(r, h) { Qn(), d.call(this), this.low_1 = r, this.high_1 = h; }
            O(qt).compareTo_222nlo_k$ = function (r) { return wo(this, r); }, O(qt).compareTo_hpufkf_k$ = function (r) { return this.compareTo_222nlo_k$(r instanceof qt ? r : Zr()); }, O(qt).toString = function () { return ii(this, 10); }, O(qt).equals = function (r) { var h; return r instanceof qt ? h = Gn(this, r) : h = !1, h; }, O(qt).hashCode = function () { return _u(this); }, O(qt).valueOf = function () { return Ii(this); };
            function nl(r) { var h; return r < 0 ? h = -r : h = r, h; }
            function $i() { }
            function go(r) { var h = "BooleanArray", $ = vo(Array(r), !1); return $.$type$ = h, $; }
            function vo(r, h) {
                var $ = 0, z = r.length - 1 | 0;
                if ($ <= z)
                    do {
                        var L = $;
                        $ = $ + 1 | 0, r[L] = h;
                    } while (L !== z);
                return r;
            }
            function al(r) { var h = "LongArray", $ = vo(Array(r), new qt(0, 0)); return $.$type$ = h, $; }
            function Df(r) { var h = "BooleanArray", $ = r.slice(); return $.$type$ = h, $; }
            function xi() { return As(), Es; }
            var Es;
            function Ms() { return As(), au; }
            var au;
            function il() { return As(), Ui; }
            var Ui;
            function bi() { return As(), iu; }
            var iu;
            function su() { return As(), Bl; }
            var Bl;
            function sl(r) { return As(), (r | 0) === r ? $u(r) : (Ms()[0] = r, n(il()[su()], 31) + il()[bi()] | 0); }
            var ol;
            function As() { ol || (ol = !0, Es = new ArrayBuffer(8), au = new Float64Array(xi()), new Float32Array(xi()), Ui = new Int32Array(xi()), Ms()[0] = -1, iu = il()[0] !== 0 ? 1 : 0, Bl = 1 - bi() | 0); }
            function ai() { return nr(), ou; }
            var ou;
            function ll() { return nr(), lu; }
            var lu;
            function Hl() { return nr(), hu; }
            var hu;
            function uu() { return nr(), fu; }
            var fu;
            function Aa() { return nr(), Yl; }
            var Yl;
            function cu() { return nr(), du; }
            var du;
            function wo(r, h) {
                if (nr(), Gn(r, h))
                    return 0;
                var $ = fa(r), z = fa(h);
                return $ && !z ? -1 : !$ && z ? 1 : fa(js(r, h)) ? -1 : 1;
            }
            function Rs(r) { return nr(), r.low_1; }
            function Ii(r) { return nr(), r.high_1 * 4294967296 + Bf(r); }
            function ii(r, h) {
                if (nr(), oi(r))
                    return "0";
                if (fa(r))
                    if (Gn(r, Aa())) {
                        var $ = si(h), z = Vn(r, $), L = Rs(js(Ra(z, $), r)), X = ii(z, h);
                        return X + L.toString(h);
                    }
                    else
                        return "-" + ii(hn(r), h);
                for (var pe = 9, je = yo(Math.pow(h, pe)), Le = r, Je = "";;) {
                    var dt = Vn(Le, je), kt = Rs(js(Le, Ra(dt, je))), at = kt.toString(h);
                    if (Le = dt, oi(Le))
                        return at + Je;
                    for (; at.length < pe;)
                        at = "0" + at;
                    Je = at + Je;
                }
            }
            function Gn(r, h) { return nr(), r.high_1 === h.high_1 && r.low_1 === h.low_1; }
            function _u(r) { return nr(), r.low_1 ^ r.high_1; }
            function si(r) { return nr(), new qt(r, r < 0 ? -1 : 0); }
            function fa(r) { return nr(), r.high_1 < 0; }
            function js(r, h) { return nr(), Wi(r, hn(h)); }
            function Bf(r) { return nr(), r.low_1 >= 0 ? r.low_1 : 4294967296 + r.low_1; }
            function oi(r) { return nr(), r.high_1 === 0 && r.low_1 === 0; }
            function Ra(r, h) {
                if (nr(), oi(r))
                    return ai();
                if (oi(h))
                    return ai();
                if (Gn(r, Aa()))
                    return pu(h) ? Aa() : ai();
                if (Gn(h, Aa()))
                    return pu(r) ? Aa() : ai();
                if (fa(r)) {
                    var $;
                    return fa(h) ? $ = Ra(hn(r), hn(h)) : $ = hn(Ra(hn(r), h)), $;
                }
                else if (fa(h))
                    return hn(Ra(r, hn(h)));
                if (Ua(r, cu()) && Ua(h, cu()))
                    return yo(Ii(r) * Ii(h));
                var z = r.high_1 >>> 16 | 0, L = r.high_1 & 65535, X = r.low_1 >>> 16 | 0, pe = r.low_1 & 65535, je = h.high_1 >>> 16 | 0, Le = h.high_1 & 65535, Je = h.low_1 >>> 16 | 0, dt = h.low_1 & 65535, kt = 0, at = 0, Ut = 0, cn = 0;
                return cn = cn + n(pe, dt) | 0, Ut = Ut + (cn >>> 16 | 0) | 0, cn = cn & 65535, Ut = Ut + n(X, dt) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, Ut = Ut + n(pe, Je) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, at = at + n(L, dt) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, at = at + n(X, Je) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, at = at + n(pe, Le) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, kt = kt + (((n(z, dt) + n(L, Je) | 0) + n(X, Le) | 0) + n(pe, je) | 0) | 0, kt = kt & 65535, new qt(Ut << 16 | cn, kt << 16 | at);
            }
            function hn(r) { return nr(), Wi(Cs(r), new qt(1, 0)); }
            function yo(r) {
                if (nr(), sh(r))
                    return ai();
                if (r <= -9223372036854776e3)
                    return Aa();
                if (r + 1 >= 9223372036854776e3)
                    return uu();
                if (r < 0)
                    return hn(yo(-r));
                var h = 4294967296, $ = r % h | 0, z = r / h | 0;
                return new qt($, z);
            }
            function Wi(r, h) { nr(); var $ = r.high_1 >>> 16 | 0, z = r.high_1 & 65535, L = r.low_1 >>> 16 | 0, X = r.low_1 & 65535, pe = h.high_1 >>> 16 | 0, je = h.high_1 & 65535, Le = h.low_1 >>> 16 | 0, Je = h.low_1 & 65535, dt = 0, kt = 0, at = 0, Ut = 0; return Ut = Ut + (X + Je | 0) | 0, at = at + (Ut >>> 16 | 0) | 0, Ut = Ut & 65535, at = at + (L + Le | 0) | 0, kt = kt + (at >>> 16 | 0) | 0, at = at & 65535, kt = kt + (z + je | 0) | 0, dt = dt + (kt >>> 16 | 0) | 0, kt = kt & 65535, dt = dt + ($ + pe | 0) | 0, dt = dt & 65535, new qt(at << 16 | Ut, dt << 16 | kt); }
            function pu(r) { return nr(), (r.low_1 & 1) === 1; }
            function Ua(r, h) { return nr(), wo(r, h) < 0; }
            function Cs(r) { return nr(), new qt(~r.low_1, ~r.high_1); }
            function Vn(r, h) {
                if (nr(), oi(h))
                    throw Qu("division by zero");
                if (oi(r))
                    return ai();
                if (Gn(r, Aa())) {
                    if (Gn(h, ll()) || Gn(h, Hl()))
                        return Aa();
                    if (Gn(h, Aa()))
                        return ll();
                    var $ = hl(r, 1), z = Gl(Vn($, h), 1);
                    if (Gn(z, ai()))
                        return fa(h) ? ll() : Hl();
                    var L = js(r, Ra(h, z));
                    return Wi(z, Vn(L, h));
                }
                else if (Gn(h, Aa()))
                    return ai();
                if (fa(r)) {
                    var X;
                    return fa(h) ? X = Vn(hn(r), hn(h)) : X = hn(Vn(hn(r), h)), X;
                }
                else if (fa(h))
                    return hn(Vn(r, hn(h)));
                for (var pe = ai(), je = r; li(je, h);) {
                    for (var Le = Ii(je) / Ii(h), Je = Math.max(1, Math.floor(Le)), dt = Math.ceil(Math.log(Je) / Math.LN2), kt = dt <= 48 ? 1 : Math.pow(2, dt - 48), at = yo(Je), Ut = Ra(at, h); fa(Ut) || Hf(Ut, je);)
                        Je = Je - kt, at = yo(Je), Ut = Ra(at, h);
                    oi(at) && (at = ll()), pe = Wi(pe, at), je = js(je, Ut);
                }
                return pe;
            }
            function hl(r, h) { nr(); var $ = h & 63; return $ === 0 ? r : $ < 32 ? new qt(r.low_1 >>> $ | 0 | r.high_1 << (32 - $ | 0), r.high_1 >> $) : new qt(r.high_1 >> ($ - 32 | 0), r.high_1 >= 0 ? 0 : -1); }
            function Gl(r, h) { nr(); var $ = h & 63; return $ === 0 ? r : $ < 32 ? new qt(r.low_1 << $, r.high_1 << $ | (r.low_1 >>> (32 - $ | 0) | 0)) : new qt(0, r.low_1 << ($ - 32 | 0)); }
            function Hf(r, h) { return nr(), wo(r, h) > 0; }
            function li(r, h) { return nr(), wo(r, h) >= 0; }
            function Xl(r, h) { return nr(), new qt(r.low_1 & h.low_1, r.high_1 & h.high_1); }
            function mu(r, h) { return nr(), new qt(r.low_1 | h.low_1, r.high_1 | h.high_1); }
            function Ul(r, h) { return nr(), new qt(r.low_1 ^ h.low_1, r.high_1 ^ h.high_1); }
            function Yf(r, h) {
                nr();
                var $ = h & 63;
                if ($ === 0)
                    return r;
                if ($ < 32)
                    return new qt(r.low_1 >>> $ | 0 | r.high_1 << (32 - $ | 0), r.high_1 >>> $ | 0);
                var z;
                return $ === 32 ? z = new qt(r.high_1, 0) : z = new qt(r.high_1 >>> ($ - 32 | 0) | 0, 0), z;
            }
            function gu(r) { return nr(), cr(r) && r.$type$ === "LongArray"; }
            function Gf(r) { return nr(), r != null ? gu(r) : !1; }
            var ul;
            function nr() {
                if (!ul) {
                    ul = !0, ou = si(0), lu = si(1), hu = si(-1), fu = new qt(-1, 2147483647), Yl = new qt(0, -2147483648), du = si(16777216);
                    var r = Array;
                    new Ie(r, "LongArray", Gf);
                }
            }
            function Xf(r) {
                var h = r;
                if (h == null)
                    return 0;
                var $ = 1, z = 0, L = h.length;
                if (z < L)
                    do {
                        var X = z;
                        z = z + 1 | 0, $ = n($, 31) + wn(h[X]) | 0;
                    } while (z < L);
                return $;
            }
            function Uf(r, h) {
                var $ = r, z = h;
                if ($ === z)
                    return !0;
                if ($ == null || z == null || !xu(z) || $.length != z.length)
                    return !1;
                var L = 0, X = $.length;
                if (L < X)
                    do {
                        var pe = L;
                        if (L = L + 1 | 0, !pr($[pe], z[pe]))
                            return !1;
                    } while (L < X);
                return !0;
            }
            function Wf(r) { return g(r, ", ", "[", "]", be, be, Kf); }
            function Kf(r) { return Fn(r); }
            function ko(r, h) {
                var $;
                switch (typeof r) {
                    case "number":
                        var z;
                        typeof h == "number" ? z = vu(r, h) : h instanceof qt ? z = vu(r, Ii(h)) : z = Wl(r, h), $ = z;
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
                    var z;
                    if (r !== 0)
                        z = 0;
                    else {
                        var L = 1 / r, X;
                        L === 1 / h ? X = 0 : L < 0 ? X = -1 : X = 1, z = X;
                    }
                    $ = z;
                }
                else
                    r !== r ? $ = h !== h ? 0 : 1 : $ = -1;
                return $;
            }
            function Wl(r, h) { return r < h ? -1 : r > h ? 1 : 0; }
            function Jf(r, h) { return r.compareTo_hpufkf_k$(h); }
            function Ns(r) { return Kl(r); }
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
                        $ = Fs(r) ? fl(r) : Kl(r);
                        break;
                    case "number":
                        $ = sl(r);
                        break;
                    case "boolean":
                        $ = $o(r);
                        break;
                    case "string":
                        $ = wu(String(r));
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
                        var z;
                        if (r !== 0)
                            z = !0;
                        else {
                            var L = 1 / r;
                            z = L === 1 / h;
                        }
                        $ = z;
                    }
                    else
                        $ = !1;
                    return $;
                }
                if (Fs(r) && Fs(h)) {
                    if (r === h)
                        return !0;
                    if (r.$id != h.$id || r.$flags != h.$flags || r.$arity != h.$arity)
                        return !1;
                    if (r.$bound == null && h.$bound == null || r.$bound === h.$bound)
                        return !0;
                    if (!cr(r.$bound) || !cr(h.$bound))
                        return !1;
                    var X = r.$bound, pe = h.$bound;
                    return Uf(X, pe);
                }
                return r === h;
            }
            function Fn(r) { var h; return r == null ? h = "null" : xu(r) ? h = "[...]" : typeof r.toString != "function" ? h = zs(r) : h = r.toString(), h; }
            function Jt(r) { return r = r === be ? null : r, Object.create(r); }
            function fl(r) {
                var h = r.$flags;
                h = n(31, h) + wn(r.$id) | 0;
                var $ = n(31, h), z = r.$arity;
                h = $ + (z ?? -1) | 0;
                var L = r.$bound;
                if (L != null && cr(L)) {
                    var X = L;
                    h = n(31, h) + Xf(X) | 0;
                }
                return h;
            }
            function $o(r) { return r ? 1231 : 1237; }
            function wu(r) {
                var h = 0, $ = r.length, z = 0, L = $ - 1 | 0;
                if (z <= L)
                    do {
                        var X = z;
                        z = z + 1 | 0;
                        var pe = r.charCodeAt(X);
                        h = n(h, 31) + pe | 0;
                    } while (X !== L);
                return h;
            }
            function Zf(r) {
                var h = BigInt(32), $ = BigInt(4294967295), z = nl(r), L = 0, X;
                r < 0 ? X = -1 : X = 1;
                var pe = X;
                e: for (;;) {
                    if (z == 0)
                        break e;
                    var je = z & $, Le = Number(je);
                    L = n(31, L) + Le | 0, z = z >> h;
                }
                return n(L, pe);
            }
            function Qf(r) {
                var h = Zl(r) ? Ql() : Vl(), $ = h.get(r);
                if ($ !== be)
                    return $;
                var z = Jl();
                return h.set(r, z), z;
            }
            function zs(r) { return Object.prototype.toString.call(r); }
            function Zl(r) { return Symbol.keyFor(r) != be; }
            function Ql() { return eh === be && (eh = new Map), eh; }
            function Vl() { return th === be && (th = new WeakMap), th; }
            var eh, th;
            function er(r, h) { Error.captureStackTrace != null ? Error.captureStackTrace(r, h) : r.stack = new Error().stack; }
            function O(r) { return r.prototype; }
            function Ei(r, h) {
                var $;
                if (rh(r)) {
                    var z;
                    if (rh(h))
                        z = r;
                    else {
                        var L = null;
                        z = L ?? be;
                    }
                    $ = z;
                }
                else
                    $ = r ?? be;
                return $;
            }
            function rh(r) { return r === be; }
            function Ki(r, h, $) { Os(r, "message", Ei(h, $)), Os(r, "cause", $), Os(r, "name", Object.getPrototypeOf(r).constructor.name); }
            function Os(r, h, $) { Object.defineProperty(r, h, { configurable: !0, writable: !0, value: $ }); }
            function yu() { throw re(); }
            function ku() { throw ie(); }
            function Zr() { throw ce(); }
            function Mn(r) { var h; return r == null ? ku() : h = r, h; }
            function xo(r, h, $, z, L, X) { var pe = be; return { kind: r, simpleName: h, associatedObjectKey: z, associatedObjects: L, suspendArity: X, $kClass$: pe, defaultConstructor: $ }; }
            function Ke(r, h, $, z, L, X, pe, je) { var Le = "class"; Ji(Le, r, h, $, z, L, X, pe, je); }
            function Ji(r, h, $, z, L, X, pe, je, Le) {
                L != null && (h.prototype = Object.create(L.prototype), h.prototype.constructor = h);
                var Je = xo(r, $, z, je, Le, pe);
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
            function ec() { return Ss === be && (Ss = 0), Ss = Ss + 1 | 0, Ss; }
            var Ss;
            function Mi(r, h, $, z, L, X, pe, je) { var Le = "object"; Ji(Le, r, h, $, z, L, X, pe, je); }
            function mn(r, h, $, z, L, X, pe, je) { var Le = "interface"; Ji(Le, r, h, $, z, L, X, pe, je); }
            function ja(r, h, $, z) { Mi(r, "Companion", be, h, $, z, be, be); }
            function tc(r) { return r << 24 >> 24; }
            function $u(r) { var h; return r instanceof qt ? h = Rs(r) : h = rc(r), h; }
            function rc(r) { var h; return r > 2147483647 ? h = 2147483647 : r < -2147483648 ? h = -2147483648 : h = r | 0, h; }
            function qs(r, h) { return new jr(r, h); }
            function nc(r, h, $, z, L, X) { return r.callableName = L, r.$flags = $, r.$arity = h, r.$id = z, r.$bound = X, r; }
            function xu(r) { return cr(r) || a(r); }
            function Fs(r) { return typeof r == "function" && r.$flags != null && r.$arity != null; }
            function cr(r) { return Array.isArray(r); }
            function xt(r, h) { return r[h.Symbol] === !0; }
            function Ts(r) { var h; return cr(r) ? h = !r.$type$ : h = !1, h; }
            function nh(r) { var h; return typeof r == "number" ? h = !0 : h = r instanceof qt, h; }
            function cl(r) { var h = typeof r; return h === "string" || h === "boolean" || nh(r) || xt(r, o); }
            function bu(r) { return typeof r == "string" || xt(r, l); }
            var be;
            function Ps(r) { return new ar(r); }
            function ah(r, h) {
                if (!(h >= 0)) {
                    var $ = "Invalid new array size: " + h + ".";
                    throw sn(Fn($));
                }
                var z = r.length, L;
                if (h < 16 || z < 16)
                    L = ve(r, new Int32Array(h));
                else if (h > z) {
                    var X = new Int32Array(h);
                    X.set(r), L = X;
                }
                else
                    L = r.slice(0, h);
                return L;
            }
            function Iu(r) { return [].slice.call(r); }
            function Ls(r) { r.length > 1 && gl(r); }
            function ih(r, h) { r.length > 1 && es(r, h); }
            function bo(r, h, $, z) { $ = $ === be ? 0 : $, z = z === be ? r.length : z, Ge.checkRangeIndexes_mmy49x_k$($, z, r.length), r.fill(h, $, z); }
            function Eu(r, h) {
                if (!(h >= 0)) {
                    var $ = "Invalid new array size: " + h + ".";
                    throw sn(Fn($));
                }
                return $e(r, h, null);
            }
            function Mu(r) {
                var h = (r.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
                if (h < 0)
                    return ea;
                var $ = Ot(r), z = 0;
                if (z <= h)
                    do {
                        var L = z;
                        z = z + 1 | 0;
                        var X = r.get_c1px32_k$(L);
                        r.set_82063s_k$(L, r.get_c1px32_k$($)), r.set_82063s_k$($, X), $ = $ - 1 | 0;
                    } while (L !== h);
            }
            function Io() { }
            function Au(r) {
                for (var h = xh(), $ = r.sourceIterator_2zqxcn_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$(), L = r.keyOf_d1fr09_k$(z), X = h.get_wei43m_k$(L), pe = (X == null && !h.containsKey_aw81wo_k$(L) ? 0 : X) + 1 | 0;
                    h.put_4fpzoq_k$(L, pe);
                }
                return h;
            }
            function sh(r) { return r !== r; }
            function ac(r) { return !Eo(r) && !oh(r); }
            function ic(r) { return !Ds(r) && !sh(r); }
            function Ru(r) { var h; return r === 0 ? h = 0 : h = 1 << (31 - i(r) | 0), h; }
            function Eo(r) { return r === 1 / 0 || r === -1 / 0; }
            function oh(r) { return r !== r; }
            function Ds(r) { return r === 1 / 0 || r === -1 / 0; }
            function dl() { }
            O(dl).toString = function () { return "kotlin.Unit"; };
            var ea;
            function lh(r) { return Vt(r); }
            function sc(r, h) { return h; }
            function oc(r, h) { return Array(h); }
            function ju(r) { Cu(r, vn()); }
            function Zi(r) { var h = [r]; return new ar(h); }
            function _l(r) { return na([r]); }
            function pl(r, h) { Cu(r, h); }
            function hr(r, h, $, z, L) {
                Ge.checkRangeIndexes_mmy49x_k$(z, L, r.length);
                var X = L - z | 0;
                if (Ge.checkRangeIndexes_mmy49x_k$($, $ + X | 0, h.length), a(h) && a(r)) {
                    var pe = r.subarray(z, L);
                    h.set(pe, $);
                }
                else if (r !== h || $ <= z) {
                    var je = 0;
                    if (je < X)
                        do {
                            var Le = je;
                            je = je + 1 | 0, h[$ + Le | 0] = r[z + Le | 0];
                        } while (je < X);
                }
                else {
                    var Je = X - 1 | 0;
                    if (0 <= Je)
                        do {
                            var dt = Je;
                            Je = Je + -1 | 0, h[$ + dt | 0] = r[z + dt | 0];
                        } while (0 <= Je);
                }
            }
            function Qi(r) { return r; }
            function Cu(r, h) {
                if (r.get_size_woubt6_k$() <= 1)
                    return ea;
                var $ = Ca(r);
                es($, h);
                var z = 0, L = $.length;
                if (z < L)
                    do {
                        var X = z;
                        z = z + 1 | 0, r.set_82063s_k$(X, $[X]);
                    } while (z < L);
            }
            function Ca(r) { var h; return r.toArray !== void 0 ? h = r.toArray() : h = lh(r), h; }
            function Nu(r) { return r < 0 && sr(), r; }
            function hi(r) { return r < 0 && vr(), r; }
            function Xn() { Fe.call(this); }
            O(Xn).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = this.iterator_jk1svi_k$(); h.hasNext_bitz1p_k$();)
                    if (pr(h.next_20eer_k$(), r))
                        return h.remove_ldkf9o_k$(), !0;
                return !1;
            }, O(Xn).addAll_h3ej1q_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = !1, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$();
                    this.add_utx5q5_k$(z) && (h = !0);
                }
                return h;
            }, O(Xn).toJSON = function () { return this.toArray(); }, O(Xn).checkIsMutable_jn1ih0_k$ = function () { };
            function ui(r) { this.$this_1 = r, this.index_1 = 0, this.last_1 = -1; }
            O(ui).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, O(ui).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw un();
                var r = this, h = this.index_1;
                return this.index_1 = h + 1 | 0, r.last_1 = h, this.$this_1.get_c1px32_k$(this.last_1);
            }, O(ui).remove_ldkf9o_k$ = function () {
                if (this.last_1 === -1) {
                    var r = "Call next() or previous() before removing element from the iterator.";
                    throw So(Fn(r));
                }
                this.$this_1.removeAt_6niowx_k$(this.last_1), this.index_1 = this.last_1, this.last_1 = -1;
            };
            function Ai(r, h) { this.$this_2 = r, ui.call(this, r), Ge.checkPositionIndex_w4k0on_k$(h, this.$this_2.get_size_woubt6_k$()), this.index_1 = h; }
            O(Ai).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, O(Ai).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw un();
                var r = this;
                return this.index_1 = this.index_1 - 1 | 0, r.last_1 = this.index_1, this.$this_2.get_c1px32_k$(this.last_1);
            };
            function ta() { Xn.call(this), this.modCount_1 = 0; }
            O(ta).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.add_dl6gt3_k$(this.get_size_woubt6_k$(), r), !0; }, O(ta).addAll_h0epyi_k$ = function (r, h) {
                Ge.checkPositionIndex_w4k0on_k$(r, this.get_size_woubt6_k$()), this.checkIsMutable_jn1ih0_k$();
                for (var $ = r, z = !1, L = h.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                    var X = L.next_20eer_k$(), pe = $;
                    $ = pe + 1 | 0, this.add_dl6gt3_k$(pe, X), z = !0;
                }
                return z;
            }, O(ta).iterator_jk1svi_k$ = function () { return new ui(this); }, O(ta).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) >= 0; }, O(ta).indexOf_si1fv9_k$ = function (r) {
                var h;
                e: {
                    for (var $ = 0, z = this.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var L = z.next_20eer_k$();
                        if (pr(L, r)) {
                            h = $;
                            break e;
                        }
                        $ = $ + 1 | 0;
                    }
                    h = -1;
                }
                return h;
            }, O(ta).listIterator_70e65o_k$ = function (r) { return new Ai(this, r); }, O(ta).equals = function (r) { return r === this ? !0 : r != null && xt(r, En) ? Ge.orderedEquals_jt170c_k$(this, r) : !1; }, O(ta).hashCode = function () { return Ge.orderedHashCode_srkix_k$(this); };
            function Tn() { rt.call(this), this.keysView_1 = null, this.valuesView_1 = null; }
            O(Tn).createKeysView_aa1bmb_k$ = function () { return new yn(this); }, O(Tn).createValuesView_4isqvv_k$ = function () { return new Pr(this); }, O(Tn).get_keys_wop4xp_k$ = function () {
                var r = this.keysView_1, h;
                if (r == null) {
                    var $ = this.createKeysView_aa1bmb_k$();
                    this.keysView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, O(Tn).get_values_ksazhn_k$ = function () {
                var r = this.valuesView_1, h;
                if (r == null) {
                    var $ = this.createValuesView_4isqvv_k$();
                    this.valuesView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, O(Tn).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var h = this.get_entries_p20ztl_k$().iterator_jk1svi_k$(); h.hasNext_bitz1p_k$();) {
                    var $ = h.next_20eer_k$(), z = $.get_key_18j28a_k$();
                    if (pr(r, z)) {
                        var L = $.get_value_j01efc_k$();
                        return h.remove_ldkf9o_k$(), L;
                    }
                }
                return null;
            }, O(Tn).checkIsMutable_jn1ih0_k$ = function () { };
            function ca() { Xn.call(this); }
            O(ca).equals = function (r) { return r === this ? !0 : r != null && xt(r, ua) ? vt.setEquals_mjzluv_k$(this, r) : !1; }, O(ca).hashCode = function () { return vt.unorderedHashCode_8c2ypq_k$(this); };
            function zu(r) {
                if (!(r >= 0)) {
                    var h = "capacity must be non-negative.";
                    throw sn(Fn(h));
                }
                return Array(r);
            }
            function Ou(r, h, $) { r.fill(null, h, $); }
            function Su(r, h) { return Eu(r, h); }
            function qu(r, h) { r[h] = null; }
            function Mo() { hh = this; var r = this, h = an(0); h.isReadOnly_1 = !0, r.Empty_1 = h; }
            var hh;
            function Fu() { return hh == null && new Mo, hh; }
            function lc(r) { var h = []; return ar.call(r, h), r; }
            function Vi() { return lc(Jt(O(ar))); }
            function Tu(r, h) {
                var $ = [];
                if (ar.call(h, $), !(r >= 0)) {
                    var z = "Negative initial capacity: " + r;
                    throw sn(Fn(z));
                }
                return h;
            }
            function an(r) { return Tu(r, Jt(O(ar))); }
            function Un(r, h) { var $ = Ca(r); return ar.call(h, $), h; }
            function Zt(r) { return Un(r, Jt(O(ar))); }
            function xr(r, h) { var $ = r.get_size_woubt6_k$(); return r.array_1.length = r.get_size_woubt6_k$() + h | 0, $; }
            function fi(r, h) { return Ge.checkElementIndex_s0yg86_k$(h, r.get_size_woubt6_k$()), h; }
            function Wa(r, h) { return Ge.checkPositionIndex_w4k0on_k$(h, r.get_size_woubt6_k$()), h; }
            function ar(r) { Fu(), ta.call(this), this.array_1 = r, this.isReadOnly_1 = !1; }
            O(ar).get_size_woubt6_k$ = function () { return this.array_1.length; }, O(ar).get_c1px32_k$ = function (r) { return this.array_1[fi(this, r)]; }, O(ar).set_82063s_k$ = function (r, h) { this.checkIsMutable_jn1ih0_k$(), fi(this, r); var $ = this.array_1[r]; return this.array_1[r] = h, $; }, O(ar).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.array_1.push(r), this.modCount_1 = this.modCount_1 + 1 | 0, !0; }, O(ar).add_dl6gt3_k$ = function (r, h) { this.checkIsMutable_jn1ih0_k$(), this.array_1.splice(Wa(this, r), 0, h), this.modCount_1 = this.modCount_1 + 1 | 0; }, O(ar).addAll_h3ej1q_k$ = function (r) {
                if (this.checkIsMutable_jn1ih0_k$(), r.isEmpty_y1axqb_k$())
                    return !1;
                for (var h = xr(this, r.get_size_woubt6_k$()), $ = 0, z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$(), X = $;
                    $ = X + 1 | 0;
                    var pe = hi(X);
                    this.array_1[h + pe | 0] = L;
                }
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, O(ar).addAll_h0epyi_k$ = function (r, h) {
                if (this.checkIsMutable_jn1ih0_k$(), Wa(this, r), r === this.get_size_woubt6_k$())
                    return this.addAll_h3ej1q_k$(h);
                if (h.isEmpty_y1axqb_k$())
                    return !1;
                var $ = this.array_1.splice(r);
                this.addAll_h3ej1q_k$(h);
                var z = xr(this, $.length), L = $.length, X = 0;
                if (X < L)
                    do {
                        var pe = X;
                        X = X + 1 | 0, this.array_1[z + pe | 0] = $[pe];
                    } while (X < L);
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, O(ar).removeAt_6niowx_k$ = function (r) { this.checkIsMutable_jn1ih0_k$(), fi(this, r), this.modCount_1 = this.modCount_1 + 1 | 0; var h; return r === Ot(this) ? h = this.array_1.pop() : h = this.array_1.splice(r, 1)[0], h; }, O(ar).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                var h = 0, $ = this.array_1.length - 1 | 0;
                if (h <= $)
                    do {
                        var z = h;
                        if (h = h + 1 | 0, pr(this.array_1[z], r))
                            return this.array_1.splice(z, 1), this.modCount_1 = this.modCount_1 + 1 | 0, !0;
                    } while (h <= $);
                return !1;
            }, O(ar).indexOf_si1fv9_k$ = function (r) { return he(this.array_1, r); }, O(ar).toString = function () { return Wf(this.array_1); }, O(ar).toArray_jjyjqa_k$ = function () { return [].slice.call(this.array_1); }, O(ar).toArray = function () { return this.toArray_jjyjqa_k$(); }, O(ar).checkIsMutable_jn1ih0_k$ = function () {
                if (this.isReadOnly_1)
                    throw ga();
            };
            var ml;
            function es(r, h) {
                if (Bs()) {
                    var $ = ts(h);
                    r.sort($);
                }
                else
                    Hs(r, 0, N(r), h);
            }
            function gl(r) {
                if (Bs()) {
                    var h = Ri;
                    r.sort(h);
                }
                else
                    Hs(r, 0, N(r), vn());
            }
            function Bs() {
                var r = ml;
                if (r != null)
                    return r;
                ml = !1;
                var h = [], $ = 0;
                if ($ < 600)
                    do {
                        var z = $;
                        $ = $ + 1 | 0, h.push(z);
                    } while ($ < 600);
                var L = rs;
                h.sort(L);
                var X = 1, pe = h.length;
                if (X < pe)
                    do {
                        var je = X;
                        X = X + 1 | 0;
                        var Le = h[je - 1 | 0], Je = h[je];
                        if ((Le & 3) === (Je & 3) && Le >= Je)
                            return !1;
                    } while (X < pe);
                return ml = !0, !0;
            }
            function Hs(r, h, $, z) {
                var L = r.length, X = Array(L), pe = uh(r, X, h, $, z);
                if (pe !== r) {
                    var je = h;
                    if (je <= $)
                        do {
                            var Le = je;
                            je = je + 1 | 0, r[Le] = pe[Le];
                        } while (Le !== $);
                }
            }
            function uh(r, h, $, z, L) {
                if ($ === z)
                    return r;
                var X = ($ + z | 0) / 2 | 0, pe = uh(r, h, $, X, L), je = uh(r, h, X + 1 | 0, z, L), Le = pe === h ? r : h, Je = $, dt = X + 1 | 0, kt = $;
                if (kt <= z)
                    do {
                        var at = kt;
                        if (kt = kt + 1 | 0, Je <= X && dt <= z) {
                            var Ut = pe[Je], cn = je[dt];
                            L.compare(Ut, cn) <= 0 ? (Le[at] = Ut, Je = Je + 1 | 0) : (Le[at] = cn, dt = dt + 1 | 0);
                        }
                        else
                            Je <= X ? (Le[at] = pe[Je], Je = Je + 1 | 0) : (Le[at] = je[dt], dt = dt + 1 | 0);
                    } while (at !== z);
                return Le;
            }
            function ts(r) { return function (h, $) { return r.compare(h, $); }; }
            function Ri(r, h) { return ko(r, h); }
            function rs(r, h) { return (r & 3) - (h & 3) | 0; }
            function fh(r, h) { return Tn.call(h), An.call(h), h.internalMap_1 = r, h; }
            function ji(r) { return fh(Ys(), r), r; }
            function vl() { return ji(Jt(O(An))); }
            function Ci(r, h, $) { return fh(Xs(r, h), $), $; }
            function ch(r, h) { return Ci(r, 1, h), h; }
            O(An).containsKey_aw81wo_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, O(An).containsValue_yf2ykl_k$ = function (r) { return this.internalMap_1.containsValue_yf2ykl_k$(r); }, O(An).createKeysView_aa1bmb_k$ = function () { return new Ka(this.internalMap_1); }, O(An).createValuesView_4isqvv_k$ = function () { return new Gr(this.internalMap_1); }, O(An).get_entries_p20ztl_k$ = function () {
                var r = this.entriesView_1, h;
                if (r == null) {
                    var $ = new ci(this.internalMap_1);
                    this.entriesView_1 = $, h = $;
                }
                else
                    h = r;
                return h;
            }, O(An).get_wei43m_k$ = function (r) { return this.internalMap_1.get_wei43m_k$(r); }, O(An).put_4fpzoq_k$ = function (r, h) { return this.internalMap_1.put_4fpzoq_k$(r, h); }, O(An).remove_gppy8k_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r); }, O(An).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function An() { this.entriesView_1 = null; }
            function Ka(r) { ca.call(this), this.backing_1 = r; }
            O(Ka).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, O(Ka).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, O(Ka).contains_aljjnj_k$ = function (r) { return this.backing_1.contains_vbgn2f_k$(r); }, O(Ka).add_utx5q5_k$ = function (r) { throw ga(); }, O(Ka).addAll_h3ej1q_k$ = function (r) { throw ga(); }, O(Ka).remove_cedx0m_k$ = function (r) { return this.backing_1.removeKey_ijmwbh_k$(r); }, O(Ka).iterator_jk1svi_k$ = function () { return this.backing_1.keysIterator_mjslfm_k$(); }, O(Ka).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Gr(r) { Xn.call(this), this.backing_1 = r; }
            O(Gr).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, O(Gr).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, O(Gr).contains_m22g8e_k$ = function (r) { return this.backing_1.containsValue_yf2ykl_k$(r); }, O(Gr).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, O(Gr).add_sqnzo4_k$ = function (r) { throw ga(); }, O(Gr).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, O(Gr).addAll_h3ejgd_k$ = function (r) { throw ga(); }, O(Gr).addAll_h3ej1q_k$ = function (r) { return this.addAll_h3ejgd_k$(r); }, O(Gr).iterator_jk1svi_k$ = function () { return this.backing_1.valuesIterator_3ptos0_k$(); }, O(Gr).remove_xv0fr_k$ = function (r) { return this.backing_1.removeValue_ccp5hc_k$(r); }, O(Gr).remove_cedx0m_k$ = function (r) { return this.remove_xv0fr_k$(r); }, O(Gr).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function ci(r) { Qr.call(this, r); }
            O(ci).iterator_jk1svi_k$ = function () { return this.backing_1.entriesIterator_or017i_k$(); };
            function Qr(r) { ca.call(this), this.backing_1 = r; }
            O(Qr).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, O(Qr).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, O(Qr).contains_pftbw2_k$ = function (r) { return this.backing_1.containsEntry_jg6xfi_k$(r); }, O(Qr).contains_aljjnj_k$ = function (r) { return r != null && xt(r, Ea) ? this.contains_pftbw2_k$(r != null && xt(r, Ea) ? r : Zr()) : !1; }, O(Qr).add_k8z7xs_k$ = function (r) { throw ga(); }, O(Qr).add_utx5q5_k$ = function (r) { return this.add_k8z7xs_k$(r != null && xt(r, Ea) ? r : Zr()); }, O(Qr).addAll_h3ej1q_k$ = function (r) { throw ga(); }, O(Qr).remove_z40ynn_k$ = function (r) { return this.backing_1.removeEntry_dxtz15_k$(r); }, O(Qr).remove_cedx0m_k$ = function (r) { return r != null && xt(r, Ea) ? this.remove_z40ynn_k$(r != null && xt(r, Ea) ? r : Zr()) : !1; }, O(Qr).containsAll_bwkf3g_k$ = function (r) { return this.backing_1.containsAllEntries_m9iqdx_k$(r); }, O(Qr).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function di(r) { this.$entryIterator_1 = r; }
            O(di).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, O(di).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); }, O(di).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function yn(r) { ca.call(this), this.backingMap_1 = r; }
            O(yn).add_b330zt_k$ = function (r) { throw Ih("Add is not supported on keys"); }, O(yn).add_utx5q5_k$ = function (r) { return this.add_b330zt_k$(r); }, O(yn).contains_vbgn2f_k$ = function (r) { return this.backingMap_1.containsKey_aw81wo_k$(r); }, O(yn).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, O(yn).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new di(r); }, O(yn).remove_gppy8k_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.backingMap_1.containsKey_aw81wo_k$(r) ? (this.backingMap_1.remove_gppy8k_k$(r), !0) : !1; }, O(yn).remove_cedx0m_k$ = function (r) { return this.remove_gppy8k_k$(r); }, O(yn).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, O(yn).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function tr(r) { this.$entryIterator_1 = r; }
            O(tr).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, O(tr).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); }, O(tr).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function Pr(r) { Xn.call(this), this.backingMap_1 = r; }
            O(Pr).add_sqnzo4_k$ = function (r) { throw Ih("Add is not supported on values"); }, O(Pr).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, O(Pr).contains_m22g8e_k$ = function (r) { return this.backingMap_1.containsValue_yf2ykl_k$(r); }, O(Pr).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, O(Pr).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new tr(r); }, O(Pr).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, O(Pr).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function $r(r, h) { return ca.call(h), da.call(h), h.internalMap_1 = r, h; }
            function dh(r) { return $r(Ys(), r), r; }
            function ns() { return dh(Jt(O(da))); }
            function Ao(r, h) {
                $r(Gs(r.get_size_woubt6_k$()), h);
                for (var $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$();
                    h.internalMap_1.put_4fpzoq_k$(z, !0);
                }
                return h;
            }
            function _h(r, h, $) { return $r(Xs(r, h), $), $; }
            function _i(r, h) { return _h(r, 1, h), h; }
            function ph(r) { return _i(r, Jt(O(da))); }
            O(da).add_utx5q5_k$ = function (r) { return this.internalMap_1.put_4fpzoq_k$(r, !0) == null; }, O(da).contains_aljjnj_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, O(da).isEmpty_y1axqb_k$ = function () { return this.internalMap_1.get_size_woubt6_k$() === 0; }, O(da).iterator_jk1svi_k$ = function () { return this.internalMap_1.keysIterator_mjslfm_k$(); }, O(da).remove_cedx0m_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r) != null; }, O(da).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function da() { }
            function mh(r, h) { return Ru(n(Ia(h, 1), 3)); }
            function gh(r, h) { return i(h) + 1 | 0; }
            function vh(r) {
                if (r.map_1.modCount_1 !== r.expectedModCount_1)
                    throw te("The backing map has been modified after this entry was obtained.");
            }
            function wh(r) { return Ni(8, r), r; }
            function Ys() { return wh(Jt(O(Cr))); }
            function Ni(r, h) { return Cr.call(h, zu(r), null, new Int32Array(r), new Int32Array(mh(jo, r)), 2, 0), h; }
            function Gs(r) { return Ni(r, Jt(O(Cr))); }
            function yh(r, h, $) { return Ni(r, $), $; }
            function Xs(r, h) { return yh(r, h, Jt(O(Cr))); }
            function as(r) { return r.keysArray_1.length; }
            function Ja(r) { return r.hashArray_1.length; }
            function Za(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Wn(r, h) { _a(r, h) ? zi(r, !0) : pa(r, r.length_1 + h | 0); }
            function _a(r, h) { var $ = as(r) - r.length_1 | 0, z = r.length_1 - r.get_size_woubt6_k$() | 0; return $ < h && (z + $ | 0) >= h && z >= (as(r) / 4 | 0); }
            function pa(r, h) {
                if (h < 0)
                    throw Ku("too many elements");
                if (h > as(r)) {
                    var $ = Ge.newCapacity_k5ozfy_k$(as(r), h);
                    r.keysArray_1 = Su(r.keysArray_1, $);
                    var z = r, L = r.valuesArray_1;
                    z.valuesArray_1 = L == null ? null : Su(L, $), r.presenceArray_1 = ah(r.presenceArray_1, $);
                    var X = mh(jo, $);
                    X > Ja(r) && Oi(r, X);
                }
            }
            function kh(r) {
                var h = r.valuesArray_1;
                if (h != null)
                    return h;
                var $ = zu(as(r));
                return r.valuesArray_1 = $, $;
            }
            function Ro(r, h) { return h == null ? 0 : n(wn(h), -1640531527) >>> r.hashShift_1 | 0; }
            function zi(r, h) {
                for (var $ = 0, z = 0, L = r.valuesArray_1; $ < r.length_1;) {
                    var X = r.presenceArray_1[$];
                    X >= 0 && (r.keysArray_1[z] = r.keysArray_1[$], L != null && (L[z] = L[$]), h && (r.presenceArray_1[z] = X, r.hashArray_1[X] = z + 1 | 0), z = z + 1 | 0), $ = $ + 1 | 0;
                }
                Ou(r.keysArray_1, z, r.length_1), L == null || Ou(L, z, r.length_1), r.length_1 = z;
            }
            function Oi(r, h) {
                Za(r), r.length_1 > r._size_1 && zi(r, !1), r.hashArray_1 = new Int32Array(h), r.hashShift_1 = gh(jo, h);
                for (var $ = 0; $ < r.length_1;) {
                    var z = $;
                    if ($ = z + 1 | 0, !pi(r, z))
                        throw So("This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?");
                }
            }
            function pi(r, h) {
                for (var $ = Ro(r, r.keysArray_1[h]), z = r.maxProbeDistance_1;;) {
                    var L = r.hashArray_1[$];
                    if (L === 0)
                        return r.hashArray_1[$] = h + 1 | 0, r.presenceArray_1[h] = $, !0;
                    if (z = z - 1 | 0, z < 0)
                        return !1;
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ja(r) - 1 | 0);
                }
            }
            function Us(r, h) {
                for (var $ = Ro(r, h), z = r.maxProbeDistance_1;;) {
                    var L = r.hashArray_1[$];
                    if (L === 0)
                        return -1;
                    if (pr(r.keysArray_1[L - 1 | 0], h))
                        return L - 1 | 0;
                    if (z = z - 1 | 0, z < 0)
                        return -1;
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ja(r) - 1 | 0);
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
            function Pu(r, h) {
                r.checkIsMutable_h5js84_k$();
                e: for (;;)
                    for (var $ = Ro(r, h), z = ru(n(r.maxProbeDistance_1, 2), Ja(r) / 2 | 0), L = 0;;) {
                        var X = r.hashArray_1[$];
                        if (X === 0) {
                            if (r.length_1 >= as(r)) {
                                Wn(r, 1);
                                continue e;
                            }
                            var pe = r.length_1;
                            r.length_1 = pe + 1 | 0;
                            var je = pe;
                            return r.keysArray_1[je] = h, r.presenceArray_1[je] = $, r.hashArray_1[$] = je + 1 | 0, r._size_1 = r._size_1 + 1 | 0, Za(r), L > r.maxProbeDistance_1 && (r.maxProbeDistance_1 = L), je;
                        }
                        if (pr(r.keysArray_1[X - 1 | 0], h))
                            return -X | 0;
                        if (L = L + 1 | 0, L > z) {
                            Oi(r, n(Ja(r), 2));
                            continue e;
                        }
                        var Le = $;
                        $ = Le - 1 | 0, Le === 0 && ($ = Ja(r) - 1 | 0);
                    }
            }
            function is(r, h) { qu(r.keysArray_1, h); var $ = r.valuesArray_1; $ == null || qu($, h), hc(r, r.presenceArray_1[h]), r.presenceArray_1[h] = -1, r._size_1 = r._size_1 - 1 | 0, Za(r); }
            function hc(r, h) {
                for (var $ = h, z = h, L = 0;;) {
                    var X = $;
                    $ = X - 1 | 0, X === 0 && ($ = Ja(r) - 1 | 0);
                    var pe = r.hashArray_1[$];
                    if (L = L + 1 | 0, L > r.maxProbeDistance_1 || pe === 0)
                        return r.hashArray_1[z] = 0, ea;
                    var je = Ro(r, r.keysArray_1[pe - 1 | 0]);
                    ((je - $ | 0) & (Ja(r) - 1 | 0)) >= L && (r.hashArray_1[z] = pe, r.presenceArray_1[pe - 1 | 0] = z, z = $, L = 0);
                }
            }
            function wl(r, h) { return r._size_1 === h.get_size_woubt6_k$() && r.containsAllEntries_m9iqdx_k$(h.get_entries_p20ztl_k$()); }
            function Lu() { this.MAGIC_1 = -1640531527, this.INITIAL_CAPACITY_1 = 8, this.INITIAL_MAX_PROBE_DISTANCE_1 = 2, this.TOMBSTONE_1 = -1; }
            var jo;
            function Na(r) { this.map_1 = r, this.index_1 = 0, this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1, this.initNext_evzkid_k$(); }
            O(Na).initNext_evzkid_k$ = function () {
                for (; this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0;)
                    this.index_1 = this.index_1 + 1 | 0;
            }, O(Na).hasNext_bitz1p_k$ = function () { return this.index_1 < this.map_1.length_1; }, O(Na).remove_ldkf9o_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.lastIndex_1 === -1) {
                    var r = "Call next() before removing element from the iterator.";
                    throw So(Fn(r));
                }
                this.map_1.checkIsMutable_h5js84_k$(), is(this.map_1, this.lastIndex_1), this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1;
            }, O(Na).checkForComodification_o4dljl_k$ = function () {
                if (this.map_1.modCount_1 !== this.expectedModCount_1)
                    throw Q();
            };
            function $h(r) { Na.call(this, r); }
            O($h).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw un();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = this.map_1.keysArray_1[this.lastIndex_1];
                return this.initNext_evzkid_k$(), $;
            };
            function za(r) { Na.call(this, r); }
            O(za).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw un();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = Mn(this.map_1.valuesArray_1)[this.lastIndex_1];
                return this.initNext_evzkid_k$(), $;
            };
            function Co(r) { Na.call(this, r); }
            O(Co).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw un();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = new qi(this.map_1, this.lastIndex_1);
                return this.initNext_evzkid_k$(), $;
            }, O(Co).nextHashCode_b13whm_k$ = function () {
                if (this.index_1 >= this.map_1.length_1)
                    throw un();
                var r = this, h = this.index_1;
                this.index_1 = h + 1 | 0, r.lastIndex_1 = h;
                var $ = this.map_1.keysArray_1[this.lastIndex_1], z = $ == null ? null : wn($), L = z ?? 0, X = Mn(this.map_1.valuesArray_1)[this.lastIndex_1], pe = X == null ? null : wn(X), je = L ^ (pe ?? 0);
                return this.initNext_evzkid_k$(), je;
            }, O(Co).nextAppendString_konuli_k$ = function (r) {
                if (this.index_1 >= this.map_1.length_1)
                    throw un();
                var h = this, $ = this.index_1;
                this.index_1 = $ + 1 | 0, h.lastIndex_1 = $;
                var z = this.map_1.keysArray_1[this.lastIndex_1];
                pr(z, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(z), r.append_58al37_k$(61);
                var L = Mn(this.map_1.valuesArray_1)[this.lastIndex_1];
                pr(L, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(L), this.initNext_evzkid_k$();
            };
            function qi(r, h) { this.map_1 = r, this.index_1 = h, this.expectedModCount_1 = this.map_1.modCount_1; }
            O(qi).get_key_18j28a_k$ = function () { return vh(this), this.map_1.keysArray_1[this.index_1]; }, O(qi).get_value_j01efc_k$ = function () { return vh(this), Mn(this.map_1.valuesArray_1)[this.index_1]; }, O(qi).equals = function (r) { var h, $; return r != null && xt(r, Ea) ? $ = pr(r.get_key_18j28a_k$(), this.get_key_18j28a_k$()) : $ = !1, $ ? h = pr(r.get_value_j01efc_k$(), this.get_value_j01efc_k$()) : h = !1, h; }, O(qi).hashCode = function () { var r = this.get_key_18j28a_k$(), h = r == null ? null : wn(r), $ = h ?? 0, z = this.get_value_j01efc_k$(), L = z == null ? null : wn(z); return $ ^ (L ?? 0); }, O(qi).toString = function () { return nn(this.get_key_18j28a_k$()) + "=" + nn(this.get_value_j01efc_k$()); };
            function Cr(r, h, $, z, L, X) { this.keysArray_1 = r, this.valuesArray_1 = h, this.presenceArray_1 = $, this.hashArray_1 = z, this.maxProbeDistance_1 = L, this.length_1 = X, this.hashShift_1 = gh(jo, Ja(this)), this.modCount_1 = 0, this._size_1 = 0, this.isReadOnly_1 = !1; }
            O(Cr).get_size_woubt6_k$ = function () { return this._size_1; }, O(Cr).containsValue_yf2ykl_k$ = function (r) { return Si(this, r) >= 0; }, O(Cr).get_wei43m_k$ = function (r) { var h = Us(this, r); return h < 0 ? null : Mn(this.valuesArray_1)[h]; }, O(Cr).contains_vbgn2f_k$ = function (r) { return Us(this, r) >= 0; }, O(Cr).put_4fpzoq_k$ = function (r, h) {
                var $ = Pu(this, r), z = kh(this);
                if ($ < 0) {
                    var L = z[(-$ | 0) - 1 | 0];
                    return z[(-$ | 0) - 1 | 0] = h, L;
                }
                else
                    return z[$] = h, null;
            }, O(Cr).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_h5js84_k$();
                var h = Us(this, r);
                if (h < 0)
                    return null;
                var $ = Mn(this.valuesArray_1)[h];
                return is(this, h), $;
            }, O(Cr).equals = function (r) {
                var h;
                if (r === this)
                    h = !0;
                else {
                    var $;
                    r != null && xt(r, Ma) ? $ = wl(this, r) : $ = !1, h = $;
                }
                return h;
            }, O(Cr).hashCode = function () {
                for (var r = 0, h = this.entriesIterator_or017i_k$(); h.hasNext_bitz1p_k$();)
                    r = r + h.nextHashCode_b13whm_k$() | 0;
                return r;
            }, O(Cr).toString = function () {
                var r = Me(2 + n(this._size_1, 3) | 0);
                r.append_22ad7x_k$("{");
                for (var h = 0, $ = this.entriesIterator_or017i_k$(); $.hasNext_bitz1p_k$();)
                    h > 0 && r.append_22ad7x_k$(", "), $.nextAppendString_konuli_k$(r), h = h + 1 | 0;
                return r.append_22ad7x_k$("}"), r.toString();
            }, O(Cr).checkIsMutable_h5js84_k$ = function () {
                if (this.isReadOnly_1)
                    throw ga();
            }, O(Cr).removeKey_ijmwbh_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Us(this, r); return h < 0 ? !1 : (is(this, h), !0); }, O(Cr).containsEntry_jg6xfi_k$ = function (r) { var h = Us(this, r.get_key_18j28a_k$()); return h < 0 ? !1 : pr(Mn(this.valuesArray_1)[h], r.get_value_j01efc_k$()); }, O(Cr).containsOtherEntry_yvdc55_k$ = function (r) { return this.containsEntry_jg6xfi_k$(xt(r, Ea) ? r : Zr()); }, O(Cr).removeEntry_dxtz15_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Us(this, r.get_key_18j28a_k$()); return h < 0 || !pr(Mn(this.valuesArray_1)[h], r.get_value_j01efc_k$()) ? !1 : (is(this, h), !0); }, O(Cr).removeValue_ccp5hc_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var h = Si(this, r); return h < 0 ? !1 : (is(this, h), !0); }, O(Cr).keysIterator_mjslfm_k$ = function () { return new $h(this); }, O(Cr).valuesIterator_3ptos0_k$ = function () { return new za(this); }, O(Cr).entriesIterator_or017i_k$ = function () { return new Co(this); };
            function Du() { }
            function Ws(r) { return ji(r), ss.call(r), r; }
            function xh() { return Ws(Jt(O(ss))); }
            function uc(r, h) { return ch(r, h), ss.call(h), h; }
            function Bu(r) { return uc(r, Jt(O(ss))); }
            O(ss).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function ss() { }
            function Hu(r) { return dh(r), ma.call(r), r; }
            function No() { return Hu(Jt(O(ma))); }
            function fc(r, h) { return Ao(r, h), ma.call(h), h; }
            function Ks(r) { return fc(r, Jt(O(ma))); }
            function Fi(r, h, $) { return _h(r, h, $), ma.call($), $; }
            function Yu(r, h) { return Fi(r, 1, h), h; }
            function Gu(r) { return Yu(r, Jt(O(ma))); }
            O(ma).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function ma() { }
            function Js() { }
            function bh(r) { return ra(r), os.call(r), r; }
            function ga() { var r = bh(Jt(O(os))); return er(r, ga), r; }
            function Xu(r, h) { return va(r, h), os.call(h), h; }
            function Ih(r) { var h = Xu(r, Jt(O(os))); return er(h, Ih), h; }
            function os() { er(this, os); }
            function zo(r) { return ra(r), ls.call(r), r; }
            function Oo() { var r = zo(Jt(O(ls))); return er(r, Oo), r; }
            function cc(r, h) { return va(r, h), ls.call(h), h; }
            function So(r) { var h = cc(r, Jt(O(ls))); return er(h, So), h; }
            function ls() { er(this, ls); }
            function qo(r) { return ra(r), hs.call(r), r; }
            function ur() { var r = qo(Jt(O(hs))); return er(r, ur), r; }
            function Uu(r, h) { return va(r, h), hs.call(h), h; }
            function sn(r) { var h = Uu(r, Jt(O(hs))); return er(h, sn), h; }
            function hs() { er(this, hs); }
            function ra(r) { return Ju(r), Rn.call(r), r; }
            function Wu() { var r = ra(Jt(O(Rn))); return er(r, Wu), r; }
            function va(r, h) { return us(r, h), Rn.call(h), h; }
            function Ku(r) { var h = va(r, Jt(O(Rn))); return er(h, Ku), h; }
            function Rn() { er(this, Rn); }
            function Ju(r) { return Ki(r), fs.call(r), r; }
            function Zu() { var r = Ju(Jt(O(fs))); return er(r, Zu), r; }
            function us(r, h) { return Ki(h, r), fs.call(h), h; }
            function Qu(r) { var h = us(r, Jt(O(fs))); return er(h, Qu), h; }
            function fs() { er(this, fs); }
            function Zs(r) { return ra(r), w.call(r), r; }
            function un() { var r = Zs(Jt(O(w))); return er(r, un), r; }
            function f(r, h) { return va(r, h), w.call(h), h; }
            function m(r) { var h = f(r, Jt(O(w))); return er(h, m), h; }
            function w() { er(this, w); }
            function x(r) { return ra(r), S.call(r), r; }
            function I() { var r = x(Jt(O(S))); return er(r, I), r; }
            function R(r, h) { return va(r, h), S.call(h), h; }
            function C(r) { var h = R(r, Jt(O(S))); return er(h, C), h; }
            function S() { er(this, S); }
            function T(r) { return ra(r), G.call(r), r; }
            function D() { var r = T(Jt(O(G))); return er(r, D), r; }
            function U(r, h) { return va(r, h), G.call(h), h; }
            function Y(r) { var h = U(r, Jt(O(G))); return er(h, Y), h; }
            function G() { er(this, G); }
            function H(r) { return ra(r), ee.call(r), r; }
            function Q() { var r = H(Jt(O(ee))); return er(r, Q), r; }
            function V(r, h) { return va(r, h), ee.call(h), h; }
            function te(r) { var h = V(r, Jt(O(ee))); return er(h, te), h; }
            function ee() { er(this, ee); }
            function Z(r) { return ra(r), se.call(r), r; }
            function re() { var r = Z(Jt(O(se))); return er(r, re), r; }
            function se() { er(this, se); }
            function fe(r) { return ra(r), le.call(r), r; }
            function ie() { var r = fe(Jt(O(le))); return er(r, ie), r; }
            function le() { er(this, le); }
            function de(r) { return ra(r), ye.call(r), r; }
            function ce() { var r = de(Jt(O(ye))); return er(r, ce), r; }
            function ye() { er(this, ye); }
            function ve(r, h) {
                for (var $ = r.length, z = h.length, L = 0, X = h; L < $ && L < z;) {
                    var pe = L, je = L;
                    L = je + 1 | 0, X[pe] = r[je];
                }
                return h;
            }
            function $e(r, h, $) {
                var z = r.slice(0, h);
                r.$type$ !== void 0 && (z.$type$ = r.$type$);
                var L = r.length;
                if (h > L)
                    for (z.length = h; L < h;) {
                        var X = L;
                        L = X + 1 | 0, z[X] = $;
                    }
                return z;
            }
            function xe(r) {
                if (r % .5 !== 0)
                    return Math.round(r);
                var h = Math.floor(r), $;
                return h % 2 === 0 ? $ = h : $ = Math.ceil(r), $;
            }
            function Ie(r, h, $) { Ee.call(this), this.jClass_1 = r, this.givenSimpleName_1 = h, this.isInstanceFunction_1 = $; }
            O(Ie).get_jClass_i6cf5d_k$ = function () { return this.jClass_1; }, O(Ie).equals = function (r) { return r instanceof Ie ? O(Ee).equals.call(this, r) && this.givenSimpleName_1 === r.givenSimpleName_1 : !1; }, O(Ie).get_simpleName_r6f8py_k$ = function () { return this.givenSimpleName_1; };
            function Ee() { }
            O(Ee).equals = function (r) { var h; return r instanceof Ce ? h = !1 : r instanceof Ee ? h = pr(this.get_jClass_i6cf5d_k$(), r.get_jClass_i6cf5d_k$()) : h = !1, h; }, O(Ee).hashCode = function () { var r = this.get_simpleName_r6f8py_k$(), h = r == null ? null : wu(r); return h ?? 0; }, O(Ee).toString = function () { return "class " + this.get_simpleName_r6f8py_k$(); };
            function Ce() { }
            function Se(r, h) { return ze(h), h; }
            function Me(r) { return Se(r, Jt(O(Be))); }
            function ze(r) { return Be.call(r, ""), r; }
            function Ne() { return ze(Jt(O(Be))); }
            function Be(r) { this.string_1 = r; }
            O(Be).append_58al37_k$ = function (r) { return this.string_1 = this.string_1 + Ll(r), this; }, O(Be).append_jgojdo_k$ = function (r) { return this.string_1 = this.string_1 + nn(r), this; }, O(Be).append_t8pm91_k$ = function (r) { return this.string_1 = this.string_1 + nn(r), this; }, O(Be).append_22ad7x_k$ = function (r) { var h = this, $ = this.string_1; return h.string_1 = $ + (r ?? "null"), this; }, O(Be).toString = function () { return this.string_1; };
            function Ye(r) { return function (h) { return h === r ? "(this Collection)" : nn(h); }; }
            function Fe() { }
            O(Fe).contains_aljjnj_k$ = function (r) {
                var h;
                e: {
                    var $;
                    if (xt(this, wr) ? $ = this.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !1;
                        break e;
                    }
                    for (var z = this.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var L = z.next_20eer_k$();
                        if (pr(L, r)) {
                            h = !0;
                            break e;
                        }
                    }
                    h = !1;
                }
                return h;
            }, O(Fe).containsAll_bwkf3g_k$ = function (r) {
                var h;
                e: {
                    var $;
                    if (xt(r, wr) ? $ = r.isEmpty_y1axqb_k$() : $ = !1, $) {
                        h = !0;
                        break e;
                    }
                    for (var z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var L = z.next_20eer_k$();
                        if (!this.contains_aljjnj_k$(L)) {
                            h = !1;
                            break e;
                        }
                    }
                    h = !0;
                }
                return h;
            }, O(Fe).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, O(Fe).toString = function () { return me(this, ", ", "[", "]", be, be, Ye(this)); }, O(Fe).toArray = function () { return lh(this); };
            function Xe(r) { return r.state_1 = 3, r.computeNext_o8do8q_k$(), r.state_1 === 1; }
            function Pe() { this.state_1 = 0, this.nextValue_1 = null; }
            O(Pe).hasNext_bitz1p_k$ = function () {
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
            }, O(Pe).next_20eer_k$ = function () {
                if (this.state_1 === 1)
                    return this.state_1 = 0, this.nextValue_1;
                if (this.state_1 === 2 || !Xe(this))
                    throw un();
                return this.state_1 = 0, this.nextValue_1;
            }, O(Pe).setNext_vbbbu2_k$ = function (r) { this.nextValue_1 = r, this.state_1 = 1; }, O(Pe).done_wskjm6_k$ = function () { this.state_1 = 2; };
            function He(r) { this.$this_1 = r, this.index_1 = 0; }
            O(He).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, O(He).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw un();
                var r = this.index_1;
                return this.index_1 = r + 1 | 0, this.$this_1.get_c1px32_k$(r);
            };
            function ut(r, h) { this.$this_2 = r, He.call(this, r), Ge.checkPositionIndex_w4k0on_k$(h, this.$this_2.get_size_woubt6_k$()), this.index_1 = h; }
            O(ut).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, O(ut).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw un();
                return this.index_1 = this.index_1 - 1 | 0, this.$this_2.get_c1px32_k$(this.index_1);
            };
            function We() { this.maxArraySize_1 = 2147483639; }
            O(We).checkElementIndex_s0yg86_k$ = function (r, h) {
                if (r < 0 || r >= h)
                    throw C("index: " + r + ", size: " + h);
            }, O(We).checkPositionIndex_w4k0on_k$ = function (r, h) {
                if (r < 0 || r > h)
                    throw C("index: " + r + ", size: " + h);
            }, O(We).checkRangeIndexes_mmy49x_k$ = function (r, h, $) {
                if (r < 0 || h > $)
                    throw C("fromIndex: " + r + ", toIndex: " + h + ", size: " + $);
                if (r > h)
                    throw sn("fromIndex: " + r + " > toIndex: " + h);
            }, O(We).newCapacity_k5ozfy_k$ = function (r, h) { var $ = r + (r >> 1) | 0; return ($ - h | 0) < 0 && ($ = h), ($ - 2147483639 | 0) > 0 && ($ = h > 2147483639 ? 2147483647 : 2147483639), $; }, O(We).orderedHashCode_srkix_k$ = function (r) {
                for (var h = 1, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$(), L = n(31, h), X = z == null ? null : wn(z);
                    h = L + (X ?? 0) | 0;
                }
                return h;
            }, O(We).orderedEquals_jt170c_k$ = function (r, h) {
                if (r.get_size_woubt6_k$() !== h.get_size_woubt6_k$())
                    return !1;
                for (var $ = h.iterator_jk1svi_k$(), z = r.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$(), X = $.next_20eer_k$();
                    if (!pr(L, X))
                        return !1;
                }
                return !0;
            };
            var Ge;
            function Te() { Fe.call(this); }
            O(Te).iterator_jk1svi_k$ = function () { return new He(this); }, O(Te).indexOf_si1fv9_k$ = function (r) {
                var h;
                e: {
                    for (var $ = 0, z = this.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var L = z.next_20eer_k$();
                        if (pr(L, r)) {
                            h = $;
                            break e;
                        }
                        $ = $ + 1 | 0;
                    }
                    h = -1;
                }
                return h;
            }, O(Te).listIterator_70e65o_k$ = function (r) { return new ut(this, r); }, O(Te).equals = function (r) { return r === this ? !0 : r != null && xt(r, En) ? Ge.orderedEquals_jt170c_k$(this, r) : !1; }, O(Te).hashCode = function () { return Ge.orderedHashCode_srkix_k$(this); };
            function Ve(r) { this.$entryIterator_1 = r; }
            O(Ve).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, O(Ve).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); };
            function et(r) { this.$entryIterator_1 = r; }
            O(et).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, O(et).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); };
            function pt(r, h) { return st(r, h.get_key_18j28a_k$()) + "=" + st(r, h.get_value_j01efc_k$()); }
            function st(r, h) { return h === r ? "(this Map)" : nn(h); }
            function ot(r, h) {
                var $ = r.get_entries_p20ztl_k$(), z;
                e: {
                    for (var L = $.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                        var X = L.next_20eer_k$();
                        if (pr(X.get_key_18j28a_k$(), h)) {
                            z = X;
                            break e;
                        }
                    }
                    z = null;
                }
                return z;
            }
            function it() { }
            function tt(r) { this.this$0__1 = r, lt.call(this); }
            O(tt).contains_vbgn2f_k$ = function (r) { return this.this$0__1.containsKey_aw81wo_k$(r); }, O(tt).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, O(tt).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new Ve(r); }, O(tt).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function nt(r) { return function (h) { return pt(r, h); }; }
            function Ue(r) { this.this$0__1 = r, Fe.call(this); }
            O(Ue).contains_m22g8e_k$ = function (r) { return this.this$0__1.containsValue_yf2ykl_k$(r); }, O(Ue).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, O(Ue).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new et(r); }, O(Ue).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function rt() { this._keys_1 = null, this._values_1 = null; }
            O(rt).containsKey_aw81wo_k$ = function (r) { return ot(this, r) != null; }, O(rt).containsValue_yf2ykl_k$ = function (r) {
                var h = this.get_entries_p20ztl_k$(), $;
                e: {
                    var z;
                    if (xt(h, wr) ? z = h.isEmpty_y1axqb_k$() : z = !1, z) {
                        $ = !1;
                        break e;
                    }
                    for (var L = h.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                        var X = L.next_20eer_k$();
                        if (pr(X.get_value_j01efc_k$(), r)) {
                            $ = !0;
                            break e;
                        }
                    }
                    $ = !1;
                }
                return $;
            }, O(rt).containsEntry_50dpfo_k$ = function (r) {
                if (!(r != null && xt(r, Ea)))
                    return !1;
                var h = r.get_key_18j28a_k$(), $ = r.get_value_j01efc_k$(), z = (xt(this, Ma) ? this : Zr()).get_wei43m_k$(h);
                if (!pr($, z))
                    return !1;
                var L;
                return z == null ? L = !(xt(this, Ma) ? this : Zr()).containsKey_aw81wo_k$(h) : L = !1, !L;
            }, O(rt).equals = function (r) {
                if (r === this)
                    return !0;
                if (!(r != null && xt(r, Ma)) || this.get_size_woubt6_k$() !== r.get_size_woubt6_k$())
                    return !1;
                var h = r.get_entries_p20ztl_k$(), $;
                e: {
                    var z;
                    if (xt(h, wr) ? z = h.isEmpty_y1axqb_k$() : z = !1, z) {
                        $ = !0;
                        break e;
                    }
                    for (var L = h.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                        var X = L.next_20eer_k$();
                        if (!this.containsEntry_50dpfo_k$(X)) {
                            $ = !1;
                            break e;
                        }
                    }
                    $ = !0;
                }
                return $;
            }, O(rt).get_wei43m_k$ = function (r) { var h = ot(this, r); return h == null ? null : h.get_value_j01efc_k$(); }, O(rt).hashCode = function () { return wn(this.get_entries_p20ztl_k$()); }, O(rt).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, O(rt).get_size_woubt6_k$ = function () { return this.get_entries_p20ztl_k$().get_size_woubt6_k$(); }, O(rt).get_keys_wop4xp_k$ = function () {
                if (this._keys_1 == null) {
                    var r = this;
                    r._keys_1 = new tt(this);
                }
                return Mn(this._keys_1);
            }, O(rt).toString = function () { var r = this.get_entries_p20ztl_k$(); return me(r, ", ", "{", "}", be, be, nt(this)); }, O(rt).get_values_ksazhn_k$ = function () {
                if (this._values_1 == null) {
                    var r = this;
                    r._values_1 = new Ue(this);
                }
                return Mn(this._values_1);
            };
            function ct() { }
            O(ct).unorderedHashCode_8c2ypq_k$ = function (r) {
                for (var h = 0, $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$(), L = h, X = z == null ? null : wn(z);
                    h = L + (X ?? 0) | 0;
                }
                return h;
            }, O(ct).setEquals_mjzluv_k$ = function (r, h) { return r.get_size_woubt6_k$() !== h.get_size_woubt6_k$() ? !1 : r.containsAll_bwkf3g_k$(h); };
            var vt;
            function lt() { Fe.call(this); }
            O(lt).equals = function (r) { return r === this ? !0 : r != null && xt(r, ua) ? vt.setEquals_mjzluv_k$(this, r) : !1; }, O(lt).hashCode = function () { return vt.unorderedHashCode_8c2ypq_k$(this); };
            function wt(r) { return ta.call(r), ht.call(r), r.elementData_1 = Ht().emptyElementData_1, r; }
            function Mt() { return wt(Jt(O(ht))); }
            function yt(r, h) {
                if (h < 0)
                    throw So("Deque is too big.");
                if (h <= r.elementData_1.length)
                    return ea;
                if (r.elementData_1 === Ht().emptyElementData_1) {
                    var $ = r, z = Ia(h, 10);
                    return $.elementData_1 = Array(z), ea;
                }
                var L = Ge.newCapacity_k5ozfy_k$(r.elementData_1.length, h);
                bt(r, L);
            }
            function bt(r, h) { var $ = Array(h), z = r.elementData_1, L = r.head_1, X = r.elementData_1.length; hr(z, $, 0, L, X); var pe = r.elementData_1, je = r.elementData_1.length - r.head_1 | 0, Le = r.head_1; hr(pe, $, je, 0, Le), r.head_1 = 0, r.elementData_1 = $; }
            function ft(r, h) { return h >= r.elementData_1.length ? h - r.elementData_1.length | 0 : h; }
            function Tt(r, h) { return h < 0 ? h + r.elementData_1.length | 0 : h; }
            function At(r, h) { return h === N(r.elementData_1) ? 0 : h + 1 | 0; }
            function jt(r, h) { return h === 0 ? N(r.elementData_1) : h - 1 | 0; }
            function It(r, h, $) {
                var z = $.iterator_jk1svi_k$(), L = h, X = r.elementData_1.length;
                if (L < X)
                    e: do {
                        var pe = L;
                        if (L = L + 1 | 0, !z.hasNext_bitz1p_k$())
                            break e;
                        r.elementData_1[pe] = z.next_20eer_k$();
                    } while (L < X);
                var je = 0, Le = r.head_1;
                if (je < Le)
                    e: do {
                        var Je = je;
                        if (je = je + 1 | 0, !z.hasNext_bitz1p_k$())
                            break e;
                        r.elementData_1[Je] = z.next_20eer_k$();
                    } while (je < Le);
                r.size_1 = r.size_1 + $.get_size_woubt6_k$() | 0;
            }
            function Ct(r, h, $) { h < $ ? bo(r.elementData_1, null, h, $) : (bo(r.elementData_1, null, h, r.elementData_1.length), bo(r.elementData_1, null, 0, $)); }
            function zt(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Xt() { Bt = this; var r = this; r.emptyElementData_1 = [], this.defaultMinCapacity_1 = 10; }
            var Bt;
            function Ht() { return Bt == null && new Xt, Bt; }
            O(ht).get_size_woubt6_k$ = function () { return this.size_1; }, O(ht).isEmpty_y1axqb_k$ = function () { return this.size_1 === 0; }, O(ht).addFirst_7io6zl_k$ = function (r) { zt(this), yt(this, this.size_1 + 1 | 0), this.head_1 = jt(this, this.head_1), this.elementData_1[this.head_1] = r, this.size_1 = this.size_1 + 1 | 0; }, O(ht).addLast_gaaijb_k$ = function (r) { zt(this), yt(this, this.size_1 + 1 | 0); var h = this.elementData_1, $ = this.size_1; h[ft(this, this.head_1 + $ | 0)] = r, this.size_1 = this.size_1 + 1 | 0; }, O(ht).removeFirst_58pi0k_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw m("ArrayDeque is empty.");
                zt(this);
                var r = this.head_1, h = this.elementData_1[r];
                return this.elementData_1[this.head_1] = null, this.head_1 = At(this, this.head_1), this.size_1 = this.size_1 - 1 | 0, h;
            }, O(ht).removeLast_i5wx8a_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw m("ArrayDeque is empty.");
                zt(this);
                var r = Ot(this), h = ft(this, this.head_1 + r | 0), $ = this.elementData_1[h];
                return this.elementData_1[h] = null, this.size_1 = this.size_1 - 1 | 0, $;
            }, O(ht).add_utx5q5_k$ = function (r) { return this.addLast_gaaijb_k$(r), !0; }, O(ht).add_dl6gt3_k$ = function (r, h) {
                if (Ge.checkPositionIndex_w4k0on_k$(r, this.size_1), r === this.size_1)
                    return this.addLast_gaaijb_k$(h), ea;
                if (r === 0)
                    return this.addFirst_7io6zl_k$(h), ea;
                zt(this), yt(this, this.size_1 + 1 | 0);
                var $ = ft(this, this.head_1 + r | 0);
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var z = jt(this, $), L = jt(this, this.head_1);
                    if (z >= this.head_1) {
                        this.elementData_1[L] = this.elementData_1[this.head_1];
                        var X = this.elementData_1, pe = this.elementData_1, je = this.head_1, Le = this.head_1 + 1 | 0, Je = z + 1 | 0;
                        hr(X, pe, je, Le, Je);
                    }
                    else {
                        var dt = this.elementData_1, kt = this.elementData_1, at = this.head_1 - 1 | 0, Ut = this.head_1, cn = this.elementData_1.length;
                        hr(dt, kt, at, Ut, cn), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var qa = this.elementData_1, Bn = this.elementData_1, Fa = z + 1 | 0;
                        hr(qa, Bn, 0, 1, Fa);
                    }
                    this.elementData_1[z] = h, this.head_1 = L;
                }
                else {
                    var Pi = this.size_1, Hn = ft(this, this.head_1 + Pi | 0);
                    if ($ < Hn) {
                        var Ta = this.elementData_1, ei = this.elementData_1, ti = $ + 1 | 0;
                        hr(Ta, ei, ti, $, Hn);
                    }
                    else {
                        var Pa = this.elementData_1, Li = this.elementData_1;
                        hr(Pa, Li, 1, 0, Hn), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var ds = this.elementData_1, gi = this.elementData_1, La = $ + 1 | 0, vi = this.elementData_1.length - 1 | 0;
                        hr(ds, gi, La, $, vi);
                    }
                    this.elementData_1[$] = h;
                }
                this.size_1 = this.size_1 + 1 | 0;
            }, O(ht).addAll_h3ej1q_k$ = function (r) {
                if (r.isEmpty_y1axqb_k$())
                    return !1;
                zt(this), yt(this, this.size_1 + r.get_size_woubt6_k$() | 0);
                var h = this.size_1, $ = ft(this, this.head_1 + h | 0);
                return It(this, $, r), !0;
            }, O(ht).addAll_h0epyi_k$ = function (r, h) {
                if (Ge.checkPositionIndex_w4k0on_k$(r, this.size_1), h.isEmpty_y1axqb_k$())
                    return !1;
                if (r === this.size_1)
                    return this.addAll_h3ej1q_k$(h);
                zt(this), yt(this, this.size_1 + h.get_size_woubt6_k$() | 0);
                var $ = this.size_1, z = ft(this, this.head_1 + $ | 0), L = ft(this, this.head_1 + r | 0), X = h.get_size_woubt6_k$();
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var pe = this.head_1 - X | 0;
                    if (L >= this.head_1)
                        if (pe >= 0) {
                            var je = this.elementData_1, Le = this.elementData_1, Je = pe, dt = this.head_1;
                            hr(je, Le, Je, dt, L);
                        }
                        else {
                            pe = pe + this.elementData_1.length | 0;
                            var kt = L - this.head_1 | 0, at = this.elementData_1.length - pe | 0;
                            if (at >= kt) {
                                var Ut = this.elementData_1, cn = this.elementData_1, qa = pe, Bn = this.head_1;
                                hr(Ut, cn, qa, Bn, L);
                            }
                            else {
                                var Fa = this.elementData_1, Pi = this.elementData_1, Hn = pe, Ta = this.head_1, ei = this.head_1 + at | 0;
                                hr(Fa, Pi, Hn, Ta, ei);
                                var ti = this.elementData_1, Pa = this.elementData_1, Li = this.head_1 + at | 0;
                                hr(ti, Pa, 0, Li, L);
                            }
                        }
                    else {
                        var ds = this.elementData_1, gi = this.elementData_1, La = pe, vi = this.head_1, Fo = this.elementData_1.length;
                        if (hr(ds, gi, La, vi, Fo), X >= L) {
                            var eo = this.elementData_1, To = this.elementData_1, Po = this.elementData_1.length - X | 0;
                            hr(eo, To, Po, 0, L);
                        }
                        else {
                            var Di = this.elementData_1, to = this.elementData_1, _s = this.elementData_1.length - X | 0;
                            hr(Di, to, _s, 0, X);
                            var Lo = this.elementData_1, yl = this.elementData_1;
                            hr(Lo, yl, 0, X, L);
                        }
                    }
                    this.head_1 = pe, It(this, Tt(this, L - X | 0), h);
                }
                else {
                    var wi = L + X | 0;
                    if (L < z)
                        if ((z + X | 0) <= this.elementData_1.length) {
                            var Bi = this.elementData_1, ps = this.elementData_1;
                            hr(Bi, ps, wi, L, z);
                        }
                        else if (wi >= this.elementData_1.length) {
                            var yi = this.elementData_1, ro = this.elementData_1, Do = wi - this.elementData_1.length | 0;
                            hr(yi, ro, Do, L, z);
                        }
                        else {
                            var Bo = (z + X | 0) - this.elementData_1.length | 0, Ho = this.elementData_1, kl = this.elementData_1, Da = z - Bo | 0;
                            hr(Ho, kl, 0, Da, z);
                            var Yo = this.elementData_1, no = this.elementData_1, Eh = z - Bo | 0;
                            hr(Yo, no, wi, L, Eh);
                        }
                    else {
                        var Mh = this.elementData_1, $l = this.elementData_1;
                        if (hr(Mh, $l, X, 0, z), wi >= this.elementData_1.length) {
                            var ao = this.elementData_1, io = this.elementData_1, so = wi - this.elementData_1.length | 0, oo = this.elementData_1.length;
                            hr(ao, io, so, L, oo);
                        }
                        else {
                            var ms = this.elementData_1, lo = this.elementData_1, xl = this.elementData_1.length - X | 0, bl = this.elementData_1.length;
                            hr(ms, lo, 0, xl, bl);
                            var Il = this.elementData_1, dc = this.elementData_1, Vu = this.elementData_1.length - X | 0;
                            hr(Il, dc, wi, L, Vu);
                        }
                    }
                    It(this, L, h);
                }
                return !0;
            }, O(ht).get_c1px32_k$ = function (r) { Ge.checkElementIndex_s0yg86_k$(r, this.size_1); var h = ft(this, this.head_1 + r | 0); return this.elementData_1[h]; }, O(ht).set_82063s_k$ = function (r, h) { Ge.checkElementIndex_s0yg86_k$(r, this.size_1); var $ = ft(this, this.head_1 + r | 0), z = this.elementData_1[$]; return this.elementData_1[$] = h, z; }, O(ht).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) !== -1; }, O(ht).indexOf_si1fv9_k$ = function (r) {
                var h = this.size_1, $ = ft(this, this.head_1 + h | 0);
                if (this.head_1 < $) {
                    var z = this.head_1;
                    if (z < $)
                        do {
                            var L = z;
                            if (z = z + 1 | 0, pr(r, this.elementData_1[L]))
                                return L - this.head_1 | 0;
                        } while (z < $);
                }
                else {
                    var X;
                    if (this.isEmpty_y1axqb_k$() ? X = !1 : X = this.head_1 >= $, X) {
                        var pe = this.head_1, je = this.elementData_1.length;
                        if (pe < je)
                            do {
                                var Le = pe;
                                if (pe = pe + 1 | 0, pr(r, this.elementData_1[Le]))
                                    return Le - this.head_1 | 0;
                            } while (pe < je);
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
            }, O(ht).remove_cedx0m_k$ = function (r) { var h = this.indexOf_si1fv9_k$(r); return h === -1 ? !1 : (this.removeAt_6niowx_k$(h), !0); }, O(ht).removeAt_6niowx_k$ = function (r) {
                if (Ge.checkElementIndex_s0yg86_k$(r, this.size_1), r === Ot(this))
                    return this.removeLast_i5wx8a_k$();
                if (r === 0)
                    return this.removeFirst_58pi0k_k$();
                zt(this);
                var h = ft(this, this.head_1 + r | 0), $ = this.elementData_1[h];
                if (r < this.size_1 >> 1) {
                    if (h >= this.head_1) {
                        var z = this.elementData_1, L = this.elementData_1, X = this.head_1 + 1 | 0, pe = this.head_1;
                        hr(z, L, X, pe, h);
                    }
                    else {
                        var je = this.elementData_1, Le = this.elementData_1;
                        hr(je, Le, 1, 0, h), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var Je = this.elementData_1, dt = this.elementData_1, kt = this.head_1 + 1 | 0, at = this.head_1, Ut = this.elementData_1.length - 1 | 0;
                        hr(Je, dt, kt, at, Ut);
                    }
                    this.elementData_1[this.head_1] = null, this.head_1 = At(this, this.head_1);
                }
                else {
                    var cn = Ot(this), qa = ft(this, this.head_1 + cn | 0);
                    if (h <= qa) {
                        var Bn = this.elementData_1, Fa = this.elementData_1, Pi = h + 1 | 0, Hn = qa + 1 | 0;
                        hr(Bn, Fa, h, Pi, Hn);
                    }
                    else {
                        var Ta = this.elementData_1, ei = this.elementData_1, ti = h + 1 | 0, Pa = this.elementData_1.length;
                        hr(Ta, ei, h, ti, Pa), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var Li = this.elementData_1, ds = this.elementData_1, gi = qa + 1 | 0;
                        hr(Li, ds, 0, 1, gi);
                    }
                    this.elementData_1[qa] = null;
                }
                return this.size_1 = this.size_1 - 1 | 0, $;
            }, O(ht).clear_j9egeb_k$ = function () {
                if (!this.isEmpty_y1axqb_k$()) {
                    zt(this);
                    var r = this.size_1, h = ft(this, this.head_1 + r | 0);
                    Ct(this, this.head_1, h);
                }
                this.head_1 = 0, this.size_1 = 0;
            }, O(ht).toArray_6cwqme_k$ = function (r) {
                var h = r.length >= this.size_1 ? r : oc(r, this.size_1), $ = Ts(h) ? h : Zr(), z = this.size_1, L = ft(this, this.head_1 + z | 0);
                if (this.head_1 < L) {
                    var X = this.elementData_1, pe = this.head_1;
                    hr(X, $, 0, pe, L);
                }
                else if (!this.isEmpty_y1axqb_k$()) {
                    var je = this.elementData_1, Le = this.head_1, Je = this.elementData_1.length;
                    hr(je, $, 0, Le, Je);
                    var dt = this.elementData_1, kt = this.elementData_1.length - this.head_1 | 0;
                    hr(dt, $, kt, 0, L);
                }
                var at = sc(this.size_1, $);
                return Ts(at) ? at : Zr();
            }, O(ht).toArray_jjyjqa_k$ = function () { var r = this.size_1, h = Array(r); return this.toArray_6cwqme_k$(h); }, O(ht).toArray = function () { return this.toArray_jjyjqa_k$(); };
            function ht() { Ht(), this.head_1 = 0, this.size_1 = 0; }
            function Vt(r) {
                if (r.isEmpty_y1axqb_k$())
                    return [];
                for (var h = r.get_size_woubt6_k$(), $ = Array(h), z = r.iterator_jk1svi_k$(), L = 0; z.hasNext_bitz1p_k$();) {
                    var X = L;
                    L = X + 1 | 0, $[X] = z.next_20eer_k$();
                }
                return $;
            }
            function Yt(r) { return r.length > 0 ? Ps(r) : Qt(); }
            function Qt() { return Ft(); }
            function Ot(r) { return r.get_size_woubt6_k$() - 1 | 0; }
            function mr(r) { return qs(0, r.get_size_woubt6_k$() - 1 | 0); }
            function Et() { fr = this, this.serialVersionUID_1 = new qt(-1478467534, -1720727600); }
            O(Et).equals = function (r) { var h; return r != null && xt(r, En) ? h = r.isEmpty_y1axqb_k$() : h = !1, h; }, O(Et).hashCode = function () { return 1; }, O(Et).toString = function () { return "[]"; }, O(Et).get_size_woubt6_k$ = function () { return 0; }, O(Et).isEmpty_y1axqb_k$ = function () { return !0; }, O(Et).contains_a7ux40_k$ = function (r) { return !1; }, O(Et).contains_aljjnj_k$ = function (r) { return !1; }, O(Et).get_c1px32_k$ = function (r) { throw C("Empty list doesn't contain element at index " + r + "."); }, O(Et).indexOf_31ms1i_k$ = function (r) { return -1; }, O(Et).indexOf_si1fv9_k$ = function (r) { return -1; }, O(Et).iterator_jk1svi_k$ = function () { return gr; }, O(Et).listIterator_70e65o_k$ = function (r) {
                if (r !== 0)
                    throw C("Index: " + r);
                return gr;
            };
            var fr;
            function Ft() { return fr == null && new Et, fr; }
            function Gt() { }
            O(Gt).hasNext_bitz1p_k$ = function () { return !1; }, O(Gt).hasPrevious_qh0629_k$ = function () { return !1; }, O(Gt).next_20eer_k$ = function () { throw un(); }, O(Gt).previous_l2dfd5_k$ = function () { throw un(); };
            var gr;
            function ir(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return Qt();
                    case 1: return Zi(r.get_c1px32_k$(0));
                    default: return r;
                }
            }
            function sr() { throw Y("Count overflow has happened."); }
            function vr() { throw Y("Index overflow has happened."); }
            function rr(r, h) { this.index_1 = r, this.value_1 = h; }
            O(rr).component1_7eebsc_k$ = function () { return this.index_1; }, O(rr).component2_7eebsb_k$ = function () { return this.value_1; }, O(rr).toString = function () { return "IndexedValue(index=" + this.index_1 + ", value=" + nn(this.value_1) + ")"; }, O(rr).hashCode = function () { var r = this.index_1; return r = n(r, 31) + (this.value_1 == null ? 0 : wn(this.value_1)) | 0, r; }, O(rr).equals = function (r) { return this === r ? !0 : !(!(r instanceof rr) || this.index_1 !== r.index_1 || !pr(this.value_1, r.value_1)); };
            function br(r) {
                for (var h = Vi(), $ = r.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    var z = $.next_20eer_k$();
                    Nr(h, z);
                }
                return h;
            }
            function Ir(r) { this.iteratorFactory_1 = r; }
            O(Ir).iterator_jk1svi_k$ = function () { return new Xr(this.iteratorFactory_1()); };
            function Ar(r, h) { var $; return xt(r, wr) ? $ = r.get_size_woubt6_k$() : $ = h, $; }
            function Xr(r) { this.iterator_1 = r, this.index_1 = 0; }
            O(Xr).hasNext_bitz1p_k$ = function () { return this.iterator_1.hasNext_bitz1p_k$(); }, O(Xr).next_20eer_k$ = function () { var r = this.index_1; return this.index_1 = r + 1 | 0, new rr(hi(r), this.iterator_1.next_20eer_k$()); };
            function Sr(r, h) {
                if (xt(r, Er))
                    return r.getOrImplicitDefault_figf1n_k$(h);
                var $;
                e: {
                    var z = r.get_wei43m_k$(h);
                    if (z == null && !r.containsKey_aw81wo_k$(h))
                        throw m("Key " + nn(h) + " is missing in the map.");
                    $ = z;
                    break e;
                }
                return $;
            }
            function Er() { }
            function qr(r, h) { return Sr(r, h); }
            function Nr(r, h) {
                if (xt(h, wr))
                    return r.addAll_h3ej1q_k$(h);
                for (var $ = !1, z = h.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var L = z.next_20eer_k$();
                    r.add_utx5q5_k$(L) && ($ = !0);
                }
                return $;
            }
            function Ur() { }
            O(Ur).next_20eer_k$ = function () { return this.nextInt_ujorgc_k$(); };
            function zr(r) { return new Lr(r); }
            function Wr(r, h) { this.this$0__1 = r, this.delegateIterator_1 = r.delegate_1.listIterator_70e65o_k$(Rr(r, h)); }
            O(Wr).hasNext_bitz1p_k$ = function () { return this.delegateIterator_1.hasPrevious_qh0629_k$(); }, O(Wr).hasPrevious_qh0629_k$ = function () { return this.delegateIterator_1.hasNext_bitz1p_k$(); }, O(Wr).next_20eer_k$ = function () { return this.delegateIterator_1.previous_l2dfd5_k$(); }, O(Wr).previous_l2dfd5_k$ = function () { return this.delegateIterator_1.next_20eer_k$(); };
            function Lr(r) { Te.call(this), this.delegate_1 = r; }
            O(Lr).get_size_woubt6_k$ = function () { return this.delegate_1.get_size_woubt6_k$(); }, O(Lr).get_c1px32_k$ = function (r) { return this.delegate_1.get_c1px32_k$(Jr(this, r)); }, O(Lr).iterator_jk1svi_k$ = function () { return this.listIterator_70e65o_k$(0); }, O(Lr).listIterator_70e65o_k$ = function (r) { return new Wr(this, r); };
            function Jr(r, h) {
                var $;
                if (0 <= h && h <= Ot(r))
                    $ = Ot(r) - h | 0;
                else
                    throw C("Element index " + h + " must be in range [" + qs(0, Ot(r)).toString() + "].");
                return $;
            }
            function Rr(r, h) {
                var $;
                if (0 <= h && h <= r.get_size_woubt6_k$())
                    $ = r.get_size_woubt6_k$() - h | 0;
                else
                    throw C("Position index " + h + " must be in range [" + qs(0, r.get_size_woubt6_k$()).toString() + "].");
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
            O(Dr).next_20eer_k$ = function () {
                if (this.nextState_1 === -1 && Vr(this), this.nextState_1 === 0)
                    throw un();
                var r = this.nextItem_1;
                return this.nextItem_1 = null, this.nextState_1 = -1, r;
            }, O(Dr).hasNext_bitz1p_k$ = function () { return this.nextState_1 === -1 && Vr(this), this.nextState_1 === 1; };
            function Kr(r, h, $) { h = h === be ? !0 : h, this.sequence_1 = r, this.sendWhen_1 = h, this.predicate_1 = $; }
            O(Kr).iterator_jk1svi_k$ = function () { return new Dr(this); };
            function on(r) {
                var h = r.itemIterator_1;
                if (h != null && h.hasNext_bitz1p_k$())
                    return r.state_1 = 1, !0;
                for (; r.iterator_1.hasNext_bitz1p_k$();) {
                    var $ = r.iterator_1.next_20eer_k$(), z = r.this$0__1.iterator_1(r.this$0__1.transformer_1($));
                    if (z.hasNext_bitz1p_k$())
                        return r.itemIterator_1 = z, r.state_1 = 1, !0;
                }
                return r.state_1 = 2, r.itemIterator_1 = null, !1;
            }
            function en(r) { this.this$0__1 = r, this.iterator_1 = r.sequence_1.iterator_jk1svi_k$(), this.itemIterator_1 = null, this.state_1 = 0; }
            O(en).next_20eer_k$ = function () {
                if (this.state_1 === 2 || this.state_1 === 0 && !on(this))
                    throw un();
                return this.state_1 = 0, Mn(this.itemIterator_1).next_20eer_k$();
            }, O(en).hasNext_bitz1p_k$ = function () { return this.state_1 === 1 ? !0 : this.state_1 === 2 ? !1 : on(this); };
            function kn(r, h, $) { this.sequence_1 = r, this.transformer_1 = h, this.iterator_1 = $; }
            O(kn).iterator_jk1svi_k$ = function () { return new en(this); };
            function Pn(r, h) { this.source_1 = r, this.keySelector_1 = h; }
            O(Pn).iterator_jk1svi_k$ = function () { return new Ln(this.source_1.iterator_jk1svi_k$(), this.keySelector_1); };
            function Ln(r, h) { Pe.call(this), this.source_1 = r, this.keySelector_1 = h, this.observed_1 = ns(); }
            O(Ln).computeNext_o8do8q_k$ = function () {
                for (; this.source_1.hasNext_bitz1p_k$();) {
                    var r = this.source_1.next_20eer_k$(), h = this.keySelector_1(r);
                    if (this.observed_1.add_utx5q5_k$(h))
                        return this.setNext_vbbbu2_k$(r), ea;
                }
                this.done_wskjm6_k$();
            };
            function wa() { return $n(); }
            function na(r) { return q(r, ph(r.length)); }
            function Dn(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return wa();
                    case 1: return _l(r.iterator_jk1svi_k$().next_20eer_k$());
                    default: return r;
                }
            }
            function Or() { gn = this, this.serialVersionUID_1 = new qt(1993859828, 793161749); }
            O(Or).equals = function (r) { var h; return r != null && xt(r, ua) ? h = r.isEmpty_y1axqb_k$() : h = !1, h; }, O(Or).hashCode = function () { return 0; }, O(Or).toString = function () { return "[]"; }, O(Or).get_size_woubt6_k$ = function () { return 0; }, O(Or).isEmpty_y1axqb_k$ = function () { return !0; }, O(Or).contains_a7ux40_k$ = function (r) { return !1; }, O(Or).contains_aljjnj_k$ = function (r) { return !1; }, O(Or).containsAll_4yme17_k$ = function (r) { return r.isEmpty_y1axqb_k$(); }, O(Or).containsAll_bwkf3g_k$ = function (r) { return this.containsAll_4yme17_k$(r); }, O(Or).iterator_jk1svi_k$ = function () { return gr; };
            var gn;
            function $n() { return gn == null && new Or, gn; }
            function Kn(r, h) { return r == null ? h == null ? 0 : -1 : h == null ? 1 : ko(r != null && cl(r) ? r : Zr(), h); }
            function vn() { var r = aa; return xt(r, Io) ? r : Zr(); }
            function Cn() { }
            O(Cn).compare_ftmrut_k$ = function (r, h) { return ko(r, h); }, O(Cn).compare = function (r, h) { var $ = r != null && cl(r) ? r : Zr(); return this.compare_ftmrut_k$($, h != null && cl(h) ? h : Zr()); };
            var aa;
            function Br(r) { Te.call(this), this.entries_1 = r; }
            O(Br).get_size_woubt6_k$ = function () { return this.entries_1.length; }, O(Br).get_c1px32_k$ = function (r) { return Ge.checkElementIndex_s0yg86_k$(r, this.entries_1.length), this.entries_1[r]; }, O(Br).contains_qvgeh3_k$ = function (r) {
                if (r === null)
                    return !1;
                var h = F(this.entries_1, r.ordinal_1);
                return h === r;
            }, O(Br).contains_aljjnj_k$ = function (r) { return r instanceof Kt ? this.contains_qvgeh3_k$(r instanceof Kt ? r : Zr()) : !1; }, O(Br).indexOf_cbd19f_k$ = function (r) {
                if (r === null)
                    return -1;
                var h = r.ordinal_1, $ = F(this.entries_1, h);
                return $ === r ? h : -1;
            }, O(Br).indexOf_si1fv9_k$ = function (r) { return r instanceof Kt ? this.indexOf_cbd19f_k$(r instanceof Kt ? r : Zr()) : -1; };
            function ya(r) { return new Br(r); }
            function Ti(r, h, $) {
                var z;
                if ($ > 0)
                    z = r >= h ? h : h - Nn(h, r, $) | 0;
                else if ($ < 0)
                    z = r <= h ? h : h + Nn(r, h, -$ | 0) | 0;
                else
                    throw sn("Step is zero.");
                return z;
            }
            function Nn(r, h, $) { return Qa(Qa(r, $) - Qa(h, $) | 0, $); }
            function Qa(r, h) { var $ = r % h | 0; return $ >= 0 ? $ : $ + h | 0; }
            function mi() { Fr = this, this.EMPTY_1 = new jr(1, 0); }
            var Fr;
            function xn() { return Fr == null && new mi, Fr; }
            function jr(r, h) { xn(), bn.call(this, r, h, 1); }
            O(jr).get_start_iypx6h_k$ = function () { return this.first_1; }, O(jr).get_endInclusive_r07xpi_k$ = function () { return this.last_1; }, O(jr).isEmpty_y1axqb_k$ = function () { return this.first_1 > this.last_1; }, O(jr).equals = function (r) { var h; return r instanceof jr ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 : h = !1, h; }, O(jr).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, this.first_1) + this.last_1 | 0; }, O(jr).toString = function () { return "" + this.first_1 + ".." + this.last_1; };
            function ia(r, h, $) { Ur.call(this), this.step_1 = $, this.finalElement_1 = h, this.hasNext_1 = this.step_1 > 0 ? r <= h : r >= h, this.next_1 = this.hasNext_1 ? r : this.finalElement_1; }
            O(ia).hasNext_bitz1p_k$ = function () { return this.hasNext_1; }, O(ia).nextInt_ujorgc_k$ = function () {
                var r = this.next_1;
                if (r === this.finalElement_1) {
                    if (!this.hasNext_1)
                        throw un();
                    this.hasNext_1 = !1;
                }
                else
                    this.next_1 = this.next_1 + this.step_1 | 0;
                return r;
            };
            function Oa() { }
            O(Oa).fromClosedRange_y6bqsv_k$ = function (r, h, $) { return new bn(r, h, $); };
            var Va;
            function bn(r, h, $) {
                if ($ === 0)
                    throw sn("Step must be non-zero.");
                if ($ === -2147483648)
                    throw sn("Step must be greater than Int.MIN_VALUE to avoid overflow on negation.");
                this.first_1 = r, this.last_1 = Ti(r, h, $), this.step_1 = $;
            }
            O(bn).iterator_jk1svi_k$ = function () { return new ia(this.first_1, this.last_1, this.step_1); }, O(bn).isEmpty_y1axqb_k$ = function () { return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1; }, O(bn).equals = function (r) { var h; return r instanceof bn ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 && this.step_1 === r.step_1 : h = !1, h; }, O(bn).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, n(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0; }, O(bn).toString = function () { return this.step_1 > 0 ? "" + this.first_1 + ".." + this.last_1 + " step " + this.step_1 : "" + this.first_1 + " downTo " + this.last_1 + " step " + (-this.step_1 | 0); };
            function ka() { }
            function fn() { }
            function cs(r, h) { return new Jn(r, h); }
            function Qs(r, h) {
                if (!r)
                    throw sn("Step must be positive, was: " + Fn(h) + ".");
            }
            function Jn(r, h) { this._start_1 = r, this._endInclusive_1 = h; }
            O(Jn).get_start_iypx6h_k$ = function () { return this._start_1; }, O(Jn).get_endInclusive_r07xpi_k$ = function () { return this._endInclusive_1; }, O(Jn).lessThanOrEquals_wu9zzw_k$ = function (r, h) { return r <= h; }, O(Jn).lessThanOrEquals_r7k2jg_k$ = function (r, h) { var $ = typeof r == "number" ? r : Zr(); return this.lessThanOrEquals_wu9zzw_k$($, typeof h == "number" ? h : Zr()); }, O(Jn).isEmpty_y1axqb_k$ = function () { return !(this._start_1 <= this._endInclusive_1); }, O(Jn).equals = function (r) { var h; return r instanceof Jn ? h = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this._start_1 === r._start_1 && this._endInclusive_1 === r._endInclusive_1 : h = !1, h; }, O(Jn).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : n(31, sl(this._start_1)) + sl(this._endInclusive_1) | 0; }, O(Jn).toString = function () { return "" + this._start_1 + ".." + this._endInclusive_1; };
            function Sa(r, h, $) { $ != null ? r.append_jgojdo_k$($(h)) : h == null || bu(h) ? r.append_jgojdo_k$(h) : h instanceof Dl ? r.append_58al37_k$(h.value_1) : r.append_jgojdo_k$(Fn(h)); }
            function Zn(r, h) { this.first_1 = r, this.second_1 = h; }
            O(Zn).toString = function () { return "(" + nn(this.first_1) + ", " + nn(this.second_1) + ")"; }, O(Zn).component1_7eebsc_k$ = function () { return this.first_1; }, O(Zn).component2_7eebsb_k$ = function () { return this.second_1; }, O(Zn).hashCode = function () { var r = this.first_1 == null ? 0 : wn(this.first_1); return r = n(r, 31) + (this.second_1 == null ? 0 : wn(this.second_1)) | 0, r; }, O(Zn).equals = function (r) { return this === r ? !0 : !(!(r instanceof Zn) || !pr(this.first_1, r.first_1) || !pr(this.second_1, r.second_1)); };
            function Vs(r, h) { return new Zn(r, h); }
            function $a(r, h, $) { this.first_1 = r, this.second_1 = h, this.third_1 = $; }
            return O($a).toString = function () { return "(" + nn(this.first_1) + ", " + nn(this.second_1) + ", " + nn(this.third_1) + ")"; }, O($a).component1_7eebsc_k$ = function () { return this.first_1; }, O($a).component2_7eebsb_k$ = function () { return this.second_1; }, O($a).component3_7eebsa_k$ = function () { return this.third_1; }, O($a).hashCode = function () { var r = this.first_1 == null ? 0 : wn(this.first_1); return r = n(r, 31) + (this.second_1 == null ? 0 : wn(this.second_1)) | 0, r = n(r, 31) + (this.third_1 == null ? 0 : wn(this.third_1)) | 0, r; }, O($a).equals = function (r) { return this === r ? !0 : !(!(r instanceof $a) || !pr(this.first_1, r.first_1) || !pr(this.second_1, r.second_1) || !pr(this.third_1, r.third_1)); }, O(Cr).containsAllEntries_m9iqdx_k$ = s, ea = new dl, ml = null, jo = new Lu, Ge = new We, vt = new ct, gr = new Gt, aa = new Cn, Va = new Oa, t.$_$ = t.$_$ || {}, t.$_$.a = be, t.$_$.b = ea, t.$_$.c = Mt, t.$_$.d = an, t.$_$.e = Vi, t.$_$.f = vl, t.$_$.g = ns, t.$_$.h = Bu, t.$_$.i = xh, t.$_$.j = No, t.$_$.k = sn, t.$_$.l = un, t.$_$.m = wr, t.$_$.n = Ma, t.$_$.o = Nr, t.$_$.p = hr, t.$_$.q = zr, t.$_$.r = la, t.$_$.s = A, t.$_$.t = gt, t.$_$.u = Nu, t.$_$.v = hi, t.$_$.w = Ar, t.$_$.x = ah, t.$_$.y = Lt, t.$_$.z = Sn, t.$_$.a1 = Au, t.$_$.b1 = Qt, t.$_$.c1 = Tr, t.$_$.d1 = M, t.$_$.e1 = br, t.$_$.f1 = qr, t.$_$.g1 = c, t.$_$.h1 = y, t.$_$.i1 = mr, t.$_$.j1 = p, t.$_$.k1 = _, t.$_$.l1 = me, t.$_$.m1 = Ot, t.$_$.n1 = mt, t.$_$.o1 = k, t.$_$.p1 = Zi, t.$_$.q1 = Yt, t.$_$.r1 = Qi, t.$_$.s1 = Nt, t.$_$.t1 = ae, t.$_$.u1 = E, t.$_$.v1 = Pt, t.$_$.w1 = qe, t.$_$.x1 = _r, t.$_$.y1 = b, t.$_$.z1 = Re, t.$_$.a2 = W, t.$_$.b2 = Wt, t.$_$.c2 = v, t.$_$.d2 = _e, t.$_$.e2 = kr, t.$_$.f2 = yr, t.$_$.g2 = u, t.$_$.h2 = In, t.$_$.i2 = De, t.$_$.j2 = Qe, t.$_$.k2 = $t, t.$_$.l2 = Kn, t.$_$.m2 = ya, t.$_$.n2 = Wi, t.$_$.o2 = Xl, t.$_$.p2 = mu, t.$_$.q2 = Ul, t.$_$.r2 = wo, t.$_$.s2 = Rs, t.$_$.t2 = Gn, t.$_$.u2 = si, t.$_$.v2 = Ra, t.$_$.w2 = Gl, t.$_$.x2 = Yf, t.$_$.y2 = hl, t.$_$.z2 = js, t.$_$.a3 = Ii, t.$_$.b3 = $i, t.$_$.c3 = Df, t.$_$.d3 = go, t.$_$.e3 = ko, t.$_$.f3 = pr, t.$_$.g3 = sl, t.$_$.h3 = wn, t.$_$.i3 = Ke, t.$_$.j3 = ja, t.$_$.k3 = Mi, t.$_$.l3 = xt, t.$_$.m3 = al, t.$_$.n3 = qs, t.$_$.o3 = $u, t.$_$.p3 = O, t.$_$.q3 = tc, t.$_$.r3 = Fn, t.$_$.s3 = xe, t.$_$.t3 = Ga, t.$_$.u3 = Ia, t.$_$.v3 = mo, t.$_$.w3 = Tf, t.$_$.x3 = ru, t.$_$.y3 = Pl, t.$_$.z3 = po, t.$_$.a4 = pn, t.$_$.b4 = Gi, t.$_$.c4 = cs, t.$_$.d4 = tu, t.$_$.e4 = qn, t.$_$.f4 = ha, t.$_$.g4 = Pf, t.$_$.h4 = Xa, t.$_$.i4 = rl, t.$_$.j4 = Io, t.$_$.k4 = Kt, t.$_$.l4 = qt, t.$_$.m4 = Zr, t.$_$.n4 = $a, t.$_$.o4 = ic, t.$_$.p4 = ac, t.$_$.q4 = yu, t.$_$.r4 = Vs, t;
        }), (function (t) {
            {
                if (typeof e["kotlin-kotlin-stdlib"] > "u")
                    throw new Error("Error loading module 'umamo-reference'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'umamo-reference'.");
                e["umamo-reference"] = t(typeof e["umamo-reference"] > "u" ? {} : e["umamo-reference"], e["kotlin-kotlin-stdlib"]);
            }
        })(function (t, n) {
            var a = Math.imul, i = Math.hypot, s = n.$_$.p3, l = n.$_$.k3, o = n.$_$.g2, d = n.$_$.b, u = n.$_$.z1, _ = n.$_$.i3, p = n.$_$.q3, g = n.$_$.r3, c = n.$_$.k, v = n.$_$.k1, k = n.$_$.j1, y = n.$_$.a, M = n.$_$.l1, b = n.$_$.l4, E = n.$_$.v2, A = n.$_$.x2, j = n.$_$.s2, F = n.$_$.t2, N = n.$_$.m3, q = n.$_$.b1, P = n.$_$.h3, ne = n.$_$.f3, B = n.$_$.z3, ue = n.$_$.k2, K = n.$_$.w, he = n.$_$.r1, me = n.$_$.u3, J = n.$_$.h, _e = n.$_$.r4, ae = n.$_$.e, W = n.$_$.d, Re = n.$_$.i1, qe = n.$_$.e3, De = n.$_$.v, mt = n.$_$.a4, Nt = n.$_$.q4, Lt = n.$_$.p1, $t = n.$_$.s1, Tr = n.$_$.i2, gt = n.$_$.m, Qe = n.$_$.l3, Wt = n.$_$.o, In = n.$_$.w1, kr = n.$_$.q1, Sn = n.$_$.c1, la = n.$_$.t, yr = n.$_$.l, _r = n.$_$.t3, ri = n.$_$.y, Pt = n.$_$.j2, Dt = n.$_$.m1, rn = n.$_$.f4, ba = n.$_$.e4, Rt = n.$_$.o3, ha = n.$_$.n1, qn = n.$_$.d4, Ia = n.$_$.b2, po = n.$_$.g1, Gi = n.$_$.h2, pn = n.$_$.y3, Ga = n.$_$.e2, Pl = n.$_$.a1, tu = n.$_$.c2, ru = n.$_$.a2, mo = n.$_$.g, Tf = n.$_$.m4, Pf = n.$_$.n, Xa = n.$_$.f, rl = n.$_$.j, ni = n.$_$.e1, bs = n.$_$.z, nu = n.$_$.x1, Is = n.$_$.d3, Ll = n.$_$.o1, Dl = n.$_$.i, En = n.$_$.r, wr = n.$_$.i4, Ea = n.$_$.h4, Ma = n.$_$.g4, ua = n.$_$.q, Lf = n.$_$.f2, Kt = n.$_$.u2, nn = n.$_$.w2, ki = n.$_$.o2, Xi = n.$_$.p2, Qn = n.$_$.g3, qt = n.$_$.p4, nl = n.$_$.b4, $i = n.$_$.a3, go = n.$_$.b3, vo = n.$_$.j4, al = n.$_$.l2, Df = n.$_$.q2, xi = n.$_$.r2, Es = n.$_$.x3, Ms = n.$_$.c4, au = n.$_$.w3, il = n.$_$.m2, Ui = n.$_$.k4, bi = n.$_$.j3, iu = n.$_$.n3, su = n.$_$.p, Bl = n.$_$.v1, sl = n.$_$.t1, ol = n.$_$.c3, As = n.$_$.d1, ai = n.$_$.y1, ou = n.$_$.h1, ll = n.$_$.o4, lu = n.$_$.y2, Hl = n.$_$.c, hu = n.$_$.s3, uu = n.$_$.d2, fu = n.$_$.u, Aa = n.$_$.f1, Yl = n.$_$.s, cu = n.$_$.n4, du = n.$_$.u1, wo = n.$_$.v3, Rs = n.$_$.x, Ii = n.$_$.z2, ii = n.$_$.n2;
            l(Gn, "Math"), _(si, "ReferenceSortedSet"), _(oi, "Candidates"), _(Ra, "Poisson"), _(hn, "Structured"), _(Ua, "Result"), _(Cs, "Cubic"), _(Vn, "Domain"), _(hl, "SolidAlphaMask"), _(li, "BandedMesh"), _($o, "EdgeIndex"), _(zs, "FillCandidate"), _(O, "sam$kotlin_Comparator$0", y, y, [vo, go]), _(Ei, "sam$kotlin_Comparator$0", y, y, [vo, go]), _(Mn), _(Ji), _(mn), l(Fs, "AdaptiveMeshGenerator"), _(xt, "Result"), l(nh, "AlphaEdgePreprocessor"), _(bu, "ReducedAlpha"), l(Ps, "MeshResolution"), l(Ls, "MeshWrap"), _(Ds, "MeshFillAlgorithm", y, Ui), _(pl, "MeshEdgeMode", y, Ui), bi(hr), _(Qi, "PoissonFillParameters", Qi), bi(Cu), _(Ca, "LatticeFillParameters", Ca), bi(Nu), _(hi, "PavingFillParameters", hi), l(Xn, "MeshFillRanges"), bi(ta), _(Tn, "MeshFillParameters", Tn), l(an, "EdgeBandBuilder"), _(Zt, "Point"), _(xr, "Triangle"), _(fi, "Edge"), _(Wa, "LocalMesh"), bi(uh), _(ts, "SegmentGrid"), _(_i, "SegmentIndex"), _(Ys, "Kind", y, Ui), _(Ni, "Region"), _(Gs, "Layout"), _(yh, "Options"), _(Xs, "SizingField"), _(Za, "LatticeTriangle"), _(zi, "RightTriangle"), _(Oi, "LatticeEdge"), _(Si, "EquilateralTriangle"), _(za, "RowStep"), l(qo, "StructuredMeshFill"), _(Uu, "AlphaAnalysis"), _(sn, "AlphaContour"), _(ra, "AlphaMask"), bi(Wu), _(va, "ContourPointBuffer", va), bi(Zu), _(us, "IntStack", us), _(Zs, "LayerBounds");
            function Gn() { this.PI_1 = 3.141592653589793; }
            s(Gn).toRadians_sjqwz3_k$ = function (f) { return f * (3.141592653589793 / 180); };
            var _u;
            function si(f) { this.entries_1 = o(f); }
            s(si).plusAssign_b6hx6c_k$ = function (f) { this.entries_1.add_utx5q5_k$(f); }, s(si).toList_edfyo7_k$ = function () { return u(this.entries_1); };
            function fa(f) { return new si(f.slice()); }
            function js(f, m, w, x, I, R) {
                for (var C = cr, S = 0, T = w.length, D = new Int8Array(T); S < T;) {
                    var U = S;
                    D[U] = p(w[U]), S = S + 1 | 0;
                }
                var Y = C.generate$default_jgojso_k$(f, m, D, 1, x, x, 0, oc().get_c1px32_k$(I), x / 3, ic().get_c1px32_k$(R)), G;
                e: if (Y == null) {
                    var H = "Required value was null.";
                    throw c(g(H));
                }
                else {
                    G = Y;
                    break e;
                }
                var Q = G, V = v(Q.positions_1, ","), te = k(Q.indices_1, ",");
                return '{"positions":[' + V + '],"indices":[' + te + '],"boundaryLoops":[' + M(Q.boundaryLoops_1, ",", y, y, y, y, Bf) + "]}";
            }
            function Bf(f) { return "[" + k(f, ",") + "]"; }
            function oi(f, m, w) { this.points_1 = f, this.spacing_1 = m, this.unit_1 = w; }
            function Ra(f, m, w) { this.parameters_1 = f, this.spacing_1 = m, this.unit_1 = w; }
            function hn(f, m, w, x) { this.kind_1 = f, this.options_1 = m, this.spacing_1 = w, this.unit_1 = x; }
            function yo(f, m) {
                for (var w = 16; w < a(m, 2);)
                    w = w << 1;
                return w;
            }
            function Wi(f, m, w, x) {
                for (var I = E(m, new b(2135587861, -1640531527)), R = j(A(I, 32)) & (w.length - 1 | 0); x[R] >= 0 && !F(w[R], m);)
                    R = (R + 1 | 0) & (w.length - 1 | 0);
                return R;
            }
            function pu(f) {
                var m = f.keys_1, w = f.ids_1;
                f.keys_1 = N(a(m.length, 2));
                for (var x = f, I = 0, R = f.keys_1.length, C = new Int32Array(R); I < R;)
                    C[I] = -1, I = I + 1 | 0;
                x.ids_1 = C;
                var S = 0, T = m.length - 1 | 0;
                if (S <= T)
                    do {
                        var D = S;
                        if (S = S + 1 | 0, w[D] >= 0) {
                            var U = Wi(f, m[D], f.keys_1, f.ids_1);
                            f.keys_1[U] = m[D], f.ids_1[U] = w[D];
                        }
                    } while (S <= T);
            }
            function Ua(f, m, w, x, I, R) { x = x === y ? q() : x, I = I === y ? q() : I, R = R === y ? q() : R, this.positions_1 = f, this.indices_1 = m, this.boundaryLoops_1 = w, this.middleLoops_1 = x, this.innerLoops_1 = I, this.spinePaths_1 = R; }
            s(Ua).copy_pjdeho_k$ = function (f, m, w, x, I, R) { return new Ua(f, m, w, x, I, R); }, s(Ua).copy$default_321fji_k$ = function (f, m, w, x, I, R, C) { return f = f === y ? this.positions_1 : f, m = m === y ? this.indices_1 : m, w = w === y ? this.boundaryLoops_1 : w, x = x === y ? this.middleLoops_1 : x, I = I === y ? this.innerLoops_1 : I, R = R === y ? this.spinePaths_1 : R, C === y ? this.copy_pjdeho_k$(f, m, w, x, I, R) : C.copy_pjdeho_k$.call(this, f, m, w, x, I, R); }, s(Ua).toString = function () { return "Result(positions=" + g(this.positions_1) + ", indices=" + g(this.indices_1) + ", boundaryLoops=" + g(this.boundaryLoops_1) + ", middleLoops=" + g(this.middleLoops_1) + ", innerLoops=" + g(this.innerLoops_1) + ", spinePaths=" + g(this.spinePaths_1) + ")"; }, s(Ua).hashCode = function () { var f = P(this.positions_1); return f = a(f, 31) + P(this.indices_1) | 0, f = a(f, 31) + P(this.boundaryLoops_1) | 0, f = a(f, 31) + P(this.middleLoops_1) | 0, f = a(f, 31) + P(this.innerLoops_1) | 0, f = a(f, 31) + P(this.spinePaths_1) | 0, f; }, s(Ua).equals = function (f) { return this === f ? !0 : !(!(f instanceof Ua) || !ne(this.positions_1, f.positions_1) || !ne(this.indices_1, f.indices_1) || !ne(this.boundaryLoops_1, f.boundaryLoops_1) || !ne(this.middleLoops_1, f.middleLoops_1) || !ne(this.innerLoops_1, f.innerLoops_1) || !ne(this.spinePaths_1, f.spinePaths_1)); };
            function Cs(f, m, w, x) { this.p0__1 = f, this.c1__1 = m, this.c2__1 = w, this.p1__1 = x; }
            s(Cs).toString = function () { return "Cubic(p0=" + this.p0__1.toString() + ", c1=" + this.c1__1.toString() + ", c2=" + this.c2__1.toString() + ", p1=" + this.p1__1.toString() + ")"; }, s(Cs).hashCode = function () { var f = this.p0__1.hashCode(); return f = a(f, 31) + this.c1__1.hashCode() | 0, f = a(f, 31) + this.c2__1.hashCode() | 0, f = a(f, 31) + this.p1__1.hashCode() | 0, f; }, s(Cs).equals = function (f) { return this === f ? !0 : !(!(f instanceof Cs) || !this.p0__1.equals(f.p0__1) || !this.c1__1.equals(f.c1__1) || !this.c2__1.equals(f.c2__1) || !this.p1__1.equals(f.p1__1)); };
            function Vn(f, m, w) { this.raw_1 = f, this.guides_1 = m, this.interleaved_1 = w; }
            s(Vn).toString = function () { return "Domain(raw=" + g(this.raw_1) + ", guides=" + g(this.guides_1) + ", interleaved=" + g(this.interleaved_1) + ")"; }, s(Vn).hashCode = function () { var f = P(this.raw_1); return f = a(f, 31) + P(this.guides_1) | 0, f = a(f, 31) + P(this.interleaved_1) | 0, f; }, s(Vn).equals = function (f) { return this === f ? !0 : !(!(f instanceof Vn) || !ne(this.raw_1, f.raw_1) || !ne(this.guides_1, f.guides_1) || !ne(this.interleaved_1, f.interleaved_1)); };
            function hl(f, m, w) { this.width_1 = f, this.height_1 = m, this.rgba_1 = w; }
            s(hl).isSolid_2dxgyn_k$ = function (f, m) { return (0 <= f ? f < this.width_1 : !1) && (0 <= m ? m < this.height_1 : !1) && (this.rgba_1[a(a(m, this.width_1) + f | 0, 4) + 3 | 0] & 255) !== 0; };
            function Gl(f, m, w, x, I, R, C, S, T, D, U, Y, G, H, Q) {
                Q = Q === y ? 0 : Q;
                var V = B(I, 1, 255), te = cl.process_qf7m5l_k$(m, w, x, V), ee = te == null ? null : te.rgba_1, Z = ee ?? new Int8Array(x.length), re = 0, se = a(m, w);
                if (re < se)
                    do {
                        var fe = re;
                        re = re + 1 | 0;
                        var ie = a(fe, 4) + 3 | 0, le = x[ie] & 255;
                        if (le < V)
                            Z[ie] = 0;
                        else {
                            var de = te == null ? null : te.hardThreshold_1;
                            le >= (de ?? V) && (Z[ie] = -1);
                        }
                    } while (re < se);
                Q > 0 && bo().close_kdh6em_k$(m, w, Z, Q);
                var ce = hs(m, w, Z, 1, .35), ye;
                if (ce == null)
                    return null;
                ye = ce;
                var ve = ye, $e = hs(m, w, Z, 1, 1), xe = $e == null ? null : $e.contours_1, Ie;
                if (xe == null)
                    return null;
                Ie = xe;
                for (var Ee = Ie, Ce = ue(ve.contours_1, Ee), Se = me(he(K(Ce, 10)), 16), Me = J(Se), ze = Ce.iterator_jk1svi_k$(); ze.hasNext_bitz1p_k$();) {
                    var Ne = ze.next_20eer_k$(), Be = Ne.component1_7eebsc_k$(), Ye = Ne.component2_7eebsb_k$(), Fe = _e(Be.points_1, Ye.points_1);
                    Me.put_4fpzoq_k$(Fe.first_1, Fe.second_1);
                }
                for (var Xe = Me, Pe = ve.contours_1, He = ae(), ut = Pe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$();
                    !We.isHole_1 && We.points_1.length >= 6 && He.add_utx5q5_k$(We);
                }
                var Ge = He;
                if (Ge.isEmpty_y1axqb_k$())
                    return null;
                for (var Te = W(K(Ge, 10)), Ve = Ge.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                    var et = Ve.next_20eer_k$(), pt = er(cr, et.points_1);
                    Te.add_utx5q5_k$(pt);
                }
                var st = Te, ot = Re(st), it;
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
                        var ct = tt.next_20eer_k$(), vt = st.get_c1px32_k$(ct);
                        qe(rt, vt) < 0 && (nt = ct, rt = vt);
                    } while (tt.hasNext_bitz1p_k$());
                    it = nt;
                }
                var lt = it, wt;
                if (lt == null)
                    return null;
                wt = lt;
                for (var Mt = wt, yt = 6 * H * H, bt = 24 * H * H, ft = st.get_c1px32_k$(Mt) * 2e-4, Tt = Math.min(bt, ft), At = Math.max(yt, Tt), jt = ae(), It = 0, Ct = Ge.iterator_jk1svi_k$(); Ct.hasNext_bitz1p_k$();) {
                    var zt = Ct.next_20eer_k$(), Xt = It;
                    It = Xt + 1 | 0;
                    var Bt = De(Xt);
                    (Bt === Mt || st.get_c1px32_k$(Bt) >= At) && jt.add_utx5q5_k$(zt);
                }
                var Ht = jt;
                if (Ht.isEmpty_y1axqb_k$())
                    return null;
                for (var ht = new hl(m, w, Z), Vt = m * w / (1200 * .8660254037844386), Yt = Math.sqrt(Vt), Qt = 6 * H, Ot = Math.max(Qt, R), mr = 6 * H, Et = Math.max(mr, C), fr = Math.max(Et, Yt), Ft = W(K(Ht, 10)), Gt = Ht.iterator_jk1svi_k$(); Gt.hasNext_bitz1p_k$();) {
                    var gr = Gt.next_20eer_k$(), ir = gr.points_1;
                    Ft.add_utx5q5_k$(ir);
                }
                for (var sr = Ft, vr = 0, rr = sr.get_size_woubt6_k$(), br = Array(rr); vr < rr;)
                    br[vr] = ae(), vr = vr + 1 | 0;
                for (var Ir = br, Ar = ve.contours_1, Xr = ae(), Sr = Ar.iterator_jk1svi_k$(); Sr.hasNext_bitz1p_k$();) {
                    var Er = Sr.next_20eer_k$();
                    Er.isHole_1 && Er.points_1.length >= 6 && (H <= 1 || er(cr, Er.points_1) >= 2 * H * H) && Xr.add_utx5q5_k$(Er);
                }
                var qr = Xr.iterator_jk1svi_k$();
                e: for (; qr.hasNext_bitz1p_k$();) {
                    var Nr = qr.next_20eer_k$(), Ur = new Zt(Nr.points_1[0], Nr.points_1[1]), zr = Re(sr), Wr = ae(), Lr = zr.first_1, Jr = zr.last_1;
                    if (Lr <= Jr)
                        do {
                            var Rr = Lr;
                            Lr = Lr + 1 | 0;
                            var jn = Rr;
                            rs(Ur, Ul(cr, sr.get_c1px32_k$(jn))) && Wr.add_utx5q5_k$(Rr);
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
                var gn;
                switch (U.ordinal_1) {
                    case 0:
                        gn = new Ra(G.poisson_1, fr, H);
                        break;
                    case 2:
                        gn = new oi(Qf(f, ht, fr), fr, H);
                        break;
                    case 1:
                        gn = new hn(cc(), rh(G.quadtree_1), fr, H);
                        break;
                    case 3:
                        gn = new hn(So(), rh(G.fractal_1), fr, H);
                        break;
                    case 4:
                        var $n = G.paving_1;
                        gn = new hn(ls(), new yh(Zl(cr, $n.edgeRatio_1), Ql(cr, $n.gradation_1), y, mt($n.maxRows_1, Ai().maxRows_1)), fr, H);
                        break;
                    default:
                        Nt();
                        break;
                }
                var Kn = gn, vn = ae(), Cn = ae(), aa = ae(), Br = ae(), ya = ae(), Ti = ae(), Nn = ae(), Qa = Re(sr), mi = W(K(Qa, 10)), Fr = Qa.first_1, xn = Qa.last_1;
                if (Fr <= xn)
                    do {
                        var jr = Fr;
                        Fr = Fr + 1 | 0;
                        for (var ia = jr, Oa = $t(Lt(sr.get_c1px32_k$(ia)), Ir[ia]), Va = W(K(Oa, 10)), bn = 0, ka = Oa.iterator_jk1svi_k$(); ka.hasNext_bitz1p_k$();) {
                            var fn = ka.next_20eer_k$(), cs = bn;
                            bn = cs + 1 | 0;
                            var Qs = De(cs), Jn = ml(Ul(cr, fn), Qs === 0);
                            Va.add_utx5q5_k$(Jn);
                        }
                        for (var Sa = Va, Zn = W(K(Oa, 10)), Vs = 0, $a = Oa.iterator_jk1svi_k$(); $a.hasNext_bitz1p_k$();) {
                            var r = $a.next_20eer_k$(), h = Vs;
                            Vs = h + 1 | 0;
                            var $ = De(h), z = Un, L = cr, X = Xe.get_wei43m_k$(r), pe = z.orientInterleaved_y4fxqo_k$(Wf(L, X ?? r, Ot, H), $ === 0);
                            Zn.add_utx5q5_k$(pe);
                        }
                        for (var je = Zn, Le = je, Je = W(K(Le, 10)), dt = Le.iterator_jk1svi_k$(); dt.hasNext_bitz1p_k$();) {
                            var kt = dt.next_20eer_k$(), at = Un.stations_q0n09y_k$(kt);
                            Je.add_utx5q5_k$(at);
                        }
                        var Ut = Je;
                        if (!Ri(Ut)) {
                            Ut = Sa;
                            for (var cn = W(K(Sa, 10)), qa = Sa.iterator_jk1svi_k$(); qa.hasNext_bitz1p_k$();) {
                                var Bn = qa.next_20eer_k$(), Fa = Un.interleave_sjs30i_k$(Bn);
                                cn.add_utx5q5_k$(Fa);
                            }
                            je = cn;
                        }
                        var Pi = new Vn(Sa, Ut, je);
                        mi.add_utx5q5_k$(Pi);
                    } while (jr !== xn);
                for (var Hn = mi, Ta = W(K(Hn, 10)), ei = 0, ti = Hn.iterator_jk1svi_k$(); ti.hasNext_bitz1p_k$();) {
                    var Pa = ti.next_20eer_k$(), Li = ei;
                    ei = Li + 1 | 0;
                    var ds = De(Li), gi = Tr(Hn), La;
                    e: {
                        var vi;
                        if (Qe(gi, gt) ? vi = gi.isEmpty_y1axqb_k$() : vi = !1, vi) {
                            La = !1;
                            break e;
                        }
                        for (var Fo = gi.iterator_jk1svi_k$(); Fo.hasNext_bitz1p_k$();) {
                            var eo = Fo.next_20eer_k$(), To = eo.component1_7eebsc_k$(), Po = eo.component2_7eebsb_k$(), Di;
                            if (To !== ds) {
                                var to = Pa.guides_1, _s;
                                t: {
                                    var Lo;
                                    if (Qe(to, gt) ? Lo = to.isEmpty_y1axqb_k$() : Lo = !1, Lo) {
                                        _s = !1;
                                        break t;
                                    }
                                    for (var yl = to.iterator_jk1svi_k$(); yl.hasNext_bitz1p_k$();) {
                                        var wi = yl.next_20eer_k$(), Bi = $t(Po.raw_1, Po.guides_1), ps;
                                        r: {
                                            var yi;
                                            if (Qe(Bi, gt) ? yi = Bi.isEmpty_y1axqb_k$() : yi = !1, yi) {
                                                ps = !1;
                                                break r;
                                            }
                                            for (var ro = Bi.iterator_jk1svi_k$(); ro.hasNext_bitz1p_k$();) {
                                                var Do = ro.next_20eer_k$();
                                                if (gl(wi, Do)) {
                                                    ps = !0;
                                                    break r;
                                                }
                                            }
                                            ps = !1;
                                        }
                                        if (ps) {
                                            _s = !0;
                                            break t;
                                        }
                                    }
                                    _s = !1;
                                }
                                Di = _s;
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
                        for (var kl = Pa.raw_1, Da = W(K(kl, 10)), Yo = kl.iterator_jk1svi_k$(); Yo.hasNext_bitz1p_k$();) {
                            var no = Yo.next_20eer_k$(), Eh = Un.interleave_sjs30i_k$(no);
                            Da.add_utx5q5_k$(Eh);
                        }
                        Ho = new Vn(Pa.raw_1, Pa.raw_1, Da);
                    }
                    else
                        Ho = Pa;
                    var Mh = Ho;
                    Ta.add_utx5q5_k$(Mh);
                }
                for (var $l = Ta, ao = $l.iterator_jk1svi_k$(), io = 0; ao.hasNext_bitz1p_k$();) {
                    var so = io;
                    io = io + 1 | 0;
                    for (var oo = ao.next_20eer_k$(), ms = oo.raw_1, lo = oo.guides_1, xl = ae(), bl = 0, Il = $l.iterator_jk1svi_k$(); Il.hasNext_bitz1p_k$();) {
                        var dc = Il.next_20eer_k$(), Vu = bl;
                        bl = Vu + 1 | 0, De(Vu) !== so && xl.add_utx5q5_k$(dc);
                    }
                    for (var Go = xl, Hd = ae(), Yd = Go.iterator_jk1svi_k$(); Yd.hasNext_bitz1p_k$();) {
                        var Gd = Yd.next_20eer_k$(), qm = $t(Gd.raw_1, Gd.guides_1);
                        Wt(Hd, qm);
                    }
                    var Ah = Hd, zn = null;
                    if (ms.get_size_woubt6_k$() === 1) {
                        var Xd = new Float64Array([1, .5, .25, 0]), ef = 0, Fm = Xd.length;
                        e: for (; ef < Fm;) {
                            var _c = Xd[ef];
                            ef = ef + 1 | 0;
                            var Ud = _c < .5 ? .25 : 1, pc = mu(f, In(ms), Ah, Ot, _c, Ud, Y, H);
                            if (pc != null && Ki(Go, Nn, pc)) {
                                zn = pc;
                                break e;
                            }
                            if (Y) {
                                var mc = mu(f, In(ms), Ah, Ot, _c, Ud, !1, H);
                                if (mc != null && Ki(Go, Nn, mc)) {
                                    zn = mc;
                                    break e;
                                }
                            }
                        }
                    }
                    if (zn == null && !T.equals(Mo())) {
                        var Wd = new Float64Array([1, .6, .35]), tf = 0, Tm = Wd.length;
                        e: for (; tf < Tm;) {
                            var Pm = Wd[tf];
                            tf = tf + 1 | 0;
                            var gc = Gf(f, oo, Kn, D * Pm, T, Ah);
                            if (gc != null && Ki(Go, Nn, gc)) {
                                zn = gc;
                                break e;
                            }
                        }
                    }
                    var Kd = new Float64Array([1, .5, .25, .125, .0625]), rf = 0, Lm = Kd.length;
                    e: for (; rf < Lm;) {
                        var Jd = Kd[rf];
                        if (rf = rf + 1 | 0, zn != null)
                            break e;
                        var vc = gu(f, lo, Kn, Jd, Ah, S, Y);
                        if (vc != null && Ki(Go, Nn, vc))
                            zn = vc;
                        else if (Y) {
                            var wc = gu(f, lo, Kn, Jd, Ah, S, !1);
                            wc != null && Ki(Go, Nn, wc) && (zn = wc);
                        }
                    }
                    if (zn == null) {
                        var Zd = kr([lo, ms]).iterator_jk1svi_k$();
                        e: for (; Zd.hasNext_bitz1p_k$();) {
                            for (var yc = Zd.next_20eer_k$(), kc = { _v: 0 }, Qd = W(K(yc, 10)), Vd = yc.iterator_jk1svi_k$(); Vd.hasNext_bitz1p_k$();) {
                                for (var e_ = Vd.next_20eer_k$(), nf = 0, t_ = e_.get_size_woubt6_k$(), r_ = new Int32Array(t_); nf < t_;) {
                                    var n_ = nf;
                                    r_[n_] = kc._v + n_ | 0, nf = nf + 1 | 0;
                                }
                                kc._v = kc._v + e_.get_size_woubt6_k$() | 0, Qd.add_utx5q5_k$(r_);
                            }
                            var Dm = Qd, a_ = (Y ? kr([!0, !1]) : Lt(!1)).iterator_jk1svi_k$();
                            t: for (; a_.hasNext_bitz1p_k$();) {
                                var Bm = a_.next_20eer_k$(), i_ = ul(f, yc, Kn, Bm), s_;
                                if (i_ == null)
                                    continue t;
                                s_ = i_;
                                var Hm = s_, o_ = new li(Hm, Dm, q(), q());
                                if (Ki(Go, Nn, o_, !0)) {
                                    zn = o_;
                                    break t;
                                }
                            }
                            if (zn != null)
                                break e;
                        }
                    }
                    if (zn == null)
                        return null;
                    var Ym = zn;
                    Nn.add_utx5q5_k$(Ym);
                    var Xo = vn.get_size_woubt6_k$(), Gm = zn.mesh_1.points_1;
                    Wt(vn, Gm);
                    for (var l_ = zn.mesh_1.triangles_1, h_ = W(K(l_, 10)), u_ = l_.iterator_jk1svi_k$(); u_.hasNext_bitz1p_k$();) {
                        var $c = u_.next_20eer_k$(), Xm = new xr($c.a_1 + Xo | 0, $c.b_1 + Xo | 0, $c.c_1 + Xo | 0);
                        h_.add_utx5q5_k$(Xm);
                    }
                    Wt(Cn, h_);
                    var Um = Os(Xo, zn.boundaries_1);
                    Wt(aa, Um);
                    var Wm = Os(Xo, zn.middle_1);
                    Wt(Br, Wm);
                    var Km = Os(Xo, zn.inner_1);
                    Wt(ya, Km);
                    var Jm = Os(Xo, zn.spines_1);
                    Wt(Ti, Jm);
                }
                if (Cn.isEmpty_y1axqb_k$() || vn.get_size_woubt6_k$() >= 65535)
                    return null;
                var xc = new Float32Array(a(vn.get_size_woubt6_k$(), 2)), Rh = 0, f_ = vn.get_size_woubt6_k$() - 1 | 0;
                if (Rh <= f_)
                    do {
                        var af = Rh;
                        Rh = Rh + 1 | 0, xc[a(af, 2)] = vn.get_c1px32_k$(af).x_1, xc[a(af, 2) + 1 | 0] = vn.get_c1px32_k$(af).y_1;
                    } while (Rh <= f_);
                var El = new Int32Array(a(Cn.get_size_woubt6_k$(), 3)), jh = 0, c_ = Cn.get_size_woubt6_k$() - 1 | 0;
                if (jh <= c_)
                    do {
                        var Ml = jh;
                        jh = jh + 1 | 0;
                        var ho = Cn.get_c1px32_k$(Ml);
                        El[a(Ml, 3)] = ho.a_1, $r(vn.get_c1px32_k$(ho.a_1), vn.get_c1px32_k$(ho.b_1), vn.get_c1px32_k$(ho.c_1)) < 0 ? (El[a(Ml, 3) + 1 | 0] = ho.b_1, El[a(Ml, 3) + 2 | 0] = ho.c_1) : (El[a(Ml, 3) + 1 | 0] = ho.c_1, El[a(Ml, 3) + 2 | 0] = ho.b_1);
                    } while (jh <= c_);
                return new Ua(xc, El, aa, Br, ya, Ti);
            }
            function Hf(f, m, w) {
                for (var x = w, I = 0, R = m.positions_1.length, C = new Float32Array(R); I < R;) {
                    var S = I;
                    C[S] = m.positions_1[S] * x, I = I + 1 | 0;
                }
                return m.copy$default_321fji_k$(C);
            }
            function li(f, m, w, x, I) { I = I === y ? q() : I, this.mesh_1 = f, this.boundaries_1 = m, this.middle_1 = w, this.inner_1 = x, this.spines_1 = I; }
            s(li).toString = function () { return "BandedMesh(mesh=" + this.mesh_1.toString() + ", boundaries=" + g(this.boundaries_1) + ", middle=" + g(this.middle_1) + ", inner=" + g(this.inner_1) + ", spines=" + g(this.spines_1) + ")"; }, s(li).hashCode = function () { var f = this.mesh_1.hashCode(); return f = a(f, 31) + P(this.boundaries_1) | 0, f = a(f, 31) + P(this.middle_1) | 0, f = a(f, 31) + P(this.inner_1) | 0, f = a(f, 31) + P(this.spines_1) | 0, f; }, s(li).equals = function (f) { return this === f ? !0 : !(!(f instanceof li) || !this.mesh_1.equals(f.mesh_1) || !ne(this.boundaries_1, f.boundaries_1) || !ne(this.middle_1, f.middle_1) || !ne(this.inner_1, f.inner_1) || !ne(this.spines_1, f.spines_1)); };
            function Xl(f, m, w, x) {
                x = x === y ? !1 : x;
                var I;
                e: {
                    var R;
                    if (Qe(m, gt) ? R = m.isEmpty_y1axqb_k$() : R = !1, R) {
                        I = !1;
                        break e;
                    }
                    for (var C = m.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                        var S = C.next_20eer_k$(), T;
                        t: {
                            var D;
                            if (Qe(w, gt) ? D = w.isEmpty_y1axqb_k$() : D = !1, D) {
                                T = !1;
                                break t;
                            }
                            for (var U = w.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                                var Y = U.next_20eer_k$(), G;
                                if (!x)
                                    G = gl(S, Y);
                                else {
                                    var H = Re(S), Q;
                                    r: {
                                        var V;
                                        if (Qe(H, gt) ? V = H.isEmpty_y1axqb_k$() : V = !1, V) {
                                            Q = !1;
                                            break r;
                                        }
                                        var te = H.first_1, ee = H.last_1;
                                        if (te <= ee)
                                            do {
                                                var Z = te;
                                                te = te + 1 | 0;
                                                var re = Z, se = Re(Y), fe;
                                                n: {
                                                    var ie;
                                                    if (Qe(se, gt) ? ie = se.isEmpty_y1axqb_k$() : ie = !1, ie) {
                                                        fe = !1;
                                                        break n;
                                                    }
                                                    var le = se.first_1, de = se.last_1;
                                                    if (le <= de)
                                                        do {
                                                            var ce = le;
                                                            le = le + 1 | 0;
                                                            var ye = ce;
                                                            if (An(S.get_c1px32_k$(re), S.get_c1px32_k$((re + 1 | 0) % S.get_size_woubt6_k$() | 0), Y.get_c1px32_k$(ye), Y.get_c1px32_k$((ye + 1 | 0) % Y.get_size_woubt6_k$() | 0))) {
                                                                fe = !0;
                                                                break n;
                                                            }
                                                        } while (ce !== de);
                                                    fe = !1;
                                                }
                                                if (fe) {
                                                    Q = !0;
                                                    break r;
                                                }
                                            } while (Z !== ee);
                                        Q = !1;
                                    }
                                    G = Q;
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
                var ve, $e = Sn(m), xe;
                e: {
                    var Ie;
                    if (Qe($e, gt) ? Ie = $e.isEmpty_y1axqb_k$() : Ie = !1, Ie) {
                        xe = !1;
                        break e;
                    }
                    for (var Ee = $e.iterator_jk1svi_k$(); Ee.hasNext_bitz1p_k$();) {
                        var Ce = Ee.next_20eer_k$();
                        if (yu(Ce, w)) {
                            xe = !0;
                            break e;
                        }
                    }
                    xe = !1;
                }
                if (xe)
                    ve = !0;
                else {
                    var Se = Sn(w), Me;
                    e: {
                        var ze;
                        if (Qe(Se, gt) ? ze = Se.isEmpty_y1axqb_k$() : ze = !1, ze) {
                            Me = !1;
                            break e;
                        }
                        for (var Ne = Se.iterator_jk1svi_k$(); Ne.hasNext_bitz1p_k$();) {
                            var Be = Ne.next_20eer_k$();
                            if (yu(Be, m)) {
                                Me = !0;
                                break e;
                            }
                        }
                        Me = !1;
                    }
                    ve = Me;
                }
                return ve;
            }
            function mu(f, m, w, x, I, R, C, S) {
                for (var T = W(K(m, 10)), D = m.iterator_jk1svi_k$(); D.hasNext_bitz1p_k$();) {
                    var U = D.next_20eer_k$(), Y = U.x_1;
                    T.add_utx5q5_k$(Y);
                }
                for (var G = la(T), H = W(K(m, 10)), Q = m.iterator_jk1svi_k$(); Q.hasNext_bitz1p_k$();) {
                    var V = Q.next_20eer_k$(), te = V.y_1;
                    H.add_utx5q5_k$(te);
                }
                for (var ee = la(H), Z = 0, re = m.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    var se = re.next_20eer_k$(), fe = Z;
                    Z = fe + (se.x_1 - G) * (se.x_1 - G);
                }
                for (var ie = Z, le = 0, de = m.iterator_jk1svi_k$(); de.hasNext_bitz1p_k$();) {
                    var ce = de.next_20eer_k$(), ye = le;
                    le = ye + (ce.y_1 - ee) * (ce.y_1 - ee);
                }
                for (var ve = le, $e = 0, xe = m.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                    var Ie = xe.next_20eer_k$(), Ee = $e;
                    $e = Ee + (Ie.x_1 - G) * (Ie.y_1 - ee);
                }
                var Ce = $e, Se = 2 * Ce, Me = ie - ve, ze = Math.atan2(Se, Me) * .5, Ne, Be = Math.sin(ze);
                if (Math.abs(Be) < .08)
                    Ne = 0;
                else {
                    var Ye = Math.cos(ze);
                    Math.abs(Ye) < .08 ? Ne = 3.141592653589793 * .5 : Ne = ze;
                }
                for (var Fe = Ne, Xe = Math.cos(Fe), Pe = Math.sin(Fe), He = W(K(m, 10)), ut = m.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$(), Ge = new Zt(We.x_1 * Xe + We.y_1 * Pe, -We.x_1 * Pe + We.y_1 * Xe);
                    He.add_utx5q5_k$(Ge);
                }
                var Te = He, Ve = Te.iterator_jk1svi_k$();
                if (!Ve.hasNext_bitz1p_k$())
                    throw yr();
                for (var et = Ve.next_20eer_k$().x_1; Ve.hasNext_bitz1p_k$();) {
                    var pt = Ve.next_20eer_k$().x_1, st = et;
                    et = Math.min(st, pt);
                }
                var ot = et, it = Te.iterator_jk1svi_k$();
                if (!it.hasNext_bitz1p_k$())
                    throw yr();
                for (var tt = it.next_20eer_k$().x_1; it.hasNext_bitz1p_k$();) {
                    var nt = it.next_20eer_k$().x_1, Ue = tt;
                    tt = Math.max(Ue, nt);
                }
                var rt = tt, ct = rt - ot, vt = ci(m), lt = Math.abs(vt) / (2 * _r(ct, 1e-8));
                if (lt <= 0 || ct < lt * 7 || lt > x * .45)
                    return null;
                for (var wt = W(K(Te, 10)), Mt = Te.iterator_jk1svi_k$(); Mt.hasNext_bitz1p_k$();) {
                    var yt = Mt.next_20eer_k$(), bt = yt.x_1;
                    wt.add_utx5q5_k$(bt);
                }
                var ft = u(ri(wt)), Tt = Pt(ft), At;
                e: {
                    var jt;
                    if (Qe(Tt, gt) ? jt = Tt.isEmpty_y1axqb_k$() : jt = !1, jt) {
                        At = !1;
                        break e;
                    }
                    for (var It = Tt.iterator_jk1svi_k$(); It.hasNext_bitz1p_k$();) {
                        var Ct = It.next_20eer_k$(), zt = Ct.component1_7eebsc_k$(), Xt = Ct.component2_7eebsb_k$(), Bt;
                        if (Xt - zt <= 1e-6)
                            Bt = !1;
                        else {
                            var Ht = ku(Te, (zt + Xt) * .5), ht;
                            if (Ht.get_size_woubt6_k$() < 2 || (Ht.get_size_woubt6_k$() % 2 | 0) !== 0)
                                ht = !0;
                            else {
                                var Vt = ba(rn(1, Dt(Ht)), 2), Yt;
                                t: {
                                    var Qt;
                                    if (Qe(Vt, gt) ? Qt = Vt.isEmpty_y1axqb_k$() : Qt = !1, Qt) {
                                        Yt = !1;
                                        break t;
                                    }
                                    var Ot = Vt.first_1, mr = Vt.last_1, Et = Vt.step_1;
                                    if (Et > 0 && Ot <= mr || Et < 0 && mr <= Ot)
                                        do {
                                            var fr = Ot;
                                            Ot = Ot + Et | 0;
                                            var Ft = fr;
                                            if (Ht.get_c1px32_k$(Ft + 1 | 0) - Ht.get_c1px32_k$(Ft) > .75 * S) {
                                                Yt = !0;
                                                break t;
                                            }
                                        } while (fr !== mr);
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
                var gr = Gt.next_20eer_k$(), ir;
                e: {
                    var sr = w.iterator_jk1svi_k$();
                    if (!sr.hasNext_bitz1p_k$()) {
                        ir = null;
                        break e;
                    }
                    for (var vr = sr.next_20eer_k$(), rr = Ci(gr, vr), br = Math.sqrt(rr); sr.hasNext_bitz1p_k$();) {
                        var Ir = sr.next_20eer_k$(), Ar = Ci(gr, Ir), Xr = Math.sqrt(Ar), Sr = br;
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
                var kn = qr, Pn = 6 * S, Ln = x * .16, wa = Math.min(Pn, Ln), na = kn * .24, Dn = Math.min(wa, na) * I, Or = x * .5, gn = 3 * S, $n = (lt + Dn * 2) * 1.25, Kn = Math.max(gn, $n), vn = Math.min(Or, Kn) * R, Cn = ct / vn, aa = Math.ceil(Cn), Br = B(Rt(aa), 2, 480), ya = Br + 1 | 0, Ti = W(ya), Nn = 0;
                if (Nn < ya)
                    do {
                        var Qa = Nn;
                        Nn = Nn + 1 | 0;
                        var mi = ot + ct * Qa / Br;
                        Ti.add_utx5q5_k$(mi);
                    } while (Nn < ya);
                var Fr = Ti, xn = new Float64Array(Fr.get_size_woubt6_k$()), jr = new Float64Array(Fr.get_size_woubt6_k$()), ia = 0, Oa = Fr.get_size_woubt6_k$() - 1 | 0;
                if (ia <= Oa)
                    do {
                        var Va = ia;
                        ia = ia + 1 | 0;
                        var bn = ku(Te, Fr.get_c1px32_k$(Va));
                        if (bn.isEmpty_y1axqb_k$())
                            return null;
                        xn[Va] = Sn(bn), jr[Va] = ha(bn);
                    } while (ia <= Oa);
                var ka = 0;
                if (ka < Br)
                    do {
                        var fn = ka;
                        ka = ka + 1 | 0;
                        var cs = 0, Qs = 0, Jn = Te.iterator_jk1svi_k$();
                        e: for (; Jn.hasNext_bitz1p_k$();) {
                            var Sa = Jn.next_20eer_k$();
                            if (Sa.x_1 < Fr.get_c1px32_k$(fn) || Sa.x_1 > Fr.get_c1px32_k$(fn + 1 | 0))
                                continue e;
                            var Zn = (Sa.x_1 - Fr.get_c1px32_k$(fn)) / (Fr.get_c1px32_k$(fn + 1 | 0) - Fr.get_c1px32_k$(fn)), Vs = cs, $a = xn[fn] * (1 - Zn) + xn[fn + 1 | 0] * Zn - Sa.y_1;
                            cs = Math.max(Vs, $a);
                            var r = Qs, h = Sa.y_1 - jr[fn] * (1 - Zn) - jr[fn + 1 | 0] * Zn;
                            Qs = Math.max(r, h);
                        }
                        xn[fn] = xn[fn] - cs;
                        var $ = fn + 1 | 0;
                        xn[$] = xn[$] - cs, jr[fn] = jr[fn] + Qs;
                        var z = fn + 1 | 0;
                        jr[z] = jr[z] + Qs;
                    } while (ka < Br);
                var L = ae(), X = 0, pe = Fr.get_size_woubt6_k$() - 1 | 0;
                if (X <= pe)
                    do {
                        var je = X;
                        X = X + 1 | 0;
                        for (var Le = (xn[je] + jr[je]) * .5, Je = (jr[je] - xn[je]) * .5 + Dn, dt = .25 * S, kt = Math.max(Je, dt), at = kr([-1, 1]).iterator_jk1svi_k$(); at.hasNext_bitz1p_k$();) {
                            var Ut = at.next_20eer_k$(), cn = Le + kt * Ut, qa = ar(new Zt(Fr.get_c1px32_k$(je) * Xe - cn * Pe, Fr.get_c1px32_k$(je) * Pe + cn * Xe));
                            L.add_utx5q5_k$(qa);
                        }
                    } while (X <= pe);
                var Bn = ae(), Fa = 0;
                if (Fa < Br)
                    do {
                        var Pi = Fa;
                        Fa = Fa + 1 | 0;
                        var Hn = a(Pi, 2), Ta = Hn + 2 | 0, ei = Ta + 1 | 0, ti = Hn + 1 | 0;
                        if ((Pi % 2 | 0) === 0) {
                            var Pa = new xr(Hn, Ta, ei);
                            Bn.add_utx5q5_k$(Pa);
                            var Li = new xr(Hn, ei, ti);
                            Bn.add_utx5q5_k$(Li);
                        }
                        else {
                            var ds = new xr(Hn, Ta, ti);
                            Bn.add_utx5q5_k$(ds);
                            var gi = new xr(Ta, ei, ti);
                            Bn.add_utx5q5_k$(gi);
                        }
                    } while (Fa < Br);
                var La;
                e: {
                    var vi;
                    if (Qe(Bn, gt) ? vi = Bn.isEmpty_y1axqb_k$() : vi = !1, vi) {
                        La = !1;
                        break e;
                    }
                    for (var Fo = Bn.iterator_jk1svi_k$(); Fo.hasNext_bitz1p_k$();) {
                        var eo = Fo.next_20eer_k$();
                        if ($r(L.get_c1px32_k$(eo.a_1), L.get_c1px32_k$(eo.b_1), L.get_c1px32_k$(eo.c_1)) <= 1e-5) {
                            La = !0;
                            break e;
                        }
                    }
                    La = !1;
                }
                if (La)
                    return null;
                var To = Re(Fr), Po = W(K(To, 10)), Di = To.first_1, to = To.last_1;
                if (Di <= to)
                    do {
                        var _s = Di;
                        Di = Di + 1 | 0;
                        var Lo = _s, yl = a(Lo, 2);
                        Po.add_utx5q5_k$(yl);
                    } while (_s !== to);
                var wi = Po, Bi = qn(Re(Fr)), ps = W(K(Bi, 10)), yi = Bi.first_1, ro = Bi.last_1, Do = Bi.step_1;
                if (Do > 0 && yi <= ro || Do < 0 && ro <= yi)
                    do {
                        var Bo = yi;
                        yi = yi + Do | 0;
                        var Ho = Bo, kl = a(Ho, 2) + 1 | 0;
                        ps.add_utx5q5_k$(kl);
                    } while (Bo !== ro);
                for (var Da = Ia($t(wi, ps)), Yo = W(Da.length), no = 0, Eh = Da.length; no < Eh;) {
                    var Mh = Da[no];
                    no = no + 1 | 0;
                    var $l = L.get_c1px32_k$(Mh);
                    Yo.add_utx5q5_k$($l);
                }
                if (!Ri(Lt(Yo)))
                    return null;
                if (C) {
                    var ao = po(Da), io = W(K(ao, 10)), so = ao.first_1, oo = ao.last_1;
                    if (so <= oo)
                        do {
                            var ms = so;
                            so = so + 1 | 0;
                            var lo = ms, xl = yn(Da[lo], Da[(lo + 1 | 0) % Da.length | 0]);
                            io.add_utx5q5_k$(xl);
                        } while (ms !== oo);
                    var bl = Gi(io), Il = L.get_size_woubt6_k$();
                    if (!Jl(f, L, Bn, bl, Zr(Il)))
                        return null;
                }
                return new li(new Wa(L, Bn), Lt(Da), q(), q());
            }
            function Ul(f, m) {
                var w = m.length / 2 | 0, x = W(w), I = 0;
                if (I < w)
                    do {
                        var R = I;
                        I = I + 1 | 0;
                        var C = new Zt(m[a(R, 2)], m[a(R, 2) + 1 | 0]);
                        x.add_utx5q5_k$(C);
                    } while (I < w);
                return x;
            }
            function Yf(f, m, w, x) {
                var I = Re(m), R = W(K(I, 10)), C = I.first_1, S = I.last_1;
                if (C <= S)
                    do {
                        var T = C;
                        C = C + 1 | 0;
                        for (var D = T, U = m.get_c1px32_k$(((D + m.get_size_woubt6_k$() | 0) - 1 | 0) % m.get_size_woubt6_k$() | 0), Y = m.get_c1px32_k$(D), G = m.get_c1px32_k$((D + 1 | 0) % m.get_size_woubt6_k$() | 0), H = _r(tr(U, Y), 1e-8), Q = _r(tr(Y, G), 1e-8), V = -(Y.y_1 - U.y_1) / H - (G.y_1 - Y.y_1) / Q, te = (Y.x_1 - U.x_1) / H + (G.x_1 - Y.x_1) / Q, ee = i(V, te), Z = _r(ee, 1e-8), re = ae(), se = x.iterator_jk1svi_k$(); se.hasNext_bitz1p_k$();) {
                            var fe = se.next_20eer_k$();
                            fe !== m && re.add_utx5q5_k$(fe);
                        }
                        var ie;
                        e: {
                            var le = re.iterator_jk1svi_k$();
                            if (!le.hasNext_bitz1p_k$()) {
                                ie = null;
                                break e;
                            }
                            for (var de = le.next_20eer_k$(), ce = Ci(Y, de), ye = Math.sqrt(ce); le.hasNext_bitz1p_k$();) {
                                var ve = le.next_20eer_k$(), $e = Ci(Y, ve), xe = Math.sqrt($e), Ie = ye;
                                ye = Math.min(Ie, xe);
                            }
                            ie = ye;
                        }
                        var Ee = ie, Ce = Ee ?? 1 / 0, Se = Math.min(H, Q), Me = Math.min(Se, Ce) * .3, ze = pn(w, -Me, Me), Ne = ar(new Zt(Y.x_1 + V / Z * ze, Y.y_1 + te / Z * ze));
                        R.add_utx5q5_k$(Ne);
                    } while (T !== S);
                return R;
            }
            function gu(f, m, w, x, I, R, C) {
                var S = R * x, T;
                if (S > 1e-4) {
                    for (var D = W(K(m, 10)), U = m.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                        var Y = U.next_20eer_k$(), G = Yf(cr, Y, -S, $t(m, I));
                        D.add_utx5q5_k$(G);
                    }
                    T = D;
                }
                else
                    T = m;
                var H = T;
                if (!Ri(H))
                    return null;
                var Q = ul(f, H, w, C), V;
                if (Q == null)
                    return null;
                V = Q;
                for (var te = V, ee = { _v: 0 }, Z = W(K(H, 10)), re = H.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    for (var se = re.next_20eer_k$(), fe = 0, ie = se.get_size_woubt6_k$(), le = new Int32Array(ie); fe < ie;) {
                        var de = fe;
                        le[de] = ee._v + de | 0, fe = fe + 1 | 0;
                    }
                    ee._v = ee._v + se.get_size_woubt6_k$() | 0, Z.add_utx5q5_k$(le);
                }
                var ce = Z;
                return new li(te, ce, q(), q());
            }
            function Gf(f, m, w, x, I, R) {
                var C = Un.build_hz8kn9_k$(m.interleaved_1, I, x, R), S;
                if (C == null)
                    return null;
                S = C;
                for (var T = S, D = Un.rowStaggered_et5rm9_k$(I), U = W(K(T, 10)), Y = T.iterator_jk1svi_k$(); Y.hasNext_bitz1p_k$();) {
                    var G = Y.next_20eer_k$(), H = ha(G);
                    U.add_utx5q5_k$(H);
                }
                var Q = ul(f, U, w, !1), V;
                if (Q == null)
                    return null;
                V = Q;
                for (var te = V, ee = Ga(te.points_1), Z = Ga(te.triangles_1), re = { _v: 0 }, se = W(K(T, 10)), fe = T.iterator_jk1svi_k$(); fe.hasNext_bitz1p_k$();) {
                    for (var ie = fe.next_20eer_k$(), le = 0, de = ha(ie).get_size_woubt6_k$(), ce = new Int32Array(de); le < de;) {
                        var ye = le;
                        ce[ye] = re._v + ye | 0, le = le + 1 | 0;
                    }
                    re._v = re._v + ce.length | 0, se.add_utx5q5_k$(ce);
                }
                for (var ve = se, $e = W(K(T, 10)), xe = 0, Ie = T.iterator_jk1svi_k$(); Ie.hasNext_bitz1p_k$();) {
                    var Ee = Ie.next_20eer_k$(), Ce = xe;
                    xe = Ce + 1 | 0;
                    var Se = De(Ce), Me = Re(Ee), ze = W(K(Me, 10)), Ne = Me.first_1, Be = Me.last_1;
                    if (Ne <= Be)
                        do {
                            var Ye = Ne;
                            Ne = Ne + 1 | 0;
                            var Fe = Ye, Xe;
                            if (Fe === Dt(Ee))
                                Xe = ve.get_c1px32_k$(Se);
                            else {
                                for (var Pe = 0, He = Ee.get_c1px32_k$(Fe).get_size_woubt6_k$(), ut = new Int32Array(He); Pe < He;) {
                                    var We = Pe;
                                    ee.add_utx5q5_k$(Ee.get_c1px32_k$(Fe).get_c1px32_k$(We)), ut[We] = Dt(ee), Pe = Pe + 1 | 0;
                                }
                                Xe = ut;
                            }
                            var Ge = Xe;
                            ze.add_utx5q5_k$(Ge);
                        } while (Ye !== Be);
                    $e.add_utx5q5_k$(ze);
                }
                for (var Te = $e, Ve = Te.iterator_jk1svi_k$(); Ve.hasNext_bitz1p_k$();) {
                    var et = Ve.next_20eer_k$(), pt = Un.stripTriangles_rmzodi_k$(et, D);
                    Wt(Z, pt);
                }
                var st;
                e: {
                    var ot;
                    if (Qe(Z, gt) ? ot = Z.isEmpty_y1axqb_k$() : ot = !1, ot) {
                        st = !1;
                        break e;
                    }
                    for (var it = Z.iterator_jk1svi_k$(); it.hasNext_bitz1p_k$();) {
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
                for (var Ue = W(K(Te, 10)), rt = Te.iterator_jk1svi_k$(); rt.hasNext_bitz1p_k$();) {
                    var ct = rt.next_20eer_k$(), vt = Sn(ct);
                    Ue.add_utx5q5_k$(vt);
                }
                for (var lt = Ue, wt = ae(), Mt = Z.iterator_jk1svi_k$(); Mt.hasNext_bitz1p_k$();) {
                    var yt = Mt.next_20eer_k$(), bt = Qr(yt);
                    Wt(wt, bt);
                }
                for (var ft = new Mn(wt), Tt = Pl(ft), At = ae(), jt = lt.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                    var It = jt.next_20eer_k$(), Ct = po(It), zt = W(K(Ct, 10)), Xt = Ct.first_1, Bt = Ct.last_1;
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
                var Qt = Gi(At), Ot;
                e: {
                    if (Tt.isEmpty_y1axqb_k$()) {
                        Ot = !1;
                        break e;
                    }
                    for (var mr = Tt.get_entries_p20ztl_k$().iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                        var Et = mr.next_20eer_k$(), fr = Et.get_key_18j28a_k$(), Ft = Et.get_value_j01efc_k$();
                        if (Ft !== (Qt.contains_aljjnj_k$(fr) ? 1 : 2)) {
                            Ot = !0;
                            break e;
                        }
                    }
                    Ot = !1;
                }
                if (Ot)
                    return null;
                var Gt;
                if (I.equals(Fu())) {
                    for (var gr = W(K(Te, 10)), ir = Te.iterator_jk1svi_k$(); ir.hasNext_bitz1p_k$();) {
                        var sr = ir.next_20eer_k$(), vr = sr.get_c1px32_k$(1);
                        gr.add_utx5q5_k$(vr);
                    }
                    Gt = gr;
                }
                else
                    Gt = q();
                var rr = Gt;
                return new li(new Wa(ee, Z), lt, rr, ve);
            }
            function ul(f, m, w, x) { var I; return w instanceof oi ? I = Ns(f, m, w.points_1, w.spacing_1, x, y, w.unit_1) : w instanceof Ra ? I = Ri(m) ? Ns(f, m, eh(f, m, w.parameters_1, w.spacing_1, w.unit_1), w.spacing_1, x, y, w.unit_1) : null : w instanceof hn ? I = nr(f, m, w, x) : Nt(), I; }
            function nr(f, m, w, x) {
                if (!Ri(m))
                    return null;
                for (var I = ur.layout_wrt6m0_k$(w.kind_1, m, w.spacing_1, w.options_1), R = w.options_1.edgeRatio_1, C = Math.ceil(R), S = Rt(C) + 2 | 0, T = Math.max(4, S), D = ae(), U = m.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                    var Y = U.next_20eer_k$(), G = Re(Y), H = W(K(G, 10)), Q = G.first_1, V = G.last_1;
                    if (Q <= V)
                        do {
                            var te = Q;
                            Q = Q + 1 | 0;
                            var ee = te, Z = tr(Y.get_c1px32_k$(ee), Y.get_c1px32_k$((ee + 1 | 0) % Y.get_size_woubt6_k$() | 0));
                            H.add_utx5q5_k$(Z);
                        } while (te !== V);
                    var re = H;
                    Wt(D, re);
                }
                var se = u(D), fe = se.get_c1px32_k$(se.get_size_woubt6_k$() / 2 | 0);
                if (I == null)
                    return xo(m, I, w, x);
                for (var ie = 0, le = m.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                    var de = le.next_20eer_k$(), ce = ie;
                    ie = ce + de.get_size_woubt6_k$() | 0;
                }
                for (var ye = ie, ve = Ga(I.points_1), $e = Ga(I.triangles_1), xe = I.regions_1.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                    for (var Ie = xe.next_20eer_k$(), Ee = Ie.loops_1, Ce = W(K(Ee, 10)), Se = Ee.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                        for (var Me = Se.next_20eer_k$(), ze = W(Me.length), Ne = 0, Be = Me.length; Ne < Be;) {
                            var Ye = Me[Ne];
                            Ne = Ne + 1 | 0;
                            var Fe = ve.get_c1px32_k$(Ye);
                            ze.add_utx5q5_k$(Fe);
                        }
                        Ce.add_utx5q5_k$(ze);
                    }
                    for (var Xe = Ce, Pe = Ie.loops_1, He = ae(), ut = Pe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                        var We = ut.next_20eer_k$(), Ge = tu(We);
                        Wt(He, Ge);
                    }
                    for (var Te = He, Ve = W(K(Te, 10)), et = Te.iterator_jk1svi_k$(); et.hasNext_bitz1p_k$();) {
                        var pt = et.next_20eer_k$(), st = x && pt < ye;
                        Ve.add_utx5q5_k$(st);
                    }
                    var ot = ru(Ve), it = Ie.candidates_1, tt = it, nt;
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
                    var vt = Ns(f, Xe, tt, Ie.spacing_1, nt, ot, w.unit_1), lt;
                    if (vt == null)
                        return xo(m, I, w, x);
                    lt = vt;
                    var wt = lt, Mt = 0;
                    if (Mt < 3)
                        e: do {
                            Mt = Mt + 1 | 0;
                            var yt = wt, bt = Ie.spacing_1 * .8660254037844386, ft = Xf(f, yt, T, bt, fe, Ke(Te, ye));
                            if (ft.isEmpty_y1axqb_k$())
                                break e;
                            it = $t(it, ft);
                            var Tt = it, At;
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
                            var zt = Ns(f, Xe, Tt, Ie.spacing_1, At, ot, w.unit_1), Xt;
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
                    var Et = Ht, fr = wt.points_1.get_size_woubt6_k$();
                    if (Et < fr)
                        do {
                            var Ft = Et;
                            Et = Et + 1 | 0;
                            var Gt = wt.points_1.get_c1px32_k$(Ft);
                            ve.add_utx5q5_k$(Gt), Bt[Ft] = Dt(ve);
                        } while (Et < fr);
                    for (var gr = wt.triangles_1, ir = W(K(gr, 10)), sr = gr.iterator_jk1svi_k$(); sr.hasNext_bitz1p_k$();) {
                        var vr = sr.next_20eer_k$(), rr = new xr(Bt[vr.a_1], Bt[vr.b_1], Bt[vr.c_1]);
                        ir.add_utx5q5_k$(rr);
                    }
                    Wt($e, ir);
                }
                var br;
                e: {
                    var Ir;
                    if (Qe($e, gt) ? Ir = $e.isEmpty_y1axqb_k$() : Ir = !1, Ir) {
                        br = !1;
                        break e;
                    }
                    for (var Ar = $e.iterator_jk1svi_k$(); Ar.hasNext_bitz1p_k$();) {
                        var Xr = Ar.next_20eer_k$(), Sr = $r(ve.get_c1px32_k$(Xr.a_1), ve.get_c1px32_k$(Xr.b_1), ve.get_c1px32_k$(Xr.c_1));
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
                var Kr = new Ji(Rr), on = Pl(Kr), en, kn;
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
                        if (Qe(qr, gt) ? Or = qr.isEmpty_y1axqb_k$() : Or = !1, Or) {
                            Dn = !1;
                            break e;
                        }
                        for (var gn = qr.iterator_jk1svi_k$(); gn.hasNext_bitz1p_k$();) {
                            var $n = gn.next_20eer_k$();
                            if (!(Qe(on, Pf) ? on : Tf()).containsKey_aw81wo_k$($n)) {
                                Dn = !0;
                                break e;
                            }
                        }
                        Dn = !1;
                    }
                    en = Dn;
                }
                return en || ((ve.get_size_woubt6_k$() - on.get_size_woubt6_k$() | 0) + $e.get_size_woubt6_k$() | 0) !== (2 - m.get_size_woubt6_k$() | 0) ? xo(m, I, w, x) : new Wa(ve, $e);
            }
            function Xf(f, m, w, x, I, R) {
                for (var C = Xa(), S = m.triangles_1.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();)
                    for (var T = S.next_20eer_k$(), D = new Int32Array([T.a_1, T.b_1, T.c_1]), U = 0, Y = D.length; U < Y;) {
                        var G = D[U];
                        U = U + 1 | 0;
                        var H = C.get_wei43m_k$(G), Q;
                        if (H == null) {
                            var V = rl();
                            C.put_4fpzoq_k$(G, V), Q = V;
                        }
                        else
                            Q = H;
                        var te = Q, ee = kr([T.a_1, T.b_1, T.c_1]);
                        Wt(te, ee);
                    }
                for (var Z = ae(), re = C.get_entries_p20ztl_k$().iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                    var se = re.next_20eer_k$(), fe;
                    e: {
                        var ie = se.get_key_18j28a_k$(), le = se.get_value_j01efc_k$();
                        if (R(ie)) {
                            fe = null;
                            break e;
                        }
                        for (var de = ae(), ce = le.iterator_jk1svi_k$(); ce.hasNext_bitz1p_k$();) {
                            var ye = ce.next_20eer_k$();
                            R(ye) && de.add_utx5q5_k$(ye);
                        }
                        var ve = de;
                        if (ve.get_size_woubt6_k$() <= w) {
                            fe = null;
                            break e;
                        }
                        for (var $e = 0, xe = ve.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                            var Ie = xe.next_20eer_k$(), Ee = $e;
                            $e = Ee + m.points_1.get_c1px32_k$(Ie).x_1;
                        }
                        for (var Ce = $e / ve.get_size_woubt6_k$(), Se = 0, Me = ve.iterator_jk1svi_k$(); Me.hasNext_bitz1p_k$();) {
                            var ze = Me.next_20eer_k$(), Ne = Se;
                            Se = Ne + m.points_1.get_c1px32_k$(ze).y_1;
                        }
                        var Be = Se, Ye = new Zt(Ce, Be / ve.get_size_woubt6_k$()), Fe = tr(Ye, m.points_1.get_c1px32_k$(ie)), Xe = Fe * .5, Pe = Math.min(x, Xe);
                        if (Pe < I) {
                            fe = null;
                            break e;
                        }
                        fe = Gr(Ye, m.points_1.get_c1px32_k$(ie), Pe / Fe);
                    }
                    var He = fe;
                    He == null || Z.add_utx5q5_k$(He);
                }
                return Z;
            }
            function Uf(f, m) {
                for (var w = ni(m), x = 0, I = W(K(m, 10)), R = m.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var C = R.next_20eer_k$(), S = C.get_size_woubt6_k$(), T = W(S), D = 0;
                    if (D < S)
                        do {
                            var U = D;
                            D = D + 1 | 0;
                            var Y = x + U | 0;
                            T.add_utx5q5_k$(Y);
                        } while (D < S);
                    x = x + C.get_size_woubt6_k$() | 0, I.add_utx5q5_k$(T);
                }
                for (var G = I, H = Ga(Sn(G)), Q = bs(G, 1), V = Vf(w), te = new O(V), ee = nu(Q, te).iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                    var Z = ee.next_20eer_k$(), re;
                    e: {
                        var se = Z.iterator_jk1svi_k$();
                        if (!se.hasNext_bitz1p_k$())
                            throw yr();
                        var fe = se.next_20eer_k$();
                        if (!se.hasNext_bitz1p_k$()) {
                            re = fe;
                            break e;
                        }
                        var ie = fe, le = w.get_c1px32_k$(ie).x_1;
                        do {
                            var de = se.next_20eer_k$(), ce = w.get_c1px32_k$(de).x_1;
                            qe(le, ce) < 0 && (fe = de, le = ce);
                        } while (se.hasNext_bitz1p_k$());
                        re = fe;
                    }
                    var ye = re, ve = w.get_c1px32_k$(ye), $e = ri(H), xe = ec(ve, w), Ie = new O(xe), Ee = nu($e, Ie), Ce;
                    e: {
                        for (var Se = Ee.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                            var Me = Se.next_20eer_k$(), ze = w.get_c1px32_k$(Me), Ne;
                            if (es(Gr(ve, ze, .5), m)) {
                                var Be = $t(G, Lt(H)), Ye;
                                t: {
                                    var Fe;
                                    if (Qe(Be, gt) ? Fe = Be.isEmpty_y1axqb_k$() : Fe = !1, Fe) {
                                        Ye = !0;
                                        break t;
                                    }
                                    for (var Xe = Be.iterator_jk1svi_k$(); Xe.hasNext_bitz1p_k$();) {
                                        var Pe = Xe.next_20eer_k$(), He = Re(Pe), ut;
                                        r: {
                                            var We;
                                            if (Qe(He, gt) ? We = He.isEmpty_y1axqb_k$() : We = !1, We) {
                                                ut = !0;
                                                break r;
                                            }
                                            var Ge = He.first_1, Te = He.last_1;
                                            if (Ge <= Te)
                                                do {
                                                    var Ve = Ge;
                                                    Ge = Ge + 1 | 0;
                                                    var et = Ve, pt = Pe.get_c1px32_k$(et), st = Pe.get_c1px32_k$((et + 1 | 0) % Pe.get_size_woubt6_k$() | 0);
                                                    if (!(!An(ve, ze, w.get_c1px32_k$(pt), w.get_c1px32_k$(st)) && (pt === ye || pt === Me || !ji(w.get_c1px32_k$(pt), ve, ze)) && (st === ye || st === Me || !ji(w.get_c1px32_k$(st), ve, ze)))) {
                                                        ut = !1;
                                                        break r;
                                                    }
                                                } while (Ve !== Te);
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
                    var tt = it, nt = H.indexOf_si1fv9_k$(tt), Ue = Z.indexOf_si1fv9_k$(ye), rt = Z.get_size_woubt6_k$(), ct = W(rt), vt = 0;
                    if (vt < rt)
                        do {
                            var lt = vt;
                            vt = vt + 1 | 0;
                            var wt = Z.get_c1px32_k$((Ue + lt | 0) % Z.get_size_woubt6_k$() | 0);
                            ct.add_utx5q5_k$(wt);
                        } while (vt < rt);
                    var Mt = $t(ct, kr([ye, tt]));
                    H.addAll_h0epyi_k$(nt + 1 | 0, Mt);
                }
                return H;
            }
            function Wf(f, m, w, x) {
                var I = m.length / 2 | 0, R = W(I), C = 0;
                if (C < I)
                    do {
                        var S = C;
                        C = C + 1 | 0;
                        var T = new Zt(m[a(S, 2)], m[a(S, 2) + 1 | 0]);
                        R.add_utx5q5_k$(T);
                    } while (C < I);
                var D = R, U = 0;
                if (U < 2)
                    do
                        U = U + 1 | 0, D = Kf(cr, D);
                    while (U < 2);
                for (var Y = new Float64Array([1, .55, .25, 0]), G = 0, H = Y.length; G < H;) {
                    var Q = Y[G];
                    G = G + 1 | 0;
                    var V = ko(f, D, w, Q, x), te = Re(V), ee;
                    e: {
                        var Z;
                        if (Qe(te, gt) ? Z = te.isEmpty_y1axqb_k$() : Z = !1, Z) {
                            ee = !1;
                            break e;
                        }
                        var re = te.first_1, se = te.last_1;
                        if (re <= se)
                            do {
                                var fe = re;
                                re = re + 1 | 0;
                                var ie = fe;
                                if (tr(V.get_c1px32_k$(ie), V.get_c1px32_k$((ie + 1 | 0) % V.get_size_woubt6_k$() | 0)) < .075) {
                                    ee = !0;
                                    break e;
                                }
                            } while (fe !== se);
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
                        var R = I;
                        I = I + 1 | 0;
                        var C = m.get_c1px32_k$(((R - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), S = m.get_c1px32_k$(R), T = m.get_c1px32_k$((R + 1 | 0) % m.get_size_woubt6_k$() | 0), D = S.x_1 - C.x_1, U = S.y_1 - C.y_1, Y = T.x_1 - S.x_1, G = T.y_1 - S.y_1, H = i(D, U), Q = _r(H, 1e-8), V = i(Y, G), te = _r(V, 1e-8), ee = pn((D * Y + U * G) / (Q * te), -1, 1), Z = Math.acos(ee) / 3.141592653589793, re = (C.x_1 + S.x_1 * 2 + T.x_1) * .25, se = (C.y_1 + S.y_1 * 2 + T.y_1) * .25, fe = re - S.x_1, ie = se - S.y_1, le = i(fe, ie), de = .55 * (1 - Z * .62), ce;
                        le > de && le > 1e-8 ? ce = de / le : ce = 1;
                        var ye = ce, ve = new Zt(S.x_1 + fe * ye, S.y_1 + ie * ye);
                        x.add_utx5q5_k$(ve);
                    } while (I < w);
                return x;
            }
            function ko(f, m, w, x, I) {
                if (m.get_size_woubt6_k$() < 3)
                    return q();
                var R = m.get_size_woubt6_k$(), C = W(R), S = 0;
                if (S < R)
                    do {
                        var T = S;
                        S = S + 1 | 0;
                        var D = m.get_c1px32_k$(((T - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), U = m.get_c1px32_k$((T + 1 | 0) % m.get_size_woubt6_k$() | 0), Y = U.x_1 - D.x_1, G = U.y_1 - D.y_1, H = i(Y, G), Q = _r(H, 1e-8), V = new Zt((U.x_1 - D.x_1) / Q, (U.y_1 - D.y_1) / Q);
                        C.add_utx5q5_k$(V);
                    } while (S < R);
                for (var te = C, ee = 0, Z = m.get_size_woubt6_k$(), re = new Float64Array(Z); ee < Z;) {
                    var se = ee, fe = m.get_c1px32_k$(((se - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0), ie = m.get_c1px32_k$(se), le = m.get_c1px32_k$((se + 1 | 0) % m.get_size_woubt6_k$() | 0), de = ie.x_1 - fe.x_1, ce = ie.y_1 - fe.y_1, ye = le.x_1 - ie.x_1, ve = le.y_1 - ie.y_1, $e = i(de, ce), xe = _r($e, 1e-8), Ie = i(ye, ve), Ee = _r(Ie, 1e-8), Ce = pn((de * ye + ce * ve) / (xe * Ee), -1, 1), Se = Math.acos(Ce), Me = Se / 3.141592653589793;
                    re[se] = Math.min(xe, Ee) * .24 * (1 - Me * .8) * x, ee = ee + 1 | 0;
                }
                for (var ze = re, Ne = 10 * I, Be = 3.5 * I, Ye = w * .14, Fe = Math.max(Be, Ye), Xe = Math.min(Ne, Fe), Pe = 0, He = m.get_size_woubt6_k$(), ut = new Float64Array(He); Pe < He;) {
                    var We = Pe;
                    ut[We] = vu(cr, m, We, Xe), Pe = Pe + 1 | 0;
                }
                for (var Ge = ut, Te = 0, Ve = m.get_size_woubt6_k$(), et = Is(Ve); Te < Ve;) {
                    var pt = Te;
                    et[pt] = Ge[pt] >= 1.2, Te = Te + 1 | 0;
                }
                var st = et, ot = m.get_size_woubt6_k$(), it = W(ot), tt = 0;
                if (tt < ot)
                    do {
                        var nt = tt;
                        tt = tt + 1 | 0;
                        var Ue = (nt + 1 | 0) % m.get_size_woubt6_k$() | 0, rt = m.get_c1px32_k$(Ue).x_1 - m.get_c1px32_k$(nt).x_1, ct = m.get_c1px32_k$(Ue).y_1 - m.get_c1px32_k$(nt).y_1, vt = i(rt, ct), lt = ze[nt], wt = vt / 3, Mt = Math.min(lt, wt), yt = ze[Ue], bt = vt / 3, ft = Math.min(yt, bt), Tt = st[nt] ? Ss(m.get_c1px32_k$(nt), m.get_c1px32_k$(Ue)) : te.get_c1px32_k$(nt), At = st[Ue] ? Ss(m.get_c1px32_k$(nt), m.get_c1px32_k$(Ue)) : te.get_c1px32_k$(Ue), jt = new Cs(m.get_c1px32_k$(nt), new Zt(m.get_c1px32_k$(nt).x_1 + Tt.x_1 * Mt, m.get_c1px32_k$(nt).y_1 + Tt.y_1 * Mt), new Zt(m.get_c1px32_k$(Ue).x_1 - At.x_1 * ft, m.get_c1px32_k$(Ue).y_1 - At.y_1 * ft), m.get_c1px32_k$(Ue));
                        it.add_utx5q5_k$(jt);
                    } while (tt < ot);
                for (var It = it, Ct = ae(), zt = new Int32Array(It.get_size_woubt6_k$()), Xt = It.iterator_jk1svi_k$(), Bt = 0; Xt.hasNext_bitz1p_k$();) {
                    var Ht = Bt;
                    Bt = Bt + 1 | 0;
                    var ht = Xt.next_20eer_k$();
                    zt[Ht] = Ct.get_size_woubt6_k$();
                    var Vt = tr(ht.p0__1, ht.c1__1) + tr(ht.c1__1, ht.c2__1) + tr(ht.c2__1, ht.p1__1), Yt = 1.25 * I, Qt = 3 * I, Ot = w * .08, mr = Math.min(Qt, Ot), Et = Math.max(Yt, mr), fr = Vt / Et, Ft = Math.ceil(fr), Gt = B(Rt(Ft), 6, 128), gr = 0;
                    if (gr < Gt)
                        do {
                            var ir = gr;
                            gr = gr + 1 | 0;
                            var sr = th(f, ht, ir / Gt);
                            Ct.add_utx5q5_k$(sr);
                        } while (gr < Gt);
                }
                if (Ct.get_size_woubt6_k$() < 3)
                    return q();
                for (var vr = 0, rr = Ct.get_size_woubt6_k$(), br = new Float64Array(rr); vr < rr;) {
                    var Ir = vr, Ar = Ct.get_c1px32_k$(((Ir - 1 | 0) + Ct.get_size_woubt6_k$() | 0) % Ct.get_size_woubt6_k$() | 0), Xr = Ct.get_c1px32_k$(Ir), Sr = Ct.get_c1px32_k$((Ir + 1 | 0) % Ct.get_size_woubt6_k$() | 0), Er = Xr.x_1 - Ar.x_1, qr = Xr.y_1 - Ar.y_1, Nr = Sr.x_1 - Xr.x_1, Ur = Sr.y_1 - Xr.y_1, zr = i(Er, qr), Wr = _r(zr, 1e-8), Lr = i(Nr, Ur), Jr = _r(Lr, 1e-8), Rr = pn((Er * Nr + qr * Ur) / (Wr * Jr), -1, 1), jn = Math.acos(Rr), Vr = (Wr + Jr) * .5, Dr = jn / Vr, Kr;
                    if (Dr <= 1e-7)
                        Kr = w;
                    else {
                        var on = 6.8 * I / Dr;
                        Kr = Math.sqrt(on);
                    }
                    var en = Kr, kn = 3.5 * I, Pn = w / 12, Ln = Math.max(kn, Pn), wa = pn(en, Ln, w);
                    br[Ir] = pn(w / wa, 1, 12), vr = vr + 1 | 0;
                }
                var na = br, Dn = new Float64Array(Ct.get_size_woubt6_k$() + 1 | 0), Or = 0, gn = Ct.get_size_woubt6_k$() - 1 | 0;
                if (Or <= gn)
                    do {
                        var $n = Or;
                        Or = Or + 1 | 0;
                        var Kn = ($n + 1 | 0) % Ct.get_size_woubt6_k$() | 0, vn = (na[$n] + na[Kn]) * .5;
                        Dn[$n + 1 | 0] = Dn[$n] + tr(Ct.get_c1px32_k$($n), Ct.get_c1px32_k$(Kn)) * vn;
                    } while (Or <= gn);
                var Cn = fa([0]), aa = 0, Br = m.get_size_woubt6_k$() - 1 | 0;
                if (aa <= Br)
                    do {
                        var ya = aa;
                        aa = aa + 1 | 0, Ge[ya] >= .7 && Cn.plusAssign_b6hx6c_k$(zt[ya]);
                    } while (aa <= Br);
                return Wl(f, Ct, Dn, Cn.toList_edfyo7_k$(), w);
            }
            function vu(f, m, w, x) {
                for (var I = w, R = 0, C = 0; R < x && C < (m.get_size_woubt6_k$() - 1 | 0);) {
                    var S = ((I - 1 | 0) + m.get_size_woubt6_k$() | 0) % m.get_size_woubt6_k$() | 0;
                    R = R + tr(m.get_c1px32_k$(I), m.get_c1px32_k$(S)), I = S, C = C + 1 | 0;
                }
                var T = w, D = 0;
                for (C = 0; D < x && C < (m.get_size_woubt6_k$() - 1 | 0);) {
                    var U = (T + 1 | 0) % m.get_size_woubt6_k$() | 0;
                    D = D + tr(m.get_c1px32_k$(T), m.get_c1px32_k$(U)), T = U, C = C + 1 | 0;
                }
                var Y = m.get_c1px32_k$(w), G = Y.x_1 - m.get_c1px32_k$(I).x_1, H = Y.y_1 - m.get_c1px32_k$(I).y_1, Q = m.get_c1px32_k$(T).x_1 - Y.x_1, V = m.get_c1px32_k$(T).y_1 - Y.y_1, te = i(G, H), ee = _r(te, 1e-8), Z = i(Q, V), re = _r(Z, 1e-8), se = pn((G * Q + H * V) / (ee * re), -1, 1);
                return Math.acos(se);
            }
            function Wl(f, m, w, x, I) {
                var R = Ll(w);
                if (R <= 1e-8)
                    return q();
                var C = ae(), S = 0, T = 0, D = x.get_size_woubt6_k$() - 1 | 0;
                if (T <= D)
                    do {
                        var U = T;
                        T = T + 1 | 0;
                        var Y = x.get_c1px32_k$(U), G = x.get_c1px32_k$((U + 1 | 0) % x.get_size_woubt6_k$() | 0), H = w[Y], Q = G > Y ? w[G] : R + w[G], V = _r(Q - H, 1e-8), te = V / I, ee = Math.ceil(te), Z = me(Rt(ee), x.get_size_woubt6_k$() === 1 ? 3 : 1);
                        S = S + Z | 0;
                        var re = 0, se = a(Z, 2);
                        if (re < se)
                            do {
                                var fe = re;
                                re = re + 1 | 0;
                                var ie = H + V * fe / a(Z, 2), le = Jf(f, m, w, ie);
                                C.add_utx5q5_k$(le);
                            } while (re < se);
                    } while (T <= D);
                if (S > 480 && x.get_size_woubt6_k$() < 480) {
                    var de = S / 480, ce = Math.max(1.1, de);
                    return Wl(f, m, w, x, I * ce);
                }
                return C;
            }
            function Jf(f, m, w, x) {
                for (var I = Ll(w), R = (x % I + I) % I, C = 0, S = m.get_size_woubt6_k$() - 1 | 0; C < S;) {
                    var T = ((C + S | 0) + 1 | 0) >>> 1 | 0;
                    w[T] <= R ? C = T : S = T - 1 | 0;
                }
                var D = (C + 1 | 0) % m.get_size_woubt6_k$() | 0, U = _r(w[C + 1 | 0] - w[C], 1e-8);
                return Gr(m.get_c1px32_k$(C), m.get_c1px32_k$(D), (R - w[C]) / U);
            }
            function Ns(f, m, w, x, I, R, C) {
                if (R = R === y ? null : R, C = C === y ? 1 : C, !Ri(m))
                    return null;
                var S = Ga(ni(m)), T = Uf(f, m), D;
                if (T == null)
                    return null;
                D = T;
                for (var U = D, Y = W(K(U, 10)), G = U.iterator_jk1svi_k$(); G.hasNext_bitz1p_k$();) {
                    var H = G.next_20eer_k$(), Q = S.get_c1px32_k$(H);
                    Y.add_utx5q5_k$(Q);
                }
                var V = pr(f, Y), te;
                if (V == null)
                    te = null;
                else {
                    for (var ee = W(K(V, 10)), Z = V.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                        var re = Z.next_20eer_k$(), se = new xr(U.get_c1px32_k$(re.a_1), U.get_c1px32_k$(re.b_1), U.get_c1px32_k$(re.c_1));
                        ee.add_utx5q5_k$(se);
                    }
                    te = ee;
                }
                var fe = te, ie = fe == null ? null : Ga(fe), le;
                if (ie == null)
                    return null;
                le = ie;
                for (var de = le, ce = 0, ye = rl(), ve = m.iterator_jk1svi_k$(); ve.hasNext_bitz1p_k$();) {
                    var $e = ve.next_20eer_k$(), xe = 0, Ie = $e.get_size_woubt6_k$() - 1 | 0;
                    if (xe <= Ie)
                        do {
                            var Ee = xe;
                            xe = xe + 1 | 0;
                            var Ce = yn(ce + Ee | 0, ce + ((Ee + 1 | 0) % $e.get_size_woubt6_k$() | 0) | 0);
                            ye.add_utx5q5_k$(Ce);
                        } while (xe <= Ie);
                    ce = ce + $e.get_size_woubt6_k$() | 0;
                }
                for (var Se = w.iterator_jk1svi_k$(); Se.hasNext_bitz1p_k$();) {
                    var Me = Se.next_20eer_k$(), ze;
                    if (es(Me, m)) {
                        var Ne;
                        e: {
                            var Be;
                            if (Qe(m, gt) ? Be = m.isEmpty_y1axqb_k$() : Be = !1, Be) {
                                Ne = !0;
                                break e;
                            }
                            for (var Ye = m.iterator_jk1svi_k$(); Ye.hasNext_bitz1p_k$();) {
                                var Fe = Ye.next_20eer_k$();
                                if (!(Ci(Me, Fe) > C * C)) {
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
                    ze && Fn(f, Me, S, de);
                }
                for (var Xe = 0, Pe = m.iterator_jk1svi_k$(); Pe.hasNext_bitz1p_k$();) {
                    var He = Pe.next_20eer_k$(), ut = Xe;
                    Xe = ut + He.get_size_woubt6_k$() | 0;
                }
                var We = Xe, Ge = Mi(We, R);
                Jt(f, S, de, ye, Ge, I);
                var Te = 512, Ve = 0;
                if (Ve < 4)
                    e: do {
                        if (Ve = Ve + 1 | 0, Te <= 0)
                            break e;
                        var et = Kl(f, S, de, ye, x, Te);
                        if (et === 0)
                            break e;
                        Te = Te - et | 0, Jt(f, S, de, ye, Ge, I);
                    } while (Ve < 4);
                if (I && !Jl(f, S, de, ye, Ge))
                    return null;
                var pt;
                e: {
                    var st;
                    if (Qe(de, gt) ? st = de.isEmpty_y1axqb_k$() : st = !1, st) {
                        pt = !1;
                        break e;
                    }
                    for (var ot = de.iterator_jk1svi_k$(); ot.hasNext_bitz1p_k$();) {
                        var it = ot.next_20eer_k$(), tt = $r(S.get_c1px32_k$(it.a_1), S.get_c1px32_k$(it.b_1), S.get_c1px32_k$(it.c_1));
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
                for (var vt = new mn(nt), lt = Pl(vt), wt, Mt = Dl(), yt = lt.get_entries_p20ztl_k$().iterator_jk1svi_k$(); yt.hasNext_bitz1p_k$();) {
                    var bt = yt.next_20eer_k$();
                    bt.get_value_j01efc_k$() === 1 && Mt.put_4fpzoq_k$(bt.get_key_18j28a_k$(), bt.get_value_j01efc_k$());
                }
                if (!ne(Mt.get_keys_wop4xp_k$(), ye))
                    wt = !0;
                else {
                    var ft = lt.get_values_ksazhn_k$(), Tt;
                    e: {
                        var At;
                        if (Qe(ft, gt) ? At = ft.isEmpty_y1axqb_k$() : At = !1, At) {
                            Tt = !1;
                            break e;
                        }
                        for (var jt = ft.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                            var It = jt.next_20eer_k$();
                            if (!(1 <= It && It <= 2)) {
                                Tt = !0;
                                break e;
                            }
                        }
                        Tt = !1;
                    }
                    wt = Tt;
                }
                return wt || ((S.get_size_woubt6_k$() - lt.get_size_woubt6_k$() | 0) + de.get_size_woubt6_k$() | 0) !== (2 - m.get_size_woubt6_k$() | 0) ? null : new Wa(S, de);
            }
            function Kl(f, m, w, x, I, R) {
                if (R <= 0)
                    return 0;
                var C = I * I * 1.72 * 1.72, S = 0;
                e: for (; S < R;) {
                    var T = En(w), D = wr(T, ja), U = Ma(Ea(D, tc(x))), Y;
                    t: {
                        var G = U.iterator_jk1svi_k$();
                        if (!G.hasNext_bitz1p_k$()) {
                            Y = null;
                            break t;
                        }
                        var H = G.next_20eer_k$();
                        if (!G.hasNext_bitz1p_k$()) {
                            Y = H;
                            break t;
                        }
                        var Q = H, V = Pr(m.get_c1px32_k$(Q.low_1), m.get_c1px32_k$(Q.high_1));
                        do {
                            var te = G.next_20eer_k$(), ee = Pr(m.get_c1px32_k$(te.low_1), m.get_c1px32_k$(te.high_1));
                            qe(V, ee) < 0 && (H = te, V = ee);
                        } while (G.hasNext_bitz1p_k$());
                        Y = H;
                    }
                    var Z = Y, re;
                    if (Z == null)
                        break e;
                    re = Z;
                    var se = re, fe = Pr(m.get_c1px32_k$(se.low_1), m.get_c1px32_k$(se.high_1));
                    if (fe <= C)
                        break e;
                    var ie = Gr(m.get_c1px32_k$(se.low_1), m.get_c1px32_k$(se.high_1), .5);
                    if (!Fn(f, ie, m, w))
                        break e;
                    S = S + 1 | 0;
                }
                return S;
            }
            function Jl(f, m, w, x, I) {
                for (;;) {
                    var R = En(w), C = wr(R, $u), S;
                    e: {
                        for (var T = C.iterator_jk1svi_k$(); T.hasNext_bitz1p_k$();) {
                            var D = T.next_20eer_k$();
                            if (I(D.low_1) && I(D.high_1) && !x.contains_aljjnj_k$(D)) {
                                S = D;
                                break e;
                            }
                        }
                        S = null;
                    }
                    var U = S, Y;
                    if (U == null)
                        return !0;
                    Y = U;
                    var G = Y;
                    if (!wn(f, G, m, w))
                        return !1;
                }
            }
            function wn(f, m, w, x) {
                var I = ar(Gr(w.get_c1px32_k$(m.low_1), w.get_c1px32_k$(m.high_1), .5)), R;
                e: {
                    var C;
                    if (Qe(w, gt) ? C = w.isEmpty_y1axqb_k$() : C = !1, C) {
                        R = !1;
                        break e;
                    }
                    for (var S = w.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                        var T = S.next_20eer_k$();
                        if (Pr(T, I) < 1e-8) {
                            R = !0;
                            break e;
                        }
                    }
                    R = !1;
                }
                if (R)
                    return !1;
                var D = Re(x), U = ae(), Y = D.first_1, G = D.last_1;
                if (Y <= G)
                    do {
                        var H = Y;
                        Y = Y + 1 | 0;
                        var Q = H;
                        Qr(x.get_c1px32_k$(Q)).contains_aljjnj_k$(m) && U.add_utx5q5_k$(H);
                    } while (H !== G);
                var V = U;
                if (V.isEmpty_y1axqb_k$())
                    return !1;
                for (var te = w.get_size_woubt6_k$(), ee = ae(), Z = V.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                    var re = Z.next_20eer_k$(), se = di(x.get_c1px32_k$(re), m), fe = kr([new xr(m.low_1, te, se), new xr(te, m.high_1, se)]);
                    Wt(ee, fe);
                }
                var ie = ee;
                w.add_utx5q5_k$(I);
                var le;
                e: {
                    var de;
                    if (Qe(ie, gt) ? de = ie.isEmpty_y1axqb_k$() : de = !1, de) {
                        le = !1;
                        break e;
                    }
                    for (var ce = ie.iterator_jk1svi_k$(); ce.hasNext_bitz1p_k$();) {
                        var ye = ce.next_20eer_k$(), ve = $r(w.get_c1px32_k$(ye.a_1), w.get_c1px32_k$(ye.b_1), w.get_c1px32_k$(ye.c_1));
                        if (Math.abs(ve) < 1e-5) {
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
                var w = ci(m) >= 0 ? 1 : -1, x = Lf(Re(m)), I = ae(), R = a(m.get_size_woubt6_k$(), m.get_size_woubt6_k$()), C = 0;
                e: for (;;) {
                    var S;
                    if (x.get_size_woubt6_k$() > 3) {
                        var T = R;
                        R = T - 1 | 0, S = T > 0;
                    }
                    else
                        S = !1;
                    if (!S)
                        break e;
                    var D = !1, U = 0, Y = x.get_size_woubt6_k$() - 1 | 0;
                    if (U <= Y)
                        t: do {
                            var G = U;
                            U = U + 1 | 0;
                            var H = (C + G | 0) % x.get_size_woubt6_k$() | 0, Q = x.get_c1px32_k$(((H - 1 | 0) + x.get_size_woubt6_k$() | 0) % x.get_size_woubt6_k$() | 0), V = x.get_c1px32_k$(H), te = x.get_c1px32_k$((H + 1 | 0) % x.get_size_woubt6_k$() | 0);
                            if ($r(m.get_c1px32_k$(Q), m.get_c1px32_k$(V), m.get_c1px32_k$(te)) * w <= 1e-8)
                                continue t;
                            var ee = !1, Z = x.iterator_jk1svi_k$();
                            r: for (; Z.hasNext_bitz1p_k$();) {
                                var re = Z.next_20eer_k$();
                                if (m.get_c1px32_k$(re).equals(m.get_c1px32_k$(Q)) || m.get_c1px32_k$(re).equals(m.get_c1px32_k$(V)) || m.get_c1px32_k$(re).equals(m.get_c1px32_k$(te)))
                                    continue r;
                                if (fh(m.get_c1px32_k$(re), m.get_c1px32_k$(Q), m.get_c1px32_k$(V), m.get_c1px32_k$(te))) {
                                    ee = !0;
                                    break r;
                                }
                            }
                            if (ee)
                                continue t;
                            var se = new xr(Q, V, te);
                            I.add_utx5q5_k$(se), x.removeAt_6niowx_k$(H), C = ((H - 1 | 0) + x.get_size_woubt6_k$() | 0) % x.get_size_woubt6_k$() | 0, D = !0;
                            break t;
                        } while (U <= Y);
                    if (!D)
                        return null;
                }
                var fe;
                if (x.get_size_woubt6_k$() === 3) {
                    var ie = $r(m.get_c1px32_k$(x.get_c1px32_k$(0)), m.get_c1px32_k$(x.get_c1px32_k$(1)), m.get_c1px32_k$(x.get_c1px32_k$(2)));
                    fe = Math.abs(ie) > 1e-8;
                }
                else
                    fe = !1;
                if (fe) {
                    var le = new xr(x.get_c1px32_k$(0), x.get_c1px32_k$(1), x.get_c1px32_k$(2));
                    I.add_utx5q5_k$(le);
                }
                var de;
                return I.isEmpty_y1axqb_k$() ? de = null : de = I, de;
            }
            function Fn(f, m, w, x) {
                var I = ar(m), R;
                e: {
                    var C;
                    if (Qe(w, gt) ? C = w.isEmpty_y1axqb_k$() : C = !1, C) {
                        R = !1;
                        break e;
                    }
                    for (var S = w.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                        var T = S.next_20eer_k$();
                        if (Pr(T, I) < 1e-8) {
                            R = !0;
                            break e;
                        }
                    }
                    R = !1;
                }
                if (R)
                    return !1;
                var D;
                e: {
                    for (var U = 0, Y = x.iterator_jk1svi_k$(); Y.hasNext_bitz1p_k$();) {
                        var G = Y.next_20eer_k$();
                        if (fh(I, w.get_c1px32_k$(G.a_1), w.get_c1px32_k$(G.b_1), w.get_c1px32_k$(G.c_1))) {
                            D = U;
                            break e;
                        }
                        U = U + 1 | 0;
                    }
                    D = -1;
                }
                var H = D;
                if (H < 0)
                    return !1;
                var Q = x.get_c1px32_k$(H), V = Qr(Q), te;
                e: {
                    for (var ee = V.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                        var Z = ee.next_20eer_k$();
                        if (ji(I, w.get_c1px32_k$(Z.low_1), w.get_c1px32_k$(Z.high_1))) {
                            te = Z;
                            break e;
                        }
                    }
                    te = null;
                }
                var re = te, se = w.get_size_woubt6_k$();
                if (re == null) {
                    var fe;
                    e: {
                        var ie;
                        if (Qe(V, gt) ? ie = V.isEmpty_y1axqb_k$() : ie = !1, ie) {
                            fe = !1;
                            break e;
                        }
                        for (var le = V.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                            var de = le.next_20eer_k$(), ce = $r(w.get_c1px32_k$(de.low_1), w.get_c1px32_k$(de.high_1), I);
                            if (Math.abs(ce) < 1e-5) {
                                fe = !0;
                                break e;
                            }
                        }
                        fe = !1;
                    }
                    if (fe)
                        return !1;
                    w.add_utx5q5_k$(I), x.removeAt_6niowx_k$(H);
                    var ye = new xr(Q.a_1, Q.b_1, se);
                    x.add_utx5q5_k$(ye);
                    var ve = new xr(Q.b_1, Q.c_1, se);
                    x.add_utx5q5_k$(ve);
                    var $e = new xr(Q.c_1, Q.a_1, se);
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
                for (var ze = Ie, Ne = W(K(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                    var Ye = Be.next_20eer_k$(), Fe = x.get_c1px32_k$(Ye);
                    Ne.add_utx5q5_k$(Fe);
                }
                var Xe = Ne, Pe;
                e: {
                    var He;
                    if (Qe(Xe, gt) ? He = Xe.isEmpty_y1axqb_k$() : He = !1, He) {
                        Pe = !1;
                        break e;
                    }
                    for (var ut = Xe.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                        var We = ut.next_20eer_k$(), Ge = w.get_c1px32_k$(di(We, re)), Te, Ve = $r(w.get_c1px32_k$(re.low_1), I, Ge);
                        if (Math.abs(Ve) < 1e-5)
                            Te = !0;
                        else {
                            var et = $r(I, w.get_c1px32_k$(re.high_1), Ge);
                            Te = Math.abs(et) < 1e-5;
                        }
                        if (Te) {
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
            function Jt(f, m, w, x, I, R) {
                var C;
                I === y ? C = rc : C = I, I = C, R = R === y ? !1 : R;
                for (var S = B(a(w.get_size_woubt6_k$(), 2), 32, 512), T = new $o(x.get_size_woubt6_k$()), D = x.iterator_jk1svi_k$(); D.hasNext_bitz1p_k$();) {
                    var U = D.next_20eer_k$();
                    T.add_47dnct_k$(fl(f, U.low_1, U.high_1));
                }
                var Y = 0;
                if (Y < S)
                    do {
                        Y = Y + 1 | 0;
                        var G = w.get_size_woubt6_k$(), H = new $o(a(G, 3)), Q = new Int32Array(a(G, 3)), V = new Int32Array(a(G, 3)), te = new Int32Array(a(G, 3)), ee = new Int32Array(a(G, 3)), Z = new Int32Array(a(G, 3)), re = 0;
                        if (re < G)
                            do {
                                var se = re;
                                re = re + 1 | 0;
                                var fe = w.get_c1px32_k$(se), ie = 0;
                                if (ie < 3)
                                    do {
                                        var le = ie;
                                        ie = ie + 1 | 0;
                                        var de;
                                        switch (le) {
                                            case 0:
                                                de = fe.a_1;
                                                break;
                                            case 1:
                                                de = fe.b_1;
                                                break;
                                            default:
                                                de = fe.c_1;
                                                break;
                                        }
                                        var ce;
                                        switch (le) {
                                            case 0:
                                                ce = fe.b_1;
                                                break;
                                            case 1:
                                                ce = fe.c_1;
                                                break;
                                            default:
                                                ce = fe.a_1;
                                                break;
                                        }
                                        var ye = de, ve = ce, $e = Math.min(ye, ve), xe = de, Ie = ce, Ee = Math.max(xe, Ie), Ce = H.add_47dnct_k$(fl(cr, $e, Ee));
                                        Z[Ce] === 0 ? (Q[Ce] = $e, V[Ce] = Ee, te[Ce] = se) : Z[Ce] === 1 && (ee[Ce] = se), Z[Ce] = Z[Ce] + 1 | 0;
                                    } while (ie < 3);
                            } while (re < G);
                        var Se = Is(G), Me = 0, ze = 0, Ne = H.size_1;
                        if (ze < Ne)
                            e: do {
                                var Be = ze;
                                if (ze = ze + 1 | 0, Z[Be] !== 2 || T.contains_f9h079_k$(fl(cr, Q[Be], V[Be])))
                                    continue e;
                                var Ye = new fi(Q[Be], V[Be]), Fe = te[Be], Xe = ee[Be];
                                if (Se[Fe] || Se[Xe])
                                    continue e;
                                var Pe = di(w.get_c1px32_k$(Fe), Ye), He = di(w.get_c1px32_k$(Xe), Ye);
                                if (Pe === He)
                                    continue e;
                                var ut = cr, We = Math.min(Pe, He), Ge = Math.max(Pe, He), Te = fl(ut, We, Ge);
                                if (T.contains_f9h079_k$(Te) || H.contains_f9h079_k$(Te))
                                    continue e;
                                var Ve, et;
                                if (R ? et = I(Math.min(Pe, He)) : et = !1, et ? Ve = I(Math.max(Pe, He)) : Ve = !1, Ve || !wu(cr, Ye, Pe, He, m))
                                    continue e;
                                var pt = R && I(Ye.low_1) && I(Ye.high_1);
                                if (!pt && !Zf(cr, m.get_c1px32_k$(He), Ye.low_1, Ye.high_1, Pe, m))
                                    continue e;
                                w.set_82063s_k$(Fe, new xr(Pe, He, Ye.low_1)), w.set_82063s_k$(Xe, new xr(He, Pe, Ye.high_1)), Se[Fe] = !0, Se[Xe] = !0, Me = Me + 1 | 0;
                            } while (ze < Ne);
                        if (Me === 0)
                            return d;
                    } while (Y < S);
            }
            function fl(f, m, w) { return Xi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function $o(f) {
                this.keys_1 = N(yo(this, f));
                for (var m = this, w = 0, x = this.keys_1.length, I = new Int32Array(x); w < x;)
                    I[w] = -1, w = w + 1 | 0;
                m.ids_1 = I, this.size_1 = 0;
            }
            s($o).add_47dnct_k$ = function (f) {
                a(this.size_1 + 1 | 0, 2) > this.keys_1.length && pu(this);
                var m = Wi(this, f, this.keys_1, this.ids_1);
                if (this.ids_1[m] >= 0)
                    return this.ids_1[m];
                this.keys_1[m] = f, this.ids_1[m] = this.size_1;
                var w = this.size_1;
                return this.size_1 = w + 1 | 0, w;
            }, s($o).contains_f9h079_k$ = function (f) { return this.ids_1[Wi(this, f, this.keys_1, this.ids_1)] >= 0; };
            function wu(f, m, w, x, I) { var R = $r(I.get_c1px32_k$(m.low_1), I.get_c1px32_k$(m.high_1), I.get_c1px32_k$(w)), C = $r(I.get_c1px32_k$(m.low_1), I.get_c1px32_k$(m.high_1), I.get_c1px32_k$(x)), S = $r(I.get_c1px32_k$(w), I.get_c1px32_k$(x), I.get_c1px32_k$(m.low_1)), T = $r(I.get_c1px32_k$(w), I.get_c1px32_k$(x), I.get_c1px32_k$(m.high_1)); return R * C < -1e-8 && S * T < -1e-8; }
            function Zf(f, m, w, x, I, R) {
                var C = R.get_c1px32_k$(w), S = R.get_c1px32_k$(x), T = R.get_c1px32_k$(I), D = 2 * (C.x_1 * (S.y_1 - T.y_1) + S.x_1 * (T.y_1 - C.y_1) + T.x_1 * (C.y_1 - S.y_1));
                if (Math.abs(D) < 1e-8)
                    return !1;
                var U = C.x_1 * C.x_1 + C.y_1 * C.y_1, Y = S.x_1 * S.x_1 + S.y_1 * S.y_1, G = T.x_1 * T.x_1 + T.y_1 * T.y_1, H = (U * (S.y_1 - T.y_1) + Y * (T.y_1 - C.y_1) + G * (C.y_1 - S.y_1)) / D, Q = (U * (T.x_1 - S.x_1) + Y * (C.x_1 - T.x_1) + G * (S.x_1 - C.x_1)) / D, V = Pr(new Zt(H, Q), C), te = Pr(new Zt(H, Q), m), ee = V * 1e-10;
                return te < V - Math.max(1e-7, ee);
            }
            function Qf(f, m, w) {
                for (var x = ae(), I = w * .8660254037844386, R = 0, C = m.height_1 * .5, S = I * .5, T = Math.min(C, S); T < m.height_1;) {
                    for (var D = w * .5 + ((R & 1) === 0 ? 0 : w * .5); D < m.width_1;) {
                        var U = D, Y = Math.floor(U), G = Rt(Y), H = T, Q = Math.floor(H);
                        if (m.isSolid_2dxgyn_k$(G, Rt(Q))) {
                            var V = new Zt(D, T);
                            x.add_utx5q5_k$(V);
                        }
                        D = D + w;
                    }
                    R = R + 1 | 0, T = T + I;
                }
                return x;
            }
            function zs(f, m, w) { this.point_1 = f, this.radius_1 = m, this.priority_1 = w; }
            s(zs).toString = function () { return "FillCandidate(point=" + this.point_1.toString() + ", radius=" + this.radius_1 + ", priority=" + this.priority_1 + ")"; }, s(zs).hashCode = function () { var f = this.point_1.hashCode(); return f = a(f, 31) + Qn(this.radius_1) | 0, f = a(f, 31) + Qn(this.priority_1) | 0, f; }, s(zs).equals = function (f) { return this === f ? !0 : !(!(f instanceof zs) || !this.point_1.equals(f.point_1) || !ne(this.radius_1, f.radius_1) || !ne(this.priority_1, f.priority_1)); };
            function Zl(f, m) { var w; qt(m) ? w = m : w = null; var x = w; return nl(x ?? 2, Ai().edgeRatio_1); }
            function Ql(f, m) { var w; qt(m) ? w = m : w = null; var x = w; return nl(x ?? 1, Ai().gradation_1); }
            function Vl(f, m, w, x) { var I = (a(m, 521288629) + a(w, 1597334677) | 0) + a(x, 73244475) | 0; return I = a(I ^ (I >>> 16 | 0), 73244475), I = a(I ^ (I >>> 16 | 0), 73244475), $i(ki(Kt(I ^ (I >>> 16 | 0)), new b(-1, 0))) / 4294967296; }
            function eh(f, m, w, x, I) {
                for (var R = ae(), C = m.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    var S = C.next_20eer_k$(), T = Re(S), D = W(K(T, 10)), U = T.first_1, Y = T.last_1;
                    if (U <= Y)
                        do {
                            var G = U;
                            U = U + 1 | 0;
                            var H = G, Q = tr(S.get_c1px32_k$(H), S.get_c1px32_k$((H + 1 | 0) % S.get_size_woubt6_k$() | 0));
                            D.add_utx5q5_k$(Q);
                        } while (G !== Y);
                    var V = D;
                    Wt(R, V);
                }
                var te = u(R), ee = _r(te.get_c1px32_k$(te.get_size_woubt6_k$() / 2 | 0), 2 * I), Z = ee * Zl(f, w.edgeRatio_1), re = 4 * I, se = 4 * I, fe = Math.max(se, x), ie = pn(Z, re, fe), le = Ql(f, w.gradation_1), de = w.jitter_1, ce;
                qt(de) ? ce = de : ce = null;
                var ye = ce, ve = nl(ye ?? .45, Ai().jitter_1), $e = ie * .8660254037844386, xe = new _i(m, ie), Ie = ni(m), Ee = ie * .72, Ce = ae(), Se = Ie.iterator_jk1svi_k$();
                if (!Se.hasNext_bitz1p_k$())
                    throw yr();
                for (var Me = Se.next_20eer_k$().y_1; Se.hasNext_bitz1p_k$();) {
                    var ze = Se.next_20eer_k$().y_1, Ne = Me;
                    Me = Math.min(Ne, ze);
                }
                var Be = Me / Ee, Ye = Math.floor(Be), Fe = Rt(Ye), Xe = Ie.iterator_jk1svi_k$();
                if (!Xe.hasNext_bitz1p_k$())
                    throw yr();
                for (var Pe = Xe.next_20eer_k$().y_1; Xe.hasNext_bitz1p_k$();) {
                    var He = Xe.next_20eer_k$().y_1, ut = Pe;
                    Pe = Math.max(ut, He);
                }
                var We = Pe / Ee, Ge = Math.ceil(We), Te = Rt(Ge);
                if (Fe <= Te)
                    do {
                        var Ve = Fe;
                        Fe = Fe + 1 | 0;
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
                            var ct = Ue.next_20eer_k$().x_1, vt = rt;
                            rt = Math.max(vt, ct);
                        }
                        var lt = rt / Ee, wt = Math.ceil(lt), Mt = Rt(wt);
                        if (nt <= Mt)
                            e: do {
                                var yt = nt;
                                nt = nt + 1 | 0;
                                var bt = (yt + .5 + (Vl(f, yt, Ve, 1) - .5) * ve) * Ee, ft = (Ve + .5 + (Vl(f, yt, Ve, 2) - .5) * ve) * Ee, Tt = new Zt(bt, ft);
                                if (!es(Tt, m))
                                    continue e;
                                var At = xe.distance_enor6e_k$(Tt);
                                if (At < $e * .8)
                                    continue e;
                                var jt = At - $e, It = ie + le * Math.max(0, jt), Ct = Math.max(ie, x), zt = pn(It, ie, Ct), Xt = new zs(Tt, zt, Vl(f, yt, Ve, 3));
                                Ce.add_utx5q5_k$(Xt);
                            } while (yt !== Mt);
                    } while (Ve !== Te);
                var Bt = ie / 1.4142135623730951, Ht = Math.max(ie, x) / Bt, ht = Math.ceil(Ht), Vt = Rt(ht) + 1 | 0, Yt = ae(), Qt = Xa(), Ot = nc, mr = new Ei(Ot), Et = xu(mr), fr = new Ei(Et), Ft = nu(Ce, fr).iterator_jk1svi_k$();
                e: for (; Ft.hasNext_bitz1p_k$();) {
                    var Gt = Ft.next_20eer_k$();
                    if (Yt.get_size_woubt6_k$() >= 1200)
                        break e;
                    var gr = Gt.point_1.x_1 / Bt, ir = Math.floor(gr), sr = Rt(ir), vr = Gt.point_1.y_1 / Bt, rr = Math.floor(vr), br = Rt(rr), Ir = !0, Ar = -Vt | 0;
                    if (Ar <= Vt)
                        do {
                            var Xr = Ar;
                            Ar = Ar + 1 | 0;
                            var Sr = -Vt | 0;
                            if (Sr <= Vt)
                                do {
                                    var Er = Sr;
                                    Sr = Sr + 1 | 0;
                                    for (var qr = Qt.get_wei43m_k$(qs(sr + Er | 0, br + Xr | 0)), Nr = (qr ?? q()).iterator_jk1svi_k$(); Nr.hasNext_bitz1p_k$();) {
                                        var Ur = Nr.next_20eer_k$(), zr = Yt.get_c1px32_k$(Ur), Wr = (Gt.radius_1 + zr.radius_1) * .5;
                                        Pr(Gt.point_1, zr.point_1) < Wr * Wr && (Ir = !1);
                                    }
                                } while (Er !== Vt);
                        } while (Xr !== Vt);
                    if (!Ir)
                        continue e;
                    var Lr = qs(sr, br), Jr = Qt.get_wei43m_k$(Lr), Rr;
                    if (Jr == null) {
                        var jn = ae();
                        Qt.put_4fpzoq_k$(Lr, jn), Rr = jn;
                    }
                    else
                        Rr = Jr;
                    var Vr = Rr, Dr = Yt.get_size_woubt6_k$();
                    Vr.add_utx5q5_k$(Dr), Yt.add_utx5q5_k$(Gt);
                }
                for (var Kr = W(K(Yt, 10)), on = Yt.iterator_jk1svi_k$(); on.hasNext_bitz1p_k$();) {
                    var en = on.next_20eer_k$(), kn = en.point_1;
                    Kr.add_utx5q5_k$(kn);
                }
                return Kr;
            }
            function th(f, m, w) { var x = 1 - w, I = x * x * x, R = 3 * x * x * w, C = 3 * x * w * w, S = w * w * w; return new Zt(m.p0__1.x_1 * I + m.c1__1.x_1 * R + m.c2__1.x_1 * C + m.p1__1.x_1 * S, m.p0__1.y_1 * I + m.c1__1.y_1 * R + m.c2__1.y_1 * C + m.p1__1.y_1 * S); }
            function er(f, m) {
                var w = 0, x = m.length / 2 | 0, I = 0;
                if (I < x)
                    do {
                        var R = I;
                        I = I + 1 | 0;
                        var C = (R + 1 | 0) % x | 0;
                        w = w + (m[a(R, 2)] * m[a(C, 2) + 1 | 0] - m[a(C, 2)] * m[a(R, 2) + 1 | 0]);
                    } while (I < x);
                var S = w;
                return Math.abs(S) * .5;
            }
            function O(f) { this.function_1 = f; }
            s(O).compare_bczr_k$ = function (f, m) { return this.function_1(f, m); }, s(O).compare = function (f, m) { return this.compare_bczr_k$(f, m); }, s(O).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, s(O).equals = function (f) {
                var m;
                if (f != null && Qe(f, vo)) {
                    var w;
                    f != null && Qe(f, go) ? w = ne(this.getFunctionDelegate_jtodtf_k$(), f.getFunctionDelegate_jtodtf_k$()) : w = !1, m = w;
                }
                else
                    m = !1;
                return m;
            }, s(O).hashCode = function () { return P(this.getFunctionDelegate_jtodtf_k$()); };
            function Ei(f) { this.function_1 = f; }
            s(Ei).compare_bczr_k$ = function (f, m) { return this.function_1(f, m); }, s(Ei).compare = function (f, m) { return this.compare_bczr_k$(f, m); }, s(Ei).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, s(Ei).equals = function (f) {
                var m;
                if (f != null && Qe(f, vo)) {
                    var w;
                    f != null && Qe(f, go) ? w = ne(this.getFunctionDelegate_jtodtf_k$(), f.getFunctionDelegate_jtodtf_k$()) : w = !1, m = w;
                }
                else
                    m = !1;
                return m;
            }, s(Ei).hashCode = function () { return P(this.getFunctionDelegate_jtodtf_k$()); };
            function rh(f) { var m = Zl(cr, f.edgeRatio_1), w = Ql(cr, f.gradation_1), x = _u, I = f.angle_1, R; qt(I) ? R = I : R = null; var C = R; return new yh(m, w, x.toRadians_sjqwz3_k$(nl(C ?? 0, Ai().angle_1))); }
            function Ki(f, m, w, x) {
                x = x === y ? !1 : x;
                for (var I = w.boundaries_1, R = W(K(I, 10)), C = I.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    for (var S = C.next_20eer_k$(), T = W(S.length), D = 0, U = S.length; D < U;) {
                        var Y = S[D];
                        D = D + 1 | 0;
                        var G = w.mesh_1.points_1.get_c1px32_k$(Y);
                        T.add_utx5q5_k$(G);
                    }
                    R.add_utx5q5_k$(T);
                }
                var H = R, Q, V;
                e: {
                    var te;
                    if (Qe(f, gt) ? te = f.isEmpty_y1axqb_k$() : te = !1, te) {
                        V = !0;
                        break e;
                    }
                    for (var ee = f.iterator_jk1svi_k$(); ee.hasNext_bitz1p_k$();) {
                        var Z = ee.next_20eer_k$();
                        if (Xl(cr, H, Z.raw_1, x) || Xl(cr, H, Z.guides_1, x)) {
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
                        if (Qe(m, gt) ? se = m.isEmpty_y1axqb_k$() : se = !1, se) {
                            re = !0;
                            break e;
                        }
                        for (var fe = m.iterator_jk1svi_k$(); fe.hasNext_bitz1p_k$();) {
                            for (var ie = fe.next_20eer_k$(), le = cr, de = ie.boundaries_1, ce = W(K(de, 10)), ye = de.iterator_jk1svi_k$(); ye.hasNext_bitz1p_k$();) {
                                for (var ve = ye.next_20eer_k$(), $e = W(ve.length), xe = 0, Ie = ve.length; xe < Ie;) {
                                    var Ee = ve[xe];
                                    xe = xe + 1 | 0;
                                    var Ce = ie.mesh_1.points_1.get_c1px32_k$(Ee);
                                    $e.add_utx5q5_k$(Ce);
                                }
                                ce.add_utx5q5_k$($e);
                            }
                            if (Xl(le, H, ce, x)) {
                                re = !1;
                                break e;
                            }
                        }
                        re = !0;
                    }
                    Q = re;
                }
                else
                    Q = !1;
                return Q;
            }
            function Os(f, m) {
                for (var w = W(K(m, 10)), x = m.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    for (var I = x.next_20eer_k$(), R = 0, C = I.length, S = new Int32Array(C); R < C;) {
                        var T = R;
                        S[T] = I[T] + f | 0, R = R + 1 | 0;
                    }
                    w.add_utx5q5_k$(S);
                }
                return w;
            }
            function yu(f, m) {
                var w;
                if (es(f, m)) {
                    var x;
                    e: {
                        var I;
                        if (Qe(m, gt) ? I = m.isEmpty_y1axqb_k$() : I = !1, I) {
                            x = !0;
                            break e;
                        }
                        for (var R = m.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                            var C = R.next_20eer_k$();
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
            function ku(f, m) {
                var w = ae(), x = 0, I = f.get_size_woubt6_k$() - 1 | 0;
                if (x <= I)
                    e: do {
                        var R = x;
                        x = x + 1 | 0;
                        var C = f.get_c1px32_k$(R), S = f.get_c1px32_k$((R + 1 | 0) % f.get_size_woubt6_k$() | 0), T, D = C.x_1, U = S.x_1;
                        if (m < Math.min(D, U) - 1e-7)
                            T = !0;
                        else {
                            var Y = C.x_1, G = S.x_1;
                            T = m > Math.max(Y, G) + 1e-7;
                        }
                        if (T)
                            continue e;
                        var H = C.x_1 - S.x_1;
                        if (Math.abs(H) < 1e-8) {
                            var Q = C.y_1;
                            w.add_utx5q5_k$(Q);
                            var V = S.y_1;
                            w.add_utx5q5_k$(V);
                        }
                        else {
                            var te = C.y_1 + pn((m - C.x_1) / (S.x_1 - C.x_1), 0, 1) * (S.y_1 - C.y_1);
                            w.add_utx5q5_k$(te);
                        }
                    } while (x <= I);
                for (var ee = ae(), Z = u(w).iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                    var re = Z.next_20eer_k$();
                    (ee.isEmpty_y1axqb_k$() || re - ha(ee) > 1e-6) && ee.add_utx5q5_k$(re);
                }
                return ee;
            }
            function Zr(f) { return function (m) { return m < f; }; }
            function Mn(f) { this.$this_1 = f; }
            s(Mn).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(Mn).keyOf_qdhuon_k$ = function (f) { return f; }, s(Mn).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function xo(f, m, w, x) { var I = cr, R = m == null ? null : m.interior_1, C = R ?? q(), S = Ns(I, f, C, w.spacing_1, x, y, w.unit_1); return S ?? Ns(cr, f, q(), w.spacing_1, x, y, w.unit_1); }
            function Ke(f, m) { return function (w) { return w < f.get_size_woubt6_k$() && f.get_c1px32_k$(w) < m; }; }
            function Ji(f) { this.$this_1 = f; }
            s(Ji).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(Ji).keyOf_qdhuon_k$ = function (f) { return f; }, s(Ji).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function Vf(f) {
                return function (m, w) {
                    var x = w.iterator_jk1svi_k$();
                    if (!x.hasNext_bitz1p_k$())
                        throw yr();
                    for (var I = x.next_20eer_k$(), R = f.get_c1px32_k$(I).x_1; x.hasNext_bitz1p_k$();) {
                        var C = x.next_20eer_k$(), S = f.get_c1px32_k$(C).x_1, T = R;
                        R = Math.max(T, S);
                    }
                    var D = R, U = m.iterator_jk1svi_k$();
                    if (!U.hasNext_bitz1p_k$())
                        throw yr();
                    for (var Y = U.next_20eer_k$(), G = f.get_c1px32_k$(Y).x_1; U.hasNext_bitz1p_k$();) {
                        var H = U.next_20eer_k$(), Q = f.get_c1px32_k$(H).x_1, V = G;
                        G = Math.max(V, Q);
                    }
                    var te = G;
                    return al(D, te);
                };
            }
            function ec(f, m) { return function (w, x) { var I = Pr(f, m.get_c1px32_k$(w)), R = Pr(f, m.get_c1px32_k$(x)); return al(I, R); }; }
            function Ss(f, m) { var w = m.x_1 - f.x_1, x = m.y_1 - f.y_1, I = i(w, x), R = _r(I, 1e-8); return new Zt((m.x_1 - f.x_1) / R, (m.y_1 - f.y_1) / R); }
            function Mi(f, m) { return function (w) { return w < f && (m == null || m[w]); }; }
            function mn(f) { this.$this_1 = f; }
            s(mn).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, s(mn).keyOf_qdhuon_k$ = function (f) { return f; }, s(mn).keyOf_d1fr09_k$ = function (f) { return this.keyOf_qdhuon_k$(f); };
            function ja(f) { return En(Qr(f)); }
            function tc(f) { return function (m) { return !f.contains_aljjnj_k$(m); }; }
            function $u(f) { return En(Qr(f)); }
            function rc(f) { return !1; }
            function qs(f, m) { return Df(nn(Kt(f), 32), ki(Kt(m), new b(-1, 0))); }
            function nc(f, m) { var w = f.radius_1, x = m.radius_1; return al(w, x); }
            function xu(f) {
                return function (m, w) {
                    var x = f.compare(m, w), I;
                    if (x !== 0)
                        I = x;
                    else {
                        var R = m.priority_1, C = w.priority_1;
                        I = al(R, C);
                    }
                    return I;
                };
            }
            function Fs() { this.FILTER_PASSES_1 = 2, this.FILTER_MAX_OFFSET_1 = .55, this.CURVE_CHORD_ERROR_1 = .85, this.MAX_CONTOUR_FAN_1 = 4, this.POISSON_RIM_TOLERANCE_1 = .8, this.SQRT3_2__1 = .8660254037844386, this.FAN_REPAIR_PASSES_1 = 3, this.CORNER_TURN_1 = 1.2, this.MAX_CURVE_DENSITY_1 = 12, this.MAX_BOUNDARY_POINTS_PER_LOOP_1 = 480, this.MAX_QUALITY_REFINEMENT_POINTS_1 = 512, this.MAX_INTERIOR_SAMPLES_1 = 1200, this.MAX_INTERNAL_EDGE_FACTOR_1 = 1.72; }
            s(Fs).generate_3vrhsf_k$ = function (f, m, w, x, I, R, C, S, T, D, U, Y, G, H, Q) {
                var V, te, ee, Z, re, se;
                if (f <= 0 || m <= 0)
                    se = !0;
                else {
                    var fe = Kt(f), ie = E(fe, Kt(m)), le = E(ie, Kt(4));
                    se = xi(le, Kt(w.length)) > 0;
                }
                if (se ? re = !0 : re = !qt(I), re ? Z = !0 : Z = !qt(R), Z ? ee = !0 : ee = !qt(C), ee ? te = !0 : te = !qt(T), te ? V = !0 : V = T < 0, V)
                    return null;
                var de = qt(H) && H > 1 ? H : 1, ce = ah.reduce_harxjw_k$(f, m, w, de > 1 ? G / de : G);
                if (ce != null) {
                    var ye = G / ce.scale_1, ve = Gl(cr, ce.width_1, ce.height_1, ce.rgba_1, x, I * ye, R * ye, C * ye, S, T * ye, D, U, Y, ye, bo().radius_skxq5c_k$(Q, ye));
                    return ve == null ? null : Hf(cr, ve, ce.scale_1);
                }
                var $e;
                de > 1 ? $e = Math.max(1, G) : $e = 1;
                var xe = $e;
                return Gl(this, f, m, w, x, I * xe, R * xe, C * xe, S, T * xe, D, U, Y, xe, bo().radius_skxq5c_k$(Q, xe));
            }, s(Fs).generate$default_jgojso_k$ = function (f, m, w, x, I, R, C, S, T, D, U, Y, G, H, Q, V) {
                R = R === y ? I * 1.35 : R;
                var te;
                if (C === y) {
                    var ee = I * .1, Z = Math.max(.8, ee);
                    te = Math.min(2.75, Z);
                }
                else
                    te = C;
                return C = te, S = S === y ? Mo() : S, T = T === y ? 10 : T, D = D === y ? ca() : D, U = U === y ? !1 : U, Y = Y === y ? new Tn : Y, G = G === y ? 1 : G, H = H === y ? 1 : H, Q = Q === y ? 0 : Q, V === y ? this.generate_3vrhsf_k$(f, m, w, x, I, R, C, S, T, D, U, Y, G, H, Q) : V.generate_3vrhsf_k$.call(this, f, m, w, x, I, R, C, S, T, D, U, Y, G, H, Q);
            };
            var cr;
            function xt(f, m, w) { this.rgba_1 = f, this.hardThreshold_1 = m, this.opaquePixels_1 = w; }
            s(xt).toString = function () { return "Result(rgba=" + g(this.rgba_1) + ", hardThreshold=" + this.hardThreshold_1 + ", opaquePixels=" + this.opaquePixels_1 + ")"; }, s(xt).hashCode = function () { var f = P(this.rgba_1); return f = a(f, 31) + this.hardThreshold_1 | 0, f = a(f, 31) + this.opaquePixels_1 | 0, f; }, s(xt).equals = function (f) { return this === f ? !0 : !(!(f instanceof xt) || !ne(this.rgba_1, f.rgba_1) || this.hardThreshold_1 !== f.hardThreshold_1 || this.opaquePixels_1 !== f.opaquePixels_1); };
            function Ts(f, m, w, x) { return f[a(a(x, m) + w | 0, 4) + 3 | 0] & 255; }
            function nh() { }
            s(nh).process_qf7m5l_k$ = function (f, m, w, x) {
                if (f <= 0 || m <= 0)
                    return null;
                var I = a(f, m), R = new Int8Array(I), C = new Int8Array(I), S = 0;
                if (S < m)
                    do {
                        var T = S;
                        S = S + 1 | 0;
                        var D = 0;
                        if (D < f)
                            do {
                                var U = D;
                                D = D + 1 | 0;
                                var Y = U - 1 | 0, G = Math.max(0, Y), H = Ts(w, f, G, T), Q = Ts(w, f, U, T), V = Ts(w, f, Es(U + 1 | 0, f - 1 | 0), T);
                                R[a(T, f) + U | 0] = p((((H + a(Q, 2) | 0) + V | 0) + 2 | 0) / 4 | 0);
                            } while (D < f);
                    } while (S < m);
                var te = new Int32Array(256), ee = 0, Z = 0;
                if (Z < m)
                    do {
                        var re = Z;
                        Z = Z + 1 | 0;
                        var se = re - 1 | 0, fe = Math.max(0, se), ie = Es(re + 1 | 0, m - 1 | 0), le = 0;
                        if (le < f)
                            do {
                                var de = le;
                                le = le + 1 | 0;
                                var ce = ((((R[a(fe, f) + de | 0] & 255) + a(R[a(re, f) + de | 0] & 255, 2) | 0) + (R[a(ie, f) + de | 0] & 255) | 0) + 2 | 0) / 4 | 0;
                                C[a(re, f) + de | 0] = p(ce), ce > 0 && (te[ce] = te[ce] + 1 | 0, ee = ee + 1 | 0);
                            } while (le < f);
                    } while (Z < m);
                if (ee === 0)
                    return null;
                var ye = ee * .95, ve = Math.ceil(ye), $e = me(Rt(ve), 1), xe = 0, Ie = 255, Ee = 1;
                if (Ee <= 255)
                    e: do {
                        var Ce = Ee;
                        if (Ee = Ee + 1 | 0, xe = xe + te[Ce] | 0, xe >= $e) {
                            Ie = Ce;
                            break e;
                        }
                    } while (Ee <= 255);
                var Se = B(x, 1, 255), Me = Rt(Ie * .45 + .5), ze = Math.max(Se, Me), Ne = new Int8Array(a(I, 4)), Be = 0, Ye = 0;
                if (Ye < I)
                    do {
                        var Fe = Ye;
                        Ye = Ye + 1 | 0, (C[Fe] & 255) >= ze && (Ne[a(Fe, 4) + 3 | 0] = -1, Be = Be + 1 | 0);
                    } while (Ye < I);
                return Be === 0 ? null : new xt(Ne, ze, Be);
            };
            var cl;
            function bu(f, m, w, x) { this.width_1 = f, this.height_1 = m, this.rgba_1 = w, this.scale_1 = x; }
            function be(f, m, w) {
                var x = new Int32Array(a(m + 1 | 0, 2)), I = 0;
                if (I < m)
                    do {
                        var R = I;
                        I = I + 1 | 0;
                        var C = R * f, S = Math.floor(C), T = B(Rt(S), 0, w - 1 | 0), D = (R + 1 | 0) * f, U = Math.ceil(D), Y = B(Rt(U), T + 1 | 0, w);
                        x[a(R, 2)] = T, x[a(R, 2) + 1 | 0] = Y;
                    } while (I < m);
                return x;
            }
            function Ps() { this.REFERENCE_SIDE_1 = 2048, this.MIN_REDUCTION_1 = 1.05, this.MAX_DETAIL_1 = 4, this.MAX_WORKING_PIXELS_1 = 1048576; }
            s(Ps).reduce_harxjw_k$ = function (f, m, w, x) {
                if (!qt(x) || x < 1.05 || f <= 0 || m <= 0)
                    return null;
                var I = x, R = f / I, C = Math.ceil(R), S = Rt(C), T = Math.max(1, S), D = m / I, U = Math.ceil(D), Y = Rt(U), G = Math.max(1, Y), H = be(I, T, f), Q = be(I, G, m), V = new Int8Array(a(T, m)), te = 0;
                if (te < m)
                    do {
                        var ee = te;
                        te = te + 1 | 0;
                        var Z = a(ee, f), re = 0;
                        if (re < T)
                            do {
                                var se = re;
                                re = re + 1 | 0;
                                var fe = 0, ie = H[a(se, 2)], le = H[a(se, 2) + 1 | 0];
                                if (ie < le)
                                    e: do {
                                        var de = ie;
                                        ie = ie + 1 | 0;
                                        var ce = w[a(Z + de | 0, 4) + 3 | 0] & 255;
                                        if (ce > fe && (fe = ce, fe === 255))
                                            break e;
                                    } while (ie < le);
                                V[a(ee, T) + se | 0] = p(fe);
                            } while (re < T);
                    } while (te < m);
                var ye = new Int8Array(a(a(T, G), 4)), ve = 0;
                if (ve < G)
                    do {
                        var $e = ve;
                        ve = ve + 1 | 0;
                        var xe = Q[a($e, 2)], Ie = Q[a($e, 2) + 1 | 0], Ee = 0;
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
                    } while (ve < G);
                return new bu(T, G, ye, I);
            };
            var ah;
            function Iu(f, m, w, x) { return (m[x] + x * x - (m[w] + w * w)) / (2 * (x - w | 0)); }
            function Ls() { ih = this, this.range_1 = Ms(0, 64), this.INF_1 = 536870911; }
            s(Ls).radius_skxq5c_k$ = function (f, m) { return !qt(f) || f <= 0 ? 0 : au(f, this.range_1.get_endInclusive_r07xpi_k$()) * m / 2; }, s(Ls).close_kdh6em_k$ = function (f, m, w, x) {
                if (!(x >= .5) || f <= 0 || m <= 0)
                    return !1;
                var I = Math.ceil(x), R = Rt(I) + 1 | 0, C = f + a(R, 2) | 0, S = m + a(R, 2) | 0, T = Is(a(C, S)), D = !1, U = 0;
                if (U < m)
                    do {
                        var Y = U;
                        U = U + 1 | 0;
                        var G = a(Y + R | 0, C) + R | 0, H = 0;
                        if (H < f)
                            do {
                                var Q = H;
                                H = H + 1 | 0, w[a(a(Y, f) + Q | 0, 4) + 3 | 0] !== 0 && (T[G + Q | 0] = !0, D = !0);
                            } while (H < f);
                    } while (U < m);
                if (!D)
                    return !1;
                for (var V = x * x, te = this.squaredDistance_tnqrzu_k$(C, S, T), ee = 0, Z = a(C, S), re = Is(Z); ee < Z;) {
                    var se = ee;
                    re[se] = te[se] > V, ee = ee + 1 | 0;
                }
                var fe = re, ie = this.squaredDistance_tnqrzu_k$(C, S, fe), le = !1, de = 0;
                if (de < m)
                    do {
                        var ce = de;
                        de = de + 1 | 0;
                        var ye = a(ce + R | 0, C) + R | 0, ve = 0;
                        if (ve < f)
                            do {
                                var $e = ve;
                                ve = ve + 1 | 0;
                                var xe = a(a(ce, f) + $e | 0, 4) + 3 | 0;
                                w[xe] === 0 && ie[ye + $e | 0] > V && (w[xe] = -1, le = !0);
                            } while (ve < f);
                    } while (de < m);
                return le;
            }, s(Ls).squaredDistance_tnqrzu_k$ = function (f, m, w) {
                var x = new Int32Array(a(f, m)), I = 0;
                if (I < f)
                    do {
                        var R = I;
                        I = I + 1 | 0;
                        var C = -1, S = 0;
                        if (S < m)
                            do {
                                var T = S;
                                S = S + 1 | 0;
                                var D = a(T, f) + R | 0;
                                w[D] && (C = T), x[D] = C < 0 ? 536870911 : T - C | 0;
                            } while (S < m);
                        C = -1;
                        var U = m - 1 | 0;
                        if (0 <= U)
                            do {
                                var Y = U;
                                U = U + -1 | 0;
                                var G = a(Y, f) + R | 0;
                                w[G] && (C = Y), C >= 0 && (C - Y | 0) < x[G] && (x[G] = C - Y | 0);
                            } while (0 <= U);
                        var H = 0;
                        if (H < m)
                            do {
                                var Q = H;
                                H = H + 1 | 0;
                                var V = a(Q, f) + R | 0, te = x[V];
                                x[V] = te >= 536870911 ? 536870911 : a(te, te);
                            } while (H < m);
                    } while (I < f);
                var ee = new Int32Array(f), Z = new Int32Array(f), re = new Float64Array(f + 1 | 0), se = 0;
                if (se < m)
                    e: do {
                        var fe = se;
                        se = se + 1 | 0;
                        var ie = a(fe, f), le = 0;
                        if (le < f)
                            do {
                                var de = le;
                                le = le + 1 | 0, ee[de] = x[ie + de | 0];
                            } while (le < f);
                        var ce = -1, ye = 0;
                        if (ye < f)
                            t: do {
                                var ve = ye;
                                if (ye = ye + 1 | 0, ee[ve] >= 536870911)
                                    continue t;
                                if (ce < 0) {
                                    ce = 0, Z[0] = ve, re[0] = -1 / 0, re[1] = 1 / 0;
                                    continue t;
                                }
                                var $e = Iu(this, ee, Z[ce], ve);
                                r: for (; $e <= re[ce];) {
                                    if (ce = ce - 1 | 0, ce < 0)
                                        break r;
                                    $e = Iu(this, ee, Z[ce], ve);
                                }
                                ce < 0 ? (ce = 0, Z[0] = ve, re[0] = -1 / 0) : (ce = ce + 1 | 0, Z[ce] = ve, re[ce] = $e), re[ce + 1 | 0] = 1 / 0;
                            } while (ye < f);
                        if (ce < 0)
                            continue e;
                        var xe = 0, Ie = 0;
                        if (Ie < f)
                            do {
                                var Ee = Ie;
                                for (Ie = Ie + 1 | 0; re[xe + 1 | 0] < Ee;)
                                    xe = xe + 1 | 0;
                                var Ce = Ee - Z[xe] | 0, Se = ie + Ee | 0, Me = a(Ce, Ce) + ee[Z[xe]] | 0, ze = Math.max(0, Me);
                                x[Se] = Es(ze, 536870911);
                            } while (Ie < f);
                    } while (se < m);
                return x;
            };
            var ih;
            function bo() { return ih == null && new Ls, ih; }
            var Eu, Mu, Io, Au, sh;
            function ac() { return [ca(), zu(), Ou(), Su(), qu()]; }
            function ic() { return oh == null && (oh = il(ac())), oh; }
            var Ru;
            function Eo() {
                if (Ru)
                    return d;
                Ru = !0, Eu = new Ds("GRADED_POISSON", 0), Mu = new Ds("ADAPTIVE_QUADTREE", 1), Io = new Ds("SIMPLE_TRIANGLES", 2), Au = new Ds("TRIANGLE_FRACTAL", 3), sh = new Ds("CONTOUR_PAVING", 4);
            }
            var oh;
            function Ds(f, m) { Ui.call(this, f, m); }
            var dl, ea, lh;
            function sc() { return [Mo(), hh(), Fu()]; }
            function oc() { return _l == null && (_l = il(sc())), _l; }
            var ju;
            function Zi() {
                if (ju)
                    return d;
                ju = !0, dl = new pl("SINGLE", 0), ea = new pl("DOUBLE", 1), lh = new pl("TRIPLE", 2);
            }
            var _l;
            function pl(f, m) { Ui.call(this, f, m); }
            function hr() { }
            function Qi(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? .45 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.jitter_1 = w; }
            s(Qi).toString = function () { return "PoissonFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", jitter=" + this.jitter_1 + ")"; }, s(Qi).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + Qn(this.jitter_1) | 0, f; }, s(Qi).equals = function (f) { return this === f ? !0 : !(!(f instanceof Qi) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || !ne(this.jitter_1, f.jitter_1)); };
            function Cu() { }
            function Ca(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? 0 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.angle_1 = w; }
            s(Ca).toString = function () { return "LatticeFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", angle=" + this.angle_1 + ")"; }, s(Ca).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + Qn(this.angle_1) | 0, f; }, s(Ca).equals = function (f) { return this === f ? !0 : !(!(f instanceof Ca) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || !ne(this.angle_1, f.angle_1)); };
            function Nu() { }
            function hi(f, m, w) { f = f === y ? 2 : f, m = m === y ? 1 : m, w = w === y ? 12 : w, this.edgeRatio_1 = f, this.gradation_1 = m, this.maxRows_1 = w; }
            s(hi).toString = function () { return "PavingFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", maxRows=" + this.maxRows_1 + ")"; }, s(hi).hashCode = function () { var f = Qn(this.edgeRatio_1); return f = a(f, 31) + Qn(this.gradation_1) | 0, f = a(f, 31) + this.maxRows_1 | 0, f; }, s(hi).equals = function (f) { return this === f ? !0 : !(!(f instanceof hi) || !ne(this.edgeRatio_1, f.edgeRatio_1) || !ne(this.gradation_1, f.gradation_1) || this.maxRows_1 !== f.maxRows_1); };
            function Xn() { ui = this, this.edgeRatio_1 = Ms(1, 4), this.gradation_1 = Ms(.25, 4), this.jitter_1 = Ms(0, 1), this.angle_1 = Ms(0, 90), this.maxRows_1 = iu(0, 24); }
            var ui;
            function Ai() { return ui == null && new Xn, ui; }
            function ta() { }
            function Tn(f, m, w, x) { f = f === y ? new Qi : f, m = m === y ? new Ca : m, w = w === y ? new Ca(y, 2) : w, x = x === y ? new hi : x, this.poisson_1 = f, this.quadtree_1 = m, this.fractal_1 = w, this.paving_1 = x; }
            s(Tn).toString = function () { return "MeshFillParameters(poisson=" + this.poisson_1.toString() + ", quadtree=" + this.quadtree_1.toString() + ", fractal=" + this.fractal_1.toString() + ", paving=" + this.paving_1.toString() + ")"; }, s(Tn).hashCode = function () { var f = this.poisson_1.hashCode(); return f = a(f, 31) + this.quadtree_1.hashCode() | 0, f = a(f, 31) + this.fractal_1.hashCode() | 0, f = a(f, 31) + this.paving_1.hashCode() | 0, f; }, s(Tn).equals = function (f) { return this === f ? !0 : !(!(f instanceof Tn) || !this.poisson_1.equals(f.poisson_1) || !this.quadtree_1.equals(f.quadtree_1) || !this.fractal_1.equals(f.fractal_1) || !this.paving_1.equals(f.paving_1)); };
            function ca() { return Eo(), Eu; }
            function zu() { return Eo(), Mu; }
            function Ou() { return Eo(), Io; }
            function Su() { return Eo(), Au; }
            function qu() { return Eo(), sh; }
            function Mo() { return Zi(), dl; }
            function hh() { return Zi(), ea; }
            function Fu() { return Zi(), lh; }
            function lc(f, m, w, x) {
                var I = m.length, R = m.slice(), C = w.slice(), S = 0;
                if (S < I)
                    e: do {
                        var T = S;
                        if (S = S + 1 | 0, !x[T])
                            continue e;
                        var D = ((T - 1 | 0) + I | 0) % I | 0, U = (T + 1 | 0) % I | 0, Y = m[D] + m[T] * 2 + m[U], G = w[D] + w[T] * 2 + w[U], H = i(Y, G);
                        H > 1e-9 && (R[T] = Y / H, C[T] = G / H);
                    } while (S < I);
                var Q = R.length, V = R;
                su(V, m, 0, 0, Q);
                var te = C.length, ee = C;
                su(ee, w, 0, 0, te);
            }
            function Vi(f, m, w, x) {
                for (var I = ni(m), R = { _v: 0 }, C = W(K(m, 10)), S = m.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                    for (var T = S.next_20eer_k$(), D = 0, U = T.get_size_woubt6_k$(), Y = new Int32Array(U); D < U;) {
                        var G = D;
                        Y[G] = R._v + G | 0, D = D + 1 | 0;
                    }
                    R._v = R._v + T.get_size_woubt6_k$() | 0, C.add_utx5q5_k$(Y);
                }
                var H = C, Q = new Int32Array(I.get_size_woubt6_k$()), V = 0, te = m.get_size_woubt6_k$() - 1 | 0;
                if (V <= te)
                    do {
                        var ee = V;
                        V = V + 1 | 0;
                        var Z = 0, re = H.get_c1px32_k$(ee).length - 1 | 0;
                        if (Z <= re)
                            do {
                                var se = Z;
                                Z = Z + 1 | 0, Q[H.get_c1px32_k$(ee)[se]] = a(se, 2) + (w[ee] ? 1 : 0) | 0;
                            } while (Z <= re);
                    } while (V <= te);
                for (var fe = rl(), ie = f.stripTriangles_rmzodi_k$(H, w).iterator_jk1svi_k$(); ie.hasNext_bitz1p_k$();) {
                    var le = ie.next_20eer_k$(), de = I.get_c1px32_k$(le.a_1), ce = I.get_c1px32_k$(le.b_1), ye = I.get_c1px32_k$(le.c_1), ve = Pr(de, ce), $e = Pr(ce, ye), xe = Pr(ye, de), Ie = Math.max($e, xe), Ee = Math.max(ve, Ie), Ce = $r(de, ce, ye), Se = Ee * x;
                    if (Ce <= Math.max(1e-8, Se)) {
                        var Me = Q[le.a_1];
                        fe.add_utx5q5_k$(Me);
                        var ze = Q[le.b_1];
                        fe.add_utx5q5_k$(ze);
                        var Ne = Q[le.c_1];
                        fe.add_utx5q5_k$(Ne);
                    }
                }
                return fe;
            }
            function Tu(f, m) {
                for (var w = Is(f), x = m.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var I = x.next_20eer_k$(), R = -3;
                    if (R <= 3)
                        do {
                            var C = R;
                            R = R + 1 | 0, w[(((I + C | 0) % f | 0) + f | 0) % f | 0] = !0;
                        } while (R <= 3);
                }
                return w;
            }
            function an() { this.THICKNESS_SHARE_1 = .45, this.WIDTH_SLOPE_1 = .4, this.FOLD_ITERATIONS_1 = 16, this.FOLD_REACH_1 = 3, this.FOLD_SHRINK_1 = .75, this.SLIVER_RATIO_1 = .2, this.FOLD_RATIO_1 = 1e-4, this.MIN_OUTWARD_1 = 2, this.MIN_OUTWARD_SHARE_1 = .3, this.NARROW_SCALE_1 = .35, this.NARROW_FRACTION_1 = .3; }
            s(an).interleave_sjs30i_k$ = function (f) {
                var m = Re(f), w = ae(), x = m.first_1, I = m.last_1;
                if (x <= I)
                    do {
                        var R = x;
                        x = x + 1 | 0;
                        var C = R, S = kr([f.get_c1px32_k$(C), ar(Gr(f.get_c1px32_k$(C), f.get_c1px32_k$((C + 1 | 0) % f.get_size_woubt6_k$() | 0), .5))]);
                        Wt(w, S);
                    } while (R !== I);
                return w;
            }, s(an).orientInterleaved_y4fxqo_k$ = function (f, m) {
                if (ci(f) > 0 === m) {
                    for (var w = W(K(f, 10)), x = f.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                        var I = x.next_20eer_k$(), R = ar(I);
                        w.add_utx5q5_k$(R);
                    }
                    return w;
                }
                for (var C = Bl(f), S = sl(bs(C, 1), Sn(C)), T = W(K(S, 10)), D = S.iterator_jk1svi_k$(); D.hasNext_bitz1p_k$();) {
                    var U = D.next_20eer_k$(), Y = ar(U);
                    T.add_utx5q5_k$(Y);
                }
                return T;
            }, s(an).stations_q0n09y_k$ = function (f) {
                for (var m = ae(), w = 0, x = f.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var I = x.next_20eer_k$(), R = w;
                    w = R + 1 | 0, (De(R) % 2 | 0) === 0 && m.add_utx5q5_k$(I);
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
                        m = ol([!1]);
                        break;
                    case 1:
                        m = ol([!1, !0]);
                        break;
                    case 2:
                        m = ol([!1, !0, !1]);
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
                    var R;
                    e: {
                        var C;
                        if (Qe(f, gt) ? C = f.isEmpty_y1axqb_k$() : C = !1, C) {
                            R = !1;
                            break e;
                        }
                        for (var S = f.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                            var T = S.next_20eer_k$();
                            if (T.get_size_woubt6_k$() < 6 || (T.get_size_woubt6_k$() % 2 | 0) !== 0) {
                                R = !0;
                                break e;
                            }
                        }
                        R = !1;
                    }
                    I = R;
                }
                if (I)
                    return null;
                for (var D = this.rowOffsets_c7y14t_k$(m, w), U = this.rowStaggered_et5rm9_k$(m), Y = -As(D), G = Ll(D), H = new _i(f, w), Q = x.isEmpty_y1axqb_k$() ? null : new _i(x, w), V = ae(), te = f.iterator_jk1svi_k$(); te.hasNext_bitz1p_k$();) {
                    for (var ee = te.next_20eer_k$(), Z = ee.get_size_woubt6_k$(), re = this.smoothedNormals$default_5qrp5l_k$(ee), se = re.component1_7eebsc_k$(), fe = re.component2_7eebsb_k$(), ie = 0, le = new Float64Array(Z); ie < Z;) {
                        var de = ie;
                        le[de] = tr(ee.get_c1px32_k$(de), ee.get_c1px32_k$((de + 1 | 0) % Z | 0)), ie = ie + 1 | 0;
                    }
                    for (var ce = le, ye = new Float64Array(Z), ve = new Float64Array(Z), $e = ai(ce).get_c1px32_k$(Z / 2 | 0) * 2, xe = .3 * $e, Ie = Math.max(2, xe), Ee = Math.min(Y, Ie), Ce = 0, Se = new Float64Array(Z); Ce < Z;)
                        Se[Ce] = 1, Ce = Ce + 1 | 0;
                    var Me = Se, ze = new Float64Array(Z), Ne = null, Be = null, Ye = (Y + G) / .45 * 1.01 + 1e-6, Fe = 0;
                    if (Fe <= 16)
                        e: do {
                            var Xe = Fe;
                            Fe = Fe + 1 | 0;
                            var Pe = 0;
                            if (Pe < Z)
                                do {
                                    var He = Pe;
                                    Pe = Pe + 1 | 0;
                                    var ut = ee.get_c1px32_k$(He);
                                    ye[He] = .45 * H.rayDistance_wtp2i6_k$(ut, se[He], fe[He], Ye);
                                    var We = .45 * H.rayDistance_wtp2i6_k$(ut, -se[He], -fe[He], Ye);
                                    if (Q != null) {
                                        var Ge = We, Te = .45 * Q.rayDistance_wtp2i6_k$(ut, -se[He], -fe[He], Ye);
                                        We = Math.min(Ge, Te);
                                    }
                                    ve[He] = We;
                                } while (Pe < Z);
                            for (var Ve = 0, et = new Float64Array(Z); Ve < Z;) {
                                var pt = Ve, st = ve[pt], ot = Math.min(Y, st);
                                et[pt] = Math.max(ot, Ee) * Me[pt], Ve = Ve + 1 | 0;
                            }
                            var it = et;
                            this.minSmooth_pw27yc_k$(it, ce, .4);
                            for (var tt = 0, nt = new Float64Array(Z); tt < Z;) {
                                var Ue = tt, rt = it[Ue] - ve[Ue];
                                nt[Ue] = Math.max(0, rt), tt = tt + 1 | 0;
                            }
                            var ct = nt, vt = ct.slice();
                            this.maxSmooth_lfr7y_k$(ct, ce, .4);
                            var lt = 0;
                            if (lt < Z)
                                do {
                                    var wt = lt;
                                    lt = lt + 1 | 0;
                                    var Mt = vt[wt], yt = ct[wt], bt = ye[wt] - G, ft = Math.max(0, bt), Tt = Math.min(yt, ft);
                                    ct[wt] = Math.max(Mt, Tt);
                                } while (lt < Z);
                            for (var At = 0, jt = new Float64Array(Z); At < Z;) {
                                var It = At, Ct = (ye[It] - ct[It]) / G, zt = Math.min(1, Ct);
                                jt[It] = _r(zt, 0) * Me[It], At = At + 1 | 0;
                            }
                            ze = jt, this.minSmooth_pw27yc_k$(ze, ce, .4 / G);
                            var Xt = ou(D), Bt = W(K(Xt, 10)), Ht = Xt.first_1, ht = Xt.last_1;
                            if (Ht <= ht)
                                do {
                                    var Vt = Ht;
                                    Ht = Ht + 1 | 0;
                                    var Yt = Vt, Qt = U[Yt] ? 1 : 0, Ot = Z / 2 | 0, mr = W(Ot), Et = 0;
                                    if (Et < Ot)
                                        do {
                                            var fr = Et;
                                            Et = Et + 1 | 0;
                                            var Ft = a(fr, 2) + Qt | 0, Gt = D[Yt] < 0 ? D[Yt] / Y * it[Ft] : D[Yt] * ze[Ft], gr = ct[Ft] + Gt, ir = ar(new Zt(ee.get_c1px32_k$(Ft).x_1 + se[Ft] * gr, ee.get_c1px32_k$(Ft).y_1 + fe[Ft] * gr));
                                            mr.add_utx5q5_k$(ir);
                                        } while (Et < Ot);
                                    Bt.add_utx5q5_k$(mr);
                                } while (Vt !== ht);
                            var sr = Bt, vr = Vi(this, sr, U, .2);
                            if (vr.isEmpty_y1axqb_k$()) {
                                Ne = sr;
                                break e;
                            }
                            var rr = Vi(this, sr, U, 1e-4);
                            rr.isEmpty_y1axqb_k$() && (Be = sr);
                            var br = Tu(Z, vr), Ir = 0;
                            if (Ir < 2)
                                do
                                    Ir = Ir + 1 | 0, lc(Un, se, fe, br);
                                while (Ir < 2);
                            var Ar;
                            if ((Xe % 2 | 0) === 1 ? Ar = !rr.isEmpty_y1axqb_k$() : Ar = !1, Ar) {
                                var Xr = Tu(Z, rr), Sr = 0;
                                if (Sr < Z)
                                    do {
                                        var Er = Sr;
                                        Sr = Sr + 1 | 0, Xr[Er] && (Me[Er] = Me[Er] * .75);
                                    } while (Sr < Z);
                            }
                        } while (Fe <= 16);
                    var qr = Ne;
                    if (Ne = qr ?? Be, Ne == null)
                        return null;
                    for (var Nr = 0, Ur = ze, zr = 0, Wr = Ur.length; zr < Wr;) {
                        var Lr = Ur[zr];
                        zr = zr + 1 | 0, Lr < .35 && (Nr = Nr + 1 | 0);
                    }
                    if (Nr > Z * .3)
                        return null;
                    var Jr = Ne;
                    V.add_utx5q5_k$(Jr);
                }
                var Rr = 0, jn = D.length - 1 | 0;
                if (Rr <= jn)
                    do {
                        var Vr = Rr;
                        Rr = Rr + 1 | 0;
                        for (var Dr = W(K(V, 10)), Kr = V.iterator_jk1svi_k$(); Kr.hasNext_bitz1p_k$();) {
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
                        var R = x;
                        x = x + 1 | 0;
                        for (var C = f.get_c1px32_k$(R + 1 | 0).length, S = 0, T = new Int32Array(C); S < C;) {
                            var D = S;
                            T[D] = m[R] ? ((D - 1 | 0) + C | 0) % C | 0 : D, S = S + 1 | 0;
                        }
                        var U = T, Y = this.zipRows_5apa29_k$(f.get_c1px32_k$(R), f.get_c1px32_k$(R + 1 | 0), U);
                        Wt(w, Y);
                    } while (x < I);
                return w;
            }, s(an).zipRows_5apa29_k$ = function (f, m, w) {
                var x = f.length, I = m.length, R = ae(), C = 0;
                if (C < I)
                    do {
                        var S = C;
                        C = C + 1 | 0;
                        var T = w[S], D = (((w[(S + 1 | 0) % I | 0] - T | 0) % x | 0) + x | 0) % x | 0;
                        D === 0 && (D = x);
                        var U = T + ((D + 1 | 0) / 2 | 0) | 0, Y = T, G = T + D | 0;
                        if (Y < G)
                            do {
                                var H = Y;
                                Y = Y + 1 | 0;
                                var Q = H < U ? m[S] : m[(S + 1 | 0) % I | 0], V = new xr(f[H % x | 0], f[(H + 1 | 0) % x | 0], Q);
                                R.add_utx5q5_k$(V);
                            } while (Y < G);
                        var te = new xr(f[U % x | 0], m[(S + 1 | 0) % I | 0], m[S]);
                        R.add_utx5q5_k$(te);
                    } while (C < I);
                return R;
            }, s(an).smoothedNormals_3j97ky_k$ = function (f, m) {
                var w = f.get_size_woubt6_k$(), x = { _v: new Float64Array(w) }, I = { _v: new Float64Array(w) }, R = 0;
                if (R < w)
                    do {
                        var C = R;
                        R = R + 1 | 0;
                        var S = f.get_c1px32_k$(((C - 1 | 0) + w | 0) % w | 0), T = f.get_c1px32_k$((C + 1 | 0) % w | 0), D = T.x_1 - S.x_1, U = T.y_1 - S.y_1, Y = i(D, U), G = _r(Y, 1e-8);
                        x._v[C] = (T.x_1 - S.x_1) / G, I._v[C] = (T.y_1 - S.y_1) / G;
                    } while (R < w);
                var H = 0;
                if (H < m)
                    do {
                        H = H + 1 | 0;
                        var Q = new Float64Array(w), V = new Float64Array(w), te = 0;
                        if (te < w)
                            do {
                                var ee = te;
                                te = te + 1 | 0;
                                var Z = ((ee - 1 | 0) + w | 0) % w | 0, re = (ee + 1 | 0) % w | 0, se = x._v[Z] + x._v[ee] * 2 + x._v[re], fe = I._v[Z] + I._v[ee] * 2 + I._v[re], ie = i(se, fe);
                                ie < 1e-9 ? (Q[ee] = x._v[ee], V[ee] = I._v[ee]) : (Q[ee] = se / ie, V[ee] = fe / ie);
                            } while (te < w);
                        x._v = Q, I._v = V;
                    } while (H < m);
                for (var le = 0, de = new Float64Array(w); le < w;) {
                    var ce = le;
                    de[ce] = -I._v[ce], le = le + 1 | 0;
                }
                for (var ye = 0, ve = new Float64Array(w); ye < w;) {
                    var $e = ye;
                    ve[$e] = x._v[$e], ye = ye + 1 | 0;
                }
                return _e(de, ve);
            }, s(an).smoothedNormals$default_5qrp5l_k$ = function (f, m, w) { return m = m === y ? 2 : m, w === y ? this.smoothedNormals_3j97ky_k$(f, m) : w.smoothedNormals_3j97ky_k$.call(this, f, m); }, s(an).minSmooth_pw27yc_k$ = function (f, m, w) {
                var x = f.length, I = 0;
                if (I < 2)
                    do {
                        I = I + 1 | 0;
                        var R = 1;
                        if (R <= x)
                            do {
                                var C = R;
                                R = R + 1 | 0;
                                var S = C % x | 0, T = C - 1 | 0, D = f[S], U = f[T] + w * m[T];
                                f[S] = Math.min(D, U);
                            } while (C !== x);
                        var Y = x - 1 | 0;
                        if (0 <= Y)
                            do {
                                var G = Y;
                                Y = Y + -1 | 0;
                                var H = (G + 1 | 0) % x | 0, Q = f[G], V = f[H] + w * m[G];
                                f[G] = Math.min(Q, V);
                            } while (0 <= Y);
                    } while (I < 2);
            }, s(an).maxSmooth_lfr7y_k$ = function (f, m, w) {
                var x = f.length, I = 0;
                if (I < 2)
                    do {
                        I = I + 1 | 0;
                        var R = 1;
                        if (R <= x)
                            do {
                                var C = R;
                                R = R + 1 | 0;
                                var S = C % x | 0, T = C - 1 | 0, D = f[S], U = f[T] - w * m[T];
                                f[S] = Math.max(D, U);
                            } while (C !== x);
                        var Y = x - 1 | 0;
                        if (0 <= Y)
                            do {
                                var G = Y;
                                Y = Y + -1 | 0;
                                var H = (G + 1 | 0) % x | 0, Q = f[G], V = f[H] - w * m[G];
                                f[G] = Math.max(Q, V);
                            } while (0 <= Y);
                    } while (I < 2);
            };
            var Un;
            function Zt(f, m) { this.x_1 = f, this.y_1 = m; }
            s(Zt).toString = function () { return "Point(x=" + this.x_1 + ", y=" + this.y_1 + ")"; }, s(Zt).hashCode = function () { var f = Qn(this.x_1); return f = a(f, 31) + Qn(this.y_1) | 0, f; }, s(Zt).equals = function (f) { return this === f ? !0 : !(!(f instanceof Zt) || !ne(this.x_1, f.x_1) || !ne(this.y_1, f.y_1)); };
            function xr(f, m, w) { this.a_1 = f, this.b_1 = m, this.c_1 = w; }
            s(xr).toString = function () { return "Triangle(a=" + this.a_1 + ", b=" + this.b_1 + ", c=" + this.c_1 + ")"; }, s(xr).hashCode = function () { var f = this.a_1; return f = a(f, 31) + this.b_1 | 0, f = a(f, 31) + this.c_1 | 0, f; }, s(xr).equals = function (f) { return this === f ? !0 : !(!(f instanceof xr) || this.a_1 !== f.a_1 || this.b_1 !== f.b_1 || this.c_1 !== f.c_1); };
            function fi(f, m) { this.low_1 = f, this.high_1 = m; }
            s(fi).toString = function () { return "Edge(low=" + this.low_1 + ", high=" + this.high_1 + ")"; }, s(fi).hashCode = function () { var f = this.low_1; return f = a(f, 31) + this.high_1 | 0, f; }, s(fi).equals = function (f) { return this === f ? !0 : !(!(f instanceof fi) || this.low_1 !== f.low_1 || this.high_1 !== f.high_1); };
            function Wa(f, m) { this.points_1 = f, this.triangles_1 = m; }
            s(Wa).toString = function () { return "LocalMesh(points=" + g(this.points_1) + ", triangles=" + g(this.triangles_1) + ")"; }, s(Wa).hashCode = function () { var f = P(this.points_1); return f = a(f, 31) + P(this.triangles_1) | 0, f; }, s(Wa).equals = function (f) { return this === f ? !0 : !(!(f instanceof Wa) || !ne(this.points_1, f.points_1) || !ne(this.triangles_1, f.triangles_1)); };
            function ar(f) { return new Zt(f.x_1, f.y_1); }
            function ml(f, m) {
                for (var w = ci(f) > 0 === m ? f : Bl(f), x = W(K(w, 10)), I = w.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var R = I.next_20eer_k$(), C = ar(R);
                    x.add_utx5q5_k$(C);
                }
                return x;
            }
            function es(f, m) {
                var w;
                if (rs(f, Sn(m))) {
                    var x = bs(m, 1), I;
                    e: {
                        var R;
                        if (Qe(x, gt) ? R = x.isEmpty_y1axqb_k$() : R = !1, R) {
                            I = !0;
                            break e;
                        }
                        for (var C = x.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                            var S = C.next_20eer_k$();
                            if (rs(f, S)) {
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
            function gl(f, m) {
                if (f.isEmpty_y1axqb_k$() || m.isEmpty_y1axqb_k$())
                    return !1;
                var w = new ts(m), x = Re(f), I;
                e: {
                    var R;
                    if (Qe(x, gt) ? R = x.isEmpty_y1axqb_k$() : R = !1, R) {
                        I = !1;
                        break e;
                    }
                    var C = x.first_1, S = x.last_1;
                    if (C <= S)
                        do {
                            var T = C;
                            C = C + 1 | 0;
                            var D = T, U = f.get_c1px32_k$(D), Y = f.get_c1px32_k$((D + 1 | 0) % f.get_size_woubt6_k$() | 0), G = U.x_1, H = Y.x_1, Q = Math.min(G, H), V = U.y_1, te = Y.y_1, ee = Math.min(V, te), Z = U.x_1, re = Y.x_1, se = Math.max(Z, re), fe = U.y_1, ie = Y.y_1, le = Math.max(fe, ie), de;
                            t: {
                                var ce = w.columnOf_s8nawp_k$(Q - 1e-5), ye = w.columnOf_s8nawp_k$(se + 1e-5), ve = w.rowOf_3xk8eb_k$(ee - 1e-5), $e = w.rowOf_3xk8eb_k$(le + 1e-5), xe = ve;
                                if (xe <= $e)
                                    do {
                                        var Ie = xe;
                                        xe = xe + 1 | 0;
                                        var Ee = ce;
                                        if (Ee <= ye)
                                            do {
                                                var Ce = Ee;
                                                Ee = Ee + 1 | 0;
                                                for (var Se = w.bucket_1dg40o_k$(a(Ie, w.get_columnCount_s7j9ue_k$()) + Ce | 0), Me = 0, ze = Se.length; Me < ze;) {
                                                    var Ne = Se[Me];
                                                    Me = Me + 1 | 0;
                                                    var Be = m.get_c1px32_k$(Ne), Ye = m.get_c1px32_k$((Ne + 1 | 0) % m.get_size_woubt6_k$() | 0);
                                                    if (An(U, Y, Be, Ye) || ji(U, Be, Ye) || ji(Y, Be, Ye) || ji(Be, U, Y) || ji(Ye, U, Y)) {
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
                        } while (T !== S);
                    I = !1;
                }
                return I;
            }
            function Bs(f, m) { var w = (m - f.minX_1) / f.cell_1, x = Math.floor(w); return B(Rt(x), 0, f.columns_1 - 1 | 0); }
            function Hs(f, m) { var w = (m - f.minY_1) / f.cell_1, x = Math.floor(w); return B(Rt(x), 0, f.rows_1 - 1 | 0); }
            function uh() { this.SLACK_1 = 1e-5; }
            function ts(f) {
                this.loop_1 = f;
                var m = 1 / 0, w = 1 / 0, x = -1 / 0, I = -1 / 0, R = 0, C = 0, S = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (C <= S)
                    do {
                        var T = C;
                        C = C + 1 | 0;
                        var D = this.loop_1.get_c1px32_k$(T), U = m, Y = D.x_1;
                        m = Math.min(U, Y);
                        var G = w, H = D.y_1;
                        w = Math.min(G, H);
                        var Q = x, V = D.x_1;
                        x = Math.max(Q, V);
                        var te = I, ee = D.y_1;
                        I = Math.max(te, ee), R = R + tr(D, this.loop_1.get_c1px32_k$((T + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0));
                    } while (C <= S);
                this.minX_1 = m - 1e-5, this.minY_1 = w - 1e-5;
                var Z = x - m, re = I - w, se = Math.max(Z, re) + 1e-5 * 2, fe = this, ie = R / me(this.loop_1.get_size_woubt6_k$(), 1) * 2, le = se / 64, de = Math.max(ie, le);
                fe.cell_1 = _r(de, .001);
                var ce = this, ye = (x + 1e-5 - this.minX_1) / this.cell_1, ve = Math.floor(ye);
                ce.columns_1 = B(Rt(ve) + 1 | 0, 1, 65);
                var $e = this, xe = (I + 1e-5 - this.minY_1) / this.cell_1, Ie = Math.floor(xe);
                $e.rows_1 = B(Rt(Ie) + 1 | 0, 1, 65);
                var Ee = new Int32Array(a(this.columns_1, this.rows_1)), Ce = 0, Se = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (Ce <= Se)
                    do {
                        var Me = Ce;
                        Ce = Ce + 1 | 0;
                        var ze = this.loop_1.get_c1px32_k$(Me), Ne = this.loop_1.get_c1px32_k$((Me + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Be = ze.x_1, Ye = Ne.x_1, Fe = Math.min(Be, Ye), Xe = Bs(this, Fe - 1e-5), Pe = ze.x_1, He = Ne.x_1, ut = Math.max(Pe, He), We = Bs(this, ut + 1e-5), Ge = ze.y_1, Te = Ne.y_1, Ve = Math.min(Ge, Te), et = Hs(this, Ve - 1e-5), pt = ze.y_1, st = Ne.y_1, ot = Math.max(pt, st), it = Hs(this, ot + 1e-5), tt = et;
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
                for (var vt = 0, lt = Ee.length, wt = Array(lt); vt < lt;) {
                    var Mt = vt;
                    wt[Mt] = new Int32Array(Ee[Mt]), vt = vt + 1 | 0;
                }
                var yt = wt, bt = new Int32Array(Ee.length), ft = 0, Tt = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (ft <= Tt)
                    do {
                        var At = ft;
                        ft = ft + 1 | 0;
                        var jt = this.loop_1.get_c1px32_k$(At), It = this.loop_1.get_c1px32_k$((At + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Ct = jt.x_1, zt = It.x_1, Xt = Math.min(Ct, zt), Bt = Bs(this, Xt - 1e-5), Ht = jt.x_1, ht = It.x_1, Vt = Math.max(Ht, ht), Yt = Bs(this, Vt + 1e-5), Qt = jt.y_1, Ot = It.y_1, mr = Math.min(Qt, Ot), Et = Hs(this, mr - 1e-5), fr = jt.y_1, Ft = It.y_1, Gt = Math.max(fr, Ft), gr = Hs(this, Gt + 1e-5), ir = Et;
                        if (ir <= gr)
                            do {
                                var sr = ir;
                                ir = ir + 1 | 0;
                                var vr = Bt;
                                if (vr <= Yt)
                                    do {
                                        var rr = vr;
                                        vr = vr + 1 | 0;
                                        var br = a(sr, this.columns_1) + rr | 0, Ir = yt[br], Ar = bt[br];
                                        bt[br] = Ar + 1 | 0, Ir[Ar] = At;
                                    } while (rr !== Yt);
                            } while (sr !== gr);
                    } while (ft <= Tt);
                this.buckets_1 = yt;
            }
            s(ts).get_columnCount_s7j9ue_k$ = function () { return this.columns_1; }, s(ts).columnOf_s8nawp_k$ = function (f) { return Bs(this, f); }, s(ts).rowOf_3xk8eb_k$ = function (f) { return Hs(this, f); }, s(ts).bucket_1dg40o_k$ = function (f) { return this.buckets_1[f]; };
            function Ri(f) {
                var m;
                if (f.isEmpty_y1axqb_k$())
                    m = !0;
                else {
                    var w;
                    e: {
                        var x;
                        if (Qe(f, gt) ? x = f.isEmpty_y1axqb_k$() : x = !1, x) {
                            w = !1;
                            break e;
                        }
                        for (var I = f.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                            var R = I.next_20eer_k$(), C, S;
                            if (R.get_size_woubt6_k$() < 3)
                                S = !0;
                            else {
                                var T = ci(R);
                                S = Math.abs(T) < 1e-6;
                            }
                            if (S ? C = !0 : C = ch(R), C) {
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
                var D = 0, U = f.get_size_woubt6_k$() - 1 | 0;
                if (D <= U)
                    do {
                        var Y = D;
                        D = D + 1 | 0;
                        var G = 0;
                        if (G < Y)
                            do {
                                var H = G;
                                if (G = G + 1 | 0, gl(f.get_c1px32_k$(Y), f.get_c1px32_k$(H)) || H === 0 && !rs(f.get_c1px32_k$(Y).get_c1px32_k$(0), f.get_c1px32_k$(0)) || H > 0 && (rs(f.get_c1px32_k$(Y).get_c1px32_k$(0), f.get_c1px32_k$(H)) || rs(f.get_c1px32_k$(H).get_c1px32_k$(0), f.get_c1px32_k$(Y))))
                                    return !1;
                            } while (G < Y);
                    } while (D <= U);
                return !0;
            }
            function rs(f, m) {
                for (var w = !1, x = ha(m), I = m.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var R = I.next_20eer_k$();
                    if (R.y_1 > f.y_1 != x.y_1 > f.y_1) {
                        var C = (x.x_1 - R.x_1) * (f.y_1 - R.y_1) / (x.y_1 - R.y_1) + R.x_1;
                        f.x_1 < C && (w = !w);
                    }
                    x = R;
                }
                return w;
            }
            function fh(f, m, w, x) { var I = $r(m, w, f), R = $r(w, x, f), C = $r(x, m, f), S = I < -1e-8 || R < -1e-8 || C < -1e-8, T = I > 1e-8 || R > 1e-8 || C > 1e-8; return !(S && T); }
            function ji(f, m, w) {
                var x = _r(tr(m, w), 1e-8), I = $r(m, w, f);
                if (Math.abs(I) / x > 1e-7)
                    return !1;
                var R, C, S, T = m.x_1, D = w.x_1, U = Math.min(T, D);
                if (f.x_1 >= U - 1e-7) {
                    var Y = m.x_1, G = w.x_1, H = Math.max(Y, G);
                    S = f.x_1 <= H + 1e-7;
                }
                else
                    S = !1;
                if (S) {
                    var Q = m.y_1, V = w.y_1, te = Math.min(Q, V);
                    C = f.y_1 >= te - 1e-7;
                }
                else
                    C = !1;
                if (C) {
                    var ee = m.y_1, Z = w.y_1, re = Math.max(ee, Z);
                    R = f.y_1 <= re + 1e-7;
                }
                else
                    R = !1;
                return R;
            }
            function vl(f, m, w) { var x = w.x_1 - m.x_1, I = w.y_1 - m.y_1, R = x * x + I * I, C; R <= 1e-8 ? C = 0 : C = ((f.x_1 - m.x_1) * x + (f.y_1 - m.y_1) * I) / R; var S = pn(C, 0, 1), T = m.x_1 + x * S - f.x_1, D = m.y_1 + I * S - f.y_1; return T * T + D * D; }
            function Ci(f, m) {
                var w = 1 / 0, x = 0, I = m.get_size_woubt6_k$() - 1 | 0;
                if (x <= I)
                    do {
                        var R = x;
                        x = x + 1 | 0;
                        var C = w, S = vl(f, m.get_c1px32_k$(R), m.get_c1px32_k$((R + 1 | 0) % m.get_size_woubt6_k$() | 0));
                        w = Math.min(C, S);
                    } while (x <= I);
                return w;
            }
            function ch(f) {
                if (f.get_size_woubt6_k$() < 4)
                    return !1;
                var m = new ts(f), w = 0, x = f.get_size_woubt6_k$() - 1 | 0;
                if (w <= x)
                    do {
                        var I = w;
                        w = w + 1 | 0;
                        var R = (I + 1 | 0) % f.get_size_woubt6_k$() | 0, C = f.get_c1px32_k$(I), S = f.get_c1px32_k$(R), T = C.x_1, D = S.x_1, U = Math.min(T, D), Y = C.y_1, G = S.y_1, H = Math.min(Y, G), Q = C.x_1, V = S.x_1, te = Math.max(Q, V), ee = C.y_1, Z = S.y_1, re = Math.max(ee, Z), se;
                        e: {
                            var fe = m.columnOf_s8nawp_k$(U - 1e-5), ie = m.columnOf_s8nawp_k$(te + 1e-5), le = m.rowOf_3xk8eb_k$(H - 1e-5), de = m.rowOf_3xk8eb_k$(re + 1e-5), ce = le;
                            if (ce <= de)
                                do {
                                    var ye = ce;
                                    ce = ce + 1 | 0;
                                    var ve = fe;
                                    if (ve <= ie)
                                        do {
                                            var $e = ve;
                                            ve = ve + 1 | 0;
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
                                                    if (R === Ce || Me === I) {
                                                        Se = !1;
                                                        break t;
                                                    }
                                                    if (I === 0 && Me === 0) {
                                                        Se = !1;
                                                        break t;
                                                    }
                                                    Se = An(f.get_c1px32_k$(I), f.get_c1px32_k$(R), f.get_c1px32_k$(Ce), f.get_c1px32_k$(Me));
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
            function An(f, m, w, x) { var I = $r(f, m, w), R = $r(f, m, x), C = $r(w, x, f), S = $r(w, x, m); return I * R < -1e-8 && C * S < -1e-8; }
            function Ka(f, m, w, x, I) {
                var R = I.x_1 - x.x_1, C = I.y_1 - x.y_1, S = m * C - w * R;
                if (Math.abs(S) < 1e-12)
                    return 1 / 0;
                var T = x.x_1 - f.x_1, D = x.y_1 - f.y_1, U = (T * C - D * R) / S, Y = (T * w - D * m) / S;
                return U > 1e-6 && Y >= -1e-9 && Y <= 1 + 1e-9 ? U : 1 / 0;
            }
            function Gr(f, m, w) { return new Zt(f.x_1 + (m.x_1 - f.x_1) * w, f.y_1 + (m.y_1 - f.y_1) * w); }
            function ci(f) {
                var m = 0, w = 0, x = f.get_size_woubt6_k$() - 1 | 0;
                if (w <= x)
                    do {
                        var I = w;
                        w = w + 1 | 0;
                        var R = (I + 1 | 0) % f.get_size_woubt6_k$() | 0;
                        m = m + (f.get_c1px32_k$(I).x_1 * f.get_c1px32_k$(R).y_1 - f.get_c1px32_k$(R).x_1 * f.get_c1px32_k$(I).y_1);
                    } while (w <= x);
                return m;
            }
            function Qr(f) { return kr([yn(f.a_1, f.b_1), yn(f.b_1, f.c_1), yn(f.c_1, f.a_1)]); }
            function di(f, m) { return f.a_1 !== m.low_1 && f.a_1 !== m.high_1 ? f.a_1 : f.b_1 !== m.low_1 && f.b_1 !== m.high_1 ? f.b_1 : f.c_1; }
            function yn(f, m) { var w = Math.min(f, m), x = Math.max(f, m); return new fi(w, x); }
            function tr(f, m) { var w = f.x_1 - m.x_1, x = f.y_1 - m.y_1; return i(w, x); }
            function Pr(f, m) { var w = f.x_1 - m.x_1, x = f.y_1 - m.y_1; return w * w + x * x; }
            function $r(f, m, w) { return (m.x_1 - f.x_1) * (w.y_1 - f.y_1) - (m.y_1 - f.y_1) * (w.x_1 - f.x_1); }
            function dh(f, m, w) { var x = tr(f, m), I = tr(m, w), R = tr(w, f), C = ph(I, x, R), S = ph(R, x, I), T = ph(x, I, R), D = Math.min(S, T); return Math.min(C, D); }
            function ns(f, m) { var w = (m - f.minX_1) / f.cell_1, x = Math.floor(w); return B(Rt(x), 0, f.columns_1 - 1 | 0); }
            function Ao(f, m) { var w = (m - f.minY_1) / f.cell_1, x = Math.floor(w); return B(Rt(x), 0, f.rows_1 - 1 | 0); }
            function _h(f, m, w, x, I, R) {
                var C = f.starts_1.get_c1px32_k$(R), S = f.ends_1.get_c1px32_k$(R);
                if (vl(m, C, S) < 1e-10)
                    return d;
                var T = w._v, D = Ka(m, x, I, C, S);
                w._v = Math.min(T, D);
            }
            function _i(f, m) {
                var w = this;
                w.starts_1 = ae();
                var x = this;
                x.ends_1 = ae();
                for (var I = f.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var R = I.next_20eer_k$(), C = 0, S = R.get_size_woubt6_k$() - 1 | 0;
                    if (C <= S)
                        do {
                            var T = C;
                            C = C + 1 | 0;
                            var D = this.starts_1, U = R.get_c1px32_k$(T);
                            D.add_utx5q5_k$(U);
                            var Y = this.ends_1, G = R.get_c1px32_k$((T + 1 | 0) % R.get_size_woubt6_k$() | 0);
                            Y.add_utx5q5_k$(G);
                        } while (C <= S);
                }
                var H = ni(f), Q = this, V;
                e: {
                    var te = H.iterator_jk1svi_k$();
                    if (!te.hasNext_bitz1p_k$()) {
                        V = null;
                        break e;
                    }
                    for (var ee = te.next_20eer_k$().x_1; te.hasNext_bitz1p_k$();) {
                        var Z = te.next_20eer_k$().x_1, re = ee;
                        ee = Math.min(re, Z);
                    }
                    V = ee;
                }
                var se = V;
                Q.minX_1 = se ?? 0;
                var fe = this, ie;
                e: {
                    var le = H.iterator_jk1svi_k$();
                    if (!le.hasNext_bitz1p_k$()) {
                        ie = null;
                        break e;
                    }
                    for (var de = le.next_20eer_k$().y_1; le.hasNext_bitz1p_k$();) {
                        var ce = le.next_20eer_k$().y_1, ye = de;
                        de = Math.min(ye, ce);
                    }
                    ie = de;
                }
                var ve = ie;
                fe.minY_1 = ve ?? 0;
                var $e;
                e: {
                    var xe = H.iterator_jk1svi_k$();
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
                    var Ne = H.iterator_jk1svi_k$();
                    if (!Ne.hasNext_bitz1p_k$()) {
                        ze = null;
                        break e;
                    }
                    for (var Be = Ne.next_20eer_k$().y_1; Ne.hasNext_bitz1p_k$();) {
                        var Ye = Ne.next_20eer_k$().y_1, Fe = Be;
                        Be = Math.max(Fe, Ye);
                    }
                    ze = Be;
                }
                var Xe = ze, Pe = Xe ?? 1, He = Me - this.minX_1, ut = Pe - this.minY_1, We = Math.max(He, ut), Ge = _r(We, 1), Te = this, Ve = Ge / 256, et = Math.max(m, Ve);
                Te.cell_1 = _r(et, 1);
                var pt = this, st = (Me - this.minX_1) / this.cell_1, ot = Math.ceil(st);
                pt.columns_1 = me(Rt(ot) + 1 | 0, 1);
                var it = this, tt = (Pe - this.minY_1) / this.cell_1, nt = Math.ceil(tt);
                it.rows_1 = me(Rt(nt) + 1 | 0, 1);
                for (var Ue = 0, rt = a(this.columns_1, this.rows_1), ct = Array(rt); Ue < rt;)
                    ct[Ue] = ae(), Ue = Ue + 1 | 0;
                var vt = ct, lt = 0, wt = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                if (lt <= wt)
                    do {
                        var Mt = lt;
                        lt = lt + 1 | 0;
                        var yt = this.starts_1.get_c1px32_k$(Mt), bt = this.ends_1.get_c1px32_k$(Mt), ft = yt.x_1, Tt = bt.x_1, At = Math.min(ft, Tt), jt = ns(this, At), It = yt.x_1, Ct = bt.x_1, zt = Math.max(It, Ct), Xt = ns(this, zt), Bt = yt.y_1, Ht = bt.y_1, ht = Math.min(Bt, Ht), Vt = Ao(this, ht), Yt = yt.y_1, Qt = bt.y_1, Ot = Math.max(Yt, Qt), mr = Ao(this, Ot), Et = Vt;
                        if (Et <= mr)
                            do {
                                var fr = Et;
                                Et = Et + 1 | 0;
                                var Ft = jt;
                                if (Ft <= Xt)
                                    do {
                                        var Gt = Ft;
                                        Ft = Ft + 1 | 0, vt[a(fr, this.columns_1) + Gt | 0].add_utx5q5_k$(Mt);
                                    } while (Gt !== Xt);
                            } while (fr !== mr);
                    } while (lt <= wt);
                for (var gr = this, ir = 0, sr = vt.length, vr = Array(sr); ir < sr;) {
                    var rr = ir;
                    vr[rr] = Ia(vt[rr]), ir = ir + 1 | 0;
                }
                gr.buckets_1 = vr;
            }
            s(_i).distance_enor6e_k$ = function (f) {
                if (this.starts_1.isEmpty_y1axqb_k$())
                    return 1 / 0;
                var m = ns(this, f.x_1), w = Ao(this, f.y_1), x = this.minX_1 - f.x_1, I = f.x_1 - (this.minX_1 + this.columns_1 * this.cell_1), R = Math.max(x, I), C = this.minY_1 - f.y_1, S = f.y_1 - (this.minY_1 + this.rows_1 * this.cell_1), T = Math.max(C, S), D = Math.max(R, T), U = _r(D, 0), Y = 1 / 0, G = this.columns_1, H = this.rows_1, Q = Math.max(G, H), V = 0;
                if (V <= Q)
                    e: do {
                        var te = V;
                        V = V + 1 | 0;
                        var ee;
                        if (Y < 1 / 0) {
                            var Z = Y;
                            ee = Math.sqrt(Z) <= U + me(te - 1 | 0, 0) * this.cell_1;
                        }
                        else
                            ee = !1;
                        if (ee)
                            break e;
                        var re = w - te | 0, se = w + te | 0;
                        if (re <= se)
                            t: do {
                                var fe = re;
                                if (re = re + 1 | 0, fe < 0 || fe >= this.rows_1)
                                    continue t;
                                for (var ie = fe === (w - te | 0) || fe === (w + te | 0), le = m - te | 0; le <= (m + te | 0);) {
                                    if (0 <= le && le < this.columns_1)
                                        for (var de = this.buckets_1[a(fe, this.columns_1) + le | 0], ce = 0, ye = de.length; ce < ye;) {
                                            var ve = de[ce];
                                            ce = ce + 1 | 0;
                                            var $e = Y, xe = vl(f, this.starts_1.get_c1px32_k$(ve), this.ends_1.get_c1px32_k$(ve));
                                            Y = Math.min($e, xe);
                                        }
                                    le = le + (ie || te === 0 ? 1 : a(2, te)) | 0;
                                }
                            } while (fe !== se);
                    } while (te !== Q);
                var Ie = Y;
                return Math.sqrt(Ie);
            }, s(_i).rayDistance_wtp2i6_k$ = function (f, m, w, x) {
                var I = { _v: 1 / 0 };
                if (!ll(x)) {
                    var R = 0, C = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                    if (R <= C)
                        do {
                            var S = R;
                            R = R + 1 | 0, _h(this, f, I, m, w, S);
                        } while (R <= C);
                    return I._v;
                }
                if (this.starts_1.isEmpty_y1axqb_k$() || f.x_1 + x < this.minX_1 || f.y_1 + x < this.minY_1 || f.x_1 - x > this.minX_1 + this.columns_1 * this.cell_1 || f.y_1 - x > this.minY_1 + this.rows_1 * this.cell_1)
                    return I._v;
                var T = ns(this, f.x_1 - x), D = ns(this, f.x_1 + x), U = Ao(this, f.y_1 - x), Y = Ao(this, f.y_1 + x), G = U;
                if (G <= Y)
                    do {
                        var H = G;
                        G = G + 1 | 0;
                        var Q = T;
                        if (Q <= D)
                            do {
                                var V = Q;
                                Q = Q + 1 | 0;
                                for (var te = this.buckets_1[a(H, this.columns_1) + V | 0], ee = 0, Z = te.length; ee < Z;) {
                                    var re = te[ee];
                                    ee = ee + 1 | 0, _h(this, f, I, m, w, re);
                                }
                            } while (V !== D);
                    } while (H !== Y);
                return I._v;
            };
            function ph(f, m, w) {
                if (m <= 1e-8 || w <= 1e-8)
                    return 0;
                var x = pn((m * m + w * w - f * f) / (2 * m * w), -1, 1);
                return Math.acos(x);
            }
            var da, mh, gh, vh;
            function wh() {
                if (vh)
                    return d;
                vh = !0, da = new Ys("QUADTREE", 0), mh = new Ys("TRIANGLE_FRACTAL", 1), gh = new Ys("CONTOUR_PAVING", 2);
            }
            function Ys(f, m) { Ui.call(this, f, m); }
            function Ni(f, m, w) { this.loops_1 = f, this.candidates_1 = m, this.spacing_1 = w; }
            function Gs(f, m, w, x) { this.points_1 = f, this.triangles_1 = m, this.regions_1 = w, this.interior_1 = x; }
            function yh(f, m, w, x) { w = w === y ? 0 : w, x = x === y ? 24 : x, this.edgeRatio_1 = f, this.gradation_1 = m, this.angle_1 = w, this.maxRows_1 = x; }
            function Xs(f, m, w, x, I) { this.loops_1 = f, this.fine_1 = m, this.first_1 = w, this.coarse_1 = x, this.gradation_1 = I, this.index_1 = new _i(this.loops_1, this.fine_1); }
            s(Xs).distance_enor6e_k$ = function (f) { return this.index_1.distance_enor6e_k$(f); }, s(Xs).inside_xxxi33_k$ = function (f) { return es(f, this.loops_1); }, s(Xs).target_nopobv_k$ = function (f) { return pn(this.first_1 + this.gradation_1 * f, this.first_1, this.coarse_1); };
            function as(f, m, w, x) {
                for (var I = ae(), R = m.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var C = R.next_20eer_k$(), S = Re(C), T = W(K(S, 10)), D = S.first_1, U = S.last_1;
                    if (D <= U)
                        do {
                            var Y = D;
                            D = D + 1 | 0;
                            var G = Y, H = tr(C.get_c1px32_k$(G), C.get_c1px32_k$((G + 1 | 0) % C.get_size_woubt6_k$() | 0));
                            T.add_utx5q5_k$(H);
                        } while (Y !== U);
                    var Q = T;
                    Wt(I, Q);
                }
                var V = u(I), te = _r(V.get_c1px32_k$(V.get_size_woubt6_k$() / 2 | 0), 2), ee = Math.max(w, te);
                return new Xs(m, te, pn(te * x.edgeRatio_1, te, ee), ee, x.gradation_1);
            }
            function Ja(f, m, w, x, I) {
                var R = as(f, w, x, I), C;
                switch (m.ordinal_1) {
                    case 0:
                        C = is(f, R, Us(f, R));
                        break;
                    case 1:
                        C = is(f, R, Pu(f, R));
                        break;
                    case 2:
                        C = $h(f, R, I);
                        break;
                    default:
                        Nt();
                        break;
                }
                return C;
            }
            function Za(f, m, w, x) { this.a_1 = f, this.b_1 = m, this.c_1 = w, this.size_1 = x; }
            function Wn(f, m, w) { return Xi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function _a(f, m) { return j(lu(m, 32)); }
            function pa(f, m) { return j(m); }
            function kh(f, m) {
                var w = ni(m), x = w.iterator_jk1svi_k$();
                if (!x.hasNext_bitz1p_k$())
                    throw yr();
                for (var I = x.next_20eer_k$().x_1; x.hasNext_bitz1p_k$();) {
                    var R = x.next_20eer_k$().x_1, C = I;
                    I = Math.min(C, R);
                }
                var S = I, T = w.iterator_jk1svi_k$();
                if (!T.hasNext_bitz1p_k$())
                    throw yr();
                for (var D = T.next_20eer_k$().y_1; T.hasNext_bitz1p_k$();) {
                    var U = T.next_20eer_k$().y_1, Y = D;
                    D = Math.min(Y, U);
                }
                var G = D, H = w.iterator_jk1svi_k$();
                if (!H.hasNext_bitz1p_k$())
                    throw yr();
                for (var Q = H.next_20eer_k$().x_1; H.hasNext_bitz1p_k$();) {
                    var V = H.next_20eer_k$().x_1, te = Q;
                    Q = Math.max(te, V);
                }
                var ee = Q, Z = w.iterator_jk1svi_k$();
                if (!Z.hasNext_bitz1p_k$())
                    throw yr();
                for (var re = Z.next_20eer_k$().y_1; Z.hasNext_bitz1p_k$();) {
                    var se = Z.next_20eer_k$().y_1, fe = re;
                    re = Math.max(fe, se);
                }
                var ie = re;
                return new Float64Array([S, G, ee, ie]);
            }
            function Ro(f, m, w, x, I, R, C) {
                if (R <= C * 1.0001)
                    return !1;
                var S = new Zt((w.x_1 + x.x_1 + I.x_1) / 3, (w.y_1 + x.y_1 + I.y_1) / 3), T = tr(S, w), D = tr(S, x), U = tr(S, I), Y = Math.max(D, U), G = Math.max(T, Y), H = m.distance_enor6e_k$(S), Q = m.inside_xxxi33_k$(S);
                if (!Q && H > G)
                    return !1;
                var V;
                if (Q) {
                    var te = H - G * .5;
                    V = Math.max(0, te);
                }
                else
                    V = 0;
                var ee = V;
                return R > m.target_nopobv_k$(ee) * 1.0001;
            }
            function zi(f, m, w) { this.apex_1 = f, this.left_1 = m, this.right_1 = w, this.leaf_1 = !0; }
            function Oi(f, m) { this.low_1 = f, this.high_1 = m; }
            s(Oi).toString = function () { return "LatticeEdge(low=" + this.low_1.toString() + ", high=" + this.high_1.toString() + ")"; }, s(Oi).hashCode = function () { var f = this.low_1.hashCode(); return f = a(f, 31) + this.high_1.hashCode() | 0, f; }, s(Oi).equals = function (f) { return this === f ? !0 : !(!(f instanceof Oi) || !F(this.low_1, f.low_1) || !F(this.high_1, f.high_1)); };
            function pi(f, m, w) { return xi(m, w) < 0 ? new Oi(m, w) : new Oi(w, m); }
            function Us(f, m) {
                var w = kh(f, m.loops_1), x = w[0], I = w[1], R = w[2], C = w[3], S = m.coarse_1 / m.first_1, T = Math.log(S), D = T / Math.log(2), U = Math.floor(D), Y = Rt(U), G = Math.max(0, Y), H = Es(G, 10), Q = 1 << (H + 1 | 0), V = m.coarse_1 / Q, te = (R - x) / m.coarse_1, ee = Math.ceil(te), Z = Rt(ee), re = Math.max(1, Z), se = (C - I) / m.coarse_1, fe = Math.ceil(se), ie = Rt(fe), le = Math.max(1, ie), de = x - (re * m.coarse_1 - (R - x)) * .5, ce = I - (le * m.coarse_1 - (C - I)) * .5, ye = Du(de, V, ce), ve = Xa(), $e = ae(), xe = Hl(), Ie = 0;
                if (Ie < le)
                    do {
                        var Ee = Ie;
                        Ie = Ie + 1 | 0;
                        var Ce = 0;
                        if (Ce < re)
                            do {
                                var Se = Ce;
                                Ce = Ce + 1 | 0;
                                var Me = a(Se, Q), ze = a(Ee, Q), Ne = Wn(f, Me, ze), Be = Wn(f, Me + Q | 0, ze), Ye = Wn(f, Me + Q | 0, ze + Q | 0), Fe = Wn(f, Me, ze + Q | 0);
                                ((Se + Ee | 0) % 2 | 0) === 0 ? (Ws($e, xe, ve, new zi(Be, Ne, Ye)), Ws($e, xe, ve, new zi(Fe, Ye, Ne))) : (Ws($e, xe, ve, new zi(Ne, Fe, Be)), Ws($e, xe, ve, new zi(Ye, Be, Fe)));
                            } while (Ce < re);
                    } while (Ie < le);
                e: for (;;) {
                    if (xe.isEmpty_y1axqb_k$())
                        break e;
                    var Xe = xe.removeFirst_58pi0k_k$();
                    if (!Xe.leaf_1)
                        continue e;
                    var Pe = ye(Xe.apex_1);
                    Ro(f, m, Pe, ye(Xe.left_1), ye(Xe.right_1), tr(Pe, ye(Xe.left_1)), m.first_1) && No($e, ve, xe, Xe);
                }
                for (var He = ae(), ut = $e.iterator_jk1svi_k$(); ut.hasNext_bitz1p_k$();) {
                    var We = ut.next_20eer_k$();
                    We.leaf_1 && He.add_utx5q5_k$(We);
                }
                for (var Ge = W(K(He, 10)), Te = He.iterator_jk1svi_k$(); Te.hasNext_bitz1p_k$();) {
                    var Ve = Te.next_20eer_k$(), et = new Za(Ve.apex_1, Ve.left_1, Ve.right_1, tr(ye(Ve.apex_1), ye(Ve.left_1)));
                    Ge.add_utx5q5_k$(et);
                }
                var pt = Ge;
                return _e(pt, ye);
            }
            function Si(f, m, w, x) { this.a_1 = f, this.b_1 = m, this.c_1 = w, this.size_1 = x; }
            function Pu(f, m) {
                var w = kh(f, m.loops_1), x = m.coarse_1 / m.first_1, I = Math.log(x), R = Math.log(2), C = Rt(hu(I / R)), S = Math.max(0, C), T = Es(S, 10), D = 1 << T, U = m.coarse_1 / D, Y = m.coarse_1 * .8660254037844386, G = (w[3] - w[1]) / Y, H = Math.ceil(G), Q = Rt(H), V = Math.max(1, Q), te = w[1] - (V * Y - (w[3] - w[1])) * .5, ee = w[0], Z = fc(ee, U, te), re = mo(), se = rl(), fe = Hl(), ie = w[2] - w[0], le = -1;
                if (le <= V)
                    do {
                        var de = le;
                        le = le + 1 | 0;
                        var ce = a(de, D), ye = (-ce | 0) * .5 / D, ve = Math.floor(ye), $e = Rt(ve) - 1 | 0, xe = (ie / U - ce * .5) / D, Ie = Math.ceil(xe), Ee = Rt(Ie) + 1 | 0, Ce = $e;
                        if (Ce <= Ee)
                            do {
                                var Se = Ce;
                                Ce = Ce + 1 | 0;
                                var Me = a(Se, D);
                                Ks(se, fe, re, new Si(Wn(f, Me, ce), Wn(f, Me + D | 0, ce), Wn(f, Me, ce + D | 0), D)), Ks(se, fe, re, new Si(Wn(f, Me + D | 0, ce), Wn(f, Me + D | 0, ce + D | 0), Wn(f, Me, ce + D | 0), D));
                            } while (Se !== Ee);
                    } while (de !== V);
                e: for (;;) {
                    var ze;
                    if (fe.isEmpty_y1axqb_k$() ? ze = !1 : ze = se.get_size_woubt6_k$() < 24e3, !ze)
                        break e;
                    var Ne = fe.removeFirst_58pi0k_k$();
                    if (!se.contains_aljjnj_k$(Ne) || Ne.size_1 < 2)
                        continue e;
                    Ro(f, m, Z(Ne.a_1), Z(Ne.b_1), Z(Ne.c_1), Ne.size_1 * U, m.first_1 * 1.4142135623730951) && Yu(se, fe, re, Ne);
                }
                fe.clear_j9egeb_k$();
                do {
                    var Be = !1, Ye = uu(se).iterator_jk1svi_k$();
                    e: for (; Ye.hasNext_bitz1p_k$();) {
                        var Fe = Ye.next_20eer_k$();
                        if (!se.contains_aljjnj_k$(Fe) || Fe.size_1 < 2 || se.get_size_woubt6_k$() >= 24e3)
                            continue e;
                        var Xe = 0, Pe = !1, He = Gu(Fe).iterator_jk1svi_k$();
                        t: for (; He.hasNext_bitz1p_k$();) {
                            var ut = He.next_20eer_k$(), We = ut.component1_7eebsc_k$(), Ge = ut.component2_7eebsb_k$();
                            if (!re.contains_aljjnj_k$(Fi(We, Ge)))
                                continue t;
                            if (Xe = Xe + 1 | 0, (Fe.size_1 % 4 | 0) === 0) {
                                var Te = (_a(f, Ge) - _a(f, We) | 0) / 4 | 0, Ve = (pa(f, Ge) - pa(f, We) | 0) / 4 | 0;
                                (re.contains_aljjnj_k$(Wn(f, _a(f, We) + Te | 0, pa(f, We) + Ve | 0)) || re.contains_aljjnj_k$(Wn(f, _a(f, We) + a(Te, 3) | 0, pa(f, We) + a(Ve, 3) | 0))) && (Pe = !0);
                            }
                        }
                        (Pe || Xe === 3) && (Yu(se, fe, re, Fe), Be = !0);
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
                                var vt = ct;
                                ct = ct + 1 | 0;
                                var lt = re.contains_aljjnj_k$(Fi(it.get_c1px32_k$(vt), it.get_c1px32_k$((vt + 1 | 0) % 3 | 0)));
                                rt.add_utx5q5_k$(lt);
                            } while (ct < 3);
                        tt = rt;
                    }
                    var wt = tt, Mt;
                    e: {
                        var yt;
                        if (Qe(wt, gt) ? yt = wt.isEmpty_y1axqb_k$() : yt = !1, yt) {
                            Mt = 0;
                            break e;
                        }
                        for (var bt = 0, ft = wt.iterator_jk1svi_k$(); ft.hasNext_bitz1p_k$();) {
                            var Tt = ft.next_20eer_k$();
                            Tt && (bt = bt + 1 | 0, fu(bt));
                        }
                        Mt = bt;
                    }
                    switch (Mt) {
                        case 0:
                            var At = new Za(st.a_1, st.b_1, st.c_1, ot);
                            et.add_utx5q5_k$(At);
                            break;
                        case 1:
                            var jt = wt.indexOf_si1fv9_k$(!0), It = it.get_c1px32_k$(jt), Ct = it.get_c1px32_k$((jt + 1 | 0) % 3 | 0), zt = it.get_c1px32_k$((jt + 2 | 0) % 3 | 0), Xt = Fi(It, Ct), Bt = new Za(It, Xt, zt, ot * .5);
                            et.add_utx5q5_k$(Bt);
                            var Ht = new Za(Xt, Ct, zt, ot * .5);
                            et.add_utx5q5_k$(Ht);
                            break;
                        default:
                            var ht = wt.indexOf_si1fv9_k$(!1), Vt = it.get_c1px32_k$(ht), Yt = it.get_c1px32_k$((ht + 1 | 0) % 3 | 0), Qt = it.get_c1px32_k$((ht + 2 | 0) % 3 | 0), Ot = Fi(Yt, Qt), mr = Fi(Qt, Vt), Et = new Za(Qt, mr, Ot, ot * .5);
                            et.add_utx5q5_k$(Et);
                            var fr = new Za(mr, Vt, Yt, ot * .5);
                            et.add_utx5q5_k$(fr);
                            var Ft = new Za(mr, Yt, Ot, ot * .5);
                            et.add_utx5q5_k$(Ft);
                            break;
                    }
                }
                return _e(et, Z);
            }
            function is(f, m, w) {
                var x = w.component1_7eebsc_k$(), I = w.component2_7eebsb_k$(), R = Xa(), C = Xa(), S = Xa(), T = ae(), D = ae(), U = x.iterator_jk1svi_k$();
                e: for (; U.hasNext_bitz1p_k$();) {
                    var Y = U.next_20eer_k$(), G = .6 * Y.size_1;
                    if (bh(C, R, I, m, Y.a_1) < G || bh(C, R, I, m, Y.b_1) < G || bh(C, R, I, m, Y.c_1) < G)
                        continue e;
                    var H = ma(R, I, Y.a_1), Q = ma(R, I, Y.b_1), V = ma(R, I, Y.c_1), te = kr([Gr(H, Q, .5), Gr(Q, V, .5), Gr(V, H, .5), new Zt((H.x_1 + Q.x_1 + V.x_1) / 3, (H.y_1 + Q.y_1 + V.y_1) / 3)]), ee;
                    t: {
                        var Z;
                        if (Qe(te, gt) ? Z = te.isEmpty_y1axqb_k$() : Z = !1, Z) {
                            ee = !1;
                            break t;
                        }
                        for (var re = te.iterator_jk1svi_k$(); re.hasNext_bitz1p_k$();) {
                            var se = re.next_20eer_k$();
                            if (Js(m, se) < G * .5) {
                                ee = !0;
                                break t;
                            }
                        }
                        ee = !1;
                    }
                    if (ee)
                        continue e;
                    for (var fe = kr([Y.a_1, Y.b_1, Y.c_1]), ie = W(K(fe, 10)), le = fe.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                        var de = le.next_20eer_k$(), ce = S.get_wei43m_k$(de), ye;
                        if (ce == null) {
                            var ve = ma(R, I, de);
                            T.add_utx5q5_k$(ve);
                            var $e = Dt(T);
                            S.put_4fpzoq_k$(de, $e), ye = $e;
                        }
                        else
                            ye = ce;
                        var xe = ye;
                        ie.add_utx5q5_k$(xe);
                    }
                    var Ie = ie, Ee;
                    $r(H, Q, V) > 0 ? Ee = new Int32Array([Ie.get_c1px32_k$(0), Ie.get_c1px32_k$(1), Ie.get_c1px32_k$(2)]) : Ee = new Int32Array([Ie.get_c1px32_k$(0), Ie.get_c1px32_k$(2), Ie.get_c1px32_k$(1)]);
                    var Ce = Ee;
                    D.add_utx5q5_k$(Ce);
                }
                for (var Se = ni(m.loops_1), Me = { _v: 0 }, ze = m.loops_1, Ne = W(K(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                    for (var Ye = Be.next_20eer_k$(), Fe = 0, Xe = Ye.get_size_woubt6_k$(), Pe = new Int32Array(Xe); Fe < Xe;) {
                        var He = Fe;
                        Pe[He] = Me._v + He | 0, Fe = Fe + 1 | 0;
                    }
                    Me._v = Me._v + Ye.get_size_woubt6_k$() | 0, Ne.add_utx5q5_k$(Pe);
                }
                var ut = Ne, We = hc(f, D);
                if (We.isEmpty_y1axqb_k$())
                    return new Gs(Se, q(), Lt(new Ni(ut, q(), m.fine_1)), T);
                for (var Ge = Xa(), Te = Ga(Se), Ve = W(K(We, 10)), et = We.iterator_jk1svi_k$(); et.hasNext_bitz1p_k$();) {
                    var pt = et.next_20eer_k$(), st = new xr(ga(Ge, Te, T, pt[0]), ga(Ge, Te, T, pt[1]), ga(Ge, Te, T, pt[2]));
                    Ve.add_utx5q5_k$(st);
                }
                for (var ot = Ve, it = W(K(ot, 10)), tt = ot.iterator_jk1svi_k$(); tt.hasNext_bitz1p_k$();) {
                    var nt = tt.next_20eer_k$(), Ue = new Int32Array([nt.a_1, nt.b_1, nt.c_1]);
                    it.add_utx5q5_k$(Ue);
                }
                var rt = jo(f, it), ct;
                if (rt == null)
                    return null;
                ct = rt;
                var vt = ct;
                Lu(f, Te, ot, vt, m);
                var lt = Na(f, Te, ut, vt), wt;
                if (lt == null)
                    return null;
                wt = lt;
                for (var Mt = wt, yt = W(K(Mt, 10)), bt = Mt.iterator_jk1svi_k$(); bt.hasNext_bitz1p_k$();) {
                    for (var ft = bt.next_20eer_k$(), Tt = ur, At = W(K(ft, 10)), jt = ft.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                        for (var It = jt.next_20eer_k$(), Ct = W(It.length), zt = 0, Xt = It.length; zt < Xt;) {
                            var Bt = It[zt];
                            zt = zt + 1 | 0;
                            var Ht = Te.get_c1px32_k$(Bt);
                            Ct.add_utx5q5_k$(Ht);
                        }
                        At.add_utx5q5_k$(Ct);
                    }
                    var ht = new Ni(ft, Tt.hexLattice_4y830_k$(At, m.first_1, 1), m.first_1);
                    yt.add_utx5q5_k$(ht);
                }
                return new Gs(Te, ot, yt, T);
            }
            function hc(f, m) {
                var w = m, x = 0;
                if (x < 64)
                    do {
                        x = x + 1 | 0;
                        for (var I = mo(), R = w.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                            var C = R.next_20eer_k$(), S = 0;
                            if (S <= 2)
                                do {
                                    var T = S;
                                    S = S + 1 | 0;
                                    var D = wl(ur, C[T], C[(T + 1 | 0) % 3 | 0]);
                                    I.add_utx5q5_k$(D);
                                } while (S <= 2);
                        }
                        for (var U = Xa(), Y = new Int32Array(w.get_size_woubt6_k$()), G = w.iterator_jk1svi_k$(), H = 0; G.hasNext_bitz1p_k$();) {
                            var Q = H;
                            H = H + 1 | 0;
                            var V = G.next_20eer_k$(), te = 0;
                            if (te <= 2)
                                do {
                                    var ee = te;
                                    te = te + 1 | 0;
                                    var Z = V[ee], re = V[(ee + 1 | 0) % 3 | 0];
                                    if (!I.contains_aljjnj_k$(wl(ur, re, Z))) {
                                        Y[Q] = Y[Q] + 1 | 0;
                                        var se = U.get_wei43m_k$(Z), fe = (se ?? 0) + 1 | 0;
                                        U.put_4fpzoq_k$(Z, fe);
                                    }
                                } while (te <= 2);
                        }
                        for (var ie = Dl(), le = U.get_entries_p20ztl_k$().iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                            var de = le.next_20eer_k$();
                            de.get_value_j01efc_k$() > 1 && ie.put_4fpzoq_k$(de.get_key_18j28a_k$(), de.get_value_j01efc_k$());
                        }
                        for (var ce = ie.get_keys_wop4xp_k$(), ye = w, ve = ae(), $e = 0, xe = ye.iterator_jk1svi_k$(); xe.hasNext_bitz1p_k$();) {
                            var Ie = xe.next_20eer_k$(), Ee = $e;
                            $e = Ee + 1 | 0;
                            var Ce = De(Ee), Se;
                            if (Y[Ce] < 3) {
                                var Me;
                                if (Y[Ce] > 0) {
                                    var ze;
                                    e: {
                                        for (var Ne = 0, Be = Ie.length; Ne < Be;) {
                                            var Ye = Ie[Ne];
                                            if (Ne = Ne + 1 | 0, ce.contains_aljjnj_k$(Ye)) {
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
                            Se && ve.add_utx5q5_k$(Ie);
                        }
                        var Fe = ve;
                        if (Fe.get_size_woubt6_k$() === w.get_size_woubt6_k$())
                            return w;
                        w = Fe;
                    } while (x < 64);
                return w;
            }
            function wl(f, m, w) { return Xi(nn(Kt(m), 32), ki(Kt(w), new b(-1, 0))); }
            function Lu(f, m, w, x, I) {
                for (var R = Xa(), C = w.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();)
                    for (var S = C.next_20eer_k$(), T = new Int32Array([S.a_1, S.b_1, S.c_1]), D = 0, U = T.length; D < U;) {
                        var Y = T[D];
                        D = D + 1 | 0;
                        var G = R.get_wei43m_k$(Y), H;
                        if (G == null) {
                            var Q = ae();
                            R.put_4fpzoq_k$(Y, Q), H = Q;
                        }
                        else
                            H = G;
                        H.add_utx5q5_k$(S);
                    }
                var V = 0;
                if (V < 2)
                    do {
                        V = V + 1 | 0;
                        for (var te = x.iterator_jk1svi_k$(); te.hasNext_bitz1p_k$();) {
                            var ee = te.next_20eer_k$(), Z = 0, re = ee.length;
                            e: for (; Z < re;) {
                                var se = Z, fe = ee[Z];
                                Z = Z + 1 | 0;
                                var ie = m.get_c1px32_k$(fe), le = I.distance_enor6e_k$(ie), de = .8660254037844386 * .5 * (tr(ie, m.get_c1px32_k$(ee[(se + 1 | 0) % ee.length | 0])) + tr(ie, m.get_c1px32_k$(ee[((se - 1 | 0) + ee.length | 0) % ee.length | 0]))), ce = I.distance_enor6e_k$(new Zt(ie.x_1 + .5, ie.y_1)) - I.distance_enor6e_k$(new Zt(ie.x_1 - .5, ie.y_1)), ye = I.distance_enor6e_k$(new Zt(ie.x_1, ie.y_1 + .5)) - I.distance_enor6e_k$(new Zt(ie.x_1, ie.y_1 - .5)), ve = i(ce, ye);
                                if (ve < 1e-6)
                                    continue e;
                                var $e = Aa(R, fe).iterator_jk1svi_k$();
                                if (!$e.hasNext_bitz1p_k$())
                                    throw yr();
                                for (var xe = $e.next_20eer_k$(), Ie = kr([xe.a_1, xe.b_1, xe.c_1]), Ee = ae(), Ce = Ie.iterator_jk1svi_k$(); Ce.hasNext_bitz1p_k$();) {
                                    var Se = Ce.next_20eer_k$();
                                    Se !== fe && Ee.add_utx5q5_k$(Se);
                                }
                                var Me = Ee.iterator_jk1svi_k$();
                                if (!Me.hasNext_bitz1p_k$())
                                    throw yr();
                                for (var ze = Me.next_20eer_k$(), Ne = tr(m.get_c1px32_k$(ze), ie); Me.hasNext_bitz1p_k$();) {
                                    var Be = Me.next_20eer_k$(), Ye = tr(m.get_c1px32_k$(Be), ie), Fe = Ne;
                                    Ne = Math.min(Fe, Ye);
                                }
                                for (var Xe = Ne; $e.hasNext_bitz1p_k$();) {
                                    for (var Pe = $e.next_20eer_k$(), He = kr([Pe.a_1, Pe.b_1, Pe.c_1]), ut = ae(), We = He.iterator_jk1svi_k$(); We.hasNext_bitz1p_k$();) {
                                        var Ge = We.next_20eer_k$();
                                        Ge !== fe && ut.add_utx5q5_k$(Ge);
                                    }
                                    var Te = ut.iterator_jk1svi_k$();
                                    if (!Te.hasNext_bitz1p_k$())
                                        throw yr();
                                    for (var Ve = Te.next_20eer_k$(), et = tr(m.get_c1px32_k$(Ve), ie); Te.hasNext_bitz1p_k$();) {
                                        var pt = Te.next_20eer_k$(), st = tr(m.get_c1px32_k$(pt), ie), ot = et;
                                        et = Math.min(ot, st);
                                    }
                                    var it = et, tt = Xe;
                                    Xe = Math.min(tt, it);
                                }
                                var nt = Xe, Ue = .4 * nt, rt = pn(de - le, -Ue, Ue), ct = 0;
                                if (ct < 4)
                                    t: do {
                                        ct = ct + 1 | 0;
                                        var vt = rt;
                                        if (Math.abs(vt) < .25)
                                            break t;
                                        var lt = ar(new Zt(ie.x_1 + ce / ve * rt, ie.y_1 + ye / ve * rt));
                                        if (Ih(I, R, m, fe, lt, de)) {
                                            m.set_82063s_k$(fe, lt);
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
                    var I = x.next_20eer_k$(), R = 0;
                    if (R <= 2)
                        do {
                            var C = R;
                            R = R + 1 | 0;
                            var S = wl(f, I[C], I[(C + 1 | 0) % 3 | 0]);
                            w.add_utx5q5_k$(S);
                        } while (R <= 2);
                }
                for (var T = Xa(), D = m.iterator_jk1svi_k$(); D.hasNext_bitz1p_k$();) {
                    var U = D.next_20eer_k$(), Y = 0;
                    if (Y <= 2)
                        do {
                            var G = Y;
                            Y = Y + 1 | 0;
                            var H = U[G], Q = U[(G + 1 | 0) % 3 | 0];
                            if (!w.contains_aljjnj_k$(wl(f, Q, H)) && T.put_4fpzoq_k$(H, Q) != null)
                                return null;
                        } while (Y <= 2);
                }
                var V = ae(), te = mo(), ee = T.get_keys_wop4xp_k$().iterator_jk1svi_k$();
                e: for (; ee.hasNext_bitz1p_k$();) {
                    var Z = ee.next_20eer_k$();
                    if (te.contains_aljjnj_k$(Z))
                        continue e;
                    for (var re = ae(), se = Z; !te.contains_aljjnj_k$(se);) {
                        var fe = se;
                        te.add_utx5q5_k$(fe);
                        var ie = se;
                        re.add_utx5q5_k$(ie);
                        var le = T.get_wei43m_k$(se), de;
                        if (le == null)
                            return null;
                        de = le, se = de;
                    }
                    if (se !== Z || re.get_size_woubt6_k$() < 3)
                        return null;
                    var ce = Ia(re);
                    V.add_utx5q5_k$(ce);
                }
                return V;
            }
            function Na(f, m, w, x) {
                for (var I = $t(w, x), R = W(K(I, 10)), C = I.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    for (var S = C.next_20eer_k$(), T = W(S.length), D = 0, U = S.length; D < U;) {
                        var Y = S[D];
                        D = D + 1 | 0;
                        var G = m.get_c1px32_k$(Y);
                        T.add_utx5q5_k$(G);
                    }
                    R.add_utx5q5_k$(T);
                }
                for (var H = R, Q = W(K(H, 10)), V = H.iterator_jk1svi_k$(); V.hasNext_bitz1p_k$();) {
                    var te = V.next_20eer_k$(), ee = ci(te);
                    Q.add_utx5q5_k$(ee);
                }
                for (var Z = Q, re = 0, se = I.get_size_woubt6_k$(), fe = new Int32Array(se); re < se;)
                    fe[re] = -1, re = re + 1 | 0;
                var ie = fe, le = 0, de = I.get_size_woubt6_k$() - 1 | 0;
                if (le <= de)
                    do {
                        var ce = le;
                        le = le + 1 | 0;
                        var ye = -1, ve = 0, $e = I.get_size_woubt6_k$() - 1 | 0;
                        if (ve <= $e)
                            e: do {
                                var xe = ve;
                                ve = ve + 1 | 0;
                                var Ie;
                                if (ce === xe)
                                    Ie = !0;
                                else {
                                    var Ee = Z.get_c1px32_k$(xe), Ce = Math.abs(Ee), Se = Z.get_c1px32_k$(ce);
                                    Ie = Ce <= Math.abs(Se);
                                }
                                if (Ie || !rs(H.get_c1px32_k$(ce).get_c1px32_k$(0), H.get_c1px32_k$(xe)))
                                    continue e;
                                var Me;
                                if (ye < 0)
                                    Me = !0;
                                else {
                                    var ze = Z.get_c1px32_k$(xe), Ne = Math.abs(ze), Be = Z.get_c1px32_k$(ye);
                                    Me = Ne < Math.abs(Be);
                                }
                                Me && (ye = xe);
                            } while (ve <= $e);
                        ie[ce] = ye;
                    } while (le <= de);
                var Ye = Re(I), Fe;
                e: {
                    var Xe;
                    if (Qe(Ye, gt) ? Xe = Ye.isEmpty_y1axqb_k$() : Xe = !1, Xe) {
                        Fe = !1;
                        break e;
                    }
                    var Pe = Ye.first_1, He = Ye.last_1;
                    if (Pe <= He)
                        do {
                            var ut = Pe;
                            Pe = Pe + 1 | 0;
                            var We = ut;
                            if (!zo(w, Z, We) && (ie[We] < 0 || !zo(w, Z, ie[We]))) {
                                Fe = !0;
                                break e;
                            }
                        } while (ut !== He);
                    Fe = !1;
                }
                if (Fe)
                    return null;
                var Ge = Re(I), Te;
                e: {
                    var Ve;
                    if (Qe(Ge, gt) ? Ve = Ge.isEmpty_y1axqb_k$() : Ve = !1, Ve) {
                        Te = !1;
                        break e;
                    }
                    var et = Ge.first_1, pt = Ge.last_1;
                    if (et <= pt)
                        do {
                            var st = et;
                            et = et + 1 | 0;
                            var ot = st;
                            if (ot > 0 && zo(w, Z, ot) && (ie[ot] < 0 || zo(w, Z, ie[ot]))) {
                                Te = !0;
                                break e;
                            }
                        } while (st !== pt);
                    Te = !1;
                }
                if (Te)
                    return null;
                var it = Re(I), tt = ae(), nt = it.first_1, Ue = it.last_1;
                if (nt <= Ue)
                    do {
                        var rt = nt;
                        nt = nt + 1 | 0;
                        var ct = rt;
                        zo(w, Z, ct) && tt.add_utx5q5_k$(rt);
                    } while (rt !== Ue);
                for (var vt = W(K(tt, 10)), lt = tt.iterator_jk1svi_k$(); lt.hasNext_bitz1p_k$();) {
                    var wt = lt.next_20eer_k$(), Mt = Lt(os(Z, I, wt, !0)), yt = Re(I), bt = ae(), ft = yt.first_1, Tt = yt.last_1;
                    if (ft <= Tt)
                        do {
                            var At = ft;
                            ft = ft + 1 | 0, ie[At] === wt && bt.add_utx5q5_k$(At);
                        } while (At !== Tt);
                    for (var jt = W(K(bt, 10)), It = bt.iterator_jk1svi_k$(); It.hasNext_bitz1p_k$();) {
                        var Ct = It.next_20eer_k$(), zt = os(Z, I, Ct, !1);
                        jt.add_utx5q5_k$(zt);
                    }
                    var Xt = $t(Mt, jt);
                    vt.add_utx5q5_k$(Xt);
                }
                return vt;
            }
            function $h(f, m, w) {
                for (var x = Ga(ni(m.loops_1)), I = { _v: 0 }, R = m.loops_1, C = W(K(R, 10)), S = R.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                    for (var T = S.next_20eer_k$(), D = 0, U = T.get_size_woubt6_k$(), Y = new Int32Array(U); D < U;) {
                        var G = D;
                        Y[G] = I._v + G | 0, D = D + 1 | 0;
                    }
                    I._v = I._v + T.get_size_woubt6_k$() | 0, C.add_utx5q5_k$(Y);
                }
                for (var H = Ga(C), Q = new Float64Array(H.get_size_woubt6_k$()), V = 0, te = H.get_size_woubt6_k$(), ee = Is(te); V < te;)
                    ee[V] = !0, V = V + 1 | 0;
                var Z = ee, re = ae(), se = B(w.maxRows_1, 0, 24), fe = 0;
                if (fe < se)
                    do {
                        fe = fe + 1 | 0;
                        e: {
                            var ie;
                            t: {
                                for (var le = 0, de = Z.length; le < de;) {
                                    var ce = Z[le];
                                    if (le = le + 1 | 0, ce) {
                                        ie = !1;
                                        break t;
                                    }
                                }
                                ie = !0;
                            }
                            if (ie)
                                break e;
                            var ye = 0, ve = H.get_size_woubt6_k$() - 1 | 0;
                            if (ye <= ve)
                                t: do {
                                    var $e = ye;
                                    if (ye = ye + 1 | 0, !Z[$e])
                                        continue t;
                                    var xe = H.get_c1px32_k$($e), Ie = Co(ur, m, x, H, $e, Q[$e]);
                                    if (Ie == null) {
                                        Z[$e] = !1;
                                        continue t;
                                    }
                                    for (var Ee = Ie.component1_7eebsc_k$(), Ce = Ie.component2_7eebsb_k$(), Se = Ie.component3_7eebsa_k$(), Me = 0, ze = Ee.get_size_woubt6_k$(), Ne = new Int32Array(ze); Me < ze;) {
                                        var Be = Me;
                                        Ne[Be] = x.get_size_woubt6_k$() + Be | 0, Me = Me + 1 | 0;
                                    }
                                    var Ye = Ne;
                                    Wt(x, Ee);
                                    var Fe = Un.zipRows_5apa29_k$(xe, Ye, Ce);
                                    Wt(re, Fe), H.set_82063s_k$($e, Ye), Q[$e] = Q[$e] + Se;
                                } while (ye <= ve);
                        }
                    } while (fe < se);
                for (var Xe = W(K(H, 10)), Pe = H.iterator_jk1svi_k$(); Pe.hasNext_bitz1p_k$();) {
                    for (var He = Pe.next_20eer_k$(), ut = W(He.length), We = 0, Ge = He.length; We < Ge;) {
                        var Te = He[We];
                        We = We + 1 | 0;
                        var Ve = x.get_c1px32_k$(Te);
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
                var tt = pt, nt = bs(x, tt), Ue = as(f, et, m.coarse_1, w), rt = is(f, Ue, Pu(f, Ue));
                if (rt == null) {
                    var ct = f.hexLattice$default_75mfjf_k$(et, Ue.coarse_1);
                    return new Gs(x, re, Lt(new Ni(uu(H), ct, Ue.first_1)), $t(nt, ct));
                }
                for (var vt = ae(), lt = H.iterator_jk1svi_k$(); lt.hasNext_bitz1p_k$();) {
                    var wt = lt.next_20eer_k$(), Mt = tu(wt);
                    Wt(vt, Mt);
                }
                var yt = vt, bt = x.get_size_woubt6_k$() - yt.get_size_woubt6_k$() | 0, ft = bs(rt.points_1, yt.get_size_woubt6_k$());
                Wt(x, ft);
                for (var Tt = rt.triangles_1, At = W(K(Tt, 10)), jt = Tt.iterator_jk1svi_k$(); jt.hasNext_bitz1p_k$();) {
                    var It = jt.next_20eer_k$(), Ct = new xr(Oo(yt, bt, It.a_1), Oo(yt, bt, It.b_1), Oo(yt, bt, It.c_1));
                    At.add_utx5q5_k$(Ct);
                }
                Wt(re, At);
                for (var zt = rt.regions_1, Xt = W(K(zt, 10)), Bt = zt.iterator_jk1svi_k$(); Bt.hasNext_bitz1p_k$();) {
                    for (var Ht = Bt.next_20eer_k$(), ht = Ht.loops_1, Vt = W(K(ht, 10)), Yt = ht.iterator_jk1svi_k$(); Yt.hasNext_bitz1p_k$();) {
                        for (var Qt = Yt.next_20eer_k$(), Ot = 0, mr = Qt.length, Et = new Int32Array(mr); Ot < mr;) {
                            var fr = Ot;
                            Et[fr] = Oo(yt, bt, Qt[fr]), Ot = Ot + 1 | 0;
                        }
                        Vt.add_utx5q5_k$(Et);
                    }
                    var Ft = new Ni(Vt, Ht.candidates_1, Ht.spacing_1);
                    Xt.add_utx5q5_k$(Ft);
                }
                var Gt = Xt;
                return new Gs(x, re, Gt, $t(nt, rt.interior_1));
            }
            function za(f, m, w) { this.positions_1 = f, this.anchors_1 = m, this.step_1 = w; }
            s(za).component1_7eebsc_k$ = function () { return this.positions_1; }, s(za).component2_7eebsb_k$ = function () { return this.anchors_1; }, s(za).component3_7eebsa_k$ = function () { return this.step_1; }, s(za).toString = function () { return "RowStep(positions=" + g(this.positions_1) + ", anchors=" + g(this.anchors_1) + ", step=" + this.step_1 + ")"; }, s(za).hashCode = function () { var f = P(this.positions_1); return f = a(f, 31) + P(this.anchors_1) | 0, f = a(f, 31) + Qn(this.step_1) | 0, f; }, s(za).equals = function (f) { return this === f ? !0 : !(!(f instanceof za) || !ne(this.positions_1, f.positions_1) || !ne(this.anchors_1, f.anchors_1) || !ne(this.step_1, f.step_1)); };
            function Co(f, m, w, x, I, R) {
                for (var C = x.get_c1px32_k$(I), S = W(C.length), T = 0, D = C.length; T < D;) {
                    var U = C[T];
                    T = T + 1 | 0;
                    var Y = w.get_c1px32_k$(U);
                    S.add_utx5q5_k$(Y);
                }
                var G = S, H = G.get_size_woubt6_k$();
                if (H < 6)
                    return null;
                for (var Q = 0, V = new Float64Array(H); Q < H;) {
                    var te = Q;
                    V[te] = tr(G.get_c1px32_k$(te), G.get_c1px32_k$((te + 1 | 0) % H | 0)), Q = Q + 1 | 0;
                }
                var ee = V, Z = Yl(ee), re = m.target_nopobv_k$(R), se = H >= 12 && re >= Z * 1.41 && Z * 2 <= m.coarse_1 * 1.41;
                if (!se && re >= m.coarse_1 * .95)
                    return null;
                var fe = se ? 2 * .8660254037844386 : .8660254037844386, ie = Un, le = 2 * fe * fe, de = Math.ceil(le), ce = Rt(de), ye = Math.max(2, ce), ve = ie.smoothedNormals_3j97ky_k$(G, ye), $e = ve.component1_7eebsc_k$(), xe = ve.component2_7eebsb_k$(), Ie, Ee, Ce, Se;
                if (se) {
                    for (var Me = H / 2 | 0, ze = 0, Ne = new Int32Array(Me); ze < Me;) {
                        var Be = ze;
                        Ne[Be] = (a(2, Be) + 1 | 0) % H | 0, ze = ze + 1 | 0;
                    }
                    Ie = Ne;
                    for (var Ye = Ie, Fe = W(Ye.length), Xe = 0, Pe = Ye.length; Xe < Pe;) {
                        var He = Ye[Xe];
                        Xe = Xe + 1 | 0;
                        var ut = G.get_c1px32_k$(He);
                        Fe.add_utx5q5_k$(ut);
                    }
                    Ee = Fe;
                    for (var We = Ie, Ge = W(We.length), Te = 0, Ve = We.length; Te < Ve;) {
                        var et = We[Te];
                        Te = Te + 1 | 0;
                        var pt = _e($e[et], xe[et]);
                        Ge.add_utx5q5_k$(pt);
                    }
                    Ce = Ge;
                    for (var st = 0, ot = new Float64Array(Me); st < Me;) {
                        var it = st, tt = Ie[it], nt = (ee[((tt - 1 | 0) + H | 0) % H | 0] + ee[tt]) * .5;
                        ot[it] = 2 * .8660254037844386 * (nt + Z) * .5, st = st + 1 | 0;
                    }
                    Se = ot;
                }
                else {
                    for (var Ue = 0, rt = new Int32Array(H); Ue < H;) {
                        var ct = Ue;
                        rt[ct] = ct, Ue = Ue + 1 | 0;
                    }
                    Ie = rt;
                    var vt = W(H), lt = 0;
                    if (lt < H)
                        do {
                            var wt = lt;
                            lt = lt + 1 | 0;
                            var Mt = Gr(G.get_c1px32_k$(wt), G.get_c1px32_k$((wt + 1 | 0) % H | 0), .5);
                            vt.add_utx5q5_k$(Mt);
                        } while (lt < H);
                    Ee = vt;
                    var yt = W(H), bt = 0;
                    if (bt < H)
                        do {
                            var ft = bt;
                            bt = bt + 1 | 0;
                            var Tt = $e[ft] + $e[(ft + 1 | 0) % H | 0], At = xe[ft] + xe[(ft + 1 | 0) % H | 0], jt = i(Tt, At), It = _r(jt, 1e-9), Ct = _e(Tt / It, At / It);
                            yt.add_utx5q5_k$(Ct);
                        } while (bt < H);
                    Ce = yt;
                    for (var zt = 0, Xt = new Float64Array(H); zt < H;) {
                        var Bt = zt;
                        Xt[Bt] = .8660254037844386 * (ee[Bt] + Z) * .5, zt = zt + 1 | 0;
                    }
                    Se = Xt;
                }
                for (var Ht = W(K(x, 10)), ht = x.iterator_jk1svi_k$(); ht.hasNext_bitz1p_k$();) {
                    for (var Vt = ht.next_20eer_k$(), Yt = W(Vt.length), Qt = 0, Ot = Vt.length; Qt < Ot;) {
                        var mr = Vt[Qt];
                        Qt = Qt + 1 | 0;
                        var Et = w.get_c1px32_k$(mr);
                        Yt.add_utx5q5_k$(Et);
                    }
                    Ht.add_utx5q5_k$(Yt);
                }
                for (var fr = new _i(Ht, Z), Ft = Ee.get_size_woubt6_k$(), Gt = 0, gr = new Float64Array(Ft); Gt < Ft;) {
                    var ir = Gt, sr = Se[ir], vr = .45 * fr.rayDistance_wtp2i6_k$(Ee.get_c1px32_k$(ir), Ce.get_c1px32_k$(ir).first_1, Ce.get_c1px32_k$(ir).second_1, Se[ir] / .45 * 1.01 + 1e-6);
                    gr[ir] = Math.min(sr, vr), Gt = Gt + 1 | 0;
                }
                for (var rr = gr, br = 0, Ir = new Float64Array(Ft); br < Ft;) {
                    var Ar = br;
                    Ir[Ar] = tr(Ee.get_c1px32_k$(Ar), Ee.get_c1px32_k$((Ar + 1 | 0) % Ft | 0)), br = br + 1 | 0;
                }
                var Xr = Ir;
                Un.minSmooth_pw27yc_k$(rr, Xr, .4);
                var Sr = rn(0, Ft), Er;
                e: {
                    var qr;
                    if (Qe(Sr, gt) ? qr = Sr.isEmpty_y1axqb_k$() : qr = !1, qr) {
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
                var Lr = W(Ft), Jr = 0;
                if (Jr < Ft)
                    do {
                        var Rr = Jr;
                        Jr = Jr + 1 | 0;
                        var jn = ar(new Zt(Ee.get_c1px32_k$(Rr).x_1 + Ce.get_c1px32_k$(Rr).first_1 * rr[Rr], Ee.get_c1px32_k$(Rr).y_1 + Ce.get_c1px32_k$(Rr).second_1 * rr[Rr]));
                        Lr.add_utx5q5_k$(jn);
                    } while (Jr < Ft);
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
                            var gn = w.get_c1px32_k$(Or);
                            wa.add_utx5q5_k$(gn);
                        }
                        Ln = gl(Vr, wa);
                    }
                    else
                        Ln = !1;
                    if (Ln)
                        return null;
                }
                for (var $n = $t(G, Vr), Kn = 0, vn = new Int32Array(H); Kn < H;) {
                    var Cn = Kn;
                    vn[Cn] = Cn, Kn = Kn + 1 | 0;
                }
                for (var aa = vn, Br = 0, ya = new Int32Array(Ft); Br < Ft;) {
                    var Ti = Br;
                    ya[Ti] = H + Ti | 0, Br = Br + 1 | 0;
                }
                for (var Nn = ya, Qa = Un.zipRows_5apa29_k$(aa, Nn, Ie).iterator_jk1svi_k$(); Qa.hasNext_bitz1p_k$();) {
                    var mi = Qa.next_20eer_k$(), Fr = $n.get_c1px32_k$(mi.a_1), xn = $n.get_c1px32_k$(mi.b_1), jr = $n.get_c1px32_k$(mi.c_1), ia = Pr(Fr, xn), Oa = Pr(xn, jr), Va = Pr(jr, Fr), bn = Math.max(Oa, Va), ka = Math.max(ia, bn);
                    if ($r(Fr, xn, jr) <= ka * .08)
                        return null;
                }
                return new za(Vr, Ie, Yl(rr));
            }
            function qi(f, m, w) { var x = Math.cos(w), I = Math.sin(w), R = m.x_1 - f.x_1, C = m.y_1 - f.y_1; return new Zt(f.x_1 + R * x - C * I, f.y_1 + R * I + C * x); }
            function Cr(f, m, w) { return ar(qi(m, w, f.angle_1)); }
            function Du(f, m, w) { return function (x) { return new Zt(f + _a(ur, x) * m, w + pa(ur, x) * m); }; }
            function Ws(f, m, w, x) {
                f.add_utx5q5_k$(x), m.add_utx5q5_k$(x);
                for (var I = kr([pi(ur, x.apex_1, x.left_1), pi(ur, x.apex_1, x.right_1), pi(ur, x.left_1, x.right_1)]).iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var R = I.next_20eer_k$(), C = w.get_wei43m_k$(R), S;
                    if (C == null) {
                        var T = ae();
                        w.put_4fpzoq_k$(R, T), S = T;
                    }
                    else
                        S = C;
                    S.add_utx5q5_k$(x);
                }
            }
            function xh(f, m) {
                m.leaf_1 = !1;
                for (var w = kr([pi(ur, m.apex_1, m.left_1), pi(ur, m.apex_1, m.right_1), pi(ur, m.left_1, m.right_1)]).iterator_jk1svi_k$(); w.hasNext_bitz1p_k$();) {
                    var x = w.next_20eer_k$(), I = f.get_wei43m_k$(x);
                    I?.remove_cedx0m_k$(m);
                }
            }
            function uc(f) { return ((_a(ur, f.left_1) + _a(ur, f.right_1) | 0) % 2 | 0) === 0 && ((pa(ur, f.left_1) + pa(ur, f.right_1) | 0) % 2 | 0) === 0; }
            function Bu(f, m) {
                var w = f.get_wei43m_k$(pi(ur, m.left_1, m.right_1)), x;
                if (w == null)
                    x = null;
                else {
                    var I;
                    e: {
                        for (var R = w.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                            var C = R.next_20eer_k$();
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
            function ss(f, m) { return pi(ur, f.left_1, f.right_1).equals(pi(ur, m.left_1, m.right_1)); }
            function Hu(f, m, w, x) { var I = Wn(ur, (_a(ur, x.left_1) + _a(ur, x.right_1) | 0) / 2 | 0, (pa(ur, x.left_1) + pa(ur, x.right_1) | 0) / 2 | 0); xh(f, x), Ws(m, w, f, new zi(I, x.left_1, x.apex_1)), Ws(m, w, f, new zi(I, x.apex_1, x.right_1)); }
            function No(f, m, w, x, I) {
                if (I = I === y ? 0 : I, !x.leaf_1)
                    return !0;
                if (!uc(x) || I > 64 || f.get_size_woubt6_k$() > 24e3)
                    return !1;
                var R = Bu(m, x);
                return R != null && !ss(x, R) && (!No(f, m, w, R, I + 1 | 0) || (R = Bu(m, x), R != null && !ss(x, R))) ? !1 : (Hu(m, f, w, x), R != null && Hu(m, f, w, R), !0);
            }
            function fc(f, m, w) { return function (x) { var I = _a(ur, x), R = pa(ur, x); return new Zt(f + (I + R * .5) * m, w + R * .8660254037844386 * m); }; }
            function Ks(f, m, w, x) { f.add_utx5q5_k$(x), m.add_utx5q5_k$(x); var I = x.a_1; w.add_utx5q5_k$(I); var R = x.b_1; w.add_utx5q5_k$(R); var C = x.c_1; w.add_utx5q5_k$(C); }
            function Fi(f, m) { return Wn(ur, (_a(ur, f) + _a(ur, m) | 0) / 2 | 0, (pa(ur, f) + pa(ur, m) | 0) / 2 | 0); }
            function Yu(f, m, w, x) { f.remove_cedx0m_k$(x); var I = Fi(x.a_1, x.b_1), R = Fi(x.b_1, x.c_1), C = Fi(x.c_1, x.a_1), S = x.size_1 / 2 | 0; Ks(f, m, w, new Si(x.a_1, I, C, S)), Ks(f, m, w, new Si(I, x.b_1, R, S)), Ks(f, m, w, new Si(C, R, x.c_1, S)), Ks(f, m, w, new Si(R, C, I, S)); }
            function Gu(f) { return kr([_e(f.a_1, f.b_1), _e(f.b_1, f.c_1), _e(f.c_1, f.a_1)]); }
            function ma(f, m, w) {
                var x = f.get_wei43m_k$(w), I;
                if (x == null) {
                    var R = ar(m(w));
                    f.put_4fpzoq_k$(w, R), I = R;
                }
                else
                    I = x;
                return I;
            }
            function Js(f, m) { return f.inside_xxxi33_k$(m) ? f.distance_enor6e_k$(m) : -1; }
            function bh(f, m, w, x, I) {
                var R = f.get_wei43m_k$(I), C;
                if (R == null) {
                    var S = Js(x, ma(m, w, I));
                    f.put_4fpzoq_k$(I, S), C = S;
                }
                else
                    C = R;
                return C;
            }
            function ga(f, m, w, x) {
                var I = f.get_wei43m_k$(x), R;
                if (I == null) {
                    var C = w.get_c1px32_k$(x);
                    m.add_utx5q5_k$(C);
                    var S = Dt(m);
                    f.put_4fpzoq_k$(x, S), R = S;
                }
                else
                    R = I;
                return R;
            }
            function Xu(f, m, w, x) { return new cu(m.a_1 === w ? x : f.get_c1px32_k$(m.a_1), m.b_1 === w ? x : f.get_c1px32_k$(m.b_1), m.c_1 === w ? x : f.get_c1px32_k$(m.c_1)); }
            function Ih(f, m, w, x, I, R) {
                if (!f.inside_xxxi33_k$(I) || f.distance_enor6e_k$(I) < .5 * R)
                    return !1;
                var C = Aa(m, x), S;
                e: {
                    var T;
                    if (Qe(C, gt) ? T = C.isEmpty_y1axqb_k$() : T = !1, T) {
                        S = !0;
                        break e;
                    }
                    for (var D = C.iterator_jk1svi_k$(); D.hasNext_bitz1p_k$();) {
                        var U = D.next_20eer_k$(), Y = Xu(w, U, x, I), G = Y.component1_7eebsc_k$(), H = Y.component2_7eebsb_k$(), Q = Y.component3_7eebsa_k$(), V = Xu(w, U, x, w.get_c1px32_k$(x)), te = V.component1_7eebsc_k$(), ee = V.component2_7eebsb_k$(), Z = V.component3_7eebsa_k$(), re;
                        if ($r(G, H, Q) > 1e-8) {
                            var se = dh(G, H, Q), fe = dh(te, ee, Z);
                            re = se >= Math.min(.35, fe);
                        }
                        else
                            re = !1;
                        if (!re) {
                            S = !1;
                            break e;
                        }
                    }
                    S = !0;
                }
                return S;
            }
            function os(f, m, w, x) { return f.get_c1px32_k$(w) > 0 === x ? m.get_c1px32_k$(w) : du(m.get_c1px32_k$(w)); }
            function zo(f, m, w) { return w === 0 || w >= f.get_size_woubt6_k$() && m.get_c1px32_k$(w) < 0; }
            function Oo(f, m, w) { return w < f.get_size_woubt6_k$() ? f.get_c1px32_k$(w) : w + m | 0; }
            function cc() { return wh(), da; }
            function So() { return wh(), mh; }
            function ls() { return wh(), gh; }
            function qo() { this.CLEARANCE_1 = .6, this.RIM_REACH_1 = .4, this.RIM_PASSES_1 = 2, this.RIM_MIN_ANGLE_1 = .35, this.GAP_CLEARANCE_1 = 1, this.SQRT3_2__1 = .8660254037844386, this.SQRT2__1 = 1.4142135623730951, this.MAX_CORE_TRIANGLES_1 = 24e3, this.MAX_ROWS_1 = 24; }
            s(qo).layout_wrt6m0_k$ = function (f, m, w, x) {
                var I;
                if (m.isEmpty_y1axqb_k$())
                    I = !0;
                else {
                    var R;
                    e: {
                        var C;
                        if (Qe(m, gt) ? C = m.isEmpty_y1axqb_k$() : C = !1, C) {
                            R = !1;
                            break e;
                        }
                        for (var S = m.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                            var T = S.next_20eer_k$();
                            if (T.get_size_woubt6_k$() < 3) {
                                R = !0;
                                break e;
                            }
                        }
                        R = !1;
                    }
                    I = R;
                }
                if (I)
                    return null;
                var D;
                if (f.equals(ls()))
                    D = !0;
                else {
                    var U = x.angle_1;
                    D = Math.abs(U) < 1e-9;
                }
                if (D)
                    return Ja(this, f, m, w, x);
                var Y = ni(m), G = Y.iterator_jk1svi_k$();
                if (!G.hasNext_bitz1p_k$())
                    throw yr();
                for (var H = G.next_20eer_k$().x_1; G.hasNext_bitz1p_k$();) {
                    var Q = G.next_20eer_k$().x_1, V = H;
                    H = Math.min(V, Q);
                }
                var te = H, ee = Y.iterator_jk1svi_k$();
                if (!ee.hasNext_bitz1p_k$())
                    throw yr();
                for (var Z = ee.next_20eer_k$().x_1; ee.hasNext_bitz1p_k$();) {
                    var re = ee.next_20eer_k$().x_1, se = Z;
                    Z = Math.max(se, re);
                }
                var fe = (te + Z) * .5, ie = Y.iterator_jk1svi_k$();
                if (!ie.hasNext_bitz1p_k$())
                    throw yr();
                for (var le = ie.next_20eer_k$().y_1; ie.hasNext_bitz1p_k$();) {
                    var de = ie.next_20eer_k$().y_1, ce = le;
                    le = Math.min(ce, de);
                }
                var ye = le, ve = Y.iterator_jk1svi_k$();
                if (!ve.hasNext_bitz1p_k$())
                    throw yr();
                for (var $e = ve.next_20eer_k$().y_1; ve.hasNext_bitz1p_k$();) {
                    var xe = ve.next_20eer_k$().y_1, Ie = $e;
                    $e = Math.max(Ie, xe);
                }
                for (var Ee = $e, Ce = new Zt(fe, (ye + Ee) * .5), Se = W(K(m, 10)), Me = m.iterator_jk1svi_k$(); Me.hasNext_bitz1p_k$();) {
                    for (var ze = Me.next_20eer_k$(), Ne = W(K(ze, 10)), Be = ze.iterator_jk1svi_k$(); Be.hasNext_bitz1p_k$();) {
                        var Ye = Be.next_20eer_k$(), Fe = qi(Ce, Ye, -x.angle_1);
                        Ne.add_utx5q5_k$(Fe);
                    }
                    Se.add_utx5q5_k$(Ne);
                }
                var Xe = Ja(this, f, Se, w, x), Pe;
                if (Xe == null)
                    return null;
                Pe = Xe;
                for (var He = Pe, ut = Y.get_size_woubt6_k$(), We = bs(He.points_1, ut), Ge = W(K(We, 10)), Te = We.iterator_jk1svi_k$(); Te.hasNext_bitz1p_k$();) {
                    var Ve = Te.next_20eer_k$(), et = Cr(x, Ce, Ve);
                    Ge.add_utx5q5_k$(et);
                }
                for (var pt = $t(Y, Ge), st = He.regions_1, ot = W(K(st, 10)), it = st.iterator_jk1svi_k$(); it.hasNext_bitz1p_k$();) {
                    for (var tt = it.next_20eer_k$(), nt = tt.candidates_1, Ue = W(K(nt, 10)), rt = nt.iterator_jk1svi_k$(); rt.hasNext_bitz1p_k$();) {
                        var ct = rt.next_20eer_k$(), vt = Cr(x, Ce, ct);
                        Ue.add_utx5q5_k$(vt);
                    }
                    var lt = new Ni(tt.loops_1, Ue, tt.spacing_1);
                    ot.add_utx5q5_k$(lt);
                }
                for (var wt = ot, Mt = He.interior_1, yt = W(K(Mt, 10)), bt = Mt.iterator_jk1svi_k$(); bt.hasNext_bitz1p_k$();) {
                    var ft = bt.next_20eer_k$(), Tt = Cr(x, Ce, ft);
                    yt.add_utx5q5_k$(Tt);
                }
                return new Gs(pt, He.triangles_1, wt, yt);
            }, s(qo).hexLattice_4y830_k$ = function (f, m, w) {
                if (m <= 0)
                    return q();
                var x = kh(this, f), I = new _i(f, m), R = m * .8660254037844386, C = ae(), S = (x[3] - x[1]) / R, T = Math.floor(S), D = Rt(T), U = x[1] + (x[3] - x[1] - D * R) * .5, Y = 0;
                if (Y <= D)
                    do {
                        var G = Y;
                        Y = Y + 1 | 0;
                        for (var H = U + G * R, Q = x[0] + ((G % 2 | 0) === 0 ? 0 : m * .5); Q <= x[2];) {
                            var V = new Zt(Q, H);
                            es(V, f) && I.distance_enor6e_k$(V) >= w * m && C.add_utx5q5_k$(V), Q = Q + m;
                        }
                    } while (G !== D);
                return C;
            }, s(qo).hexLattice$default_75mfjf_k$ = function (f, m, w, x) { return w = w === y ? .6 : w, x === y ? this.hexLattice_4y830_k$(f, m, w) : x.hexLattice_4y830_k$.call(this, f, m, w); };
            var ur;
            function Uu(f, m, w) { this.opaqueBounds_1 = f, this.opaquePixelCount_1 = m, this.contours_1 = w; }
            function sn(f, m) { this.points_1 = f, this.isHole_1 = m; }
            function hs(f, m, w, x, I) {
                if (x = x === y ? 1 : x, I = I === y ? 1 : I, f <= 0 || m <= 0)
                    return null;
                if (!F(Kt(w.length), E(E(Kt(f), Kt(m)), new b(4, 0)))) {
                    var R = "rgba size " + w.length + " does not match " + f + " x " + m + " x 4";
                    throw c(g(R));
                }
                if (!(1 <= x && x <= 255)) {
                    var C = "alphaThreshold must be in 1..255 (0 marks everything opaque, 256 nothing): " + x;
                    throw c(g(C));
                }
                var S = wo(I, 0), T = a(f, m), D = N((T + 63 | 0) >>> 6 | 0), U = 0, Y = 2147483647, G = -1, H = 2147483647, Q = -1, V = 0, te = 0;
                if (te < m)
                    do {
                        var ee = te;
                        te = te + 1 | 0;
                        var Z = 0;
                        if (Z < f)
                            do {
                                var re = Z;
                                Z = Z + 1 | 0;
                                var se = w[a(V, 4) + 3 | 0] & 255;
                                se >= x && (U = U + 1 | 0, D[V >>> 6 | 0] = Xi(D[V >>> 6 | 0], nn(new b(1, 0), V & 63)), ee < Y && (Y = ee), ee > G && (G = ee), re < H && (H = re), re > Q && (Q = re)), V = V + 1 | 0;
                            } while (Z < f);
                    } while (te < m);
                if (U === 0)
                    return null;
                var fe = new Zs(H, Y, (Q - H | 0) + 1 | 0, (G - Y | 0) + 1 | 0), ie = new ra(f, m, D), le = Rn(ie, fe), de;
                if (S > 0) {
                    for (var ce = W(K(le, 10)), ye = le.iterator_jk1svi_k$(); ye.hasNext_bitz1p_k$();) {
                        var ve = ye.next_20eer_k$(), $e = Qu(ve.points_1, S), xe;
                        $e === ve.points_1 ? xe = ve : xe = new sn($e, ve.isHole_1);
                        var Ie = xe;
                        ce.add_utx5q5_k$(Ie);
                    }
                    de = ce;
                }
                else
                    de = le;
                var Ee = de;
                return new Uu(fe, U, Ee);
            }
            function ra(f, m, w) { this.width_1 = f, this.height_1 = m, this.words_1 = w; }
            s(ra).isOpaque_3y60tn_k$ = function (f, m) {
                if (f < 0 || f >= this.width_1 || m < 0 || m >= this.height_1)
                    return !1;
                var w = a(m, this.width_1) + f | 0;
                return !F(ki(this.words_1[w >>> 6 | 0], nn(new b(1, 0), w & 63)), new b(0, 0));
            };
            function Wu() { this.INITIAL_CAPACITY_1 = 32; }
            function va() { this.storage_1 = new Int32Array(32), this.size_1 = 0; }
            s(va).add_6jazo1_k$ = function (f, m) { (this.size_1 + 2 | 0) > this.storage_1.length && (this.storage_1 = Rs(this.storage_1, a(this.storage_1.length, 2))), this.storage_1[this.size_1] = f, this.storage_1[this.size_1 + 1 | 0] = m, this.size_1 = this.size_1 + 2 | 0; }, s(va).toArray_jjyjqa_k$ = function () { return Rs(this.storage_1, this.size_1); };
            function Ku(f) {
                var m = new b(0, 0), w = f.length / 2 | 0, x = 0;
                if (x < w)
                    do {
                        var I = x;
                        x = x + 1 | 0;
                        var R = (I + 1 | 0) === w ? 0 : I + 1 | 0, C = Kt(f[a(I, 2)]), S = Kt(f[a(I, 2) + 1 | 0]), T = Kt(f[a(R, 2)]), D = Kt(f[a(R, 2) + 1 | 0]);
                        m = ii(m, Ii(E(C, D), E(T, S)));
                    } while (x < w);
                return m;
            }
            function Rn(f, m) {
                var w = ae(), x = N((a(f.width_1, f.height_1) + 63 | 0) >>> 6 | 0), I = m.top_1, R = m.top_1 + m.height_1 | 0;
                if (I < R)
                    do {
                        var C = I;
                        I = I + 1 | 0;
                        var S = m.left_1, T = m.left_1 + m.width_1 | 0;
                        if (S < T)
                            e: do {
                                var D = S;
                                if (S = S + 1 | 0, !f.isOpaque_3y60tn_k$(D, C) || f.isOpaque_3y60tn_k$(D, C - 1 | 0))
                                    continue e;
                                var U = a(C, f.width_1) + D | 0;
                                if (!F(ki(x[U >>> 6 | 0], nn(new b(1, 0), U & 63)), new b(0, 0)))
                                    continue e;
                                w.add_utx5q5_k$(Ju(f, x, D, C));
                            } while (S < T);
                    } while (I < R);
                return w;
            }
            function Ju(f, m, w, x) {
                var I = new va, R = w, C = x, S = 1, T = 0;
                I.add_6jazo1_k$(R, C);
                e: for (;;) {
                    if (S === 1) {
                        var D = a(C, f.width_1) + R | 0;
                        m[D >>> 6 | 0] = Xi(m[D >>> 6 | 0], nn(new b(1, 0), D & 63));
                    }
                    R = R + S | 0, C = C + T | 0;
                    var U = f.isOpaque_3y60tn_k$(R + (((S + T | 0) - 1 | 0) / 2 | 0) | 0, C + (((T - S | 0) - 1 | 0) / 2 | 0) | 0), Y = f.isOpaque_3y60tn_k$(R + (((S - T | 0) - 1 | 0) / 2 | 0) | 0, C + (((T + S | 0) - 1 | 0) / 2 | 0) | 0), G, H;
                    if (U && Y ? (G = T, H = -S | 0) : Y ? (G = S, H = T) : (G = -T | 0, H = S), R === w && C === x && G === 1 && H === 0)
                        break e;
                    (G !== S || H !== T) && I.add_6jazo1_k$(R, C), S = G, T = H;
                }
                var Q = I.toArray_jjyjqa_k$();
                return new sn(Q, xi(Ku(Q), new b(0, 0)) < 0);
            }
            function Zu() { this.INITIAL_CAPACITY_1 = 64; }
            function us() { this.storage_1 = new Int32Array(64), this.size_1 = 0; }
            s(us).push_w5xqdu_k$ = function (f) { this.size_1 === this.storage_1.length && (this.storage_1 = Rs(this.storage_1, a(this.storage_1.length, 2))), this.storage_1[this.size_1] = f, this.size_1 = this.size_1 + 1 | 0; }, s(us).pop_2dsh_k$ = function () { return this.size_1 = this.size_1 - 1 | 0, this.storage_1[this.size_1]; }, s(us).isNotEmpty_cjxbwk_k$ = function () { return this.size_1 > 0; };
            function Qu(f, m) {
                var w = f.length / 2 | 0;
                if (w < 4)
                    return f;
                var x = 0, I = new b(-1, -1), R = 1;
                if (R < w)
                    do {
                        var C = R;
                        R = R + 1 | 0;
                        var S = Kt(f[a(C, 2)] - f[0] | 0), T = Kt(f[a(C, 2) + 1 | 0] - f[1] | 0), D = ii(E(S, S), E(T, T));
                        xi(D, I) > 0 && (I = D, x = C);
                    } while (R < w);
                var U = Is(w);
                U[0] = !0, U[x] = !0;
                var Y = m * m, G = new us;
                G.push_w5xqdu_k$(0), G.push_w5xqdu_k$(x), G.push_w5xqdu_k$(x), G.push_w5xqdu_k$(w);
                e: for (; G.isNotEmpty_cjxbwk_k$();) {
                    var H = G.pop_2dsh_k$(), Q = G.pop_2dsh_k$();
                    if ((H - Q | 0) < 2)
                        continue e;
                    var V = a(Q % w | 0, 2), te = a(H % w | 0, 2), ee = -1, Z = -1, re = Q + 1 | 0;
                    if (re < H)
                        do {
                            var se = re;
                            re = re + 1 | 0;
                            var fe = a(se % w | 0, 2), ie = fs(f[fe], f[fe + 1 | 0], f[V], f[V + 1 | 0], f[te], f[te + 1 | 0]);
                            ie > Z && (Z = ie, ee = se);
                        } while (re < H);
                    Z > Y && (U[ee % w | 0] = !0, G.push_w5xqdu_k$(Q), G.push_w5xqdu_k$(ee), G.push_w5xqdu_k$(ee), G.push_w5xqdu_k$(H));
                }
                var le = 0, de = 0;
                if (de < w)
                    do {
                        var ce = de;
                        de = de + 1 | 0, U[ce] && (le = le + 1 | 0);
                    } while (de < w);
                if (le < 3 || le === w)
                    return f;
                var ye = new Int32Array(a(le, 2)), ve = 0, $e = 0;
                if ($e < w)
                    do {
                        var xe = $e;
                        $e = $e + 1 | 0, U[xe] && (ye[ve] = f[a(xe, 2)], ye[ve + 1 | 0] = f[a(xe, 2) + 1 | 0], ve = ve + 2 | 0);
                    } while ($e < w);
                return ye;
            }
            function fs(f, m, w, x, I, R) {
                var C = Kt(I - w | 0), S = Kt(R - x | 0), T = Kt(f - w | 0), D = Kt(m - x | 0), U = ii(E(C, C), E(S, S));
                if (F(U, new b(0, 0)))
                    return $i(ii(E(T, T), E(D, D)));
                var Y = ii(E(T, C), E(D, S));
                if (xi(Y, new b(0, 0)) <= 0)
                    return $i(ii(E(T, T), E(D, D)));
                if (xi(Y, U) >= 0) {
                    var G = Kt(f - I | 0), H = Kt(m - R | 0);
                    return $i(ii(E(G, G), E(H, H)));
                }
                var Q = Ii(E(T, S), E(D, C));
                return $i(Q) * $i(Q) / $i(U);
            }
            function Zs(f, m, w, x) { this.left_1 = f, this.top_1 = m, this.width_1 = w, this.height_1 = x; }
            s(Zs).toString = function () { return "LayerBounds(left=" + this.left_1 + ", top=" + this.top_1 + ", width=" + this.width_1 + ", height=" + this.height_1 + ")"; }, s(Zs).hashCode = function () { var f = this.left_1; return f = a(f, 31) + this.top_1 | 0, f = a(f, 31) + this.width_1 | 0, f = a(f, 31) + this.height_1 | 0, f; }, s(Zs).equals = function (f) { return this === f ? !0 : !(!(f instanceof Zs) || this.left_1 !== f.left_1 || this.top_1 !== f.top_1 || this.width_1 !== f.width_1 || this.height_1 !== f.height_1); }, _u = new Gn, cr = new Fs, cl = new nh, ah = new Ps, Un = new an, ur = new qo;
            function un(f) { f.adaptiveMeshOracle = js; }
            return un(t), t;
        }), e["umamo-reference"];
    }).call({}).adaptiveMeshOracle;
    function dd(e, t, { spacing: n = 12, edgeMode: a = 0, id: i = `mesh:${t.id}` } = {}) {
        if (!Number.isInteger(n) || n < 4 || n > 64)
            throw new RangeError("Automatic mesh spacing must be an integer from 4 to 64");
        if (a !== 0 && a !== 1 && a !== 2)
            throw new RangeError("Invalid automatic mesh edge mode");
        if (t.kind !== "raster" || !t.textureId)
            throw new RangeError(`Automatic mesh requires raster texture: ${t.id}`);
        const s = e.textures?.find(v => v.id === t.textureId);
        if (!s)
            throw new RangeError(`Missing raster texture: ${t.id}`);
        const [l, o, d, u] = t.bounds;
        if (d - l !== s.width || u - o !== s.height)
            throw new RangeError(`Automatic mesh requires unscaled raster bounds: ${t.id}`);
        if (s.width * s.height > 1048576)
            throw new RangeError("Automatic mesh pixel budget");
        if (!s.rgba.some((v, k) => k % 4 === 3 && v > 0))
            throw new RangeError(`Empty raster silhouette: ${t.id}`);
        const _ = JSON.parse(u1(s.width, s.height, Int32Array.from(s.rgba), n, a, 0)), p = _.positions.map((v, k) => v + (k % 2 === 0 ? l : o)), g = _.positions.map((v, k) => v / (k % 2 === 0 ? s.width : s.height)), c = _.indices;
        if (p.length > 131072)
            throw new RangeError("Automatic mesh vertex budget");
        if (c.length > 196608)
            throw new RangeError("Automatic mesh triangle budget");
        if (!c.length)
            throw new RangeError(`Empty raster silhouette: ${t.id}`);
        if (e.meshes.some(v => v.id === i))
            throw new RangeError(`Generated mesh ID collision: ${i}`);
        return { id: i, parentId: null, textureId: s.id, uvs: new Float32Array(g), grid: { axes: [], cellCount: 1 }, forms: [new Float32Array(p)], indices: new Uint16Array(c) };
    }
    function _d(e) {
        const t = e.authoring?.generation;
        if (t?.generated) {
            if (!(Object.keys(t.pendingClassifications).length || t.refreshLayerIds.length || e.authoring.layers.some(P => P.kind === "raster" && !t.referenceLayerIds.includes(P.id) && !t.layerIds.includes(P.id))))
                return e;
            if (!t.baseline)
                throw new RangeError("Generation baseline missing; cannot safely migrate legacy workspace");
            const v = _d({ ...e, meshes: e.authoring?.regeneration ? c1(e) : e.meshes, parameters: e.parameters.filter(P => !t.baseline.parameters.some(ne => ne.id === P.id)), authoring: { ...e.authoring, warps: e.authoring.warps?.filter(P => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(P.id)), hairPhysics: e.authoring.hairPhysics?.filter(P => !["generated-hair-front-physics", "generated-hair-back-physics"].includes(P.id)), appearanceForms: [], regeneration: void 0, generation: { ...t, generated: !1 } } }), k = t.baseline, y = (P, ne) => JSON.stringify(P) === JSON.stringify(ne), M = (P, ne, B) => {
                const ue = {};
                for (const K of new Set([...Object.keys(P), ...Object.keys(ne), ...Object.keys(B)])) {
                    const he = (J, _e, ae) => {
                        if (y(_e, J))
                            return ae;
                        if (_e === void 0 || ae === void 0)
                            return _e;
                        if (Array.isArray(J) && Array.isArray(_e) && Array.isArray(ae) && J.length === _e.length && J.length === ae.length && J.every(W => W && typeof W == "object" && !Array.isArray(W)))
                            return ae.map((W, Re) => he(J[Re], _e[Re], W));
                        if (J && _e && ae && typeof J == "object" && typeof _e == "object" && typeof ae == "object" && !Array.isArray(J) && !Array.isArray(_e) && !Array.isArray(ae)) {
                            const W = J, Re = _e, qe = ae;
                            return Object.fromEntries([...new Set([...Object.keys(W), ...Object.keys(Re), ...Object.keys(qe)])].map(De => [De, he(W[De], Re[De], qe[De])]).filter(([, De]) => De !== void 0));
                        }
                        return _e;
                    }, me = he(P[K], ne[K], B[K]);
                    me !== void 0 && (ue[K] = me);
                }
                return ue;
            }, b = P => Object.fromEntries(P.map(ne => [ne.id, ne])), E = structuredClone(Object.values(M(b(k.parameters), b(e.parameters.filter(P => k.parameters.some(ne => ne.id === P.id))), b(v.parameters.filter(P => !e.parameters.some(ne => ne.id === P.id) || k.parameters.some(ne => ne.id === P.id)))))), A = P => Object.fromEntries(P.map(ne => [ne.meshId, ne])), j = A(k.appearance), F = A(e.authoring.appearanceForms ?? []), N = Object.values(M(j, F, A(v.authoring.appearanceForms ?? []))).map(P => {
                const ne = j[P.meshId], B = F[P.meshId], ue = v.authoring.appearanceForms?.find(_e => _e.meshId === P.meshId);
                if (!ne || !B || !ue || y(ne, B) || y(ne, ue))
                    return P;
                const K = new Map;
                for (const _e of [ne, B, ue])
                    for (const ae of _e.axes)
                        K.set(ae.parameterId, [...new Set([...K.get(ae.parameterId) ?? [], ...ae.keys])].sort((W, Re) => W - Re));
                const he = [...K].filter(([_e]) => v.parameters.some(ae => ae.id === _e)).map(([_e, ae]) => ({ parameterId: _e, keys: ae })), me = or(he), J = (_e, ae) => {
                    const W = ln(or(_e.axes), Object.fromEntries(_e.axes.map(qe => [qe.parameterId, Math.max(qe.keys[0], Math.min(qe.keys.at(-1), ae[qe.parameterId] ?? e.parameters.find(De => De.id === qe.parameterId)?.defaultValue ?? qe.keys[0]))])));
                    if (!W)
                        throw new RangeError("Cannot sample regeneration channel residual");
                    const Re = { opacity: 0, drawOrder: 0, multiply: [0, 0, 0], screen: [0, 0, 0] };
                    for (const qe of W) {
                        const De = _e.forms[qe.linearIndex];
                        Re.opacity += De.opacity * qe.weight, Re.drawOrder += De.drawOrder * qe.weight;
                        for (let mt = 0; mt < 3; mt++)
                            Re.multiply[mt] += De.multiply[mt] * qe.weight, Re.screen[mt] += De.screen[mt] * qe.weight;
                    }
                    return Re;
                };
                return { ...ue, axes: he, forms: Array.from({ length: me.cellCount }, (_e, ae) => {
                        const W = {};
                        let Re = 1;
                        for (const Nt of he)
                            W[Nt.parameterId] = Nt.keys[Math.floor(ae / Re) % Nt.keys.length], Re *= Nt.keys.length;
                        const qe = J(ne, W), De = J(B, W), mt = J(ue, W);
                        return { opacity: mt.opacity + De.opacity - qe.opacity, drawOrder: mt.drawOrder + De.drawOrder - qe.drawOrder, multiply: mt.multiply.map((Nt, Lt) => Nt + De.multiply[Lt] - qe.multiply[Lt]), screen: mt.screen.map((Nt, Lt) => Nt + De.screen[Lt] - qe.screen[Lt]) };
                    }) };
            });
            for (const P of [...N, ...e.authoring.appearanceForms ?? []])
                for (const ne of P.axes) {
                    const B = E.find(ue => ue.id === ne.parameterId);
                    B && (B.min = Math.min(B.min, ...ne.keys), B.max = Math.max(B.max, ...ne.keys));
                }
            const q = e.authoring?.regeneration ? xf({ ...e, authoring: { ...e.authoring, appearanceForms: [] } }, Al(v)).document : v;
            return { ...v, meshes: q.meshes, parameters: [...q.parameters.filter(P => !v.parameters.some(ne => ne.id === P.id) && q.meshes.some(ne => ne.grid.axes.some(B => B.parameterId === P.id))), ...e.parameters.filter(P => !k.parameters.some(ne => ne.id === P.id)), ...E], authoring: { ...v.authoring, regeneration: q.authoring?.regeneration, appearanceForms: N } };
        }
        if (e.authoring) {
            const c = [...e.meshes], v = e.authoring.layers.map(k => {
                if (k.meshId || e.authoring?.generation?.referenceLayerIds.includes(k.id) || k.kind === "group")
                    return k;
                const y = dd({ ...e, meshes: c }, k);
                return c.push(y), { ...k, meshId: y.id };
            });
            e = { ...e, meshes: c, authoring: { ...e.authoring, layers: v } };
        }
        const n = e.authoring;
        if (!n?.layers.length)
            throw new RangeError("rig_generate requires authoring layers");
        const a = n.layers.filter(c => c.kind === "raster" && !n.generation?.referenceLayerIds.includes(c.id)), i = [], s = new Map;
        for (const c of a) {
            const v = Yn(e, c.id), k = v.parameter.trim(), y = v.type === "PRESET" && v.role === "IRIDES" && (v.side === "LEFT" || v.side === "RIGHT") && !k && v.switch_id === 0, M = v.type === "PRESET" && v.role === "EYEBROW" && (v.side === "LEFT" || v.side === "RIGHT") && !k && v.switch_id === 0, b = v.type === "PRESET" && v.role === "EYEWHITE" && (v.side === "LEFT" || v.side === "RIGHT") && !k && v.switch_id === 0, E = v.type === "PRESET" && v.role === "MOUTH" && v.side === "NONE" && !k && v.switch_id === 0;
            if (v.type === "PRESET" && ["FRONT_HAIR", "BACK_HAIR", "FACE", "FACE_DETAIL", "NECK", "TOPWEAR", "BOTTOMWEAR", "LEGWEAR", "FOOTWEAR", "HANDWEAR", "HEADWEAR", "EAR", "NOSE"].includes(v.role) && (v.side === "NONE" || v.role === "LEGWEAR" || v.role === "FOOTWEAR" || v.role === "HANDWEAR" && (v.side === "LEFT" || v.side === "RIGHT")) && !k && v.switch_id === 0)
                continue;
            if (!b && !E && !M && !y && (v.type === "PRESET" || !k || v.role !== "UNKNOWN" || v.side !== "NONE"))
                throw new RangeError(`Unsupported rig_generate classification: ${c.id}; supported: UNKNOWN/NONE custom TOGGLE or SWITCH with parameter`);
            if (!c.meshId)
                throw new RangeError(`Layer has no editable mesh: ${c.id}`);
            for (const j of [c.meshId]) {
                if (!e.meshes.some(F => F.id === j))
                    throw new RangeError(`Missing mesh: ${j}`);
                if (a.some(F => F.id !== c.id && F.meshId === j))
                    throw new RangeError(`Shared generated mesh: ${j}`);
                if (n.appearanceForms?.some(F => F.meshId === j))
                    throw new RangeError(`Existing appearance edits require unsupported generation baseline: ${j}`);
            }
            if (M || y || b || E) {
                const j = E ? "ParamMouthForm" : b ? `ParamEye${v.side === "LEFT" ? "L" : "R"}Open` : y ? "ParamEyeBallForm" : v.side === "LEFT" ? "ParamBrowLY" : "ParamBrowRY";
                if (e.parameters.some(N => N.id === j))
                    throw new RangeError(`Existing parameter: ${j}`);
                const F = e.meshes.find(N => N.id === c.meshId);
                if (F.grid.axes.length || F.parentId !== null)
                    throw new RangeError("Eyebrow preset requires an unrigged canvas-space mesh");
                i.push({ meshId: c.meshId, parameterId: j, height: c.bounds[3], expression: E ? "mouth" : b ? "blink" : void 0, bounds: c.bounds, ...y ? { pivot: l1(e.textures?.find(N => N.id === c.textureId), c.bounds) } : {} });
                continue;
            }
            const A = s.get(k);
            if (A && A.type !== v.type)
                throw new RangeError(`Conflicting parameter types: ${k}`);
            if (e.parameters.some(j => j.id === k))
                throw new RangeError(`Existing parameter requires unsupported generation baseline: ${k}`);
            A ? A.ids.push(v.switch_id) : s.set(k, { type: v.type, ids: [v.switch_id] });
        }
        const l = [], o = new Map;
        for (const [c, v] of s) {
            const k = v.type === "TOGGLE" ? [0, 1] : [...new Set(v.ids)].sort((y, M) => y - M);
            if (k.length < 2)
                throw new RangeError(`Switch requires at least two distinct IDs: ${c}`);
            o.set(c, k), l.push({ id: c, name: c, min: k[0], max: k[k.length - 1], defaultValue: k[0] });
        }
        const d = [];
        for (const c of a) {
            if (Yn(e, c.id).type === "PRESET")
                continue;
            const v = Yn(e, c.id), k = v.parameter.trim(), y = o.get(k);
            for (const M of [c.meshId]) {
                const b = n.appearances?.find(E => E.meshId === M);
                d.push({ meshId: M, axes: [{ parameterId: k, keys: y }], forms: y.map(E => ({ opacity: v.type === "TOGGLE" ? E : E === v.switch_id ? 1 : 0, drawOrder: b?.drawOrder ?? 0, multiply: b?.multiply ?? [1, 1, 1], screen: b?.screen ?? [0, 0, 0] })) });
            }
        }
        const u = n1(e, a.map(c => ({ ...c, classificationOverride: Yn(e, c.id) })), l), _ = [...e.meshes];
        for (const c of new Set(i.map(v => v.parameterId)))
            l.push({ id: c, min: c.endsWith("Open") ? 0 : -1, max: 1, defaultValue: c.endsWith("Open") ? 1 : 0 });
        i.some(c => c.expression === "mouth") && l.push({ id: "ParamMouthOpenY", min: 0, max: 1, defaultValue: 0 });
        for (const c of i) {
            const v = _.findIndex(b => b.id === c.meshId), k = _[v], y = n.canvas.height, M = c.expression ? s1(Array.from(k.forms[0]), c.bounds, [0, 0, n.canvas.width, y], c.expression) : c.pivot ? o1(k.forms[0], ...c.pivot, y, y) : h1(k.forms[0].length / 2, c.height, y);
            _[v] = { ...k, grid: or(c.expression === "mouth" ? [{ parameterId: c.parameterId, keys: [-1, 0, 1] }, { parameterId: "ParamMouthOpenY", keys: [0, 1] }] : [{ parameterId: c.parameterId, keys: c.expression === "blink" ? [0, 1] : [-1, 0, 1] }]), forms: M.map(b => Float32Array.from(k.forms[0], (E, A) => Math.fround(E + Math.fround(b[A] * (c.expression ? 1 : y))))) };
        }
        const p = { ...e, parameters: [...e.parameters, ...l], meshes: _, authoring: { ...n, ...u, appearanceForms: [...n.appearanceForms ?? [], ...d], layers: n.layers.map(c => a.includes(c) ? { ...c, classificationOverride: Yn(e, c.id) } : c), generation: { generated: !0, layerIds: a.map(c => c.id), pendingClassifications: {}, referenceLayerIds: [...n.generation?.referenceLayerIds ?? []], refreshLayerIds: [], baseline: { parameters: structuredClone(l.filter(c => d.some(v => v.axes.some(k => k.parameterId === c.id)) || i.some(v => v.parameterId === c.id))), appearance: structuredClone(d) } } } }, g = t1(p);
        return xf(g, Al(g), !0).document;
    }
    const f1 = [{ type: "rig.generate", schema: oe({ type: { const: "rig.generate" } }), parse(e) { return we(e, ["type"]), { type: "rig.generate" }; }, apply(e, t) {
                if (t.type !== "rig.generate")
                    throw new RangeError("Command mismatch");
                return _d(e);
            } }];
    function c1(e) {
        const t = e.authoring.regeneration.baseline;
        return e.meshes.map(n => {
            const a = t.meshes.find(o => o.id === n.id);
            if (!a)
                return n;
            const i = or(a.grid), s = ln(i, Object.fromEntries(i.axes.map(o => { const d = t.parameters.find(u => u.id === o.parameterId); return [o.parameterId, d?.defaultValue ?? 0]; })));
            if (!s)
                throw new RangeError("Cannot sample generated neutral geometry");
            const l = new Float32Array(a.forms[0].length);
            for (let o = 0; o < l.length; o++) {
                let d = 0;
                for (const u of s)
                    d += a.forms[u.linearIndex][o] * u.weight;
                l[o] = d;
            }
            return { ...n, grid: or([]), forms: [l] };
        });
    }
    const Mf = { type: "array", items: ge }, d1 = [{ type: "layer.tag", schema: oe({ type: { const: "layer.tag" }, layer_ids: { type: "array", items: ge, minItems: 1, maxItems: 128, uniqueItems: !0 }, set: Mf, add: Mf, remove: Mf }, ["type", "layer_ids"]), parse(e) {
                if (we(e, ["type", "layer_ids", "set", "add", "remove"]), !Array.isArray(e.layer_ids) || e.layer_ids.length < 1 || e.layer_ids.length > 128)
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
            } }], _1 = [{ type: "reference.edit", schema: oe({ type: { const: "reference.edit" }, action: { enum: ["create", "update", "delete", "order", "fit"] }, id: ge, index: { type: "integer", minimum: 0 }, textureId: ge, rect: oe({ left: { type: "number" }, top: { type: "number" }, width: { type: "number" }, height: { type: "number" } }), rotation: { type: "number" }, flipX: { type: "boolean" }, flipY: { type: "boolean" }, pins: { type: "array", maxItems: 256, items: { type: "object", minProperties: 1, additionalProperties: { type: "number" } } }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["type", "action", "id"]), parse(e) {
                const t = ke(e.action);
                if (!["create", "update", "delete", "order", "fit"].includes(t))
                    throw new RangeError("Invalid reference action");
                we(e, ["type", "action", "id", ...t === "order" ? ["index"] : t === "fit" ? ["rect"] : t === "delete" ? [] : ["textureId", "rect", "rotation", "opacity", "flipX", "flipY", "pins"]]);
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
                    if (we(e.rect, ["left", "top", "width", "height"]), a.rect = { left: Ae(e.rect.left), top: Ae(e.rect.top), width: Ae(e.rect.width), height: Ae(e.rect.height) }, Object.values(a.rect).some(i => Math.abs(i) > 1e6) || a.rect.width <= 0 || a.rect.height <= 0)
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
                    if (!e.textures?.some(d => d.id === s))
                        throw new RangeError("Unknown registered texture");
                    let l = t.rect ?? i?.rect;
                    if (t.action === "fit") {
                        const d = e.textures.find(c => c.id === s), u = t.rect ?? { left: -1, top: -1, width: 2, height: 2 }, _ = Math.min(u.width / d.width, u.height / d.height), p = d.width * _, g = d.height * _;
                        l = { left: u.left + (u.width - p) / 2, top: u.top + (u.height - g) / 2, width: p, height: g };
                    }
                    const o = { ...i, ...t.flipX !== void 0 ? { flipX: t.flipX } : {}, ...t.flipY !== void 0 ? { flipY: t.flipY } : {}, ...t.pins !== void 0 ? { pins: t.pins } : {}, id: t.id, textureId: s, rect: l, rotation: t.action === "fit" ? 0 : t.rotation ?? i?.rotation ?? 0, opacity: t.opacity ?? i?.opacity ?? .5 };
                    t.action === "create" ? n.push(o) : n[a] = o;
                }
                return { ...e, viewAssets: { references: n, materials: e.viewAssets?.materials ?? [] } };
            } }];
    function p1(e, t, n) {
        const a = e.authoring, i = a?.warps ?? [];
        for (const s of t) {
            const l = i.filter(d => d.meshIds.includes(s.id));
            let o = l.find(d => !l.some(u => u.parentId === d.id));
            for (; o;) {
                const d = sa(or(o.axes), o.forms.map(y => Float32Array.from(y)), n);
                if (!d)
                    throw new RangeError("Missing warp form");
                const u = Array.from(d), _ = [...a?.swings?.filter(y => y.warpId === o.id) ?? []], p = y => y.swingNative && (y.swingNative.shape.fulcrum === "TOP" || y.swingNative.shape.fulcrum === "BOTTOM") == (y.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                _.sort((y, M) => p(y) - p(M));
                for (const y of _) {
                    if (y.swingNative) {
                        const A = y.swingNative, j = A.parameterIds.map(N => { const q = e.parameters.find(ne => ne.id === N), P = n[N] ?? q.defaultValue; return P >= q.defaultValue ? (P - q.defaultValue) / (q.max - q.defaultValue || 1) : (P - q.defaultValue) / (q.defaultValue - q.min || 1); }), F = rd(u, o.rows, o.cols, A.shape, j, Array.from(d), A.scale[0], A.scale[1]);
                        d.set(F);
                        continue;
                    }
                    const M = e.parameters.find(A => A.id === y.parameterId), b = n[M.id] ?? M.defaultValue, E = b >= M.defaultValue ? (b - M.defaultValue) / (M.max - M.defaultValue || 1) : (b - M.defaultValue) / (M.defaultValue - M.min || 1);
                    for (let A = 0; A < d.length; A += 2) {
                        const j = Math.floor(A / 2 / (o.cols + 1)) / o.rows;
                        d[A + (y.axis === "x" ? 0 : 1)] = d[A + (y.axis === "x" ? 0 : 1)] + E * y.amplitude * j;
                    }
                }
                const [g, c, v, k] = o.bounds;
                for (let y = 0; y < s.positions.length; y += 2) {
                    const M = (s.positions[y] - g) / v, b = (s.positions[y + 1] - c) / k;
                    qh(d, o.cols, o.rows, o.bilinear, M, b, s.positions, y) || Fh(d, o.cols, o.rows, M, b, s.positions, y);
                }
                o = i.find(y => y.id === o.parentId);
            }
        }
        for (const s of a?.glues ?? []) {
            const l = t.find(u => u.id === s.meshA), o = t.find(u => u.id === s.meshB);
            if (!l || !o)
                continue;
            const d = yf(e, s.id, n);
            for (const u of s.pairs)
                for (let _ = 0; _ < 2; _++) {
                    const p = u.a * 2 + _, g = u.b * 2 + _, c = l.positions[p], v = o.positions[g];
                    l.positions[p] = c + (v - c) * u.weightA * d, o.positions[g] = v + (c - v) * u.weightB * d;
                }
        }
    }
    function pd(e, t, n, a) {
        const i = e.authoring?.appearances?.find(_ => _.meshId === t)?.partId ?? null, s = j_(e, t, i ?? a), l = e.authoring?.appearanceForms?.find(_ => _.meshId === t);
        s.visible = Ba(e, { kind: "mesh", id: t })?.visible ?? s.visible;
        const o = Object.fromEntries(e.parameters.map(_ => [_.id, Math.max(_.min, Math.min(_.max, n[_.id] ?? _.defaultValue))]));
        if (l) {
            const _ = ln(or(l.axes), o);
            if (!_)
                s.visible = !1;
            else {
                let p = 0, g = 0;
                const c = [0, 0, 0], v = [0, 0, 0];
                for (const k of _) {
                    const y = l.forms[k.linearIndex];
                    p += y.opacity * k.weight, g += y.drawOrder * k.weight;
                    for (const M of [0, 1, 2])
                        c[M] += y.multiply[M] * k.weight, v[M] += y.screen[M] * k.weight;
                }
                s.opacity *= p, s.drawOrder = g, s.multiply = c, s.screen = v;
            }
        }
        Object.assign(s, Ba(e, { kind: "mesh", id: t })), Object.assign(s, wf(s, Jo(e, { kind: "mesh", id: t }, o)));
        const d = gp(e, t, o);
        s.opacity *= d.opacity, s.multiply = s.multiply.map((_, p) => _ * d.multiply[p]), s.screen = s.screen.map((_, p) => _ + d.screen[p] - _ * d.screen[p]);
        let u = s.partId;
        for (; u !== null && u !== a;) {
            const _ = e.authoring.parts.find(g => g.id === u), p = e.authoring?.partForms?.find(g => g.partId === u);
            if (e.authoring?.objectBlendShapes?.some(g => g.target.kind === "part" && g.target.id === u) || Ba(e, { kind: "part", id: u })) {
                const g = wf(Ph(e, { kind: "part", id: u }, o), Jo(e, { kind: "part", id: u }, o));
                p && !_.offscreen && Ba(e, { kind: "part", id: u })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(k => k.target.kind === "part" && k.target.id === u) && (g.opacity *= _.opacity), s.opacity *= g.opacity;
                const c = [0, 0, 0], v = [0, 0, 0];
                for (const k of [0, 1, 2]) {
                    v[k] = s.screen[k] * g.multiply[k] * (1 - g.screen[k]) + g.screen[k];
                    const y = s.multiply[k] * (1 - s.screen[k]) * g.multiply[k] * (1 - g.screen[k]);
                    c[k] = 1 - v[k] > 1e-12 ? y / (1 - v[k]) : 0;
                }
                s.multiply = c, s.screen = v;
            }
            else if (p) {
                const g = ln(or(p.axes), o);
                if (!g)
                    s.opacity = 0;
                else {
                    let c = 0;
                    const v = [0, 0, 0], k = [0, 0, 0];
                    for (const b of g) {
                        const E = p.forms[b.linearIndex];
                        c += E.opacity * b.weight;
                        for (const A of [0, 1, 2])
                            v[A] += (E.multiply?.[A] ?? 1) * b.weight, k[A] += (E.screen?.[A] ?? 0) * b.weight;
                    }
                    s.opacity *= c * (_.offscreen ? 1 : _.opacity);
                    const y = [0, 0, 0], M = [0, 0, 0];
                    for (const b of [0, 1, 2]) {
                        M[b] = s.screen[b] * v[b] * (1 - k[b]) + k[b];
                        const E = s.multiply[b] * (1 - s.screen[b]) * v[b] * (1 - k[b]);
                        y[b] = 1 - M[b] > 1e-12 ? E / (1 - M[b]) : 0;
                    }
                    s.multiply = y, s.screen = M;
                }
            }
            else
                s.opacity *= _.opacity;
            s.visible &&= Ba(e, { kind: "part", id: _.id })?.visible ?? _.visible, u = _.parentId;
        }
        return s;
    }
    function Ha(e, t) {
        St(e);
        const n = {};
        for (const o of e.parameters) {
            const d = t[o.id] ?? o.defaultValue;
            if (!Number.isFinite(d))
                throw new RangeError("Invalid parameter input");
            n[o.id] = Math.fround(Math.min(o.max, Math.max(o.min, d)));
        }
        const a = Th(e, n), i = new Map(e.rotations.map(o => [o.id, o])), s = [...e.meshes].sort((o, d) => pd(e, o.id, n).drawOrder - pd(e, d.id, n).drawOrder).flatMap(o => {
            const d = Ba(e, { kind: "mesh", id: o.id })?.positions, u = d ? Float32Array.from(d) : sa(o.grid, o.forms, n);
            if (!u)
                return [];
            const _ = Jo(e, { kind: "mesh", id: o.id }, n).positions;
            if (_)
                for (let k = 0; k < u.length; k++)
                    u[k] = u[k] + _[k];
            const p = [];
            let g = o.parentId;
            for (; g !== null;) {
                const k = i.get(g);
                p.push(_f({ ...k.transform, angleDegrees: Math.fround(k.transform.angleDegrees + Math.fround((k.angleParameterId === null ? 0 : n[k.angleParameterId]) * k.degreesPerUnit)) })), g = k.parentId;
            }
            let c = Hi;
            for (const k of p)
                c = Rl([k.c12, k.c14, k.c15, k.c13, k.ox, k.oy], c);
            const v = [];
            for (let k = 0; k < u.length; k += 2) {
                const y = Rl(Lc(e, o.id, k / 2, a, n), c);
                v.push(y);
                const M = gs(y, u[k], u[k + 1]);
                u[k] = M[0], u[k + 1] = M[1];
            }
            if (u.some(k => !Number.isFinite(k)))
                throw new RangeError("Deformation overflow");
            return [{ id: o.id, positions: u, indices: o.indices, chain: p, vertexTransforms: v }];
        }), l = mp(e, n);
        for (const o of s) {
            const d = l.find(u => u.id === o.id);
            d && (o.positions = d.positions);
        }
        return p1(e, s, n), s;
    }
    const m1 = (e, t) => Math.hypot(e.x - t.x, e.y - t.y);
    function md(e, t) { return e.points.map(n => ({ x: t[n.a * 2] * n.wa + t[n.b * 2] * n.wb + t[n.c * 2] * n.wc, y: t[n.a * 2 + 1] * n.wa + t[n.b * 2 + 1] * n.wb + t[n.c * 2 + 1] * n.wc })); }
    function gd(e, t) {
        const n = e.length, a = s => e[t.closed ? (s + n) % n : Math.max(0, Math.min(n - 1, s))], i = [];
        for (let s = 0; s < (t.closed ? n : n - 1); s++)
            for (let l = 0; l < 8; l++) {
                const o = l / 8, d = u => { const [_, p, g, c] = [a(s - 1)[u], a(s)[u], a(s + 1)[u], a(s + 2)[u]]; return t.points[s].corner || t.points[(s + 1) % n].corner ? p + (g - p) * o : .5 * (2 * p + (-_ + g) * o + (2 * _ - 5 * p + 4 * g - c) * o * o + (-_ + 3 * p - 3 * g + c) * o * o * o); };
                i.push({ x: d("x"), y: d("y") });
            }
        return i.push(t.closed ? e[0] : e[n - 1]), i;
    }
    function g1(e, t, n, a, i) {
        const s = t.filter(y => y.drawableId === n.drawableId && y.editLevel === n.editLevel), l = s.reduce((y, M) => y + (M.closed ? M.points.length : M.points.length - 1) * 8 + 1, 0);
        if (e.length * l > 6e6 || s.reduce((y, M) => y + M.points.length, 0) * e.length > 6e6)
            throw new RangeError("Path displacement budget exceeded");
        const o = [], d = [], u = [], _ = s.flatMap(y => { const M = md(y, e), b = y.id === n.id ? a : M, E = gd(M, y); return o.push(...E), d.push(...gd(b, y)), u.push(...E.map(() => Math.max(1e-9, y.width) * (.02 + y.hardness / 100))), y.points.map((A, j) => ({ p: A, target: b[j] })); });
        if (e.length * o.length > 6e6)
            throw new RangeError("Path displacement budget exceeded");
        const p = [...e];
        for (let y = 0; y < e.length; y += 2) {
            const M = e[y], b = e[y + 1], E = o.findIndex(me => m1(me, { x: M, y: b }) < 1e-9);
            if (E >= 0) {
                p[y] = d[E].x, p[y + 1] = d[E].y;
                continue;
            }
            const A = o.map((me, J) => 1 / ((M - me.x) ** 2 + (b - me.y) ** 2 + u[J] ** 2 * .05 + 1e-20)), j = A.reduce((me, J) => me + J, 0);
            let F = 0, N = 0, q = 0, P = 0;
            A.forEach((me, J) => { const _e = me / j; F += o[J].x * _e, N += o[J].y * _e, q += d[J].x * _e, P += d[J].y * _e; });
            let ne = 0, B = 0;
            A.forEach((me, J) => { const _e = o[J].x - F, ae = o[J].y - N, W = d[J].x - q, Re = d[J].y - P; ne += me * (_e * W + ae * Re), B += me * (_e * Re - ae * W); });
            const ue = Math.hypot(ne, B), K = ue < 1e-20 ? 1 : ne / ue, he = ue < 1e-20 ? 0 : B / ue;
            p[y] = q + K * (M - F) - he * (b - N), p[y + 1] = P + he * (M - F) + K * (b - N);
        }
        let g = 1 / 0, c = -1 / 0;
        e.forEach(y => { g = Math.min(g, y), c = Math.max(c, y); });
        const v = Math.max(1e-7, (c - g) * 1e-5);
        for (let y = 0; y < 100; y++) {
            let M = 0;
            for (const { p: b, target: E } of _) {
                const A = md({ ...n, points: [b] }, p)[0], j = E.x - A.x, F = E.y - A.y;
                M = Math.max(M, Math.hypot(j, F));
                const N = b.wa ** 2 + b.wb ** 2 + b.wc ** 2;
                for (const [q, P] of [[b.a, b.wa], [b.b, b.wb], [b.c, b.wc]])
                    p[q * 2] = p[q * 2] + j * P / N, p[q * 2 + 1] = p[q * 2 + 1] + F * P / N;
            }
            if (M < v)
                break;
        }
        if (!p.every(Number.isFinite))
            throw new RangeError("Deformation overflow");
        const k = p.filter((y, M) => M % 2 === 0).map((y, M) => Math.hypot(y - e[M * 2], p[M * 2 + 1] - e[M * 2 + 1]));
        return { positions: p, vertex_count: k.length, max_displacement: k.reduce((y, M) => Math.max(y, M), 0), mean_displacement: k.reduce((y, M) => y + M, 0) / k.length };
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
    function vd(e, t, n, a, i = "drag") { return Af(a), Rf(e, t, a.map(({ vertex: s, target: l }) => ({ meshId: n, vertex: s, target: l })), i); }
    function Rf(e, t, n, a = "drag") {
        if (St(e), !["drag", "uncapped"].includes(a))
            throw new RangeError("Invalid inverse mode");
        Af(n);
        const i = new Map, s = (g, c) => JSON.stringify([g, c]), l = g => {
            let c = g;
            for (; i.has(c) && i.get(c) !== c;)
                c = i.get(c);
            i.set(c, c);
            let v = g;
            for (; v !== c;) {
                const k = i.get(v);
                if (i.set(v, c), k === void 0)
                    break;
                v = k;
            }
            return c;
        };
        for (const g of e.authoring?.glues ?? [])
            for (const c of g.pairs) {
                const v = l(s(g.meshA, c.a)), k = l(s(g.meshB, c.b));
                v !== k && i.set(v, k);
            }
        const o = new Map, d = new Set;
        for (const g of n) {
            const c = s(g.meshId, g.vertex);
            if (d.has(c))
                throw new RangeError("Invalid or duplicate mesh vertex target");
            d.add(c);
            const v = l(c), k = o.get(v) ?? [];
            if (k.push(g), o.set(v, k), k.length > 16)
                throw new RangeError("Joint inverse coupled block budget exceeded (16 vertices)");
        }
        let u = e;
        const _ = new Map;
        for (const g of o.values()) {
            const c = _.get(g.length) ?? [];
            c.push(...g), _.set(g.length, c);
        }
        for (const [g, c] of _)
            u = v1(u, t, c, g * 2);
        const p = new Map(Ha(u, t).map(g => [g.id, g.positions]));
        for (const g of n) {
            const c = p.get(g.meshId);
            if (Math.hypot(c[2 * g.vertex] - g.target[0], c[2 * g.vertex + 1] - g.target[1]) > .001)
                throw new RangeError("Joint inverse final forward verification failed");
        }
        return u;
    }
    function v1(e, t, n, a) {
        if (Af(n), t === null || typeof t != "object" || Array.isArray(t) || !Object.values(t).every(Number.isFinite))
            throw new RangeError("Invalid pose");
        const i = {};
        for (const v of e.parameters) {
            const k = t[v.id] ?? v.defaultValue;
            if (!Number.isFinite(k))
                throw new RangeError("Invalid pose");
            Object.defineProperty(i, v.id, { value: Math.min(v.max, Math.max(v.min, k)), enumerable: !0 });
        }
        const s = new Map;
        for (const { meshId: v, vertex: k } of n) {
            if (typeof v != "string")
                throw new RangeError("Invalid mesh ID");
            let y = s.get(v);
            if (!y) {
                const M = e.meshes.find(A => A.id === v);
                if (!M)
                    throw new RangeError("Missing mesh");
                const b = Ba(e, { kind: "mesh", id: v })?.positions, E = ln(M.grid, i);
                if (!b && (!E || E.length !== 1 || E[0].weight !== 1))
                    throw new RangeError("Select an exact keyform before editing");
                y = { mesh: M, index: b ? -1 : E[0].linearIndex, seen: new Set }, s.set(v, y);
            }
            if (k >= y.mesh.forms[0].length / 2)
                throw new RangeError("Invalid vertex/target");
            if (y.seen.has(k))
                throw new RangeError("Duplicate vertex");
            y.seen.add(k);
        }
        const l = n.flatMap(({ meshId: v, vertex: k }) => [{ meshId: v, coordinate: 2 * k }, { meshId: v, coordinate: 2 * k + 1 }]), o = n.flatMap(v => [...v.target]), d = v => {
            const k = new Map([...s].map(([y, { mesh: M, index: b }]) => [y, (b < 0 ? Ba(e, { kind: "mesh", id: y }).positions : M.forms[b]).slice()]));
            return l.forEach(({ meshId: y, coordinate: M }, b) => { k.get(y)[M] = v[b]; }), { ...e, ...e.authoring ? { authoring: { ...e.authoring, objectChannelOverrides: e.authoring.objectChannelOverrides?.map(y => { const M = y.target.kind === "mesh" ? s.get(y.target.id) : void 0; return !M || M.index >= 0 ? y : { ...y, channels: { ...y.channels, positions: Array.from(k.get(y.target.id)) } }; }) } } : {}, meshes: e.meshes.map(y => {
                    const M = s.get(y.id);
                    if (!M || M.index < 0)
                        return y;
                    const b = y.forms.slice();
                    return b[M.index] = new Float32Array(k.get(y.id)), { ...y, forms: b };
                }) };
        }, u = v => {
            const k = new Map(Ha(d(v), i).map(M => [M.id, M.positions])), y = l.map(({ meshId: M, coordinate: b }) => {
                const E = k.get(M);
                if (!E)
                    throw new RangeError("Missing evaluated mesh");
                return E[b];
            });
            if (!y.every(Number.isFinite))
                throw new RangeError("Unreachable nonfinite target");
            return y;
        }, _ = l.map(({ meshId: v, coordinate: k }) => { const { mesh: y, index: M } = s.get(v); return (M < 0 ? Ba(e, { kind: "mesh", id: v }).positions : y.forms[M])[k]; }), p = Array.from({ length: _.length / a }, (v, k) => k * a), g = (v, k) => {
            let y = 0;
            for (let M = k; M < k + a; M++)
                y = Math.max(y, Math.abs(o[M] - v[M]));
            return y;
        }, c = u(_);
        for (let v = 0; v < 24; v++) {
            const k = _.map(() => Array(a));
            for (let M = 0; M < a; M++) {
                const b = _.slice(), E = _.slice(), A = p.map(N => { const q = .001 * Math.max(1, Math.abs(_[N + M])); return b[N + M] += q, E[N + M] -= q, q; }), j = u(b), F = u(E);
                p.forEach((N, q) => {
                    for (let P = N; P < N + a; P++)
                        k[P][M] = (j[P] - F[P]) / (2 * A[q]);
                });
            }
            const y = new Map;
            for (const M of p) {
                const b = o.slice(M, M + a).map((A, j) => A - c[M + j]), E = w1(k.slice(M, M + a), b);
                g(c, M) > 2e-5 && y.set(M, E);
            }
            if (!y.size) {
                const M = d(_);
                return St(M), M;
            }
            for (let M = 1; y.size && M >= 1 / 1024; M /= 2) {
                const b = _.slice();
                for (const [A, j] of y)
                    j.forEach((F, N) => b[A + N] += M * F);
                const E = u(b);
                for (const A of y.keys())
                    if (!(g(E, A) >= g(c, A))) {
                        for (let j = A; j < A + a; j++)
                            _[j] = b[j], c[j] = E[j];
                        y.delete(A);
                    }
            }
            if (y.size)
                throw new RangeError("Unreachable vertex targets (no descent)");
        }
        throw new RangeError("Unreachable vertex targets (iteration budget)");
    }
    function w1(e, t) {
        const n = t.length, a = Math.max(...e.flat().map(Math.abs)), i = e.map((l, o) => [...l, t[o]]);
        for (let l = 0; l < n; l++) {
            let o = l;
            for (let d = l + 1; d < n; d++)
                Math.abs(i[d][l]) > Math.abs(i[o][l]) && (o = d);
            if (!Number.isFinite(a) || Math.abs(i[o][l]) <= Math.max(1e-7, a * 1e-4))
                throw new RangeError("Singular or ill-conditioned vertex response");
            [i[l], i[o]] = [i[o], i[l]];
            for (let d = l + 1; d < n; d++) {
                const u = i[d][l] / i[l][l];
                for (let _ = l; _ <= n; _++)
                    i[d][_] -= u * i[l][_];
            }
        }
        const s = Array(n).fill(0);
        for (let l = n - 1; l >= 0; l--) {
            let o = i[l][n];
            for (let d = l + 1; d < n; d++)
                o -= i[l][d] * s[d];
            s[l] = o / i[l][l];
        }
        if (!s.every(Number.isFinite))
            throw new RangeError("Unreachable vertex targets");
        return s;
    }
    const y1 = oe({ a: { type: "integer", minimum: 0 }, b: { type: "integer", minimum: 0 }, c: { type: "integer", minimum: 0 }, wa: { type: "number" }, wb: { type: "number" }, wc: { type: "number" }, corner: { type: "boolean" } }), k1 = oe({ id: ge, drawableId: ge, points: { type: "array", minItems: 2, maxItems: 128, items: y1 }, width: { type: "number", minimum: 0 }, hardness: { type: "number", minimum: 0, maximum: 100 }, closed: { type: "boolean" }, editLevel: { enum: [2, 3] } }), $1 = [{ type: "path.deform", schema: oe({ type: { const: "path.deform" }, id: ge, parameters: { type: "object", additionalProperties: { type: "number" } }, moved_points: { type: "array", minItems: 2, maxItems: 128, items: oe({ x: { type: "number" }, y: { type: "number" } }) } }), parse(e) {
                we(e, ["type", "id", "parameters", "moved_points"]);
                const t = ke(e.id);
                if (!dn(e.parameters))
                    throw new RangeError("Expected explicit key parameters");
                const n = Object.fromEntries(Object.entries(e.parameters).map(([i, s]) => [i, Ae(s)]));
                if (!Array.isArray(e.moved_points) || e.moved_points.length < 2 || e.moved_points.length > 128)
                    throw new RangeError("Expected 2–128 moved points");
                const a = e.moved_points.map(i => (we(i, ["x", "y"]), { x: Ae(i.x), y: Ae(i.y) }));
                return { type: "path.deform", id: t, parameters: n, moved_points: a };
            }, apply(e, t) {
                const n = e.deformPaths?.find(l => l.id === t.id);
                if (!n)
                    throw new RangeError("Unknown path");
                const a = e.meshes.find(l => l.id === n.drawableId);
                if (Object.keys(t.parameters).some(l => !e.parameters.some(o => o.id === l)))
                    throw new RangeError("Unknown key parameter");
                for (const [l, o] of Object.entries(t.parameters)) {
                    const d = e.parameters.find(u => u.id === l);
                    if (o < d.min || o > d.max)
                        throw new RangeError("Key parameter outside range");
                }
                for (const l of a.grid.axes)
                    if (!Object.hasOwn(t.parameters, l.parameterId))
                        throw new RangeError("KEY_INCOMPLETE");
                const i = Ha(e, t.parameters).find(l => l.id === a.id), { positions: s } = g1(Array.from(i.positions), e.deformPaths, n, t.moved_points);
                return Rf(e, t.parameters, Array.from(a.forms[0]).map((l, o) => o).filter(l => l % 2 === 0).map(l => ({ meshId: a.id, vertex: l / 2, target: [s[l], s[l + 1]] })), "uncapped");
            } }, { type: "path.put", schema: oe({ type: { const: "path.put" }, path: k1 }), parse(e) {
                if (we(e, ["type", "path"]), !dn(e.path))
                    throw new RangeError("Expected path");
                const t = e.path;
                if (we(t, ["id", "drawableId", "points", "width", "hardness", "closed", "editLevel"]), ke(t.id), ke(t.drawableId), !Array.isArray(t.points) || t.points.length > 128)
                    throw new RangeError("Invalid path points");
                return { type: "path.put", path: structuredClone(t) };
            }, apply(e, t) {
                if (t.type !== "path.put")
                    throw new RangeError("Invalid path command");
                const n = [...e.deformPaths ?? []], a = n.findIndex(s => s.id === t.path.id);
                a < 0 ? n.push(structuredClone(t.path)) : n[a] = structuredClone(t.path);
                const i = { ...e, deformPaths: n };
                return Ic(i), St(i), i;
            } }, { type: "path.delete", schema: oe({ type: { const: "path.delete" }, id: ge }), parse(e) { return we(e, ["type", "id"]), { type: "path.delete", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "path.delete")
                    throw new RangeError("Invalid path command");
                if (!e.deformPaths?.some(a => a.id === t.id))
                    throw new RangeError("Unknown path");
                const n = { ...e, deformPaths: e.deformPaths.filter(a => a.id !== t.id) };
                return St(n), n;
            } }], wd = ["png", "bmp", "tif", "tiff", "webp", "jpg", "jpeg", "psd", "svg"], x1 = [...wd, "json", "zip"];
    function b1(e, t = !1) {
        const n = e.split("/");
        if (!e || e.length > 1024 || e.includes("\\") || Array.from(e).some(s => s.charCodeAt(0) < 32 || s.charCodeAt(0) === 127 || s === ":") || n.some(s => !s || s === "." || s === ".."))
            throw new Error("Material paths must be safe relative paths");
        if (t && n.some(s => s.startsWith(".")))
            return null;
        const a = n.at(-1).split(".").slice(1).at(-1)?.toLowerCase();
        return a && (t ? wd : x1).includes(a) ? a : null;
    }
    function I1(e) {
        if (e.length < 1 || e.length > 4096)
            throw new Error("Give 1..4096 files");
        let t = 0;
        const n = new Set, a = [];
        for (const s of e) {
            if (t += s.size, t > 256 * 1024 * 1024)
                throw new Error("An import reads at most 256 MiB");
            const l = s.webkitRelativePath || s.name, o = b1(l, !!s.webkitRelativePath);
            if (!o)
                continue;
            if (n.has(l))
                throw new Error("Duplicate material path");
            n.add(l);
            const d = l.split("/"), u = d.pop();
            a.push({ file: s, name: u.slice(0, u.lastIndexOf(".")), folder: d, extension: o });
        }
        const i = new Intl.Collator("en", { numeric: !0, sensitivity: "variant" });
        return a.sort((s, l) => {
            const o = [...s.folder, s.file.name], d = [...l.folder, l.file.name];
            for (let u = 0; u < Math.min(o.length, d.length); u++) {
                const _ = i.compare(o[u], d[u]);
                if (_)
                    return _;
            }
            return o.length - d.length;
        });
    }
    const E1 = [{ type: "material.pixel", schema: oe({ type: { const: "material.pixel" }, id: ge, name: ge }), parse(e) { return we(e, ["type", "id", "name"]), { type: "material.pixel", id: ke(e.id), name: ke(e.name) }; }, apply(e, t) {
                if (t.type !== "material.pixel")
                    throw new RangeError("Invalid pixel material");
                const n = structuredClone(e.materialLibrary ?? { folders: [], items: [] });
                if ([...n.items, ...n.folders].some(i => i.id === t.id))
                    throw new RangeError("Duplicate material id");
                n.items.push({ id: t.id, name: t.name, folderId: null, path: `${t.name}.png` });
                const a = { ...e, materialLibrary: n };
                return St(a), a;
            } }, { type: "material.edit", schema: oe({ type: { const: "material.edit" }, action: { enum: ["folder", "rename", "move", "delete", "tags", "placement"] }, ids: { type: "array", minItems: 1, maxItems: 1024, items: ge }, name: ge, parentId: { type: ["string", "null"] }, tags: { type: "array", maxItems: 32, items: ge }, rect: { type: ["object", "null"] }, from: ge }, ["type", "action", "ids"]), parse(e) {
                const t = ke(e.action);
                if (!["folder", "rename", "move", "delete", "tags", "placement"].includes(t))
                    throw new RangeError("Invalid material action");
                if (we(e, ["type", "action", "ids", ...t === "folder" || t === "rename" ? ["name"] : [], ...t === "folder" || t === "move" ? ["parentId"] : [], ...t === "tags" ? ["tags"] : [], ...t === "placement" ? ["rect", "from"] : []]), !Array.isArray(e.ids) || e.ids.length < 1 || e.ids.length > 1024 || new Set(e.ids).size !== e.ids.length)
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
                                const o = t.from === void 0 ? void 0 : n.items.find(d => d.id === t.from);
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
            } }, { type: "material.import", schema: oe({ type: { const: "material.import" }, paths: { type: "array", maxItems: 4096, items: ge }, parentId: { type: ["string", "null"] } }, ["type", "paths"]), parse(e) {
                if (we(e, ["type", "paths", "parentId"]), !Array.isArray(e.paths) || e.paths.length > 4096 || e.paths.some(t => typeof t != "string" || t.length > 1024))
                    throw new RangeError("Invalid material paths");
                return { type: "material.import", paths: [...e.paths], ...Object.hasOwn(e, "parentId") && { parentId: e.parentId === null ? null : ke(e.parentId) } };
            }, apply(e, t) {
                if (t.type !== "material.import")
                    throw new RangeError("Invalid material command");
                const n = structuredClone(e.materialLibrary ?? { folders: [], items: [] }), a = t.parentId ?? null, i = Uo(n, a).reverse().map(_ => `${_.name}/`).join(""), s = I1(t.paths.map(_ => { const p = new File([], _.split("/").at(-1)); return Object.defineProperty(p, "webkitRelativePath", { value: _ }), p; }));
                let l = 0;
                const o = new Set([...n.folders, ...n.items, ...e.textures ?? []].map(_ => _.id)), d = () => {
                    let _;
                    do
                        _ = `material-${++l}`;
                    while (o.has(_));
                    return o.add(_), _;
                };
                for (const _ of s) {
                    let p = a;
                    for (const g of _.folder) {
                        let c = n.folders.find(v => v.parentId === p && v.name === g);
                        c || (c = { id: d(), name: g, parentId: p }, n.folders.push(c)), p = c.id;
                    }
                    n.items.push({ id: d(), name: _.name, folderId: p, path: i + _.file.webkitRelativePath });
                }
                const u = { ...e, materialLibrary: n };
                return St(u), u;
            } }], Ze = Math.fround, jf = e => Math.max(0, Math.min(1, e)), ql = (e, t, n) => {
        const a = Ze(Ae(e));
        if (!Number.isFinite(a) || a < t || a > n)
            throw new RangeError("Gesture value out of range");
        return a;
    }, M1 = 16e6, A1 = 4194304;
    function R1(e, t, n) {
        if (e * t > A1)
            throw new RangeError("Gesture texture pixel budget exceeded");
        let a = e * t * n.length;
        for (const i of n)
            for (let s = 0; s < Math.max(1, i.points.length - 1); s++) {
                const l = i.points[s], o = i.points[Math.min(s + 1, i.points.length - 1)], d = Math.max(0, Math.floor(Ze(Ze(Math.min(l[0], o[0]) - i.radius) - 1))), u = Math.min(e - 1, Math.ceil(Ze(Ze(Math.max(l[0], o[0]) + i.radius) + 1))), _ = Math.max(0, Math.floor(Ze(Ze(Math.min(l[1], o[1]) - i.radius) - 1))), p = Math.min(t - 1, Math.ceil(Ze(Ze(Math.max(l[1], o[1]) + i.radius) + 1)));
                if (a += Math.max(0, u - d + 1) * Math.max(0, p - _ + 1), a > M1)
                    throw new RangeError("Gesture pixel visit budget exceeded");
            }
    }
    function j1(e, t, n, a) {
        const i = new Uint8Array(t * n), s = a.radius, l = Ze(s * (a.mode === "pencil" ? 1 : a.hardness)), o = a.points.length === 1 ? [[a.points[0], a.points[0]]] : a.points.slice(1).map((u, _) => [a.points[_], u]);
        for (const [u, _] of o) {
            const [p, g] = u, [c, v] = _, k = Ze(c - p), y = Ze(v - g), M = Ze(Ze(k * k) + Ze(y * y)), b = Math.max(0, Math.floor(Ze(Ze(Math.min(p, c) - s) - 1))), E = Math.min(t - 1, Math.ceil(Ze(Ze(Math.max(p, c) + s) + 1))), A = Math.max(0, Math.floor(Ze(Ze(Math.min(g, v) - s) - 1))), j = Math.min(n - 1, Math.ceil(Ze(Ze(Math.max(g, v) + s) + 1)));
            for (let F = A; F <= j; F++)
                for (let N = b; N <= E; N++) {
                    const q = Ze(N + .5), P = Ze(F + .5), ne = M <= Ze(1e-6) ? 0 : jf(Ze(Ze(Ze(Ze(q - p) * k) + Ze(Ze(P - g) * y)) / M)), B = Ze(q - Ze(p + Ze(ne * k))), ue = Ze(P - Ze(g + Ze(ne * y))), K = Ze(Ze(B * B) + Ze(ue * ue));
                    if (K >= Ze(s * s))
                        continue;
                    const he = Ze(Math.sqrt(K));
                    let me = 0;
                    if (Ze(s - l) > .5 && K <= Ze(l * l))
                        me = 1;
                    else if (he < s)
                        if (Ze(s - l) <= .5)
                            me = a.mode === "pencil" ? 1 : Math.min(1, Ze(Ze(s + .5) - he));
                        else {
                            const ae = jf(Ze(Ze(he - l) / Ze(s - l)));
                            me = Ze(1 - Ze(Ze(ae * ae) * Ze(3 - Ze(2 * ae))));
                        }
                    const J = Math.trunc(Ze(Ze(me * 255) + .5)), _e = F * t + N;
                    i[_e] = Math.max(i[_e], J);
                }
        }
        const d = Ze(jf(a.opacity) * Ze(a.color[3] / 255));
        for (let u = 0; u < i.length; u++) {
            const _ = Ze(Ze(i[u] / 255) * d);
            if (_ <= 0)
                continue;
            const p = u * 4, g = Ze(e[p + 3] / 255), c = Ze(1 - _);
            if (a.mode === "eraser") {
                e[p + 3] = Math.trunc(Ze(Ze(Ze(g * c) * 255) + .5));
                continue;
            }
            const v = Ze(g * c), k = Ze(_ + v);
            for (let y = 0; y < 3; y++)
                e[p + y] = Math.trunc(Ze(Ze(Ze(a.color[y] * _) + Ze(e[p + y] * v)) / k));
            e[p + 3] = Math.trunc(Ze(Ze(k * 255) + .5));
        }
    }
    const C1 = [{ type: "texture.gesture", schema: oe({ type: { const: "texture.gesture" }, textureId: ge, gestures: { type: "array", minItems: 1, maxItems: 64, items: oe({ mode: { enum: ["brush", "pencil", "eraser"] }, points: { type: "array", minItems: 1, maxItems: 512, items: { type: "array", items: _t, minItems: 2, maxItems: 2 } }, color: { type: "array", items: { type: "integer", minimum: 0, maximum: 255 }, minItems: 4, maxItems: 4 }, radius: { type: "number", minimum: .5, maximum: 512 }, hardness: { type: "number", minimum: 0, maximum: 1 }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["mode", "points"]) } }), parse(e) {
                if (we(e, ["type", "textureId", "gestures"]), !Array.isArray(e.gestures) || e.gestures.length < 1 || e.gestures.length > 64)
                    throw new RangeError("Expected 1..64 gestures");
                const t = e.gestures.map(n => {
                    if (!n || typeof n != "object" || Array.isArray(n))
                        throw new TypeError("Expected gesture");
                    const a = n;
                    if (we(a, ["mode", "points", "color", "radius", "hardness", "opacity"]), a.mode !== "brush" && a.mode !== "pencil" && a.mode !== "eraser")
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
                R1(n.width, n.height, t.gestures);
                const a = n.rgba.slice();
                for (const i of t.gestures)
                    j1(a, n.width, n.height, i);
                for (let i = 0; i < a.length; i += 4)
                    a[i + 3] === 0 && a.fill(0, i, i + 4);
                return { ...e, textures: (e.textures ?? []).map(i => i.id === n.id ? { ...i, rgba: a } : i) };
            } }], N1 = [{ type: "texture.assign", schema: oe({ type: { const: "texture.assign" }, meshId: ge, textureId: ge }), parse(e) { return we(e, ["type", "meshId", "textureId"]), { type: "texture.assign", meshId: ke(e.meshId), textureId: ke(e.textureId) }; }, apply(e, t) {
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
            } }], z1 = [{ type: "texture.adjust", schema: oe({ type: { const: "texture.adjust" }, textureId: ge, flip: { enum: ["horizontal", "vertical"] }, hue: { type: "number", minimum: -180, maximum: 180 }, saturation: { type: "number", minimum: -100, maximum: 100 }, lightness: { type: "number", minimum: -100, maximum: 100 }, contrast: { type: "number", minimum: -100, maximum: 100 } }, ["type", "textureId"]), parse(e) {
                we(e, ["type", "textureId", "flip", "hue", "saturation", "lightness", "contrast"]);
                const t = (o, d) => {
                    const u = e[o] === void 0 ? 0 : Math.fround(Ae(e[o]));
                    if (!Number.isFinite(u) || Math.abs(u) > d)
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
                return O1(a, t), { ...e, textures: e.textures.map(i => i.id === n.id ? { ...i, rgba: a } : i) };
            } }];
    function O1(e, t) {
        const n = Math.fround, a = (v, k) => n(v + k), i = (v, k) => n(v - k), s = (v, k) => n(v * k), l = (v, k) => n(v / k), o = v => n(a(n(v % 1), 1) % 1), d = l(n(t.hue ?? 0), 360), u = l(n(t.saturation ?? 0), 100), _ = l(n(t.lightness ?? 0), 100), p = n(t.contrast ?? 0), g = p >= 0 ? a(1, l(s(3, p), 100)) : a(1, l(p, 100)), c = (v, k, y) => { const M = o(y); return M < l(1, 6) ? a(v, s(s(i(k, v), 6), M)) : M < .5 ? k : M < l(2, 3) ? a(v, s(s(i(k, v), i(l(2, 3), M)), 6)) : v; };
        for (let v = 0; v < e.length; v += 4) {
            if (e[v + 3] === 0)
                continue;
            let k = l(e[v], 255), y = l(e[v + 1], 255), M = l(e[v + 2], 255);
            if (d || u || _) {
                const b = Math.max(k, y, M), E = Math.min(k, y, M);
                let A = l(a(b, E), 2), j = 0, F = 0;
                if (b !== E) {
                    const P = i(b, E);
                    F = A > .5 ? l(P, i(i(2, b), E)) : l(P, a(b, E)), j = l(b === k ? a(l(i(y, M), P), y < M ? 6 : 0) : b === y ? a(l(i(M, k), P), 2) : a(l(i(k, y), P), 4), 6);
                }
                j = o(a(j, d)), F = Wh(s(F, a(1, u))), A = _ >= 0 ? a(A, s(i(1, A), _)) : s(A, a(1, _));
                const N = A < .5 ? s(A, a(1, F)) : i(a(A, F), s(A, F)), q = i(s(2, A), N);
                k = c(q, N, a(j, l(1, 3))), y = c(q, N, j), M = c(q, N, i(j, l(1, 3)));
            }
            p !== 0 && (k = a(s(i(k, .5), g), .5), y = a(s(i(y, .5), g), .5), M = a(s(i(M, .5), g), .5)), e[v] = Math.trunc(a(s(Wh(k), 255), .5)), e[v + 1] = Math.trunc(a(s(Wh(y), 255), .5)), e[v + 2] = Math.trunc(a(s(Wh(M), 255), .5));
        }
    }
    const Wh = e => Math.min(1, Math.max(0, e));
    function yd(e) { let t = 1; return e.map(n => { const a = t; return t *= n.keys.length, a; }); }
    function kd(e, t) { return e.reduce((n, a, i) => n + a * t[i], 0); }
    function S1(e, t, n) { return t.map((a, i) => Math.floor(e / n[i]) % a.keys.length); }
    function q1(e) {
        const t = e.axes.reduce((i, s) => i * s.keys.length, 1);
        if (e.cells.length !== t || e.axes.some(i => !i.keys.length))
            return !1;
        const n = yd(e.axes), a = new Set;
        for (const i of e.cells) {
            if (i.coordinate.length !== e.axes.length || i.coordinate.some((s, l) => !Number.isInteger(s) || s < 0 || s >= e.axes[l].keys.length))
                return !1;
            a.add(kd(i.coordinate, n));
        }
        return a.size === t;
    }
    function F1(e, t, n, a = () => !0) {
        if (!q1(e))
            return { kind: "reduced", grid: e };
        let i = e, s = 0;
        for (; s < i.axes.length;) {
            if (!a(i.axes[s])) {
                s++;
                continue;
            }
            const l = new Map;
            let o = !0;
            for (const d of i.cells) {
                const u = d.coordinate.filter((_, p) => p !== s).join(",");
                if (l.has(u) && !t.isExactlyEqual(l.get(u), d.form)) {
                    o = !1;
                    break;
                }
                l.set(u, d.form);
            }
            if (o && i.axes.length > 1)
                i = { axes: i.axes.filter((d, u) => u !== s), cells: i.cells.filter(d => d.coordinate[s] === 0).map(d => ({ coordinate: d.coordinate.filter((u, _) => _ !== s), form: d.form })) };
            else {
                if (o)
                    return { kind: "constant", form: i.cells[0].form };
                s++;
            }
        }
        return i.axes.length ? n === "flag" ? { kind: "reduced", grid: i } : { kind: "reduced", grid: T1(i, t) } : { kind: "constant", form: i.cells[0].form };
    }
    function T1(e, t) {
        if (new Set(e.axes.map(d => d.parameterId)).size !== e.axes.length || e.axes.some(d => Array.from(d.keys).some((u, _) => _ > 0 && !(d.keys[_ - 1] < u))))
            return e;
        const n = yd(e.axes), a = new Array(e.cells.length);
        for (const d of e.cells)
            a[kd(d.coordinate, n)] = d.form;
        const i = d => S1(d, e.axes, n), s = (d, u) => a.flatMap((_, p) => { const g = i(p); return g[d] === 0 && (!u || g.every((c, v) => v === d || u[v][c])) ? [p] : []; }), l = e.axes.map(d => Array(d.keys.length).fill(!0));
        for (let d = 0; d < e.axes.length; d++) {
            const u = s(d), _ = n[d];
            let p = 0;
            for (let g = 1; g < e.axes[d].keys.length - 1; g++) {
                const c = g + 1;
                u.every(k => { const y = a[k + p * _]; return t.isExactlyEqual(y, a[k + g * _]) && t.isExactlyEqual(y, a[k + c * _]); }) ? l[d][g] = !1 : p = g;
            }
        }
        for (;;) {
            const d = new Array(a.length);
            for (let p = 0; p < a.length; p++)
                i(p).every((g, c) => l[c][g]) && (d[p] = a[p]);
            const u = l.map(p => [...p]);
            for (let p = 0; p < e.axes.length; p++) {
                const g = e.axes[p].keys, c = u[p], v = s(p, u), k = n[p];
                for (let y = 0; y < g.length; y++) {
                    if (c[y])
                        continue;
                    let M = y - 1, b = y + 1;
                    for (; !c[M];)
                        M--;
                    for (; !c[b];)
                        b++;
                    const E = g[M], A = g[b], j = g[y];
                    if (Math.abs(j - E) <= .001 || Math.abs(j - A) <= .001 || j - E < .0015 || A - j < .0015)
                        continue;
                    const F = (j - E) / (A - E);
                    for (const N of v) {
                        const q = d[N + M * k], P = d[N + b * k];
                        q !== void 0 && P !== void 0 && (d[N + y * k] = t.interpolate(q, P, F));
                    }
                    c[y] = !0;
                }
            }
            let _ = !1;
            for (let p = 0; p < a.length; p++)
                d[p] !== void 0 && t.isExactlyEqual(a[p], d[p]) || i(p).forEach((g, c) => { l[c][g] || (l[c][g] = !0, _ = !0); });
            if (!_)
                break;
        }
        if (l.every(d => d.every(Boolean)))
            return e;
        const o = l.map(d => { let u = 0; return d.map(_ => _ ? u++ : -1); });
        return { axes: e.axes.map((d, u) => ({ parameterId: d.parameterId, keys: d.keys.filter((_, p) => l[u][p]) })), cells: e.cells.filter(d => d.coordinate.every((u, _) => l[_][u])).map(d => ({ coordinate: d.coordinate.map((u, _) => o[_][u]), form: d.form })) };
    }
    const P1 = { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 256, items: { type: "number" } } }) }, L1 = oe({ type: { const: "native_cascade.grid" }, targetId: ge, axes: P1, compact: { type: "boolean" } }, ["type", "targetId", "axes"]);
    function $d(e) {
        if (we(e, ["type", "targetId", "axes", "compact"]), e.type !== "native_cascade.grid")
            throw new RangeError("Expected native_cascade.grid");
        const t = ke(e.targetId);
        if (e.compact !== void 0 && typeof e.compact != "boolean")
            throw new RangeError("Expected boolean compact");
        if (!Array.isArray(e.axes) || e.axes.length > 4)
            throw new RangeError("Native grid axis budget exceeded");
        const n = e.axes.map(i => {
            if (we(i, ["parameterId", "keys"]), !Array.isArray(i.keys) || !i.keys.length || i.keys.length > 256)
                throw new RangeError("Invalid native grid keys");
            return { parameterId: ke(i.parameterId), keys: i.keys.map(Ae) };
        });
        if (or(n).cellCount > 256)
            throw new RangeError("Native grid cell budget exceeded");
        return { type: "native_cascade.grid", targetId: t, axes: n, ...e.compact === void 0 ? {} : { compact: e.compact } };
    }
    function Fl(e, t) { return [e.opacity ?? 1, ...e.multiplyColor ?? [1, 1, 1, 1], ...e.screenColor ?? [0, 0, 0, 0], 0, ...t ? e.controlPoints ?? [] : [...e.origin ?? [0, 0], e.angleDegrees ?? 0, e.scale ?? 1]]; }
    function D1(e, t) { return Float32Array.from(Fl(e, t)); }
    function B1(e, t) {
        const n = $d(t);
        St(e);
        const a = e.authoring?.nativeCascade?.deformers.find(c => c.id === n.targetId);
        if (!a)
            throw new RangeError("Native deformer target not found");
        for (const c of n.axes) {
            const v = e.parameters.find(y => y.id === c.parameterId);
            if (!v || v.kind === "blend_shape")
                throw new RangeError("Native grid requires a normal parameter");
            const k = a.grid.axes.find(y => y.parameterId === c.parameterId);
            for (const y of c.keys)
                if (y < v.min || y > v.max || k && (y < k.keys[0] || y > k.keys.at(-1)))
                    throw new RangeError("Native grid key outside parameter or authored range");
        }
        const i = or(a.grid.axes), s = or(n.axes), l = Cl(a.grid), o = l.map(c => D1(c, a.type === "warp")), d = [];
        for (let c = 0; c < s.cellCount; c++) {
            let v = c;
            const k = s.axes.map(j => { const F = v % j.keys.length; return v = Math.floor(v / j.keys.length), F; }), y = Object.fromEntries(e.parameters.map(j => [j.id, j.defaultValue]));
            if (s.axes.forEach((j, F) => { y[j.parameterId] = j.keys[k[F]]; }), !ln(i, y))
                throw new RangeError("Cannot resample outside existing native grid");
            const b = sa(i, o, y);
            if (!b)
                throw new RangeError("Cannot sample native grid");
            const E = Array.from(b), A = { opacity: E[0], multiplyColor: E.slice(1, 5), screenColor: E.slice(5, 9) };
            if (a.type === "warp")
                A.controlPoints = E.slice(10);
            else {
                A.origin = E.slice(10, 12), A.angleDegrees = E[12], A.scale = E[13];
                let j = 0, F = 1;
                for (const N of i.axes) {
                    let q = 0;
                    for (; q + 1 < N.keys.length && N.keys[q + 1] <= Math.fround(y[N.parameterId]);)
                        q++;
                    j += q * F, F *= N.keys.length;
                }
                A.reflectX = l[j].reflectX ?? !1, A.reflectY = l[j].reflectY ?? !1;
            }
            d.push({ coordinate: k, form: A });
        }
        const u = a.type === "warp", _ = n.compact ? F1({ axes: s.axes, cells: d }, { isExactlyEqual: (c, v) => { const k = Fl(c, u), y = Fl(v, u); return Object.is(c.reflectX, v.reflectX) && Object.is(c.reflectY, v.reflectY) && k.length === y.length && k.every((M, b) => Object.is(M, y[b])); }, interpolate: (c, v, k) => { const y = Fl(c, u), M = Fl(v, u), b = y.map((E, A) => (1 - k) * E + k * M[A]); return { ...c, opacity: b[0], multiplyColor: b.slice(1, 5), screenColor: b.slice(5, 9), ...u ? { controlPoints: b.slice(10) } : { origin: b.slice(10, 12), angleDegrees: b[12], scale: b[13] } }; } }, d.some(c => c.form.reflectX !== d[0].form.reflectX || c.form.reflectY !== d[0].form.reflectY) ? "flag" : void 0, c => { const v = e.parameters.find(k => k.id === c.parameterId); return c.keys[0] === v.min && c.keys.at(-1) === v.max; }) : void 0, p = _ ? _.kind === "constant" ? { axes: [], cells: [{ coordinate: [], form: _.form }] } : { axes: _.grid.axes.map(c => ({ parameterId: c.parameterId, keys: Array.from(c.keys) })), cells: _.grid.cells.map(c => ({ coordinate: [...c.coordinate], form: c.form })) } : { axes: n.axes, cells: d }, g = structuredClone(e);
        return g.authoring.nativeCascade.deformers.find(c => c.id === n.targetId).grid = p, St(g), g;
    }
    const H1 = [{ type: "native_cascade.grid", schema: L1, parse: $d, apply: B1 }], Cf = ["opacity", "scale", "angleDegrees"], Nf = ["reflectX", "reflectY"], zf = { origin: 2, controlPoints: void 0, multiplyColor: 4, screenColor: 4 }, Y1 = [...Cf, ...Nf, ...Object.keys(zf)], xd = { type: "number" }, G1 = { type: "array", items: { type: "integer", minimum: 0 } }, bd = oe({ ...Object.fromEntries(Cf.map(e => [e, xd])), ...Object.fromEntries(Nf.map(e => [e, { type: "boolean" }])), ...Object.fromEntries(Object.entries(zf).map(([e, t]) => [e, { type: "array", items: xd, ...t === void 0 ? {} : { minItems: t, maxItems: t } }])) }, []), X1 = oe({ type: { const: "native_cascade.form" }, targetId: ge, coordinate: G1, form: bd, merge: { type: "boolean", default: !0 } }, ["type", "targetId", "coordinate", "form"]);
    function U1(e) {
        we(e, Y1);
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
    function Id(e) {
        if (we(e, ["type", "targetId", "coordinate", "form", "merge"]), e.type !== "native_cascade.form")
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
        return { type: "native_cascade.form", targetId: t, coordinate: n, form: U1(e.form), merge: e.merge !== !1 };
    }
    function W1(e, t) {
        const n = Id(t), a = structuredClone(e), i = a.authoring?.nativeCascade?.deformers.find(l => l.id === n.targetId);
        if (!i)
            throw new RangeError("Native deformer target not found");
        const s = i.grid.cells.find(l => l.coordinate.length === n.coordinate.length && l.coordinate.every((o, d) => o === n.coordinate[d]));
        if (!s)
            throw new RangeError("Native form coordinate must identify an existing cell");
        return s.form = n.merge ? { ...s.form, ...n.form } : n.form, St(a), a;
    }
    const K1 = [{ type: "native_cascade.form", schema: X1, parse: Id, apply: W1 }], el = { type: "number" }, Kh = e => ({ type: "array", items: el, ...e === void 0 ? {} : { minItems: e, maxItems: e } }), J1 = oe({ positions: Kh(), opacity: el, drawOrder: el, multiply: Kh(3), screen: Kh(3), intensity: el }, []), Ed = e => ({ anyOf: [{ type: "null" }, e] }), Md = { type: "array", items: oe({ parameterId: ge, points: { type: "array", items: oe({ value: el, weight: el }) } }) }, Z1 = e => oe({ parameterId: ge, keys: Kh(), neutralIndex: { type: "integer", minimum: 0 }, forms: { type: "array", items: Ed(e) }, limits: Md }, ["parameterId", "keys", "neutralIndex", "forms"]), Of = ["put", "remove", "patch_key", "set_limits"];
    function Ad(e, t) {
        const n = t ? bd : J1;
        switch (e) {
            case "put": return { binding: Z1(n) };
            case "remove": return {};
            case "patch_key": return { index: { type: "integer", minimum: 0 }, form: Ed(n) };
            case "set_limits": return { limits: Md };
        }
    }
    function tl(e, t, n) { return oe({ ...n ? { mode: { const: "morph" }, state: ge, action: { const: e } } : { type: { const: `morph.${e}` } }, target: oe({ kind: { enum: t ? ["native"] : ["mesh", "part", "glue"] }, id: ge }), bindingId: ge, ...Ad(e, t) }); }
    Of.flatMap(e => [tl(e, !1, !0), tl(e, !0, !0)]);
    function Jh(e, t) {
        const n = () => { throw new RangeError("Invalid morph field"); };
        if (Array.isArray(t.anyOf)) {
            for (const a of t.anyOf)
                try {
                    Jh(e, a);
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
                    Jh(a, t.items);
                break;
            }
            case "object": {
                const a = t.properties;
                we(e, Object.keys(a));
                for (const i of t.required)
                    Object.hasOwn(e, i) || n();
                for (const i of Object.keys(e))
                    Jh(e[i], a[i]);
            }
        }
    }
    function Q1(e) { return Jh(e, { anyOf: Of.flatMap(t => [tl(t, !1, !1), tl(t, !0, !1)]) }), structuredClone(e); }
    function Rd(e, t) {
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
    function V1(e, t) {
        const { target: n, bindingId: a } = t;
        if (!e.authoring)
            throw new RangeError("Morph authoring data required");
        let i;
        if (n.kind === "native") {
            const s = e.authoring?.nativeCascade, l = s?.deformers.find(g => g.id === n.id);
            if (!s || !l)
                throw new RangeError("Unknown native morph target");
            const o = l.blendShapes ?? [], d = o.find(g => g.id === a), u = Rd(d, t), _ = u ? { ...u, id: a } : void 0, p = d ? o.flatMap(g => g.id === a ? _ ? [_] : [] : [g]) : [...o, _];
            i = { ...e, authoring: { ...e.authoring, nativeCascade: { ...s, deformers: s.deformers.map(g => g.id === n.id ? { ...g, blendShapes: p } : g) } } };
        }
        else {
            if (!(n.kind === "mesh" ? e.meshes : n.kind === "part" ? e.authoring.parts : e.authoring.glues)?.some(p => p.id === n.id))
                throw new RangeError("Unknown object morph target");
            const l = e.authoring?.objectBlendShapes ?? [], o = l.find(p => p.id === a);
            if (o && (o.target.kind !== n.kind || o.target.id !== n.id))
                throw new RangeError("Object morph binding id collision");
            const d = Rd(o?.binding, t), u = d ? { id: a, target: { kind: n.kind, id: n.id }, binding: d } : void 0, _ = o ? l.flatMap(p => p.id === a ? u ? [u] : [] : [p]) : [...l, u];
            i = { ...e, authoring: { ...e.authoring, objectBlendShapes: _ } };
        }
        return n.kind === "native" && (i = Vc(i)), St(i), i;
    }
    const em = Of.map(e => ({ type: `morph.${e}`, schema: { ...oe({ type: { const: `morph.${e}` }, target: {}, bindingId: {}, ...Object.fromEntries(Object.keys(Ad(e, !1)).map(t => [t, {}])) }), anyOf: [tl(e, !1, !1), tl(e, !0, !1)] }, parse(t) {
            const n = Q1(t);
            if (n.type !== `morph.${e}`)
                throw new RangeError("Wrong morph action");
            return n;
        }, apply: V1 })), tm = [{ type: "object_channels.put", schema: oe({ type: { const: "object_channels.put" }, entries: { anyOf: [{ type: "array", items: { type: "object" } }, { type: "null" }] } }), parse(e) {
                if (we(e, ["type", "entries"]), e.entries !== null && !Array.isArray(e.entries))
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
                if (we(e, ["type", "shapes"]), e.shapes !== null && !Array.isArray(e.shapes))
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
                if (we(e, ["type", "nodeId", "geometry"]), typeof e.nodeId != "string" || !e.nodeId || e.geometry === void 0 || e.geometry !== null && (typeof e.geometry != "object" || Array.isArray(e.geometry)))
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
                if (we(e, ["type", "nodeId", "channels"]), typeof e.nodeId != "string" || !e.nodeId || e.channels === void 0 || e.channels !== null && (typeof e.channels != "object" || Array.isArray(e.channels)))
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
                if (we(e, ["type", "cascade"]), e.cascade !== null && (!e.cascade || typeof e.cascade != "object" || Array.isArray(e.cascade)))
                    throw new RangeError("Expected cascade");
                return structuredClone(e);
            }, apply(e, t) {
                if (t.type !== "native_cascade.put")
                    throw new RangeError("Native command");
                if (!e.authoring)
                    throw new RangeError("Native cascade needs authoring");
                const n = { ...e.authoring };
                t.cascade === null ? delete n.nativeCascade : n.nativeCascade = structuredClone(t.cascade);
                const a = Vc({ ...e, authoring: n });
                return St(a), a;
            } }], rm = oe({ id: ge, input: ge, output: ge, stiffness: { type: "number", minimum: .01, maximum: 400 }, damping: { type: "number", minimum: 0, maximum: 40 }, gain: { type: "number", minimum: -4, maximum: 4 } }), Sf = e => e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, nm = [{ type: "spring.put", schema: oe({ type: { const: "spring.put" }, spring: rm }), parse(e) { we(e, ["type", "spring"]), we(e.spring, ["id", "input", "output", "stiffness", "damping", "gain"]); const t = e.spring; return { type: "spring.put", spring: { id: ke(t.id), input: ke(t.input), output: ke(t.output), stiffness: Ae(t.stiffness), damping: Ae(t.damping), gain: Ae(t.gain) } }; }, apply(e, t) {
                if (t.type !== "spring.put")
                    throw new RangeError("Command mismatch");
                const n = Sf(e);
                return { ...e, authoring: { ...n, parameterSprings: [...(n.parameterSprings ?? []).filter(a => a.id !== t.spring.id), { ...t.spring }] } };
            } }, { type: "spring.remove", schema: oe({ type: { const: "spring.remove" }, id: ge }), parse(e) { return we(e, ["type", "id"]), { type: "spring.remove", id: ke(e.id) }; }, apply(e, t) {
                if (t.type !== "spring.remove")
                    throw new RangeError("Command mismatch");
                const n = Sf(e);
                if (!n.parameterSprings?.some(a => a.id === t.id))
                    throw new RangeError("Unknown spring");
                return { ...e, authoring: { ...n, parameterSprings: n.parameterSprings.filter(a => a.id !== t.id) } };
            } }, { type: "canvas.settings", schema: oe({ type: { const: "canvas.settings" }, width: On, height: On }), parse(e) {
                we(e, ["type", "width", "height"]);
                const t = Ae(e.width), n = Ae(e.height);
                if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1 || t > 16384 || n > 16384 || t * n > 64 * 1024 * 1024)
                    throw new RangeError("Canvas size budget");
                return { type: "canvas.settings", width: t, height: n };
            }, apply(e, t) {
                if (t.type !== "canvas.settings")
                    throw new RangeError("Command mismatch");
                return { ...e, authoring: { ...Sf(e), canvas: { width: t.width, height: t.height } } };
            } }], am = [{ type: "texture.paint", schema: oe({ type: { const: "texture.paint" }, textureId: ge, strokes: { type: "array", minItems: 1, maxItems: 64, items: oe({ x: _t, y: _t, radius: { type: "number", exclusiveMinimum: 0, maximum: 4096 }, color: { type: "array", items: { type: "integer", minimum: 0, maximum: 255 }, minItems: 4, maxItems: 4 }, tolerance: { type: "integer", minimum: 0, maximum: 255 }, opacity: { type: "number", minimum: 0, maximum: 1 }, mode: { enum: ["replace", "over", "erase", "clear", "bucket"] } }, ["x", "y", "radius", "color", "mode"]) } }), parse(e) {
                if (we(e, ["type", "textureId", "strokes"]), !Array.isArray(e.strokes) || e.strokes.length < 1 || e.strokes.length > 64)
                    throw new RangeError("Expected 1..64 paint strokes");
                return { type: "texture.paint", textureId: ke(e.textureId), strokes: e.strokes.map(t => {
                        we(t, ["x", "y", "radius", "color", "mode", "tolerance", "opacity"]);
                        const n = Ae(t.x), a = Ae(t.y), i = Ae(t.radius);
                        if (i <= 0 || i > 4096 || Math.abs(n) > 16384 || Math.abs(a) > 16384 || !Array.isArray(t.color) || t.color.length !== 4 || t.color.some(d => typeof d != "number" || !Number.isInteger(d) || d < 0 || d > 255) || !["replace", "over", "erase", "clear", "bucket"].includes(String(t.mode)))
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
                    const o = Math.max(0, Math.min(n.width, Math.ceil(l.x + l.radius)) - Math.max(0, Math.floor(l.x - l.radius))), d = Math.max(0, Math.min(n.height, Math.ceil(l.y + l.radius)) - Math.max(0, Math.floor(l.y - l.radius)));
                    return s + o * d;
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
                        const g = p * n.width + _, c = i.slice(g * 4, g * 4 + 4), v = [...s.color];
                        if (v[3] = Math.trunc(Math.fround(v[3] * Math.fround(s.opacity ?? 1))), c.every((A, j) => A === v[j]))
                            continue;
                        const k = new Uint8Array(n.width * n.height), y = new Uint32Array(k.length);
                        let M = 0, b = 0;
                        const E = A => { k[A] || (k[A] = 1, y[b++] = A); };
                        for (E(g); M < b;) {
                            const A = y[M++];
                            if (!c.every((F, N) => Math.abs(i[A * 4 + N] - F) <= (s.tolerance ?? 0)))
                                continue;
                            i.set(v, A * 4);
                            const j = A % n.width;
                            j > 0 && E(A - 1), j + 1 < n.width && E(A + 1), A >= n.width && E(A - n.width), A + n.width < k.length && E(A + n.width);
                        }
                        continue;
                    }
                    const [l, o, d, u] = s.color;
                    for (let _ = Math.max(0, Math.floor(s.y - s.radius)); _ < Math.min(n.height, Math.ceil(s.y + s.radius)); _++)
                        for (let p = Math.max(0, Math.floor(s.x - s.radius)); p < Math.min(n.width, Math.ceil(s.x + s.radius)); p++) {
                            if ((p + .5 - s.x) ** 2 + (_ + .5 - s.y) ** 2 > s.radius ** 2)
                                continue;
                            const g = (_ * n.width + p) * 4;
                            if (s.mode === "replace")
                                i.set(s.color, g);
                            else if (s.mode === "erase")
                                i[g + 3] = Math.round(i[g + 3] * (1 - u / 255));
                            else {
                                const c = u / 255, v = i[g + 3] / 255, k = c + v * (1 - c);
                                if (k > 0) {
                                    for (const [y, M] of [l, o, d].entries())
                                        i[g + y] = Math.round((M * c + i[g + y] * v * (1 - c)) / k);
                                    i[g + 3] = Math.round(k * 255);
                                }
                            }
                        }
                }
                return { ...e, textures: e.textures.map(s => s.id === n.id ? { ...n, rgba: i } : s) };
            } }];
    function im(e, t, n) {
        const a = e.authoring;
        if (!a)
            return a;
        const i = new Set(t), s = B => n.filter(ue => ue.sources.some(K => K.meshId === B)), l = new Set(a.layers.map(B => B.id)), o = new Map, d = a.layers.flatMap(B => {
            if (!B.meshId || !i.has(B.meshId))
                return [B];
            const K = s(B.meshId).map((he, me) => {
                let J = B.id;
                if (me) {
                    let _e = 1;
                    for (; l.has(`${B.id}.piece${_e}`);)
                        _e++;
                    J = `${B.id}.piece${_e}`, l.add(J);
                }
                return { ...B, id: J, meshId: he.mesh.id };
            });
            return o.set(B.id, K.map(he => he.id)), K;
        }), u = d.flatMap(B => B.meshId ? [B.meshId] : []);
        if (new Set(u).size !== u.length)
            throw new RangeError("Cannot merge distinct source-layer identities; consolidate provenance explicitly");
        const _ = B => [...new Set(B.flatMap(ue => o.get(ue) ?? [ue]))], p = a.generation ? { ...a.generation, layerIds: _(a.generation.layerIds), referenceLayerIds: _(a.generation.referenceLayerIds), refreshLayerIds: _(a.generation.refreshLayerIds), pendingClassifications: Object.fromEntries(Object.entries(a.generation.pendingClassifications).flatMap(([B, ue]) => (o.get(B) ?? [B]).map(K => [K, structuredClone(ue)]))), ...a.generation.baseline ? { baseline: { ...a.generation.baseline, appearance: a.generation.baseline.appearance.flatMap(B => i.has(B.meshId) ? s(B.meshId).map(ue => ({ ...B, meshId: ue.mesh.id })) : [B]) } } : {} } : void 0, g = a.nativeCascade ? structuredClone(a.nativeCascade) : void 0;
        if (g) {
            const B = g.bindings.filter(ue => !i.has(ue.meshId));
            for (const ue of n) {
                const K = [...new Set(ue.sources.map(me => me.meshId))], he = K.map(me => g.bindings.find(J => J.meshId === me));
                if (he.some(Boolean)) {
                    if (he.some(me => !me) || new Set(he.map(me => me.parentId)).size !== 1)
                        throw new RangeError("Cannot merge different native coordinate spaces");
                    B.push({ meshId: ue.mesh.id, parentId: he[0].parentId });
                }
            }
            g.bindings = B, g.renderGroups && (g.renderGroups = g.renderGroups.map(ue => { const K = ue.flatMap(he => i.has(he.id) ? s(he.id).map(me => ({ ...he, id: me.mesh.id })) : [he]); return K.filter((he, me) => K.findIndex(J => J.type === he.type && J.id === he.id) === me); }));
        }
        const c = a.regeneration ? { ...a.regeneration, issues: [...a.regeneration.issues ?? [], ...t.map(B => ({ kind: "ASSOCIATION_KEPT", target: B, field: "meshes" }))] } : void 0, v = (a.vertexGroups ?? []).filter(B => !i.has(B.meshId));
        for (const B of n) {
            const ue = (a.vertexGroups ?? []).filter(K => B.sources.some(he => he.meshId === K.meshId));
            for (const K of new Set(ue.map(he => JSON.stringify([he.name, he.kind])))) {
                const he = ue.filter(J => JSON.stringify([J.name, J.kind]) === K), me = he[0];
                v.push({ ...me, meshId: B.mesh.id, weights: B.sources.map(J => he.find(_e => _e.meshId === J.meshId)?.weights[J.index] ?? 0) });
            }
        }
        const k = (a.appearanceForms ?? []).filter(B => !i.has(B.meshId));
        for (const B of n) {
            const ue = (a.appearanceForms ?? []).filter(K => B.sources.some(he => he.meshId === K.meshId));
            if (ue.length) {
                if (new Set(ue.map(({ meshId: K, ...he }) => JSON.stringify(he))).size > 1 || new Set(B.sources.map(K => K.meshId)).size !== ue.length)
                    throw new RangeError("Incompatible animated appearance");
                k.push({ ...ue[0], meshId: B.mesh.id });
            }
        }
        const y = (a.masks ?? []).flatMap(B => {
            const ue = i.has(B.meshId) ? s(B.meshId).map(he => he.mesh.id) : [B.meshId], K = [...new Set(B.maskedBy.flatMap(he => i.has(he) ? s(he).map(me => me.mesh.id) : [he]))];
            return ue.map(he => {
                if (K.includes(he))
                    throw new RangeError("Merge would internalize mask");
                return { ...B, meshId: he, maskedBy: K };
            });
        }), M = Array.from(new Map(y.map(B => [B.meshId, B])).values());
        for (const B of y)
            if (JSON.stringify(M.find(ue => ue.meshId === B.meshId)) !== JSON.stringify(B))
                throw new RangeError("Incompatible merged masks");
        const b = (a.objectChannelOverrides ?? []).filter(B => B.target.kind !== "mesh" || !i.has(B.target.id));
        for (const B of n) {
            const ue = (a.objectChannelOverrides ?? []).filter(K => K.target.kind === "mesh" && B.sources.some(he => he.meshId === K.target.id));
            if (ue.length) {
                if (new Set(ue.map(K => JSON.stringify(K.channels))).size > 1)
                    throw new RangeError("Incompatible channel overrides");
                b.push({ target: { kind: "mesh", id: B.mesh.id }, channels: structuredClone(ue[0].channels) });
            }
        }
        const E = (a.objectBlendShapes ?? []).filter(B => B.target.kind !== "mesh" || !i.has(B.target.id));
        for (const B of n) {
            const ue = (a.objectBlendShapes ?? []).filter(he => he.target.kind === "mesh" && B.sources.some(me => me.meshId === he.target.id)), K = new Map;
            for (const he of ue) {
                const { forms: me, ...J } = he.binding, _e = JSON.stringify(J);
                K.set(_e, [...K.get(_e) ?? [], he]);
            }
            for (const he of K.values()) {
                const me = he[0], J = me.binding.forms.map((ae, W) => {
                    const Re = he.map(De => De.binding.forms[W]);
                    if (Re.every(De => De === null))
                        return null;
                    const qe = Re.filter(De => De !== null).map(De => { const { positions: mt, ...Nt } = De; return Nt; });
                    if (new Set(qe.map(De => JSON.stringify(De))).size > 1)
                        throw new RangeError("Incompatible morph channels");
                    return { ...qe[0], positions: B.sources.flatMap(De => { const mt = he.find($t => $t.target.id === De.meshId), Nt = mt?.binding.forms[W], Lt = e.meshes.find($t => $t.id === De.meshId); return [Nt?.positions?.[De.index * 2] ?? Lt.forms[0][De.index * 2], Nt?.positions?.[De.index * 2 + 1] ?? Lt.forms[0][De.index * 2 + 1]]; }) };
                }), _e = n.length === 1 ? me.id : `${me.id}.piece${n.indexOf(B)}`;
                E.push({ ...me, id: _e, target: { kind: "mesh", id: B.mesh.id }, binding: { ...me.binding, forms: J } });
            }
        }
        const A = (a.appearances ?? []).filter(B => !i.has(B.meshId));
        for (const B of n) {
            const ue = [...new Set(B.sources.map(K => K.meshId))].flatMap(K => a.appearances?.filter(he => he.meshId === K) ?? []);
            if (ue.length) {
                const K = ue.map(({ meshId: he, ...me }) => JSON.stringify(me));
                if (new Set(K).size > 1)
                    throw new RangeError("Incompatible appearance dependencies");
                A.push({ ...ue[0], meshId: B.mesh.id });
            }
        }
        const j = (a.skins ?? []).filter(B => !i.has(B.meshId));
        for (const B of n) {
            const ue = B.sources.map(he => a.skins?.find(me => me.meshId === he.meshId)), K = ue.filter(Boolean);
            if (K.length) {
                if (K.length !== ue.length || new Set(K.map(he => he.mode ?? "joint-angle")).size > 1)
                    throw new RangeError("Incompatible skin modes");
                j.push({ meshId: B.mesh.id, mode: K[0].mode, vertices: B.sources.map((he, me) => structuredClone(ue[me].vertices[he.index])) });
            }
        }
        const F = a.bones.map(B => ({ ...B, drawableIds: [...new Set(B.drawableIds.flatMap(ue => i.has(ue) ? s(ue).map(K => K.mesh.id) : [ue]))] })), N = a.warps?.map(B => ({ ...B, meshIds: [...new Set(B.meshIds.flatMap(ue => i.has(ue) ? s(ue).map(K => K.mesh.id) : [ue]))] })), q = new Map, P = new Set([...a.warps ?? [], ...a.glues ?? [], ...a.swings ?? []].map(B => B.id)), ne = (a.glues ?? []).flatMap(B => {
            if (!i.has(B.meshA) && !i.has(B.meshB))
                return [B];
            const ue = (J, _e) => i.has(J) ? n.flatMap(ae => ae.sources.flatMap((W, Re) => W.meshId === J && W.index === _e ? [{ meshId: ae.mesh.id, index: Re }] : [])) : [{ meshId: J, index: _e }], K = new Map, he = (J, _e) => { const ae = ue(J, _e); return ae.filter(W => W.meshId === J).slice(0, 1).length ? ae.filter(W => W.meshId === J).slice(0, 1) : ae.slice(0, 1); };
            for (const J of B.pairs)
                for (const _e of he(B.meshA, J.a))
                    for (const ae of he(B.meshB, J.b)) {
                        if (_e.meshId === ae.meshId)
                            throw new RangeError("Merge would internalize glue; detach it explicitly");
                        const W = JSON.stringify([_e.meshId, ae.meshId]), Re = K.get(W) ?? { meshA: _e.meshId, meshB: ae.meshId, pairs: [] };
                        Re.pairs.push({ ...J, a: _e.index, b: ae.index }), K.set(W, Re);
                    }
            if (!K.size)
                throw new RangeError("Topology would empty glue; detach it explicitly");
            const me = [...K.values()].map((J, _e) => {
                let ae = B.id;
                if (_e) {
                    let W = 1;
                    for (; P.has(`${B.id}.piece${W}`);)
                        W++;
                    ae = `${B.id}.piece${W}`, P.add(ae);
                }
                return { ...B, ...J, id: ae };
            });
            return q.set(B.id, me.map(J => J.id)), me;
        });
        return { ...a, layers: d, ...p ? { generation: p } : {}, ...g ? { nativeCascade: g } : {}, ...c ? { regeneration: c } : {}, ...a.vertexGroups ? { vertexGroups: v } : {}, ...a.appearanceForms ? { appearanceForms: k } : {}, ...a.masks ? { masks: M } : {}, ...a.objectChannelOverrides ? { objectChannelOverrides: b } : {}, ...a.objectBlendShapes ? { objectBlendShapes: E.flatMap(B => {
                    if (B.target.kind !== "glue" || !q.has(B.target.id))
                        return [B];
                    const ue = new Set(E.map(K => K.id));
                    return q.get(B.target.id).map((K, he) => {
                        let me = B.id;
                        if (he) {
                            let J = 1;
                            for (; ue.has(`${B.id}.piece${J}`);)
                                J++;
                            me = `${B.id}.piece${J}`, ue.add(me);
                        }
                        return { ...structuredClone(B), id: me, target: { kind: "glue", id: K } };
                    });
                }) } : {}, bones: F, ...a.appearances ? { appearances: A } : {}, ...a.skins ? { skins: j } : {}, ...a.warps ? { warps: N } : {}, ...a.glues ? { glues: ne } : {} };
    }
    function sm(e, t) {
        const n = t.type === "mesh.object.split" ? [t.meshId] : t.meshIds;
        if (!n.length || new Set(n).size !== n.length || !t.newMeshId.trim() || [...e.meshes, ...e.rotations, ...e.authoring?.parts ?? [], ...e.authoring?.layers ?? [], ...e.authoring?.nativeCascade?.deformers ?? []].some(p => p.id === t.newMeshId))
            throw new RangeError("Invalid or duplicate mesh identity");
        const a = n.map(p => {
            const g = e.meshes.find(c => c.id === p);
            if (!g)
                throw new RangeError("Missing mesh");
            return g;
        }), i = a[0], s = new Map;
        function l(p, g, c) { const v = [...new Set(g.flatMap(y => Array.from(p.indices.slice(y * 3, y * 3 + 3))))].sort((y, M) => y - M); s.set(c, v.map(y => ({ meshId: p.id, index: y }))); const k = new Map(v.map((y, M) => [y, M])); return { ...p, id: c, forms: p.forms.map(y => Float32Array.from(v.flatMap(M => [y[M * 2], y[M * 2 + 1]]))), indices: Uint16Array.from(g.flatMap(y => Array.from(p.indices.slice(y * 3, y * 3 + 3), M => k.get(M)))), ...p.uvs ? { uvs: Float32Array.from(v.flatMap(y => [p.uvs[y * 2], p.uvs[y * 2 + 1]])) } : {} }; }
        let o;
        if (t.type === "mesh.object.split") {
            const p = i.indices.length / 3;
            if (!t.triangles.length || t.triangles.length >= p || new Set(t.triangles).size !== t.triangles.length || t.triangles.some(g => !Number.isInteger(g) || g < 0 || g >= p))
                throw new RangeError("Select a proper nonempty face subset");
            o = [l(i, Array.from({ length: p }, (g, c) => c).filter(g => !t.triangles.includes(g)), i.id), l(i, t.triangles, t.newMeshId)];
        }
        else {
            if (a.length < 2 || a.some(c => c.parentId !== i.parentId || c.textureId !== i.textureId || !!c.uvs != !!i.uvs || JSON.stringify(c.grid) !== JSON.stringify(i.grid) || c.forms.length !== i.forms.length))
                throw new RangeError("Merge needs compatible parent, texture and keyform grids");
            let p = 0;
            const g = [];
            for (const c of a)
                g.push(...Array.from(c.indices, v => v + p)), p += c.forms[0].length / 2;
            if (p > 65536)
                throw new RangeError("Merged vertex budget");
            o = [{ ...i, id: t.newMeshId, forms: i.forms.map((c, v) => Float32Array.from(a.flatMap(k => Array.from(k.forms[v])))), indices: Uint16Array.from(g), ...i.uvs ? { uvs: Float32Array.from(a.flatMap(c => Array.from(c.uvs))) } : {} }];
        }
        t.type === "mesh.object.merge" && s.set(t.newMeshId, a.flatMap(p => Array.from({ length: p.forms[0].length / 2 }, (g, c) => ({ meshId: p.id, index: c }))));
        const d = im(e, n, o.map(p => ({ mesh: p, sources: s.get(p.id) }))), u = e.deformPaths?.flatMap(p => {
            if (!n.includes(p.drawableId))
                return [p];
            const g = o.flatMap(c => { const v = s.get(c.id), k = p.points.map(y => { const M = b => v.findIndex(E => E.meshId === p.drawableId && E.index === b); return { ...y, a: M(y.a), b: M(y.b), c: M(y.c) }; }); return k.every(y => y.a >= 0 && y.b >= 0 && y.c >= 0) ? [{ ...p, id: c.id === p.drawableId ? p.id : `${p.id}.${c.id}`, drawableId: c.id, points: k }] : []; });
            if (!g.length)
                throw new RangeError("Deform path crosses split pieces; split the path explicitly before topology");
            return g;
        }), _ = { ...e, ...d ? { authoring: d } : {}, ...u ? { deformPaths: u } : {}, meshes: e.meshes.flatMap(p => p.id === n[0] ? o : n.includes(p.id) ? [] : [p]) };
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
        const d = [];
        let u = 0;
        for (let _ = 0; _ < l.indices.length; _ += 3) {
            const p = Array.from(l.indices.subarray(_, _ + 3));
            let g = !1;
            for (let c = 0; c < 3; c++) {
                const v = p[c], k = p[(c + 1) % 3], y = p[(c + 2) % 3];
                if (v === n && k === a || v === a && k === n) {
                    if (new Set(p).size !== 3)
                        throw new RangeError("Cannot split degenerate triangle");
                    d.push(v, o, y, o, k, y), u++, g = !0;
                    break;
                }
            }
            g || d.push(...p);
        }
        if (!u)
            throw new RangeError("Vertices do not form a triangle edge");
        if (u > 2)
            throw new RangeError("Cannot split non-manifold edge");
        return hf(e, t, [...Array.from({ length: o }, (_, p) => ({ kind: "FromOld", index: p })), { kind: "LerpOf", a: n, b: a, t: i }], d);
    }
    function om(e, t, n, a, i = .5, s = "constant") {
        St(e);
        const l = e.authoring?.glues?.find(v => v.id === t);
        if (!l || l.meshA === l.meshB)
            throw new RangeError("Missing or same-mesh seam");
        if (!Number.isInteger(n) || !Number.isInteger(a) || n === a)
            throw new RangeError("Invalid seam pair indices");
        const o = l.pairs[n], d = l.pairs[a];
        if (!o || !d || o.a === d.a || o.b === d.b)
            throw new RangeError("Invalid seam endpoints");
        if (l.pairs.length >= 4096)
            throw new RangeError("Seam pair budget exceeded");
        if (!["constant", "interpolate-authored", "exact"].includes(s))
            throw new RangeError("Unsupported seam weight policy");
        if (s === "constant" && (o.weightA !== d.weightA || o.weightB !== d.weightB))
            throw new RangeError("Unsupported nonlinear seam weight mix");
        if (s === "exact") {
            const v = e.meshes.find(M => M.id === l.meshA), k = e.meshes.find(M => M.id === l.meshB), y = e.authoring;
            if (v.parentId !== k.parentId || JSON.stringify(v.grid) !== JSON.stringify(k.grid) || y?.nativeCascade || y?.skins?.length || y?.bones?.length || y?.warps?.length || y?.objectBlendShapes?.some(M => M.target.kind === "mesh") || y?.objectChannelOverrides?.some(M => M.target.kind === "mesh") || y?.glues?.some(M => M.id !== l.id && [M.meshA, M.meshB].some(b => b === v.id || b === k.id)))
                throw new RangeError("Exact seam requires a shared affine pipeline and unmodified matching grids");
            for (let M = 0; M < v.forms.length; M++)
                for (let b = 0; b < 2; b++)
                    if (k.forms[M][o.b * 2 + b] - v.forms[M][o.a * 2 + b] !== k.forms[M][d.b * 2 + b] - v.forms[M][d.a * 2 + b])
                        throw new RangeError("Exact seam requires equal endpoint displacement in every form");
        }
        const u = e.meshes.find(v => v.id === l.meshA).forms[0].length / 2, _ = e.meshes.find(v => v.id === l.meshB).forms[0].length / 2, p = qf(e, l.meshA, o.a, d.a, i, "preserve"), g = qf(p, l.meshB, o.b, d.b, i, "preserve"), c = { ...g, authoring: { ...g.authoring, glues: g.authoring.glues.map(v => v.id === t ? { ...v, pairs: [...v.pairs, { a: u, b: _, weightA: o.weightA + (d.weightA - o.weightA) * i, weightB: o.weightB + (d.weightB - o.weightB) * i }] } : v) } };
        return St(c), c;
    }
    function lm(e, t, n, a, i = "identical", s) {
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
        const d = new Set(n), u = a === "last" ? n.at(-1) : n[0];
        if (s !== "remap") {
            for (const b of e.authoring?.glues ?? [])
                for (const E of b.pairs)
                    if (b.meshA === t && d.has(E.a) || b.meshB === t && d.has(E.b))
                        throw new RangeError("Cannot merge vertices participating in a glue pair");
        }
        const _ = Array.from({ length: o }, (b, E) => E).filter(b => !d.has(b));
        if (_.push(u), _.length < 3)
            throw new RangeError("Must retain at least three vertices");
        const p = [];
        for (let b = 0; b < l.indices.length; b += 3) {
            const E = Array.from(l.indices.slice(b, b + 3), A => d.has(A) ? u : A);
            new Set(E).size === 3 && p.push(...E);
        }
        if (!p.length)
            throw new RangeError("Must retain at least one triangle");
        let g = e.authoring?.skins;
        const c = e.authoring?.skins?.find(b => b.meshId === t);
        if (a === "center" && c) {
            const b = A => JSON.stringify([...c.vertices[A]].sort((j, F) => j.boneId.localeCompare(F.boneId))), E = b(n[0]);
            if (n.some(A => b(A) !== E)) {
                if (i === "identical")
                    throw new RangeError("Center merge requires identical skin influences");
                if (c.mode === "joint-angle") {
                    if (i !== "average_joint_pair")
                        throw new RangeError("Joint-angle averaging requires explicit pair policy");
                    const N = c.vertices[n[0]].map(P => P.boneId).sort();
                    if (N.length !== 2 || n.some(P => JSON.stringify(c.vertices[P].map(ne => ne.boneId).sort()) !== JSON.stringify(N)))
                        throw new RangeError("Joint-angle averaging requires the same parent-child pair");
                    const q = e.authoring.bones;
                    if (!N.some((P, ne) => q.find(B => B.id === P)?.parentId === N[1 - ne]))
                        throw new RangeError("Joint-angle pair must be parent-child");
                }
                else if (i === "average_joint_pair")
                    throw new RangeError("Joint pair policy requires joint-angle skin");
                if (n.some(N => !c.vertices[N].length))
                    throw new RangeError("Cannot average identity and bone skin");
                const A = new Map;
                for (const N of [...n].sort((q, P) => q - P))
                    for (const q of c.vertices[N])
                        A.set(q.boneId, (A.get(q.boneId) ?? 0) + q.weight / n.length);
                if (A.size > 4)
                    throw new RangeError("Averaged skin exceeds four influences");
                const j = [...A.values()].reduce((N, q) => N + q, 0), F = [...A].sort(([N], [q]) => N.localeCompare(q)).map(([N, q]) => ({ boneId: N, weight: q / j }));
                c.mode === "joint-angle" && F.length === 2 && e.authoring.bones.find(N => N.id === F[0].boneId)?.parentId === F[1].boneId && F.reverse(), g = g.map(N => N !== c ? N : { ...N, vertices: _.map((q, P) => P === _.length - 1 ? F : N.vertices[q]) });
            }
        }
        const v = _.map((b, E) => a === "center" && E === _.length - 1 ? { kind: "AverageOf", indices: [...n] } : { kind: "FromOld", index: b }), k = Array.from({ length: o }, (b, E) => d.has(E) ? [_.length - 1] : [_.indexOf(E)]), y = p.map(b => _.indexOf(b)), M = Sh(e, t, v, y, k, g !== e.authoring?.skins ? g : void 0);
        return St(M), M;
    }
    function hm(e, t, n, a, i = "reject") {
        St(e);
        const s = e.meshes.find(c => c.id === t);
        if (!s)
            throw new RangeError("Missing mesh");
        const l = s.forms[0].length / 2, o = () => new RangeError("Vertices must be a nonempty unique dense integer selection");
        if (!Array.isArray(n) || !n.length || n.length > l || Object.keys(n).length !== n.length)
            throw o();
        const d = new Set;
        for (let c = 0; c < n.length; c++) {
            const v = n[c];
            if (!Object.prototype.hasOwnProperty.call(n, c) || !Number.isInteger(v) || v < 0 || v >= l || d.has(v))
                throw o();
            d.add(v);
        }
        const u = Array.from({ length: l }, (c, v) => v).filter(c => !d.has(c)), _ = new Int32Array(l).fill(-1);
        u.forEach((c, v) => { _[c] = v; });
        const p = [];
        for (let c = 0; c < s.indices.length; c += 3) {
            const v = Array.from(s.indices.slice(c, c + 3), k => _[k]);
            v.every(k => k >= 0) && p.push(...v);
        }
        const g = Sh(e, t, u.map(c => ({ kind: "FromOld", index: c })), p, void 0, void 0, a, i);
        return St(g), g;
    }
    function um(e, t, n, a) {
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
        const l = [...n].sort((p, g) => p - g), o = s + l.length;
        if (o > 65536 || o * 2 * i.forms.length > 16e6)
            throw new RangeError("Topology vertex/form budget");
        const d = new Map(l.map((p, g) => [p, s + g])), u = Array.from(i.indices);
        for (let p = 0; p < i.indices.length; p += 3) {
            const g = Array.from(i.indices.subarray(p, p + 3));
            g.every(c => d.has(c)) && u.push(...g.map(c => d.get(c)));
        }
        let _ = hf(e, t, [...Array.from({ length: s }, (p, g) => g), ...l].map(p => ({ kind: "FromOld", index: p })), u);
        return a === "keep-welded" && (_ = uf(_, t, Array.from({ length: s }, (p, g) => d.has(g) ? [g, d.get(g)] : [g]))), St(_), _;
    }
    function fm(e, t, n, a) {
        const i = or(e.axes.filter(l => l.parameterId !== n).map(l => ({ parameterId: l.parameterId, keys: Array.from(l.keys) }))), s = [];
        for (let l = 0; l < i.cellCount; l++) {
            let o = l;
            const d = { [n]: a };
            for (const p of i.axes)
                d[p.parameterId] = p.keys[o % p.keys.length], o = Math.floor(o / p.keys.length);
            const u = ln(e, d);
            if (!u)
                throw new RangeError("Default outside mesh axis coverage; cannot bake invisible keyform");
            const _ = new Float32Array(t[0].length);
            for (let p = 0; p < _.length; p++) {
                let g = Math.fround(0);
                for (const c of u)
                    g = Math.fround(g + Math.fround(t[c.linearIndex][p] * c.weight));
                _[p] = g;
            }
            s.push(_);
        }
        return { grid: i, forms: s };
    }
    function jd(e, t, n, a, i, s) {
        const l = or(e), o = or(e.filter(u => u.parameterId !== n)), d = [];
        for (let u = 0; u < o.cellCount; u++) {
            let _ = u;
            const p = { [n]: a };
            for (const v of o.axes)
                p[v.parameterId] = v.keys[_ % v.keys.length], _ = Math.floor(_ / v.keys.length);
            const g = ln(l, p);
            if (!g)
                throw new RangeError("Default outside appearance axis coverage; cannot bake invisible keyform");
            const c = new Array(i(t[0]).length).fill(0);
            for (const v of g) {
                const k = i(t[v.linearIndex]);
                for (let y = 0; y < c.length; y++)
                    c[y] = c[y] + k[y] * v.weight;
            }
            d.push(s(c));
        }
        return { axes: e.filter(u => u.parameterId !== n), forms: d };
    }
    const Zh = (e, t) => [e[t], e[t + 1], e[t + 2]];
    function cm(e, t, n, a) { return jd(e, t, n, a, i => [i.opacity, i.drawOrder, ...i.multiply, ...i.screen], i => ({ opacity: i[0], drawOrder: i[1], multiply: Zh(i, 2), screen: Zh(i, 5) })); }
    function dm(e, t, n, a) { return jd(e, t, n, a, i => [i.opacity, ...i.multiply ?? [1, 1, 1], ...i.screen ?? [0, 0, 0]], i => ({ opacity: i[0], multiply: Zh(i, 1), screen: Zh(i, 4) })); }
    function Cd(e, t, n) {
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
        const o = i ? { ...i, ...i.appearanceForms ? { appearanceForms: i.appearanceForms.map(_ => _.axes.some(p => p.parameterId === t) ? { ..._, ...cm(_.axes, _.forms, t, a.defaultValue) } : _) } : {}, ...i.partForms ? { partForms: i.partForms.map(_ => _.axes.some(p => p.parameterId === t) ? { ..._, ...dm(_.axes, _.forms, t, a.defaultValue) } : _) } : {} } : void 0, d = e.rotations.map(_ => _.angleParameterId !== t ? _ : { ..._, angleParameterId: null, degreesPerUnit: 0, transform: { ..._.transform, angleDegrees: Math.fround(_.transform.angleDegrees + Math.fround(Math.fround(a.defaultValue) * _.degreesPerUnit)) } }), u = { ...e, rotations: d, ...o ? { authoring: o } : {}, parameters: e.parameters.filter(_ => _.id !== t), meshes: e.meshes.map(_ => _.grid.axes.some(p => p.parameterId === t) ? { ..._, ...fm(_.grid, _.forms, t, a.defaultValue) } : _) };
        return St(u), u;
    }
    const Tl = e => Math.max(0, Math.min(1, e));
    function _m(e, t) {
        for (const c of ["value", "start", "end"])
            if (t[c] !== void 0 && (typeof t[c] != "number" || !Number.isFinite(t[c])))
                throw new RangeError("Invalid rule number");
        for (const c of ["from", "to", "rect"])
            if (t[c] !== void 0 && (!Array.isArray(t[c]) || t[c].some(v => typeof v != "number" || !Number.isFinite(v))))
                throw new RangeError("Invalid rule vector");
        if (t.space !== void 0 && !["first-form-local", "default-pose-local", "default-pose-canvas"].includes(t.space))
            throw new RangeError("Unsupported vertex group coordinate space");
        const n = e.meshes.find(c => c.id === t.meshId);
        if (!n)
            throw new RangeError("Missing mesh");
        if (typeof t.name != "string" || !t.name.trim() || t.name.length > 256)
            throw new RangeError("Invalid group name");
        const a = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, i = a.vertexGroups?.find(c => c.meshId === t.meshId && c.name === t.name), s = t.kind ?? i?.kind ?? "pin", l = t.mode ?? "replace";
        if (!Cc.includes(s) || !["replace", "max", "min", "add", "subtract"].includes(l))
            throw new RangeError("Invalid group kind/mode");
        const o = c => {
            if (!Number.isFinite(c))
                throw new RangeError("Non-finite rule number");
            return c;
        }, d = Object.fromEntries(e.parameters.map(c => [c.id, c.defaultValue]));
        let u = t.space === "default-pose-local" && (t.rule === "gradient" || t.rule === "region") ? sa(n.grid, n.forms, d) : n.forms[0];
        if (!u)
            throw new RangeError("Default pose outside mesh axis coverage");
        if (t.space === "default-pose-canvas" && (t.rule === "gradient" || t.rule === "region")) {
            if (!e.authoring)
                throw new RangeError("Canvas coordinate rules require explicit authoring canvas dimensions");
            const c = Ha(e, {}).find(y => y.id === n.id);
            if (!c)
                throw new RangeError("Default pose outside mesh axis coverage");
            const { width: v, height: k } = e.authoring.canvas;
            if (u = Float32Array.from(c.positions, (y, M) => M % 2 ? (1 - y) * k / 2 : (y + 1) * v / 2), u.some(y => !Number.isFinite(y)))
                throw new RangeError("Canvas coordinate overflow");
        }
        const _ = Tl(o(t.value ?? 1)), p = new Array(u.length / 2).fill(0), g = new Set;
        switch (t.rule) {
            case "fill":
                p.fill(_);
                break;
            case "outline": {
                const c = new Map;
                for (let v = 0; v < n.indices.length; v += 3)
                    for (let k = 0; k < 3; k++) {
                        const y = n.indices[v + k], M = n.indices[v + (k + 1) % 3], b = `${Math.min(y, M)}:${Math.max(y, M)}`, E = c.get(b);
                        E ? E.count++ : c.set(b, { a: y, b: M, count: 1 });
                    }
                for (const v of c.values())
                    v.count === 1 && (p[v.a] = _, p[v.b] = _, g.add(v.a), g.add(v.b));
                break;
            }
            case "gradient": {
                if (!t.from || !t.to || t.from.length !== 2 || t.to.length !== 2)
                    throw new RangeError("Gradient requires from/to");
                [...t.from, ...t.to].forEach(o);
                const c = t.to[0] - t.from[0], v = t.to[1] - t.from[1], k = o(c * c + v * v);
                if (k <= 1e-10)
                    throw new RangeError("Gradient from/to must differ");
                const y = Tl(o(t.start ?? 0)), M = Tl(o(t.end ?? 1));
                for (let b = 0; b < p.length; b++) {
                    const E = Tl(((u[b * 2] - t.from[0]) * c + (u[b * 2 + 1] - t.from[1]) * v) / k);
                    p[b] = y + (M - y) * E;
                }
                break;
            }
            case "region": {
                if (!t.rect || t.rect.length !== 4)
                    throw new RangeError("Region requires rect");
                t.rect.forEach(o);
                const [c, v, k, y] = t.rect;
                for (let M = 0; M < p.length; M++) {
                    const b = u[M * 2], E = u[M * 2 + 1];
                    b >= Math.min(c, k) && b <= Math.max(c, k) && E >= Math.min(v, y) && E <= Math.max(v, y) && (p[M] = _, g.add(M));
                }
                break;
            }
            default: throw new RangeError("Unsupported vertex group rule (glue is not ported)");
        }
        for (let c = 0; c < p.length; c++) {
            const v = i?.weights[c] ?? 0, k = (t.rule === "outline" || t.rule === "region") && !g.has(c) ? v : p[c];
            p[c] = Tl(l === "max" ? Math.max(v, k) : l === "min" ? Math.min(v, k) : l === "add" ? v + k : l === "subtract" ? v - k : k);
        }
        return { ...e, authoring: { ...a, vertexGroups: [...a.vertexGroups?.filter(c => c.meshId !== t.meshId || c.name !== t.name) ?? [], { meshId: t.meshId, name: t.name, kind: s, weights: p }] } };
    }
    function pm(e, t, n, a) {
        const i = e.meshes.find(u => u.id === t), s = Object.fromEntries(e.parameters.map(u => [u.id, u.defaultValue])), l = ln(i.grid, s)?.find(u => u.linearIndex === n)?.weight ?? 0;
        let o = 0;
        for (const u of e.authoring?.objectBlendShapes ?? []) {
            if (u.target.kind !== "mesh" || u.target.id !== t)
                continue;
            const _ = u.binding;
            for (const p of mf(_, a[_.parameterId], a))
                _.forms[p.index]?.positions !== void 0 && (o += p.weight);
        }
        const d = 1 - l * o;
        if (!Number.isFinite(d) || Math.abs(d) < 1e-7)
            throw new RangeError("Morph reference inverse is singular; edit morph form or another key");
        return d;
    }
    function mm(e, t, n, a, i) {
        const s = e.authoring?.glues ?? [];
        if (!s.some(p => p.meshA === n || p.meshB === n))
            return null;
        const l = new Map(e.meshes.map(p => [p.id, new Float64Array(p.forms[0].length / 2)]));
        l.get(n)[a] = 1;
        for (const p of s) {
            const g = l.get(p.meshA), c = l.get(p.meshB);
            for (const v of p.pairs) {
                const k = g[v.a], y = c[v.b], M = v.weightA * yf(e, p.id, t), b = v.weightB * yf(e, p.id, t);
                g[v.a] = k + (y - k) * M, c[v.b] = y + (k - y) * b;
            }
        }
        const o = l.get(n)[a];
        if (!Number.isFinite(o) || Math.abs(o) < 1e-8)
            throw new RangeError("Glue target is singular for selected vertex; edit coupled vertices");
        const d = Ha(e, t).find(p => p.id === n).positions, u = { ...e, authoring: { ...e.authoring, glues: [], objectChannelOverrides: e.authoring?.objectChannelOverrides?.filter(p => p.target.kind !== "glue"), objectBlendShapes: e.authoring?.objectBlendShapes?.filter(p => p.target.kind !== "glue") } }, _ = Ha(u, t).find(p => p.id === n).positions;
        return { document: u, target: [_[a * 2] + (i[0] - d[a * 2]) / o, _[a * 2 + 1] + (i[1] - d[a * 2 + 1]) / o], gain: o };
    }
    function Nd(e, t, n, a, i, s = "drag") {
        St(e);
        const l = e.meshes.find(j => j.id === n);
        if (!l)
            throw new RangeError("Missing mesh");
        if (!Number.isInteger(a) || a < 0 || a >= l.forms[0].length / 2 || !i.every(Number.isFinite))
            throw new RangeError("Invalid vertex/target");
        const o = {};
        for (const j of e.parameters)
            o[j.id] = Math.min(j.max, Math.max(j.min, t[j.id] ?? j.defaultValue));
        const d = ln(l.grid, o);
        if (!d || d.length !== 1 || d[0].weight !== 1)
            throw new RangeError("Select an exact keyform before editing");
        const u = e.authoring;
        if (u?.nativeCascade?.bindings.some(j => j.meshId === n) && u.skeletonEnabled !== !1 && (u.skins?.some(j => j.meshId === n) || u.bones.some(j => j.drawableIds.includes(n))))
            return vd(e, t, n, [{ vertex: a, target: i }], s);
        const _ = mm(e, o, n, a, i);
        if (_) {
            const F = { ...Nd(_.document, t, n, a, _.target, s), authoring: e.authoring }, N = Ha(F, o).find(P => P.id === n).positions, q = Math.hypot(N[a * 2] - i[0], N[a * 2 + 1] - i[1]);
            if (!Number.isFinite(q) || q > 1e-4 * Math.max(1, Math.abs(i[0]), Math.abs(i[1])))
                throw new RangeError("Glue inverse residual exceeded tolerance");
            return St(F), F;
        }
        if (e.authoring?.warps?.some(j => j.meshIds.includes(n)))
            throw new RangeError("Legacy warp inverse editing unsupported; edit local form");
        const p = d[0].linearIndex, g = l.forms[p], c = pm(e, n, p, o), v = Jo(e, { kind: "mesh", id: n }, o).positions, k = [g[a * 2] + (v?.[a * 2] ?? 0), g[a * 2 + 1] + (v?.[a * 2 + 1] ?? 0)], y = vp(e, o, n, i, k, s === "uncapped");
        let M;
        if (y) {
            if (!y.converged || !y.local.every(Number.isFinite))
                throw new RangeError("Native inverse did not converge; edit local form");
            M = y.local;
        }
        else {
            const j = Ha(e, t).find(N => N.id === n);
            if (!j)
                throw new RangeError("Hidden mesh");
            const F = j.vertexTransforms[a];
            if (Math.max(...F.slice(0, 4).map(Math.abs)) < 1e-8)
                throw new RangeError("Singular skin transform");
            M = gs(ff(F), ...i);
        }
        const b = l.forms.slice(), E = Float32Array.from(b[p]);
        E[a * 2] = g[a * 2] + (M[0] - k[0]) / c, E[a * 2 + 1] = g[a * 2 + 1] + (M[1] - k[1]) / c, b[p] = E;
        const A = { ...e, meshes: e.meshes.map(j => j.id === n ? { ...j, forms: b } : j) };
        if (St(A), v) {
            const j = Ha(A, o).find(N => N.id === n).positions, F = Math.hypot(j[a * 2] - i[0], j[a * 2 + 1] - i[1]);
            if (!Number.isFinite(F) || F > 1e-4 * Math.max(1, ...i.map(Math.abs)))
                throw new RangeError("Morph inverse residual exceeded tolerance");
        }
        return A;
    }
    const gm = [...["mesh.object.split", "mesh.object.merge"].map(e => ({ type: e, schema: oe({ type: { const: e }, meshId: ge, meshIds: { type: "array", items: ge }, newMeshId: ge, triangles: { type: "array", items: On } }), parse(t) {
                if (e === "mesh.object.split") {
                    if (we(t, ["type", "meshId", "newMeshId", "triangles"]), !Array.isArray(t.triangles))
                        throw new RangeError("Expected faces");
                    return { type: e, meshId: ke(t.meshId), newMeshId: ke(t.newMeshId), triangles: t.triangles.map(tn) };
                }
                if (we(t, ["type", "meshIds", "newMeshId"]), !Array.isArray(t.meshIds))
                    throw new RangeError("Expected meshes");
                return { type: e, meshIds: t.meshIds.map(ke), newMeshId: ke(t.newMeshId) };
            }, apply(t, n) {
                if (n.type !== "mesh.object.split" && n.type !== "mesh.object.merge")
                    throw new RangeError("Command mismatch");
                return sm(t, n);
            } })), { type: "mesh.sources", schema: oe({ type: { const: "mesh.sources" }, meshId: ge, sources: { type: "array", minItems: 3, maxItems: 65536, items: { type: "object" } }, indices: { type: "array", maxItems: 3e6, items: On } }), parse(e) {
                if (we(e, ["type", "meshId", "sources", "indices"]), !Array.isArray(e.sources) || !Array.isArray(e.indices))
                    throw new RangeError("Expected source/index arrays");
                return { type: "mesh.sources", meshId: ke(e.meshId), sources: _n(e.sources), indices: e.indices.map(tn) };
            }, apply: (e, t) => hf(e, t.meshId, t.sources, t.indices) }, { type: "vertex.move_across", schema: oe({ type: { const: "vertex.move_across" }, parameters: { type: "object", additionalProperties: _t }, inverseMode: { enum: ["drag", "uncapped"] }, vertices: { type: "array", minItems: 1, maxItems: 256, items: oe({ meshId: ge, vertex: On, target: fo }) } }, ["type", "parameters", "vertices"]), parse(e) {
                if (we(e, ["type", "parameters", "vertices", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 256)
                    throw new RangeError("Invalid pose or vertex selection");
                if (e.inverseMode !== void 0 && !["drag", "uncapped"].includes(e.inverseMode))
                    throw new RangeError("Invalid inverse mode");
                const t = {};
                for (const [a, i] of Object.entries(e.parameters))
                    Object.defineProperty(t, a, { value: Ae(i), enumerable: !0 });
                const n = e.vertices.map(a => {
                    if (we(a, ["meshId", "vertex", "target"]), !dn(a) || !Array.isArray(a.target) || a.target.length !== 2)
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
            } }, { type: "vertex.move_many", schema: oe({ type: { const: "vertex.move_many" }, meshId: ge, parameters: { type: "object", additionalProperties: _t }, inverseMode: { enum: ["drag", "uncapped"] }, vertices: { type: "array", minItems: 1, maxItems: 256, items: oe({ vertex: On, target: fo }) } }, ["type", "meshId", "parameters", "vertices"]), parse(e) {
                if (we(e, ["type", "meshId", "parameters", "vertices", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.vertices) || !e.vertices.length || e.vertices.length > 256)
                    throw new RangeError("Invalid pose or vertex selection");
                if (e.inverseMode !== void 0 && !["drag", "uncapped"].includes(e.inverseMode))
                    throw new RangeError("Invalid inverse mode");
                const t = {};
                for (const [a, i] of Object.entries(e.parameters))
                    Object.defineProperty(t, a, { value: Ae(i), enumerable: !0 });
                const n = e.vertices.map(a => {
                    if (we(a, ["vertex", "target"]), !dn(a) || !Array.isArray(a.target) || a.target.length !== 2)
                        throw new RangeError("Invalid vertex target");
                    return { vertex: tn(a.vertex), target: [Ae(a.target[0]), Ae(a.target[1])] };
                });
                if (new Set(n.map(a => a.vertex)).size !== n.length)
                    throw new RangeError("Duplicate vertex");
                return { type: "vertex.move_many", meshId: ke(e.meshId), parameters: t, vertices: n, ...e.inverseMode === void 0 ? {} : { inverseMode: e.inverseMode } };
            }, apply(e, t) {
                if (t.type !== "vertex.move_many")
                    throw new RangeError("Command type mismatch");
                return vd(e, t.parameters, t.meshId, t.vertices, t.inverseMode);
            } }, { type: "mesh.vertices.merge", schema: oe({ type: { const: "mesh.vertices.merge" }, seamPolicy: { const: "remap" }, meshId: ge, target: { enum: ["first", "last", "center"] }, skinPolicy: { enum: ["identical", "average_linear", "average_joint_pair"] }, vertices: { type: "array", minItems: 2, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices", "target"]), parse(e) {
                if (we(e, ["type", "meshId", "vertices", "target", "skinPolicy", "seamPolicy"]), e.seamPolicy !== void 0 && e.seamPolicy !== "remap")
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
                return lm(e, t.meshId, t.vertices, t.target, t.skinPolicy, t.seamPolicy);
            } }, { type: "mesh.vertices.delete", schema: oe({ type: { const: "mesh.vertices.delete" }, seamPolicy: { const: "drop-pairs" }, emptyGluePolicy: { enum: ["reject", "remove", "cascade"] }, meshId: ge, vertices: { type: "array", minItems: 1, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices"]), parse(e) {
                if (we(e, ["type", "meshId", "vertices", "seamPolicy", "emptyGluePolicy"]), e.emptyGluePolicy !== void 0 && e.emptyGluePolicy !== "reject" && e.emptyGluePolicy !== "remove" && e.emptyGluePolicy !== "cascade")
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
                return hm(e, t.meshId, t.vertices, t.seamPolicy, t.emptyGluePolicy);
            } }, { type: "mesh.vertices.duplicate", schema: oe({ type: { const: "mesh.vertices.duplicate" }, meshId: ge, seamPolicy: { enum: ["keep-original", "keep-welded"] }, vertices: { type: "array", minItems: 1, maxItems: 65536, uniqueItems: !0, items: On } }, ["type", "meshId", "vertices"]), parse(e) {
                if (we(e, ["type", "meshId", "vertices", "seamPolicy"]), e.seamPolicy !== void 0 && !["keep-original", "keep-welded"].includes(e.seamPolicy))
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
                return um(e, t.meshId, t.vertices, t.seamPolicy);
            } }, { type: "mesh.seam.split", schema: oe({ type: { const: "mesh.seam.split" }, glueId: ge, weightPolicy: { enum: ["constant", "interpolate-authored", "exact"] }, first: On, second: On, t: { type: "number", exclusiveMinimum: 0, exclusiveMaximum: 1 } }, ["type", "glueId", "first", "second"]), parse(e) {
                if (we(e, ["type", "glueId", "first", "second", "t", "weightPolicy"]), e.weightPolicy !== void 0 && e.weightPolicy !== "constant" && e.weightPolicy !== "interpolate-authored" && e.weightPolicy !== "exact")
                    throw new RangeError("Unsupported seam weight policy");
                const t = e.t === void 0 ? .5 : Ae(e.t);
                if (t <= 0 || t >= 1)
                    throw new RangeError("Invalid split fraction");
                return { type: "mesh.seam.split", glueId: ke(e.glueId), ...e.weightPolicy !== void 0 ? { weightPolicy: e.weightPolicy } : {}, first: tn(e.first), second: tn(e.second), t };
            }, apply(e, t) {
                if (t.type !== "mesh.seam.split")
                    throw new RangeError("Command type mismatch");
                return om(e, t.glueId, t.first, t.second, t.t, t.weightPolicy);
            } }, { type: "mesh.edge.split", schema: oe({ type: { const: "mesh.edge.split" }, seamPolicy: { const: "preserve" }, meshId: ge, a: On, b: On, t: { type: "number", exclusiveMinimum: 0, exclusiveMaximum: 1 } }, ["type", "meshId", "a", "b"]), parse(e) {
                if (we(e, ["type", "meshId", "a", "b", "t", "seamPolicy"]), e.seamPolicy !== void 0 && e.seamPolicy !== "preserve")
                    throw new RangeError("Unsupported seam policy");
                const t = e.t === void 0 ? .5 : Ae(e.t);
                if (t <= 0 || t >= 1)
                    throw new RangeError("Invalid split fraction");
                return { type: "mesh.edge.split", ...e.seamPolicy === "preserve" ? { seamPolicy: e.seamPolicy } : {}, meshId: ke(e.meshId), a: tn(e.a), b: tn(e.b), t };
            }, apply(e, t) {
                if (t.type !== "mesh.edge.split")
                    throw new RangeError("Command type mismatch");
                return qf(e, t.meshId, t.a, t.b, t.t, t.seamPolicy);
            } }, { type: "mesh.reindex", schema: oe({ type: { const: "mesh.reindex" }, meshId: ge, order: { type: "array", minItems: 3, maxItems: 65536, items: { type: "integer", minimum: 0, maximum: 65535 } } }, ["type", "meshId", "order"]), parse(e) {
                if (we(e, ["type", "meshId", "order"]), !Array.isArray(e.order) || e.order.length < 3 || e.order.length > 65536)
                    throw new RangeError("Invalid vertex order");
                return { type: "mesh.reindex", meshId: ke(e.meshId), order: e.order.map(tn) };
            }, apply(e, t) {
                if (t.type !== "mesh.reindex")
                    throw new RangeError("Command type mismatch");
                return q_(e, t.meshId, t.order);
            } }, { type: "parameter.rename", schema: oe({ type: { const: "parameter.rename" }, parameterId: ge, name: { type: "string", maxLength: 256 } }, ["type", "parameterId", "name"]), parse(e) {
                if (we(e, ["type", "parameterId", "name"]), typeof e.name != "string" || e.name.length > 256)
                    throw new RangeError("Invalid parameter name");
                return { type: "parameter.rename", parameterId: ke(e.parameterId), name: e.name };
            }, apply(e, t) {
                if (t.type !== "parameter.rename")
                    throw new RangeError("Command type mismatch");
                if (!e.parameters.some(a => a.id === t.parameterId))
                    throw new RangeError("Missing parameter");
                const n = t.name.trim();
                return n ? { ...e, parameters: e.parameters.map(a => a.id === t.parameterId ? { ...a, name: n } : a) } : e;
            } }, { type: "parameter.remove", schema: oe({ type: { const: "parameter.remove" }, parameterId: ge, bindingPolicy: { enum: ["reject", "bake_default"], description: "Default reject. bake_default collapses mesh geometry, rotation, appearance and Part axes; bone/motion/physics references explicitly reject." } }, ["type", "parameterId"]), parse(e) {
                if (we(e, ["type", "parameterId", "bindingPolicy"]), e.bindingPolicy !== void 0 && e.bindingPolicy !== "reject" && e.bindingPolicy !== "bake_default")
                    throw new RangeError("Invalid binding policy");
                return { type: "parameter.remove", parameterId: ke(e.parameterId), bindingPolicy: e.bindingPolicy ?? "reject" };
            }, apply(e, t) {
                if (t.type !== "parameter.remove")
                    throw new RangeError("Command type mismatch");
                return Cd(e, t.parameterId, t.bindingPolicy);
            } }, { type: "vertex_group.rule", schema: oe({ type: { const: "vertex_group.rule" }, rule: oe({ space: { enum: ["first-form-local", "default-pose-local", "default-pose-canvas"], description: "Canvas is top-left origin, y down, in explicit authoring canvas pixels at document defaults after rotation and skinning." }, meshId: ge, name: ge, kind: { enum: ["pin", "stiffness", "mass", "damping", "wind", "goal"] }, rule: { enum: ["fill", "outline", "gradient", "region"] }, value: _t, from: fo, to: fo, start: _t, end: _t, rect: { type: "array", items: _t, minItems: 4, maxItems: 4 }, mode: { enum: ["replace", "max", "min", "add", "subtract"] } }, ["meshId", "name", "rule"]) }), parse(e) { return we(e, ["type", "rule"]), we(e.rule, ["space", "meshId", "name", "kind", "rule", "value", "from", "to", "start", "end", "rect", "mode"]), { type: "vertex_group.rule", rule: structuredClone(e.rule) }; }, apply(e, t) {
                if (t.type !== "vertex_group.rule")
                    throw new RangeError("Command type mismatch");
                return _m(e, t.rule);
            } }, { type: "vertex_group.remove", schema: oe({ type: { const: "vertex_group.remove" }, meshId: ge, name: ge }), parse(e) { return we(e, ["type", "meshId", "name"]), { type: "vertex_group.remove", meshId: ke(e.meshId), name: ke(e.name) }; }, apply(e, t) {
                if (t.type !== "vertex_group.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.meshes.some(a => a.id === t.meshId))
                        throw new RangeError("Missing mesh");
                    const n = e.authoring;
                    return n ? { ...e, authoring: { ...n, vertexGroups: n.vertexGroups?.filter(a => a.meshId !== t.meshId || a.name !== t.name) } } : e;
                }
            } }, { type: "layer.unbind", schema: oe({ type: { const: "layer.unbind" }, layerId: ge }), parse(e) { return we(e, ["type", "layerId"]), { type: "layer.unbind", layerId: ke(e.layerId) }; }, apply(e, t) {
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
            } }, { type: "layer.update", schema: oe({ type: { const: "layer.update" }, layerId: ge, name: ge, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 } }, ["type", "layerId"]), parse(e) {
                if (we(e, ["type", "layerId", "name", "visible", "opacity"]), e.visible !== void 0 && typeof e.visible != "boolean")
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
            } }, { type: "artmesh.create", schema: oe({ type: { const: "artmesh.create" }, meshId: ge, layerId: ge }), parse(e) { return we(e, ["type", "meshId", "layerId"]), { type: "artmesh.create", meshId: ke(e.meshId), layerId: ke(e.layerId) }; }, apply(e, t) {
                if (t.type !== "artmesh.create")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring, a = n?.layers.find(p => p.id === t.layerId);
                    if (!n || !a || a.kind !== "raster" || !a.textureId || a.meshId)
                        throw new RangeError("Layer needs an unbound raster texture");
                    if (e.meshes.some(p => p.id === t.meshId))
                        throw new RangeError("Mesh already exists");
                    const [i, s, l, o] = a.bounds, d = n.canvas.width, u = n.canvas.height, _ = Float32Array.from([i / d * 2 - 1, 1 - o / u * 2, l / d * 2 - 1, 1 - o / u * 2, l / d * 2 - 1, 1 - s / u * 2, i / d * 2 - 1, 1 - s / u * 2]);
                    return { ...e, meshes: [...e.meshes, { id: t.meshId, parentId: null, textureId: a.textureId, uvs: Float32Array.from([0, 1, 1, 1, 1, 0, 0, 0]), grid: { axes: [], cellCount: 1 }, forms: [_], indices: Uint16Array.from([0, 1, 2, 0, 2, 3]) }], authoring: { ...n, layers: n.layers.map(p => p.id === a.id ? { ...p, meshId: t.meshId } : p) } };
                }
            } }, { type: "texture.remove", schema: oe({ type: { const: "texture.remove" }, textureId: ge }), parse(e) { return we(e, ["type", "textureId"]), { type: "texture.remove", textureId: ke(e.textureId) }; }, apply(e, t) {
                if (t.type !== "texture.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.textures?.some(n => n.id === t.textureId))
                        throw new RangeError("Missing texture");
                    return { ...e, textures: e.textures.filter(n => n.id !== t.textureId) };
                }
            } }, { type: "texture.put", schema: oe({ type: { const: "texture.put" }, texture: oe({ id: ge, width: { type: "integer", minimum: 1, maximum: 1048576 }, height: { type: "integer", minimum: 1, maximum: 1048576 }, rgba: { type: "array", maxItems: 4194304, items: { type: "integer", minimum: 0, maximum: 255 } } }) }), parse(e) {
                we(e, ["type", "texture"]), we(e.texture, ["id", "width", "height", "rgba"]);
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
            } }, { type: "mesh.put", schema: oe({ type: { const: "mesh.put" }, mesh: oe({ id: ge, parentId: uo, axes: { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: { type: "array", maxItems: 131072, items: _t } }, indices: { type: "array", maxItems: 196608, items: { type: "integer", minimum: 0, maximum: 65535 } }, textureId: ge, uvs: { type: "array", maxItems: 131072, items: _t } }, ["id", "parentId", "axes", "forms", "indices"]) }), parse(e) {
                we(e, ["type", "mesh"]), we(e.mesh, ["id", "parentId", "axes", "forms", "indices", "textureId", "uvs"]);
                const t = e.mesh, n = (o, d) => {
                    if (!Array.isArray(o) || o.length > d)
                        throw new RangeError("Invalid array budget");
                    return o;
                }, a = n(t.axes, 4).map(o => (we(o, ["parameterId", "keys"]), { parameterId: ke(o.parameterId), keys: Float32Array.from(n(o.keys, 32).map(Ae)) })), i = n(t.forms, 256).map(o => Float32Array.from(n(o, 131072).map(Ae))), s = n(t.indices, 196608).map(o => {
                    const d = tn(o);
                    if (d > 65535)
                        throw new RangeError("Index overflow");
                    return d;
                });
                return { type: "mesh.put", mesh: { ...{ id: ke(t.id), parentId: t.parentId === null ? null : ke(t.parentId), grid: { axes: a, cellCount: i.length }, forms: i, indices: Uint16Array.from(s) }, ...t.textureId !== void 0 ? { textureId: ke(t.textureId) } : {}, ...t.uvs !== void 0 ? { uvs: Float32Array.from(n(t.uvs, 131072).map(Ae)) } : {} } };
            }, apply(e, t) {
                if (t.type !== "mesh.put")
                    throw new RangeError("Command type mismatch");
                return { ...e, meshes: e.meshes.some(n => n.id === t.mesh.id) ? e.meshes.map(n => n.id === t.mesh.id ? _n(t.mesh) : n) : [...e.meshes, _n(t.mesh)] };
            } }, { type: "parameter.put", schema: oe({ type: { const: "parameter.put" }, parameter: oe({ id: ge, min: _t, max: _t, defaultValue: _t, kind: { enum: ["normal", "blend_shape"] }, repeat: { type: "boolean" } }, ["id", "min", "max", "defaultValue"]) }, ["type", "parameter"]), parse(e) {
                we(e, ["type", "parameter"]), we(e.parameter, ["id", "min", "max", "defaultValue", "kind", "repeat"]);
                const t = e.parameter;
                if (t.kind !== void 0 && t.kind !== "normal" && t.kind !== "blend_shape")
                    throw new RangeError("Invalid parameter kind");
                if (t.repeat !== void 0 && typeof t.repeat != "boolean")
                    throw new RangeError("Invalid parameter repeat");
                return { type: "parameter.put", parameter: { id: ke(t.id), min: Ae(t.min), max: Ae(t.max), defaultValue: Ae(t.defaultValue), ...t.kind !== void 0 ? { kind: t.kind } : {}, ...t.repeat !== void 0 ? { repeat: t.repeat } : {} } };
            }, apply(e, t) {
                if (t.type !== "parameter.put")
                    throw new RangeError("Command type mismatch");
                const { min: n, max: a } = t.parameter, i = o => Math.max(n, Math.min(a, o)), s = e.authoring, l = s?.motions ? { authoring: { ...s, motions: s.motions.map(o => ({ ...o, curves: o.curves.map(d => d.parameterId !== t.parameter.id ? d : { ...d, keys: d.keys.map(u => { const _ = i(u.value), p = g => [g[0], i(u.value + g[1]) - _]; return { ...u, value: _, inHandle: p(u.inHandle), outHandle: p(u.outHandle) }; }) }) })) } } : {};
                return { ...e, ...l, parameters: e.parameters.some(o => o.id === t.parameter.id) ? e.parameters.map(o => o.id === t.parameter.id ? { ...o, ..._n(t.parameter) } : o) : [...e.parameters, _n(t.parameter)] };
            } }, { type: "rotation.put", schema: oe({ type: { const: "rotation.put" }, rotation: oe({ id: ge, parentId: uo, angleParameterId: uo, degreesPerUnit: _t, transform: oe({ angleDegrees: _t, scale: _t, flipX: { type: "boolean" }, flipY: { type: "boolean" }, ox: _t, oy: _t }, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]) }, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]) }, ["type", "rotation"]), parse(e) {
                we(e, ["type", "rotation"]), we(e.rotation, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]);
                const t = e.rotation;
                we(t.transform, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]);
                const n = t.transform;
                if (typeof n.flipX != "boolean" || typeof n.flipY != "boolean")
                    throw new RangeError("Expected boolean");
                return { type: "rotation.put", rotation: { id: ke(t.id), parentId: t.parentId === null ? null : ke(t.parentId), angleParameterId: t.angleParameterId === null ? null : ke(t.angleParameterId), degreesPerUnit: Ae(t.degreesPerUnit), transform: { angleDegrees: Ae(n.angleDegrees), scale: Ae(n.scale), flipX: n.flipX, flipY: n.flipY, ox: Ae(n.ox), oy: Ae(n.oy) } } };
            }, apply(e, t) {
                if (t.type !== "rotation.put")
                    throw new RangeError("Command type mismatch");
                return { ...e, rotations: e.rotations.some(n => n.id === t.rotation.id) ? e.rotations.map(n => n.id === t.rotation.id ? _n(t.rotation) : n) : [...e.rotations, _n(t.rotation)] };
            } }, { type: "node.remove", schema: oe({ type: { const: "node.remove" }, nodeId: ge }, ["type", "nodeId"]), parse(e) { return we(e, ["type", "nodeId"]), { type: "node.remove", nodeId: ke(e.nodeId) }; }, apply(e, t) {
                if (t.type !== "node.remove")
                    throw new RangeError("Command type mismatch");
                {
                    if (e.parameters.some(n => n.id === t.nodeId))
                        return Cd(e, t.nodeId, "reject");
                    if (![...e.parameters, ...e.rotations, ...e.meshes].some(n => n.id === t.nodeId))
                        throw new RangeError("Missing node");
                    return { ...e, parameters: e.parameters.filter(n => n.id !== t.nodeId), rotations: e.rotations.filter(n => n.id !== t.nodeId), meshes: e.meshes.filter(n => n.id !== t.nodeId) };
                }
            } }, { type: "mesh.reparent", schema: oe({ type: { const: "mesh.reparent" }, meshId: ge, parentId: uo }, ["type", "meshId", "parentId"]), parse(e) { return we(e, ["type", "meshId", "parentId"]), { type: "mesh.reparent", meshId: ke(e.meshId), parentId: e.parentId === null ? null : ke(e.parentId) }; }, apply(e, t) {
                if (t.type !== "mesh.reparent")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.meshes.some(n => n.id === t.meshId))
                        throw new RangeError("Missing mesh");
                    return { ...e, meshes: e.meshes.map(n => n.id === t.meshId ? { ...n, parentId: t.parentId } : n) };
                }
            } }, { type: "mesh.form", schema: oe({ type: { const: "mesh.form" }, meshId: ge, form: On, positions: { type: "array", maxItems: 131072, items: _t } }, ["type", "meshId", "form", "positions"]), parse(e) {
                if (we(e, ["type", "meshId", "form", "positions"]), !Array.isArray(e.positions) || e.positions.length > 131072)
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
            } }, { type: "parameter.default", schema: oe({ type: { const: "parameter.default" }, parameterId: ge, value: _t }), parse(e) { return we(e, ["type", "parameterId", "value"]), { type: "parameter.default", parameterId: ke(e.parameterId), value: Ae(e.value) }; }, apply(e, t) {
                if (t.type !== "parameter.default")
                    throw new RangeError("Command type mismatch");
                {
                    if (!e.parameters.some(a => a.id === t.parameterId))
                        throw new RangeError("Missing parameter");
                    const n = { ...e, parameters: e.parameters.map(a => a.id === t.parameterId ? { ...a, defaultValue: t.value } : a) };
                    return St(n), n;
                }
            } }, { type: "vertex.move", schema: oe({ type: { const: "vertex.move" }, meshId: ge, vertex: On, inverseMode: { enum: ["drag", "uncapped"] }, parameters: { type: "object", additionalProperties: _t }, target: { type: "array", items: _t, minItems: 2, maxItems: 2 } }, ["type", "meshId", "vertex", "parameters", "target"]), parse(e) {
                if (we(e, ["type", "meshId", "vertex", "parameters", "target", "inverseMode"]), !dn(e.parameters) || !Array.isArray(e.target) || e.target.length !== 2)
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
                    return Nd(e, t.parameters, t.meshId, t.vertex, t.target, t.inverseMode);
                }
            } }], vm = oe({ id: ge, name: ge, fadeIn: { type: "number", minimum: 0 }, fadeOut: { type: "number", minimum: 0 }, parameters: { type: "array", maxItems: 256, items: oe({ parameterId: ge, value: _t, blend: { enum: ["Add", "Multiply", "Overwrite"] } }) } }), wm = ["put", "remove", "apply"].map(e => ({ type: `expression.${e}`, schema: oe({ type: { const: `expression.${e}` }, ...e === "put" ? { expression: vm } : { id: ge, ...e === "apply" ? { weight: { type: "number", minimum: 0, maximum: 1 } } : {} } }), parse(t) { return we(t, e === "put" ? ["type", "expression"] : e === "apply" ? ["type", "id", "weight"] : ["type", "id"]), e === "put" ? { type: "expression.put", expression: structuredClone(t.expression) } : e === "apply" ? { type: "expression.apply", id: ke(t.id), weight: Ae(t.weight) } : { type: "expression.remove", id: ke(t.id) }; }, apply(t, n) {
            if (n.type !== "expression.put" && n.type !== "expression.remove" && n.type !== "expression.apply")
                throw new RangeError("Command mismatch");
            const a = t.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }, i = a.expressions ?? [];
            if (n.type === "expression.put") {
                lf(n.expression, t);
                const o = [...i], d = o.findIndex(u => u.id === n.expression.id);
                return o[d === -1 ? o.length : d] = structuredClone(n.expression), { ...t, authoring: { ...a, expressions: o } };
            }
            const s = i.find(o => o.id === n.id);
            if (!s)
                throw new RangeError("Missing expression");
            if (n.type === "expression.remove")
                return { ...t, authoring: { ...a, expressions: i.filter(o => o.id !== n.id) } };
            const l = E_(t, s, {}, n.weight);
            return { ...t, parameters: t.parameters.map(o => ({ ...o, defaultValue: l[o.id] })) };
        } })), ym = ["linear", "bezier", "stepped", "inverse-stepped"];
    function Qh(e, t, n = t) {
        if (!e || typeof e != "object" || Array.isArray(e) || n.some(a => !(a in e)) || Object.keys(e).some(a => !t.includes(a)))
            throw new RangeError("Unsupported motion3 fields");
        return e;
    }
    function Yi(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid motion3 number");
        return e;
    }
    function zd(e) {
        const t = Yi(e);
        if (t < 0 || t > 3600)
            throw new RangeError("Invalid motion fade");
        return t;
    }
    function km(e, t, n) {
        const a = Qh(e, ["Version", "Meta", "Curves", "UserData", "FadeInTime", "FadeOutTime"], ["Version", "Meta", "Curves"]);
        if (a.Version !== 3)
            throw new RangeError("Motion3 version must be 3");
        const i = Qh(a.Meta, ["Duration", "Fps", "Loop", "AreBeziersRestricted", "CurveCount", "TotalSegmentCount", "TotalPointCount", "UserDataCount", "TotalUserDataSize"], ["Duration", "Fps", "Loop", "CurveCount", "TotalSegmentCount", "TotalPointCount"]);
        if (typeof i.Loop != "boolean" || Yi(i.Fps) < 1 || Yi(i.Fps) > 120 || i.AreBeziersRestricted !== void 0 && typeof i.AreBeziersRestricted != "boolean")
            throw new RangeError("Invalid motion3 metadata");
        const s = a.UserData ?? [];
        if (!Array.isArray(s) || s.length > 4096)
            throw new RangeError("Event budget");
        let l = 0, o = -1;
        const d = s.map(g => {
            const c = Qh(g, ["Time", "Value"]), v = Yi(c.Time);
            if (v < 0 || v > Yi(i.Duration) || v < o || typeof c.Value != "string")
                throw new RangeError("Invalid motion event");
            if (o = v, l += new TextEncoder().encode(c.Value).length, l > 65536)
                throw new RangeError("Event byte budget");
            return { time: v, value: c.Value };
        });
        if (i.UserDataCount !== void 0 && i.UserDataCount !== d.length || i.TotalUserDataSize !== void 0 && i.TotalUserDataSize !== l)
            throw new RangeError("Event inventory mismatch");
        if (!Array.isArray(a.Curves) || a.Curves.length > 256 || i.CurveCount !== a.Curves.length)
            throw new RangeError("Motion curve count");
        let u = 0, _ = 0;
        const p = a.Curves.map(g => {
            const c = Qh(g, ["Target", "Id", "Segments", "FadeInTime", "FadeOutTime"], ["Target", "Id", "Segments"]);
            if (c.Target !== "Parameter" || typeof c.Id != "string" || !c.Id || !Array.isArray(c.Segments) || c.Segments.length < 2 || c.Segments.length > 28674)
                throw new RangeError("Unsupported motion3 curve");
            const v = c.Segments.map(Yi);
            let k = 2;
            const y = (E, A) => ({ time: E, value: A, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }), M = [y(v[0], v[1])];
            for (_++; k < v.length;) {
                const E = v[k++];
                if (!Number.isInteger(E) || E < 0 || E > 3)
                    throw new RangeError("Unknown segment");
                const A = E === 1 ? 6 : 2;
                if (k + A > v.length)
                    throw new RangeError("Truncated motion segment");
                const j = M.at(-1), F = v[k + A - 2], N = v[k + A - 1], q = F - j.time;
                if (q <= 0)
                    throw new RangeError("Motion times must increase");
                j.interpolation = ym[E];
                const P = y(F, N);
                if (E === 1) {
                    const ne = (v[k] - j.time) / q, B = (F - v[k + 2]) / q;
                    if (ne < 0 || ne > 1 || B < 0 || B > 1)
                        throw new RangeError("Bezier handles outside segment");
                    j.outHandle = [ne, v[k + 1] - j.value], P.inHandle = [B, v[k + 3] - N];
                }
                if (M.push(P), u++, _ += E === 1 ? 3 : 1, k += A, M.length > 4096 || _ > 196608)
                    throw new RangeError("Motion point budget");
            }
            const b = E => {
                const A = Yi(E);
                if (A < -1 || A > 3600)
                    throw new RangeError("Invalid curve fade");
                return A;
            };
            return { parameterId: c.Id, keys: M, ...c.FadeInTime !== void 0 ? { fadeIn: b(c.FadeInTime) } : {}, ...c.FadeOutTime !== void 0 ? { fadeOut: b(c.FadeOutTime) } : {} };
        });
        if (i.TotalSegmentCount !== u || i.TotalPointCount !== _)
            throw new RangeError("Motion segment inventory mismatch");
        return { id: t, name: n, duration: Yi(i.Duration), fps: Yi(i.Fps), loop: i.Loop, curves: p, ...a.FadeInTime !== void 0 ? { fadeIn: zd(a.FadeInTime) } : {}, ...a.FadeOutTime !== void 0 ? { fadeOut: zd(a.FadeOutTime) } : {}, ...d.length ? { events: d } : {} };
    }
    const Od = (e, t, n, a, i) => { const s = 1 - i; return s * s * s * e + 3 * s * s * i * t + 3 * s * i * i * n + i * i * i * a; };
    function $m(e, t) {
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
        let o = 0, d = 1;
        for (let u = 0; u < 40; u++) {
            const _ = (o + d) / 2;
            Od(0, a.outHandle[0], 1 - i.inHandle[0], 1, _) < l ? o = _ : d = _;
        }
        return Od(a.value, a.value + a.outHandle[1], i.value + i.inHandle[1], i.value, (o + d) / 2);
    }
    function xm(e, t, n) {
        if (!Number.isFinite(n))
            throw new RangeError("Invalid motion time");
        const a = e.authoring?.motions?.find(l => l.id === t);
        if (!a)
            throw new RangeError("Missing motion");
        const i = a.loop ? (n % a.duration + a.duration) % a.duration : Math.max(0, Math.min(a.duration, n)), s = Object.fromEntries(e.parameters.map(l => [l.id, l.defaultValue]));
        for (const l of a.curves) {
            const o = e.parameters.find(d => d.id === l.parameterId);
            s[o.id] = Math.max(o.min, Math.min(o.max, $m(l.keys, i)));
        }
        return s;
    }
    const bm = [{ type: "motion.import", schema: oe({ type: { const: "motion.import" }, motionId: ge, name: ge, data: { type: "object" } }), parse(e) { return we(e, ["type", "motionId", "name", "data"]), { type: "motion.put", motion: km(e.data, ke(e.motionId), ke(e.name)) }; }, apply(e, t) {
                if (t.type !== "motion.put")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, motions: [...n.motions?.filter(a => a.id !== t.motion.id) ?? [], _n(t.motion)] } };
                }
            } }, { type: "motion.remove", schema: oe({ type: { const: "motion.remove" }, motionId: ge }), parse(e) { return we(e, ["type", "motionId"]), { type: "motion.remove", motionId: ke(e.motionId) }; }, apply(e, t) {
                if (t.type !== "motion.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.motions?.some(a => a.id === t.motionId))
                        throw new RangeError("Missing motion");
                    return { ...e, authoring: { ...n, motions: n.motions.filter(a => a.id !== t.motionId) } };
                }
            } }, { type: "motion.apply", schema: oe({ type: { const: "motion.apply" }, motionId: ge, time: _t }), parse(e) { return we(e, ["type", "motionId", "time"]), { type: "motion.apply", motionId: ke(e.motionId), time: Ae(e.time) }; }, apply(e, t) {
                if (t.type !== "motion.apply")
                    throw new RangeError("Command type mismatch");
                {
                    const n = xm(e, t.motionId, t.time);
                    return { ...e, parameters: e.parameters.map(a => ({ ...a, defaultValue: n[a.id] })) };
                }
            } }, { type: "motion.put", schema: oe({ type: { const: "motion.put" }, motion: oe({ fadeIn: { type: "number", minimum: 0, maximum: 3600 }, fadeOut: { type: "number", minimum: 0, maximum: 3600 }, events: { type: "array", maxItems: 4096, items: oe({ time: { type: "number", minimum: 0 }, value: { type: "string" } }) }, id: ge, name: ge, fps: { type: "number", minimum: 1, maximum: 120 }, duration: { type: "number", exclusiveMinimum: 0, maximum: 3600 }, loop: { type: "boolean" }, curves: { type: "array", maxItems: 256, items: oe({ fadeIn: { type: "number", minimum: -1, maximum: 3600 }, fadeOut: { type: "number", minimum: -1, maximum: 3600 }, parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 4096, items: oe({ time: { type: "number", minimum: 0 }, value: _t, interpolation: { enum: ["linear", "stepped", "inverse-stepped", "bezier"] }, outHandle: Wc, inHandle: Wc }) } }, ["parameterId", "keys"]) } }, ["id", "name", "duration", "loop", "curves"]) }), parse(e) {
                we(e, ["type", "motion"]), we(e.motion, ["id", "name", "duration", "loop", "curves", "events", "fadeIn", "fadeOut", "fps"]);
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
                        if (we(i, ["time", "value"]), typeof i.value != "string")
                            throw new RangeError("Invalid event value");
                        return { time: Ae(i.time), value: i.value };
                    });
                }
                return { type: "motion.put", motion: { ...t.fps !== void 0 ? { fps: Ae(t.fps) } : {}, ...t.fadeIn !== void 0 ? { fadeIn: Ae(t.fadeIn) } : {}, ...t.fadeOut !== void 0 ? { fadeOut: Ae(t.fadeOut) } : {}, ...a ? { events: a } : {}, id: ke(t.id), name: ke(t.name), duration: Ae(t.duration), loop: t.loop, curves: t.curves.map(i => {
                            if (we(i, ["parameterId", "keys", "fadeIn", "fadeOut"]), !Array.isArray(i.keys) || i.keys.length > 4096)
                                throw new RangeError("Key budget");
                            return { ...i.fadeIn !== void 0 ? { fadeIn: Ae(i.fadeIn) } : {}, ...i.fadeOut !== void 0 ? { fadeOut: Ae(i.fadeOut) } : {}, parameterId: ke(i.parameterId), keys: i.keys.map(s => {
                                    if (we(s, ["time", "value", "interpolation", "outHandle", "inHandle"]), !["linear", "stepped", "inverse-stepped", "bezier"].includes(String(s.interpolation)))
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
            } }], Im = [{ type: "part.forms.remove", schema: oe({ type: { const: "part.forms.remove" }, partId: ge }), parse(e) { return we(e, ["type", "partId"]), { type: "part.forms.remove", partId: ke(e.partId) }; }, apply(e, t) {
                if (t.type !== "part.forms.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.partForms?.some(a => a.partId === t.partId))
                        throw new RangeError("Missing part animation");
                    return { ...e, authoring: { ...n, partForms: n.partForms.filter(a => a.partId !== t.partId) } };
                }
            } }, { type: "part.forms", schema: oe({ type: { const: "part.forms" }, animation: oe({ partId: ge, axes: { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: oe({ opacity: { type: "number", minimum: 0, maximum: 1 }, multiply: Qo, screen: Qo }, ["opacity"]) } }) }), parse(e) {
                we(e, ["type", "animation"]), we(e.animation, ["partId", "axes", "forms"]);
                const t = e.animation;
                if (!Array.isArray(t.axes) || t.axes.length > 4 || !Array.isArray(t.forms) || t.forms.length > 256)
                    throw new RangeError("Part form budget");
                return { type: "part.forms", animation: { partId: ke(t.partId), axes: t.axes.map(n => {
                            if (we(n, ["parameterId", "keys"]), !Array.isArray(n.keys) || n.keys.length > 32)
                                throw new RangeError("Axis budget");
                            return { parameterId: ke(n.parameterId), keys: n.keys.map(Ae) };
                        }), forms: t.forms.map(n => {
                            we(n, ["opacity", "multiply", "screen"]);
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
            } }, { type: "mask.remove", schema: oe({ type: { const: "mask.remove" }, meshId: ge }), parse(e) { return we(e, ["type", "meshId"]), { type: "mask.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "mask.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.masks?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing mask");
                    return { ...e, authoring: { ...n, masks: n.masks.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "mask.put", schema: oe({ type: { const: "mask.put" }, mask: oe({ meshId: ge, maskedBy: { type: "array", maxItems: 64, items: ge }, invert: { type: "boolean" }, culling: { type: "boolean" } }) }), parse(e) {
                we(e, ["type", "mask"]), we(e.mask, ["meshId", "maskedBy", "invert", "culling"]);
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
            } }, { type: "appearance.forms.remove", schema: oe({ type: { const: "appearance.forms.remove" }, meshId: ge }), parse(e) { return we(e, ["type", "meshId"]), { type: "appearance.forms.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "appearance.forms.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.appearanceForms?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing appearance animation");
                    return { ...e, authoring: { ...n, appearanceForms: n.appearanceForms.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "appearance.forms", schema: oe({ type: { const: "appearance.forms" }, animation: oe({ meshId: ge, axes: { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) }, forms: { type: "array", minItems: 1, maxItems: 256, items: oe({ opacity: { type: "number", minimum: 0, maximum: 1 }, drawOrder: { type: "number", minimum: -1e6, maximum: 1e6 }, multiply: Qo, screen: Qo }) } }) }), parse(e) {
                we(e, ["type", "animation"]), we(e.animation, ["meshId", "axes", "forms"]);
                const t = e.animation;
                if (!Array.isArray(t.axes) || t.axes.length > 4 || !Array.isArray(t.forms) || t.forms.length > 256)
                    throw new RangeError("Appearance form budget");
                const n = a => {
                    if (!Array.isArray(a) || a.length !== 3)
                        throw new RangeError("Expected RGB");
                    return [Ae(a[0]), Ae(a[1]), Ae(a[2])];
                };
                return { type: "appearance.forms", animation: { meshId: ke(t.meshId), axes: t.axes.map(a => {
                            if (we(a, ["parameterId", "keys"]), !Array.isArray(a.keys) || a.keys.length > 32)
                                throw new RangeError("Axis key budget");
                            return { parameterId: ke(a.parameterId), keys: a.keys.map(Ae) };
                        }), forms: t.forms.map(a => (we(a, ["opacity", "drawOrder", "multiply", "screen"]), { opacity: Ae(a.opacity), drawOrder: Ae(a.drawOrder), multiply: n(a.multiply), screen: n(a.screen) })) } };
            }, apply(e, t) {
                if (t.type !== "appearance.forms")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
                    return { ...e, authoring: { ...n, appearanceForms: [...n.appearanceForms?.filter(a => a.meshId !== t.animation.meshId) ?? [], _n(t.animation)] } };
                }
            } }, { type: "part.remove", schema: oe({ type: { const: "part.remove" }, partId: ge }), parse(e) { return we(e, ["type", "partId"]), { type: "part.remove", partId: ke(e.partId) }; }, apply(e, t) {
                if (t.type !== "part.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.parts?.some(a => a.id === t.partId))
                        throw new RangeError("Missing part");
                    return { ...e, authoring: { ...n, parts: n.parts.filter(a => a.id !== t.partId) } };
                }
            } }, { type: "appearance.remove", schema: oe({ type: { const: "appearance.remove" }, meshId: ge }), parse(e) { return we(e, ["type", "meshId"]), { type: "appearance.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "appearance.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.appearances?.some(a => a.meshId === t.meshId))
                        throw new RangeError("Missing appearance");
                    return { ...e, authoring: { ...n, appearances: n.appearances.filter(a => a.meshId !== t.meshId) } };
                }
            } }, { type: "part.put", schema: oe({ type: { const: "part.put" }, part: oe({ id: ge, name: ge, parentId: uo, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 }, offscreen: { type: "boolean" }, composite: oe({ color: { enum: Nc }, alpha: { enum: zc }, maskedBy: { type: "array", items: ge, maxItems: 64 }, invertMask: { type: "boolean" } }, ["color", "alpha"]) }, ["id", "name", "parentId", "visible", "opacity"]) }), parse(e) {
                if (we(e, ["type", "part"]), we(e.part, ["id", "name", "parentId", "visible", "opacity", "offscreen", "composite"]), e.part.offscreen !== void 0 && typeof e.part.offscreen != "boolean")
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
            } }, { type: "appearance.put", schema: oe({ type: { const: "appearance.put" }, appearance: oe({ meshId: ge, partId: uo, visible: { type: "boolean" }, opacity: { type: "number", minimum: 0, maximum: 1 }, drawOrder: { type: "number", minimum: -1e6, maximum: 1e6 }, multiply: Qo, screen: Qo, blend: { enum: ["normal", "additive", "multiplicative"] } }) }), parse(e) {
                we(e, ["type", "appearance"]), we(e.appearance, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]);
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
    function Em(e, t = {}) {
        const n = pf(e, t);
        if (!e.authoring?.nativeCascade || e.authoring.skeletonEnabled === !1)
            return n;
        const a = Object.fromEntries(e.parameters.map(p => [p.id, p.defaultValue])), i = Zo(e, a), s = { ...a, ...t }, l = Zo(e, s), o = Ko(i, a).worlds, d = Ko(l, s).worlds, u = new Map, _ = p => {
            const g = u.get(p);
            if (g)
                return g;
            const c = e.authoring.bones.find(y => y.id === p), v = Dc(c, d);
            let k;
            if (v) {
                const y = o.get(v), M = d.get(v);
                if (!y || !M)
                    throw new RangeError("Missing bone native frame");
                k = b => {
                    const E = y.inverse?.(b[0], -b[1], [b[0], -b[1]]);
                    if (!E?.converged || E.residual > .001)
                        throw new RangeError("Cannot invert bone rest frame");
                    const A = M.apply(...E.local);
                    return [A[0], -A[1]];
                };
            }
            else {
                const y = c.parentId ? _(c.parentId) : b => b, M = (s[c.parameterId] ?? 0) * c.direction * Math.PI / 180;
                k = b => { const E = b[0] - c.head[0], A = b[1] - c.head[1]; return y([c.head[0] + Math.cos(M) * E - Math.sin(M) * A, c.head[1] + Math.sin(M) * E + Math.cos(M) * A]); };
            }
            return u.set(p, k), k;
        };
        return n.map(p => { const g = e.authoring.bones.find(v => v.id === p.id), c = _(g.id); return { ...p, head: c(g.head), tail: c(g.tail) }; });
    }
    function Sd(e, t, n = 3) {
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
    function qd(e) { let t = e % 360; return t > 180 && (t -= 360), t <= -180 && (t += 360), t; }
    function Fd(e, t, n, a, i, s, l = []) {
        const o = e.length / 2 - 1;
        if (!Number.isInteger(o) || o < 1 || n.length !== o || a.length !== o || !Number.isInteger(i) || i < 1 || !Number.isFinite(s) || s < 0 || l.length !== 0 && l.length !== o || [...e, ...t, ...n, ...a, ...l].some(g => !Number.isFinite(g)) || n.some((g, c) => g > a[c]))
            throw new RangeError("Invalid constrained CCD input");
        const d = e.length / 2 - 1, u = [...e], _ = Array(d).fill(0), p = (g, c) => {
            const v = Math.min(n[g], a[g]), k = Math.max(n[g], a[g]), y = Math.max(v, Math.min(k, _[g] + c)), M = y - _[g];
            if (Math.abs(M) < 1e-9)
                return;
            _[g] = y;
            const b = M * Math.PI / 180, E = Math.cos(b), A = Math.sin(b), j = u[g * 2], F = u[g * 2 + 1];
            for (let N = g + 1; N <= d; N++) {
                const q = u[N * 2] - j, P = u[N * 2 + 1] - F;
                u[N * 2] = j + E * q - A * P, u[N * 2 + 1] = F + A * q + E * P;
            }
        };
        for (let g = 0; g < d; g++)
            Number.isFinite(l[g]) && Math.abs(l[g]) > 1e-9 && p(g, l[g]);
        for (let g = 0; g < i; g++) {
            for (let c = d - 1; c >= 0; c--) {
                const v = u[d * 2] - u[c * 2], k = u[d * 2 + 1] - u[c * 2 + 1], y = t[0] - u[c * 2], M = t[1] - u[c * 2 + 1];
                Math.hypot(v, k) < 1e-9 || Math.hypot(y, M) < 1e-9 || p(c, qd((Math.atan2(M, y) - Math.atan2(k, v)) * 180 / Math.PI));
            }
            if (Math.hypot(u[d * 2] - t[0], u[d * 2 + 1] - t[1]) < s)
                break;
        }
        return _;
    }
    function Mm(e) {
        if (St(e), e.authoring?.skeletonEnabled === !1)
            return e;
        const t = e.authoring?.bones ?? [], n = [], a = l => {
            if (n.some(d => d.id === l))
                return;
            const o = t.find(d => d.id === l);
            o.parentId && a(o.parentId), n.push(o);
        };
        t.forEach(l => a(l.id));
        const i = n.filter(l => l.ikTarget?.enabled);
        let s = e;
        for (let l = 0; l < 8; l++) {
            let o = !0;
            for (const d of i) {
                const u = d.ikTarget, _ = d.ik ?? { chainLength: 3, iterations: 32, tolerance: .001, bendDirection: 0 }, p = Object.fromEntries(s.parameters.map(j => [j.id, j.defaultValue])), g = Em(s, p), c = g.find(j => j.id === d.id);
                if (Math.hypot(c.tail[0] - u.x, c.tail[1] - u.y) <= _.tolerance)
                    continue;
                o = !1;
                const v = Sd(t, d.id, _.chainLength).reverse(), k = v.map(j => g.find(F => F.id === j.id)), y = k.flatMap(j => [...j.head]);
                y.push(...c.tail);
                const M = [], b = [], E = v.map(() => 0);
                v.forEach((j, F) => {
                    const N = s.parameters.find(ne => ne.id === j.parameterId), q = (N.min - p[N.id]) * j.direction, P = (N.max - p[N.id]) * j.direction;
                    if (M[F] = Math.min(q, P), b[F] = Math.max(q, P), F > 0 && _.bendDirection) {
                        const ne = k[F], B = k[F - 1], ue = qd((Math.atan2(ne.tail[1] - ne.head[1], ne.tail[0] - ne.head[0]) - Math.atan2(B.tail[1] - B.head[1], B.tail[0] - B.head[0])) * 180 / Math.PI), K = _.bendDirection;
                        M[F] = Math.max(M[F], (K > 0 ? 0 : -180) - ue), b[F] = Math.min(b[F], (K > 0 ? 180 : 0) - ue), M[F] > b[F] && (M[F] = 0, b[F] = 0), Math.abs(ue) < .01 && (E[F] = K, E[0] = -K * .5);
                    }
                });
                const A = Fd(y, [u.x, u.y], M, b, _.iterations, _.tolerance, E);
                v.forEach((j, F) => { const N = s.parameters.find(q => q.id === j.parameterId); p[N.id] = Math.max(N.min, Math.min(N.max, p[N.id] + A[F] / j.direction)); }), s = { ...s, parameters: s.parameters.map(j => ({ ...j, defaultValue: p[j.id] })) };
            }
            if (o)
                break;
        }
        return s;
    }
    function Am(e, t, n) {
        if (St(e), !t.length || t.length > 256 || new Set(t).size !== t.length || n.length > 4)
            throw new RangeError("Invalid rig bake selection");
        const a = new Set(t), i = or(n);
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
            for (const c of u.grid.axes) {
                const v = i.axes.find(k => k.parameterId === c.parameterId);
                if (!v || Array.from(c.keys).some(k => !Array.from(v.keys).includes(k)))
                    throw new RangeError("Bake must preserve every existing key");
            }
            let _ = u.parentId;
            for (; _ !== null;) {
                const c = e.rotations.find(v => v.id === _);
                c.angleParameterId !== null && l(c.angleParameterId), _ = c.parentId;
            }
            const p = e.authoring?.skins?.find(c => c.meshId === u.id), g = new Set([...p?.vertices.flatMap(c => c.map(v => v.boneId)) ?? [], ...e.authoring?.bones.filter(c => c.drawableIds.includes(u.id)).map(c => c.id) ?? []]);
            for (const c of g) {
                let v = e.authoring.bones.find(k => k.id === c);
                for (; v;)
                    l(v.parameterId), v = e.authoring.bones.find(k => k.id === v.parentId);
            }
        }
        if (s.reduce((u, _) => u + _.forms[0].length, 0) * i.cellCount > 4e6 || e.meshes.reduce((u, _) => u + _.forms[0].length, 0) * i.cellCount > 8e6)
            throw new RangeError("Rig bake work budget");
        const o = new Map(t.map(u => [u, []]));
        for (let u = 0; u < i.cellCount; u++) {
            let _ = u;
            const p = Object.fromEntries(e.parameters.map(c => [c.id, c.defaultValue]));
            for (const c of i.axes)
                p[c.parameterId] = c.keys[_ % c.keys.length], _ = Math.floor(_ / c.keys.length);
            const g = Ha(e, p);
            for (const c of t) {
                const v = g.find(k => k.id === c);
                if (!v)
                    throw new RangeError("Bake pose hides a selected mesh");
                o.get(c).push(Float32Array.from(v.positions));
            }
        }
        const d = { ...e, meshes: e.meshes.map(u => a.has(u.id) ? { ...u, parentId: null, grid: i, forms: o.get(u.id) } : u), ...e.authoring ? { authoring: { ...e.authoring, bones: e.authoring.bones.map(u => ({ ...u, drawableIds: u.drawableIds.filter(_ => !a.has(_)) })), ...e.authoring.skins ? { skins: e.authoring.skins.filter(u => !a.has(u.meshId)) } : {} } } : {} };
        return St(d), d;
    }
    function Td(e, t) {
        const n = e.authoring, a = n?.skins?.find(o => o.meshId === t.meshId), i = e.meshes.find(o => o.id === t.meshId);
        if (!n || !a || !i)
            throw new RangeError("Missing skin");
        let s = a.vertices.map(o => o.map(d => ({ ...d })));
        const l = o => {
            if (!Number.isSafeInteger(o) || o < 0 || o >= s.length)
                throw new RangeError("Invalid weight vertex");
        };
        if (t.type === "skin.weights") {
            if (!t.edits.length || t.edits.length > 65536 || new Set(t.edits.map(o => o.vertex)).size !== t.edits.length)
                throw new RangeError("Invalid weight edits");
            for (const o of t.edits)
                l(o.vertex), s[o.vertex] = o.weights.map(d => ({ ...d }));
        }
        else {
            if (!t.vertices.length || t.vertices.length > 65536 || new Set(t.vertices).size !== t.vertices.length || !Number.isInteger(t.iterations) || t.iterations < 1 || t.iterations > 50 || !Number.isFinite(t.strength) || t.strength < 0 || t.strength > 1 || s.length * t.iterations > 1e6)
                throw new RangeError("Invalid smoothing budget");
            t.vertices.forEach(l);
            const o = Array.from({ length: s.length }, () => new Set);
            for (let u = 0; u < i.indices.length; u += 3) {
                const _ = Array.from(i.indices.slice(u, u + 3));
                for (const p of _)
                    for (const g of _)
                        p !== g && o[p].add(g);
            }
            const d = u => {
                const _ = [...u].filter(([, c]) => c > 0).sort((c, v) => v[1] - c[1] || c[0].localeCompare(v[0]));
                let p = _.slice(0, 4);
                if (a.mode === "joint-angle" && _.length) {
                    const c = _[0], v = n.bones.find(y => y.id === c[0]).parentId, k = _.slice(1).find(([y]) => y === v || n.bones.find(M => M.id === y).parentId === c[0]);
                    p = k ? [c, k] : [c], k && v === k[0] && p.reverse();
                }
                const g = p.reduce((c, [, v]) => c + v, 0);
                return p.map(([c, v]) => ({ boneId: c, weight: v / g }));
            };
            for (let u = 0; u < t.iterations; u++) {
                const _ = s;
                s = _.slice();
                for (const p of t.vertices) {
                    const g = o[p];
                    if (!g.size)
                        continue;
                    const c = new Map;
                    for (const v of _[p])
                        c.set(v.boneId, v.weight * (1 - t.strength));
                    for (const v of g)
                        for (const k of _[v])
                            c.set(k.boneId, (c.get(k.boneId) ?? 0) + k.weight * t.strength / g.size);
                    s[p] = d(c);
                }
            }
        }
        return { ...e, authoring: { ...n, skins: n.skins.map(o => o === a ? { ...a, vertices: s } : o) } };
    }
    function Rm(e) { const t = e.authoring ? { ...e.authoring, skeletonEnabled: !1, glues: [] } : void 0; return Ha({ ...e, ...t ? { authoring: t } : {} }, {}); }
    const Pd = e => { const t = Math.max(1e-9, Math.hypot(e.tailX - e.headX, e.tailY - e.headY)); return [(e.tailX - e.headX) / t, (e.tailY - e.headY) / t]; };
    function jm(e, t, n = new Uint16Array) {
        if (!t.length)
            return [];
        const a = v => {
            const k = t[v], y = t[k.parent], M = Pd(k);
            if (!y)
                return M;
            const b = Pd(y), E = b[0] + M[0], A = b[1] + M[1], j = Math.hypot(E, A);
            return j < 1e-6 ? M : [E / j, A / j];
        }, i = (v, k, y) => { const M = t[y], b = a(y); return (v - M.headX) * b[0] + (k - M.headY) * b[1]; }, s = t.map((v, k) => t.map((y, M) => y.parent === k ? M : -1).filter(y => y >= 0)), l = (v, k) => {
            let y = 0, M = 1 / 0;
            for (let b = 0; b < t.length; b++) {
                const E = t[b], A = E.tailX - E.headX, j = E.tailY - E.headY, F = A * A + j * j, N = F > 1e-12 ? Math.min(1, Math.max(0, ((v - E.headX) * A + (k - E.headY) * j) / F)) : 0, q = Math.hypot(v - E.headX - N * A, k - E.headY - N * j);
                q < M && (y = b, M = q);
            }
            return y;
        }, o = [];
        for (let v = 0; v < e.length; v += 2) {
            const k = e[v], y = e[v + 1], M = l(k, y);
            let b, E = 1 / 0;
            const A = (F, N) => {
                const q = t[N].blend;
                if (q <= 0)
                    return;
                const P = i(k, y, N);
                if (!(N === M ? P < q : P > -q) || Math.abs(P) >= E)
                    return;
                E = Math.abs(P);
                const ne = Math.min(1, Math.max(0, (P + q) / (2 * q))), B = Math.fround(ne * ne * (3 - 2 * ne));
                b = B <= 0 ? { from: F, to: F, weight: 0 } : B >= 1 ? { from: N, to: N, weight: 0 } : { from: F, to: N, weight: B };
            }, j = t[M].parent;
            j >= 0 && A(j, M);
            for (const F of s[M])
                A(M, F);
            o.push(b ?? { from: M, to: M, weight: 0 });
        }
        if (!n.length)
            return o;
        const d = Array.from({ length: o.length }, () => new Map), u = (v, k) => {
            if (v === k)
                return;
            const y = Math.hypot(Math.fround(e[v * 2] - e[k * 2]), Math.fround(e[v * 2 + 1] - e[k * 2 + 1]));
            d[v].set(k, Math.min(d[v].get(k) ?? 1 / 0, y)), d[k].set(v, Math.min(d[k].get(v) ?? 1 / 0, y));
        };
        for (let v = 0; v < n.length; v += 3) {
            const k = n[v], y = n[v + 1], M = n[v + 2];
            u(k, y), u(y, M), u(M, k);
        }
        const _ = v => {
            const k = new Float64Array(o.length).fill(1 / 0), y = [], M = E => {
                let A = y.length;
                for (y.push(E); A > 0;) {
                    const j = A - 1 >> 1;
                    if (y[j][0] <= E[0])
                        break;
                    y[A] = y[j], A = j;
                }
                y[A] = E;
            }, b = () => {
                const E = y[0], A = y.pop();
                if (y.length) {
                    let j = 0;
                    for (; j * 2 + 1 < y.length;) {
                        let F = j * 2 + 1;
                        if (F + 1 < y.length && y[F + 1][0] < y[F][0] && F++, y[F][0] >= A[0])
                            break;
                        y[j] = y[F], j = F;
                    }
                    y[j] = A;
                }
                return E;
            };
            for (const E of v)
                k[E] = 0, M([0, E]);
            for (; y.length;) {
                const [E, A] = b();
                if (!(E > k[A]))
                    for (const [j, F] of d[A]) {
                        const N = E + F;
                        N < k[j] && (k[j] = N, M([N, j]));
                    }
            }
            return k;
        }, p = o.slice(), g = v => v.from === v.to || v.weight <= 0, c = v => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
        for (let v = 0; v < t.length; v++) {
            const k = t[v], y = k.parent, M = k.blend;
            if (y < 0 || M <= 0)
                continue;
            const b = a(v), E = p.map((q, P) => i(e[P * 2], e[P * 2 + 1], v)), A = p.flatMap((q, P) => q.from === y && g(q) && E[P] <= -M ? [P] : []), j = p.flatMap((q, P) => q.from === v && g(q) && E[P] >= M ? [P] : []);
            if (!A.length || !j.length)
                continue;
            const F = _(A), N = _(j);
            for (let q = 0; q < p.length; q++) {
                const P = p[q], ne = E[q];
                if (![y, v].includes(P.from) || ![y, v].includes(P.to) || Math.abs(ne) >= M || !Number.isFinite(F[q] + N[q]) || F[q] + N[q] <= 1e-9)
                    continue;
                const B = e[q * 2] - k.headX, ue = e[q * 2 + 1] - k.headY, K = Math.abs(-B * b[1] + ue * b[0]), he = P.from === v ? 1 : g(P) ? 0 : P.weight, me = F[q] / (F[q] + N[q]), J = Math.fround(Math.max(0, Math.min(1, he + (me - he) * c(K / M) * Math.max(0, Math.min(1, 1 - (ne / M) ** 2)))));
                o[q] = J <= 0 ? { from: y, to: y, weight: 0 } : J >= 1 ? { from: v, to: v, weight: 0 } : { from: y, to: v, weight: J };
            }
        }
        return o;
    }
    const Ld = e => { let t = e % 360; return t > 180 && (t -= 360), t <= -180 && (t += 360), t; }, Vh = (e, t) => Math.atan2(t, e) * 180 / Math.PI;
    function Cm(e, t, n, a, i, s, l) {
        const o = i - e, d = s - t, u = Math.hypot(o, d);
        if (u < 1e-9)
            return [e + n, t];
        const _ = o / u, p = d / u, g = Math.max(Math.abs(n - a) + 1e-6, Math.min(n + a - 1e-6, u)), c = (n * n - a * a + g * g) / (2 * g), v = Math.sqrt(Math.max(0, n * n - c * c));
        return [e + _ * c - p * v * l, t + p * c + _ * v * l];
    }
    function Ff(e, t) {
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
    function Nm(e, t, n, a, i) {
        St(e);
        const s = e.authoring, l = s?.chains?.find(j => j.id === t);
        if (!s || !l || n.length !== 2 || !n.every(Number.isFinite) || !Number.isInteger(a) || a < 1 || a > 128 || !Number.isFinite(i) || i < 1e-8 || i > 1)
            throw new RangeError("Invalid IK request");
        const o = s.bones.find(j => j.id === l.boneIds.at(-1))?.ik;
        o && (a = o.iterations, i = o.tolerance);
        const d = new Set(Sd(s.bones, l.boneIds.at(-1), Math.min(l.boneIds.length, o?.chainLength ?? l.boneIds.length)).map(j => j.id)), u = l.boneIds.filter(j => d.has(j)).map(j => s.bones.find(F => F.id === j)), _ = Object.fromEntries(e.parameters.map(j => [j.id, j.defaultValue])), p = (j, F) => { const N = u[j], q = e.parameters.find(P => P.id === N.parameterId); _[q.id] = Math.min(q.max, Math.max(q.min, F / N.direction)); };
        if (u.length === 2) {
            const j = u[0], F = u[1], N = Th(e, _), q = gs(ff(j.parentId === null ? Hi : N.get(j.parentId)), ...n), [P, ne] = j.head, B = Cm(P, ne, Math.hypot(j.tail[0] - P, j.tail[1] - ne), Math.hypot(F.tail[0] - F.head[0], F.tail[1] - F.head[1]), ...q, o?.bendDirection ? -o.bendDirection : l.bend);
            p(0, Ld(Vh(B[0] - P, B[1] - ne) - Vh(j.tail[0] - P, j.tail[1] - ne))), p(1, Ld(Vh(q[0] - B[0], q[1] - B[1]) - Vh(F.tail[0] - F.head[0], F.tail[1] - F.head[1]) - _[j.parameterId] * j.direction));
        }
        let g = { ..._ }, c = 1 / 0;
        const v = () => { const j = pf(e, _).find(N => N.id === u.at(-1).id).tail, F = Math.hypot(j[0] - n[0], j[1] - n[1]); F < c && (c = F, g = { ..._ }); };
        v();
        const k = pf(e, _), y = u.map(j => k.find(F => F.id === j.id)), M = y.flatMap(j => [...j.head]);
        M.push(...y.at(-1).tail);
        const b = u.map(j => { const F = e.parameters.find(N => N.id === j.parameterId); return Math.min((F.min - _[F.id]) * j.direction, (F.max - _[F.id]) * j.direction); }), E = u.map(j => { const F = e.parameters.find(N => N.id === j.parameterId); return Math.max((F.min - _[F.id]) * j.direction, (F.max - _[F.id]) * j.direction); }), A = Fd(M, n, b, E, a, i);
        return u.forEach((j, F) => { _[j.parameterId] = _[j.parameterId] + A[F] / j.direction; }), v(), { ...e, parameters: e.parameters.map(j => ({ ...j, defaultValue: g[j.id] })) };
    }
    function Ya(e, t) {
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
                const o = Rm(e).find(_ => _.id === s.id)?.positions;
                if (!o)
                    throw new RangeError("Automatic skin requires visible default keyform");
                const u = jm(o, l.map(_ => ({ parent: i.boneIds.indexOf(_.parentId ?? ""), headX: _.head[0], headY: _.head[1], tailX: _.tail[0], tailY: _.tail[1], blend: t.blendWidth })), s.indices).map(_ => _.from === _.to || _.weight <= 0 ? [{ boneId: l[_.from].id, weight: 1 }] : _.weight >= 1 ? [{ boneId: l[_.to].id, weight: 1 }] : [{ boneId: l[_.from].id, weight: 1 - _.weight }, { boneId: l[_.to].id, weight: _.weight }]);
                return { ...e, authoring: { ...n, bones: n.bones.map(_ => ({ ..._, drawableIds: _.drawableIds.filter(p => p !== s.id) })), skins: [...n.skins?.filter(_ => _.meshId !== s.id) ?? [], { meshId: s.id, mode: "joint-angle", vertices: u }] } };
            }
            case "pose.bake": {
                if (!t.meshIds.length || t.meshIds.length > 256 || new Set(t.meshIds).size !== t.meshIds.length)
                    throw new RangeError("Invalid bake mesh selection");
                for (const [o, d] of Object.entries(t.parameters)) {
                    const u = e.parameters.find(_ => _.id === o);
                    if (!u || !Number.isFinite(d) || d < u.min || d > u.max)
                        throw new RangeError("Invalid bake parameter");
                }
                const i = Ha(e, t.parameters), s = new Set(t.meshIds), l = e.meshes.map(o => {
                    if (!s.has(o.id))
                        return o;
                    if (o.forms.length !== 1 || o.grid.axes.length || !ln(o.grid, {}))
                        throw new RangeError("Bake requires a static one-form mesh");
                    const d = i.find(u => u.id === o.id);
                    if (!d)
                        throw new RangeError("Cannot bake hidden mesh");
                    if (n.nativeCascade?.bindings.some(u => u.meshId === o.id)) {
                        const u = Gc(e, o.id)?.sample(t.parameters);
                        return u ? { ...o, forms: [o.forms[0].map((_, p) => _ + u[p])] } : o;
                    }
                    return { ...o, parentId: null, forms: [Float32Array.from(d.positions)] };
                });
                if (t.meshIds.some(o => !e.meshes.some(d => d.id === o)))
                    throw new RangeError("Missing bake mesh");
                return { ...e, meshes: l, authoring: { ...n, bones: n.bones.map(o => ({ ...o, drawableIds: o.drawableIds.filter(d => !s.has(d)) })), ...n.skins ? { skins: n.skins.filter(o => !s.has(o.meshId)) } : {} } };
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
                return Ff(e, i.values);
            }
            case "pose.values": return Ff(e, t.values);
            case "pose.reset": return Ff(e, Object.fromEntries(n.bones.map(i => [i.id, 0])));
            case "skeleton.ik": return Nm(e, t.chainId, t.target, t.iterations, t.tolerance);
        }
    }
    const zm = [{ type: "skeleton.targets.solve", schema: oe({ type: { const: "skeleton.targets.solve" } }), parse(e) { return we(e, ["type"]), { type: "skeleton.targets.solve" }; }, apply(e) { return Mm(e); } }, { type: "rig.bake", schema: oe({ type: { const: "rig.bake" }, meshIds: { type: "array", minItems: 1, maxItems: 256, items: ge }, axes: { type: "array", maxItems: 4, items: oe({ parameterId: ge, keys: { type: "array", minItems: 1, maxItems: 32, items: _t } }) } }), parse(e) {
                if (we(e, ["type", "meshIds", "axes"]), !Array.isArray(e.meshIds) || e.meshIds.length > 256 || !Array.isArray(e.axes) || e.axes.length > 4)
                    throw new RangeError("Bake array budget");
                return { type: "rig.bake", meshIds: e.meshIds.map(ke), axes: e.axes.map(t => {
                        if (we(t, ["parameterId", "keys"]), !Array.isArray(t.keys) || t.keys.length > 32)
                            throw new RangeError("Bake axis budget");
                        return { parameterId: ke(t.parameterId), keys: t.keys.map(Ae) };
                    }) };
            }, apply(e, t) {
                if (t.type !== "rig.bake")
                    throw new RangeError("Command type mismatch");
                return Am(e, t.meshIds, t.axes);
            } }, { type: "skin.smooth", schema: oe({ type: { const: "skin.smooth" }, meshId: ge, vertices: { type: "array", minItems: 1, maxItems: 65536, items: On }, iterations: { type: "integer", minimum: 1, maximum: 50 }, strength: { type: "number", minimum: 0, maximum: 1 } }), parse(e) {
                if (we(e, ["type", "meshId", "vertices", "iterations", "strength"]), !Array.isArray(e.vertices) || e.vertices.length > 65536)
                    throw new RangeError("Vertex budget");
                return { type: "skin.smooth", meshId: ke(e.meshId), vertices: e.vertices.map(tn), iterations: tn(e.iterations), strength: Ae(e.strength) };
            }, apply(e, t) {
                if (t.type !== "skin.smooth")
                    throw new RangeError("Command type mismatch");
                return Td(e, t);
            } }, { type: "skin.weights", schema: oe({ type: { const: "skin.weights" }, meshId: ge, edits: { type: "array", minItems: 1, maxItems: 65536, items: oe({ vertex: On, weights: { type: "array", maxItems: 4, items: oe({ boneId: ge, weight: { type: "number", exclusiveMinimum: 0, maximum: 1 } }) } }) } }), parse(e) {
                if (we(e, ["type", "meshId", "edits"]), !Array.isArray(e.edits) || e.edits.length > 65536)
                    throw new RangeError("Weight edit budget");
                return { type: "skin.weights", meshId: ke(e.meshId), edits: e.edits.map(t => {
                        if (we(t, ["vertex", "weights"]), !Array.isArray(t.weights) || t.weights.length > 4)
                            throw new RangeError("Influence budget");
                        return { vertex: tn(t.vertex), weights: t.weights.map(n => (we(n, ["boneId", "weight"]), { boneId: ke(n.boneId), weight: Ae(n.weight) })) };
                    }) };
            }, apply(e, t) {
                if (t.type !== "skin.weights")
                    throw new RangeError("Command type mismatch");
                return Td(e, t);
            } }, { type: "skin.auto", schema: oe({ type: { const: "skin.auto" }, meshId: ge, chainId: ge, blendWidth: { type: "number", exclusiveMinimum: 0, maximum: 2 } }), parse(e) { return we(e, ["type", "meshId", "chainId", "blendWidth"]), { type: "skin.auto", meshId: ke(e.meshId), chainId: ke(e.chainId), blendWidth: Ae(e.blendWidth) }; }, apply(e, t) {
                if (t.type !== "skin.auto")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.bake", schema: oe({ type: { const: "pose.bake" }, meshIds: { type: "array", minItems: 1, maxItems: 256, items: ge }, parameters: { type: "object", additionalProperties: _t } }), parse(e) {
                if (we(e, ["type", "meshIds", "parameters"]), !Array.isArray(e.meshIds) || e.meshIds.length > 256 || !dn(e.parameters))
                    throw new RangeError("Invalid pose bake");
                return { type: "pose.bake", meshIds: e.meshIds.map(ke), parameters: Object.fromEntries(Object.entries(e.parameters).map(([t, n]) => [t, Ae(n)])) };
            }, apply(e, t) {
                if (t.type !== "pose.bake")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.reset", schema: oe({ type: { const: "pose.reset" } }), parse(e) { return we(e, ["type"]), { type: "pose.reset" }; }, apply(e, t) {
                if (t.type !== "pose.reset")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "chain.remove", schema: oe({ type: { const: "chain.remove" }, chainId: ge }), parse(e) { return we(e, ["type", "chainId"]), { type: "chain.remove", chainId: ke(e.chainId) }; }, apply(e, t) {
                if (t.type !== "chain.remove")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "skin.remove", schema: oe({ type: { const: "skin.remove" }, meshId: ge }), parse(e) { return we(e, ["type", "meshId"]), { type: "skin.remove", meshId: ke(e.meshId) }; }, apply(e, t) {
                if (t.type !== "skin.remove")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.remove", schema: oe({ type: { const: "pose.remove" }, poseId: ge }), parse(e) { return we(e, ["type", "poseId"]), { type: "pose.remove", poseId: ke(e.poseId) }; }, apply(e, t) {
                if (t.type !== "pose.remove")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.apply", schema: oe({ type: { const: "pose.apply" }, poseId: ge }), parse(e) { return we(e, ["type", "poseId"]), { type: "pose.apply", poseId: ke(e.poseId) }; }, apply(e, t) {
                if (t.type !== "pose.apply")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.values", schema: oe({ type: { const: "pose.values" }, values: { type: "object", maxProperties: 256, additionalProperties: _t } }), parse(e) {
                const t = e.type === "pose.put";
                we(e, t ? ["type", "pose"] : ["type", "values"]), t && we(e.pose, ["id", "name", "values"]);
                const n = t ? e.pose : e;
                if (!dn(n.values) || Object.keys(n.values).length > 256)
                    throw new RangeError("Pose value budget");
                const a = Object.fromEntries(Object.entries(n.values).map(([i, s]) => [i, Ae(s)]));
                return t ? { type: "pose.put", pose: { id: ke(n.id), name: ke(n.name), values: a } } : { type: "pose.values", values: a };
            }, apply(e, t) {
                if (t.type !== "pose.values")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "pose.put", schema: oe({ type: { const: "pose.put" }, pose: oe({ id: ge, name: ge, values: { type: "object", maxProperties: 256, additionalProperties: _t } }) }), parse(e) {
                const t = e.type === "pose.put";
                we(e, t ? ["type", "pose"] : ["type", "values"]), t && we(e.pose, ["id", "name", "values"]);
                const n = t ? e.pose : e;
                if (!dn(n.values) || Object.keys(n.values).length > 256)
                    throw new RangeError("Pose value budget");
                const a = Object.fromEntries(Object.entries(n.values).map(([i, s]) => [i, Ae(s)]));
                return t ? { type: "pose.put", pose: { id: ke(n.id), name: ke(n.name), values: a } } : { type: "pose.values", values: a };
            }, apply(e, t) {
                if (t.type !== "pose.put")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "chain.put", schema: oe({ type: { const: "chain.put" }, chain: oe({ id: ge, name: ge, boneIds: { type: "array", minItems: 2, maxItems: 32, items: ge }, bend: { enum: [-1, 1] } }) }), parse(e) {
                we(e, ["type", "chain"]), we(e.chain, ["id", "name", "boneIds", "bend"]);
                const t = e.chain;
                if (!Array.isArray(t.boneIds) || t.boneIds.length > 32 || t.bend !== 1 && t.bend !== -1)
                    throw new RangeError("Invalid chain");
                return { type: "chain.put", chain: { id: ke(t.id), name: ke(t.name), boneIds: t.boneIds.map(ke), bend: t.bend } };
            }, apply(e, t) {
                if (t.type !== "chain.put")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "skin.put", schema: oe({ type: { const: "skin.put" }, skin: oe({ mode: { enum: ["linear", "joint-angle"] }, meshId: ge, vertices: { type: "array", maxItems: 65536, items: { type: "array", maxItems: 4, items: oe({ boneId: ge, weight: { type: "number", exclusiveMinimum: 0, maximum: 1 } }) } } }, ["meshId", "vertices"]) }), parse(e) {
                we(e, ["type", "skin"]), we(e.skin, ["meshId", "vertices", "mode"]);
                const t = e.skin;
                if (!Array.isArray(t.vertices) || t.vertices.length > 65536)
                    throw new RangeError("Skin vertex budget");
                const n = t.vertices.map(a => {
                    if (!Array.isArray(a) || a.length > 4)
                        throw new RangeError("Influence budget");
                    return a.map(i => (we(i, ["boneId", "weight"]), { boneId: ke(i.boneId), weight: Ae(i.weight) }));
                });
                if (t.mode !== void 0 && t.mode !== "linear" && t.mode !== "joint-angle")
                    throw new RangeError("Unknown skin mode");
                return { type: "skin.put", skin: { meshId: ke(t.meshId), vertices: n, ...t.mode !== void 0 ? { mode: t.mode } : {} } };
            }, apply(e, t) {
                if (t.type !== "skin.put")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "skeleton.ik", schema: oe({ type: { const: "skeleton.ik" }, chainId: ge, target: fo, iterations: { type: "integer", minimum: 1, maximum: 128 }, tolerance: { type: "number", minimum: 1e-8, maximum: 1 } }), parse(e) {
                if (we(e, ["type", "chainId", "target", "iterations", "tolerance"]), !Array.isArray(e.target) || e.target.length !== 2)
                    throw new RangeError("Expected IK target");
                return { type: "skeleton.ik", chainId: ke(e.chainId), target: [Ae(e.target[0]), Ae(e.target[1])], iterations: tn(e.iterations), tolerance: Ae(e.tolerance) };
            }, apply(e, t) {
                if (t.type !== "skeleton.ik")
                    throw new RangeError("Command type mismatch");
                return Ya(e, t);
            } }, { type: "bone.remove", schema: oe({ type: { const: "bone.remove" }, boneId: ge }), parse(e) { return we(e, ["type", "boneId"]), { type: "bone.remove", boneId: ke(e.boneId) }; }, apply(e, t) {
                if (t.type !== "bone.remove")
                    throw new RangeError("Command type mismatch");
                {
                    const n = e.authoring;
                    if (!n?.bones.some(a => a.id === t.boneId))
                        throw new RangeError("Missing bone");
                    return { ...e, authoring: { ...n, bones: n.bones.filter(a => a.id !== t.boneId) } };
                }
            } }, { type: "bone.put", schema: oe({ type: { const: "bone.put" }, bone: oe({ deformerId: ge, ikTarget: { type: "object", properties: { x: _t, y: _t, enabled: { type: "boolean" } }, required: ["x", "y", "enabled"], additionalProperties: !1 }, ik: { type: "object", properties: { chainLength: { type: "integer", minimum: 1, maximum: 32 }, iterations: { type: "integer", minimum: 1, maximum: 256 }, tolerance: { type: "number", minimum: 1e-8, maximum: 1 }, bendDirection: { enum: [-1, 0, 1] } }, required: ["chainLength", "iterations", "tolerance", "bendDirection"], additionalProperties: !1 }, id: ge, name: ge, parentId: uo, head: fo, tail: fo, parameterId: ge, direction: { enum: [-1, 1] }, minAngle: _t, maxAngle: _t, drawableIds: { type: "array", maxItems: 256, items: ge } }, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"]) }), parse(e) {
                we(e, ["type", "bone"]), we(e.bone, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds", "role", "side", "ik", "ikTarget", "deformerId"]);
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
            } }], eu = [...Cp, ...Np, ...Op, ...Sp, ...Fp, ...Dp, ...Bp, ...Hp, ...d1, ...f1, ...Qp, ...E1, ..._1, ...$1, ...bp, ...em, ...tm, ...K1, ...H1, ...bf, ...nm, ...am, ...C1, ...z1, ...N1, ...gm, ...wm, ...bm, ...td, ...Im, ...zm], Dd = new Map(eu.map(e => [e.type, e]));
    for (const e of eu)
        if (e.schema.properties.type.const !== e.type)
            throw new Error("Command schema/name mismatch");
    if (Dd.size !== eu.length)
        throw new Error("Duplicate built-in command");
    const Bd = eu.filter(e => e.type !== "mesh.object.merge");
    Bd.map(e => e.schema), Object.freeze(Bd.map(e => e.type));
    function Om(e, t) {
        if (t.type === "rig.regenerate")
            return Kc(e, t);
        if (e.authoring?.nativeCascade && t.type !== "native_cascade.put" && /^(warp|swing)\./.test(t.type))
            throw new RangeError("Remove native cascade before editing legacy rig geometry");
        const n = e.authoring?.glues ?? [], a = e.authoring?.warps ?? [], i = "meshId" in t ? t.meshId : t.type === "mesh.put" ? t.mesh.id : null;
        if (i && n.some(l => l.meshA === i || l.meshB === i) && (t.type === "mesh.put" || t.type === "mesh.edge.split" && t.seamPolicy !== "preserve" || t.type === "mesh.vertices.duplicate" && t.seamPolicy === void 0))
            throw new RangeError("Remove glue before topology or inverse editing; remapping not supported");
        if (i && a.some(l => l.meshIds.includes(i)) && t.type === "vertex.move")
            throw new RangeError("Warp inverse canvas editing unsupported; edit local form instead");
        if (t.type === "rig.bake" && ((e.authoring?.warps?.length ?? 0) > 0 || (e.authoring?.glues?.length ?? 0) > 0))
            throw new RangeError("Warp/glue bake is unsupported; avoid applying deformation twice");
        if (t.type === "deformation.put" || t.type === "deformation.remove")
            return Ap(e, t);
        const s = Dd.get(t.type);
        if (!s)
            throw new RangeError("Unsupported command");
        return s.apply(e, t);
    }
    function Sm(e, t) {
        const n = e.authoring;
        if (!n)
            throw new RangeError("Expected source artwork");
        const a = [...e.meshes], i = new Set([...a.map(d => d.id), ...e.rotations.map(d => d.id), ...e.parameters.map(d => d.id), ...n.bones.map(d => d.id), ...(n.nativeCascade?.deformers ?? []).map(d => d.id)]), s = [];
        let l = 8388608;
        const o = n.layers.map(d => {
            if (d.kind !== "raster" || !d.textureId)
                return d;
            const u = { layerId: d.id, name: d.name };
            if (d.meshId)
                return s.push({ ...u, issue: "bound" }), d;
            const _ = e.textures?.find(c => c.id === d.textureId), p = (_?.width ?? 0) * (_?.height ?? 0);
            if (a.length >= 256 || t.mode !== "rectangle" && (p > l || p > 1048576))
                return s.push({ ...u, issue: "budget" }), d;
            l -= p;
            let g = `mesh-${d.id}`;
            for (let c = 1; i.has(g); c++)
                g = `mesh-${d.id}-${c}`;
            try {
                if (t.mode === "rectangle") {
                    const E = Om(e, { type: "artmesh.create", layerId: d.id, meshId: g });
                    return i.add(g), a.push(E.meshes.at(-1)), s.push({ ...u, meshId: g }), { ...d, meshId: g };
                }
                const c = dd(e, d, { ...t, id: g }), { width: v, height: k } = n.canvas, y = c.forms[0].map((E, A) => A % 2 === 0 ? E / v * 2 - 1 : 1 - E / k * 2);
                for (let E = 0; E < c.indices.length; E += 3) {
                    const A = 2 * c.indices[E], j = 2 * c.indices[E + 1], F = 2 * c.indices[E + 2];
                    (y[j] - y[A]) * (y[F + 1] - y[A + 1]) < (y[j + 1] - y[A + 1]) * (y[F] - y[A]) && ([c.indices[E + 1], c.indices[E + 2]] = [c.indices[E + 2], c.indices[E + 1]]);
                }
                const M = { ...c, forms: [y] }, b = { ...d, meshId: g };
                return St({ ...e, meshes: [...a, M], authoring: { ...n, layers: n.layers.map(E => E.id === d.id ? b : E) } }), i.add(g), a.push(M), s.push({ ...u, meshId: g }), b;
            }
            catch (c) {
                return s.push({ ...u, issue: "generation", detail: c instanceof Error ? c.message : String(c) }), d;
            }
        });
        return { document: { ...e, meshes: a, authoring: { ...n, layers: o } }, results: s };
    }
    self.onmessage = ({ data: e }) => {
        try {
            self.postMessage({ preview: Sm(...e) });
        }
        catch (t) {
            self.postMessage({ error: String(t) });
        }
    };
})();
