import { createGrid } from './grid';
import { validateDocument, type EditorDocument } from './document';
export interface GeneratedRig {
    schemaVersion: 1;
    parameters: EditorDocument['parameters'];
    rotations: EditorDocument['rotations'];
    nativeCascade?: NonNullable<EditorDocument['authoring']>['nativeCascade'];
    meshes: {
        id: string;
        parentId: string | null;
        textureId?: string;
        uvs?: number[];
        grid: {
            parameterId: string;
            keys: number[];
        }[];
        forms: number[][];
        indices: number[];
    }[];
}
export interface RegenerationCheckpoint {
    version: 1;
    generation: number;
    baseline: GeneratedRig;
    issues?: {
        kind: string;
        target: string;
        field?: string;
    }[];
}
export function generatedRig(document: EditorDocument): GeneratedRig {
    return structuredClone({
        schemaVersion: 1,
        parameters: document.parameters,
        rotations: document.rotations,
        ...(document.authoring?.nativeCascade
            ? { nativeCascade: document.authoring.nativeCascade }
            : {}),
        meshes: document.meshes.map((mesh) => ({
            id: mesh.id,
            parentId: mesh.parentId,
            ...(mesh.textureId !== undefined ? { textureId: mesh.textureId } : {}),
            ...(mesh.uvs ? { uvs: Array.from(mesh.uvs) } : {}),
            grid: mesh.grid.axes.map((a) => ({ parameterId: a.parameterId, keys: Array.from(a.keys) })),
            forms: mesh.forms.map((f) => Array.from(f)),
            indices: Array.from(mesh.indices),
        })),
    });
}
export function generatedDocument(value: GeneratedRig): EditorDocument {
    if (!value ||
        value.schemaVersion !== 1 ||
        !Array.isArray(value.meshes) ||
        value.meshes.length > 256 ||
        Object.keys(value).some((k) => !['meshes', 'parameters', 'rotations', 'schemaVersion', 'nativeCascade'].includes(k)))
        throw new RangeError('Invalid generated rig');
    const meshes = value.meshes.map((m) => {
        if (!m ||
            Object.keys(m).some((k) => !['id', 'parentId', 'textureId', 'uvs', 'grid', 'forms', 'indices'].includes(k)) ||
            !Array.isArray(m.grid) ||
            m.grid.length > 4 ||
            m.grid.some((a) => !a ||
                Object.keys(a).sort().join() !== 'keys,parameterId' ||
                typeof a.parameterId !== 'string' ||
                !Array.isArray(a.keys) ||
                a.keys.length > 256 ||
                a.keys.some((k) => typeof k !== 'number' || !Number.isFinite(k))) ||
            !Array.isArray(m.indices) ||
            m.indices.length > 393216 ||
            m.indices.some((i) => !Number.isInteger(i) || i < 0 || i > 65535) ||
            !Array.isArray(m.forms) ||
            m.forms.length > 256 ||
            m.forms.some((f) => !Array.isArray(f) ||
                f.length > 131072 ||
                f.some((n) => typeof n !== 'number' || !Number.isFinite(n))) ||
            (m.uvs !== undefined &&
                (!Array.isArray(m.uvs) || m.uvs.some((n) => typeof n !== 'number' || !Number.isFinite(n)))))
            throw new RangeError('Invalid generated mesh');
        return {
            ...m,
            grid: createGrid(m.grid),
            forms: m.forms.map((f) => new Float32Array(f)),
            indices: new Uint16Array(m.indices),
            uvs: m.uvs ? new Float32Array(m.uvs) : undefined,
        };
    });
    const doc: EditorDocument = {
        schemaVersion: 1,
        parameters: structuredClone(value.parameters),
        rotations: structuredClone(value.rotations),
        meshes,
        ...(value.nativeCascade
            ? {
                authoring: {
                    canvas: { width: 1, height: 1 },
                    layers: [],
                    bones: [],
                    nativeCascade: structuredClone(value.nativeCascade),
                },
            }
            : {}),
    };
    const textureIds = [
        ...new Set(doc.meshes.flatMap((m) => (m.textureId === undefined ? [] : [m.textureId]))),
    ];
    validateDocument({
        ...doc,
        textures: textureIds.map((id) => ({ id, width: 1, height: 1, rgba: new Uint8Array(4) })),
    });
    return doc;
}
export function validateRegeneration(value: RegenerationCheckpoint | undefined): void {
    if (value === undefined)
        return;
    if (!value ||
        Object.keys(value).some((k) => !['baseline', 'generation', 'version', 'issues'].includes(k)) ||
        value.version !== 1 ||
        !Number.isSafeInteger(value.generation) ||
        value.generation < 0)
        throw new RangeError('Invalid regeneration checkpoint');
    if (value.issues !== undefined &&
        (!Array.isArray(value.issues) ||
            value.issues.length > 4096 ||
            value.issues.some((i) => !i ||
                ![
                    'CONFLICT',
                    'REMOVED_EDITED',
                    'AUTHORED_DELETED',
                    'REPARENTED',
                    'RETIRED_KEPT',
                    'SAMPLED',
                    'ASSOCIATION_KEPT',
                ].includes(i.kind) ||
                typeof i.target !== 'string' ||
                (i.field !== undefined && typeof i.field !== 'string'))))
        throw new RangeError('Invalid regeneration issues');
    generatedDocument(value.baseline);
}
