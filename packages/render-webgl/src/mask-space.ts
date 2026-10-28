export type MaskSpace = readonly [
    number,
    number,
    number,
    number
];
export const CANVAS_MASK_SPACE: MaskSpace = [-1, -1, 0.5, 0.5];
export const FITTED_MASK_SIZE = 256;
export function fittedMaskSpace(bounds: MaskSpace | undefined): MaskSpace | undefined {
    if (!bounds || !bounds.every(Number.isFinite) || bounds[2] <= 1e-8 || bounds[3] <= 1e-8)
        return undefined;
    const [x, y, width, height] = bounds;
    return [x - width * 0.05, y - height * 0.05, 1 / (width * 1.1), 1 / (height * 1.1)];
}
