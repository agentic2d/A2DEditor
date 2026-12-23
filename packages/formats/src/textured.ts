import { LEGACY_ARCHIVE_FORMAT, isArchiveFormat } from './external-protocol';
import type { TextureAsset, EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import { runtimeModel, toDocument, sha256, A2D_FEATURES, STATIC_ROTATION_FEATURE, rotationFeatures, } from './a2d';
import { physics3 } from '../../physics/src/p1';
import { encodePng, decodePng } from './png';
import { decodeZip, encodeZip } from './zip';
import { wrapA2D, unwrapA2D } from './envelope';
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true });
function keys(o: unknown, names: string[]): void {
    if (!o ||
        typeof o !== 'object' ||
        Array.isArray(o) ||
        Object.keys(o).sort().join('|') !== names.sort().join('|'))
        throw new RangeError('Unexpected textured schema fields');
}
function boundedJson(bytes: Uint8Array | undefined): unknown {
    if (!bytes || bytes.length > 8 * 1024 * 1024)
        throw new RangeError('Texture JSON budget');
    const text = dec.decode(bytes);
    let depth = 0, quoted = false, escape = false;
    for (const c of text) {
        if (quoted) {
            if (escape)
                escape = false;
            else if (c === '\\')
                escape = true;
            else if (c === '"')
                quoted = false;
        }
        else if (c === '"')
            quoted = true;
        else if (c === '{' || c === '[') {
            if (++depth > 32)
                throw new RangeError('JSON depth');
        }
        else if (c === '}' || c === ']')
            depth--;
    }
    return JSON.parse(text);
}
export function texturePaths(data: Uint8Array) {
    const model = boundedJson(data) as {
        resources?: {
            textures?: {
                path: string;
            }[];
        };
    };
    const entries = model.resources?.textures;
    if (!Array.isArray(entries) || entries.length > 64)
        throw new RangeError('Texture profile');
    return entries.map(({ path }) => {
        if (typeof path !== 'string' || !/[.]png$/i.test(path))
            throw new RangeError('Texture reference');
        return path;
    });
}
export async function exportTextured(doc: EditorDocument): Promise<Uint8Array> {
    validateDocument(doc);
    if (doc.authoring?.warps?.length ||
        doc.authoring?.glues?.length ||
        doc.authoring?.swings?.length ||
        doc.authoring?.parts?.some((p) => p.offscreen))
        throw new RangeError('Use A2DR document-v1 export for advanced deformation');
    const assets = doc.textures ?? [];
    if (!assets.length)
        throw new RangeError('Texture profile requires assets');
    const base = runtimeModel({
        ...doc,
        authoring: undefined,
        textures: undefined,
        meshes: doc.meshes.map((m) => {
            const { textureId: _, uvs: __, ...rest } = m;
            void _;
            void __;
            return rest;
        }),
    });
    const effects = doc.p1Effects;
    const model = {
        ...base,
        ...(effects ? { p1Effects: effects } : {}),
        runtimeSchemaVersion: '1.0-textured',
        meshes: base.meshes.map((m, i) => ({
            ...m,
            ...(doc.meshes[i]!.textureId
                ? { textureId: doc.meshes[i]!.textureId, uvs: Array.from(doc.meshes[i]!.uvs!) }
                : {}),
        })),
        resources: {
            ...base.resources,
            textures: assets.map((t, i) => ({
                id: t.id,
                path: `textures/${i}.png`,
                width: t.width,
                height: t.height,
            })),
            physics: effects?.physics ? 'physics.json' : null,
        },
    };
    const files = new Map<string, Uint8Array>([['model.json', enc.encode(JSON.stringify(model))]]);
    for (let i = 0; i < assets.length; i++) {
        const t = assets[i]!;
        files.set(`textures/${i}.png`, await encodePng(t.width, t.height, t.rgba));
    }
    if (effects?.physics)
        files.set('physics.json', enc.encode(JSON.stringify(physics3(effects.physics.input, effects.physics.output))));
    const inventory = [];
    for (const [path, data] of files)
        inventory.push({ path, bytes: data.length, sha256: await sha256(data) });
    files.set('manifest.json', enc.encode(JSON.stringify({
        format: LEGACY_ARCHIVE_FORMAT,
        kind: 'runtime',
        editable: false,
        version: 1,
        runtimeSchemaVersion: '1.0-textured',
        entry: 'model.json',
        requiredFeatures: [
            ...A2D_FEATURES,
            ...rotationFeatures(doc),
            'texture.rgba8-v1',
            ...(effects?.maskRect ? ['mask.rect-v1'] : []),
            ...(effects?.physics ? ['physics.pendulum-fixture-v1'] : []),
        ],
        files: inventory,
    })));
    return wrapA2D(encodeZip(files), 'A2DR');
}
export async function importTextured(bytes: Uint8Array): Promise<EditorDocument> {
    const e = unwrapA2D(bytes);
    if (e.kind !== 'A2DR')
        throw new RangeError('Runtime envelope required');
    const files = await decodeZip(e.zip);
    const m = boundedJson(files.get('manifest.json')) as {
        format: string;
        kind: string;
        editable: boolean;
        version: number;
        runtimeSchemaVersion: string;
        entry: string;
        requiredFeatures: string[];
        files: {
            path: string;
            bytes: number;
            sha256: string;
        }[];
    };
    keys(m, [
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
        m.runtimeSchemaVersion !== '1.0-textured' ||
        m.entry !== 'model.json' ||
        !Array.isArray(m.requiredFeatures) ||
        m.requiredFeatures.some((f) => ![
            ...A2D_FEATURES,
            STATIC_ROTATION_FEATURE,
            'texture.rgba8-v1',
            'mask.rect-v1',
            'physics.pendulum-fixture-v1',
        ].includes(f)) ||
        !Array.isArray(m.files) ||
        m.files.length < 2 ||
        m.files.length > 66 ||
        files.size !== m.files.length + 1)
        throw new RangeError('Invalid textured manifest');
    const seen = new Set<string>();
    for (const f of m.files) {
        keys(f, ['path', 'bytes', 'sha256']);
        if (seen.has(f.path) ||
            (!['model.json', 'physics.json'].includes(f.path) && !/[.]png$/i.test(f.path)))
            throw new RangeError('Invalid resource closure');
        seen.add(f.path);
        const data = files.get(f.path);
        if (!data || data.length !== f.bytes || (await sha256(data)) !== f.sha256)
            throw new RangeError('Texture package integrity');
    }
    boundedJson(files.get('model.json'));
    const raw = JSON.parse(dec.decode(files.get('model.json')));
    keys(raw, [
        'runtimeSchemaVersion',
        'coordinates',
        'render',
        'parameters',
        'rotations',
        'meshes',
        'resources',
        ...(raw.p1Effects ? ['p1Effects'] : []),
    ]);
    if (raw.runtimeSchemaVersion !== '1.0-textured' ||
        !Array.isArray(raw.meshes) ||
        !Array.isArray(raw.resources?.textures) ||
        raw.resources.textures.length < 1 ||
        raw.resources.textures.length > 64)
        throw new RangeError('Texture profile');
    const textures: TextureAsset[] = [];
    const paths = new Set<string>();
    for (const t of raw.resources.textures) {
        keys(t, ['id', 'path', 'width', 'height']);
        if (typeof t.path !== 'string' ||
            !/[.]png$/i.test(t.path) ||
            paths.has(t.path) ||
            typeof t.id !== 'string')
            throw new RangeError('Texture reference');
        paths.add(t.path);
        const decoded = await decodePng(files.get(t.path)!);
        if (t.width !== decoded.width || t.height !== decoded.height)
            throw new RangeError('Texture dimensions');
        textures.push({ id: t.id, ...decoded });
    }
    if (files.size !== textures.length + 2 + (raw.p1Effects?.physics ? 1 : 0))
        throw new RangeError('Texture resource closure');
    const bindings: ({
        textureId: string;
        uvs: Float32Array;
    } | null)[] = raw.meshes.map((mesh: Record<string, unknown>) => {
        if (mesh.textureId === undefined && mesh.uvs === undefined)
            return null;
        if (typeof mesh.textureId !== 'string' ||
            !textures.some((t) => t.id === mesh.textureId) ||
            !Array.isArray(mesh.uvs) ||
            mesh.uvs.some((v: unknown) => typeof v !== 'number' || !Number.isFinite(v)))
            throw new RangeError('Texture UV');
        return { textureId: mesh.textureId, uvs: Float32Array.from(mesh.uvs) };
    });
    const effects = raw.p1Effects;
    if (!effects?.physics && (raw.resources.physics !== null || files.has('physics.json')))
        throw new RangeError('Unclaimed physics resource');
    if (effects) {
        if (Object.keys(effects).some((k) => !['maskRect', 'physics'].includes(k)))
            throw new RangeError('Unknown P1 effects');
        if (effects.physics) {
            keys(effects.physics, ['input', 'output']);
            const expected = JSON.stringify(physics3(effects.physics.input, effects.physics.output));
            if (dec.decode(files.get('physics.json')) !== expected ||
                raw.resources.physics !== 'physics.json')
                throw new RangeError('Unsupported physics fixture');
        }
    }
    const { p1Effects: ignored, ...plain } = raw;
    void ignored;
    const untextured = raw.meshes.map((mesh: Record<string, unknown>) => {
        const { textureId, uvs, ...rest } = mesh;
        void textureId;
        void uvs;
        return rest;
    });
    const doc = toDocument({
        ...plain,
        runtimeSchemaVersion: '1.0-minimal',
        resources: { ...raw.resources, textures: [], physics: null },
        meshes: untextured,
    });
    if (effects)
        doc.p1Effects = effects;
    doc.textures = textures;
    doc.meshes = doc.meshes.map((mesh, i) => ({ ...mesh, ...(bindings[i] ?? {}) }));
    validateDocument(doc);
    const expectedFeatures = [
        ...A2D_FEATURES,
        ...rotationFeatures(doc),
        'texture.rgba8-v1',
        ...(effects?.maskRect ? ['mask.rect-v1'] : []),
        ...(effects?.physics ? ['physics.pendulum-fixture-v1'] : []),
    ];
    if (JSON.stringify(m.requiredFeatures) !== JSON.stringify(expectedFeatures))
        throw new RangeError('Feature closure mismatch');
    return doc;
}
