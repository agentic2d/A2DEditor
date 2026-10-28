import { LEGACY_ARCHIVE_FORMAT, isArchiveFormat } from './external-protocol';
import { createGrid } from '../../model/src/grid';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import { decodeZip, encodeZip } from './zip';
import { exportTextured, importTextured } from './textured';
import { wrapA2D, unwrapA2D } from './envelope';
export const STATIC_ROTATION_FEATURE = 'rotation.static-v1';
export function rotationFeatures(doc: EditorDocument): string[] {
    return doc.rotations.some((n) => n.angleParameterId === null) ? [STATIC_ROTATION_FEATURE] : [];
}
export const A2D_FEATURES = [
    'mesh.solid-v1',
    'keyforms.dense-absolute-f32-v1',
    'rotation.local-chain-v1',
] as const;
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });
export async function sha256(bytes: Uint8Array): Promise<string> {
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', copy)), (b) => b.toString(16).padStart(2, '0')).join('');
}
type Obj = Record<string, unknown>;
function obj(value: unknown, keys: readonly string[]): Obj {
    if (value === null || typeof value !== 'object' || Array.isArray(value))
        throw new RangeError('Expected object');
    const o = value as Obj;
    if (Object.keys(o).sort().join('|') !== [...keys].sort().join('|'))
        throw new RangeError('Unexpected or missing schema fields');
    return o;
}
function str(value: unknown): string {
    if (typeof value !== 'string' || !value || value.length > 240)
        throw new RangeError('Invalid string');
    return value;
}
function num(value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value))
        throw new RangeError('Invalid number');
    return value;
}
function bool(value: unknown): boolean {
    if (typeof value !== 'boolean')
        throw new RangeError('Invalid boolean');
    return value;
}
function list(value: unknown, limit = 100000): unknown[] {
    if (!Array.isArray(value) || value.length > limit)
        throw new RangeError('Array budget');
    return value;
}
function parent(value: unknown): string | null {
    return value === null ? null : str(value);
}
function json(bytes: Uint8Array): unknown {
    if (bytes.length > 8 * 1024 * 1024)
        throw new RangeError('JSON budget');
    const text = dec.decode(bytes);
    let depth = 0, inString = false, escape = false;
    for (const c of text) {
        if (inString) {
            if (escape)
                escape = false;
            else if (c === '\\')
                escape = true;
            else if (c === '"')
                inString = false;
        }
        else if (c === '"')
            inString = true;
        else if (c === '{' || c === '[') {
            if (++depth > 32)
                throw new RangeError('JSON depth budget');
        }
        else if (c === '}' || c === ']')
            depth--;
    }
    return JSON.parse(text) as unknown;
}
export function runtimeModel(doc: EditorDocument) {
    validateDocument(doc);
    return {
        runtimeSchemaVersion: '1.0-minimal',
        coordinates: {
            space: 'normalized-canvas',
            yAxis: 'up',
            angleUnit: 'degrees',
            float: 'binary32',
        },
        render: { color: [0.2, 0.8, 0.6, 1], blend: 'normal', opacity: 1 },
        parameters: doc.parameters.map((p) => ({
            id: p.id,
            min: p.min,
            max: p.max,
            defaultValue: p.defaultValue,
        })),
        rotations: doc.rotations.map((n) => ({
            id: n.id,
            parentId: n.parentId,
            angleParameterId: n.angleParameterId,
            degreesPerUnit: n.degreesPerUnit,
            transform: {
                angleDegrees: n.transform.angleDegrees,
                scale: n.transform.scale,
                flipX: n.transform.flipX,
                flipY: n.transform.flipY,
                ox: n.transform.ox,
                oy: n.transform.oy,
            },
        })),
        meshes: doc.meshes.map((m) => ({
            id: m.id,
            parentId: m.parentId,
            axes: m.grid.axes.map((a) => ({ parameterId: a.parameterId, keys: Array.from(a.keys) })),
            forms: m.forms.map((f) => Array.from(f)),
            indices: Array.from(m.indices),
        })),
        resources: { textures: [], motions: [], expressions: [], physics: null },
    };
}
export function toDocument(value: unknown): EditorDocument {
    const r = obj(value, [
        'runtimeSchemaVersion',
        'coordinates',
        'render',
        'parameters',
        'rotations',
        'meshes',
        'resources',
    ]);
    if (r.runtimeSchemaVersion !== '1.0-minimal')
        throw new RangeError('Unsupported runtime schema');
    const c = obj(r.coordinates, ['space', 'yAxis', 'angleUnit', 'float']);
    if (c.space !== 'normalized-canvas' ||
        c.yAxis !== 'up' ||
        c.angleUnit !== 'degrees' ||
        c.float !== 'binary32')
        throw new RangeError('Unsupported coordinates');
    const render = obj(r.render, ['color', 'blend', 'opacity']);
    if (JSON.stringify(render.color) !== '[0.2,0.8,0.6,1]' ||
        render.blend !== 'normal' ||
        render.opacity !== 1)
        throw new RangeError('Unsupported rendering feature');
    const resources = obj(r.resources, ['textures', 'motions', 'expressions', 'physics']);
    if (list(resources.textures).length ||
        list(resources.motions).length ||
        list(resources.expressions).length ||
        resources.physics !== null)
        throw new RangeError('Resource capability not implemented');
    const parameters = list(r.parameters, 256).map((v) => {
        const p = obj(v, ['id', 'min', 'max', 'defaultValue']);
        return { id: str(p.id), min: num(p.min), max: num(p.max), defaultValue: num(p.defaultValue) };
    });
    const rotations = list(r.rotations, 256).map((v) => {
        const n = obj(v, ['id', 'parentId', 'angleParameterId', 'degreesPerUnit', 'transform']), t = obj(n.transform, ['angleDegrees', 'scale', 'flipX', 'flipY', 'ox', 'oy']);
        return {
            id: str(n.id),
            parentId: parent(n.parentId),
            angleParameterId: n.angleParameterId === null ? null : str(n.angleParameterId),
            degreesPerUnit: num(n.degreesPerUnit),
            transform: {
                angleDegrees: num(t.angleDegrees),
                scale: num(t.scale),
                flipX: bool(t.flipX),
                flipY: bool(t.flipY),
                ox: num(t.ox),
                oy: num(t.oy),
            },
        };
    });
    let coordinates = 0;
    const meshes = list(r.meshes, 128).map((v) => {
        const m = obj(v, ['id', 'parentId', 'axes', 'forms', 'indices']);
        const axes = list(m.axes, 8).map((v) => {
            const a = obj(v, ['parameterId', 'keys']);
            return { parameterId: str(a.parameterId), keys: list(a.keys, 64).map(num) };
        });
        const forms = list(m.forms, 4096).map((v) => {
            const f = list(v, 131070).map(num);
            coordinates += f.length;
            if (coordinates > 1000000)
                throw new RangeError('Model coordinate budget');
            if (f.some((x) => !Number.isFinite(Math.fround(x))))
                throw new RangeError('Float32 overflow');
            return Float32Array.from(f);
        });
        const indices = list(m.indices, 300000).map(num);
        if (indices.some((i) => !Number.isInteger(i) || i < 0 || i > 65535))
            throw new RangeError('Invalid uint16 index');
        return {
            id: str(m.id),
            parentId: parent(m.parentId),
            grid: createGrid(axes),
            forms,
            indices: Uint16Array.from(indices),
        };
    });
    const doc: EditorDocument = { schemaVersion: 1, parameters, rotations, meshes };
    validateDocument(doc);
    return doc;
}
export async function exportA2d(doc: EditorDocument): Promise<Uint8Array> {
    if (doc.parameters.some((p) => p.kind !== undefined || p.repeat !== undefined))
        throw new RangeError('Parameter kind/repeat metadata require A2DW; runtime export is not supported');
    if (doc.parameters.some((p) => p.name !== undefined))
        throw new RangeError('Parameter names require A2DW; runtime metadata export is not supported');
    if (doc.deformPaths || doc.viewAssets)
        throw new RangeError('Editor paths/view assets require A2DW; refuse lossy runtime export');
    if (doc.authoring)
        throw new RangeError('Authoring runtime baking is not supported; save A2DW instead');
    if (doc.p1Effects && !doc.textures?.length)
        throw new RangeError('P1 effects require textured profile');
    if (doc.textures?.length)
        return exportTextured(doc);
    const model = runtimeModel(doc);
    toDocument(model);
    const payload = enc.encode(JSON.stringify(model)), manifest = {
        format: LEGACY_ARCHIVE_FORMAT,
        kind: 'runtime',
        editable: false,
        version: 1,
        runtimeSchemaVersion: '1.0-minimal',
        entry: 'model.json',
        requiredFeatures: [...A2D_FEATURES, ...rotationFeatures(doc)],
        files: [{ path: 'model.json', bytes: payload.length, sha256: await sha256(payload) }],
    };
    return wrapA2D(encodeZip(new Map([
        ['manifest.json', enc.encode(JSON.stringify(manifest))],
        ['model.json', payload],
    ])), 'A2DR');
}
export async function importA2d(bytes: Uint8Array, signal?: AbortSignal): Promise<EditorDocument> {
    const envelope = unwrapA2D(bytes);
    if (envelope.kind !== 'A2DR')
        throw new RangeError('A2DW loader required');
    const files = await decodeZip(envelope.zip, signal), manifest = files.get('manifest.json');
    if (!manifest)
        throw new RangeError('Missing A2D manifest');
    const peek = json(manifest) as {
        runtimeSchemaVersion?: string;
    };
    if (peek.runtimeSchemaVersion === '1.0-textured')
        return importTextured(bytes);
    const m = obj(json(manifest), [
        'format',
        'kind',
        'editable',
        'version',
        'runtimeSchemaVersion',
        'entry',
        'requiredFeatures',
        'files',
    ]);
    if ((m.format !== 'A2DEditor' && !isArchiveFormat(m.format)) ||
        m.kind !== 'runtime' ||
        m.editable !== false ||
        m.version !== 1 ||
        m.runtimeSchemaVersion !== '1.0-minimal')
        throw new RangeError('Not supported A2D runtime (workspace ZIP is separate)');
    const features = list(m.requiredFeatures, 32).map(str);
    if (features.some((f) => ![...A2D_FEATURES, STATIC_ROTATION_FEATURE].includes(f)))
        throw new RangeError('Unsupported required features');
    const inventory = list(m.files, 128), seen = new Set<string>();
    for (const v of inventory) {
        const item = obj(v, ['path', 'bytes', 'sha256']), path = str(item.path);
        if (path === 'manifest.json' || seen.has(path))
            throw new RangeError('Duplicate/self manifest entry');
        seen.add(path);
        const data = files.get(path);
        if (!data || data.length !== num(item.bytes) || (await sha256(data)) !== str(item.sha256))
            throw new RangeError('A2D size/SHA256 mismatch');
    }
    if (files.size !== seen.size + 1 ||
        m.entry !== 'model.json' ||
        inventory.length !== 1 ||
        !seen.has('model.json'))
        throw new RangeError('Runtime resource closure mismatch');
    signal?.throwIfAborted();
    const doc = toDocument(json(files.get('model.json')!));
    if ([...features].sort().join('|') !== [...A2D_FEATURES, ...rotationFeatures(doc)].sort().join('|'))
        throw new RangeError('Feature closure mismatch');
    return doc;
}
