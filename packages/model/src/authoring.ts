import { validateSwingAuthors, type SwingAuthorRecord } from './swing-authors';
import { validateHairPhysics, type HairPhysics } from './hair-physics';
import { validateClassification, type LayerClassification, type PendingGeneration, validatePendingGeneration, } from './generation';
import { validateLayerTags } from './layer-tags';
import { validateRegeneration, type RegenerationCheckpoint } from './regeneration';
import { validateObjectChannelOverrides, type ObjectChannelOverrides, } from './object-channel-overrides';
import { validateObjectBlendShapes, type ObjectBlendShape } from './object-blend';
import { validateNativeCascade, type NativeCascade } from './native-cascade';
import { validateDeformation, type Warp, type Glue, type Swing, type ModelPreset, } from './deformation';
import { validateParameterSprings, type ParameterSpring } from './parameter-spring';
import { validateVertexGroups, type VertexGroup } from './vertex-group';
import { validateExpressions, type Expression } from './expression';
import { validateMotions, type MotionClip } from './motion';
import { validateMasks, type MeshMask } from './masking';
import { validateAppearance, type Part, type MeshAppearance, type AppearanceForms, type PartForms, } from './appearance';
import { validateSkeleton, type BoneChain, type SkinBinding, type SkeletonPose } from './skeleton';
import type { EditorDocument } from './document';
export interface SourceLayer {
    id: string;
    name: string;
    parentId: string | null;
    kind: 'group' | 'raster';
    visible: boolean;
    opacity: number;
    bounds: readonly [
        number,
        number,
        number,
        number
    ];
    tags?: string[];
    classificationOverride?: LayerClassification;
    textureId?: string;
    meshId?: string;
}
export interface Bone {
    id: string;
    name: string;
    parentId: string | null;
    head: readonly [
        number,
        number
    ];
    tail: readonly [
        number,
        number
    ];
    parameterId: string;
    direction: number;
    minAngle: number;
    maxAngle: number;
    drawableIds: readonly string[];
}
export interface AuthoringData {
    hairPhysics?: readonly HairPhysics[];
    generation?: PendingGeneration;
    regeneration?: RegenerationCheckpoint;
    objectChannelOverrides?: readonly ObjectChannelOverrides[];
    objectBlendShapes?: readonly ObjectBlendShape[];
    nativeCascade?: NativeCascade;
    warps?: readonly Warp[];
    glues?: readonly Glue[];
    swings?: readonly Swing[];
    swingAuthors?: readonly SwingAuthorRecord[];
    modelPresets?: readonly ModelPreset[];
    parameterSprings?: readonly ParameterSpring[];
    vertexGroups?: readonly VertexGroup[];
    expressions?: readonly Expression[];
    motions?: readonly MotionClip[];
    partForms?: readonly PartForms[];
    masks?: readonly MeshMask[];
    appearanceForms?: readonly AppearanceForms[];
    parts?: readonly Part[];
    appearances?: readonly MeshAppearance[];
    chains?: readonly BoneChain[];
    skins?: readonly SkinBinding[];
    poses?: readonly SkeletonPose[];
    canvas: {
        width: number;
        height: number;
    };
    layers: readonly SourceLayer[];
    bones: readonly Bone[];
}
export function validateAuthoring(doc: EditorDocument): void {
    const a = doc.authoring;
    if (!a)
        return;
    validateVertexGroups(doc);
    const exact = (value: unknown, required: string[], optional: string[] = []) => {
        if (!value ||
            typeof value !== 'object' ||
            Array.isArray(value) ||
            required.some((k) => !(k in value)) ||
            Object.keys(value).some((k) => ![...required, ...optional].includes(k)))
            throw new RangeError('Invalid authoring fields');
    };
    exact(a, ['canvas', 'layers', 'bones'], [
        'regeneration',
        'generation',
        'objectBlendShapes',
        'objectChannelOverrides',
        'nativeCascade',
        'warps',
        'glues',
        'swings',
        'swingAuthors',
        'modelPresets',
        'parameterSprings',
        'hairPhysics',
        'vertexGroups',
        'chains',
        'skins',
        'poses',
        'parts',
        'appearances',
        'appearanceForms',
        'masks',
        'partForms',
        'expressions',
        'motions',
    ]);
    validateRegeneration(a.regeneration);
    if (a.generation !== undefined)
        validatePendingGeneration(a.generation, a.layers);
    validateNativeCascade(doc);
    validateParameterSprings(doc);
    validateDeformation(doc);
    validateSwingAuthors(doc);
    exact(a.canvas, ['width', 'height']);
    if (!Array.isArray(a.layers) || !Array.isArray(a.bones))
        throw new RangeError('Authoring arrays required');
    for (const l of a.layers)
        exact(l, ['id', 'name', 'parentId', 'kind', 'visible', 'opacity', 'bounds'], ['textureId', 'meshId', 'tags', 'classificationOverride']);
    for (const layer of a.layers) {
        if (layer.classificationOverride !== undefined) {
            validateClassification(layer.classificationOverride);
        }
        if (layer.tags !== undefined)
            validateLayerTags(layer.tags);
    }
    for (const b of a.bones) {
        exact(b, [
            'id',
            'name',
            'parentId',
            'head',
            'tail',
            'parameterId',
            'direction',
            'minAngle',
            'maxAngle',
            'drawableIds',
        ]);
        if (!Array.isArray(b.drawableIds) || b.drawableIds.length > 256)
            throw new RangeError('Bone binding budget');
    }
    if (!Number.isInteger(a.canvas.width) ||
        !Number.isInteger(a.canvas.height) ||
        a.canvas.width < 1 ||
        a.canvas.height < 1 ||
        a.canvas.width * a.canvas.height > 16777216 ||
        a.layers.length > 256 ||
        a.bones.length > 256)
        throw new RangeError('Authoring budget');
    const meshBindings = new Set<string>();
    const ids = new Set([...doc.parameters, ...doc.rotations, ...doc.meshes, ...(doc.textures ?? [])].map((n) => n.id));
    const add = (id: string) => {
        if (typeof id !== 'string' || !id || id.length > 240 || ids.has(id))
            throw new RangeError('Authoring duplicate ID');
        ids.add(id);
    };
    function hierarchy(nodes: readonly {
        id: string;
        parentId: string | null;
    }[]) {
        const map = new Map(nodes.map((n) => [n.id, n]));
        for (const node of nodes) {
            const seen = new Set([node.id]);
            let id = node.parentId;
            while (id !== null) {
                if (seen.has(id) || !map.has(id))
                    throw new RangeError('Authoring hierarchy cycle or missing parent');
                seen.add(id);
                id = map.get(id)!.parentId;
            }
        }
    }
    for (const l of a.layers) {
        add(l.id);
        if (l.meshId) {
            if (meshBindings.has(l.meshId))
                throw new RangeError('Duplicate layer mesh');
            meshBindings.add(l.meshId);
        }
        if (typeof l.name !== 'string' ||
            typeof l.visible !== 'boolean' ||
            !['group', 'raster'].includes(l.kind) ||
            !Number.isFinite(l.opacity) ||
            l.opacity < 0 ||
            l.opacity > 1 ||
            l.bounds.length !== 4 ||
            !l.bounds.every(Number.isFinite) ||
            l.bounds[2] < l.bounds[0] ||
            l.bounds[3] < l.bounds[1])
            throw new RangeError('Invalid source layer');
        if (l.parentId !== null && !a.layers.some((p) => p.id === l.parentId && p.kind === 'group'))
            throw new RangeError('Invalid layer group');
        if ((l.textureId && !doc.textures?.some((t) => t.id === l.textureId)) ||
            (l.meshId && !doc.meshes.some((m) => m.id === l.meshId)))
            throw new RangeError('Missing layer resource');
    }
    validateSkeleton(doc);
    validateAppearance(doc);
    validateObjectBlendShapes(doc);
    validateObjectChannelOverrides(doc);
    validateHairPhysics(doc);
    validateMasks(doc);
    validateExpressions(doc);
    validateMotions(doc);
    hierarchy(a.layers);
    hierarchy(a.bones);
    const bound = new Set<string>();
    for (const b of a.bones) {
        add(b.id);
        const p = doc.parameters.find((p) => p.id === b.parameterId);
        if (!p ||
            p.min < b.minAngle ||
            p.max > b.maxAngle ||
            typeof b.name !== 'string' ||
            b.head.length !== 2 ||
            b.tail.length !== 2 ||
            ![...b.head, ...b.tail, b.minAngle, b.maxAngle, b.direction].every((v) => Number.isFinite(Math.fround(v))) ||
            b.minAngle >= b.maxAngle ||
            Math.hypot(b.tail[0] - b.head[0], b.tail[1] - b.head[1]) < 1e-8 ||
            Math.abs(b.direction) !== 1)
            throw new RangeError('Invalid bone');
        for (const id of b.drawableIds) {
            if (bound.has(id) || !doc.meshes.some((m) => m.id === id))
                throw new RangeError('Invalid or duplicate bone binding');
            bound.add(id);
        }
    }
}
export function layerAppearance(doc: EditorDocument, meshId: string): {
    visible: boolean;
    opacity: number;
} {
    let layer = doc.authoring?.layers.find((l) => l.meshId === meshId);
    let visible = true, opacity = 1;
    while (layer) {
        visible &&= layer.visible;
        opacity *= layer.opacity;
        layer = doc.authoring?.layers.find((l) => l.id === layer!.parentId);
    }
    return { visible, opacity };
}
