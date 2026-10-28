export { readPsdThumbnail, type PsdThumbnail } from './psd-thumbnail';
import { readPsd, initializeCanvas, type Layer } from 'ag-psd';
import { validateDocument, type EditorDocument } from '../../model/src/document';
import type { SourceLayer } from '../../model/src/authoring';
export function importPsd(bytes: Uint8Array): EditorDocument {
    if (bytes.length < 26 || bytes.length > 32 * 1024 * 1024)
        throw new RangeError('PSD byte budget');
    const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (String.fromCharCode(...bytes.slice(0, 4)) !== '8BPS' ||
        header.getUint16(4) !== 1 ||
        header.getUint16(22) !== 8 ||
        header.getUint16(24) !== 3)
        throw new RangeError('Only 8-bit RGB PSD supported');
    const height = header.getUint32(14), width = header.getUint32(18);
    if (!width || !height || width * height > 16777216)
        throw new RangeError('PSD canvas budget');
    let decodedBytes = 0;
    initializeCanvas(() => {
        throw new Error('Unexpected PSD canvas operation');
    }, (width: number, height: number) => {
        if (!Number.isSafeInteger(width * height) ||
            width < 1 ||
            height < 1 ||
            width * height > 1048576 ||
            (decodedBytes += width * height * 4) > 64 * 1024 * 1024)
            throw new RangeError('PSD decoded pixel budget');
        return {
            width,
            height,
            data: new Uint8ClampedArray(width * height * 4),
            colorSpace: 'srgb',
        } as ImageData;
    });
    const psd = readPsd(bytes, {
        useImageData: true,
        skipCompositeImageData: true,
        skipThumbnail: true,
        throwForMissingFeatures: true,
    });
    const layers: SourceLayer[] = [], textures: NonNullable<EditorDocument['textures']>[number][] = [];
    function walk(nodes: Layer[], parentId: string | null) {
        for (const layer of nodes) {
            if (layers.length >= 256)
                throw new RangeError('PSD layer budget');
            if (layer.text ||
                layer.placedLayer ||
                layer.vectorFill ||
                layer.vectorStroke ||
                layer.mask ||
                layer.vectorMask ||
                layer.effects ||
                layer.adjustment ||
                layer.clipping ||
                (layer.blendMode && !['normal', 'pass through'].includes(layer.blendMode)))
                throw new RangeError(`Unsupported PSD compositing: ${layer.name}`);
            if (layer.children && layer.opacity !== undefined && layer.opacity !== 1)
                throw new RangeError('PSD group opacity compositing unsupported');
            const id = `layer-${layers.length}`, bounds = [layer.left ?? 0, layer.top ?? 0, layer.right ?? 0, layer.bottom ?? 0] as const;
            const source: SourceLayer = {
                id,
                name: layer.name ?? id,
                parentId,
                kind: layer.children ? 'group' : 'raster',
                visible: !layer.hidden,
                opacity: layer.opacity ?? 1,
                bounds,
            };
            if (layer.imageData) {
                const image = layer.imageData;
                if (image.width * image.height > 1048576 || textures.length >= 64)
                    throw new RangeError('PSD texture budget');
                const textureId = `texture-${textures.length}`;
                textures.push({
                    id: textureId,
                    width: image.width,
                    height: image.height,
                    rgba: new Uint8Array(image.data),
                });
                source.textureId = textureId;
            }
            layers.push(source);
            if (layer.children)
                walk(layer.children, id);
        }
    }
    walk(psd.children ?? [], null);
    if (!textures.length)
        throw new RangeError('PSD has no raster layers');
    const document: EditorDocument = {
        schemaVersion: 1,
        parameters: [],
        rotations: [],
        meshes: [],
        textures,
        authoring: { canvas: { width, height }, layers, bones: [] },
    };
    validateDocument(document);
    return document;
}
