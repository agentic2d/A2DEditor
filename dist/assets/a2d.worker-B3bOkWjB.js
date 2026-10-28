(function () {
    "use strict";
    function ye(r, e) {
        const s = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(m => !i.includes(m)))
                throw new RangeError("Invalid expression fields");
        };
        if (s(r, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof r.id != "string" || !r.id.length || r.id.length > 256 || typeof r.name != "string" || !r.name.length || r.name.length > 256 || ![r.fadeIn, r.fadeOut].every(n => Number.isFinite(n) && n >= 0) || !Array.isArray(r.parameters) || r.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const a = new Set;
        for (const n of r.parameters) {
            if (s(n, ["parameterId", "value", "blend"]), a.has(n.parameterId) || !e.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.value) || !["Add", "Multiply", "Overwrite"].includes(n.blend))
                throw new RangeError("Invalid expression parameter");
            a.add(n.parameterId);
        }
    }
    function Je(r) {
        const e = r.authoring?.expressions ?? [];
        if (!Array.isArray(e) || e.length > 128)
            throw new RangeError("Expression budget");
        const s = new Set;
        for (const a of e) {
            if (ye(a, r), s.has(a.id))
                throw new RangeError("Duplicate expression");
            s.add(a.id);
        }
    }
    function We(r, e, s, a) {
        if (r.length > 256e3)
            throw new RangeError("Expression JSON budget");
        const n = JSON.parse(r);
        if (!n || n.Type !== "a2deditor Expression" || !Array.isArray(n.Parameters) || n.Parameters.length > 256 || Object.keys(n).some(m => !["Type", "FadeInTime", "FadeOutTime", "Parameters"].includes(m)))
            throw new RangeError("Invalid exp3");
        const i = { id: e, name: s, fadeIn: n.FadeInTime ?? 1, fadeOut: n.FadeOutTime ?? 1, parameters: n.Parameters.map(m => {
                if (!m || typeof m != "object" || Object.keys(m).some(o => !["Id", "Value", "Blend"].includes(o)))
                    throw new RangeError("Invalid exp3 parameter");
                return { parameterId: m.Id, value: m.Value, blend: m.Blend ?? "Add" };
            }) };
        return ye(i, a), i;
    }
    const ee = "a2deditor";
    function te(r) { return r === ee; }
    function He(r) {
        const e = r.rigPhysics;
        if (e === void 0)
            return;
        const s = (m, o) => {
            if (!m || typeof m != "object" || Array.isArray(m) || Object.keys(m).some(h => !o.includes(h)))
                throw new RangeError("Invalid physics fields");
        }, a = m => {
            if (typeof m != "number" || !Number.isFinite(m) || !Number.isFinite(Math.fround(m)) || Math.abs(m) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (s(e, ["version", "fps", "groups"]), e.version !== 1 || e.fps !== null && (!Number.isFinite(e.fps) || e.fps < 1 || e.fps > 240) || !Array.isArray(e.groups) || e.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const n = new Set, i = new Set(r.parameters.map(m => m.id));
        for (const m of e.groups) {
            if (s(m, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof m.id != "string" || !m.id.trim() || m.id.length > 256 || n.has(m.id) || typeof m.name != "string" || !m.name.trim() || m.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (n.add(m.id), !Array.isArray(m.segments) || m.segments.length < 1 || m.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const h of m.segments) {
                if (s(h, ["length", "mobility", "delay", "acceleration"]), Object.values(h).forEach(a), !(h.length > 0) || !(h.delay > 0) || h.mobility < 0 || h.mobility > 1 || h.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(h).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const o = m.normalization;
            if (s(o, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(o).forEach(a), Object.keys(o).length !== 6 || !(o.positionMin < o.positionMax) || o.positionDefault < o.positionMin || o.positionDefault > o.positionMax || !(o.angleMin < o.angleMax) || o.angleDefault < o.angleMin || o.angleDefault > o.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [h, t] of [[m.inputs, !1], [m.outputs, !0]]) {
                if (!Array.isArray(h) || h.length > 64)
                    throw new RangeError("Physics link budget");
                const d = new Set;
                for (const c of h) {
                    if (s(c, t ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !i.has(c.parameter) || d.has(c.parameter) || !Number.isFinite(c.weight) || c.weight < 0 || c.weight > 100 || !["x", "angle"].includes(c.type) || typeof c.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (d.add(c.parameter), t) {
                        const l = c;
                        if (!Number.isInteger(l.vertex) || l.vertex < 1 || l.vertex > m.segments.length || !Number.isFinite(l.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function qe(r) {
        const e = r.viewAssets;
        if (e) {
            if (Object.keys(e).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const s of [e.references, e.materials]) {
                if (!Array.isArray(s) || s.length > 256)
                    throw new RangeError("View asset budget");
                const a = new Set;
                for (const n of s) {
                    if (Object.keys(n).some(i => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(i)) || n.flipX !== void 0 && typeof n.flipX != "boolean" || n.flipY !== void 0 && typeof n.flipY != "boolean" || n.pins !== void 0 && (!Array.isArray(n.pins) || n.pins.length > 256 || n.pins.some(i => !i || typeof i != "object" || !Object.keys(i).length || Object.entries(i).some(([m, o]) => !r.parameters.some(h => h.id === m && o >= h.min && o <= h.max) || !Number.isFinite(o)))) || !n.id?.trim() || a.has(n.id) || !r.textures?.some(i => i.id === n.textureId) || !Number.isFinite(n.rotation) || !Number.isFinite(n.opacity) || n.opacity < 0 || n.opacity > 1 || !n.rect || Object.keys(n.rect).sort().join() !== "height,left,top,width" || !Object.values(n.rect).every(Number.isFinite) || n.rect.width <= 0 || n.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    a.add(n.id);
                }
            }
        }
    }
    function Ze(r) {
        const e = r.deformPaths ?? [];
        if (!Array.isArray(e) || e.length > 4096)
            throw new RangeError("Path budget");
        const s = new Set;
        for (const a of e) {
            const n = r.meshes.find(i => i.id === a.drawableId);
            if (!n || !a.id?.trim() || s.has(a.id) || Object.keys(a).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(a.width) || a.width < 0 || !Number.isFinite(a.hardness) || a.hardness < 0 || a.hardness > 100 || ![2, 3].includes(a.editLevel) || typeof a.closed != "boolean" || !Array.isArray(a.points) || a.points.length < (a.closed ? 3 : 2) || a.points.length > 128)
                throw new RangeError("Invalid deform path");
            s.add(a.id);
            for (const i of a.points) {
                if (Object.keys(i).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof i.corner != "boolean" || ![i.a, i.b, i.c].every(o => Number.isInteger(o) && o >= 0 && o < n.forms[0].length / 2) || ![i.wa, i.wb, i.wc].every(Number.isFinite) || Math.abs(i.wa + i.wb + i.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let m = !1;
                for (let o = 0; o < n.indices.length; o += 3)
                    n.indices[o] === i.a && n.indices[o + 1] === i.b && n.indices[o + 2] === i.c && (m = !0);
                if (!m)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function be(r, e) {
        const s = [], a = new Set;
        for (; e !== null;) {
            if (a.has(e))
                throw new RangeError("Material folder cycle");
            a.add(e);
            const n = r.folders.find(i => i.id === e);
            if (!n)
                throw new RangeError("Missing material folder");
            s.push(n), e = n.parentId;
        }
        return s;
    }
    function Ie(r) {
        if (!r || typeof r != "object" || Object.keys(r).some(m => !["folders", "items"].includes(m)) || !Array.isArray(r.folders) || !Array.isArray(r.items) || r.folders.length > 4096 || r.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(r)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const m of [...r.folders, ...r.items])
            if (m.tags !== void 0 && (!Array.isArray(m.tags) || m.tags.length > 32 || new Set(m.tags).size !== m.tags.length || m.tags.some(o => typeof o != "string" || !o || o.length > 64 || /[\s,;#]/u.test(o) || [...o].some(h => h.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const e = new Set, s = m => typeof m == "string" && m.length > 0 && m.length <= 1024 && ![...m].some(o => o.charCodeAt(0) < 32 || o.charCodeAt(0) === 127);
        for (const m of [...r.folders, ...r.items]) {
            if (!m || typeof m != "object" || !s(m.id) || !s(m.name) || e.has(m.id))
                throw new RangeError("Invalid material metadata");
            e.add(m.id);
        }
        const a = m => s(m) && ![".", ".."].includes(m) && !/[\\/:]/.test(m), n = new Set;
        for (const m of r.folders) {
            if (Object.keys(m).some(h => !["id", "name", "parentId", "tags"].includes(h)) || !a(m.name) || m.parentId !== null && !s(m.parentId))
                throw new RangeError("Invalid material folder");
            const o = JSON.stringify([m.parentId, m.name]);
            if (n.has(o))
                throw new RangeError("Duplicate material folder");
            n.add(o), be(r, m.id);
        }
        const i = new Set;
        for (const m of r.items) {
            if (Object.keys(m).some(d => !["id", "name", "folderId", "path", "tags", "placement"].includes(d)) || !a(m.name) || m.folderId !== null && !s(m.folderId) || !s(m.path) || m.path.includes("\\") || m.path.includes(":") || m.path.split("/").some(d => !d || d === "." || d === ".."))
                throw new RangeError("Invalid material path");
            const o = m.path.split("/"), h = o.pop(), t = be(r, m.folderId).reverse().map(d => d.name).join("/");
            if (o.join("/") !== t || h.replace(/\.[^.]+$/, "") !== m.name || i.has(m.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (m.placement != null) {
                const d = m.placement;
                if (Object.keys(d).sort().join(",") !== "height,left,top,width" || !Object.values(d).every(Number.isFinite) || d.width <= 0 || d.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            i.add(m.path);
        }
    }
    function Ye(r) {
        const e = r.authoring?.swingAuthors;
        if (e === void 0)
            return;
        if (!Array.isArray(e))
            throw new RangeError("Invalid swing authors");
        const s = new Set, a = (i, m) => {
            if (!i || Object.keys(i).sort().join() !== [...m].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, n = i => {
            if (!Array.isArray(i) || i.some(m => typeof m != "string" || !m.trim()) || new Set(i).size !== i.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const i of e) {
            if (a(i, ["id", "name", "targets", "motions", "journal"]), typeof i.id != "string" || !i.id.trim() || s.has(i.id) || typeof i.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (s.add(i.id), n(i.targets), !i.targets.length || !Array.isArray(i.motions) || !i.motions.length || i.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const m = new Set;
            for (const o of i.motions) {
                if (a(o, ["config", "parameterIds", "generatedIds"]), n(o.parameterIds), n(o.generatedIds), !o.generatedIds.length || m.has(o.config.kind))
                    throw new RangeError("Invalid swing author direction");
                m.add(o.config.kind);
                for (const h of o.generatedIds) {
                    const t = r.authoring?.swings?.find(d => d.id === h);
                    if (!t || t.authorGroup !== i.id || JSON.stringify(t.swingAuthor) !== JSON.stringify(o.config) || JSON.stringify(t.swingNative?.parameterIds) !== JSON.stringify(o.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(i.journal))
                throw new RangeError("Invalid swing author journal");
            for (const o of i.journal)
                a(o, ["added", "removed"]), n(o.added), n(o.removed);
        }
    }
    function Xe(r) {
        const e = r.authoring?.hairPhysics;
        if (e === void 0)
            return;
        if (!Array.isArray(e) || e.length > 32)
            throw new RangeError("Hair physics budget");
        const s = new Set;
        for (const a of e) {
            if (!a || typeof a.id != "string" || !a.id || s.has(a.id) || !r.parameters.some(n => n.id === a.output) || !Array.isArray(a.inputs) || a.inputs.length !== 4 || a.inputs.some(n => !r.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.weight) || n.weight < 0 || n.weight > 100 || !["X", "Angle"].includes(n.type) || typeof n.reflect != "boolean") || !a.normalization || [a.normalization.position, a.normalization.angle].some(n => !Array.isArray(n) || n.length !== 3 || !n.every(Number.isFinite) || !(n[0] < n[1] && n[1] < n[2])) || !Array.isArray(a.vertices) || a.vertices.length !== 2 || a.vertices.some(n => ![n.x, n.y, n.mobility, n.delay, n.acceleration, n.radius].every(Number.isFinite) || n.mobility < 0 || n.mobility > 1 || n.radius < 0 || n.delay < 0) || a.vertexIndex !== 1 || ![a.scale, a.weight, a.angleScale].every(Number.isFinite) || typeof a.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            s.add(a.id);
        }
    }
    const Ke = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function Qe(r) {
        if (!Array.isArray(r) || r.some(s => typeof s != "string"))
            throw new RangeError("Expected tag strings");
        const e = [...new Set(r.map(s => (() => { const a = s.normalize("NFKC").trim().replace(/\s+/g, " "); return Ke.has(a.toLowerCase()) ? a.toLowerCase() : a; })()))];
        if (e.some(s => !s || s.length > 48 || /[,\p{Cc}]/u.test(s)))
            throw new RangeError("Invalid layer tags");
        return e;
    }
    function er(r) {
        if (Array.isArray(r) && r.includes("left") && r.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(Qe(r)) !== JSON.stringify(r))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const rr = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]].map(([r]) => r);
    function Ee(r) {
        if (!r || Object.keys(r).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(r.type) || ![...rr, "UNKNOWN"].includes(r.role) || !["LEFT", "RIGHT", "NONE"].includes(r.side) || typeof r.parameter != "string" || !Number.isSafeInteger(r.switch_id) || r.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function tr(r, e) {
        if (!r || Object.keys(r).filter(a => a !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof r.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const s = new Set(e.map(a => a.id));
        for (const a of [r.layerIds, r.referenceLayerIds, r.refreshLayerIds])
            if (!Array.isArray(a) || new Set(a).size !== a.length || a.some(n => !s.has(n)))
                throw new RangeError("Invalid generation layer IDs");
        if (!r.pendingClassifications || typeof r.pendingClassifications != "object" || Array.isArray(r.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [a, n] of Object.entries(r.pendingClassifications)) {
            if (!r.generated || !r.layerIds.includes(a) || r.referenceLayerIds.includes(a))
                throw new RangeError("Pending classification requires generated layer");
            Ee(n);
        }
        if (r.refreshLayerIds.some(a => !r.generated || !r.layerIds.includes(a) || r.referenceLayerIds.includes(a)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function nr(r) {
        const e = Float32Array.from(r);
        for (let s = 0; s < e.length; s++)
            if (!Number.isFinite(e[s]) || s > 0 && e[s] <= e[s - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return e;
    }
    const sr = 1e6;
    function H(r) {
        const e = new Set;
        let s = 1;
        return { axes: r.map(n => {
                if (!n.parameterId || e.has(n.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                e.add(n.parameterId);
                const i = nr(n.keys);
                if (!i.length)
                    throw new RangeError("Grid axis must have keys");
                if (s *= i.length, !Number.isSafeInteger(s) || s > sr)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: n.parameterId, keys: i };
            }), cellCount: s };
    }
    function ir(r) {
        if (!r || r.schemaVersion !== 1 || !Array.isArray(r.meshes) || r.meshes.length > 256 || Object.keys(r).some(n => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(n)))
            throw new RangeError("Invalid generated rig");
        const e = r.meshes.map(n => {
            if (!n || Object.keys(n).some(i => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(i)) || !Array.isArray(n.grid) || n.grid.length > 4 || n.grid.some(i => !i || Object.keys(i).sort().join() !== "keys,parameterId" || typeof i.parameterId != "string" || !Array.isArray(i.keys) || i.keys.length > 256 || i.keys.some(m => typeof m != "number" || !Number.isFinite(m))) || !Array.isArray(n.indices) || n.indices.length > 393216 || n.indices.some(i => !Number.isInteger(i) || i < 0 || i > 65535) || !Array.isArray(n.forms) || n.forms.length > 256 || n.forms.some(i => !Array.isArray(i) || i.length > 131072 || i.some(m => typeof m != "number" || !Number.isFinite(m))) || n.uvs !== void 0 && (!Array.isArray(n.uvs) || n.uvs.some(i => typeof i != "number" || !Number.isFinite(i))))
                throw new RangeError("Invalid generated mesh");
            return { ...n, grid: H(n.grid), forms: n.forms.map(i => new Float32Array(i)), indices: new Uint16Array(n.indices), uvs: n.uvs ? new Float32Array(n.uvs) : void 0 };
        }), s = { schemaVersion: 1, parameters: structuredClone(r.parameters), rotations: structuredClone(r.rotations), meshes: e, ...r.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(r.nativeCascade) } } : {} }, a = [...new Set(s.meshes.flatMap(n => n.textureId === void 0 ? [] : [n.textureId]))];
        return j({ ...s, textures: a.map(n => ({ id: n, width: 1, height: 1, rgba: new Uint8Array(4) })) }), s;
    }
    function or(r) {
        if (r !== void 0) {
            if (!r || Object.keys(r).some(e => !["baseline", "generation", "version", "issues"].includes(e)) || r.version !== 1 || !Number.isSafeInteger(r.generation) || r.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (r.issues !== void 0 && (!Array.isArray(r.issues) || r.issues.length > 4096 || r.issues.some(e => !e || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(e.kind) || typeof e.target != "string" || e.field !== void 0 && typeof e.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            ir(r.baseline);
        }
    }
    function ar(r) {
        const e = r.authoring?.objectChannelOverrides;
        if (e === void 0)
            return;
        if (!Array.isArray(e) || e.length > 768)
            throw new RangeError("Override budget");
        const s = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(m => !i.includes(m)))
                throw new RangeError("Invalid override fields");
        }, a = new Set;
        for (const n of e) {
            s(n, ["target", "channels"]), s(n.target, ["kind", "id"]);
            const { kind: i, id: m } = n.target, o = i === "mesh" ? r.meshes : i === "part" ? r.authoring?.parts : i === "glue" ? r.authoring?.glues : void 0;
            if (typeof m != "string" || !o?.some(t => t.id === m))
                throw new RangeError("Missing override target");
            const h = `${i}:${m}`;
            if (a.has(h))
                throw new RangeError("Duplicate override target");
            a.add(h), s(n.channels, i === "glue" ? ["intensity"] : i === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [t, d] of Object.entries(n.channels))
                if (t === "positions") {
                    const c = r.meshes.find(l => l.id === m)?.forms[0]?.length ?? 0;
                    if (i !== "mesh" || !Array.isArray(d) || d.length !== c || c < 6 || c > 131072 || c % 2 || Array.from(d).some(l => typeof l != "number" || !Number.isFinite(Math.fround(l))))
                        throw new RangeError("Invalid override positions");
                }
                else if (t === "visible" || t === "culling" || t === "invertMask") {
                    if (typeof d != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (t === "multiply" || t === "screen") {
                    if (!Array.isArray(d) || d.length !== 3 || d.some(c => !Number.isFinite(c) || c < 0 || c > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof d != "number" || !Number.isFinite(d) || t !== "drawOrder" && (d < 0 || d > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function dr(r) {
        const e = r.authoring?.objectBlendShapes;
        if (e === void 0)
            return;
        const s = () => { throw new RangeError("Invalid object blend shape"); }, a = (t, d, c = []) => { (!t || typeof t != "object" || Array.isArray(t) || d.some(l => !(l in t)) || Object.keys(t).some(l => ![...d, ...c].includes(l))) && s(); }, n = t => typeof t == "number" && Number.isFinite(t), i = t => n(t) && t >= 0 && t <= 1, m = t => r.parameters.find(d => d.id === t) ?? s();
        (!Array.isArray(e) || e.length > 1024) && s();
        const o = new Set;
        let h = 0;
        for (const t of e) {
            a(t, ["id", "target", "binding"]), (typeof t.id != "string" || !t.id.length || t.id.length > 256 || o.has(t.id)) && s(), o.add(t.id), a(t.target, ["kind", "id"]);
            const { kind: d, id: c } = t.target;
            typeof c != "string" && s();
            const l = r.meshes.find(u => u.id === c);
            (d === "mesh" ? l : d === "part" ? r.authoring?.parts?.find(u => u.id === c) : d === "glue" && r.authoring?.glues?.find(u => u.id === c)) || s();
            const f = t.binding;
            a(f, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const g = m(f.parameterId);
            (!Array.isArray(f.keys) || f.keys.length < 2 || f.keys.length > 64 || f.keys.some((u, p) => !n(u) || u < g.min || u > g.max || p > 0 && u <= f.keys[p - 1]) || !Number.isInteger(f.neutralIndex) || f.neutralIndex < 0 || f.neutralIndex >= f.keys.length || !Array.isArray(f.forms) || f.forms.length !== f.keys.length || f.forms[f.neutralIndex] !== null) && s();
            for (const u of f.forms)
                if (u !== null) {
                    a(u, [], d === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : d === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(u).length || s();
                    for (const p of ["opacity", "intensity"])
                        u[p] !== void 0 && !i(u[p]) && s();
                    u.drawOrder !== void 0 && (!n(u.drawOrder) || Math.abs(u.drawOrder) > 1e6) && s();
                    for (const p of ["multiply", "screen"])
                        u[p] !== void 0 && (!Array.isArray(u[p]) || u[p].length !== 3 || !u[p].every(i)) && s();
                    u.positions !== void 0 && (!Array.isArray(u.positions) || u.positions.length !== l.forms[0].length || !u.positions.every(n)) && s(), h += (u.positions?.length ?? 0) + 9, h > 1e6 && s();
                }
            if (f.limits !== void 0) {
                (!Array.isArray(f.limits) || f.limits.length > 64) && s();
                const u = new Set;
                for (const p of f.limits) {
                    a(p, ["parameterId", "points"]);
                    const y = m(p.parameterId);
                    u.has(p.parameterId) && s(), u.add(p.parameterId), (!Array.isArray(p.points) || !p.points.length || p.points.length > 64) && s(), p.points.forEach((I, w) => { a(I, ["value", "weight"]), (!n(I.value) || I.value < y.min || I.value > y.max || !i(I.weight) || w > 0 && I.value <= p.points[w - 1].value) && s(); });
                }
            }
        }
    }
    function ve(r) {
        const e = r.authoring?.nativeCascade;
        if (!e)
            return;
        const s = (t, d, c = []) => {
            if (!t || typeof t != "object" || Array.isArray(t) || d.some(l => !(l in t)) || Object.keys(t).some(l => ![...d, ...c].includes(l)))
                throw new RangeError(`Invalid native cascade fields: expected ${d.join(",")}; got ${Object.keys(t ?? {}).join(",")}`);
        };
        if (s(e, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), e.coordinateSpace !== "cubism-y-down" || !Array.isArray(e.deformers) || e.deformers.length > 256 || !Array.isArray(e.bindings) || e.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const a = new Set;
        let n = 0;
        for (const t of e.deformers) {
            if (s(t, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof t.id != "string" || !t.id || t.id.length > 128 || a.has(t.id) || !["warp", "rotation"].includes(t.type))
                throw new RangeError("Native cascade node");
            if (t.partId != null && !r.authoring?.parts?.some(f => f.id === t.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const f of ["enabled", "visible"])
                if (t[f] !== void 0 && typeof t[f] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (a.add(t.id), t.parentId !== null && typeof t.parentId != "string")
                throw new RangeError("Native parent ID");
            if (t.baseAngle !== void 0 && !Number.isFinite(t.baseAngle))
                throw new RangeError("Native base angle");
            if (t.type === "warp" && (!Number.isInteger(t.rows) || !Number.isInteger(t.columns) || t.rows < 1 || t.columns < 1 || t.rows > 64 || t.columns > 64 || typeof t.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in t) {
                const f = t.geometryOverrides;
                s(f, [], t.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const g = p => typeof p == "number" && Number.isFinite(p) && Number.isFinite(Math.fround(p)), u = (p, y) => {
                    if (!Array.isArray(p) || p.length !== y || Object.keys(p).length !== y)
                        return !1;
                    for (let I = 0; I < y; I++)
                        if (!Object.prototype.hasOwnProperty.call(p, I) || !g(p[I]))
                            return !1;
                    return !0;
                };
                if (!f || "origin" in f && !u(f.origin, 2) || "angleDegrees" in f && !g(f.angleDegrees) || "scale" in f && (!g(f.scale) || f.scale < 0) || "controlPoints" in f && !u(f.controlPoints, 2 * (t.rows + 1) * (t.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (t.channelOverrides) {
                s(t.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const f = t.channelOverrides;
                if (f.opacity !== void 0 && (!Number.isFinite(f.opacity) || f.opacity < 0 || f.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const g of ["multiplyColor", "screenColor"])
                    if (f[g] !== void 0 && (!Array.isArray(f[g]) || f[g].length !== 4 || f[g].some(u => !Number.isFinite(u) || u < 0 || u > 1)))
                        throw new RangeError("Native override color");
                for (const g of ["reflectX", "reflectY"])
                    if (f[g] !== void 0 && (t.type !== "rotation" || typeof f[g] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (t.channelGrids !== void 0) {
                s(t.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [f, g] of Object.entries(t.channelGrids)) {
                    if (s(g, ["axes", "cells"]), !Array.isArray(g.axes) || g.axes.length > 8 || !Array.isArray(g.cells))
                        throw new RangeError("Native channel grid");
                    let u = 1;
                    const p = new Set;
                    for (const w of g.axes) {
                        s(w, ["parameterId", "keys"]);
                        const b = r.parameters.find(E => E.id === w.parameterId);
                        if (!b || p.has(w.parameterId) || !Array.isArray(w.keys) || !w.keys.length || w.keys.some((E, R) => typeof E != "number" || !Number.isFinite(Math.fround(E)) || E < b.min || E > b.max || Math.fround(E) < b.min || Math.fround(E) > b.max || R > 0 && Math.fround(E) <= Math.fround(w.keys[R - 1])))
                            throw new RangeError("Native channel axis");
                        if (p.add(w.parameterId), u *= w.keys.length, !Number.isSafeInteger(u) || u > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (n += u, n > 262144 || g.cells.length > u)
                        throw new RangeError("Native channel global budget");
                    const y = new Set, I = w => typeof w == "number" && Number.isFinite(w) && w >= 0 && w <= 1;
                    for (const w of g.cells) {
                        if (s(w, ["coordinate", "form"]), !Array.isArray(w.coordinate) || w.coordinate.length !== g.axes.length || w.coordinate.some((b, E) => !Number.isInteger(b) || b < 0 || b >= g.axes[E].keys.length) || y.has(w.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (y.add(w.coordinate.join(",")), f === "reflectX" || f === "reflectY") {
                            if (s(w.form, ["kind", "flag"]), w.form.kind !== "Flag" || typeof w.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (f === "opacity") {
                            if (s(w.form, ["kind", "value"]), w.form.kind !== "Scalar" || !I(w.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (s(w.form, ["kind", "color"]), w.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (s(w.form.color, ["red", "green", "blue"]), !Object.values(w.form.color).every(I))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (s(t.grid, ["axes", "cells"]), !Array.isArray(t.grid.axes) || !Array.isArray(t.grid.cells) || t.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let d = 1;
            const c = new Set;
            for (const f of t.grid.axes) {
                s(f, ["parameterId", "keys"]);
                const g = r.parameters.find(u => u.id === f.parameterId);
                if (!g || c.has(f.parameterId) || !Array.isArray(f.keys) || !f.keys.length || f.keys.some((u, p) => !Number.isFinite(u) || u < g.min || u > g.max || p > 0 && u <= f.keys[p - 1]))
                    throw new RangeError("Native axis");
                c.add(f.parameterId), d *= f.keys.length;
            }
            if (!Number.isSafeInteger(d) || d > 65536 || d !== t.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const l = new Set;
            for (const f of t.grid.cells) {
                if (s(f, ["coordinate", "form"]), !Array.isArray(f.coordinate) || f.coordinate.length !== t.grid.axes.length || f.coordinate.some((u, p) => !Number.isInteger(u) || u < 0 || u >= t.grid.axes[p].keys.length) || l.has(f.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                l.add(f.coordinate.join(",")), s(f.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const g = f.form;
                for (const u of ["angleDegrees", "scale", "opacity"])
                    if (g[u] !== void 0 && (!Number.isFinite(g[u]) || u === "opacity" && (g[u] < 0 || g[u] > 1)))
                        throw new RangeError("Native scalar");
                for (const u of ["reflectX", "reflectY"])
                    if (g[u] !== void 0 && typeof g[u] != "boolean")
                        throw new RangeError("Native flag");
                for (const [u, p] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", t.type === "warp" ? 2 * (t.rows + 1) * (t.columns + 1) : 0]]) {
                    const y = g[u];
                    if (y !== void 0 && (!Array.isArray(y) || y.length !== p || y.some(I => !Number.isFinite(I))))
                        throw new RangeError("Native vector");
                    if ((u === "multiplyColor" || u === "screenColor") && y?.some(I => I < 0 || I > 1))
                        throw new RangeError("Native color range");
                    n += y?.length ?? 0;
                }
                if (t.type === "warp" && !g.controlPoints)
                    throw new RangeError("Missing native control points");
                if (n > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const t of e.deformers) {
            if (t.blendShapes === void 0)
                continue;
            if (!Array.isArray(t.blendShapes) || t.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const d = new Set;
            for (const c of t.blendShapes) {
                s(c, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
                const l = r.parameters.find(f => f.id === c.parameterId);
                if (!l || typeof c.id != "string" || !c.id || d.has(c.id) || !Array.isArray(c.keys) || !Array.isArray(c.forms) || c.keys.length > 64 || c.keys.length !== c.forms.length || !Number.isInteger(c.neutralIndex) || c.neutralIndex < 0 || c.neutralIndex >= c.keys.length || c.keys[c.neutralIndex] !== l.defaultValue || c.keys.some((f, g) => !Number.isFinite(f) || g > 0 && f <= c.keys[g - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (d.add(c.id), c.forms[c.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const f of c.forms) {
                    if (f === null)
                        continue;
                    const g = { ...t, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: f }] } };
                    delete g.blendShapes, ve({ ...r, authoring: { ...r.authoring, nativeCascade: { ...e, deformers: [{ ...g, parentId: null }], bindings: [] } } });
                }
                if (c.limits !== void 0) {
                    if (!Array.isArray(c.limits) || c.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const f of c.limits) {
                        if (s(f, ["parameterId", "points"]), !r.parameters.some(g => g.id === f.parameterId) || !Array.isArray(f.points) || !f.points.length || f.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let g = 0; g < f.points.length; g++) {
                            const u = f.points[g];
                            if (s(u, ["value", "weight"]), !Number.isFinite(u.value) || !Number.isFinite(u.weight) || u.weight < 0 || u.weight > 1 || g > 0 && u.value <= f.points[g - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const i = new Set, m = new Set, o = t => {
            if (m.has(t))
                return;
            const d = e.deformers.find(c => c.id === t);
            if (!d)
                throw new RangeError("Missing native parent");
            if (i.has(t))
                throw new RangeError("Native cascade cycle");
            i.add(t), d.parentId !== null && o(d.parentId), i.delete(t), m.add(t);
        };
        for (const t of e.deformers)
            o(t.id);
        const h = new Set;
        for (const t of e.bindings) {
            s(t, ["meshId", "parentId"]);
            const d = r.meshes.find(c => c.id === t.meshId);
            if (!d || h.has(t.meshId) || t.parentId !== null && !a.has(t.parentId))
                throw new RangeError("Native binding");
            if (h.add(t.meshId), d.parentId !== null || r.authoring?.skins?.some(c => c.meshId === d.id) || r.authoring?.bones.some(c => c.drawableIds.includes(d.id)) || r.authoring?.warps?.some(c => c.meshIds.includes(d.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function Ae(r) {
        const e = r.authoring;
        if (!e)
            return;
        const s = new Set, a = t => {
            if (typeof t != "string" || !t || t.length > 64 || s.has(t))
                throw new RangeError("Invalid deformation id");
            s.add(t);
        }, n = (t, d) => {
            if (Object.keys(t).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, i = e.warps ?? [], m = e.glues ?? [], o = e.swings ?? [], h = e.modelPresets ?? [];
        if (![i, m, o, h].every(t => Array.isArray(t) && t.length <= 128))
            throw new RangeError("Deformation budget");
        for (const t of i) {
            if (a(t.id), n(t, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(t.cols) || !Number.isInteger(t.rows) || t.cols < 1 || t.rows < 1 || t.cols > 32 || t.rows > 32 || typeof t.bilinear != "boolean" || !Array.isArray(t.bounds) || t.bounds.length !== 4 || t.bounds.some(c => !Number.isFinite(c)) || t.bounds[2] <= 0 || t.bounds[3] <= 0 || !Array.isArray(t.meshIds) || !t.meshIds.length || new Set(t.meshIds).size !== t.meshIds.length || t.meshIds.some(c => !r.meshes.some(l => l.id === c)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(t.axes) || t.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (t.axes.some(c => !c || !Array.isArray(c.keys) || Object.keys(c).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const d = H(t.axes);
            if (d.cellCount > 256 || t.axes.some(c => !r.parameters.some(l => l.id === c.parameterId && c.keys.every(f => f >= l.min && f <= l.max))) || !Array.isArray(t.forms) || t.forms.length !== d.cellCount || t.forms.some(c => !Array.isArray(c) || c.length !== (t.cols + 1) * (t.rows + 1) * 2 || c.some(l => !Number.isFinite(l))))
                throw new RangeError("Invalid warp forms");
        }
        for (const t of i) {
            if (t.parentId !== null && typeof t.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const d = new Set([t.id]);
            let c = t.parentId;
            for (; c !== null;) {
                const l = i.find(f => f.id === c);
                if (!l || d.has(c) || t.meshIds.some(f => !l.meshIds.includes(f)))
                    throw new RangeError("Invalid warp hierarchy");
                if (d.size >= 32)
                    throw new RangeError("Warp nesting budget");
                d.add(c), c = l.parentId;
            }
        }
        for (const t of r.meshes) {
            const d = i.filter(c => c.meshIds.includes(t.id));
            if (d.filter(c => !d.some(l => l.parentId === c.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const t of m) {
            a(t.id), n(t, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const d = r.meshes.find(f => f.id === t.meshA), c = r.meshes.find(f => f.id === t.meshB);
            if (!d || !c || d === c || !Number.isFinite(t.intensity) || t.intensity < 0 || t.intensity > 1 || !Array.isArray(t.pairs) || !t.pairs.length || t.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const l = new Set;
            for (const f of t.pairs) {
                if (n(f, ["a", "b", "weightA", "weightB"]), !Number.isInteger(f.a) || !Number.isInteger(f.b) || f.a < 0 || f.b < 0 || f.a >= d.forms[0].length / 2 || f.b >= c.forms[0].length / 2 || ![f.weightA, f.weightB].every(g => Number.isFinite(g) && g >= 0 && g <= 1) || l.has(`${f.a}:${f.b}`))
                    throw new RangeError("Invalid glue pair");
                l.add(`${f.a}:${f.b}`);
            }
        }
        for (const t of o) {
            if (a(t.id), t.authorGroup !== void 0 && (typeof t.authorGroup != "string" || !t.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (n(t, ["id", "warpId", "parameterId", "amplitude", "axis", ...t.swingNative ? ["swingNative"] : [], ...t.swingAuthor ? ["swingAuthor"] : [], ...t.authorGroup !== void 0 ? ["authorGroup"] : []]), !i.some(d => d.id === t.warpId) || !r.parameters.some(d => d.id === t.parameterId && d.min < d.max) || !Number.isFinite(t.amplitude) || Math.abs(t.amplitude) > 10 || !["x", "y"].includes(t.axis))
                throw new RangeError("Invalid swing");
        }
        for (const t of o) {
            if (t.swingAuthor !== void 0) {
                const l = t.swingAuthor;
                if (!l || typeof l != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(l.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: f, ...g } = t;
                if (Ae({ ...r, authoring: { ...e, swings: [{ ...g, swingNative: { ...t.swingNative, shape: { ...l, fulcrum: l.fulcrum === "AUTO" ? "TOP" : l.fulcrum } } }] } }), !t.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!t.swingNative)
                continue;
            const d = t.swingNative;
            n(d, ["shape", "parameterIds", "scale"]);
            const c = d.shape;
            if (n(c, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), n(c.placement, ["tilt", "x", "y"]), c.version !== 1 || !["LATERAL", "VERTICAL"].includes(c.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(c.fulcrum) || typeof c.flip != "boolean" || !Number.isInteger(c.segments) || c.segments < 1 || c.segments > 3 || ![c.magnitude, c.lift, c.softness, c.zoom, c.parallel].every(l => Number.isFinite(l) && l >= 0 && l <= 1) || !Object.values(c.placement).every(l => Number.isFinite(l)) || Math.abs(c.placement.tilt) > 75 || Math.abs(c.placement.x) > 1 || Math.abs(c.placement.y) > 1 || !Array.isArray(d.parameterIds) || d.parameterIds.length !== c.segments || !d.parameterIds.every(l => r.parameters.some(f => f.id === l && f.min < f.max)) || !Array.isArray(d.scale) || d.scale.length !== 2 || !d.scale.every(l => Number.isFinite(l) && l > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const t of h) {
            if (a(t.id), n(t, ["id", "name", "parameters"]), typeof t.name != "string" || !t.name || t.name.length > 120 || !t.parameters || typeof t.parameters != "object" || Array.isArray(t.parameters) || Object.keys(t.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [d, c] of Object.entries(t.parameters)) {
                const l = r.parameters.find(f => f.id === d);
                if (!l || !Number.isFinite(c) || c < l.min || c > l.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function lr(r) {
        const e = r.authoring?.parameterSprings;
        if (e === void 0)
            return;
        if (!Array.isArray(e) || e.length > 32)
            throw new RangeError("Spring budget");
        const s = new Set, a = new Set;
        for (const n of e) {
            if (!n || typeof n != "object" || Object.keys(n).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof n.id != "string" || !n.id || n.id.length > 64 || s.has(n.id) || a.has(n.output) || !r.parameters.some(i => i.id === n.input) || !r.parameters.some(i => i.id === n.output) || n.input === n.output || !Number.isFinite(n.stiffness) || n.stiffness < .01 || n.stiffness > 400 || !Number.isFinite(n.damping) || n.damping < 0 || n.damping > 40 || !Number.isFinite(n.gain) || Math.abs(n.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            s.add(n.id), a.add(n.output);
        }
        if (e.some(n => a.has(n.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const cr = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function fr(r) {
        const e = r.authoring?.vertexGroups;
        if (e === void 0)
            return;
        if (!Array.isArray(e) || e.length > 1024)
            throw new RangeError("Vertex group budget");
        const s = new Set;
        let a = 0;
        for (const n of e) {
            if (!n || Object.keys(n).some(o => !["meshId", "name", "kind", "weights"].includes(o)) || typeof n.name != "string" || !n.name.trim() || n.name.length > 256 || !cr.includes(n.kind))
                throw new RangeError("Invalid vertex group");
            const i = r.meshes.find(o => o.id === n.meshId), m = JSON.stringify([n.meshId, n.name]);
            if (!i || s.has(m) || !Array.isArray(n.weights) || n.weights.length !== i.forms[0].length / 2 || n.weights.some(o => typeof o != "number" || !Number.isFinite(o) || o < 0 || o > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (s.add(m), a += n.weights.length, a > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function hr(r) {
        const e = r.authoring?.motions ?? [];
        if (!Array.isArray(e) || e.length > 128)
            throw new RangeError("Motion budget");
        const s = new Set;
        let a = 0;
        const n = (i, m) => {
            if (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).sort().join("|") !== m.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const i of e) {
            n(i, ["id", "name", "duration", "loop", "curves", ...i.events !== void 0 ? ["events"] : [], ...i.fadeIn !== void 0 ? ["fadeIn"] : [], ...i.fadeOut !== void 0 ? ["fadeOut"] : []]);
            for (const o of [i.fadeIn, i.fadeOut])
                if (o !== void 0 && (!Number.isFinite(o) || o < 0 || o > 3600))
                    throw new RangeError("Invalid fade");
            if (i.events !== void 0) {
                if (!Array.isArray(i.events) || i.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let o = -1, h = 0;
                for (const t of i.events) {
                    if (n(t, ["time", "value"]), !Number.isFinite(t.time) || t.time < 0 || t.time > i.duration || t.time < o || typeof t.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (o = t.time, h += new TextEncoder().encode(t.value).length, h > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof i.id != "string" || !i.id || i.id.length > 240 || s.has(i.id) || typeof i.name != "string" || !i.name || !Number.isFinite(i.duration) || i.duration <= 0 || i.duration > 3600 || typeof i.loop != "boolean" || !Array.isArray(i.curves) || i.curves.length > 256)
                throw new RangeError("Invalid motion");
            s.add(i.id);
            const m = new Set;
            for (const o of i.curves) {
                n(o, ["parameterId", "keys", ...o.fadeIn !== void 0 ? ["fadeIn"] : [], ...o.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const d of [o.fadeIn, o.fadeOut])
                    if (d !== void 0 && (!Number.isFinite(d) || d < -1 || d > 3600))
                        throw new RangeError("Invalid curve fade");
                const h = r.parameters.find(d => d.id === o.parameterId);
                if (!h || m.has(o.parameterId) || !Array.isArray(o.keys) || !o.keys.length || o.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                m.add(o.parameterId);
                let t = -1;
                for (const d of o.keys) {
                    if (n(d, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++a > 65536 || !Number.isFinite(d.time) || d.time < 0 || d.time > i.duration || d.time <= t || !Number.isFinite(d.value) || d.value < h.min || d.value > h.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(d.interpolation))
                        throw new RangeError("Invalid motion key");
                    t = d.time;
                    for (const c of [d.outHandle, d.inHandle])
                        if (!Array.isArray(c) || c.length !== 2 || !c.every(Number.isFinite) || c[0] < 0 || c[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function mr(r) {
        const e = r.authoring?.masks ?? [];
        if (!Array.isArray(e) || e.length > 256)
            throw new RangeError("Mask budget");
        const s = new Set;
        for (const m of e) {
            if (!m || Object.keys(m).sort().join("|") !== "culling|invert|maskedBy|meshId" || s.has(m.meshId) || !r.meshes.some(o => o.id === m.meshId) || !Array.isArray(m.maskedBy) || m.maskedBy.length > 64 || new Set(m.maskedBy).size !== m.maskedBy.length || typeof m.invert != "boolean" || typeof m.culling != "boolean")
                throw new RangeError("Invalid mask");
            s.add(m.meshId);
            for (const o of m.maskedBy)
                if (o === m.meshId || !r.meshes.some(h => h.id === o))
                    throw new RangeError("Invalid mask reference");
        }
        const a = new Map(e.map(m => [m.meshId, m])), n = new Map;
        function i(m, o) {
            if (o.has(m))
                throw new RangeError("Cyclic masks");
            const h = n.get(m);
            if (h !== void 0)
                return h;
            o.add(m);
            let t = 0;
            for (const d of a.get(m)?.maskedBy ?? [])
                t = Math.max(t, 1 + i(d, o));
            if (o.delete(m), t > 8)
                throw new RangeError("Mask nesting budget");
            return n.set(m, t), t;
        }
        for (const m of e)
            i(m.meshId, new Set);
    }
    const ur = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], gr = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function pr(r) {
        const e = r.authoring;
        if (!e)
            return;
        const s = e.parts ?? [], a = e.appearances ?? [];
        if (!Array.isArray(s) || !Array.isArray(a) || s.length > 256 || a.length > 256)
            throw new RangeError("Appearance budget");
        const n = (l, f) => {
            if (!l || typeof l != "object" || Array.isArray(l) || Object.keys(l).sort().join("|") !== f.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, i = l => typeof l == "number" && Number.isFinite(l) && l >= 0 && l <= 1, m = new Set([...r.parameters, ...r.rotations, ...r.meshes, ...r.textures ?? [], ...e.bones, ...e.layers, ...e.chains ?? [], ...e.poses ?? []].map(l => l.id));
        for (const l of s) {
            if (l.composite && (!l.offscreen || Object.keys(l.composite).some(f => !["alpha", "color", "maskedBy", "invertMask"].includes(f)) || !ur.includes(l.composite.color) || !gr.includes(l.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (l.composite?.maskedBy && (!Array.isArray(l.composite.maskedBy) || l.composite.maskedBy.length > 64 || new Set(l.composite.maskedBy).size !== l.composite.maskedBy.length || l.composite.maskedBy.some(f => !r.meshes.some(g => g.id === f))))
                throw new RangeError("Invalid Part mask sources");
            if (l.composite?.invertMask !== void 0 && typeof l.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (l.offscreen !== void 0 && typeof l.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (n(l, l.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...l.composite ? ["composite"] : [], ...l.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...l.groupMode !== void 0 ? ["groupMode"] : [], ...l.enabled !== void 0 ? ["enabled"] : [], ...l.composite ? ["composite"] : [], ...l.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof l.id != "string" || !l.id || l.id.length > 240 || m.has(l.id) || typeof l.name != "string" || typeof l.visible != "boolean" || !i(l.opacity) || l.drawOrder !== void 0 && (typeof l.drawOrder != "number" || !Number.isFinite(l.drawOrder)))
                throw new RangeError("Invalid part");
            m.add(l.id);
        }
        for (const l of s) {
            const f = new Set([l.id]);
            let g = l.parentId;
            for (; g !== null;) {
                const u = s.find(p => p.id === g);
                if (!u || f.has(g))
                    throw new RangeError("Part cycle or missing parent");
                f.add(g), g = u.parentId;
            }
        }
        const o = e.partForms ?? [];
        if (!Array.isArray(o) || o.length > 256)
            throw new RangeError("Part animation budget");
        const h = new Set;
        for (const l of o) {
            if (n(l, ["partId", "axes", "forms"]), !s.some(f => f.id === l.partId) || h.has(l.partId) || !Array.isArray(l.axes) || l.axes.length > 4 || !Array.isArray(l.forms) || l.forms.length > 256)
                throw new RangeError("Invalid part animation");
            h.add(l.partId);
            for (const f of l.axes) {
                n(f, ["parameterId", "keys"]);
                const g = r.parameters.find(u => u.id === f.parameterId);
                if (!g || !Array.isArray(f.keys) || !f.keys.length || f.keys.length > 32 || f.keys.some(u => typeof u != "number" || !Number.isFinite(u) || u < g.min || u > g.max))
                    throw new RangeError("Invalid part axis");
            }
            if (H(l.axes).cellCount !== l.forms.length)
                throw new RangeError("Part form coverage");
            for (const f of l.forms) {
                n(f, ["opacity", ...f.multiply !== void 0 ? ["multiply"] : [], ...f.screen !== void 0 ? ["screen"] : []]);
                for (const g of [f.multiply, f.screen])
                    if (g !== void 0 && (!Array.isArray(g) || g.length !== 3 || !g.every(i)))
                        throw new RangeError("Invalid part RGB");
                if (!i(f.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const t = new Set, d = e.appearanceForms ?? [];
        if (!Array.isArray(d) || d.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const l of d) {
            if (n(l, ["meshId", "axes", "forms"]), !r.meshes.some(f => f.id === l.meshId) || t.has(l.meshId) || !Array.isArray(l.axes) || l.axes.length > 4 || !Array.isArray(l.forms) || l.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            t.add(l.meshId);
            for (const f of l.axes) {
                n(f, ["parameterId", "keys"]);
                const g = r.parameters.find(u => u.id === f.parameterId);
                if (!g || !Array.isArray(f.keys) || !f.keys.length || f.keys.length > 32 || f.keys.some(u => typeof u != "number" || !Number.isFinite(u) || u < g.min || u > g.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (H(l.axes).cellCount !== l.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const f of l.forms) {
                if (n(f, ["opacity", "drawOrder", "multiply", "screen"]), !i(f.opacity) || !Number.isFinite(f.drawOrder) || Math.abs(f.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const g of [f.multiply, f.screen])
                    if (!Array.isArray(g) || g.length !== 3 || !g.every(i))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const c = new Set;
        for (const l of a) {
            if (n(l, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !r.meshes.some(f => f.id === l.meshId) || c.has(l.meshId) || l.partId !== null && !s.some(f => f.id === l.partId) || typeof l.visible != "boolean" || !i(l.opacity) || typeof l.drawOrder != "number" || !Number.isFinite(l.drawOrder) || Math.abs(l.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(l.blend))
                throw new RangeError("Invalid mesh appearance");
            c.add(l.meshId);
            for (const f of [l.multiply, l.screen])
                if (!Array.isArray(f) || f.length !== 3 || !f.every(i))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function wr(r) {
        const e = r.authoring;
        if (!e)
            return;
        const s = e.chains ?? [], a = e.skins ?? [], n = e.poses ?? [];
        if (!Array.isArray(s) || !Array.isArray(a) || !Array.isArray(n) || s.length > 256 || a.length > 256 || n.length > 128)
            throw new RangeError("Skeleton collection budget");
        const i = new Set([...r.parameters, ...r.rotations, ...r.meshes, ...r.textures ?? [], ...e.bones, ...e.layers].map(t => t.id)), m = t => {
            if (typeof t != "string" || !t || t.length > 240 || i.has(t))
                throw new RangeError("Skeleton duplicate ID");
            i.add(t);
        }, o = (t, d) => {
            if (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).sort().join("|") !== d.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const t of s) {
            if (o(t, ["id", "name", "boneIds", "bend"]), m(t.id), typeof t.name != "string" || !Array.isArray(t.boneIds) || t.boneIds.length < 2 || t.boneIds.length > 32 || ![1, -1].includes(t.bend) || new Set(t.boneIds).size !== t.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let d = 0; d < t.boneIds.length; d++) {
                const c = e.bones.find(l => l.id === t.boneIds[d]);
                if (!c)
                    throw new RangeError("Missing chain bone");
                if (d) {
                    const l = e.bones.find(f => f.id === t.boneIds[d - 1]);
                    if (c.parentId !== l.id || Math.hypot(c.head[0] - l.tail[0], c.head[1] - l.tail[1]) > 1e-5)
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(t.boneIds.map(d => e.bones.find(c => c.id === d).parameterId)).size !== t.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const h = new Set;
        for (const t of a) {
            if (o(t, t.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), t.mode !== void 0 && !["linear", "joint-angle"].includes(t.mode))
                throw new RangeError("Unknown skin mode");
            const d = r.meshes.find(c => c.id === t.meshId);
            if (!d || h.has(t.meshId) || !Array.isArray(t.vertices) || t.vertices.length !== d.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (h.add(t.meshId), e.bones.some(c => c.drawableIds.includes(t.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const c of t.vertices) {
                if (!Array.isArray(c) || c.length > 4)
                    throw new RangeError("At most four influences");
                const l = new Set;
                let f = 0;
                for (const g of c) {
                    if (o(g, ["boneId", "weight"]), !e.bones.some(u => u.id === g.boneId) || l.has(g.boneId) || !Number.isFinite(g.weight) || g.weight <= 0 || g.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    l.add(g.boneId), f += g.weight;
                }
                if (t.mode === "joint-angle" && c.length > 1 && (c.length !== 2 || e.bones.find(g => g.id === c[1].boneId)?.parentId !== c[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (c.length && Math.abs(f - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const t of n) {
            if (o(t, ["id", "name", "values"]), m(t.id), typeof t.name != "string" || !t.values || typeof t.values != "object" || Array.isArray(t.values) || Object.keys(t.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [d, c] of Object.entries(t.values)) {
                const l = e.bones.find(g => g.id === d), f = r.parameters.find(g => g.id === l?.parameterId);
                if (!l || !f || typeof c != "number" || !Number.isFinite(c) || c < f.min || c > f.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function yr(r) {
        const e = r.authoring;
        if (!e)
            return;
        fr(r);
        const s = (h, t, d = []) => {
            if (!h || typeof h != "object" || Array.isArray(h) || t.some(c => !(c in h)) || Object.keys(h).some(c => ![...t, ...d].includes(c)))
                throw new RangeError("Invalid authoring fields");
        };
        if (s(e, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions"]), or(e.regeneration), e.generation !== void 0 && tr(e.generation, e.layers), ve(r), lr(r), Ae(r), Ye(r), s(e.canvas, ["width", "height"]), !Array.isArray(e.layers) || !Array.isArray(e.bones))
            throw new RangeError("Authoring arrays required");
        for (const h of e.layers)
            s(h, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const h of e.layers)
            h.classificationOverride !== void 0 && Ee(h.classificationOverride), h.tags !== void 0 && er(h.tags);
        for (const h of e.bones)
            if (s(h, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"]), !Array.isArray(h.drawableIds) || h.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        if (!Number.isInteger(e.canvas.width) || !Number.isInteger(e.canvas.height) || e.canvas.width < 1 || e.canvas.height < 1 || e.canvas.width * e.canvas.height > 16777216 || e.layers.length > 256 || e.bones.length > 256)
            throw new RangeError("Authoring budget");
        const a = new Set, n = new Set([...r.parameters, ...r.rotations, ...r.meshes, ...r.textures ?? []].map(h => h.id)), i = h => {
            if (typeof h != "string" || !h || h.length > 240 || n.has(h))
                throw new RangeError("Authoring duplicate ID");
            n.add(h);
        };
        function m(h) {
            const t = new Map(h.map(d => [d.id, d]));
            for (const d of h) {
                const c = new Set([d.id]);
                let l = d.parentId;
                for (; l !== null;) {
                    if (c.has(l) || !t.has(l))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    c.add(l), l = t.get(l).parentId;
                }
            }
        }
        for (const h of e.layers) {
            if (i(h.id), h.meshId) {
                if (a.has(h.meshId))
                    throw new RangeError("Duplicate layer mesh");
                a.add(h.meshId);
            }
            if (typeof h.name != "string" || typeof h.visible != "boolean" || !["group", "raster"].includes(h.kind) || !Number.isFinite(h.opacity) || h.opacity < 0 || h.opacity > 1 || h.bounds.length !== 4 || !h.bounds.every(Number.isFinite) || h.bounds[2] < h.bounds[0] || h.bounds[3] < h.bounds[1])
                throw new RangeError("Invalid source layer");
            if (h.parentId !== null && !e.layers.some(t => t.id === h.parentId && t.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (h.textureId && !r.textures?.some(t => t.id === h.textureId) || h.meshId && !r.meshes.some(t => t.id === h.meshId))
                throw new RangeError("Missing layer resource");
        }
        wr(r), pr(r), dr(r), ar(r), Xe(r), mr(r), Je(r), hr(r), m(e.layers), m(e.bones);
        const o = new Set;
        for (const h of e.bones) {
            i(h.id);
            const t = r.parameters.find(d => d.id === h.parameterId);
            if (!t || t.min < h.minAngle || t.max > h.maxAngle || typeof h.name != "string" || h.head.length !== 2 || h.tail.length !== 2 || ![...h.head, ...h.tail, h.minAngle, h.maxAngle, h.direction].every(d => Number.isFinite(Math.fround(d))) || h.minAngle >= h.maxAngle || Math.hypot(h.tail[0] - h.head[0], h.tail[1] - h.head[1]) < 1e-8 || Math.abs(h.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const d of h.drawableIds) {
                if (o.has(d) || !r.meshes.some(c => c.id === d))
                    throw new RangeError("Invalid or duplicate bone binding");
                o.add(d);
            }
        }
    }
    function j(r) {
        if (He(r), r.materialLibrary !== void 0 && Ie(r.materialLibrary), r.parameters.length > 256 || r.rotations.length > 256 || r.meshes.length > 256 || (r.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (r.materialLibrary !== void 0 && Ie(r.materialLibrary), yr(r), Ze(r), qe(r), r.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const e = new Set, s = new Map, a = o => {
            if (typeof o != "string" || !o || o.length > 256 || e.has(o))
                throw new RangeError("Duplicate/empty ID");
            e.add(o);
        };
        for (const o of r.parameters) {
            if (a(o.id), o.kind !== void 0 && !["normal", "blend_shape"].includes(o.kind))
                throw new RangeError("Invalid parameter kind");
            if (o.repeat !== void 0 && typeof o.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (o.kind === "blend_shape" && (r.meshes.some(h => h.grid.axes.some(t => t.parameterId === o.id)) || r.rotations.some(h => h.angleParameterId === o.id) || r.authoring?.bones.some(h => h.parameterId === o.id) || r.authoring?.appearanceForms?.some(h => h.axes.some(t => t.parameterId === o.id)) || r.authoring?.partForms?.some(h => h.axes.some(t => t.parameterId === o.id)) || r.p1Effects?.physics?.input === o.id || r.p1Effects?.physics?.output === o.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (o.name !== void 0 && (typeof o.name != "string" || !o.name.trim() || o.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![o.min, o.max, o.defaultValue].every(h => Number.isFinite(Math.fround(h))) || o.min >= o.max || o.defaultValue < o.min || o.defaultValue > o.max)
                throw new RangeError("Invalid parameter range");
            s.set(o.id, o);
        }
        const n = new Map;
        for (const o of r.textures ?? []) {
            if (a(o.id), !Number.isInteger(o.width) || !Number.isInteger(o.height) || o.width < 1 || o.height < 1 || o.width * o.height > 2048 * 2048 || o.rgba.length !== o.width * o.height * 4)
                throw new RangeError("Invalid texture");
            n.set(o.id, o);
        }
        if (r.p1Effects) {
            const o = r.p1Effects.maskRect;
            if (o && (!Array.isArray(o) || o.length !== 4 || o.some(t => !Number.isFinite(t)) || o[0] >= o[2] || o[1] >= o[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const h = r.p1Effects.physics;
            if (h && (!s.has(h.input) || !s.has(h.output) || h.input === h.output))
                throw new RangeError("Invalid physics references");
        }
        const i = new Map(r.rotations.map(o => [o.id, o]));
        for (const o of r.rotations)
            if (a(o.id), typeof o.transform.flipX != "boolean" || typeof o.transform.flipY != "boolean" || o.angleParameterId !== null && !s.has(o.angleParameterId) || o.angleParameterId === null && o.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(o.degreesPerUnit)) || ![o.transform.angleDegrees, o.transform.scale, o.transform.ox, o.transform.oy].every(h => Number.isFinite(Math.fround(h))))
                throw new RangeError("Invalid rotation reference/value");
        const m = o => {
            const h = new Set;
            for (; o !== null;) {
                if (h.has(o))
                    throw new RangeError("Cyclic parent");
                h.add(o);
                const t = i.get(o);
                if (!t)
                    throw new RangeError("Missing parent");
                o = t.parentId;
            }
        };
        for (const o of r.rotations)
            m(o.id);
        for (const o of r.meshes) {
            a(o.id), m(o.parentId);
            let h = 1;
            const t = new Set;
            for (const c of o.grid.axes) {
                if (!s.has(c.parameterId) || t.has(c.parameterId) || !c.keys.length)
                    throw new RangeError("Invalid grid axis");
                t.add(c.parameterId);
                for (let l = 0; l < c.keys.length; l++)
                    if (!Number.isFinite(c.keys[l]) || l > 0 && c.keys[l] <= c.keys[l - 1])
                        throw new RangeError("Invalid keys");
                h *= c.keys.length;
            }
            if (h !== o.grid.cellCount || h > 1e6 || o.forms.length !== h)
                throw new RangeError("Invalid grid size");
            const d = o.forms[0]?.length ?? 0;
            if (d !== 0 && d < 6 || d > 131072 || d % 2 || o.forms.some(c => c.length !== d || c.some(l => !Number.isFinite(l))))
                throw new RangeError("Invalid forms");
            if (o.textureId !== void 0 && (!n.has(o.textureId) || !o.uvs || o.uvs.length !== d || o.uvs.some(c => !Number.isFinite(c))))
                throw new RangeError("Invalid texture reference/UV");
            if (o.textureId === void 0 && o.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!o.indices.length && d !== 0 || o.indices.length > 196608 || o.indices.length % 3 || o.indices.some(c => c >= d / 2))
                throw new RangeError("Invalid topology");
        }
    }
    const q = "web.legacy-document-v1";
    function Re(r) {
        let e = 0, s = 0, a = 0;
        const n = (m, o) => {
            if (++e > 2e6 || o > 64)
                throw new RangeError("Legacy graph node budget");
            if (m === null || typeof m == "boolean")
                return m;
            if (typeof m == "number") {
                if (!Number.isFinite(m))
                    throw new RangeError("Invalid legacy number");
                return m;
            }
            if (typeof m == "string") {
                if (a += m.length * 2, a > 64 * 1024 * 1024)
                    throw new RangeError("Legacy graph byte budget");
                return m;
            }
            if (typeof m != "object")
                throw new RangeError("Invalid legacy value");
            if (Array.isArray(m)) {
                if (s += m.length, s > 2e6)
                    throw new RangeError("Legacy graph element budget");
                return m.map(t => n(t, o + 1));
            }
            if (Object.getPrototypeOf(m) !== Object.prototype && Object.getPrototypeOf(m) !== null)
                throw new RangeError("Invalid legacy object");
            const h = Object.create(null);
            for (const t of Object.keys(m)) {
                if (["__proto__", "constructor", "prototype"].includes(t))
                    throw new RangeError("Unsafe legacy key");
                const d = Object.getOwnPropertyDescriptor(m, t);
                if (!("value" in d))
                    throw new RangeError("Invalid legacy accessor");
                h[t] = n(d.value, o + 1);
            }
            if ("$legacyArray" in h) {
                if (Object.keys(h).length !== 2 || !Array.isArray(h.values))
                    throw new RangeError("Invalid legacy array");
                const t = h.values, d = h.$legacyArray;
                if (!["f32", "u16", "u8"].includes(d))
                    throw new RangeError("Invalid legacy array type");
                const c = d === "u8" ? 255 : 65535;
                if (!t.every(l => typeof l == "number" && Number.isFinite(l) && (d === "f32" ? Number.isFinite(Math.fround(l)) : Number.isInteger(l) && l >= 0 && l <= c)))
                    throw new RangeError("Invalid legacy array element");
                return d === "f32" ? Float32Array.from(t) : d === "u16" ? Uint16Array.from(t) : Uint8Array.from(t);
            }
            return h;
        }, i = n(r, 0);
        if (!i || Object.keys(i).length !== 2 || i.version !== 1 || !i.document)
            throw new RangeError("Unsupported legacy graph");
        return j(i.document), i.document;
    }
    function xe(r) {
        const e = new Set([q, "web.kotlin-physics-v1", "web.kotlin-swing-v1"]);
        if (r.requires !== void 0 && (!Array.isArray(r.requires) || r.requires.some(a => typeof a != "string" || !e.has(a))))
            throw new RangeError("Unsupported required runtime capability");
        if (r.extensions?.[q]?.document?.rigPhysics !== void 0 && (!Array.isArray(r.requires) || !r.requires.includes("web.kotlin-physics-v1")))
            throw new RangeError("Missing required physics capability");
    }
    const ae = Math.imul, _ = r => r << 24 >> 24;
    function ke(r, e) { const s = new Int8Array(e); return s.set(r.subarray(0, e)), s; }
    function br(r, e, s, a, n) {
        if (n > r.length || a > n || s < 0 || s + n - a > e.length)
            throw new RangeError("Invalid byte-array copy range");
        e.set(r.subarray(a, n), s);
    }
    const ne = new DataView(new ArrayBuffer(4));
    function Oe(r) { return ne.setFloat32(0, r, !0), ne.getInt32(0, !0); }
    function Ir(r) { const e = new TextEncoder().encode(r); return new Int8Array(e.buffer, e.byteOffset, e.byteLength); }
    function Se(r, e, s) { r[e] = s, r[e + 1] = s >>> 8, r[e + 2] = s >>> 16, r[e + 3] = s >>> 24; }
    function Er(r) { return ne.setInt32(0, r, !0), ne.getFloat32(0, !0); }
    function vr(r, e, s) { return r.slice(e, s); }
    function Ar(r, e, s) { return new TextDecoder().decode(r.subarray(e, s)); }
    class Rr {
        buffer_1;
        handedOut_1 = !1;
        position_1 = 0;
        constructor(e = 65536) { e = e === void 0 ? 65536 : e, this.buffer_1 = new Int8Array(e), this.handedOut_1 = !1, this.position_1 = 0; }
        ensure(e) {
            const s = this.position_1 + e | 0;
            if (s > this.buffer_1.length) {
                let a = ae(this.buffer_1.length, 2);
                a < s && (a = s), this.buffer_1 = ke(this.buffer_1, a), this.handedOut_1 = !1;
            }
            else
                this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1);
        }
        get position() { return this.position_1; }
        toByteArray() { return this.position_1 !== this.buffer_1.length ? ke(this.buffer_1, this.position_1) : (this.handedOut_1 = !0, this.buffer_1); }
        zeroPad(e) { this.ensure(e), this.position_1 = this.position_1 + e | 0; }
        alignTo(e) { const s = this.position_1 % e | 0; s !== 0 && this.zeroPad(e - s | 0); }
        writeU8(e) { this.ensure(1), this.buffer_1[this.position_1] = _(e), this.position_1 = this.position_1 + 1 | 0; }
        writeU16(e) { this.ensure(2), this.buffer_1[this.position_1] = _(e), this.buffer_1[this.position_1 + 1 | 0] = _(e >>> 8 | 0), this.position_1 = this.position_1 + 2 | 0; }
        writeInt32(e) { this.ensure(4), this.buffer_1[this.position_1] = _(e), this.buffer_1[this.position_1 + 1 | 0] = _(e >>> 8 | 0), this.buffer_1[this.position_1 + 2 | 0] = _(e >>> 16 | 0), this.buffer_1[this.position_1 + 3 | 0] = _(e >>> 24 | 0), this.position_1 = this.position_1 + 4 | 0; }
        writeFloat32(e) { return this.writeInt32(Oe(e)); }
        writeFloats(e) {
            this.ensure(ae(e.length, 4));
            let s = this.position_1, a = 0;
            const n = e.length;
            for (; a < n;) {
                const i = e[a];
                a = a + 1 | 0, Se(this.buffer_1, s, Oe(i)), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeInts(e) {
            this.ensure(ae(e.length, 4));
            let s = this.position_1, a = 0;
            const n = e.length;
            for (; a < n;) {
                const i = e[a];
                a = a + 1 | 0, Se(this.buffer_1, s, i), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeBytes(e) { this.ensure(e.length); const s = this.buffer_1, a = this.position_1, n = e.length; br(e, s, a, 0, n), this.position_1 = this.position_1 + e.length | 0; }
        writeFixedString(e, s) {
            const a = Ir(e);
            if (!(a.length < s)) {
                const n = 'id "' + e + '" (' + a.length + " bytes) does not fit a " + s + "-byte record";
                throw new RangeError(String(n));
            }
            this.writeBytes(a), this.zeroPad(s - a.length | 0);
        }
        patchInt32(e, s) { this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1), this.buffer_1[e] = _(s), this.buffer_1[e + 1 | 0] = _(s >>> 8 | 0), this.buffer_1[e + 2 | 0] = _(s >>> 16 | 0), this.buffer_1[e + 3 | 0] = _(s >>> 24 | 0); }
    }
    class xr {
        data_1;
        position_1;
        constructor(e) { this.data_1 = e, this.position_1 = 0; }
        ensure(e) {
            let s;
            if (e >= 0 && this.position_1 >= 0 ? s = this.position_1 + e <= this.data_1.length : s = !1, !s) {
                const a = "MOC3 read past end at " + this.position_1 + " length " + e + " (size " + this.data_1.length + ")";
                throw new RangeError(String(a));
            }
        }
        get_position() { return this.position_1; }
        get_size() { return this.data_1.length; }
        seek(e) {
            if (!(0 <= e && e <= this.data_1.length)) {
                const s = "MOC3 seek " + e + " is outside 0.." + this.data_1.length;
                throw new RangeError(String(s));
            }
            this.position_1 = e;
        }
        skip(e) { this.ensure(e), this.position_1 = this.position_1 + e | 0; }
        readU8() { this.ensure(1); const e = this.data_1[this.position_1] & 255; return this.position_1 = this.position_1 + 1 | 0, e; }
        readU16() { this.ensure(2); const e = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255; return this.position_1 = this.position_1 + 2 | 0, s << 8 | e; }
        readInt32() { this.ensure(4); const e = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255, a = this.data_1[this.position_1 + 2 | 0] & 255, n = this.data_1[this.position_1 + 3 | 0] & 255; return this.position_1 = this.position_1 + 4 | 0, e | s << 8 | a << 16 | n << 24; }
        readU32() { return this.readInt32() >>> 0; }
        readFloat32() { const e = this.readInt32(); return Er(e); }
        readBytes(e) { this.ensure(e); const s = vr(this.data_1, this.position_1, this.position_1 + e | 0); return this.position_1 = this.position_1 + e | 0, s; }
        readFixedString(e) {
            const s = this.readBytes(e);
            let a = 0;
            for (; a < s.length && s[a] !== 0;)
                a = a + 1 | 0;
            return Ar(s, 0, a);
        }
    }
    const kr = (() => {
        let r = 0;
        const e = new Int32Array(256);
        for (; r < 256;) {
            const s = r;
            let a = s, n = 0;
            if (n < 8)
                do {
                    n = n + 1 | 0;
                    let i;
                    (a & 1) !== 0 ? i = (a >>> 1 | 0) ^ -306674912 : i = a >>> 1 | 0, a = i;
                } while (n < 8);
            e[s] = a, r = r + 1 | 0;
        }
        return e;
    })();
    class Or {
        remainder = -1;
        update(e) {
            let s = this.remainder, a = 0;
            const n = e.length;
            for (; a < n;) {
                const i = e[a];
                a = a + 1 | 0, s = kr[(s ^ i) & 255] ^ (s >>> 8 | 0);
            }
            this.remainder = s;
        }
        get value() { return ~this.remainder >>> 0; }
    }
    function Z(r) { const e = new Or; return e.update(r), e.value; }
    const D = { archive: 16 * 1024 * 1024, total: 32 * 1024 * 1024, file: 8 * 1024 * 1024, entries: 128, ratio: 200 }, je = new TextDecoder("utf-8", { fatal: !0 }), de = new TextEncoder;
    function le(r) {
        if (!r || r.length > 240 || !/^[-a-zA-Z0-9_./]+$/.test(r) || r.startsWith("/") || r.split("/").some(e => !e || e === "." || e === ".."))
            throw new RangeError("Unsafe ZIP path");
    }
    function Ne(r) {
        const e = new Set;
        for (const s of r) {
            le(s);
            const a = s.toLowerCase();
            if (e.has(a))
                throw new RangeError("Duplicate ZIP path");
            e.add(a);
        }
        for (const s of e) {
            const a = s.split("/");
            for (let n = 1; n < a.length; n++)
                if (e.has(a.slice(0, n).join("/")))
                    throw new RangeError("ZIP file/directory conflict");
        }
    }
    function Y(r) {
        const e = [...r].sort(([t], [d]) => t.localeCompare(d));
        if (Ne(e.map(t => t[0])), !e.length || e.length > D.entries)
            throw new RangeError("ZIP entry budget");
        let s = 0, a = 0, n = 0;
        for (const [t, d] of e) {
            const c = de.encode(t).length;
            if (d.length > D.file)
                throw new RangeError("ZIP file budget");
            s += 30 + c + d.length, a += 46 + c, n += d.length;
        }
        if (n > D.total || s + a + 22 > D.archive)
            throw new RangeError("ZIP archive budget");
        const i = new Rr(s + a + 22), m = t => { i.writeBytes(new Int8Array(t.buffer, t.byteOffset, t.byteLength)); }, o = [];
        for (const [t, d] of e) {
            const c = de.encode(t);
            o.push(i.position), i.writeInt32(67324752), i.writeU16(20), i.writeU16(2048), i.zeroPad(4), i.writeU16(33), i.writeInt32(Z(d)), i.writeInt32(d.length), i.writeInt32(d.length), i.writeU16(c.length), i.zeroPad(2), m(c), m(d);
        }
        for (const [t, [d, c]] of e.entries()) {
            const l = de.encode(d);
            i.writeInt32(33639248), i.writeU16(20), i.writeU16(20), i.writeU16(2048), i.zeroPad(4), i.writeU16(33), i.writeInt32(Z(c)), i.writeInt32(c.length), i.writeInt32(c.length), i.writeU16(l.length), i.zeroPad(12), i.writeInt32(o[t]), m(l);
        }
        i.writeInt32(101010256), i.zeroPad(4), i.writeU16(e.length), i.writeU16(e.length), i.writeInt32(a), i.writeInt32(s), i.zeroPad(2);
        const h = i.toByteArray();
        return new Uint8Array(h.buffer, h.byteOffset, h.byteLength);
    }
    async function U(r, e, s) {
        if (r.length < 22 || r.length > D.archive)
            throw new RangeError("ZIP archive budget/truncated");
        const a = new xr(new Int8Array(r.buffer, r.byteOffset, r.byteLength)), n = p => (a.seek(p), a.readU16()), i = p => (a.seek(p), a.readInt32() >>> 0), m = (p, y) => {
            if (p < 0 || y < 0 || p + y > r.length)
                throw new RangeError("Truncated ZIP");
        };
        let o = -1;
        for (let p = r.length - 22; p >= Math.max(0, r.length - 65557); p--)
            if (i(p) === 101010256 && p + 22 + n(p + 20) === r.length) {
                o = p;
                break;
            }
        if (o < 0)
            throw new RangeError("ZIP end missing");
        const h = n(o + 10), t = i(o + 12), d = i(o + 16);
        if (n(o + 4) || n(o + 6) || n(o + 8) !== h || !h || h > D.entries || d + t !== o)
            throw new RangeError("Unsupported ZIP directory");
        const c = [];
        let l = d, f = 0;
        for (let p = 0; p < h; p++) {
            if (m(l, 46), i(l) !== 33639248)
                throw new RangeError("Bad ZIP central signature");
            const y = n(l + 8), I = n(l + 10), w = i(l + 16), b = i(l + 20), E = i(l + 24), R = n(l + 28), x = n(l + 30), v = n(l + 32), A = i(l + 42);
            if (y & -2049 || ![0, 8].includes(I) || n(l + 6) > 20 || n(l + 34))
                throw new RangeError("Unsupported ZIP flags/method/version");
            if ((i(l + 38) >>> 16 & 61440) === 40960 || i(l + 38) & 16)
                throw new RangeError("ZIP links/directories unsupported");
            m(l + 46, R + x + v);
            const O = je.decode(r.subarray(l + 46, l + 46 + R));
            if (le(O), f += E, E > D.file || f > D.total || E / Math.max(1, b) > D.ratio)
                throw new RangeError("ZIP decompression budget");
            if (m(A, 30), A >= d || i(A) !== 67324752 || n(A + 6) !== y || n(A + 8) !== I || i(A + 14) !== w || i(A + 18) !== b || i(A + 22) !== E)
                throw new RangeError("ZIP local/central mismatch");
            const J = n(A + 26), K = n(A + 28), Q = A + 30 + J + K, C = Q + b;
            if (m(A + 30, J + K), je.decode(r.subarray(A + 30, A + 30 + J)) !== O || C > d)
                throw new RangeError("ZIP local path/range mismatch");
            c.push({ name: O, start: A, dataStart: Q, dataEnd: C, packed: b, raw: E, method: I, crc: w }), l += 46 + R + x + v;
        }
        if (l !== o)
            throw new RangeError("ZIP directory size mismatch");
        Ne(c.map(p => p.name));
        let g = 0;
        for (const p of [...c].sort((y, I) => y.start - I.start)) {
            if (p.start !== g)
                throw new RangeError("ZIP overlap/gap/preamble");
            g = p.dataEnd;
        }
        if (g !== d)
            throw new RangeError("ZIP unlisted local bytes");
        const u = new Map;
        for (const p of c) {
            let y;
            const I = r.slice(p.dataStart, p.dataEnd);
            if (p.method === 0) {
                if (p.packed !== p.raw)
                    throw new RangeError("STORE size mismatch");
                y = I;
            }
            else {
                const w = new Blob([I]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), b = [];
                let E = 0;
                try {
                    for (;;) {
                        e?.throwIfAborted();
                        const { value: x, done: v } = await w.read();
                        if (v)
                            break;
                        if (E += x.length, E > p.raw || E > D.file)
                            throw new RangeError("Actual decompression exceeds budget");
                        b.push(x);
                    }
                    if (E !== p.raw)
                        throw new RangeError("DEFLATE size mismatch");
                    y = new Uint8Array(E);
                    let R = 0;
                    for (const x of b)
                        y.set(x, R), R += x.length;
                }
                catch (R) {
                    throw await w.cancel().catch(() => { }), R;
                }
                finally {
                    w.releaseLock();
                }
            }
            if (Z(y) !== p.crc)
                throw new RangeError("ZIP CRC mismatch");
            u.set(p.name, y);
        }
        return u;
    }
    var Sr = Object.freeze({ __proto__: null, ZIP_LIMITS: D, crc32: Z, decodeZip: U, encodeZip: Y, safePath: le });
    const jr = "导入失败：这是 A2DR 运行时模型，请用播放器或 SDK 播放。";
    function Pe(r) {
        const e = String.fromCharCode(...r.subarray(0, 4));
        if (e !== "A2DW" && e !== "A2DR")
            throw new RangeError("缺少或未知 A2D 四字节标志；旧工程须使用显式迁移入口");
        return e;
    }
    function X(r, e) { const s = new Uint8Array(r.length + 4); return s.set(new TextEncoder().encode(e)), s.set(r, 4), s; }
    function z(r) {
        const e = Pe(r);
        if (r.length < 8 || r[4] !== 80 || r[5] !== 75 || r[6] !== 3 || r[7] !== 4)
            throw new RangeError("A2D 头后必须紧接独立 ZIP");
        return { kind: e, zip: r.subarray(4) };
    }
    const Nr = ["linear", "bezier", "stepped", "inverse-stepped"];
    function se(r, e, s = e) {
        if (!r || typeof r != "object" || Array.isArray(r) || s.some(a => !(a in r)) || Object.keys(r).some(a => !e.includes(a)))
            throw new RangeError("Unsupported motion3 fields");
        return r;
    }
    function B(r) {
        if (typeof r != "number" || !Number.isFinite(r))
            throw new RangeError("Invalid motion3 number");
        return r;
    }
    function Fe(r) {
        const e = B(r);
        if (e < 0 || e > 3600)
            throw new RangeError("Invalid motion fade");
        return e;
    }
    function Pr(r, e, s) {
        const a = se(r, ["Version", "Meta", "Curves", "UserData", "FadeInTime", "FadeOutTime"], ["Version", "Meta", "Curves"]);
        if (a.Version !== 3)
            throw new RangeError("Motion3 version must be 3");
        const n = se(a.Meta, ["Duration", "Fps", "Loop", "AreBeziersRestricted", "CurveCount", "TotalSegmentCount", "TotalPointCount", "UserDataCount", "TotalUserDataSize"], ["Duration", "Fps", "Loop", "CurveCount", "TotalSegmentCount", "TotalPointCount"]);
        if (typeof n.Loop != "boolean" || B(n.Fps) <= 0 || n.AreBeziersRestricted !== void 0 && typeof n.AreBeziersRestricted != "boolean")
            throw new RangeError("Invalid motion3 metadata");
        const i = a.UserData ?? [];
        if (!Array.isArray(i) || i.length > 4096)
            throw new RangeError("Event budget");
        let m = 0, o = -1;
        const h = i.map(l => {
            const f = se(l, ["Time", "Value"]), g = B(f.Time);
            if (g < 0 || g > B(n.Duration) || g < o || typeof f.Value != "string")
                throw new RangeError("Invalid motion event");
            if (o = g, m += new TextEncoder().encode(f.Value).length, m > 65536)
                throw new RangeError("Event byte budget");
            return { time: g, value: f.Value };
        });
        if (n.UserDataCount !== void 0 && n.UserDataCount !== h.length || n.TotalUserDataSize !== void 0 && n.TotalUserDataSize !== m)
            throw new RangeError("Event inventory mismatch");
        if (!Array.isArray(a.Curves) || a.Curves.length > 256 || n.CurveCount !== a.Curves.length)
            throw new RangeError("Motion curve count");
        let t = 0, d = 0;
        const c = a.Curves.map(l => {
            const f = se(l, ["Target", "Id", "Segments", "FadeInTime", "FadeOutTime"], ["Target", "Id", "Segments"]);
            if (f.Target !== "Parameter" || typeof f.Id != "string" || !f.Id || !Array.isArray(f.Segments) || f.Segments.length < 2 || f.Segments.length > 28674)
                throw new RangeError("Unsupported motion3 curve");
            const g = f.Segments.map(B);
            let u = 2;
            const p = (w, b) => ({ time: w, value: b, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }), y = [p(g[0], g[1])];
            for (d++; u < g.length;) {
                const w = g[u++];
                if (!Number.isInteger(w) || w < 0 || w > 3)
                    throw new RangeError("Unknown segment");
                const b = w === 1 ? 6 : 2;
                if (u + b > g.length)
                    throw new RangeError("Truncated motion segment");
                const E = y.at(-1), R = g[u + b - 2], x = g[u + b - 1], v = R - E.time;
                if (v <= 0)
                    throw new RangeError("Motion times must increase");
                E.interpolation = Nr[w];
                const A = p(R, x);
                if (w === 1) {
                    const S = (g[u] - E.time) / v, O = (R - g[u + 2]) / v;
                    if (S < 0 || S > 1 || O < 0 || O > 1)
                        throw new RangeError("Bezier handles outside segment");
                    E.outHandle = [S, g[u + 1] - E.value], A.inHandle = [O, g[u + 3] - x];
                }
                if (y.push(A), t++, d += w === 1 ? 3 : 1, u += b, y.length > 4096 || d > 196608)
                    throw new RangeError("Motion point budget");
            }
            const I = w => {
                const b = B(w);
                if (b < -1 || b > 3600)
                    throw new RangeError("Invalid curve fade");
                return b;
            };
            return { parameterId: f.Id, keys: y, ...f.FadeInTime !== void 0 ? { fadeIn: I(f.FadeInTime) } : {}, ...f.FadeOutTime !== void 0 ? { fadeOut: I(f.FadeOutTime) } : {} };
        });
        if (n.TotalSegmentCount !== t || n.TotalPointCount !== d)
            throw new RangeError("Motion segment inventory mismatch");
        return { id: e, name: s, duration: B(n.Duration), loop: n.Loop, curves: c, ...a.FadeInTime !== void 0 ? { fadeIn: Fe(a.FadeInTime) } : {}, ...a.FadeOutTime !== void 0 ? { fadeOut: Fe(a.FadeOutTime) } : {}, ...h.length ? { events: h } : {} };
    }
    const _e = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), Fr = new TextEncoder, _r = new TextDecoder;
    function ce(r, e) { const s = new Uint8Array(e.length + 12), a = new DataView(s.buffer); return a.setUint32(0, e.length), s.set(Fr.encode(r), 4), s.set(e, 8), a.setUint32(e.length + 8, Z(s.subarray(4, e.length + 8))), s; }
    async function De(r, e, s) {
        const a = new Uint8Array(r), n = new Blob([a]).stream().pipeThrough(e).getReader(), i = [];
        let m = 0;
        try {
            for (;;) {
                const { done: t, value: d } = await n.read();
                if (t)
                    break;
                if (m += d.length, m > s)
                    throw new RangeError("PNG inflation budget");
                i.push(d);
            }
            const o = new Uint8Array(m);
            let h = 0;
            for (const t of i)
                o.set(t, h), h += t.length;
            return o;
        }
        catch (o) {
            throw await n.cancel().catch(() => { }), o;
        }
        finally {
            n.releaseLock();
        }
    }
    async function Dr(r, e, s) {
        if (!Number.isInteger(r) || !Number.isInteger(e) || r < 1 || e < 1 || r * e > 2048 * 2048 || s.length !== r * e * 4)
            throw new RangeError("PNG dimension/data budget");
        const a = new Uint8Array(13), n = new DataView(a.buffer);
        n.setUint32(0, r), n.setUint32(4, e), a[8] = 8, a[9] = 6;
        const i = new Uint8Array(e * (r * 4 + 1));
        for (let t = 0; t < e; t++)
            i.set(s.subarray(t * r * 4, (t + 1) * r * 4), t * (r * 4 + 1) + 1);
        const m = [_e, ce("IHDR", a), ce("IDAT", await De(i, new CompressionStream("deflate"), 32 * 1024 * 1024)), ce("IEND", new Uint8Array)], o = new Uint8Array(m.reduce((t, d) => t + d.length, 0));
        let h = 0;
        for (const t of m)
            o.set(t, h), h += t.length;
        return o;
    }
    async function Me(r) {
        if (r.length > 8 * 1024 * 1024 || _e.some((g, u) => r[u] !== g))
            throw new RangeError("PNG signature/budget");
        const e = new DataView(r.buffer, r.byteOffset, r.byteLength);
        let s = 8, a = 0, n = 0, i = !1, m = !1, o = !1;
        const h = [];
        for (; s < r.length;) {
            if (s + 12 > r.length)
                throw new RangeError("PNG truncated");
            const g = e.getUint32(s), u = _r.decode(r.subarray(s + 4, s + 8));
            if (s + 12 + g > r.length)
                throw new RangeError("PNG chunk bounds");
            const p = r.subarray(s + 8, s + 8 + g);
            if (Z(r.subarray(s + 4, s + 8 + g)) !== e.getUint32(s + 8 + g))
                throw new RangeError("PNG CRC");
            if (u === "IHDR") {
                if (s !== 8 || g !== 13)
                    throw new RangeError("PNG IHDR");
                if (a = e.getUint32(s + 8), n = e.getUint32(s + 12), !a || !n || a * n > 2048 * 2048 || p[8] !== 8 || p[9] !== 6 || p[10] !== 0 || p[11] !== 0 || p[12] !== 0)
                    throw new RangeError("Only noninterlaced RGBA8 PNG supported");
            }
            else if (a) {
                if (u === "IDAT") {
                    if (o)
                        throw new RangeError("Noncontiguous IDAT");
                    m = !0, h.push(p);
                }
                else if (m && (o = !0), u === "IEND") {
                    if (g || !m || s + 12 !== r.length)
                        throw new RangeError("PNG IEND");
                    i = !0;
                }
                else if (u[0] === u[0]?.toUpperCase())
                    throw new RangeError("Unsupported critical PNG chunk");
            }
            else
                throw new RangeError("PNG missing IHDR");
            s += 12 + g;
        }
        if (!i)
            throw new RangeError("PNG missing end");
        const t = new Uint8Array(h.reduce((g, u) => g + u.length, 0));
        let d = 0;
        for (const g of h)
            t.set(g, d), d += g.length;
        const c = a * 4, l = await De(t, new DecompressionStream("deflate"), n * (c + 1));
        if (l.length !== n * (c + 1))
            throw new RangeError("PNG scanline size");
        const f = new Uint8Array(a * n * 4);
        for (let g = 0; g < n; g++) {
            const u = l[g * (c + 1)];
            if (u > 4)
                throw new RangeError("PNG filter");
            for (let p = 0; p < c; p++) {
                const y = g * c + p, I = p >= 4 ? f[y - 4] : 0, w = g ? f[y - c] : 0, b = p >= 4 && g ? f[y - c - 4] : 0;
                let E = 0;
                if (u === 1 && (E = I), u === 2 && (E = w), u === 3 && (E = Math.floor((I + w) / 2)), u === 4) {
                    const R = I + w - b, x = Math.abs(R - I), v = Math.abs(R - w), A = Math.abs(R - b);
                    E = x <= v && x <= A ? I : v <= A ? w : b;
                }
                f[y] = l[g * (c + 1) + p + 1] + E & 255;
            }
        }
        return { width: a, height: n, rgba: f };
    }
    async function Mr(r) {
        const e = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(r.get("model.json")));
        if (xe(e), e.extensions?.[q])
            return Re(e.extensions[q]);
        if (e.runtimeSchemaVersion !== "1.1-rig")
            throw new RangeError("Unsupported runtime model");
        const s = (d, c) => d ? [d[0], d[1], d[2]] : c, a = (d, c) => {
            const l = H(d.axes), f = Array(l.cellCount);
            for (const g of d.cells) {
                const u = g.coordinate.reduce((p, y, I) => p + y * d.axes.slice(0, I).reduce((w, b) => w * b.keys.length, 1), 0);
                if (f[u])
                    throw new RangeError("Duplicate runtime grid cell");
                f[u] = Float32Array.from(g.form[c]);
            }
            if (f.some(g => !g) || d.cells.length !== l.cellCount)
                throw new RangeError("Incomplete runtime grid");
            return { grid: l, forms: f };
        }, n = d => d === "__a2dr_solid" ? "__a2dr_imported_solid" : d, i = await Promise.all(e.resources.textures.map(async (d) => {
            const c = r.get(d.path);
            if (!c)
                throw new RangeError("Missing runtime texture");
            return { id: n(d.id), ...await Me(c) };
        })), m = e.deformers.map(d => {
            if (d.type !== "warp" && d.type !== "rotation")
                throw new RangeError("Unsupported runtime deformer");
            const c = Object.fromEntries(Object.entries(d).filter(([f]) => ["id", "parentId", "partId", "visible", "enabled", "type", "baseAngle", "rows", "columns", "bilinear", "grid"].includes(f))), l = c.grid;
            for (const f of l.cells) {
                const { type: g, ...u } = f.form;
                if (g !== void 0 && g !== d.type)
                    throw new RangeError("Runtime deformer form type mismatch");
                for (const p of ["multiplyColor", "screenColor"]) {
                    const y = u[p];
                    Array.isArray(y) && y.length === 3 && (u[p] = [...y, p === "multiplyColor" ? 1 : 0]);
                }
                f.form = u;
            }
            if (Array.isArray(d.blendShapes)) {
                const f = d.blendShapes;
                Object.assign(c, { blendShapes: f.map((g, u) => ({ id: `${d.id}:${u}`, parameterId: g.parameterId, keys: g.keys, neutralIndex: g.keys.indexOf(g.neutralValue), forms: g.forms.map((p, y) => y === g.keys.indexOf(g.neutralValue) ? null : { ...Object.fromEntries(Object.entries(p).filter(([I]) => !["multiplyColor", "screenColor"].includes(I))), multiplyColor: s(p.multiplyColor, [1, 1, 1]), screenColor: s(p.screenColor, [0, 0, 0]) }), limits: (g.constraints ?? []).map(p => ({ parameterId: p.parameterId, points: p.keys.map(y => ({ value: y.key, weight: y.weight })) })) })) });
            }
            return c;
        }), o = e.drawables, h = { schemaVersion: 1, parameters: e.parameters.map(d => ({ id: d.id, min: d.minimum, max: d.maximum, defaultValue: d.default, repeat: d.repeat, kind: d.type === "BLEND_SHAPE" ? "blend_shape" : "normal" })), rotations: [], textures: i, meshes: o.map(d => ({ id: d.id, parentId: null, textureId: n(d.textureId), uvs: Float32Array.from(d.uvs), indices: Uint16Array.from(d.indices), ...(() => { const c = a(d.grid, "vertexOffsets"); return { grid: c.grid, forms: c.forms.map(l => Float32Array.from(l, (f, g) => f + d.positions[g])) }; })() })), authoring: { canvas: { width: e.canvas.width, height: e.canvas.height }, layers: [], bones: [], nativeCascade: { coordinateSpace: "cubism-y-down", runtimeCanvas: e.canvas, ...e.renderGroups ? { renderGroups: e.renderGroups } : {}, ...e.ownershipOnlyParts !== void 0 ? { ownershipOnlyParts: e.ownershipOnlyParts } : {}, deformers: m, bindings: o.map(d => ({ meshId: d.id, parentId: d.parentId })) }, parts: e.parts.map(d => ({ id: d.id, name: d.id, parentId: d.parentId, visible: d.visible ?? !0, opacity: d.opacity ?? 1, ...d.drawOrder !== void 0 ? { drawOrder: d.drawOrder } : {}, offscreen: d.groupMode !== "pass-through", groupMode: d.groupMode ?? "isolated", ...d.enabled !== void 0 ? { enabled: d.enabled } : {} })), masks: o.map(d => ({ meshId: d.id, maskedBy: d.maskedBy ?? [], invert: d.invertMask ?? !1, culling: d.culling ?? !1 })), appearances: o.map(d => ({ meshId: d.id, partId: d.partId, visible: d.visible, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: d.blendMode === 1 ? "additive" : d.blendMode === 2 ? "multiplicative" : "normal" })), appearanceForms: o.map(d => ({ meshId: d.id, axes: d.grid.axes, forms: [...d.grid.cells].sort((c, l) => { const f = g => g.coordinate.reduce((u, p, y) => u + p * d.grid.axes.slice(0, y).reduce((I, w) => I * w.keys.length, 1), 0); return f(c) - f(l); }).map(c => ({ opacity: c.form.opacity, drawOrder: c.form.drawOrder, multiply: s(c.form.multiplyColor, [1, 1, 1]), screen: s(c.form.screenColor, [0, 0, 0]) })) })), partForms: e.parts.filter(d => d.grid).map(d => ({ partId: d.id, axes: d.grid.axes, forms: [...d.grid.cells].sort((c, l) => { const f = g => g.coordinate.reduce((u, p, y) => u + p * d.grid.axes.slice(0, y).reduce((I, w) => I * w.keys.length, 1), 0); return f(c) - f(l); }).map(c => ({ opacity: c.form.opacity, multiply: s(c.form.multiplyColor, [1, 1, 1]), screen: s(c.form.screenColor, [0, 0, 0]) })) })), glues: (e.glues ?? []).map(d => ({ id: d.id, meshA: d.meshA, meshB: d.meshB, intensity: d.grid.cells[0].form.intensity, pairs: d.pairs.map(c => ({ a: c.indexA, b: c.indexB, weightA: c.weightA, weightB: c.weightB })) })), objectBlendShapes: [] } }, t = [];
        for (const [d, c] of [["mesh", e.drawables], ["part", e.parts], ["glue", e.glues ?? []]])
            for (const l of c)
                for (const [f, g] of (l.blendShapes ?? []).entries()) {
                    const u = g.forms.map(p => {
                        const y = {};
                        for (const I of ["opacity", "drawOrder", "intensity"])
                            typeof p[I] == "number" && Object.assign(y, { [I]: p[I] });
                        return Array.isArray(p.multiplyColor) && Object.assign(y, { multiply: p.multiplyColor.slice(0, 3) }), Array.isArray(p.screenColor) && Object.assign(y, { screen: p.screenColor.slice(0, 3) }), Array.isArray(p.vertexOffsets) && Object.assign(y, { positions: p.vertexOffsets.map((I, w) => I + l.positions[w]) }), y;
                    });
                    t.push({ id: `${d}:${l.id}:${f}`, target: { kind: d, id: l.id }, binding: { parameterId: g.parameterId, keys: g.keys, neutralIndex: g.keys.indexOf(g.neutralValue), forms: u.map((p, y) => g.keys[y] === g.neutralValue ? null : p), limits: (g.constraints ?? []).map(p => ({ parameterId: p.parameterId, points: p.keys.map(y => ({ value: y.key, weight: y.weight })) })) } });
                }
        return h.authoring.objectBlendShapes = t, h.authoring.motions = (e.resources.motions ?? []).map((d, c) => {
            const l = r.get(d.path);
            if (!l)
                throw new RangeError("Missing motion resource");
            return Pr(JSON.parse(new TextDecoder().decode(l)), d.id ?? `motion-${c}`, d.group ?? d.id ?? `Motion ${c + 1}`);
        }), h.authoring.expressions = (e.resources.expressions ?? []).map((d, c) => {
            const l = r.get(d.path);
            if (!l)
                throw new RangeError("Missing expression resource");
            return We(new TextDecoder("utf-8", { fatal: !0 }).decode(l), d.id ?? `expression-${c}`, d.name ?? d.id ?? `Expression ${c + 1}`, h);
        }), j(h), h;
    }
    function Te(r, e) { return { Version: 3, Meta: { PhysicsSettingCount: 1, TotalInputCount: 1, TotalOutputCount: 1, VertexCount: 2, Fps: 60, EffectiveForces: { Gravity: { X: 0, Y: -1 }, Wind: { X: 0, Y: 0 } }, PhysicsDictionary: [{ Id: "P1Pendulum", Name: "P1 pendulum" }] }, PhysicsSettings: [{ Id: "P1Pendulum", Input: [{ Source: { Target: "Parameter", Id: r }, Weight: 100, Type: "X", Reflect: !1 }], Output: [{ Destination: { Target: "Parameter", Id: e }, VertexIndex: 1, Scale: 1, Weight: 100, Type: "Angle", Reflect: !1 }], Vertices: [{ Position: { X: 0, Y: 0 }, Mobility: 0, Delay: 0, Acceleration: 0, Radius: 0 }, { Position: { X: 0, Y: 1 }, Mobility: .8, Delay: .2, Acceleration: 1, Radius: 1 }], Normalization: { Position: { Minimum: -1, Maximum: 1, Default: 0 }, Angle: { Minimum: -30, Maximum: 30, Default: 0 } } }] }; }
    const fe = new TextEncoder, he = new TextDecoder("utf-8", { fatal: !0 });
    function re(r, e) {
        if (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).sort().join("|") !== e.sort().join("|"))
            throw new RangeError("Unexpected textured schema fields");
    }
    function Ce(r) {
        if (!r || r.length > 8 * 1024 * 1024)
            throw new RangeError("Texture JSON budget");
        const e = he.decode(r);
        let s = 0, a = !1, n = !1;
        for (const i of e)
            if (a)
                n ? n = !1 : i === "\\" ? n = !0 : i === '"' && (a = !1);
            else if (i === '"')
                a = !0;
            else if (i === "{" || i === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth");
            }
            else
                (i === "}" || i === "]") && s--;
        return JSON.parse(e);
    }
    async function Tr(r) {
        if (j(r), r.authoring?.warps?.length || r.authoring?.glues?.length || r.authoring?.swings?.length || r.authoring?.parts?.some(o => o.offscreen))
            throw new RangeError("Use A2DR document-v1 export for advanced deformation");
        const e = r.textures ?? [];
        if (!e.length)
            throw new RangeError("Texture profile requires assets");
        const s = Le({ ...r, authoring: void 0, textures: void 0, meshes: r.meshes.map(o => { const { textureId: h, uvs: t, ...d } = o; return d; }) }), a = r.p1Effects, n = { ...s, ...a ? { p1Effects: a } : {}, runtimeSchemaVersion: "1.0-textured", meshes: s.meshes.map((o, h) => ({ ...o, ...r.meshes[h].textureId ? { textureId: r.meshes[h].textureId, uvs: Array.from(r.meshes[h].uvs) } : {} })), resources: { ...s.resources, textures: e.map((o, h) => ({ id: o.id, path: `textures/${h}.png`, width: o.width, height: o.height })), physics: a?.physics ? "physics.json" : null } }, i = new Map([["model.json", fe.encode(JSON.stringify(n))]]);
        for (let o = 0; o < e.length; o++) {
            const h = e[o];
            i.set(`textures/${o}.png`, await Dr(h.width, h.height, h.rgba));
        }
        a?.physics && i.set("physics.json", fe.encode(JSON.stringify(Te(a.physics.input, a.physics.output))));
        const m = [];
        for (const [o, h] of i)
            m.push({ path: o, bytes: h.length, sha256: await T(h) });
        return i.set("manifest.json", fe.encode(JSON.stringify({ format: ee, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-textured", entry: "model.json", requiredFeatures: [...G, ...oe(r), "texture.rgba8-v1", ...a?.maskRect ? ["mask.rect-v1"] : [], ...a?.physics ? ["physics.pendulum-fixture-v1"] : []], files: m }))), X(Y(i), "A2DR");
    }
    async function Cr(r) {
        const e = z(r);
        if (e.kind !== "A2DR")
            throw new RangeError("Runtime envelope required");
        const s = await U(e.zip), a = Ce(s.get("manifest.json"));
        if (re(a, ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), a.format !== "A2DEditor" && !te(a.format) || a.kind !== "runtime" || a.editable !== !1 || a.version !== 1 || a.runtimeSchemaVersion !== "1.0-textured" || a.entry !== "model.json" || !Array.isArray(a.requiredFeatures) || a.requiredFeatures.some(u => ![...G, ie, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(u)) || !Array.isArray(a.files) || a.files.length < 2 || a.files.length > 66 || s.size !== a.files.length + 1)
            throw new RangeError("Invalid textured manifest");
        const n = new Set;
        for (const u of a.files) {
            if (re(u, ["path", "bytes", "sha256"]), n.has(u.path) || !["model.json", "physics.json"].includes(u.path) && !/^textures\/(0|[1-9]\d*)\.png$/.test(u.path))
                throw new RangeError("Invalid resource closure");
            n.add(u.path);
            const p = s.get(u.path);
            if (!p || p.length !== u.bytes || await T(p) !== u.sha256)
                throw new RangeError("Texture package integrity");
        }
        Ce(s.get("model.json"));
        const i = JSON.parse(he.decode(s.get("model.json")));
        if (re(i, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources", ...i.p1Effects ? ["p1Effects"] : []]), i.runtimeSchemaVersion !== "1.0-textured" || !Array.isArray(i.meshes) || !Array.isArray(i.resources?.textures) || i.resources.textures.length < 1 || i.resources.textures.length > 64)
            throw new RangeError("Texture profile");
        const m = [], o = new Set;
        for (const u of i.resources.textures) {
            if (re(u, ["id", "path", "width", "height"]), typeof u.path != "string" || !/^textures\/(0|[1-9]\d*)\.png$/.test(u.path) || o.has(u.path) || typeof u.id != "string")
                throw new RangeError("Texture reference");
            o.add(u.path);
            const p = await Me(s.get(u.path));
            if (u.width !== p.width || u.height !== p.height)
                throw new RangeError("Texture dimensions");
            m.push({ id: u.id, ...p });
        }
        if (s.size !== m.length + 2 + (i.p1Effects?.physics ? 1 : 0))
            throw new RangeError("Texture resource closure");
        const h = i.meshes.map(u => {
            if (u.textureId === void 0 && u.uvs === void 0)
                return null;
            if (typeof u.textureId != "string" || !m.some(p => p.id === u.textureId) || !Array.isArray(u.uvs) || u.uvs.some(p => typeof p != "number" || !Number.isFinite(p)))
                throw new RangeError("Texture UV");
            return { textureId: u.textureId, uvs: Float32Array.from(u.uvs) };
        }), t = i.p1Effects;
        if (!t?.physics && (i.resources.physics !== null || s.has("physics.json")))
            throw new RangeError("Unclaimed physics resource");
        if (t) {
            if (Object.keys(t).some(u => !["maskRect", "physics"].includes(u)))
                throw new RangeError("Unknown P1 effects");
            if (t.physics) {
                re(t.physics, ["input", "output"]);
                const u = JSON.stringify(Te(t.physics.input, t.physics.output));
                if (he.decode(s.get("physics.json")) !== u || i.resources.physics !== "physics.json")
                    throw new RangeError("Unsupported physics fixture");
            }
        }
        const { p1Effects: d, ...c } = i, l = i.meshes.map(u => { const { textureId: p, uvs: y, ...I } = u; return I; }), f = ue({ ...c, runtimeSchemaVersion: "1.0-minimal", resources: { ...i.resources, textures: [], physics: null }, meshes: l });
        t && (f.p1Effects = t), f.textures = m, f.meshes = f.meshes.map((u, p) => ({ ...u, ...h[p] ?? {} })), j(f);
        const g = [...G, ...oe(f), "texture.rgba8-v1", ...t?.maskRect ? ["mask.rect-v1"] : [], ...t?.physics ? ["physics.pendulum-fixture-v1"] : []];
        if (JSON.stringify(a.requiredFeatures) !== JSON.stringify(g))
            throw new RangeError("Feature closure mismatch");
        return f;
    }
    const ie = "rotation.static-v1";
    function oe(r) { return r.rotations.some(e => e.angleParameterId === null) ? [ie] : []; }
    const G = ["mesh.solid-v1", "keyforms.dense-absolute-f32-v1", "rotation.local-chain-v1"], Ue = new TextEncoder, Ur = new TextDecoder("utf-8", { fatal: !0 });
    async function T(r) { const e = new Uint8Array(r.length); return e.set(r), Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", e)), s => s.toString(16).padStart(2, "0")).join(""); }
    function M(r, e) {
        if (r === null || typeof r != "object" || Array.isArray(r))
            throw new RangeError("Expected object");
        const s = r;
        if (Object.keys(s).sort().join("|") !== [...e].sort().join("|"))
            throw new RangeError("Unexpected or missing schema fields");
        return s;
    }
    function $(r) {
        if (typeof r != "string" || !r || r.length > 240)
            throw new RangeError("Invalid string");
        return r;
    }
    function F(r) {
        if (typeof r != "number" || !Number.isFinite(r))
            throw new RangeError("Invalid number");
        return r;
    }
    function $e(r) {
        if (typeof r != "boolean")
            throw new RangeError("Invalid boolean");
        return r;
    }
    function N(r, e = 1e5) {
        if (!Array.isArray(r) || r.length > e)
            throw new RangeError("Array budget");
        return r;
    }
    function Ve(r) { return r === null ? null : $(r); }
    function me(r) {
        if (r.length > 8 * 1024 * 1024)
            throw new RangeError("JSON budget");
        const e = Ur.decode(r);
        let s = 0, a = !1, n = !1;
        for (const i of e)
            if (a)
                n ? n = !1 : i === "\\" ? n = !0 : i === '"' && (a = !1);
            else if (i === '"')
                a = !0;
            else if (i === "{" || i === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth budget");
            }
            else
                (i === "}" || i === "]") && s--;
        return JSON.parse(e);
    }
    function Le(r) { return j(r), { runtimeSchemaVersion: "1.0-minimal", coordinates: { space: "normalized-canvas", yAxis: "up", angleUnit: "degrees", float: "binary32" }, render: { color: [.2, .8, .6, 1], blend: "normal", opacity: 1 }, parameters: r.parameters.map(e => ({ id: e.id, min: e.min, max: e.max, defaultValue: e.defaultValue })), rotations: r.rotations.map(e => ({ id: e.id, parentId: e.parentId, angleParameterId: e.angleParameterId, degreesPerUnit: e.degreesPerUnit, transform: { angleDegrees: e.transform.angleDegrees, scale: e.transform.scale, flipX: e.transform.flipX, flipY: e.transform.flipY, ox: e.transform.ox, oy: e.transform.oy } })), meshes: r.meshes.map(e => ({ id: e.id, parentId: e.parentId, axes: e.grid.axes.map(s => ({ parameterId: s.parameterId, keys: Array.from(s.keys) })), forms: e.forms.map(s => Array.from(s)), indices: Array.from(e.indices) })), resources: { textures: [], motions: [], expressions: [], physics: null } }; }
    function ue(r) {
        const e = M(r, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources"]);
        if (e.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Unsupported runtime schema");
        const s = M(e.coordinates, ["space", "yAxis", "angleUnit", "float"]);
        if (s.space !== "normalized-canvas" || s.yAxis !== "up" || s.angleUnit !== "degrees" || s.float !== "binary32")
            throw new RangeError("Unsupported coordinates");
        const a = M(e.render, ["color", "blend", "opacity"]);
        if (JSON.stringify(a.color) !== "[0.2,0.8,0.6,1]" || a.blend !== "normal" || a.opacity !== 1)
            throw new RangeError("Unsupported rendering feature");
        const n = M(e.resources, ["textures", "motions", "expressions", "physics"]);
        if (N(n.textures).length || N(n.motions).length || N(n.expressions).length || n.physics !== null)
            throw new RangeError("Resource capability not implemented");
        const i = N(e.parameters, 256).map(d => { const c = M(d, ["id", "min", "max", "defaultValue"]); return { id: $(c.id), min: F(c.min), max: F(c.max), defaultValue: F(c.defaultValue) }; }), m = N(e.rotations, 256).map(d => { const c = M(d, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]), l = M(c.transform, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]); return { id: $(c.id), parentId: Ve(c.parentId), angleParameterId: c.angleParameterId === null ? null : $(c.angleParameterId), degreesPerUnit: F(c.degreesPerUnit), transform: { angleDegrees: F(l.angleDegrees), scale: F(l.scale), flipX: $e(l.flipX), flipY: $e(l.flipY), ox: F(l.ox), oy: F(l.oy) } }; });
        let o = 0;
        const h = N(e.meshes, 128).map(d => {
            const c = M(d, ["id", "parentId", "axes", "forms", "indices"]), l = N(c.axes, 8).map(u => { const p = M(u, ["parameterId", "keys"]); return { parameterId: $(p.parameterId), keys: N(p.keys, 64).map(F) }; }), f = N(c.forms, 4096).map(u => {
                const p = N(u, 131070).map(F);
                if (o += p.length, o > 1e6)
                    throw new RangeError("Model coordinate budget");
                if (p.some(y => !Number.isFinite(Math.fround(y))))
                    throw new RangeError("Float32 overflow");
                return Float32Array.from(p);
            }), g = N(c.indices, 3e5).map(F);
            if (g.some(u => !Number.isInteger(u) || u < 0 || u > 65535))
                throw new RangeError("Invalid uint16 index");
            return { id: $(c.id), parentId: Ve(c.parentId), grid: H(l), forms: f, indices: Uint16Array.from(g) };
        }), t = { schemaVersion: 1, parameters: i, rotations: m, meshes: h };
        return j(t), t;
    }
    async function ge(r) {
        if (r.parameters.some(n => n.kind !== void 0 || n.repeat !== void 0))
            throw new RangeError("Parameter kind/repeat metadata require A2DW; runtime export is not supported");
        if (r.parameters.some(n => n.name !== void 0))
            throw new RangeError("Parameter names require A2DW; runtime metadata export is not supported");
        if (r.deformPaths || r.viewAssets)
            throw new RangeError("Editor paths/view assets require A2DW; refuse lossy runtime export");
        if (r.authoring)
            throw new RangeError("Authoring runtime baking is not supported; save A2DW instead");
        if (r.p1Effects && !r.textures?.length)
            throw new RangeError("P1 effects require textured profile");
        if (r.textures?.length)
            return Tr(r);
        const e = Le(r);
        ue(e);
        const s = Ue.encode(JSON.stringify(e)), a = { format: ee, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-minimal", entry: "model.json", requiredFeatures: [...G, ...oe(r)], files: [{ path: "model.json", bytes: s.length, sha256: await T(s) }] };
        return X(Y(new Map([["manifest.json", Ue.encode(JSON.stringify(a))], ["model.json", s]])), "A2DR");
    }
    async function ze(r, e) {
        const s = z(r);
        if (s.kind !== "A2DR")
            throw new RangeError("A2DW loader required");
        const a = await U(s.zip, e), n = a.get("manifest.json");
        if (!n)
            throw new RangeError("Missing A2D manifest");
        if (me(n).runtimeSchemaVersion === "1.0-textured")
            return Cr(r);
        const m = M(me(n), ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]);
        if (m.format !== "A2DEditor" && !te(m.format) || m.kind !== "runtime" || m.editable !== !1 || m.version !== 1 || m.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Not supported A2D runtime (workspace ZIP is separate)");
        const o = N(m.requiredFeatures, 32).map($);
        if (o.some(c => ![...G, ie].includes(c)))
            throw new RangeError("Unsupported required features");
        const h = N(m.files, 128), t = new Set;
        for (const c of h) {
            const l = M(c, ["path", "bytes", "sha256"]), f = $(l.path);
            if (f === "manifest.json" || t.has(f))
                throw new RangeError("Duplicate/self manifest entry");
            t.add(f);
            const g = a.get(f);
            if (!g || g.length !== F(l.bytes) || await T(g) !== $(l.sha256))
                throw new RangeError("A2D size/SHA256 mismatch");
        }
        if (a.size !== t.size + 1 || m.entry !== "model.json" || h.length !== 1 || !t.has("model.json"))
            throw new RangeError("Runtime resource closure mismatch");
        const d = ue(me(a.get("model.json")));
        if ([...o].sort().join("|") !== [...G, ...oe(d)].sort().join("|"))
            throw new RangeError("Feature closure mismatch");
        return d;
    }
    const $r = new TextEncoder, V = new TextDecoder("utf-8", { fatal: !0 });
    function Vr(r) { return { projectId: crypto.randomUUID(), history: { past: [], present: r, future: [] } }; }
    function Be(r) { return { ...r, authoring: void 0, deformPaths: void 0, viewAssets: void 0, materialLibrary: void 0, parameters: r.parameters.map(e => ({ id: e.id, min: e.min, max: e.max, defaultValue: e.defaultValue })) }; }
    function P(r) { return $r.encode(JSON.stringify(r)); }
    async function Lr(r, e) {
        const { projectId: s } = r, a = r.journal;
        a && Ge(a);
        const n = a ? { past: a.nodes.slice(0, a.nodes.findIndex(l => l.id === a.head)).map(l => l.document), present: a.nodes.find(l => l.id === a.head).document, future: a.nodes.slice(a.nodes.findIndex(l => l.id === a.head) + 1).map(l => l.document) } : r.history;
        for (const l of [...n.past, n.present, ...n.future])
            j(l);
        if (!/^[a-zA-Z0-9-]{1,64}$/.test(s) || n.past.length + n.future.length > 100)
            throw new RangeError("Workspace ID/history budget");
        const i = await U(z(await ge(Be(n.present))).zip), m = JSON.parse(V.decode(i.get("manifest.json")));
        i.delete("manifest.json");
        const o = [...n.past, n.present, ...n.future], h = `workspace/${s}/`, t = n.past.length;
        for (let l = 0; l < o.length; l++) {
            const f = o[l].parameters.filter(u => u.kind !== void 0 || u.repeat !== void 0).map(u => ({ id: u.id, ...u.kind !== void 0 ? { kind: u.kind } : {}, ...u.repeat !== void 0 ? { repeat: u.repeat } : {} }));
            f.length && i.set(`${h}history/parameter-metadata/${l}.json`, P(f));
            const g = o[l].parameters.filter(u => u.name !== void 0).map(u => ({ id: u.id, name: u.name }));
            g.length && i.set(`${h}history/parameter-names/${l}.json`, P(g)), o[l].materialLibrary && i.set(`${h}history/materials/${l}.json`, P(o[l].materialLibrary)), o[l].viewAssets && i.set(`${h}history/view-assets/${l}.json`, P(o[l].viewAssets)), o[l].deformPaths && i.set(`${h}history/paths/${l}.json`, P(o[l].deformPaths)), o[l].authoring && i.set(`${h}history/authoring/${l}.json`, P(o[l].authoring)), i.set(`${h}history/snapshots/${l}.a2dr`, await ge(Be(o[l]))), i.set(`${h}history/nodes/${l}.json`, P({ id: String(l), parentId: l ? String(l - 1) : null, snapshot: `${h}history/snapshots/${l}.a2dr` }));
        }
        i.set(`${h}HEAD.json`, P({ nodeId: String(t), order: o.map((l, f) => String(f)) })), i.set("workspace.json", P({ schema: "web-p1-workspace-4", projectId: s, past: t, future: n.future.length })), a && i.set(`${h}branches.json`, P({ version: 1, head: a.head, nodes: a.nodes.map(l => ({ id: l.id, parent: l.parent, children: l.children, label: l.label })) }));
        const d = {};
        for (const [l, f] of [...i]) {
            if (!l.startsWith(`${h}history/snapshots/`))
                continue;
            const g = await U(z(f).zip);
            for (const [u, p] of g) {
                const y = `resources/${await T(p)}`;
                d[`${l}/${u}`] = y, i.set(y, p);
            }
            i.delete(l);
        }
        i.set(`${h}resources.json`, P({ schema: "workspace-resources-1", entries: d }));
        const c = [];
        for (const [l, f] of i)
            c.push({ path: l, bytes: f.length, sha256: await T(f) });
        return i.set("manifest.json", P({ format: ee, kind: "workspace", editable: !0, version: 1, workspaceSchemaVersion: "web-p1-workspace-1", projectId: s, runtimeSchemaVersion: m.runtimeSchemaVersion, entry: "model.json", requiredFeatures: m.requiredFeatures, files: c })), X(Y(i), "A2DW");
    }
    async function pe(r) {
        if (Pe(r) === "A2DR")
            throw new RangeError(jr);
        const e = await U(z(r).zip), s = w => {
            const b = e.get(w);
            if (!b)
                throw new RangeError(`Missing workspace file: ${w}`);
            const E = V.decode(b);
            if (E.length > 8 * 1024 * 1024)
                throw new RangeError("Workspace JSON budget");
            let R = 0, x = !1, v = !1;
            for (const A of E)
                if (x)
                    v ? v = !1 : A === "\\" ? v = !0 : A === '"' && (x = !1);
                else if (A === '"')
                    x = !0;
                else if (A === "{" || A === "[") {
                    if (++R > 32)
                        throw new RangeError("Workspace depth");
                }
                else
                    (A === "}" || A === "]") && R--;
            return JSON.parse(E);
        }, a = (w, b) => {
            if (Object.keys(w).sort().join("|") !== b.sort().join("|"))
                throw new RangeError("Unsupported workspace fields; refuse lossy load");
        }, n = s("manifest.json");
        if (a(n, ["format", "kind", "editable", "version", "workspaceSchemaVersion", "projectId", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), n.format !== "A2DEditor" && !te(n.format) || n.kind !== "workspace" || n.editable !== !0 || n.version !== 1 || n.workspaceSchemaVersion !== "web-p1-workspace-1" || !["1.0-minimal", "1.0-textured"].includes(n.runtimeSchemaVersion) || n.entry !== "model.json" || !/^[a-zA-Z0-9-]{1,64}$/.test(n.projectId) || !Array.isArray(n.requiredFeatures) || n.requiredFeatures.some(w => ![...G, ie, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(w)))
            throw new RangeError("Unsupported or contradictory workspace manifest");
        if (!Array.isArray(n.files) || n.files.length + 1 !== e.size)
            throw new RangeError("Workspace inventory mismatch");
        const i = new Set;
        for (const w of n.files) {
            if (a(w, ["path", "bytes", "sha256"]), typeof w.path != "string" || w.path === "manifest.json" || i.has(w.path))
                throw new RangeError("Duplicate inventory");
            i.add(w.path);
            const b = e.get(w.path);
            if (!b || w.bytes !== b.length || w.sha256 !== await T(b))
                throw new RangeError("Workspace integrity mismatch");
        }
        const m = `workspace/${n.projectId}/`, o = `${m}resources.json`;
        if (e.has(o)) {
            const w = s(o);
            if (a(w, ["schema", "entries"]), w.schema !== "workspace-resources-1" || !w.entries || typeof w.entries != "object" || Array.isArray(w.entries))
                throw new RangeError("Invalid resource index");
            const b = Object.entries(w.entries);
            if (b.length > 32768)
                throw new RangeError("Resource reference budget");
            const E = new Set;
            let R = 0;
            for (const [v, A] of b) {
                if (!v.startsWith(`${m}history/snapshots/`) || v.split("/").some(O => !O || O === "." || O === "..") || e.has(v) || typeof A != "string" || !/^resources\/[0-9a-f]{64}$/.test(A))
                    throw new RangeError("Invalid resource reference");
                const S = e.get(A);
                if (!S || A !== `resources/${await T(S)}`)
                    throw new RangeError("Missing or corrupt resource");
                if (R += S.length, R > 512 * 1024 * 1024)
                    throw new RangeError("Expanded resource budget");
                E.add(A);
            }
            for (const v of e.keys())
                if (v.startsWith("resources/") && !E.has(v))
                    throw new RangeError("Unreferenced resource");
            const x = new Map;
            for (const [v, A] of b) {
                const S = v.match(/^(.*\/history\/snapshots\/[0-9]+\.a2dr)\/(.+)$/);
                if (!S)
                    throw new RangeError("Invalid snapshot resource");
                const O = x.get(S[1]) ?? new Map;
                O.set(S[2], e.get(A)), x.set(S[1], O);
            }
            for (const [v, A] of x)
                e.set(v, X(Y(A), "A2DR"));
            for (const v of E)
                e.delete(v);
            e.delete(o);
        }
        const h = s("workspace.json"), t = `workspace/${n.projectId}/`, d = s(`${t}HEAD.json`);
        if (a(h, ["schema", "projectId", "past", "future"]), a(d, ["nodeId", "order"]), !["web-p1-workspace-1", "web-p1-workspace-2", "web-p1-workspace-3", "web-p1-workspace-4"].includes(h.schema) || h.projectId !== n.projectId || !Number.isInteger(h.past) || h.past < 0 || !Number.isInteger(h.future) || h.future < 0 || h.past + h.future > 100 || d.nodeId !== String(h.past) || !Array.isArray(d.order) || d.order.length !== h.past + h.future + 1)
            throw new RangeError("Workspace history mismatch");
        const c = new Set(["manifest.json", "model.json", "workspace.json", `${t}HEAD.json`, "thumbnail.png"]);
        if (n.runtimeSchemaVersion === "1.0-textured")
            for (const w of e.keys())
                /^textures\/(0|[1-9]\d*)\.png$/.test(w) && c.add(w);
        n.requiredFeatures.includes("physics.pendulum-fixture-v1") && c.add("physics.json");
        const l = async (w) => {
            const b = new Map([["model.json", w]]);
            if (n.runtimeSchemaVersion === "1.0-textured")
                for (const [R, x] of e)
                    /^textures\/(0|[1-9]\d*)\.png$/.test(R) && b.set(R, x);
            if (n.requiredFeatures.includes("physics.pendulum-fixture-v1")) {
                const R = e.get("physics.json");
                if (!R)
                    throw new RangeError("Missing physics");
                b.set("physics.json", R);
            }
            const E = [];
            for (const [R, x] of b)
                E.push({ path: R, bytes: x.length, sha256: await T(x) });
            return b.set("manifest.json", P({ format: ee, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: n.runtimeSchemaVersion, entry: "model.json", requiredFeatures: n.requiredFeatures, files: E })), ze(X(Y(b), "A2DR"));
        }, f = [];
        for (let w = 0; w < d.order.length; w++) {
            if (d.order[w] !== String(w))
                throw new RangeError("Invalid history order");
            const b = `${t}history/nodes/${w}.json`, E = `${t}history/snapshots/${w}.${h.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`, R = s(b);
            if (a(R, ["id", "parentId", "snapshot"]), c.add(b), c.add(E), R.id !== String(w) || R.parentId !== (w ? String(w - 1) : null) || R.snapshot !== E)
                throw new RangeError("Invalid history node");
            const x = e.get(E);
            if (!x)
                throw new RangeError("Missing snapshot");
            const v = h.schema !== "web-p1-workspace-1" ? await ze(x) : await l(x), A = `${t}history/materials/${w}.json`;
            e.has(A) && (c.add(A), v.materialLibrary = JSON.parse(V.decode(e.get(A))), j(v));
            const S = `${t}history/view-assets/${w}.json`;
            e.has(S) && (c.add(S), v.viewAssets = JSON.parse(V.decode(e.get(S))), j(v));
            const O = `${t}history/paths/${w}.json`;
            e.has(O) && (c.add(O), v.deformPaths = JSON.parse(V.decode(e.get(O))), j(v));
            const J = `${t}history/authoring/${w}.json`;
            if (e.has(J) && (c.add(J), v.authoring = JSON.parse(V.decode(e.get(J))), j(v)), h.schema === "web-p1-workspace-3" || h.schema === "web-p1-workspace-4") {
                const K = `${t}history/parameter-names/${w}.json`, Q = `${t}history/parameter-metadata/${w}.json`;
                if (h.schema === "web-p1-workspace-4" && e.has(Q)) {
                    c.add(Q);
                    const C = s(Q);
                    if (!Array.isArray(C) || C.length > 256)
                        throw new RangeError("Parameter metadata budget");
                    const W = new Set;
                    for (const k of C) {
                        if (!k || typeof k != "object" || Object.keys(k).some(L => !["id", "kind", "repeat"].includes(L)) || typeof k.id != "string" || W.has(k.id) || !v.parameters.some(L => L.id === k.id) || k.kind === void 0 && k.repeat === void 0 || k.kind !== void 0 && !["normal", "blend_shape"].includes(k.kind) || k.repeat !== void 0 && typeof k.repeat != "boolean")
                            throw new RangeError("Invalid parameter metadata");
                        W.add(k.id), v.parameters = v.parameters.map(L => L.id === k.id ? { ...L, ...k } : L);
                    }
                }
                if (e.has(K)) {
                    c.add(K);
                    const C = s(K);
                    if (!Array.isArray(C) || C.length > 256)
                        throw new RangeError("Invalid parameter names");
                    const W = new Map;
                    for (const k of C) {
                        if (a(k, ["id", "name"]), typeof k.id != "string" || typeof k.name != "string" || W.has(k.id) || !v.parameters.some(L => L.id === k.id))
                            throw new RangeError("Invalid parameter name reference");
                        W.set(k.id, k.name);
                    }
                    v.parameters = v.parameters.map(k => W.has(k.id) ? { ...k, name: W.get(k.id) } : k);
                }
            }
            j(v), f.push(v);
        }
        if (e.has(`${t}branches.json`) && c.add(`${t}branches.json`), [...e.keys()].some(w => !c.has(w)))
            throw new RangeError("Unsupported workspace data: refuse destructive save");
        const g = await l(e.get("model.json")), u = e.get(`${t}history/snapshots/${h.past}.${h.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`), p = h.schema !== "web-p1-workspace-1" ? (await U(z(u).zip)).get("model.json") : u;
        if (V.decode(e.get("model.json")) !== V.decode(p))
            throw new RangeError("Runtime/editor revision mismatch");
        g.parameters = g.parameters.map(w => { const b = f[h.past].parameters.find(E => E.id === w.id); return b ? { ...b } : w; }), f[h.past].viewAssets && (g.viewAssets = f[h.past].viewAssets), f[h.past].deformPaths && (g.deformPaths = f[h.past].deformPaths), f[h.past].authoring && (g.authoring = f[h.past].authoring), f[h.past].materialLibrary && (g.materialLibrary = f[h.past].materialLibrary), j(g);
        let y;
        const I = e.get(`${t}branches.json`);
        if (I) {
            const w = JSON.parse(V.decode(I));
            if (w.version !== 1 || !Array.isArray(w.nodes) || w.nodes.length !== f.length)
                throw new RangeError("Invalid branch schema");
            y = { head: w.head, nodes: w.nodes.map((b, E) => ({ ...b, document: f[E] })) }, Ge(y);
        }
        return { journal: y, projectId: n.projectId, history: { past: f.slice(0, h.past), present: g, future: f.slice(h.past + 1) } };
    }
    function Ge(r) {
        if (!r.nodes.length || r.nodes.length > 101)
            throw new RangeError("Branch budget");
        const e = new Map;
        for (const s of r.nodes) {
            if (!/^n[0-9]+$/.test(s.id) || e.has(s.id) || (s.parent === null ? e.size !== 0 : !e.has(s.parent)) || !Array.isArray(s.children) || s.label !== void 0 && (typeof s.label != "string" || s.label.length > 256))
                throw new RangeError("Invalid branch ancestry");
            e.set(s.id, s);
        }
        if (!e.has(r.head))
            throw new RangeError("Missing branch head");
        for (const s of r.nodes) {
            const a = r.nodes.filter(n => n.parent === s.id).map(n => n.id);
            if (a.length !== s.children.length || new Set(s.children).size !== a.length || s.children.some(n => !a.includes(n)))
                throw new RangeError("Invalid branch children");
        }
    }
    async function zr(r) {
        const e = z(r);
        if (e.kind !== "A2DR")
            throw new RangeError("Expected A2DR");
        const s = await U(e.zip);
        if (s.has("runtime.json")) {
            if (JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("runtime.json"))).contract !== "a2dr-document-v1" || !s.has("document.a2dw"))
                throw new RangeError("Invalid legacy runtime snapshot");
            return (await pe(s.get("document.a2dw"))).history.present;
        }
        const a = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("manifest.json") ?? new Uint8Array));
        if (a.format !== "A2DEditor" && !te(a.format) || a.kind !== "runtime" || a.runtimeSchemaVersion !== "1.1-rig" || a.entry !== "model.json" || !Array.isArray(a.files))
            throw new RangeError("Invalid runtime manifest");
        const n = new Set;
        for (const o of a.files) {
            if (!o || typeof o.path != "string" || n.has(o.path) || !Number.isSafeInteger(o.bytes) || typeof o.sha256 != "string")
                throw new RangeError("Invalid runtime inventory");
            n.add(o.path);
            const h = s.get(o.path);
            if (!h || h.length !== o.bytes || await T(h) !== o.sha256)
                throw new RangeError("Runtime file integrity mismatch");
        }
        if (n.size !== s.size - 1 || !n.has("model.json"))
            throw new RangeError("Runtime inventory mismatch");
        const i = JSON.parse(new TextDecoder().decode(s.get("model.json")));
        if (xe(i), i.extensions?.[q])
            return Re(i.extensions[q]);
        const m = s.get("source/document.a2dw");
        return !m || !a.files.some(o => o.path === "source/document.a2dw") ? Mr(s) : (await pe(m)).history.present;
    }
    const we = self;
    we.onmessage = async (r) => {
        try {
            const e = r.data, s = e.op === "export" ? await ge(e.doc) : e.op === "save" ? await Lr(e.workspace) : await Br(e.bytes);
            we.postMessage({ ok: !0, value: s }, s instanceof Uint8Array ? [s.buffer] : []);
        }
        catch (e) {
            we.postMessage({ ok: !1, error: e instanceof Error ? e.message : String(e) });
        }
    };
    async function Br(r) {
        const e = z(r), s = await U(e.zip), a = s.get("manifest.json"), n = a ? JSON.parse(new TextDecoder().decode(a)) : {};
        if (e.kind === "A2DW" && n.workspaceSchemaVersion === "python-rig-workspace-1") {
            const { encodeZip: i } = await Promise.resolve().then(function () { return Sr; });
            return n.kind = "runtime", n.editable = !1, delete n.workspaceSchemaVersion, s.set("manifest.json", new TextEncoder().encode(JSON.stringify(n))), Vr(await zr(X(i(s), "A2DR")));
        }
        return pe(r);
    }
})();
