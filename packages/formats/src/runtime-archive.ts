import { exportExpression3 } from './expression3';
import { LEGACY_ARCHIVE_FORMAT, isArchiveFormat } from './external-protocol';
import { validateRuntimeCapabilities, decodeLegacyGraph, encodeLegacyGraph, LEGACY_GRAPH, } from './legacy-graph';
import { lowerLegacyWarpMorphs } from './legacy-warp-morph';
import { importRuntimeModel } from './runtime-import';
import { effectiveMeshMask } from '../../model/src/masking';
import { lowerLegacyObjectBlends } from './legacy-object-blend';
import { normalizeRuntimePixelUnits } from './runtime-units';
import { exportNativeCascadeArchive } from './native-cascade-archive';
import { lowerJointAngleSkin } from './native-joint-angle-skin';
import { lowerUnaryOffscreens } from './native-offscreen';
import { lowerBoneBindings } from './native-bone-bindings';
import { lowerStyledSkin } from './native-styled-skin';
import { lowerDynamicSkinWarp } from './native-dynamic-skin-warp';
import { exportMotion3 } from './motion3';
import { lowerMixedSkin } from './native-mixed-skin';
import { lowerLinearSkin } from './native-linear-skin';
import { lowerNativeSkinWarp } from './native-skin-warp';
import { nativeWarpRotationPatchPlan } from './native-warp-rotation-plan';
import { lowerComposedWarps } from './native-warp-compose-lowering';
import { lowerSimilarityWarps } from './native-warp-similarity';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import { exportWorkspace, importWorkspace } from './workspace';
import { encodeZip, decodeZip } from './zip';
import { wrapA2D, unwrapA2D } from './envelope';
import { sha256 } from './a2d';
import { encodePng } from './png';
import { evaluateDocument } from '../../eval/src/document';
import { evaluateAppearance, evaluatePartAppearance } from '../../eval/src/appearance';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from '../../eval/src/grid';
import { layerAppearance } from '../../model/src/authoring';
export interface RuntimeExportReport {
    mode: 'sampled' | 'native' | 'legacy' | 'unreported';
    reasons: string[];
    requiredCapabilities: string[];
}
export async function exportRuntimeArchive(doc: EditorDocument, options: {
    geometry?: 'native' | 'sampled' | 'legacy';
    requireLossless?: boolean;
    preserveWarpLocals?: boolean;
    onReport?: (report: RuntimeExportReport) => void;
} = {}): Promise<Uint8Array> {
    validateDocument(doc);
    if (doc.p1Effects || doc.authoring?.parameterSprings?.length)
        throw new RangeError('A2DR runtime does not yet support dynamic physics');
    if (doc.rigPhysics && options.geometry && options.geometry !== 'legacy')
        throw new RangeError('Kotlin physics requires legacy runtime capability');
    const nativeSwing = !!doc.authoring?.swings?.some((s) => s.swingNative);
    if (nativeSwing && options.geometry && options.geometry !== 'legacy')
        throw new RangeError('Native Swing requires executable legacy capability');
    let legacy = nativeSwing ||
        !!doc.rigPhysics ||
        (!doc.authoring?.nativeCascade && options.geometry === 'legacy');
    let bytes: Uint8Array;
    try {
        if (legacy)
            throw new RangeError('Explicit legacy runtime');
        bytes = await exportRuntimeArchiveUnscaled(doc, options);
    }
    catch (error) {
        if (doc.authoring?.nativeCascade || (options.geometry !== undefined && !legacy))
            throw error;
        encodeLegacyGraph(doc);
        legacy = true;
        bytes = await exportRuntimeArchiveUnscaled({
            ...doc,
            rotations: [],
            meshes: doc.meshes.map((mesh) => ({ ...mesh, parentId: null })),
            authoring: undefined,
        }, options);
    }
    const files = await decodeZip(unwrapA2D(bytes).zip);
    const model = JSON.parse(new TextDecoder().decode(files.get('model.json')!));
    if (legacy) {
        model.extensions = { ...model.extensions, [LEGACY_GRAPH]: encodeLegacyGraph(doc) };
        model.requires = [
            LEGACY_GRAPH,
            ...(doc.rigPhysics ? ['web.kotlin-physics-v1'] : []),
            ...(nativeSwing ? ['web.kotlin-swing-v1'] : []),
        ];
    }
    const density = Math.max(1, (doc.authoring?.canvas.height ?? 512) / 2);
    if (model.parts.some((p: {
        composite?: {
            maskedBy?: string[];
        };
    }) => p.composite?.maskedBy?.length) ||
        ((doc.authoring?.parts?.filter((p) => p.offscreen && p.composite?.maskedBy?.length).length ??
            0) > 1 &&
            model.drawables.some((m: {
                maskedBy?: string[];
            }) => m.maskedBy?.length)))
        normalizeRuntimePixelUnits(model, density);
    files.set('model.json', new TextEncoder().encode(JSON.stringify(model)));
    const manifest = JSON.parse(new TextDecoder().decode(files.get('manifest.json')!));
    manifest.files = await Promise.all([...files]
        .filter(([path]) => path !== 'manifest.json')
        .map(async ([path, data]) => ({ path, bytes: data.length, sha256: await sha256(data) })));
    files.set('manifest.json', new TextEncoder().encode(JSON.stringify(manifest)));
    const bytesWithManifest = wrapA2D(encodeZip(files), 'A2DR');
    if (options.onReport) {
        const entry = files.get('lowering.json');
        const lowering = entry ? JSON.parse(new TextDecoder().decode(entry)) : undefined;
        options.onReport({
            mode: legacy
                ? 'legacy'
                : lowering?.fidelity?.mode === 'sampled'
                    ? 'sampled'
                    : lowering?.fidelity?.nativeGeometry === true
                        ? 'native'
                        : 'unreported',
            reasons: !legacy && Array.isArray(lowering?.fidelity?.reasons) ? lowering.fidelity.reasons : [],
            requiredCapabilities: model.requires ?? [],
        });
    }
    return bytesWithManifest;
}
async function exportRuntimeArchiveUnscaled(doc: EditorDocument, options: {
    geometry?: 'native' | 'sampled' | 'legacy';
    requireLossless?: boolean;
    preserveWarpLocals?: boolean;
} = {}): Promise<Uint8Array> {
    validateDocument(doc);
    if (doc.authoring?.parts?.some((p) => p.composite?.color === 'Additive'))
        throw new RangeError('SDK rig schema cannot distinguish generic Additive from legacy ADD; save A2DW');
    if (!doc.authoring?.nativeCascade &&
        doc.authoring?.objectBlendShapes?.length &&
        doc.authoring?.warps?.length) {
        if (options.geometry === 'sampled')
            throw new RangeError('Legacy warp morphs require exact native geometry');
        return exportRuntimeArchiveUnscaled(await lowerLegacyWarpMorphs(doc, (bare) => exportRuntimeArchiveUnscaled(bare, {
            ...options,
            preserveWarpLocals: !lowerSimilarityWarps(bare),
        })), options);
    }
    if ((doc.authoring?.objectBlendShapes?.length || doc.authoring?.objectChannelOverrides?.length) &&
        !doc.authoring!.nativeCascade) {
        const bytes = await exportRuntimeArchiveUnscaled(lowerLegacyObjectBlends(doc), options), files = await decodeZip(unwrapA2D(bytes).zip);
        files.set('source/document.a2dw', await exportWorkspace({
            projectId: 'runtime-source',
            history: { past: [], present: doc, future: [] },
        }));
        const manifest = JSON.parse(new TextDecoder().decode(files.get('manifest.json')!));
        manifest.files = await Promise.all([...files]
            .filter(([path]) => path !== 'manifest.json')
            .map(async ([path, data]) => ({ path, bytes: data.length, sha256: await sha256(data) })));
        files.set('manifest.json', new TextEncoder().encode(JSON.stringify(manifest)));
        return wrapA2D(encodeZip(files), 'A2DR');
    }
    if (doc.authoring?.nativeCascade)
        return exportNativeCascadeArchive(doc, { ...options, geometry: options.geometry === 'legacy' ? 'native' : options.geometry }, exportRuntimeArchiveUnscaled);
    const sourceDocument = doc;
    const offscreenDoc = options.geometry !== 'sampled' ? lowerUnaryOffscreens(doc) : null;
    if (offscreenDoc) {
        doc = offscreenDoc;
        validateDocument(doc);
    }
    const boneBindingDoc = options.geometry !== 'sampled' ? lowerBoneBindings(doc) : null;
    if (boneBindingDoc) {
        doc = boneBindingDoc;
        validateDocument(doc);
    }
    const dynamicSkinWarpDoc = options.geometry !== 'sampled' ? lowerDynamicSkinWarp(doc) : null;
    if (dynamicSkinWarpDoc) {
        doc = dynamicSkinWarpDoc;
        validateDocument(doc);
    }
    const skinWarpDoc = options.geometry !== 'sampled' ? lowerNativeSkinWarp(doc) : null;
    if (skinWarpDoc) {
        doc = skinWarpDoc;
        validateDocument(doc);
    }
    const jointSkinDoc = options.geometry !== 'sampled' ? lowerJointAngleSkin(doc) : null;
    if (jointSkinDoc) {
        doc = jointSkinDoc;
        validateDocument(doc);
    }
    const styledSkinDoc = options.geometry !== 'sampled' ? lowerStyledSkin(doc) : null;
    if (styledSkinDoc) {
        doc = styledSkinDoc;
        validateDocument(doc);
    }
    const mixedSkinDoc = options.geometry !== 'sampled' ? lowerMixedSkin(doc) : null;
    if (mixedSkinDoc) {
        doc = mixedSkinDoc;
        validateDocument(doc);
    }
    const linearSkinDoc = options.geometry !== 'sampled' ? lowerLinearSkin(doc) : null;
    if (linearSkinDoc) {
        doc = linearSkinDoc;
        validateDocument(doc);
    }
    const composition = options.geometry !== 'sampled' ? lowerComposedWarps(doc) : null;
    if (composition?.document)
        doc = composition.document;
    const rotationPatch = options.geometry !== 'sampled' ? nativeWarpRotationPatchPlan(doc) : null;
    if (rotationPatch)
        doc = rotationPatch.document;
    const similarityDoc = options.geometry !== 'sampled' && !options.preserveWarpLocals
        ? lowerSimilarityWarps(doc)
        : null;
    if (!doc.meshes.length)
        throw new RangeError('A2DR requires a drawable');
    if (doc.p1Effects || doc.authoring?.parameterSprings?.length)
        throw new RangeError('A2DR 1.1-rig lowering does not yet support dynamic physics');
    const rigidBoneKeys = new Map<string, string>();
    const rigidBoneKey = (id: string): string => {
        const cached = rigidBoneKeys.get(id);
        if (cached !== undefined)
            return cached;
        const bone = doc.authoring!.bones.find((bone) => bone.id === id)!;
        const key = JSON.stringify([
            bone.parentId === null ? null : rigidBoneKey(bone.parentId),
            bone.parameterId,
            bone.direction,
            bone.head,
        ]);
        rigidBoneKeys.set(id, key);
        return key;
    };
    const rigidOwner = (meshId: string): string | null | undefined => {
        const skin = doc.authoring?.skins?.find((s) => s.meshId === meshId);
        if (!skin)
            return doc.authoring?.bones.find((b) => b.drawableIds.includes(meshId))?.id ?? null;
        if (skin.mode === 'joint-angle')
            return undefined;
        let owner: string | undefined;
        let hasIdentity = false;
        for (const weights of skin.vertices) {
            const total = weights.reduce((sum, weight) => sum + weight.weight, 0);
            if (!Number.isFinite(total))
                return undefined;
            if (total <= 1e-12) {
                hasIdentity = true;
                continue;
            }
            for (const weight of weights) {
                if (weight.weight <= 0)
                    continue;
                owner ??= weight.boneId;
                if (rigidBoneKey(weight.boneId) !== rigidBoneKey(owner))
                    return undefined;
            }
        }
        if (!owner)
            return null;
        return hasIdentity ? undefined : owner;
    };
    const rigidSkin = options.geometry !== 'sampled' &&
        (!doc.authoring?.warps?.length || !!similarityDoc) &&
        doc.meshes.every((m) => rigidOwner(m.id) !== undefined) &&
        (!doc.rotations.length || !doc.meshes.some((m) => rigidOwner(m.id)));
    const bonePrefix = '__runtime_bone_';
    if (rigidSkin && doc.rotations.some((r) => r.id.startsWith(bonePrefix)))
        throw new RangeError('Reserved runtime bone id');
    const nativeWarp = !doc.authoring?.swings?.some((s) => s.swingNative) &&
        !similarityDoc &&
        options.geometry !== 'sampled' &&
        doc.rotations.every((node) => node.angleParameterId === null) &&
        !doc.authoring?.skins?.length &&
        !doc.authoring?.bones.length &&
        (doc.authoring?.warps?.length ?? 0) > 0 &&
        doc.authoring!.warps!.every((w) => w.parentId === null);
    const nativeRotation = options.geometry !== 'sampled' &&
        rigidSkin &&
        (!doc.authoring?.warps?.length || !!similarityDoc);
    const fidelity = {
        nativeGeometry: nativeRotation || nativeWarp,
        mode: styledSkinDoc
            ? 'native-styled-skin'
            : dynamicSkinWarpDoc
                ? 'native-dynamic-similarity-skin-warp'
                : mixedSkinDoc
                    ? 'native-mixed-skin'
                    : skinWarpDoc
                        ? 'native-static-similarity-skin-warp'
                        : jointSkinDoc
                            ? 'native-joint-angle-skin'
                            : linearSkinDoc
                                ? 'native-linear-skin-glue'
                                : similarityDoc
                                    ? 'native-similarity-warp-rotation'
                                    : nativeWarp
                                        ? composition?.document
                                            ? 'native-composed-warp'
                                            : 'native-warp'
                                        : nativeRotation
                                            ? 'native-rotation-skin-glue'
                                            : 'sampled',
        reasons: [] as string[],
    };
    if (!fidelity.nativeGeometry) {
        if ((doc.authoring?.warps?.length ?? 0) > 0 && doc.rotations.length)
            fidelity.reasons.push('warp/rotation coordinate composition not yet represented losslessly');
        if (doc.authoring?.warps?.some((w) => w.parentId !== null))
            fidelity.reasons.push(composition?.reason ?? 'nested non-affine warp coordinate convention not yet matched');
        if (doc.meshes.some((m) => rigidOwner(m.id) === undefined))
            fidelity.reasons.push('multi-influence or per-vertex mixed skin has no verified native representation');
        if (doc.rotations.length && doc.meshes.some((m) => rigidOwner(m.id)))
            fidelity.reasons.push('rigid skin plus independent rotation composition not yet matched');
        if (!fidelity.reasons.length)
            fidelity.reasons.push('explicit sampled geometry requested');
    }
    if (options.requireLossless && !fidelity.nativeGeometry)
        throw new RangeError('Lossless A2DR unavailable: ' + fidelity.reasons.join('; '));
    const reflectionAbove = (parentId: string | null): readonly [
        number,
        number
    ] => {
        let x = 1, y = 1;
        while (parentId !== null) {
            const node = doc.rotations.find((n) => n.id === parentId)!;
            if (node.transform.flipX)
                x = -x;
            if (node.transform.flipY)
                y = -y;
            parentId = node.parentId;
        }
        return [x, y];
    };
    const geometryDoc: EditorDocument = nativeRotation || nativeWarp
        ? {
            ...doc,
            rotations: nativeWarp ? doc.rotations : [],
            authoring: doc.authoring
                ? {
                    ...doc.authoring,
                    glues: [],
                    bones: rigidSkin ? [] : doc.authoring.bones,
                    skins: rigidSkin ? [] : doc.authoring.skins,
                    warps: nativeWarp || similarityDoc ? [] : doc.authoring.warps,
                    swings: nativeWarp ? [] : doc.authoring.swings,
                }
                : undefined,
            meshes: doc.meshes.map((m) => {
                const [fx, fy] = nativeRotation ? reflectionAbove(m.parentId) : [1, 1];
                const owner = rigidSkin
                    ? doc.authoring?.bones.find((b) => b.id === rigidOwner(m.id))
                    : undefined;
                return {
                    ...m,
                    parentId: nativeWarp ? m.parentId : null,
                    forms: m.forms.map((form) => Float32Array.from(form, (v, i) => (v - (owner?.head[i % 2] ?? 0)) * (i % 2 ? fy! : fx!))),
                };
            }),
        }
        : doc;
    const used = new Set<string>();
    for (const mesh of doc.meshes)
        for (const axis of mesh.grid.axes)
            used.add(axis.parameterId);
    for (const node of nativeRotation || nativeWarp ? [] : doc.rotations)
        if (node.angleParameterId)
            used.add(node.angleParameterId);
    for (const bone of rigidSkin ? [] : (doc.authoring?.bones ?? []))
        used.add(bone.parameterId);
    for (const warp of nativeWarp || similarityDoc ? [] : (doc.authoring?.warps ?? []))
        for (const axis of warp.axes)
            used.add(axis.parameterId);
    for (const swing of nativeWarp ? [] : (doc.authoring?.swings ?? [])) {
        used.add(swing.parameterId);
        swing.swingNative?.parameterIds.forEach((id) => used.add(id));
    }
    for (const animation of [
        ...(doc.authoring?.appearanceForms ?? []),
        ...(doc.authoring?.partForms ?? []),
    ])
        for (const axis of animation.axes)
            used.add(axis.parameterId);
    const axes = doc.parameters
        .filter((p) => used.has(p.id))
        .map((p) => {
        const keys = new Set([p.min, p.defaultValue, p.max]);
        for (const mesh of doc.meshes)
            for (const axis of mesh.grid.axes)
                if (axis.parameterId === p.id)
                    for (const key of axis.keys)
                        keys.add(key);
        for (const owner of [
            ...(doc.authoring?.warps ?? []),
            ...(doc.authoring?.appearanceForms ?? []),
            ...(doc.authoring?.partForms ?? []),
        ])
            for (const axis of owner.axes)
                if (axis.parameterId === p.id)
                    for (const key of axis.keys)
                        keys.add(key);
        return { parameterId: p.id, keys: [...keys].sort((a, b) => a - b) };
    });
    const count = axes.reduce((product, axis) => product * axis.keys.length, 1);
    if (axes.length > 4 ||
        count > 256 ||
        count * doc.meshes.reduce((sum, m) => sum + m.forms[0]!.length, 0) > 2000000)
        throw new RangeError('A2DR sampled runtime budget: at most 4 axes/256 forms/2M coordinates');
    const files = new Map<string, Uint8Array>();
    const resources: {
        id: string;
        path: string;
    }[] = [];
    for (const texture of doc.textures ?? []) {
        const path = `textures/${resources.length}.png`;
        files.set(path, await encodePng(texture.width, texture.height, texture.rgba));
        resources.push({ id: texture.id, path });
    }
    const white = '__a2dr_solid';
    if (doc.textures?.some((texture) => texture.id === white))
        throw new RangeError('Reserved runtime texture id');
    if (doc.meshes.some((mesh) => !mesh.textureId)) {
        const path = `textures/${resources.length}.png`;
        files.set(path, await encodePng(1, 1, Uint8Array.of(51, 204, 153, 255)));
        resources.push({ id: white, path });
    }
    const defaultPose = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const base = evaluateDocument(geometryDoc, defaultPose);
    const cells = Array.from({ length: count }, (_, linear) => {
        let remaining = linear;
        const coordinate = axes.map((axis) => {
            const index = remaining % axis.keys.length;
            remaining = Math.floor(remaining / axis.keys.length);
            return index;
        });
        const pose = { ...defaultPose };
        axes.forEach((axis, i) => {
            pose[axis.parameterId] = axis.keys[coordinate[i]!]!;
        });
        return { coordinate, pose, meshes: evaluateDocument(geometryDoc, pose) };
    });
    const allParts = doc.authoring?.parts ?? [];
    const nearestIsolated = (id: string | null): string | null => {
        while (id !== null) {
            const part = allParts.find((p) => p.id === id)!;
            if (part.offscreen)
                return id;
            id = part.parentId;
        }
        return null;
    };
    const parts = allParts
        .filter((p) => p.offscreen || p.groupMode !== undefined)
        .map((part) => {
        const parentId = part.groupMode !== undefined ? part.parentId : nearestIsolated(part.parentId);
        return {
            id: part.id,
            parentId,
            groupMode: part.groupMode ?? 'isolated',
            ...(part.enabled !== undefined ? { enabled: part.enabled } : {}),
            visible: part.visible,
            composite: {
                maskedBy: part.composite?.maskedBy ?? [],
                invertMask: part.composite?.invertMask ?? false,
                colorComposition: part.composite
                    ? ({
                        Normal: 'NORMAL',
                        AdditivePremultiplied: 'ADD',
                        MultiplyPremultiplied: 'MULTIPLY',
                        Additive: 'ADD',
                        AdditiveGlow: 'ADD_GLOW',
                        Darken: 'DARKEN',
                        Multiply: 'MULTIPLY_53',
                        ColorBurn: 'COLOR_BURN',
                        LinearBurn: 'LINEAR_BURN',
                        Lighten: 'LIGHTEN',
                        Screen: 'SCREEN',
                        ColorDodge: 'COLOR_DODGE',
                        Overlay: 'OVERLAY',
                        SoftLight: 'SOFT_LIGHT',
                        HardLight: 'HARD_LIGHT',
                        LinearLight: 'LINEAR_LIGHT',
                        Hue: 'HUE',
                        Color: 'COLOR',
                    } as const)[part.composite.color]
                    : 'NORMAL',
                alphaComposition: part.composite
                    ? ({
                        Over: 'OVER',
                        Atop: 'ATOP',
                        Out: 'OUT',
                        Conjoint: 'CONJOINT',
                        Disjoint: 'DISJOINT',
                    } as const)[part.composite.alpha]
                    : 'OVER',
            },
            grid: {
                axes,
                cells: cells.map((cell) => {
                    const look = evaluatePartAppearance(doc, part.id, cell.pose, parentId ?? undefined);
                    const ranks = doc.meshes
                        .filter((mesh) => {
                        let id = doc.authoring?.appearances?.find((a) => a.meshId === mesh.id)?.partId ?? null;
                        while (id !== null) {
                            if (id === part.id)
                                return true;
                            id = allParts.find((p) => p.id === id)!.parentId;
                        }
                        return false;
                    })
                        .map((mesh) => evaluateAppearance(doc, mesh.id, cell.pose).drawOrder);
                    return {
                        coordinate: cell.coordinate,
                        form: {
                            drawOrder: part.drawOrder ?? (ranks.length ? Math.min(...ranks) : 0),
                            opacity: look.visible ? look.opacity : 0,
                            multiplyColor: [...look.multiply, 1],
                            screenColor: [...look.screen, 0],
                        },
                    };
                }),
            },
        };
    });
    const boneChains = rigidSkin
        ? doc.meshes.flatMap((mesh) => {
            const owner = rigidOwner(mesh.id);
            if (!owner)
                return [];
            const chain: NonNullable<EditorDocument['authoring']>['bones'][number][] = [];
            let id: string | null = owner;
            while (id !== null) {
                const b = doc.authoring!.bones.find((b) => b.id === id)!;
                chain.unshift(b);
                id = b.parentId;
            }
            const [fx, fy] = reflectionAbove(mesh.parentId);
            return chain.map((bone, index) => {
                const p = doc.parameters.find((p) => p.id === bone.parameterId)!;
                const keys = [
                    ...new Set([
                        p.min,
                        p.defaultValue,
                        p.max,
                        ...[bone.minAngle / bone.direction, bone.maxAngle / bone.direction].filter((v) => v >= p.min && v <= p.max),
                    ]),
                ].sort((a, b) => a - b);
                return {
                    id: `${bonePrefix}${mesh.id}_${bone.id}`,
                    type: 'rotation',
                    parentId: index ? `${bonePrefix}${mesh.id}_${chain[index - 1]!.id}` : mesh.parentId,
                    partId: null,
                    baseAngle: 0,
                    visible: true,
                    enabled: true,
                    grid: {
                        axes: [{ parameterId: p.id, keys }],
                        cells: keys.map((value, i) => {
                            const angle = Math.max(bone.minAngle, Math.min(bone.maxAngle, value * bone.direction)), parentHead = index ? chain[index - 1]!.head : [0, 0];
                            return {
                                coordinate: [i],
                                form: {
                                    opacity: 1,
                                    angleDegrees: -angle * fx * fy,
                                    origin: [
                                        (bone.head[0] - parentHead[0]!) * fx,
                                        -(bone.head[1] - parentHead[1]!) * fy,
                                    ],
                                    scale: 1,
                                    reflectX: false,
                                    reflectY: false,
                                },
                            };
                        }),
                    },
                };
            });
        })
        : [];
    const deformers = nativeRotation
        ? doc.rotations.map((node) => {
            const p = doc.parameters.find((p) => p.id === node.angleParameterId);
            const [fx, fy] = reflectionAbove(node.parentId);
            const keys = p ? [...new Set([p.min, p.defaultValue, p.max])].sort((a, b) => a - b) : [];
            return {
                id: node.id,
                type: 'rotation',
                parentId: node.parentId,
                partId: null,
                baseAngle: 0,
                visible: true,
                enabled: true,
                grid: {
                    axes: p ? [{ parameterId: p.id, keys }] : [],
                    cells: (p ? keys : [0]).map((value, index) => ({
                        coordinate: p ? [index] : [],
                        form: {
                            opacity: 1,
                            angleDegrees: -(node.transform.angleDegrees + value * (p ? node.degreesPerUnit : 0)) * fx * fy,
                            origin: [node.transform.ox * fx, -node.transform.oy * fy],
                            scale: node.transform.scale,
                            reflectX: false,
                            reflectY: false,
                        },
                    })),
                },
            };
        })
        : [];
    const similarityParents = new Map<string, string | null>();
    const similarityRotations: typeof deformers = [];
    if (similarityDoc && nativeRotation) {
        const reserved = new Set([
            ...doc.rotations.map((r) => r.id),
            ...doc.meshes.map((m) => m.id),
            ...doc.authoring!.warps!.map((w) => w.id),
        ]);
        let serial = 0;
        const nextId = () => {
            let id: string;
            do {
                id = `__similarity_${serial++}`;
            } while (reserved.has(id));
            reserved.add(id);
            return id;
        };
        for (const mesh of doc.meshes) {
            const active: NonNullable<typeof similarityDoc> = similarityDoc.filter(({ warp }) => warp.meshIds.includes(mesh.id));
            let entry = active.find(({ warp }) => !active.some((child) => child.warp.parentId === warp.id));
            const chain: typeof active = [];
            while (entry) {
                chain.push(entry);
                entry = similarityDoc.find((p) => p.warp.id === entry!.warp.parentId);
            }
            let parentId: string | null = null;
            for (const { warp, forms } of chain.reverse()) {
                const id = nextId();
                similarityRotations.push({
                    id,
                    parentId,
                    type: 'rotation',
                    partId: null,
                    baseAngle: 0,
                    visible: true,
                    enabled: true,
                    grid: {
                        axes: warp.axes.map((axis) => ({ ...axis, keys: [...axis.keys] })),
                        cells: forms!.map((f, index) => {
                            const coordinate = Array(warp.axes.length).fill(0) as number[];
                            for (let axis = 0; axis < warp.axes.length; axis++) {
                                coordinate[axis] = index % warp.axes[axis]!.keys.length;
                                index = Math.floor(index / warp.axes[axis]!.keys.length);
                            }
                            return {
                                coordinate,
                                form: {
                                    opacity: 1,
                                    angleDegrees: -f.angle,
                                    origin: [f.origin[0]!, -f.origin[1]!],
                                    scale: f.scale,
                                    reflectX: false,
                                    reflectY: false,
                                },
                            };
                        }),
                    },
                });
                parentId = id;
            }
            const locals: typeof deformers = [];
            let local = deformers.find((r) => r.id === mesh.parentId);
            while (local) {
                locals.push(local);
                local = deformers.find((r) => r.id === local!.parentId);
            }
            for (const rotation of locals.reverse()) {
                const id = nextId();
                similarityRotations.push({ ...rotation, id, parentId });
                parentId = id;
            }
            similarityParents.set(mesh.id, parentId);
        }
    }
    const drawables = doc.meshes.map((mesh) => {
        const parentWarp = nativeWarp
            ? doc.authoring?.warps?.find((w) => w.meshIds.includes(mesh.id) &&
                !doc.authoring?.warps?.some((child) => child.meshIds.includes(mesh.id) && child.parentId === w.id))
            : undefined;
        const encodePosition = (v: number, i: number) => parentWarp
            ? (v - parentWarp.bounds[i % 2]!) / parentWarp.bounds[2 + (i % 2)]!
            : i % 2
                ? -v
                : v;
        const encodeDelta = (v: number, i: number) => parentWarp ? v / parentWarp.bounds[2 + (i % 2)]! : v * (i % 2 ? -1 : 1);
        const positions = base.find((m) => m.id === mesh.id)!.positions;
        const isolated = nearestIsolated(doc.authoring?.appearances?.find((a) => a.meshId === mesh.id)?.partId ?? null);
        const layer = layerAppearance(doc, mesh.id), mask = effectiveMeshMask(doc, mesh.id);
        return {
            id: mesh.id,
            parentId: similarityDoc
                ? (similarityParents.get(mesh.id) ?? null)
                : (parentWarp?.id ??
                    (nativeRotation
                        ? rigidOwner(mesh.id)
                            ? `${bonePrefix}${mesh.id}_${rigidOwner(mesh.id)}`
                            : mesh.parentId
                        : null)),
            partId: allParts.some((p) => p.groupMode !== undefined)
                ? (doc.authoring?.appearances?.find((a) => a.meshId === mesh.id)?.partId ?? isolated)
                : isolated,
            textureId: mesh.textureId ?? white,
            visible: layer.visible,
            positions: Array.from(positions, encodePosition),
            indices: Array.from(mesh.indices, (v, i) => parentWarp || !mask.culling ? v : mesh.indices[Math.floor(i / 3) * 3 + [0, 2, 1][i % 3]!]!),
            uvs: mesh.uvs ? Array.from(mesh.uvs) : Array(positions.length).fill(0.5),
            maskedBy: mask?.maskedBy ?? [],
            invertMask: mask?.invert ?? false,
            culling: mask?.culling ?? false,
            grid: {
                axes,
                cells: cells.map((cell) => {
                    const evaluated = cell.meshes.find((m) => m.id === mesh.id)!, appearance = evaluateAppearance(doc, mesh.id, cell.pose, isolated ?? undefined);
                    return {
                        coordinate: cell.coordinate,
                        form: {
                            vertexOffsets: Array.from(evaluated.positions, (value, i) => Math.fround(encodeDelta(value - positions[i]!, i))),
                            opacity: appearance.visible ? appearance.opacity * layer.opacity : 0,
                            drawOrder: appearance.drawOrder,
                            multiplyColor: [...appearance.multiply, 1],
                            screenColor: [...appearance.screen, 0],
                        },
                    };
                }),
            },
            colorComposition: evaluateAppearance(doc, mesh.id, defaultPose).blend === 'additive'
                ? 'ADD'
                : evaluateAppearance(doc, mesh.id, defaultPose).blend === 'multiplicative'
                    ? 'MULTIPLY'
                    : 'NORMAL',
            alphaComposition: 'OVER',
        };
    });
    const warpDeformers = nativeWarp
        ? (doc.authoring?.warps ?? []).map((w) => ({
            id: w.id,
            type: 'warp',
            parentId: w.parentId,
            partId: null,
            rows: w.rows,
            columns: w.cols,
            bilinear: w.bilinear,
            visible: true,
            enabled: true,
            grid: (() => {
                const keysById = new Map(w.axes.map((axis) => [axis.parameterId, new Set(axis.keys)]));
                const swings = doc.authoring?.swings?.filter((s) => s.warpId === w.id) ?? [];
                for (const swing of swings) {
                    const p = doc.parameters.find((p) => p.id === swing.parameterId)!;
                    let keys = keysById.get(p.id);
                    if (!keys) {
                        keys = new Set();
                        keysById.set(p.id, keys);
                    }
                    keys.add(p.min);
                    keys.add(p.defaultValue);
                    keys.add(p.max);
                }
                const axes = [...keysById].map(([parameterId, keys]) => ({
                    parameterId,
                    keys: [...keys].sort((a, b) => a - b),
                }));
                const grid = createGrid(axes);
                if (axes.length > 4 || grid.cellCount > 256)
                    throw new RangeError('Native warp/swing grid budget');
                return {
                    axes,
                    cells: Array.from({ length: grid.cellCount }, (_, index) => {
                        let remaining = index;
                        const pose = { ...defaultPose };
                        const coordinate = axes.map((axis) => {
                            const key = remaining % axis.keys.length;
                            remaining = Math.floor(remaining / axis.keys.length);
                            pose[axis.parameterId] = axis.keys[key]!;
                            return key;
                        });
                        const points = samplePositions(createGrid(w.axes), w.forms.map((form) => Float32Array.from(form)), pose);
                        if (!points)
                            throw new RangeError('Warp sampling hole');
                        for (const swing of swings) {
                            const p = doc.parameters.find((p) => p.id === swing.parameterId)!, v = pose[p.id]!;
                            const normalized = v >= p.defaultValue
                                ? (v - p.defaultValue) / (p.max - p.defaultValue || 1)
                                : (v - p.defaultValue) / (p.defaultValue - p.min || 1);
                            for (let i = 0; i < points.length; i += 2) {
                                const at = i + (swing.axis === 'x' ? 0 : 1), row = Math.floor(i / 2 / (w.cols + 1)) / w.rows;
                                points[at] = points[at]! + normalized * swing.amplitude * row;
                            }
                        }
                        return {
                            coordinate,
                            form: {
                                controlPoints: Array.from(points, (v, i) => {
                                    const parent = doc.authoring?.warps?.find((p) => p.id === w.parentId);
                                    return parent
                                        ? (v - parent.bounds[i % 2]!) / parent.bounds[2 + (i % 2)]!
                                        : i % 2
                                            ? -v
                                            : v;
                                }),
                                opacity: 1,
                            },
                        };
                    }),
                };
            })(),
        }))
        : [];
    const model = {
        runtimeSchemaVersion: '1.1-rig',
        canvas: { width: 2, height: 2, originX: 0, originY: 0, pixelsPerUnit: 1 },
        parameters: doc.parameters.map((p) => ({
            id: p.id,
            minimum: p.min,
            maximum: p.max,
            default: p.defaultValue,
            repeat: p.repeat ?? false,
            type: p.kind === 'blend_shape' ? 'BLEND_SHAPE' : 'NORMAL',
        })),
        parts,
        deformers: [
            ...(similarityDoc ? similarityRotations : deformers),
            ...boneChains,
            ...warpDeformers,
        ],
        glues: nativeRotation || nativeWarp
            ? (doc.authoring?.glues ?? []).map((g) => ({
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
            }))
            : [],
        drawables,
        resources: {
            textures: resources,
            physics: { settings: [] },
            motions: [] as {
                id: string;
                path: string;
            }[],
            expressions: [] as {
                id: string;
                path: string;
            }[],
        },
    };
    for (const [index, motion] of (doc.authoring?.motions ?? []).entries()) {
        const path = `motions/${index}.motion3.json`;
        files.set(path, new TextEncoder().encode(JSON.stringify(exportMotion3({
            ...motion,
            curves: motion.curves.map((curve) => curve.keys.length === 1
                ? {
                    ...curve,
                    keys: [
                        curve.keys[0]!,
                        {
                            ...curve.keys[0]!,
                            time: curve.keys[0]!.time < motion.duration ? motion.duration : 0,
                        },
                    ].sort((a, b) => a.time - b.time),
                }
                : curve),
        }))));
        model.resources.motions.push({ id: motion.id, path });
    }
    const expressions = doc.authoring?.expressions ?? [];
    for (const [index, expression] of expressions.entries()) {
        const path = `expressions/authored-${index}.exp3.json`;
        files.set(path, new TextEncoder().encode(exportExpression3(expression, doc)));
        model.resources.expressions.push({ id: expression.id, path });
    }
    for (const [index, preset] of (doc.authoring?.modelPresets ?? []).entries()) {
        if (expressions.some((e) => e.id === preset.id))
            continue;
        const path = `expressions/${index}.exp3.json`;
        files.set(path, new TextEncoder().encode(JSON.stringify({
            Type: 'a2deditor Expression',
            FadeInTime: 0,
            FadeOutTime: 0,
            Parameters: Object.entries(preset.parameters).map(([Id, Value]) => ({
                Id,
                Value,
                Blend: 'Overwrite',
            })),
        })));
        model.resources.expressions.push({ id: preset.id, path });
    }
    const childrenOf = (id: string | null) => [
        ...parts.filter((p) => p.parentId === id).map((p) => ({ type: 'part', id: p.id })),
        ...drawables.filter((d) => d.partId === id).map((d) => ({ type: 'drawable', id: d.id })),
    ];
    for (const part of parts)
        Object.assign(part, { children: childrenOf(part.id) });
    Object.assign(model, { rootChildren: childrenOf(null) });
    files.set('model.json', new TextEncoder().encode(JSON.stringify(model)));
    files.set('source/document.a2dw', await exportWorkspace({
        projectId: 'runtime',
        history: { past: [], present: sourceDocument, future: [] },
    }));
    files.set('lowering.json', new TextEncoder().encode(JSON.stringify({
        contract: 'web-evaluated-rig-v1',
        exactAtKeys: true,
        betweenKeys: nativeRotation || nativeWarp
            ? nativeWarp
                ? 'native-warp/swing/local-mesh-interpolation'
                : 'native-rotation/glue/local-mesh-interpolation'
            : 'linear-approximation',
        fidelity,
        nativeRotation,
        nativeWarp,
        axes,
        source: 'source/document.a2dw',
        coordinateConversion: 'editor-y-up to Core source-y-down',
    })));
    const inventory = await Promise.all([...files].map(async ([path, bytes]) => ({
        path,
        bytes: bytes.length,
        sha256: await sha256(bytes),
    })));
    files.set('manifest.json', new TextEncoder().encode(JSON.stringify({
        format: LEGACY_ARCHIVE_FORMAT,
        version: 1,
        kind: 'runtime',
        editable: false,
        runtimeSchemaVersion: '1.1-rig',
        entry: 'model.json',
        requiredFeatures: ['mesh.solid-v1'],
        files: inventory,
    })));
    return wrapA2D(encodeZip(files), 'A2DR');
}
export async function importRuntimeArchive(input: Uint8Array): Promise<EditorDocument> {
    const envelope = unwrapA2D(input);
    if (envelope.kind !== 'A2DR')
        throw new RangeError('Expected A2DR');
    const files = await decodeZip(envelope.zip);
    if (files.has('runtime.json')) {
        const meta = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(files.get('runtime.json')!));
        if (meta.contract !== 'a2dr-document-v1' || !files.has('document.a2dw'))
            throw new RangeError('Invalid legacy runtime snapshot');
        return (await importWorkspace(files.get('document.a2dw')!)).history.present;
    }
    const manifest = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(files.get('manifest.json') ?? new Uint8Array()));
    if ((manifest.format !== 'A2DEditor' && !isArchiveFormat(manifest.format)) ||
        manifest.kind !== 'runtime' ||
        manifest.runtimeSchemaVersion !== '1.1-rig' ||
        manifest.entry !== 'model.json' ||
        !Array.isArray(manifest.files))
        throw new RangeError('Invalid runtime manifest');
    const paths = new Set<string>();
    for (const entry of manifest.files) {
        if (!entry ||
            typeof entry.path !== 'string' ||
            paths.has(entry.path) ||
            !Number.isSafeInteger(entry.bytes) ||
            typeof entry.sha256 !== 'string')
            throw new RangeError('Invalid runtime inventory');
        paths.add(entry.path);
        const bytes = files.get(entry.path);
        if (!bytes || bytes.length !== entry.bytes || (await sha256(bytes)) !== entry.sha256)
            throw new RangeError('Runtime file integrity mismatch');
    }
    if (paths.size !== files.size - 1 || !paths.has('model.json'))
        throw new RangeError('Runtime inventory mismatch');
    const runtimeModel = JSON.parse(new TextDecoder().decode(files.get('model.json')));
    validateRuntimeCapabilities(runtimeModel);
    if (runtimeModel.extensions?.[LEGACY_GRAPH])
        return decodeLegacyGraph(runtimeModel.extensions[LEGACY_GRAPH]);
    const source = files.get('source/document.a2dw');
    if (!source ||
        !manifest.files.some((entry: {
            path: string;
        }) => entry.path === 'source/document.a2dw'))
        return importRuntimeModel(files);
    return (await importWorkspace(source)).history.present;
}
