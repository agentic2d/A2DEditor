import type { PreviewImage } from './preview';
export async function renderPoseSheet(images: PreviewImage[], labels: string[], target: number, maxBytes: number, signal: AbortSignal, columns = Math.ceil(Math.sqrt(images.length))) {
    if (images.length < 1 ||
        images.length > 9 ||
        labels.length !== images.length ||
        !Number.isInteger(columns) ||
        columns < 1 ||
        columns > Math.min(3, images.length))
        throw new RangeError('Invalid pose sheet layout');
    const rows = Math.ceil(images.length / columns);
    const tileWidth = Math.max(...images.map((i) => i.width));
    const tileHeight = Math.max(...images.map((i) => i.height)) + 24;
    const rawWidth = columns * tileWidth, rawHeight = rows * tileHeight;
    const scale = Math.min(1, target / Math.max(rawWidth, rawHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(rawWidth * scale));
    canvas.height = Math.max(1, Math.floor(rawHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx)
        throw new Error('Canvas 2D unavailable');
    ctx.fillStyle = '#18181c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const tiles = [];
    for (let index = 0; index < images.length; index++) {
        signal.throwIfAborted();
        const image = images[index]!;
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image.data}`)).blob());
        try {
            const x = Math.floor((index % columns) * tileWidth * scale);
            const y = Math.floor(Math.floor(index / columns) * tileHeight * scale);
            const width = Math.floor(image.width * scale), height = Math.floor(image.height * scale);
            ctx.drawImage(bitmap, x, y, width, height);
            ctx.fillStyle = 'white';
            ctx.font = `${Math.max(1, Math.floor(12 * scale))}px sans-serif`;
            ctx.fillText(`${index}: ${labels[index]}`, x + 2, y + height + Math.max(1, 16 * scale), Math.max(1, tileWidth * scale - 4));
            tiles.push({
                index,
                label: labels[index],
                parameters: image.parameters,
                imageRect: { x, y, width, height },
            });
        }
        finally {
            bitmap.close();
        }
    }
    signal.throwIfAborted();
    const data = canvas.toDataURL('image/png').split(',')[1]!;
    const bytes = Math.floor((data.length * 3) / 4) - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0);
    if (bytes > maxBytes)
        throw new RangeError(`Pose sheet PNG ${bytes} exceeds max_bytes ${maxBytes}`);
    return {
        image: { ...images[0], parameters: {}, data, width: canvas.width, height: canvas.height },
        sheet: { columns, rows, width: canvas.width, height: canvas.height, bytes, tiles },
    };
}
