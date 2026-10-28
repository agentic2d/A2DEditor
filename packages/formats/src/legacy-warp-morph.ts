import type { EditorDocument } from '../../model/src/document';
import { decodeZip } from './zip';
import { unwrapA2D } from './envelope';
import { importRuntimeModel } from './runtime-import';
import { lowerDynamicSkinWarp } from './native-dynamic-skin-warp';
import { lowerSimilarityWarps } from './native-warp-similarity';
import { lowerComposedWarps } from './native-warp-compose-lowering';
export async function lowerLegacyWarpMorphs(source: EditorDocument, scaffold: (doc: EditorDocument) => Promise<Uint8Array>): Promise<EditorDocument> {
    const distributed = lowerDynamicSkinWarp(source);
    if (distributed)
        source = distributed;
    const similarities = lowerSimilarityWarps(source);
    if (!similarities &&
        (source.rotations.length || source.authoring?.bones.length || source.authoring?.skins?.length))
        throw new RangeError('Legacy warp morph lowering excludes rotation/bone/skin chains');
    if (!similarities && source.authoring?.warps?.some((w) => w.parentId !== null)) {
        const composition = lowerComposedWarps(source);
        if (!composition.document)
            throw new RangeError(composition.reason);
        source = composition.document;
    }
    const bare: EditorDocument = {
        ...source,
        authoring: { ...source.authoring!, objectBlendShapes: undefined },
    };
    const archive = await scaffold(bare);
    const files = await decodeZip(unwrapA2D(archive).zip);
    const lowered = await importRuntimeModel(files);
    const bindings = lowered.authoring!.nativeCascade!.bindings;
    const shapes = source.authoring!.objectBlendShapes!.map((shape) => {
        if (shape.target.kind !== 'mesh')
            return shape;
        const parent = bindings.find((b) => b.meshId === shape.target.id)?.parentId;
        const warp = source.authoring?.warps?.find((w) => w.id === parent);
        if (!similarities &&
            !warp &&
            source.authoring?.warps?.some((w) => w.meshIds.includes(shape.target.id)))
            throw new RangeError('Legacy warp morph requires preserved native warp local coordinates');
        return {
            ...shape,
            binding: {
                ...shape.binding,
                forms: shape.binding.forms.map((form) => form === null
                    ? null
                    : {
                        ...form,
                        ...(form.positions
                            ? {
                                positions: form.positions.map((v, i) => warp && !similarities
                                    ? (v - warp.bounds[i % 2]!) / warp.bounds[2 + (i % 2)]!
                                    : v * (i % 2 ? -1 : 1)),
                            }
                            : {}),
                    }),
            },
        };
    });
    return { ...lowered, authoring: { ...lowered.authoring!, objectBlendShapes: shapes } };
}
