import { lowerLinearSkin } from './native-linear-skin';
import { validateDocument, type EditorDocument } from '../../model/src/document';
export function lowerLegacyObjectBlends(source: EditorDocument): EditorDocument {
    validateDocument(source);
    if (source.authoring?.skins?.length) {
        const lowered = lowerLinearSkin(source);
        if (lowered)
            return lowerLegacyObjectBlends(lowered);
    }
    if ((source.authoring?.bones.length ?? 0) ||
        (source.authoring?.skins?.length ?? 0) ||
        (source.authoring?.warps?.length ?? 0) ||
        (source.authoring?.swings?.length ?? 0))
        throw new RangeError('Legacy deformed object morphs require native local graph; export root morphs or convert rig first');
    const flip = (p: ArrayLike<number>) => Array.from(p, (v, i) => (i % 2 ? -v : v));
    return {
        ...source,
        rotations: [],
        meshes: source.meshes.map((m) => ({
            ...m,
            parentId: null,
            forms: m.forms.map((f) => Float32Array.from(flip(f))),
        })),
        authoring: {
            ...source.authoring!,
            objectChannelOverrides: source.authoring?.objectChannelOverrides?.map((entry) => ({
                ...entry,
                channels: {
                    ...entry.channels,
                    ...(entry.channels.positions ? { positions: flip(entry.channels.positions) } : {}),
                },
            })),
            nativeCascade: {
                coordinateSpace: 'cubism-y-down',
                deformers: source.rotations.map((n) => {
                    const parameter = source.parameters.find((p) => p.id === n.angleParameterId);
                    const keys = parameter ? [...new Set([parameter.min, parameter.max])] : [];
                    const f = Math.fround;
                    let parentId = n.parentId, parentFlipX = false, parentFlipY = false;
                    while (parentId !== null) {
                        const parent = source.rotations.find((r) => r.id === parentId)!;
                        parentFlipX = parentFlipX !== parent.transform.flipX;
                        parentFlipY = parentFlipY !== parent.transform.flipY;
                        parentId = parent.parentId;
                    }
                    return {
                        id: n.id,
                        parentId: n.parentId,
                        type: 'rotation' as const,
                        grid: {
                            axes: parameter ? [{ parameterId: parameter.id, keys }] : [],
                            cells: (parameter ? keys : [0]).map((value, index) => ({
                                coordinate: parameter ? [index] : [],
                                form: {
                                    origin: [n.transform.ox, -n.transform.oy],
                                    angleDegrees: (parentFlipX !== parentFlipY ? 1 : -1) *
                                        f(n.transform.angleDegrees + f(f(value) * n.degreesPerUnit)),
                                    scale: n.transform.scale,
                                    reflectX: n.transform.flipX !== (parentFlipX !== parentFlipY),
                                    reflectY: n.transform.flipY,
                                },
                            })),
                        },
                    };
                }),
                bindings: source.meshes.map((m) => ({ meshId: m.id, parentId: m.parentId })),
            },
            objectBlendShapes: (source.authoring!.objectBlendShapes ?? []).map((s) => s.target.kind !== 'mesh'
                ? s
                : {
                    ...s,
                    binding: {
                        ...s.binding,
                        forms: s.binding.forms.map((f) => f?.positions ? { ...f, positions: flip(f.positions) } : f),
                    },
                }),
        },
    };
}
