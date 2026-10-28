import { warpInGrid, warpExtrap } from './compiled-warp';
interface InverseWarp {
    cp: Float32Array;
    cols: number;
    rows: number;
    bilinear: boolean;
}
const imul = Math.imul;
function warpApply(cp: Float32Array, cols: number, rows: number, bilinear: boolean, u: number, v: number, out: Float32Array, index: number): void {
    if (!warpInGrid(cp, cols, rows, bilinear, u, v, out, index))
        warpExtrap(cp, cols, rows, u, v, out, index);
}
function invertWarp(warp: InverseWarp, targetX: number, targetY: number, local: Float32Array, coordIndex: number, scratch: Float32Array): void {
    var toleranceSquared = warpInverseToleranceSquared(warp.cp);
    var currentU = local[coordIndex]!;
    var currentV = local[(coordIndex + 1) | 0]!;
    var bestU = currentU;
    var bestV = currentV;
    var bestErrorSquared = 3.4028235e38;
    var inductionVariable = 0;
    if (inductionVariable < 20)
        $l$loop_0: do {
            inductionVariable = (inductionVariable + 1) | 0;
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU, currentV, scratch, 0);
            var residualX = scratch[0]! - targetX;
            var residualY = scratch[1]! - targetY;
            var errorSquared = residualX * residualX + residualY * residualY;
            if (errorSquared < bestErrorSquared) {
                bestErrorSquared = errorSquared;
                bestU = currentU;
                bestV = currentV;
            }
            if (errorSquared <= toleranceSquared) {
                break $l$loop_0;
            }
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU + 1.0e-4, currentV, scratch, 0);
            var dxDu = (scratch[0]! - (residualX + targetX)) / 1.0e-4;
            var dyDu = (scratch[1]! - (residualY + targetY)) / 1.0e-4;
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU, currentV + 1.0e-4, scratch, 0);
            var dxDv = (scratch[0]! - (residualX + targetX)) / 1.0e-4;
            var dyDv = (scratch[1]! - (residualY + targetY)) / 1.0e-4;
            var determinant = dxDu * dyDv - dxDv * dyDu;
            if (Math.abs(determinant) < 1.0e-12) {
                break $l$loop_0;
            }
            var stepU = (-residualX * dyDv + dxDv * residualY) / determinant;
            var stepV = (-residualY * dxDu + dyDu * residualX) / determinant;
            var x = stepU * stepU + stepV * stepV;
            var stepLength = Math.sqrt(x);
            if (stepLength > 0.5) {
                var damping = 0.5 / stepLength;
                stepU = stepU * damping;
                stepV = stepV * damping;
            }
            currentU = currentU + stepU;
            currentV = currentV + stepV;
        } while (inductionVariable < 20);
    local[coordIndex] = bestU;
    local[(coordIndex + 1) | 0] = bestV;
}
function invertWarpUncapped(warp: InverseWarp, targetX: number, targetY: number, local: Float32Array, coordIndex: number, toleranceSquared: number, scratch: Float32Array): void {
    var currentU = local[coordIndex]!;
    var currentV = local[(coordIndex + 1) | 0]!;
    var bestU = currentU;
    var bestV = currentV;
    var bestErrorSquared = 3.4028235e38;
    var inductionVariable = 0;
    if (inductionVariable < 24)
        $l$loop_0: do {
            inductionVariable = (inductionVariable + 1) | 0;
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU, currentV, scratch, 0);
            var residualX = scratch[0]! - targetX;
            var residualY = scratch[1]! - targetY;
            var errorSquared = residualX * residualX + residualY * residualY;
            if (errorSquared < bestErrorSquared) {
                bestErrorSquared = errorSquared;
                bestU = currentU;
                bestV = currentV;
            }
            if (errorSquared <= toleranceSquared) {
                break $l$loop_0;
            }
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU + 1.0e-4, currentV, scratch, 0);
            var dxDu = (scratch[0]! - (residualX + targetX)) / 1.0e-4;
            var dyDu = (scratch[1]! - (residualY + targetY)) / 1.0e-4;
            warpApply(warp.cp, warp.cols, warp.rows, warp.bilinear, currentU, currentV + 1.0e-4, scratch, 0);
            var dxDv = (scratch[0]! - (residualX + targetX)) / 1.0e-4;
            var dyDv = (scratch[1]! - (residualY + targetY)) / 1.0e-4;
            var determinant = dxDu * dyDv - dxDv * dyDu;
            if (Math.abs(determinant) < 1.0e-12) {
                break $l$loop_0;
            }
            currentU = currentU + (-residualX * dyDv + dxDv * residualY) / determinant;
            currentV = currentV + (-residualY * dxDu + dyDu * residualX) / determinant;
        } while (inductionVariable < 24);
    local[coordIndex] = bestU;
    local[(coordIndex + 1) | 0] = bestV;
}
function warpInverseToleranceSquared(cp: Float32Array): number {
    var minX = 3.4028235e38;
    var maxX = -3.4028235e38;
    var minY = 3.4028235e38;
    var maxY = -3.4028235e38;
    var pointCount = (cp.length / 2) | 0;
    var inductionVariable = 0;
    if (inductionVariable < pointCount)
        do {
            var pointIndex = inductionVariable;
            inductionVariable = (inductionVariable + 1) | 0;
            var x = cp[imul(pointIndex, 2)]!;
            var y = cp[(imul(pointIndex, 2) + 1) | 0]!;
            var a = minX;
            minX = Math.min(a, x);
            var a_0 = maxX;
            maxX = Math.max(a_0, x);
            var a_1 = minY;
            minY = Math.min(a_1, y);
            var a_2 = maxY;
            maxY = Math.max(a_2, y);
        } while (inductionVariable < pointCount);
    var tmp0 = maxX - minX;
    var b = maxY - minY;
    var span = Math.max(tmp0, b);
    var a_3 = 1.0e-5 * span;
    var tolerance = Math.max(a_3, 1.0e-6);
    return tolerance * tolerance;
}
export function inverseWarpLocal(cp: Float32Array, cols: number, rows: number, bilinear: boolean, target: readonly [
    number,
    number
], seed: readonly [
    number,
    number
]): {
    local: Float32Array;
    residual: number;
    converged: boolean;
} {
    if (!Number.isInteger(cols) ||
        !Number.isInteger(rows) ||
        cols < 1 ||
        rows < 1 ||
        cp.length !== 2 * (cols + 1) * (rows + 1) ||
        [...cp, ...target, ...seed].some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid inverse input');
    const local = Float32Array.from(seed);
    invertWarp({ cp, cols, rows, bilinear }, Math.fround(target[0]), Math.fround(target[1]), local, 0, new Float32Array(8));
    const world = new Float32Array(2);
    warpApply(cp, cols, rows, bilinear, local[0]!, local[1]!, world, 0);
    const residual = Math.hypot(world[0]! - target[0], world[1]! - target[1]);
    return { local, residual, converged: residual * residual <= warpInverseToleranceSquared(cp) };
}
export function inverseWarpLocalUncapped(cp: Float32Array, cols: number, rows: number, bilinear: boolean, target: readonly [
    number,
    number
], seed: readonly [
    number,
    number
]): {
    local: Float32Array;
    residual: number;
    converged: boolean;
} {
    if (!Number.isInteger(cols) ||
        !Number.isInteger(rows) ||
        cols < 1 ||
        rows < 1 ||
        cp.length !== 2 * (cols + 1) * (rows + 1) ||
        [...cp, ...target, ...seed].some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid inverse input');
    const local = Float32Array.from(seed), tolerance = warpInverseToleranceSquared(cp);
    invertWarpUncapped({ cp, cols, rows, bilinear }, Math.fround(target[0]), Math.fround(target[1]), local, 0, tolerance, new Float32Array(8));
    const world = new Float32Array(2);
    warpApply(cp, cols, rows, bilinear, local[0]!, local[1]!, world, 0);
    const residual = Math.hypot(world[0]! - target[0], world[1]! - target[1]);
    return { local, residual, converged: residual * residual <= tolerance };
}
