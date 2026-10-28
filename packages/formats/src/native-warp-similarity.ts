import type { EditorDocument } from '../../model/src/document';
import type { Warp } from '../../model/src/deformation';
function similarity(warp: Warp) {
    if (!warp.bilinear)
        return null;
    const [x, y, width, height] = warp.bounds;
    let direction: readonly [
        number,
        number
    ] | undefined;
    const forms: {
        angle: number;
        origin: number[];
        scale: number;
    }[] = [];
    const close = (a: number, b: number) => Math.abs(a - b) <= 1e-10 * Math.max(1, Math.abs(a), Math.abs(b));
    for (const f of warp.forms) {
        const a = (f[warp.cols * 2]! - f[0]!) / width;
        const b = (f[warp.cols * 2 + 1]! - f[1]!) / width;
        const scale = Math.hypot(a, b);
        if (scale <= 1e-8)
            return null;
        const unit = [a / scale, b / scale] as const;
        if (direction && (!close(unit[0], direction[0]) || !close(unit[1], direction[1])))
            return null;
        direction = unit;
        const tx = f[0]! - a * x + b * y;
        const ty = f[1]! - b * x - a * y;
        for (let row = 0; row <= warp.rows; row++) {
            for (let col = 0; col <= warp.cols; col++) {
                const px = x + (width * col) / warp.cols, py = y + (height * row) / warp.rows;
                const i = 2 * (row * (warp.cols + 1) + col);
                if (!close(f[i]!, a * px - b * py + tx) || !close(f[i + 1]!, b * px + a * py + ty))
                    return null;
            }
        }
        forms.push({ angle: (Math.atan2(b, a) * 180) / Math.PI, origin: [tx, ty], scale });
    }
    return forms;
}
export function lowerSimilarityWarps(doc: EditorDocument) {
    const warps = doc.authoring?.warps ?? [];
    if (!warps.length ||
        doc.authoring?.swings?.length ||
        doc.authoring?.skins?.length ||
        doc.authoring?.bones?.length)
        return null;
    const result = warps.map((warp) => ({ warp, forms: similarity(warp) }));
    return result.every((entry) => entry.forms !== null) ? result : null;
}
