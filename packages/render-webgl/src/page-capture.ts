import { toPng } from 'html-to-image';
export interface PageImage {
    mimeType: 'image/png';
    data: string;
    width: number;
    height: number;
    scope: 'preview-page';
}
export async function capturePreviewPage(signal: AbortSignal, revision: number): Promise<PageImage> {
    signal.throwIfAborted();
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    signal.throwIfAborted();
    const element = document.querySelector<HTMLElement>('[data-preview-page]');
    if (!element)
        throw new RangeError('Preview page unavailable');
    if (element.dataset.previewRevision !== String(revision))
        throw new RangeError('Preview page not synchronized; retry');
    const width = Math.ceil(element.clientWidth), height = Math.ceil(element.clientHeight);
    if (width < 1 || height < 1 || width * height > 4194304)
        throw new RangeError('Page capture pixel budget');
    await Promise.all(Array.from(element.querySelectorAll('img')).map((image) => image.decode()));
    const url = await toPng(element, {
        pixelRatio: 1,
        width,
        height,
        cacheBust: false,
        skipFonts: true,
        filter: (node) => !(node instanceof HTMLElement && node.hasAttribute('data-private')),
    });
    signal.throwIfAborted();
    if (element.dataset.previewRevision !== String(revision))
        throw new RangeError('Preview page not synchronized; retry');
    if (!url.startsWith('data:image/png;base64,'))
        throw new Error('Page PNG encoding failed');
    return { mimeType: 'image/png', data: url.split(',')[1]!, width, height, scope: 'preview-page' };
}
