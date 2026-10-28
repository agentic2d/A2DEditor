import { NinePoseFaceRig, FaceBounds, type FaceFeature } from '../../../core/src/rig/nine-pose';
import { extractStandingLegs } from '../../../core/src/rig/standing-anatomy';
import { solveStanceLegs } from '../../../core/src/rig/stance-leg';
import { torsoPoint, leanPoint, armPoint } from '../../../core/src/rig/body-stance';
import type { EditorDocument, Parameter } from '../../../model/src/document';
import type { NativeCascade } from '../../../model/src/native-cascade';
import { headContainerPoint, bodySecondaryPoint } from '../../../core/src/rig/head-body';
import { extractHeadSpace, extractTorso, type AnatomyPart } from '../../../core/src/rig/anatomy';
import { effectiveClassification } from './layer-classification';
type Axis = {
    parameterId: string;
    keys: number[];
};
type Node = NativeCascade['deformers'][number];
const headRoles = new Set([
    'FACE',
    'FACE_DETAIL',
    'FRONT_HAIR',
    'BACK_HAIR',
    'HEADWEAR',
    'IRIDES',
    'EYEBROW',
    'EYEWHITE',
    'EYELASH',
    'EYE_CLOSE',
    'EYEWEAR',
    'EARS',
    'EARWEAR',
    'NOSE',
    'MOUTH',
    'MOUTH_OPEN',
    'MOUTH_CLOSE',
    'TOOTH_T',
    'TOOTH_B',
    'TONGUE',
]);
const bodyRoles = new Set(['NECK', 'TOPWEAR', 'BOTTOMWEAR', 'LEGWEAR', 'FOOTWEAR', 'HANDWEAR']);
export function generateHeadBody(d: EditorDocument): EditorDocument {
    const a = d.authoring;
    if (!a)
        return d;
    const layers = a.layers.filter((l) => l.meshId && effectiveClassification(d, l.id).type === 'PRESET');
    const hasFace = layers.some((l) => effectiveClassification(d, l.id).role === 'FACE');
    const heads = hasFace
        ? layers.filter((l) => headRoles.has(effectiveClassification(d, l.id).role))
        : [];
    const bodies = layers.filter((l) => bodyRoles.has(effectiveClassification(d, l.id).role));
    if (!heads.length && !bodies.length)
        return d;
    if (a.nativeCascade || a.bones.length)
        throw new RangeError('Head/body generation cannot replace an authored cascade or skeleton');
    const parts: AnatomyPart[] = layers.map((l) => {
        const mesh = d.meshes.find((m) => m.id === l.meshId)!;
        const points = mesh.forms[0]!;
        const xs = Array.from(points).filter((_, i) => i % 2 === 0);
        const ys = Array.from(points).filter((_, i) => i % 2 === 1);
        const c = effectiveClassification(d, l.id);
        return {
            role: c.role,
            side: c.side,
            bounds: {
                left: Math.min(...xs),
                right: Math.max(...xs),
                top: Math.min(...ys),
                bottom: Math.max(...ys),
            },
        };
    });
    const headSpace = heads.length ? extractHeadSpace(parts) : undefined;
    const faceRig = heads.length ? NinePoseFaceRig.from(parts) : undefined;
    const torso = bodies.length ? extractTorso(parts) : undefined;
    const torsoFrame = torso
        ? {
            centerX: (torso.left + torso.right) / 2,
            waistY: torso.bottom,
            length: torso.bottom - torso.top,
        }
        : undefined;
    const standingLegs = torsoFrame ? extractStandingLegs(parts, torsoFrame) : [];
    const ids = new Set([...heads, ...bodies].map((l) => l.meshId!));
    const meshes = d.meshes.filter((m) => ids.has(m.id));
    const xs = meshes.flatMap((m) => Array.from(m.forms[0]!).filter((_, i) => i % 2 === 0));
    const ys = meshes.flatMap((m) => Array.from(m.forms[0]!).filter((_, i) => i % 2 === 1));
    const left = Math.min(...xs), top = Math.min(...ys);
    const width = Math.max(Math.max(...xs) - left, 1), height = Math.max(Math.max(...ys) - top, 1);
    const frame = [left, top, width, height] as const;
    const parameters = [...d.parameters];
    const axis = (id: string, keys: number[], defaultValue = 0): Axis => {
        if (parameters.some((p) => p.id === id))
            throw new RangeError(`Generated parameter collision: ${id}`);
        parameters.push({
            id,
            name: id,
            min: keys[0]!,
            max: keys.at(-1)!,
            defaultValue,
        } satisfies Parameter);
        return { parameterId: id, keys };
    };
    function grid(axes: Axis[], fn: (values: number[]) => Node['grid']['cells'][number]['form']): Node['grid'] {
        const count = axes.reduce((n, x) => n * x.keys.length, 1);
        return {
            axes,
            cells: Array.from({ length: count }, (_, i) => {
                const coordinate = axes.map((x) => {
                    const index = i % x.keys.length;
                    i = Math.floor(i / x.keys.length);
                    return index;
                });
                return { coordinate, form: fn(axes.map((x, j) => x.keys[coordinate[j]!]!)) };
            }),
        };
    }
    const lattice = (cols: number, rows: number, fn: (u: number, v: number) => readonly number[]) => Array.from({ length: (cols + 1) * (rows + 1) }, (_, i) => fn((i % (cols + 1)) / cols, Math.floor(i / (cols + 1)) / rows)).flat();
    const prefix = 'rig:follow:';
    const nodes: Node[] = [
        {
            id: prefix + 'frame',
            parentId: null,
            type: 'warp',
            columns: 1,
            rows: 1,
            bilinear: true,
            grid: grid([], () => ({
                controlPoints: lattice(1, 1, (u, v) => [left + u * width, top + v * height]),
            })),
        },
    ];
    if (torso && bodies.length) {
        nodes.push({
            id: prefix + 'torso',
            parentId: prefix + 'frame',
            type: 'warp',
            columns: 4,
            rows: 6,
            bilinear: true,
            grid: grid([axis('ParamBodyAngleX', [-10, 0, 10]), axis('ParamBodyAngleY', [-10, 0, 10])], (values) => ({
                controlPoints: lattice(4, 6, (u, v) => {
                    let p = torsoPoint(left + u * width, top + v * height, values[0]!, values[1]!, {
                        centerX: (torso.left + torso.right) / 2,
                        shoulderY: torso.top,
                        waistY: torso.bottom,
                        length: Math.max(1, torso.bottom - torso.top),
                        halfWidth: Math.max(1, (torso.right - torso.left) / 2),
                    });
                    if (standingLegs.length)
                        p = solveStanceLegs(standingLegs, torsoFrame!, {
                            shift: (0.025 * values[0]!) / 10,
                            drop: 0.035 * Math.max(0, -values[1]! / 10),
                            rise: 0.012 * Math.max(0, values[1]! / 10),
                            kneeIn: 10 + 35 * Math.max(0, -values[1]! / 10),
                            lift: 0,
                            tilt: 0,
                        }).pelvis(...p);
                    return [(p[0] - left) / width, (p[1] - top) / height];
                }),
            })),
        });
    }
    if (torso && bodies.length) {
        nodes.push({
            id: prefix + 'lean',
            parentId: prefix + 'torso',
            type: 'warp',
            columns: 4,
            rows: 6,
            bilinear: true,
            grid: grid([axis('ParamBodyLean', [-10, 0, 10]), axis('ParamBodyProportion', [-10, 0, 10])], (values) => ({
                controlPoints: lattice(4, 6, (u, v) => {
                    const length = Math.max(1, torso.bottom - torso.top);
                    const p = leanPoint(left + u * width, top + v * height, values[0]!, values[1]!, {
                        centerX: (torso.left + torso.right) / 2,
                        shoulderY: torso.top,
                        waistY: torso.bottom,
                        length,
                        halfWidth: Math.max(1, (torso.right - torso.left) / 2),
                    }, Math.max(top, torso.top - length * 0.12), torso.bottom);
                    return [(p[0] - left) / width, (p[1] - top) / height];
                }),
            })),
        });
    }
    nodes.push({
        id: prefix + 'secondary',
        parentId: prefix + (torso && bodies.length ? 'lean' : 'frame'),
        type: 'warp',
        columns: 4,
        rows: 6,
        bilinear: true,
        grid: grid([axis('ParamBodyAngleZ', [-10, 0, 10]), axis('ParamBreath', [0, 0.5, 1])], (values) => ({
            controlPoints: lattice(4, 6, (u, v) => bodySecondaryPoint(u, v, values[0]!, values[1]!, frame, [
                torso?.left ?? left,
                torso?.top ?? top,
                torso ? torso.right - torso.left : width,
                torso ? torso.bottom - torso.top : height,
            ])),
        })),
    });
    if (heads.length) {
        const pivot = [(headSpace!.pivotX - left) / width, (headSpace!.pivotY - top) / height];
        nodes.push({
            id: prefix + 'headRotation',
            parentId: prefix + 'secondary',
            type: 'rotation',
            baseAngle: 0,
            grid: grid([axis('ParamAngleZ', [-30, 0, 30])], (values) => ({
                origin: pivot,
                angleDegrees: values[0]!,
                scale: 1,
            })),
        });
        nodes.push({
            id: prefix + 'headContainer',
            parentId: prefix + 'headRotation',
            type: 'warp',
            columns: 4,
            rows: 5,
            bilinear: true,
            grid: grid([axis('ParamAngleX', [-30, 0, 30]), axis('ParamAngleY', [-30, 0, 30])], (values) => ({
                controlPoints: lattice(4, 5, (u, v) => {
                    const space = headSpace!;
                    const aligned = space.toAligned(left + u * width, top + v * height);
                    const p = headContainerPoint((aligned[0] - left) / width, (aligned[1] - top) / height, values[0]!, values[1]!);
                    const rest = headContainerPoint((aligned[0] - left) / width, (aligned[1] - top) / height, 0, 0);
                    const canvas = space.toCanvas(aligned[0] + (p[0] - rest[0]) * width, aligned[1] + (p[1] - rest[1]) * height);
                    return [(canvas[0] - left) / width - pivot[0]!, (canvas[1] - top) / height - pivot[1]!];
                }),
            })),
        });
    }
    const faceParents = new Map<string, string>();
    const featureRoles: Record<string, FaceFeature> = {
        EYEWHITE: 'EYE',
        EYELASH: 'EYE',
        EYE_CLOSE: 'EYE',
        EYEWEAR: 'EYE',
        IRIDES: 'IRIS',
        EYEBROW: 'BROW',
        NOSE: 'NOSE',
        MOUTH: 'MOUTH',
        TOOTH_T: 'MOUTH',
        TOOTH_B: 'MOUTH',
        MOUTH_OPEN: 'MOUTH',
        MOUTH_CLOSE: 'MOUTH',
        TONGUE: 'MOUTH',
        EARS: 'EAR',
        EARWEAR: 'EAR',
    };
    for (const layer of heads) {
        const role = effectiveClassification(d, layer.id).role;
        if (!['FACE', 'FACE_DETAIL', ...Object.keys(featureRoles)].includes(role))
            continue;
        const id = prefix + 'face:' + layer.id;
        const feature = featureRoles[role];
        const part = parts[layers.indexOf(layer)]!;
        const grouped = parts.filter((p) => featureRoles[p.role] === feature && p.side === part.side);
        const bounds = grouped.length
            ? {
                left: Math.min(...grouped.map((p) => p.bounds.left)),
                top: Math.min(...grouped.map((p) => p.bounds.top)),
                right: Math.max(...grouped.map((p) => p.bounds.right)),
                bottom: Math.max(...grouped.map((p) => p.bounds.bottom)),
            }
            : part.bounds;
        const alignedBounds = headSpace!.boundsToAligned(bounds);
        const padding = feature === 'IRIS'
            ? 0.28
            : feature === 'BROW' || feature === 'MOUTH'
                ? 0.22
                : feature === 'NOSE'
                    ? 0.3
                    : feature === 'EAR'
                        ? 0.12
                        : 0.18;
        const padX = (alignedBounds.right - alignedBounds.left) * padding;
        const padY = (alignedBounds.bottom - alignedBounds.top) * padding;
        const region = new FaceBounds(alignedBounds.left - padX, alignedBounds.top - padY, alignedBounds.right + padX, alignedBounds.bottom + padY);
        const axes = ['ParamAngleX', 'ParamAngleY'].map((parameterId) => ({
            parameterId,
            keys: [-30, 0, 30],
        }));
        nodes.push({
            id,
            parentId: prefix + 'headContainer',
            type: 'warp',
            columns: 8,
            rows: 8,
            bilinear: true,
            grid: grid(axes, (values) => ({
                controlPoints: lattice(8, 8, (u, v) => {
                    const x = left + u * width, y = top + v * height;
                    const aligned = headSpace!.toAligned(x, y);
                    const surface = faceRig!.surfacePoint(aligned[0], aligned[1], values[0]!, values[1]!, 1);
                    const offset = feature
                        ? faceRig!.featureOffset(feature, region, (aligned[0] - region.left) / region.width, (aligned[1] - region.top) / region.height, values[0]!, values[1]!, 1)
                        : [0, 0];
                    const canvas = headSpace!.toCanvas(surface[0] + offset[0]!, surface[1] + offset[1]!);
                    return [(canvas[0] - left) / width, (canvas[1] - top) / height];
                }),
            })),
            ...(feature === 'EAR'
                ? {
                    channelGrids: {
                        opacity: {
                            axes: [axes[0]!],
                            cells: [-30, 0, 30].map((angle, i) => ({
                                coordinate: [i],
                                form: { kind: 'Scalar' as const, value: faceRig!.earOpacity(region, angle, 1) },
                            })),
                        },
                    },
                }
                : {}),
        });
        faceParents.set(layer.meshId!, id);
    }
    const armParents = new Map<string, string>();
    for (const side of ['LEFT', 'RIGHT'] as const) {
        const arms = bodies.filter((l) => effectiveClassification(d, l.id).role === 'HANDWEAR' &&
            effectiveClassification(d, l.id).side === side);
        if (!arms.length)
            continue;
        if (!torso || !torsoFrame)
            throw new RangeError('Arms require torso anatomy');
        const t = { ...torsoFrame, shoulderY: torso.top, halfWidth: (torso.right - torso.left) / 2 };
        const shoulderX = t.centerX + (side === 'LEFT' ? -1 : 1) * t.halfWidth * 0.9;
        const id = prefix + 'arm:' + side;
        nodes.push({
            id,
            parentId: prefix + 'frame',
            type: 'warp',
            columns: 1,
            rows: 1,
            bilinear: true,
            grid: grid([
                { parameterId: 'ParamBodyAngleX', keys: [-10, 0, 10] },
                { parameterId: 'ParamBodyLean', keys: [-10, 0, 10] },
                { parameterId: 'ParamBodyProportion', keys: [-10, 0, 10] },
            ], (values) => ({
                controlPoints: lattice(1, 1, (u, v) => {
                    const p = armPoint(left + u * width, top + v * height, shoulderX, values[1]!, values[2]!, values[0]!, t, torso.top - t.length * 0.08, standingLegs[0]?.hipY ?? torso.bottom, standingLegs.length ? Math.max(...standingLegs.map((l) => l.ankleY)) : undefined, (x, y) => {
                        let q = torsoPoint(x, y, values[0]!, 0, t);
                        if (standingLegs.length)
                            q = solveStanceLegs(standingLegs, torsoFrame, {
                                shift: (values[0]! / 10) * 0.025,
                                tilt: 0,
                                drop: 0,
                                rise: 0,
                                kneeIn: 0,
                                lift: 0,
                            }).pelvis(q[0], q[1]);
                        return q;
                    });
                    return [(p[0] - left) / width, (p[1] - top) / height];
                }),
            })),
        });
        for (const arm of arms)
            armParents.set(arm.meshId!, id);
    }
    if (bodies.some((l) => effectiveClassification(d, l.id).role === 'HANDWEAR' && !armParents.has(l.meshId!)))
        throw new RangeError('Arms require explicit LEFT/RIGHT side');
    const headIds = new Set(heads.map((l) => l.meshId));
    const mapForm = (values: Float32Array) => Float32Array.from(values, (v, i) => (v - (i % 2 ? top : left)) / (i % 2 ? height : width));
    return {
        ...d,
        parameters,
        meshes: d.meshes.map((m) => ids.has(m.id) ? { ...m, parentId: null, forms: m.forms.map(mapForm) } : m),
        authoring: {
            ...a,
            nativeCascade: {
                coordinateSpace: 'cubism-y-down',
                deformers: nodes,
                bindings: meshes.map((m) => ({
                    meshId: m.id,
                    parentId: faceParents.get(m.id) ??
                        armParents.get(m.id) ??
                        prefix + (headIds.has(m.id) ? 'headContainer' : 'secondary'),
                })),
            },
        },
    };
}
