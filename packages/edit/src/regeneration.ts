import { remapMeshVertexConsumers, type VertexProvenance } from './mesh-reindex';
import { remapMeshSeams } from './mesh-seams';
import { worldToLocalLinearized } from '../../eval/src/linearized-mapping';
import { usedParameterIds } from '../../model/src/parameter-usage';
import { validateDocument, type EditorDocument, type EditableMesh } from '../../model/src/document';
import { generatedRig, generatedDocument, type GeneratedRig } from '../../model/src/regeneration';
import { compose, inverse, IDENTITY, type Affine } from '../../model/src/transform';
import { mergeNativeDeformer } from './regeneration-native';
import { createGrid, type Grid } from '../../model/src/grid';
import { EPS_KEY } from '../../eval/src/bracket';
import { samplePositions } from '../../eval/src/grid';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigWorlds } from '../../eval/src/native-rig-geometry';
import { apply } from '../../model/src/transform';
import { rotationXform } from '../../eval/src/rotation';
export interface RegenerationIssue {
    kind: 'CONFLICT' | 'REMOVED_EDITED' | 'AUTHORED_DELETED' | 'REPARENTED' | 'RETIRED_KEPT' | 'SAMPLED' | 'ASSOCIATION_KEPT';
    target: string;
    field?: string;
}
const equal = (a: unknown, b: unknown): boolean => {
    const plain = (v: unknown): unknown => ArrayBuffer.isView(v) ? Array.from(v as unknown as ArrayLike<number>) : v;
    return (JSON.stringify(a, (_k, v: unknown) => plain(v)) ===
        JSON.stringify(b, (_k, v: unknown) => plain(v)));
};
export function pickRegenerated<T>(g: T, n: T, m: T, onConflict: () => void): T {
    if (equal(m, g))
        return n;
    if (equal(n, g) || equal(m, n))
        return m;
    onConflict();
    return m;
}
function bounded(doc: EditorDocument): void {
    validateDocument(doc);
    if (doc.meshes.some((m) => m.forms.length > 4096))
        throw new RangeError('Regeneration form budget');
}
function parent(doc: EditorDocument, id: string | null, values: Readonly<Record<string, number>>): Affine {
    if (id === null)
        return IDENTITY;
    const n = doc.rotations.find((r) => r.id === id);
    if (!n)
        throw new RangeError('Regeneration parent missing');
    const transform = { ...n.transform };
    if (n.angleParameterId)
        transform.angleDegrees += (values[n.angleParameterId] ?? 0) * n.degreesPerUnit;
    const r = rotationXform(transform);
    return compose(parent(doc, n.parentId, values), [r.c12, r.c14, r.c15, r.c13, r.ox, r.oy]);
}
function space(doc: EditorDocument, mesh: EditableMesh, values: Readonly<Record<string, number>>) {
    const binding = doc.authoring?.nativeCascade?.bindings.find((b) => b.meshId === mesh.id);
    if (binding) {
        const world = binding.parentId === null
            ? undefined
            : evaluateNativeRigWorlds(documentCascadeRig(doc, values)!, values).worlds.get(binding.parentId);
        return {
            forward: (x: number, y: number): readonly [
                number,
                number
            ] => world ? world.apply(x, y) : [x, y],
            backward: (x: number, y: number, seed: readonly [
                number,
                number
            ]): readonly [
                number,
                number
            ] => {
                if (!world)
                    return [x, y];
                if (!world.inverse)
                    throw new RangeError('Native parent inverse missing');
                const local = worldToLocalLinearized(world, Float32Array.of(x, -y), Float32Array.from(seed), Float32Array.of(x, -y), new Set([0]));
                const mapped = world.apply(local[0]!, local[1]!);
                if (Math.hypot(mapped[0] - x, mapped[1] - y) > 0.001)
                    throw new RangeError('Native residual inverse did not converge');
                return [local[0]!, local[1]!];
            },
        };
    }
    const matrix = parent(doc, mesh.parentId, values), inv = inverse(matrix);
    return {
        forward: (x: number, y: number) => apply(matrix, x, y),
        backward: (x: number, y: number) => apply(inv, x, y),
    };
}
export function regenerationUnionGrid(grids: readonly Grid[]): Grid {
    const axes = new Map<string, number[]>();
    for (const grid of grids)
        for (const axis of grid.axes) {
            const values = axes.get(axis.parameterId) ?? [];
            for (const value of axis.keys)
                if (!values.some((v) => Math.abs(v - value) < EPS_KEY))
                    values.push(value);
            axes.set(axis.parameterId, values);
        }
    const result = createGrid([...axes].map(([parameterId, keys]) => ({ parameterId, keys: keys.sort((a, b) => a - b) })));
    if (result.cellCount > 4096)
        throw new RangeError('Regeneration union grid budget');
    return result;
}
function sampleMesh(mesh: EditableMesh, values: Readonly<Record<string, number>>) {
    const projected = { ...values };
    for (const axis of mesh.grid.axes)
        projected[axis.parameterId] = Math.min(axis.keys.at(-1)!, Math.max(axis.keys[0]!, values[axis.parameterId]!));
    const result = samplePositions(mesh.grid, mesh.forms, projected);
    if (!result)
        throw new RangeError('Regeneration mesh sampling failed');
    return result;
}
function cellValues(grid: Grid, cell: number, defaults: Readonly<Record<string, number>>) {
    const values = { ...defaults };
    for (const axis of grid.axes) {
        values[axis.parameterId] = axis.keys[cell % axis.keys.length]!;
        cell = Math.floor(cell / axis.keys.length);
    }
    return values;
}
function topology(a: EditableMesh, b: EditableMesh): boolean {
    return (equal(a.indices, b.indices) && equal(a.uvs, b.uvs) && a.forms[0]!.length === b.forms[0]!.length);
}
function sources(from: EditableMesh, to: EditableMesh): {
    indices: number[];
    weights: number[];
}[] {
    if (topology(from, to))
        return Array.from({ length: to.forms[0]!.length / 2 }, (_, i) => ({
            indices: [i],
            weights: [1],
        }));
    if (!from.uvs || !to.uvs || from.textureId !== to.textureId)
        throw new RangeError('Regeneration needs shared texture UV correspondence');
    if ((to.uvs.length / 2) * from.indices.length > 4000000)
        throw new RangeError('Regeneration correspondence budget');
    const uv = from.uvs;
    return Array.from({ length: to.uvs.length / 2 }, (_, v) => {
        const x = to.uvs![v * 2]!, y = to.uvs![v * 2 + 1]!;
        for (let t = 0; t < from.indices.length; t += 3) {
            const ids = Array.from(from.indices.slice(t, t + 3)), [a, b, c] = ids as [
                number,
                number,
                number
            ];
            const ax = uv[a * 2]!, ay = uv[a * 2 + 1]!, bx = uv[b * 2]!, by = uv[b * 2 + 1]!, cx = uv[c * 2]!, cy = uv[c * 2 + 1]!;
            const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
            if (Math.abs(det) < 1e-12)
                continue;
            const wa = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det, wb = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det, wc = 1 - wa - wb;
            if (Math.min(wa, wb, wc) >= -1e-6)
                return { indices: ids, weights: [wa, wb, wc] };
        }
        throw new RangeError('Regeneration UV lies outside generated source');
    });
}
export function transferResidual(values: Float32Array, mapping: readonly {
    indices: number[];
    weights: number[];
}[]): Float32Array {
    return Float32Array.from({ length: mapping.length * 2 }, (_, i) => {
        const s = mapping[Math.floor(i / 2)]!;
        let value = 0;
        for (let j = 0; j < s.indices.length; j++)
            value += values[s.indices[j]! * 2 + (i % 2)]! * Math.fround(s.weights[j]!);
        return value;
    });
}
export function regenerate(document: EditorDocument, nextRig: GeneratedRig, seed = false, provenance: Readonly<Record<string, VertexProvenance>> = {}): {
    document: EditorDocument;
    issues: RegenerationIssue[];
} {
    bounded(document);
    const next = { ...generatedDocument(nextRig), textures: document.textures };
    bounded(next);
    const issues: RegenerationIssue[] = [];
    if (seed) {
        if (Object.keys(provenance).length)
            throw new RangeError('Seed cannot remap topology');
        if (document.authoring?.regeneration)
            throw new RangeError('Regeneration already initialized');
        if (!equal(generatedRig(document), generatedRig(next)))
            throw new RangeError('Seed must match current generated document before edits');
        return { document: checkpoint(document, nextRig, 0), issues };
    }
    const saved = document.authoring?.regeneration;
    if (!saved)
        throw new RangeError('Seed regeneration before authoring');
    const previous = { ...generatedDocument(saved.baseline), textures: document.textures };
    bounded(previous);
    for (const [id, lineage] of Object.entries(provenance)) {
        if (!Array.isArray(lineage) ||
            lineage.some((sources) => !Array.isArray(sources) ||
                !sources.length ||
                sources.some((s) => !s || !Number.isInteger(s.index) || !Number.isFinite(s.weight) || s.weight <= 0)))
            throw new RangeError('Invalid vertex provenance');
        const old = previous.meshes.find((m) => m.id === id), fresh = next.meshes.find((m) => m.id === id);
        const authored = document.meshes.find((m) => m.id === id);
        if (!old ||
            !fresh ||
            !authored ||
            authored.forms.some((f) => f.length !== old.forms[0]!.length))
            throw new RangeError('Provenance requires matching baseline and authored topology');
        const claims = Array.from({ length: old.forms[0]!.length / 2 }, (_, index) => lineage.flatMap((sources, i) => sources.length === 1 && sources[0]!.index === index ? [i] : []));
        const migrate = (doc: EditorDocument, mesh: EditableMesh) => {
            const forms = mesh.forms.map((form) => new Float32Array(lineage.flatMap((sources) => [0, 1].map((axis) => sources.reduce((sum: number, s: {
                index: number;
                weight: number;
            }) => sum + form[s.index * 2 + axis]! * s.weight, 0)))));
            return remapMeshVertexConsumers(remapMeshSeams(doc, id, claims), id, { ...mesh, forms, indices: fresh.indices, ...(fresh.uvs ? { uvs: fresh.uvs } : {}) }, lineage);
        };
        document = migrate(document, authored);
        previous.meshes = migrate(previous, old).meshes;
    }
    const pick = <T>(g: T, n: T, m: T, target: string, field: string): T => {
        return pickRegenerated(g, n, m, () => issues.push({ kind: 'CONFLICT', target, field }));
    };
    const merge = <T extends {
        id: string;
    }>(g: readonly T[], n: readonly T[], m: readonly T[], both: (g: T, n: T, m: T) => T): T[] => {
        const out: T[] = [];
        for (const id of new Set([...n.map((v) => v.id), ...m.map((v) => v.id)])) {
            const gv = g.find((v) => v.id === id), nv = n.find((v) => v.id === id), mv = m.find((v) => v.id === id);
            if (!gv) {
                if (nv && mv)
                    out.push(pick(undefined as T | undefined, nv, mv, id, 'added')!);
                else
                    out.push((mv ?? nv)!);
            }
            else if (!mv) {
                if (nv)
                    issues.push({ kind: 'AUTHORED_DELETED', target: id });
            }
            else if (!nv) {
                if (!equal(gv, mv)) {
                    out.push(mv);
                    issues.push({ kind: 'REMOVED_EDITED', target: id });
                }
            }
            else
                out.push(both(gv, nv, mv));
        }
        return out;
    };
    const rotations = merge(previous.rotations, next.rotations, document.rotations, (g, n, m) => ({
        ...m,
        parentId: pick(g.parentId, n.parentId, m.parentId, m.id, 'parent'),
        degreesPerUnit: pick(g.degreesPerUnit, n.degreesPerUnit, m.degreesPerUnit, m.id, 'degreesPerUnit'),
        transform: Object.fromEntries(Object.keys(m.transform).map((key) => {
            const k = key as keyof typeof m.transform;
            return [k, pick(g.transform[k], n.transform[k], m.transform[k], m.id, k)];
        })) as unknown as typeof m.transform,
    }));
    const parameters = merge(previous.parameters, next.parameters, document.parameters, (g, n, m) => pick(g, n, m, m.id, 'definition'));
    const gn = previous.authoring?.nativeCascade, nn = next.authoring?.nativeCascade, mn = document.authoring?.nativeCascade;
    const nativeCascade = gn || nn || mn
        ? {
            coordinateSpace: 'cubism-y-down' as const,
            deformers: merge(gn?.deformers ?? [], nn?.deformers ?? [], mn?.deformers ?? [], (g, n, m) => {
                if (equal(m, g))
                    return n;
                if (equal(n, g))
                    return m;
                if (m.type !== g.type || n.type !== g.type || m.parentId !== g.parentId) {
                    issues.push({
                        kind: 'CONFLICT',
                        target: m.id,
                        field: 'kind or authored parent; authored deformer retained',
                    });
                    return m;
                }
                const reframed = n.parentId !== g.parentId || n.rows !== g.rows || n.columns !== g.columns;
                if (reframed) {
                    issues.push({
                        kind: 'CONFLICT',
                        target: m.id,
                        field: 'generated frame owns reframed geometry; authored channels retained',
                    });
                    return {
                        ...n,
                        ...(m.channelOverrides ? { channelOverrides: m.channelOverrides } : {}),
                        ...(m.blendShapes ? { blendShapes: m.blendShapes } : {}),
                    };
                }
                return mergeNativeDeformer(g, n, m, pick);
            }),
            bindings: merge((gn?.bindings ?? []).map((b) => ({ ...b, id: b.meshId })), (nn?.bindings ?? []).map((b) => ({ ...b, id: b.meshId })), (mn?.bindings ?? []).map((b) => ({ ...b, id: b.meshId })), (g, n, m) => ({
                ...m,
                parentId: pick(g.parentId, n.parentId, m.parentId, m.id, 'native parent'),
            })).map(({ meshId, parentId }) => ({ meshId, parentId })),
        }
        : undefined;
    const associations = Object.entries(document.authoring ?? {}).filter(([key, value]) => !['canvas', 'layers', 'bones', 'regeneration', 'nativeCascade'].includes(key) &&
        value !== undefined);
    const hasAssociations = associations.length > 0 ||
        !!document.p1Effects ||
        !!document.authoring?.layers.length ||
        !!document.authoring?.bones.length;
    if (hasAssociations) {
        for (const r of document.rotations)
            if (!rotations.some((n) => n.id === r.id)) {
                rotations.push(r);
                issues.push({ kind: 'ASSOCIATION_KEPT', target: r.id });
            }
        for (const d of mn?.deformers ?? [])
            if (nativeCascade && !nativeCascade.deformers.some((n) => n.id === d.id)) {
                nativeCascade.deformers.push(d);
                issues.push({ kind: 'ASSOCIATION_KEPT', target: d.id });
            }
    }
    const shells: EditableMesh[] = [];
    const meshes = merge(previous.meshes, next.meshes, document.meshes, (g, n, m) => {
        if (!topology(g, n) && hasAssociations) {
            issues.push({
                kind: 'CONFLICT',
                target: m.id,
                field: 'source rebuild retained: authored associations require explicit migration',
            });
            return m;
        }
        if (equal(m, g))
            return n;
        if (equal(n, g) &&
            equal(previous.rotations, rotations) &&
            equal(previous.authoring?.nativeCascade, nativeCascade))
            return m;
        if (!topology(g, m) || m.parentId !== g.parentId) {
            issues.push({
                kind: 'CONFLICT',
                target: m.id,
                field: !topology(g, m) ? 'authored topology retained' : 'authored reparent retained',
            });
            return { ...m, textureId: pick(g.textureId, n.textureId, m.textureId, m.id, 'texture') };
        }
        const shell: EditableMesh = {
            ...m,
            parentId: n.parentId,
            textureId: pick(g.textureId, n.textureId, m.textureId, m.id, 'texture'),
            ...(n.uvs ? { uvs: n.uvs } : {}),
            indices: n.indices,
            grid: regenerationUnionGrid([
                n.grid,
                m.grid,
                ...[previous, next, document].flatMap((doc) => {
                    const grids: Grid[] = [];
                    for (const r of doc.rotations)
                        if (r.angleParameterId) {
                            const p = doc.parameters.find((p) => p.id === r.angleParameterId)!;
                            grids.push(createGrid([
                                {
                                    parameterId: p.id,
                                    keys: [p.min, p.defaultValue, p.max]
                                        .filter((v, i, a) => a.indexOf(v) === i)
                                        .sort((a, b) => a - b),
                                },
                            ]));
                        }
                    for (const d of doc.authoring?.nativeCascade?.deformers ?? [])
                        grids.push(createGrid(d.grid.axes));
                    return grids;
                }),
            ]),
            forms: n.forms,
        };
        const output: EditorDocument = {
            ...document,
            parameters,
            rotations,
            meshes: [shell],
            ...(document.authoring
                ? { authoring: { ...document.authoring, nativeCascade } }
                : nativeCascade
                    ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade } }
                    : {}),
        };
        try {
            const mapping = sources(g, n);
            const defaults = Object.fromEntries(parameters.map((p) => [p.id, p.defaultValue]));
            shell.forms = Array.from({ length: shell.grid.cellCount }, (_, cell) => {
                const values = cellValues(shell.grid, cell, defaults), gp = sampleMesh(g, values), mp = sampleMesh(m, values), np = sampleMesh(n, values);
                if (!gp || !mp || !np)
                    throw new RangeError('Regeneration grid sampling outside supported keys');
                const oldSpace = space(previous, g, values), authoredSpace = space(document, m, values), targetSpace = space(output, shell, values);
                const delta = new Float32Array(gp.length);
                for (let i = 0; i < gp.length; i += 2) {
                    const a = oldSpace.forward(gp[i]!, gp[i + 1]!), b = authoredSpace.forward(mp[i]!, mp[i + 1]!);
                    delta[i] = Math.fround(b[0] - a[0]);
                    delta[i + 1] = Math.fround(b[1] - a[1]);
                }
                const moved = transferResidual(delta, mapping), result = new Float32Array(np.length);
                for (let i = 0; i < np.length; i += 2) {
                    const base = targetSpace.forward(np[i]!, np[i + 1]!), local = targetSpace.backward(base[0] + moved[i]!, base[1] + moved[i + 1]!, [
                        np[i]!,
                        np[i + 1]!,
                    ]);
                    result[i] = local[0];
                    result[i + 1] = local[1];
                }
                return result;
            });
            return shell;
        }
        catch (error) {
            issues.push({
                kind: 'CONFLICT',
                target: m.id,
                field: `geometry retained: ${error instanceof Error ? error.message : String(error)}`,
            });
            return m;
        }
    });
    if (hasAssociations)
        for (const m of document.meshes)
            if (!meshes.some((n) => n.id === m.id)) {
                meshes.push(m);
                issues.push({ kind: 'ASSOCIATION_KEPT', target: m.id });
            }
    const used = usedParameterIds({
        ...document,
        rotations,
        meshes,
        authoring: document.authoring ? { ...document.authoring, nativeCascade } : undefined,
    });
    for (const p of [...document.parameters, ...previous.parameters])
        if (used.has(p.id) && !parameters.some((v) => v.id === p.id)) {
            parameters.push(p);
            issues.push({ kind: 'RETIRED_KEPT', target: p.id });
        }
    shells.push(...meshes);
    const keepParents = (ids: Set<string>, nodes: {
        id: string;
        parentId: string | null;
    }[]) => {
        for (const node of nodes)
            if (node.parentId !== null && !ids.has(node.parentId)) {
                issues.push({ kind: 'REPARENTED', target: node.id, field: node.parentId });
                node.parentId = null;
            }
    };
    keepParents(new Set(rotations.map((r) => r.id)), [...rotations, ...shells]);
    if (nativeCascade) {
        const ids = new Set(nativeCascade.deformers.map((d) => d.id));
        keepParents(ids, nativeCascade.deformers);
        nativeCascade.bindings = nativeCascade.bindings.filter((b) => meshes.some((m) => m.id === b.meshId));
        for (const b of nativeCascade.bindings)
            if (b.parentId !== null && !ids.has(b.parentId)) {
                issues.push({ kind: 'REPARENTED', target: b.meshId, field: b.parentId });
                b.parentId = null;
            }
    }
    const out = checkpoint({
        ...document,
        parameters,
        rotations,
        meshes,
        authoring: {
            canvas: { width: 1, height: 1 },
            layers: [],
            bones: [],
            ...document.authoring,
            ...(nativeCascade ? { nativeCascade } : {}),
        },
    }, generatedRig(next), saved.generation + 1);
    out.authoring!.regeneration!.issues = structuredClone(issues);
    bounded(out);
    return { document: out, issues };
}
function checkpoint(doc: EditorDocument, baseline: GeneratedRig, generation: number): EditorDocument {
    return {
        ...doc,
        authoring: {
            canvas: { width: 1, height: 1 },
            layers: [],
            bones: [],
            ...doc.authoring,
            regeneration: { version: 1, generation, baseline: structuredClone(baseline) },
        },
    };
}
