import type { BezierWarpCommand } from './bezier-warp';
import type { HierarchyOrderCommand } from './hierarchy-order';
import type { MotionKeyEdit } from '../motion-key-edits';
import type { SwingComposeCommand } from './swing-compose';
import type { SwingPresetCommand, SwingBakeCommand, SwingRegenerateCommand } from './swing-author';
import type { RigGenerateCommand } from './rig-generate';
import type { LayerClassifyCommand } from './layer-classification';
import type { LayerTagCommand } from './layer-tags';
import type { RegenerationCommand } from '../regeneration-tool';
import type { NativeGridCommand } from '../native-grid-tool';
import type { MorphCommand } from '../morph-tool';
import type { NativeFormCommand } from '../native-form-tool';
import type { VertexTarget, MeshVertexTarget } from '../multi-vertex';
import type { NativeCascadeCommand, NativeCascadeOverrideCommand, NativeCascadeGeometryCommand, ObjectBlendCommand, ObjectChannelCommand, } from './native-cascade';
import type { ParameterSpring } from '../../../model/src/parameter-spring';
import { type VertexGroupRule } from '../vertex-group';
import type { MotionClip } from '../../../model/src/motion';
import type { MeshMask } from '../../../model/src/masking';
import type { Part, MeshAppearance, AppearanceForms, PartForms, } from '../../../model/src/appearance';
import { type BakeAxis } from '../rig-bake';
import { type SkinEditCommand } from '../skin-edit';
import { type SkeletonCommand } from '../skeleton';
import type { Bone } from '../../../model/src/authoring';
import { type TextureAsset, type EditableMesh, type Parameter, type RotationNode, } from '../../../model/src/document';
export interface PaintGesture {
    mode: 'brush' | 'pencil' | 'eraser';
    points: [
        number,
        number
    ][];
    color: [
        number,
        number,
        number,
        number
    ];
    radius: number;
    hardness: number;
    opacity: number;
}
import type { ExpressionCommand } from './expression';
export type EditCommand = {
    type: 'skeleton.targets.solve';
} | BezierWarpCommand | HierarchyOrderCommand | {
    type: 'skeleton.calibration';
    calibration: import('../../../model/src/skeleton-calibration').SkeletonCalibration | null;
} | {
    type: 'skeleton.enabled';
    enabled: boolean;
} | import('../mesh-objects').MeshObjectCommand | {
    type: 'rig_physics.put';
    physics: import('../../../model/src/rig-physics').RigPhysics;
} | ExpressionCommand | SwingComposeCommand | SwingPresetCommand | SwingBakeCommand | SwingRegenerateCommand | {
    type: 'mesh.sources';
    meshId: string;
    sources: import('../mesh-sources').VertexSource[];
    indices: number[];
} | RigGenerateCommand | LayerClassifyCommand | LayerTagCommand | {
    type: 'path.put';
    path: import('../../../model/src/deform-path').DeformPath;
} | {
    type: 'path.delete';
    id: string;
} | {
    type: 'path.deform';
    id: string;
    parameters: Record<string, number>;
    moved_points: {
        x: number;
        y: number;
    }[];
} | {
    type: 'reference.edit';
    action: 'create' | 'update' | 'delete' | 'order' | 'fit';
    index?: number;
    flipX?: boolean;
    flipY?: boolean;
    pins?: Record<string, number>[];
    id: string;
    textureId?: string;
    rect?: {
        left: number;
        top: number;
        width: number;
        height: number;
    };
    rotation?: number;
    opacity?: number;
} | {
    type: 'material.pixel';
    id: string;
    name: string;
} | {
    type: 'material.import';
    paths: string[];
    parentId?: string | null;
} | {
    type: 'material.edit';
    action: 'folder' | 'rename' | 'move' | 'delete' | 'tags' | 'placement';
    tags?: string[];
    rect?: {
        left: number;
        top: number;
        width: number;
        height: number;
    } | null;
    from?: string;
    ids: string[];
    name?: string;
    parentId?: string | null;
} | {
    type: 'texture.gesture';
    textureId: string;
    gestures: PaintGesture[];
} | {
    type: 'texture.assign';
    meshId: string;
    textureId: string;
} | RegenerationCommand | {
    type: 'vertex.move_across';
    parameters: Readonly<Record<string, number>>;
    vertices: readonly MeshVertexTarget[];
    inverseMode?: 'drag' | 'uncapped';
} | MorphCommand | {
    type: 'vertex.move_many';
    meshId: string;
    parameters: Readonly<Record<string, number>>;
    vertices: readonly VertexTarget[];
    inverseMode?: 'drag' | 'uncapped';
} | ObjectChannelCommand | ObjectBlendCommand | NativeGridCommand | NativeFormCommand | NativeCascadeCommand | NativeCascadeOverrideCommand | NativeCascadeGeometryCommand | {
    type: 'deformation.put';
    kind: 'warp' | 'glue' | 'swing' | 'preset';
    value: Record<string, unknown>;
} | {
    type: 'deformation.remove';
    kind: 'warp' | 'glue' | 'swing' | 'preset';
    id: string;
} | {
    type: 'spring.put';
    spring: ParameterSpring;
} | {
    type: 'spring.remove';
    id: string;
} | {
    type: 'canvas.settings';
    width: number;
    height: number;
} | {
    type: 'texture.adjust';
    textureId: string;
    flip?: 'horizontal' | 'vertical';
    hue: number;
    saturation: number;
    lightness: number;
    contrast: number;
} | {
    type: 'texture.paint';
    textureId: string;
    strokes: readonly {
        x: number;
        y: number;
        radius: number;
        color: readonly [
            number,
            number,
            number,
            number
        ];
        mode: 'replace' | 'over' | 'erase' | 'clear' | 'bucket';
        tolerance?: number;
        opacity?: number;
    }[];
} | {
    type: 'mesh.vertices.duplicate';
    meshId: string;
    vertices: readonly number[];
    seamPolicy?: 'keep-original' | 'keep-welded';
} | {
    type: 'mesh.seam.split';
    glueId: string;
    first: number;
    second: number;
    t?: number;
    weightPolicy?: 'constant' | 'interpolate-authored' | 'exact';
} | {
    type: 'mesh.edge.split';
    seamPolicy?: 'preserve';
    meshId: string;
    a: number;
    b: number;
    t?: number;
} | {
    type: 'mesh.vertices.delete';
    meshId: string;
    vertices: readonly number[];
    seamPolicy?: 'drop-pairs';
    emptyGluePolicy?: 'reject' | 'remove' | 'cascade';
} | {
    type: 'mesh.vertices.merge';
    meshId: string;
    vertices: readonly number[];
    target: 'first' | 'last' | 'center';
    skinPolicy?: 'identical' | 'average_linear' | 'average_joint_pair';
    seamPolicy?: 'remap';
} | {
    type: 'mesh.reindex';
    meshId: string;
    order: readonly number[];
} | {
    type: 'parameter.rename';
    parameterId: string;
    name: string;
} | {
    type: 'parameter.remove';
    parameterId: string;
    bindingPolicy: 'reject' | 'bake_default';
} | {
    type: 'vertex_group.rule';
    rule: VertexGroupRule;
} | {
    type: 'vertex_group.remove';
    meshId: string;
    name: string;
} | {
    type: 'motion.put';
    motion: MotionClip;
} | {
    type: 'motion.keys';
    motionId: string;
    edit: MotionKeyEdit;
} | {
    type: 'motion.remove';
    motionId: string;
} | {
    type: 'motion.apply';
    motionId: string;
    time: number;
} | {
    type: 'part.forms';
    animation: PartForms;
} | {
    type: 'part.forms.remove';
    partId: string;
} | {
    type: 'mask.put';
    mask: MeshMask;
} | {
    type: 'mask.remove';
    meshId: string;
} | {
    type: 'appearance.forms';
    animation: AppearanceForms;
} | {
    type: 'appearance.forms.remove';
    meshId: string;
} | {
    type: 'part.put';
    part: Part;
} | {
    type: 'part.remove';
    partId: string;
} | {
    type: 'appearance.put';
    appearance: MeshAppearance;
} | {
    type: 'appearance.remove';
    meshId: string;
} | SkeletonCommand | SkinEditCommand | {
    type: 'rig.bake';
    meshIds: readonly string[];
    axes: readonly BakeAxis[];
} | {
    type: 'layer.update';
    layerId: string;
    name?: string;
    visible?: boolean;
    opacity?: number;
} | {
    type: 'layer.unbind';
    layerId: string;
} | {
    type: 'bone.put';
    bone: Bone;
} | {
    type: 'bone.remove';
    boneId: string;
} | {
    type: 'artmesh.create';
    meshId: string;
    layerId: string;
} | {
    type: 'vertex.move';
    inverseMode?: 'drag' | 'uncapped';
    meshId: string;
    vertex: number;
    parameters: Readonly<Record<string, number>>;
    target: readonly [
        number,
        number
    ];
} | {
    type: 'parameter.default';
    parameterId: string;
    value: number;
} | {
    type: 'texture.put';
    texture: TextureAsset;
} | {
    type: 'texture.remove';
    textureId: string;
} | {
    type: 'mesh.put';
    mesh: EditableMesh;
} | {
    type: 'parameter.put';
    parameter: Parameter;
} | {
    type: 'rotation.put';
    rotation: RotationNode;
} | {
    type: 'node.remove';
    nodeId: string;
} | {
    type: 'mesh.reparent';
    meshId: string;
    parentId: string | null;
} | {
    type: 'mesh.form';
    meshId: string;
    form: number;
    positions: readonly number[];
};
