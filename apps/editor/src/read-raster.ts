import { tr } from './i18n';
export async function readRaster(file: File, remainingPixels: number) {
    const bitmap = await createImageBitmap(file);
    try {
        const { width, height } = bitmap;
        if (width * height > Math.min(2048 * 2048, remainingPixels)) {
            throw new RangeError(tr('Image pixel budget'));
        }
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d');
        if (!context)
            throw new Error(tr('Cannot read image'));
        context.drawImage(bitmap, 0, 0);
        const rgba = new Uint8Array(context.getImageData(0, 0, width, height).data);
        return { width, height, rgba };
    }
    finally {
        bitmap.close();
    }
}
