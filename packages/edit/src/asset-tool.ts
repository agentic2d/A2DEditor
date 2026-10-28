import { stagePixels, resolvePixels } from './staged-pixels';
import { parseCommand } from './commands/registry';
import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, numberSchema, text } from './commands/schema';
import { decodePng } from '../../formats/src/png';
import { StateConflict } from './workspace';
export const assetTool = {
    name: 'asset',
    description: 'Pixel materials: material import/replace decodes PNG base64 into shared-id metadata and texture; material_create commits staged RGBA as a new material. Folder mode imports bounded browser relative paths into an undoable metadata-only material library (no bytes or image decoding). Web PNG texture asset subset: list metadata; import bounded RGBA8 noninterlaced PNG base64; attach texture with explicit UVs to an existing mesh; remove unreferenced texture. Stage bounded RGBA pixels with mode pixels/action stage, then atomically replace an existing same-size texture with action replace; process-local tokens expire (LRU 8), history stores pixels. Not desktop path/PSD staging/splitting/registration. Import is atomic after async decode with revision recheck.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'list' } }),
                schema({
                    mode: { const: 'material_create' },
                    state: stringSchema,
                    id: stringSchema,
                    name: stringSchema,
                    staging: stringSchema,
                }),
                schema({
                    mode: { const: 'folder' },
                    state: stringSchema,
                    paths: { type: 'array', maxItems: 4096, items: stringSchema },
                }),
                schema({
                    mode: { const: 'pixels' },
                    action: { const: 'stage' },
                    width: numberSchema,
                    height: numberSchema,
                    rgba: {
                        type: 'array',
                        maxItems: 4194304,
                        items: { type: 'integer', minimum: 0, maximum: 255 },
                    },
                }),
                schema({
                    mode: { const: 'pixels' },
                    action: { const: 'replace' },
                    state: stringSchema,
                    texture_id: stringSchema,
                    staging: stringSchema,
                }),
                schema({
                    mode: { enum: ['import_png', 'material'] },
                    action: { enum: ['import', 'replace'] },
                    name: stringSchema,
                    state: stringSchema,
                    id: stringSchema,
                    base64: { type: 'string', minLength: 1, maxLength: 700000 },
                }),
                schema({
                    mode: { const: 'attach' },
                    state: stringSchema,
                    target: stringSchema,
                    texture_id: stringSchema,
                    uvs: { type: 'array', items: numberSchema, minItems: 6, maxItems: 131072 },
                }),
                schema({ mode: { const: 'remove' }, state: stringSchema, id: stringSchema }),
            ],
        },
    }),
};
export async function executeAssetTool(kernel: EditorKernel, args: unknown, signal: AbortSignal) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected asset request');
    const request = args.request, mode = text(request.mode), snapshot = kernel.inspect();
    if (mode === 'material_create') {
        exact(request, ['mode', 'state', 'id', 'name', 'staging']);
        const snapshot = kernel.inspect();
        if (text(request.state) !== snapshot.head)
            throw new StateConflict();
        const id = text(request.id);
        if (snapshot.document.textures?.some((t) => t.id === id))
            throw new RangeError('Texture id already exists');
        const pixels = resolvePixels(text(request.staging));
        return {
            state: kernel.execute(snapshot.revision, [
                parseCommand({ type: 'material.pixel', id, name: text(request.name) }),
                { type: 'texture.put', texture: { id, ...pixels } },
            ]).head,
            id,
        };
    }
    if (mode === 'folder') {
        exact(request, ['mode', 'state', 'paths']);
        if (text(request.state) !== snapshot.head)
            throw new StateConflict();
        if (signal.aborted)
            throw new Error('Aborted');
        return kernel.execute(snapshot.revision, [
            parseCommand({ type: 'material.import', paths: request.paths }),
        ]);
    }
    if (mode === 'pixels') {
        if (request.action === 'stage') {
            exact(request, ['mode', 'action', 'width', 'height', 'rgba']);
            const command = parseCommand({
                type: 'texture.put',
                texture: { id: 'staged', width: request.width, height: request.height, rgba: request.rgba },
            });
            if (command.type !== 'texture.put')
                throw new RangeError('Expected texture');
            const { width, height, rgba } = command.texture;
            if (signal.aborted)
                throw new Error('Aborted');
            const staging = await stagePixels(width, height, rgba);
            if (signal.aborted)
                throw new Error('Aborted');
            return { staging, width, height };
        }
        exact(request, ['mode', 'action', 'state', 'texture_id', 'staging']);
        if (request.action !== 'replace')
            throw new RangeError('Unknown pixel action');
        const state = text(request.state);
        if (state !== snapshot.head)
            throw new StateConflict();
        const id = text(request.texture_id);
        const existing = snapshot.document.textures?.find((t) => t.id === id);
        if (!existing)
            throw new RangeError('Unknown texture');
        const pixels = resolvePixels(text(request.staging));
        if (pixels.width !== existing.width || pixels.height !== existing.height)
            throw new RangeError('Replacement pixel dimensions must match texture');
        if (signal.aborted)
            throw new Error('Aborted');
        return kernel.execute(snapshot.revision, [{ type: 'texture.put', texture: { id, ...pixels } }]);
    }
    if (mode === 'list') {
        exact(request, ['mode']);
        return {
            state: snapshot.head,
            revision: snapshot.revision,
            textures: (snapshot.document.textures ?? []).map(({ id, width, height }) => ({
                id,
                width,
                height,
            })),
        };
    }
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    signal.throwIfAborted();
    if (mode === 'import_png' || mode === 'material') {
        exact(request, [
            'mode',
            'state',
            'id',
            'base64',
            ...(mode === 'material' ? ['action', 'name'] : []),
        ]);
        if (mode === 'material' && !['import', 'replace'].includes(text(request.action)))
            throw new RangeError('Unsupported material action');
        const replacing = mode === 'material' && request.action === 'replace';
        const id = text(request.id), base64 = text(request.base64);
        if (base64.length > 700000 ||
            base64.length % 4 !== 0 ||
            !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64))
            throw new RangeError('Invalid/budgeted PNG base64');
        if (!replacing && snapshot.document.textures?.some((texture) => texture.id === id))
            throw new RangeError('Duplicate texture id');
        if (replacing &&
            (!snapshot.document.materialLibrary?.items.some((i) => i.id === id) ||
                !snapshot.document.textures?.some((t) => t.id === id)))
            throw new RangeError('Unknown pixel material');
        if (replacing && request.name !== undefined)
            throw new RangeError('Replace does not rename');
        const binary = atob(base64);
        const decoded = await decodePng(Uint8Array.from(binary, (character) => character.charCodeAt(0)));
        signal.throwIfAborted();
        const next = kernel.execute(snapshot.revision, [
            ...(mode === 'material' && !replacing
                ? [parseCommand({ type: 'material.pixel', id, name: text(request.name) })]
                : []),
            { type: 'texture.put', texture: { id, ...decoded } },
        ]);
        return {
            state: next.head,
            revision: next.revision,
            id,
            width: decoded.width,
            height: decoded.height,
        };
    }
    if (mode === 'attach') {
        exact(request, ['mode', 'state', 'target', 'texture_id', 'uvs']);
        const target = text(request.target), textureId = text(request.texture_id);
        const mesh = snapshot.document.meshes.find((item) => target === `mesh:${item.id}`);
        if (!mesh || !snapshot.document.textures?.some((item) => item.id === textureId))
            throw new RangeError('Unknown mesh/texture');
        if (!Array.isArray(request.uvs) ||
            request.uvs.length !== mesh.forms[0]!.length ||
            request.uvs.some((v) => typeof v !== 'number' || !Number.isFinite(v)))
            throw new RangeError('Invalid UVs');
        const next = kernel.execute(snapshot.revision, [
            { type: 'mesh.put', mesh: { ...mesh, textureId, uvs: Float32Array.from(request.uvs) } },
        ]);
        return { state: next.head, revision: next.revision, changed: true };
    }
    if (mode === 'remove') {
        exact(request, ['mode', 'state', 'id']);
        const id = text(request.id);
        if (!snapshot.document.textures?.some((texture) => texture.id === id))
            throw new RangeError('Unknown texture');
        const next = kernel.execute(snapshot.revision, [{ type: 'texture.remove', textureId: id }]);
        return { state: next.head, revision: next.revision, changed: true };
    }
    throw new RangeError('Unsupported asset mode');
}
