import type { EditorDocument, EditableMesh } from '../../model/src/document';
export interface MeshPiece {
    mesh: EditableMesh;
    sources: {
        meshId: string;
        index: number;
    }[];
}
export function migrateObjectDependencies(doc: EditorDocument, ids: string[], pieces: MeshPiece[]): EditorDocument['authoring'] {
    const a = doc.authoring;
    if (!a)
        return a;
    const selected = new Set(ids), replacements = (id: string) => pieces.filter((p) => p.sources.some((s) => s.meshId === id));
    const usedLayerIds = new Set(a.layers.map((l) => l.id));
    const layerMap = new Map<string, string[]>();
    const layers = a.layers.flatMap((layer) => {
        if (!layer.meshId || !selected.has(layer.meshId))
            return [layer];
        const outputs = replacements(layer.meshId);
        const result = outputs.map((p, i) => {
            let id = layer.id;
            if (i) {
                let n = 1;
                while (usedLayerIds.has(`${layer.id}.piece${n}`))
                    n++;
                id = `${layer.id}.piece${n}`;
                usedLayerIds.add(id);
            }
            return { ...layer, id, meshId: p.mesh.id };
        });
        layerMap.set(layer.id, result.map((l) => l.id));
        return result;
    });
    const layerOwners = layers.flatMap((l) => (l.meshId ? [l.meshId] : []));
    if (new Set(layerOwners).size !== layerOwners.length)
        throw new RangeError('Cannot merge distinct source-layer identities; consolidate provenance explicitly');
    const expandLayers = (list: readonly string[]) => [
        ...new Set(list.flatMap((id) => layerMap.get(id) ?? [id])),
    ];
    const generation = a.generation
        ? {
            ...a.generation,
            layerIds: expandLayers(a.generation.layerIds),
            referenceLayerIds: expandLayers(a.generation.referenceLayerIds),
            refreshLayerIds: expandLayers(a.generation.refreshLayerIds),
            pendingClassifications: Object.fromEntries(Object.entries(a.generation.pendingClassifications).flatMap(([id, c]) => (layerMap.get(id) ?? [id]).map((next) => [next, structuredClone(c)]))),
            ...(a.generation.baseline
                ? {
                    baseline: {
                        ...a.generation.baseline,
                        appearance: a.generation.baseline.appearance.flatMap((f) => selected.has(f.meshId)
                            ? replacements(f.meshId).map((p) => ({ ...f, meshId: p.mesh.id }))
                            : [f]),
                    },
                }
                : {}),
        }
        : undefined;
    const nativeCascade = a.nativeCascade ? structuredClone(a.nativeCascade) : undefined;
    if (nativeCascade) {
        const bindings = nativeCascade.bindings.filter((b) => !selected.has(b.meshId));
        for (const p of pieces) {
            const originals = [...new Set(p.sources.map((s) => s.meshId))], old = originals.map((id) => nativeCascade!.bindings.find((b) => b.meshId === id));
            if (old.some(Boolean)) {
                if (old.some((b) => !b) || new Set(old.map((b) => b!.parentId)).size !== 1)
                    throw new RangeError('Cannot merge different native coordinate spaces');
                bindings.push({ meshId: p.mesh.id, parentId: old[0]!.parentId });
            }
        }
        nativeCascade.bindings = bindings;
        if (nativeCascade.renderGroups)
            nativeCascade.renderGroups = nativeCascade.renderGroups.map((group) => {
                const out = group.flatMap((ref) => selected.has(ref.id)
                    ? replacements(ref.id).map((p) => ({ ...ref, id: p.mesh.id }))
                    : [ref]);
                return out.filter((r, i) => out.findIndex((v) => v.type === r.type && v.id === r.id) === i);
            });
    }
    const regeneration = a.regeneration
        ? {
            ...a.regeneration,
            issues: [
                ...(a.regeneration.issues ?? []),
                ...ids.map((target) => ({ kind: 'ASSOCIATION_KEPT', target, field: 'meshes' })),
            ],
        }
        : undefined;
    const vertexGroups = (a.vertexGroups ?? []).filter((g) => !selected.has(g.meshId));
    for (const p of pieces) {
        const groups = (a.vertexGroups ?? []).filter((g) => p.sources.some((s) => s.meshId === g.meshId));
        for (const key of new Set(groups.map((g) => JSON.stringify([g.name, g.kind])))) {
            const matching = groups.filter((g) => JSON.stringify([g.name, g.kind]) === key), first = matching[0]!;
            vertexGroups.push({
                ...first,
                meshId: p.mesh.id,
                weights: p.sources.map((s) => matching.find((g) => g.meshId === s.meshId)?.weights[s.index] ?? 0),
            });
        }
    }
    const appearanceForms = (a.appearanceForms ?? []).filter((g) => !selected.has(g.meshId));
    for (const p of pieces) {
        const old = (a.appearanceForms ?? []).filter((g) => p.sources.some((s) => s.meshId === g.meshId));
        if (old.length) {
            if (new Set(old.map(({ meshId, ...v }) => {
                void meshId;
                return JSON.stringify(v);
            })).size > 1 ||
                new Set(p.sources.map((s) => s.meshId)).size !== old.length)
                throw new RangeError('Incompatible animated appearance');
            appearanceForms.push({ ...old[0]!, meshId: p.mesh.id });
        }
    }
    const masks = (a.masks ?? []).flatMap((mask) => {
        const owners = selected.has(mask.meshId)
            ? replacements(mask.meshId).map((p) => p.mesh.id)
            : [mask.meshId];
        const sources = [
            ...new Set(mask.maskedBy.flatMap((id) => selected.has(id) ? replacements(id).map((p) => p.mesh.id) : [id])),
        ];
        return owners.map((meshId) => {
            if (sources.includes(meshId))
                throw new RangeError('Merge would internalize mask');
            return { ...mask, meshId, maskedBy: sources };
        });
    });
    const uniqueMasks = Array.from(new Map(masks.map((mask) => [mask.meshId, mask])).values());
    for (const mask of masks)
        if (JSON.stringify(uniqueMasks.find((m) => m.meshId === mask.meshId)) !== JSON.stringify(mask))
            throw new RangeError('Incompatible merged masks');
    const objectChannelOverrides = (a.objectChannelOverrides ?? []).filter((g) => g.target.kind !== 'mesh' || !selected.has(g.target.id));
    for (const p of pieces) {
        const old = (a.objectChannelOverrides ?? []).filter((g) => g.target.kind === 'mesh' && p.sources.some((s) => s.meshId === g.target.id));
        if (old.length) {
            if (new Set(old.map((g) => JSON.stringify(g.channels))).size > 1)
                throw new RangeError('Incompatible channel overrides');
            objectChannelOverrides.push({
                target: { kind: 'mesh', id: p.mesh.id },
                channels: structuredClone(old[0]!.channels),
            });
        }
    }
    const objectBlendShapes = (a.objectBlendShapes ?? []).filter((g) => g.target.kind !== 'mesh' || !selected.has(g.target.id));
    for (const p of pieces) {
        const shapes = (a.objectBlendShapes ?? []).filter((g) => g.target.kind === 'mesh' && p.sources.some((s) => s.meshId === g.target.id));
        const contracts = new Map<string, typeof shapes>();
        for (const shape of shapes) {
            const { forms, ...binding } = shape.binding;
            void forms;
            const key = JSON.stringify(binding);
            contracts.set(key, [...(contracts.get(key) ?? []), shape]);
        }
        for (const group of contracts.values()) {
            const first = group[0]!, forms = first.binding.forms.map((_, i) => {
                const authored = group.map((g) => g.binding.forms[i]);
                if (authored.every((v) => v === null))
                    return null;
                const scalar = authored
                    .filter((v) => v !== null)
                    .map((v) => {
                    const { positions, ...channels } = v!;
                    void positions;
                    return channels;
                });
                if (new Set(scalar.map((v) => JSON.stringify(v))).size > 1)
                    throw new RangeError('Incompatible morph channels');
                return {
                    ...scalar[0],
                    positions: p.sources.flatMap((source) => {
                        const shape = group.find((g) => g.target.id === source.meshId), form = shape?.binding.forms[i], mesh = doc.meshes.find((m) => m.id === source.meshId)!;
                        return [
                            form?.positions?.[source.index * 2] ?? mesh.forms[0]![source.index * 2]!,
                            form?.positions?.[source.index * 2 + 1] ?? mesh.forms[0]![source.index * 2 + 1]!,
                        ];
                    }),
                };
            });
            const id = pieces.length === 1 ? first.id : `${first.id}.piece${pieces.indexOf(p)}`;
            objectBlendShapes.push({
                ...first,
                id,
                target: { kind: 'mesh', id: p.mesh.id },
                binding: { ...first.binding, forms },
            });
        }
    }
    const appearances = (a.appearances ?? []).filter((v) => !selected.has(v.meshId));
    for (const p of pieces) {
        const old = [...new Set(p.sources.map((s) => s.meshId))].flatMap((id) => a.appearances?.filter((v) => v.meshId === id) ?? []);
        if (old.length) {
            const values = old.map(({ meshId, ...v }) => {
                void meshId;
                return JSON.stringify(v);
            });
            if (new Set(values).size > 1)
                throw new RangeError('Incompatible appearance dependencies');
            appearances.push({ ...old[0]!, meshId: p.mesh.id });
        }
    }
    const skins = (a.skins ?? []).filter((s) => !selected.has(s.meshId));
    for (const p of pieces) {
        const rows = p.sources.map((s) => a.skins?.find((v) => v.meshId === s.meshId)), present = rows.filter(Boolean);
        if (!present.length)
            continue;
        if (present.length !== rows.length ||
            new Set(present.map((s) => s!.mode ?? 'joint-angle')).size > 1)
            throw new RangeError('Incompatible skin modes');
        skins.push({
            meshId: p.mesh.id,
            mode: present[0]!.mode,
            vertices: p.sources.map((s, i) => structuredClone(rows[i]!.vertices[s.index]!)),
        });
    }
    const bones = a.bones.map((b) => ({
        ...b,
        drawableIds: [
            ...new Set(b.drawableIds.flatMap((id) => selected.has(id) ? replacements(id).map((p) => p.mesh.id) : [id])),
        ],
    }));
    const warps = a.warps?.map((w) => ({
        ...w,
        meshIds: [
            ...new Set(w.meshIds.flatMap((id) => selected.has(id) ? replacements(id).map((p) => p.mesh.id) : [id])),
        ],
    }));
    const glueReplacements = new Map<string, string[]>();
    const usedGlueIds = new Set([...(a.warps ?? []), ...(a.glues ?? []), ...(a.swings ?? [])].map((n) => n.id));
    const glues = (a.glues ?? []).flatMap((g) => {
        if (!selected.has(g.meshA) && !selected.has(g.meshB))
            return [g];
        const targets = (id: string, index: number) => selected.has(id)
            ? pieces.flatMap((p) => p.sources.flatMap((s, i) => s.meshId === id && s.index === index ? [{ meshId: p.mesh.id, index: i }] : []))
            : [{ meshId: id, index }];
        const groups = new Map<string, {
            meshA: string;
            meshB: string;
            pairs: (typeof g.pairs)[number][];
        }>();
        const glueTarget = (id: string, index: number) => {
            const candidates = targets(id, index);
            return candidates.filter((t) => t.meshId === id).slice(0, 1).length
                ? candidates.filter((t) => t.meshId === id).slice(0, 1)
                : candidates.slice(0, 1);
        };
        for (const pair of g.pairs)
            for (const x of glueTarget(g.meshA, pair.a))
                for (const y of glueTarget(g.meshB, pair.b)) {
                    if (x.meshId === y.meshId)
                        throw new RangeError('Merge would internalize glue; detach it explicitly');
                    const key = JSON.stringify([x.meshId, y.meshId]);
                    const group = groups.get(key) ?? { meshA: x.meshId, meshB: y.meshId, pairs: [] };
                    group.pairs.push({ ...pair, a: x.index, b: y.index });
                    groups.set(key, group);
                }
        if (!groups.size)
            throw new RangeError('Topology would empty glue; detach it explicitly');
        const outputs = [...groups.values()].map((v, i) => {
            let id = g.id;
            if (i) {
                let suffix = 1;
                while (usedGlueIds.has(`${g.id}.piece${suffix}`))
                    suffix++;
                id = `${g.id}.piece${suffix}`;
                usedGlueIds.add(id);
            }
            return { ...g, ...v, id };
        });
        glueReplacements.set(g.id, outputs.map((output) => output.id));
        return outputs;
    });
    return {
        ...a,
        layers,
        ...(generation ? { generation } : {}),
        ...(nativeCascade ? { nativeCascade } : {}),
        ...(regeneration ? { regeneration } : {}),
        ...(a.vertexGroups ? { vertexGroups } : {}),
        ...(a.appearanceForms ? { appearanceForms } : {}),
        ...(a.masks ? { masks: uniqueMasks } : {}),
        ...(a.objectChannelOverrides ? { objectChannelOverrides } : {}),
        ...(a.objectBlendShapes
            ? {
                objectBlendShapes: objectBlendShapes.flatMap((shape) => {
                    if (shape.target.kind !== 'glue' || !glueReplacements.has(shape.target.id))
                        return [shape];
                    const used = new Set(objectBlendShapes.map((item) => item.id));
                    return glueReplacements.get(shape.target.id)!.map((id, i) => {
                        let shapeId = shape.id;
                        if (i) {
                            let suffix = 1;
                            while (used.has(`${shape.id}.piece${suffix}`))
                                suffix++;
                            shapeId = `${shape.id}.piece${suffix}`;
                            used.add(shapeId);
                        }
                        return {
                            ...structuredClone(shape),
                            id: shapeId,
                            target: { kind: 'glue' as const, id },
                        };
                    });
                }),
            }
            : {}),
        bones,
        ...(a.appearances ? { appearances } : {}),
        ...(a.skins ? { skins } : {}),
        ...(a.warps ? { warps } : {}),
        ...(a.glues ? { glues } : {}),
    };
}
