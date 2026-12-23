import { documentCanvasSkin } from '../../eval/src/document-cascade';
import { normalizeRuntimePixelUnits } from './runtime-units';
import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { effectiveMeshMask } from '../../model/src/masking';
import { attachObjectBlendTables, bakeObjectVisibility } from './object-blend-archive';
import { resolveCascadePose } from '../../model/src/cascade-pose';
import { resolveCascadeNode } from '../../model/src/cascade-overrides';
import type { EditorDocument } from '../../model/src/document';
import { decodeZip, encodeZip } from './zip';
import { unwrapA2D, wrapA2D } from './envelope';
import { exportWorkspace } from './workspace';
import { sha256 } from './a2d';
import { evaluateAppearance } from '../../eval/src/appearance';
import { layerAppearance } from '../../model/src/authoring';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from '../../eval/src/grid';
import type { NativeCascade } from '../../model/src/native-cascade';
function parentFirst(graph: NativeCascade) {
    const nodes = new Map(graph.deformers.map((node) => [node.id, node]));
    const visited = new Set<string>();
    const ordered: NativeCascade['deformers'][number][] = [];
    function emit(node: NativeCascade['deformers'][number]) {
        if (visited.has(node.id))
            return;
        if (node.parentId !== null)
            emit(nodes.get(node.parentId)!);
        visited.add(node.id);
        ordered.push(node);
    }
    graph.deformers.forEach(emit);
    return ordered;
}
function independentAxis(mesh: EditorDocument['meshes'][number], parameterId: string) {
    let stride = 1;
    for (const axis of mesh.grid.axes) {
        if (axis.parameterId === parameterId) {
            const n = axis.keys.length;
            return mesh.forms.every((form, index) => {
                const offset = (Math.floor(index / stride) % n) * stride;
                const first = mesh.forms[index - offset]!, ref = mesh.forms[offset]!, base = mesh.forms[0]!;
                return (!offset || form.every((v, i) => Math.abs(v - first[i]! - (ref[i]! - base[i]!)) < 1e-6));
            });
        }
        stride *= axis.keys.length;
    }
    return false;
}
export async function exportNativeCascadeArchive(source: EditorDocument, options: {
    geometry?: 'native' | 'sampled';
    requireLossless?: boolean;
}, scaffold: (doc: EditorDocument, options: {
    geometry?: 'native' | 'sampled';
    requireLossless?: boolean;
}) => Promise<Uint8Array>): Promise<Uint8Array> {
    const graph = source.authoring!.nativeCascade!;
    if (options.geometry === 'sampled')
        throw new RangeError('Native cascade uses native geometry; sampled override is not supported');
    const authoring = { ...bakeObjectVisibility(source).authoring! };
    delete authoring.nativeCascade;
    delete authoring.bezierWarps;
    delete authoring.objectBlendShapes;
    authoring.masks = source.meshes.map((mesh) => effectiveMeshMask(source, mesh.id));
    delete authoring.objectChannelOverrides;
    delete authoring.glues;
    const bound = new Set(graph.bindings.map((b) => b.meshId));
    const defaults = Object.fromEntries(source.parameters.map((p) => [p.id, p.defaultValue]));
    const scaffoldAuthoring = {
        ...authoring,
        appearanceForms: [],
        skins: authoring.skins?.filter((s) => !bound.has(s.meshId)) ?? [],
        bones: authoring.bones.map((b) => {
            const bone = { ...b, drawableIds: b.drawableIds.filter((id) => !bound.has(id)) };
            delete bone.deformerId;
            return bone;
        }),
    };
    const scaffoldDocument: EditorDocument = {
        ...source,
        authoring: scaffoldAuthoring,
        meshes: source.meshes.map((m) => bound.has(m.id)
            ? {
                ...m,
                grid: createGrid([]),
                forms: [samplePositions(m.grid, m.forms, defaults)!],
            }
            : m),
    };
    const files = await decodeZip(unwrapA2D(await scaffold(scaffoldDocument, { ...options, geometry: 'native', requireLossless: true })).zip);
    const decode = (name: string) => JSON.parse(new TextDecoder().decode(files.get(name)!));
    const encode = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
    const model = decode('model.json');
    if (graph.ownershipOnlyParts !== undefined)
        model.ownershipOnlyParts = graph.ownershipOnlyParts;
    const reserved = new Set<string>([
        ...model.deformers.map((d: {
            id: string;
        }) => d.id),
        ...model.drawables.map((d: {
            id: string;
        }) => d.id),
        ...model.parts.map((p: {
            id: string;
        }) => p.id),
    ]);
    const ids = new Map<string, string>();
    let serial = 0;
    for (const node of graph.deformers) {
        let id = node.id;
        while (reserved.has(id))
            id = `__native_cascade_${serial++}`;
        reserved.add(id);
        ids.set(node.id, id);
    }
    const channels = (f: import('../../model/src/native-cascade').CascadeForm, type: 'warp' | 'rotation'): import('../../model/src/native-cascade').CascadeForm & {
        opacity: number;
        multiplyColor: readonly number[];
        screenColor: readonly number[];
    } => ({
        opacity: f.opacity ?? 1,
        multiplyColor: f.multiplyColor ?? [1, 1, 1, 1],
        screenColor: f.screenColor ?? [0, 0, 0, 0],
        ...(type === 'warp'
            ? { controlPoints: f.controlPoints }
            : {
                origin: f.origin ?? [0, 0],
                angleDegrees: f.angleDegrees ?? 0,
                scale: f.scale ?? 1,
                reflectX: f.reflectX ?? false,
                reflectY: f.reflectY ?? false,
            }),
    });
    const blendBindings = (node: (typeof graph.deformers)[number]) => {
        if (!node.blendShapes?.length)
            return {};
        const clean = { ...node };
        delete clean.blendShapes;
        delete clean.channelOverrides;
        delete clean.geometryOverrides;
        const reference = channels(resolveCascadePose(clean, defaults, defaults).grid.cells[0]!.form, node.type);
        const baseNode = { ...node };
        delete baseNode.blendShapes;
        const sdkReference = channels(resolveCascadePose(baseNode, defaults, defaults).grid.cells[0]!.form, node.type);
        return {
            blendShapes: node.blendShapes.map((binding) => ({
                parameterId: binding.parameterId,
                keys: binding.keys,
                neutralValue: binding.keys[binding.neutralIndex],
                reference,
                forms: binding.forms.map((form) => {
                    if (!form)
                        return sdkReference;
                    const result = channels(form, node.type);
                    if (node.type === 'rotation') {
                        result.origin = result.origin!.map((v, i) => v + sdkReference.origin![i]! - reference.origin![i]!);
                        result.angleDegrees =
                            result.angleDegrees! + sdkReference.angleDegrees! - reference.angleDegrees!;
                        result.scale = result.scale! + sdkReference.scale! - reference.scale!;
                    }
                    else {
                        result.controlPoints = result.controlPoints!.map((v, i) => v + sdkReference.controlPoints![i]! - reference.controlPoints![i]!);
                    }
                    result.opacity += sdkReference.opacity - reference.opacity;
                    result.multiplyColor = result.multiplyColor.map((v, i) => v + sdkReference.multiplyColor[i]! - reference.multiplyColor[i]!);
                    result.screenColor = result.screenColor.map((v, i) => v + sdkReference.screenColor[i]! - reference.screenColor[i]!);
                    return result;
                }),
                constraints: (binding.limits ?? []).map((l) => ({
                    parameterId: l.parameterId,
                    keys: l.points.map((p) => ({ key: p.value, weight: p.weight })),
                })),
            })),
        };
    };
    const ordered = parentFirst(graph);
    const nativeNodes = ordered.map(resolveCascadeNode).map((node, index) => ({
        id: ids.get(node.id)!,
        parentId: node.parentId === null ? null : ids.get(node.parentId)!,
        partId: node.partId ?? null,
        type: node.type,
        visible: node.visible ?? true,
        enabled: node.enabled ?? true,
        ...blendBindings(ordered[index]!),
        ...(node.type === 'warp'
            ? { rows: node.rows, columns: node.columns, bilinear: node.bilinear }
            : { baseAngle: node.baseAngle ?? 0 }),
        grid: {
            axes: node.grid.axes,
            cells: node.grid.cells.map((cell) => ({
                coordinate: cell.coordinate,
                form: {
                    opacity: cell.form.opacity ?? 1,
                    multiplyColor: cell.form.multiplyColor ?? [1, 1, 1, 1],
                    screenColor: cell.form.screenColor ?? [0, 0, 0, 0],
                    ...(node.type === 'warp'
                        ? { controlPoints: cell.form.controlPoints }
                        : {
                            origin: cell.form.origin ?? [0, 0],
                            angleDegrees: cell.form.angleDegrees ?? 0,
                            scale: cell.form.scale ?? 1,
                            reflectX: cell.form.reflectX ?? false,
                            reflectY: cell.form.reflectY ?? false,
                        }),
                },
            })),
        },
    }));
    const meshDrivers = new Set<string>();
    for (const binding of graph.bindings) {
        const mesh = source.meshes.find((m) => m.id === binding.meshId)!;
        const drawable = model.drawables.find((d: {
            id: string;
        }) => d.id === mesh.id);
        if (!drawable)
            throw new RangeError('Missing native drawable scaffold');
        drawable.parentId = binding.parentId === null ? null : ids.get(binding.parentId)!;
        const base = mesh.forms[0]!;
        const keys = new Map<string, Set<number>>();
        const skin = documentCanvasSkin(source, mesh.id);
        const appearance = authoring.appearanceForms?.find((a) => a.meshId === mesh.id);
        const partIds = new Set<string>();
        let part = authoring.appearances?.find((a) => a.meshId === mesh.id)?.partId ?? null;
        while (part !== null) {
            if (part === drawable.partId)
                break;
            partIds.add(part);
            part = authoring.parts?.find((p) => p.id === part)?.parentId ?? null;
        }
        for (const animation of [
            ...(skin ? [skin] : []),
            ...(appearance ? [appearance] : []),
            ...(authoring.partForms ?? []).filter((p) => partIds.has(p.partId)),
        ])
            for (const axis of animation.axes) {
                const set = keys.get(axis.parameterId) ?? new Set<number>();
                for (const key of axis.keys)
                    set.add(key);
                keys.set(axis.parameterId, set);
            }
        const layer = layerAppearance(source, mesh.id);
        const skinDefault = skin?.sample(defaults);
        drawable.positions = Array.from(base, (v, i) => v + (skinDefault?.[i] ?? 0));
        const required = new Set(keys.keys());
        for (const axis of mesh.grid.axes) {
            const set = keys.get(axis.parameterId) ?? new Set<number>();
            for (const key of axis.keys)
                set.add(key);
            keys.set(axis.parameterId, set);
        }
        if (skin && keys.size > 4) {
            const look = evaluateAppearance({ ...source, authoring }, mesh.id, defaults, drawable.partId ?? undefined);
            for (const { parameterId, keys: axisKeys } of mesh.grid.axes) {
                if (keys.size <= 4)
                    break;
                if (required.has(parameterId) || !independentAxis(mesh, parameterId))
                    continue;
                keys.delete(parameterId);
                if (objectChannelOverrides(source, { kind: 'mesh', id: mesh.id })?.positions)
                    continue;
                const neutralValue = defaults[parameterId]!;
                const values = [...new Set([...axisKeys, Math.fround(neutralValue)])].sort((a, b) => a - b);
                (drawable.blendShapes ??= []).push({
                    parameterId,
                    neutralValue,
                    keys: values,
                    forms: values.map((value) => {
                        const local = samplePositions(mesh.grid, mesh.forms, {
                            ...defaults,
                            [parameterId]: value,
                        })!;
                        return {
                            vertexOffsets: Array.from(local, (v, i) => v - base[i]!),
                            opacity: look.visible ? look.opacity * layer.opacity : 0,
                            drawOrder: look.drawOrder,
                            multiplyColor: [...look.multiply, 1],
                            screenColor: [...look.screen, 0],
                        };
                    }),
                });
                meshDrivers.add(parameterId);
            }
            if (keys.size > 4)
                throw new RangeError('Skinned mesh exceeds four coupled SDK axes: ' + mesh.id);
        }
        const axes = [...keys].map(([parameterId, values]) => ({
            parameterId,
            keys: [...values].sort((a, b) => a - b),
        }));
        const count = axes.reduce((n, a) => n * a.keys.length, 1);
        if (count > 65536)
            throw new RangeError('Native mesh channel grid budget');
        const cells = Array.from({ length: count }, (_, index) => {
            const pose = { ...defaults }, coordinate: number[] = [];
            for (const axis of axes) {
                const key = index % axis.keys.length;
                index = Math.floor(index / axis.keys.length);
                coordinate.push(key);
                pose[axis.parameterId] = axis.keys[key]!;
            }
            const local = objectChannelOverrides(source, { kind: 'mesh', id: mesh.id })?.positions ??
                samplePositions(mesh.grid, mesh.forms, pose);
            if (!local)
                throw new RangeError('Missing native mesh form');
            const delta = skin?.sample(pose);
            const look = evaluateAppearance({ ...source, authoring }, mesh.id, pose, drawable.partId ?? undefined);
            return {
                coordinate,
                form: {
                    vertexOffsets: Array.from(local, (v, i) => Math.fround(v + (delta?.[i] ?? 0) - drawable.positions[i])),
                    opacity: look.visible ? look.opacity * layer.opacity : 0,
                    drawOrder: look.drawOrder,
                    multiplyColor: [...look.multiply, 1],
                    screenColor: [...look.screen, 0],
                },
            };
        });
        drawable.grid = { axes, cells };
    }
    model.deformers.push(...nativeNodes);
    const drivers = new Set(graph.deformers.flatMap((n) => (n.blendShapes ?? []).map((b) => b.parameterId)));
    for (const parameter of model.parameters)
        if (drivers.has(parameter.id) || meshDrivers.has(parameter.id))
            parameter.type = 'BLEND_SHAPE';
    const authoredGlues = source.authoring?.glues ?? [];
    const glueIds = new Set(authoredGlues.map((g) => g.id));
    for (const glue of model.glues) {
        while (glueIds.has(glue.id))
            glue.id = `__skin_glue_${serial++}`;
        glueIds.add(glue.id);
    }
    model.glues.push(...authoredGlues.map((g) => ({
        id: g.id,
        meshA: g.meshA,
        meshB: g.meshB,
        pairs: g.pairs.map((p) => ({
            indexA: p.a,
            indexB: p.b,
            weightA: p.weightA,
            weightB: p.weightB,
        })),
        grid: { axes: [], cells: [{ coordinate: [], form: { intensity: g.intensity } }] },
    })));
    attachObjectBlendTables(source, model);
    const report = decode('lowering.json');
    report.fidelity = { nativeGeometry: true, mode: 'native-kotlin-cascade', reasons: [] };
    report.nativeCascade = {
        coordinateSpace: graph.coordinateSpace,
        nodeIds: Object.fromEntries(ids),
        bindings: graph.bindings,
        geometry: 'local-base-plus-delta',
        channels: 'native-deformer-inherited',
    };
    files.set('lowering.json', encode(report));
    files.set('source/document.a2dw', await exportWorkspace({
        projectId: 'runtime-source',
        history: { past: [], present: source, future: [] },
    }));
    if (graph.runtimeCanvas) {
        const canvas = graph.runtimeCanvas;
        model.canvas = {
            ...canvas,
            width: canvas.width / canvas.pixelsPerUnit,
            height: canvas.height / canvas.pixelsPerUnit,
            originX: canvas.originX / canvas.pixelsPerUnit,
            originY: canvas.originY / canvas.pixelsPerUnit,
            pixelsPerUnit: 1,
        };
        normalizeRuntimePixelUnits(model, canvas.pixelsPerUnit);
    }
    if (graph.renderGroups)
        model.renderGroups = graph.renderGroups;
    files.set('model.json', encode(model));
    const manifest = decode('manifest.json');
    manifest.files = await Promise.all([...files]
        .filter(([name]) => name !== 'manifest.json')
        .map(async ([path, bytes]) => ({ path, bytes: bytes.length, sha256: await sha256(bytes) })));
    files.set('manifest.json', encode(manifest));
    return wrapA2D(encodeZip(files), 'A2DR');
}
