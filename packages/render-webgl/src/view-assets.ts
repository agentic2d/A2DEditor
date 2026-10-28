import type { EditorDocument } from '../../model/src/document';
import type { AnnotationLabels } from './annotation-labels';
import type { PreviewFrame } from './preview';
export interface ViewAssetOptions {
    reference?: {
        id: string | string[];
        mode: 'under' | 'over' | 'difference';
        opacity?: number;
    };
    outlineMaterialIds?: readonly string[];
}
export function paintViewAssets(context: CanvasRenderingContext2D, doc: EditorDocument, frame: Exclude<PreviewFrame, {
    mode: 'focus_layers';
}> | undefined, options: ViewAssetOptions, labels: AnnotationLabels, phase: 'under' | 'over', pose: Readonly<Record<string, number>> = {}) {
    const f = frame ?? { left: -1, top: -1, width: 2, height: 2 };
    const sx = context.canvas.width / f.width, sy = context.canvas.height / f.height;
    const reference = options.reference;
    if (reference &&
        ((phase === 'under' && reference.mode === 'under') ||
            (phase === 'over' && reference.mode !== 'under'))) {
        const ids = Array.isArray(reference.id) ? reference.id : [reference.id];
        const selected = doc.viewAssets?.references.filter((a) => ids.includes(a.id)) ?? [];
        if (selected.length !== ids.length)
            throw new RangeError('Unknown reference raster');
        for (const a of selected) {
            if (a.pins?.length &&
                !a.pins.some((p) => Object.entries(p).every(([id, v]) => Math.abs((pose[id] ?? doc.parameters.find((q) => q.id === id)?.defaultValue ?? 0) - v) < 1e-6)))
                continue;
            const t = doc.textures!.find((t) => t.id === a.textureId)!;
            const raster = document.createElement('canvas');
            raster.width = t.width;
            raster.height = t.height;
            raster
                .getContext('2d')!
                .putImageData(new ImageData(new Uint8ClampedArray(t.rgba), t.width, t.height), 0, 0);
            const r = a.rect;
            context.save();
            context.globalAlpha = reference.opacity ?? a.opacity;
            if (reference.mode === 'difference')
                context.globalCompositeOperation = 'difference';
            context.translate((r.left + r.width / 2 - f.left) * sx, (r.top + r.height / 2 - f.top) * sy);
            context.rotate((a.rotation * Math.PI) / 180);
            context.scale(a.flipX ? -1 : 1, a.flipY ? -1 : 1);
            context.drawImage(raster, (-r.width * sx) / 2, (-r.height * sy) / 2, r.width * sx, r.height * sy);
            context.restore();
        }
    }
    if (phase !== 'over')
        return;
    for (const id of options.outlineMaterialIds ?? []) {
        const a = doc.viewAssets?.materials.find((a) => a.id === id);
        if (!a)
            throw new RangeError('Unknown material raster');
        const t = doc.textures!.find((t) => t.id === a.textureId)!;
        const r = a.rect;
        const x0 = Math.max(0, Math.floor((r.left - f.left) * sx)), y0 = Math.max(0, Math.floor((r.top - f.top) * sy));
        const x1 = Math.min(context.canvas.width, Math.ceil((r.left + r.width - f.left) * sx));
        const y1 = Math.min(context.canvas.height, Math.ceil((r.top + r.height - f.top) * sy));
        const inside = (x: number, y: number) => {
            const u = Math.floor((((x + 0.5) / sx + f.left - r.left) / r.width) * t.width);
            const v = Math.floor((((y + 0.5) / sy + f.top - r.top) / r.height) * t.height);
            return (u >= 0 && v >= 0 && u < t.width && v < t.height && t.rgba[(v * t.width + u) * 4 + 3]! > 0);
        };
        context.fillStyle = '#00d6e8';
        for (let y = y0; y < y1; y++)
            for (let x = x0; x < x1; x++)
                if (inside(x, y) &&
                    (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)))
                    context.fillRect(x, y, 1, 1);
        labels.draw(id, x0 + 2, y0 - 3, '#00d6e8');
    }
}
