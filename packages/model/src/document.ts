import { validateRigPhysics, type RigPhysics } from './rig-physics';
import { validateViewAssets, type ViewAssets } from './view-assets';
import { validateDeformPaths, type DeformPath } from './deform-path';
import { validateMaterialLibrary, type MaterialLibrary } from './material-library';
import { validateAuthoring, type AuthoringData } from './authoring';
import { createQuadFixture } from './quad';
import type { Grid } from './grid';
export interface RotationInput {
    angleDegrees: number;
    scale: number;
    flipX: boolean;
    flipY: boolean;
    ox: number;
    oy: number;
}
export interface Parameter {
    id: string;
    name?: string;
    kind?: 'normal' | 'blend_shape';
    repeat?: boolean;
    min: number;
    max: number;
    defaultValue: number;
}
export interface RotationNode {
    id: string;
    parentId: string | null;
    angleParameterId: string | null;
    degreesPerUnit: number;
    transform: RotationInput;
}
export interface TextureAsset {
    id: string;
    width: number;
    height: number;
    rgba: Uint8Array;
}
export interface EditableMesh {
    textureId?: string;
    uvs?: Float32Array;
    id: string;
    parentId: string | null;
    grid: Grid;
    forms: readonly Float32Array[];
    indices: Uint16Array;
}
export interface EditorDocument {
    rigPhysics?: RigPhysics;
    viewAssets?: ViewAssets;
    deformPaths?: readonly DeformPath[];
    materialLibrary?: MaterialLibrary;
    authoring?: AuthoringData;
    p1Effects?: import('../../physics/src/p1').P1Effects;
    textures?: readonly TextureAsset[];
    schemaVersion: 1;
    parameters: readonly Parameter[];
    rotations: readonly RotationNode[];
    meshes: readonly EditableMesh[];
}
export function validateDocument(doc: EditorDocument): void {
    validateRigPhysics(doc);
    if (doc.materialLibrary !== undefined)
        validateMaterialLibrary(doc.materialLibrary);
    if (doc.parameters.length > 256 ||
        doc.rotations.length > 256 ||
        doc.meshes.length > 256 ||
        (doc.textures?.length ?? 0) > 64)
        throw new RangeError('Document node budget');
    if (doc.materialLibrary !== undefined)
        validateMaterialLibrary(doc.materialLibrary);
    validateAuthoring(doc);
    validateDeformPaths(doc);
    validateViewAssets(doc);
    if (doc.schemaVersion !== 1)
        throw new RangeError('Unsupported schema');
    const ids = new Set<string>(), parameters = new Map<string, Parameter>();
    const add = (id: string) => {
        if (typeof id !== 'string' || !id || id.length > 256 || ids.has(id))
            throw new RangeError('Duplicate/empty ID');
        ids.add(id);
    };
    for (const p of doc.parameters) {
        add(p.id);
        if (p.kind !== undefined && !['normal', 'blend_shape'].includes(p.kind))
            throw new RangeError('Invalid parameter kind');
        if (p.repeat !== undefined && typeof p.repeat !== 'boolean')
            throw new RangeError('Invalid parameter repeat');
        if (p.kind === 'blend_shape' &&
            (doc.meshes.some((m) => m.grid.axes.some((a) => a.parameterId === p.id)) ||
                doc.rotations.some((r) => r.angleParameterId === p.id) ||
                doc.authoring?.bones.some((b) => b.parameterId === p.id) ||
                doc.authoring?.appearanceForms?.some((f) => f.axes.some((a) => a.parameterId === p.id)) ||
                doc.authoring?.partForms?.some((f) => f.axes.some((a) => a.parameterId === p.id)) ||
                doc.p1Effects?.physics?.input === p.id ||
                doc.p1Effects?.physics?.output === p.id))
            throw new RangeError('Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings');
        if (p.name !== undefined &&
            (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 256))
            throw new RangeError('Invalid parameter name');
        if (![p.min, p.max, p.defaultValue].every((v) => Number.isFinite(Math.fround(v))) ||
            p.min >= p.max ||
            p.defaultValue < p.min ||
            p.defaultValue > p.max)
            throw new RangeError('Invalid parameter range');
        parameters.set(p.id, p);
    }
    const textures = new Map<string, TextureAsset>();
    for (const t of doc.textures ?? []) {
        add(t.id);
        if (!Number.isInteger(t.width) ||
            !Number.isInteger(t.height) ||
            t.width < 1 ||
            t.height < 1 ||
            t.width * t.height > 2048 * 2048 ||
            t.rgba.length !== t.width * t.height * 4)
            throw new RangeError('Invalid texture');
        textures.set(t.id, t);
    }
    if (doc.p1Effects) {
        const r = doc.p1Effects.maskRect;
        if (r &&
            (!Array.isArray(r) ||
                r.length !== 4 ||
                r.some((v) => !Number.isFinite(v)) ||
                r[0] >= r[2] ||
                r[1] >= r[3]))
            throw new RangeError('Invalid P1 rectangular mask');
        const p = doc.p1Effects.physics;
        if (p && (!parameters.has(p.input) || !parameters.has(p.output) || p.input === p.output))
            throw new RangeError('Invalid physics references');
    }
    const rotations = new Map(doc.rotations.map((n) => [n.id, n]));
    for (const n of doc.rotations) {
        add(n.id);
        if (typeof n.transform.flipX !== 'boolean' ||
            typeof n.transform.flipY !== 'boolean' ||
            (n.angleParameterId !== null && !parameters.has(n.angleParameterId)) ||
            (n.angleParameterId === null && n.degreesPerUnit !== 0) ||
            !Number.isFinite(Math.fround(n.degreesPerUnit)) ||
            ![n.transform.angleDegrees, n.transform.scale, n.transform.ox, n.transform.oy].every((v) => Number.isFinite(Math.fround(v))))
            throw new RangeError('Invalid rotation reference/value');
    }
    const checkParent = (id: string | null) => {
        const seen = new Set<string>();
        while (id !== null) {
            if (seen.has(id))
                throw new RangeError('Cyclic parent');
            seen.add(id);
            const p = rotations.get(id);
            if (!p)
                throw new RangeError('Missing parent');
            id = p.parentId;
        }
    };
    for (const n of doc.rotations)
        checkParent(n.id);
    for (const mesh of doc.meshes) {
        add(mesh.id);
        checkParent(mesh.parentId);
        let count = 1;
        const axisIds = new Set<string>();
        for (const axis of mesh.grid.axes) {
            if (!parameters.has(axis.parameterId) || axisIds.has(axis.parameterId) || !axis.keys.length)
                throw new RangeError('Invalid grid axis');
            axisIds.add(axis.parameterId);
            for (let i = 0; i < axis.keys.length; i++)
                if (!Number.isFinite(axis.keys[i]) || (i > 0 && axis.keys[i]! <= axis.keys[i - 1]!))
                    throw new RangeError('Invalid keys');
            count *= axis.keys.length;
        }
        if (count !== mesh.grid.cellCount || count > 1000000 || mesh.forms.length !== count)
            throw new RangeError('Invalid grid size');
        const size = mesh.forms[0]?.length ?? 0;
        if ((size !== 0 && size < 6) ||
            size > 131072 ||
            size % 2 ||
            mesh.forms.some((f) => f.length !== size || f.some((v) => !Number.isFinite(v))))
            throw new RangeError('Invalid forms');
        if (mesh.textureId !== undefined &&
            (!textures.has(mesh.textureId) ||
                !mesh.uvs ||
                mesh.uvs.length !== size ||
                mesh.uvs.some((v) => !Number.isFinite(v))))
            throw new RangeError('Invalid texture reference/UV');
        if (mesh.textureId === undefined && mesh.uvs !== undefined)
            throw new RangeError('UV without texture');
        if ((!mesh.indices.length && size !== 0) ||
            mesh.indices.length > 196608 ||
            mesh.indices.length % 3 ||
            mesh.indices.some((i) => i >= size / 2))
            throw new RangeError('Invalid topology');
    }
}
export function createEditorDocument(): EditorDocument {
    const q = createQuadFixture();
    const doc: EditorDocument = {
        schemaVersion: 1,
        parameters: [
            { id: 'x', min: -1, max: 1, defaultValue: 0 },
            { id: 'y', min: -1, max: 1, defaultValue: 0 },
            { id: 'angle', min: -1, max: 1, defaultValue: 0 },
        ],
        rotations: [
            {
                id: 'root',
                parentId: null,
                angleParameterId: 'angle',
                degreesPerUnit: 90,
                transform: { angleDegrees: 0, scale: 1, flipX: false, flipY: false, ox: 0, oy: 0 },
            },
        ],
        meshes: [{ id: 'quad', parentId: 'root', ...q }],
    };
    validateDocument(doc);
    return doc;
}
