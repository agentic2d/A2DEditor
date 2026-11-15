import { brushFalloff } from './brush-falloff';
export function sweptBrushWeight(x: number, y: number, from: readonly number[], to: readonly number[], radius: number, hardness: number, shape: string, angle: number, aspect: number, falloff: string, seed: number) {
    const dx = to[0]! - from[0]!, dy = to[1]! - from[1]!, length2 = dx * dx + dy * dy;
    const t = length2 === 0
        ? 0
        : Math.max(0, Math.min(1, ((x - from[0]!) * dx + (y - from[1]!) * dy) / length2));
    let d = Math.hypot(x - from[0]! - t * dx, y - from[1]! - t * dy);
    const cos = Math.cos((angle * Math.PI) / 180), sin = Math.sin((angle * Math.PI) / 180);
    if (shape === 'LINE') {
        const a = -(x - from[0]!) * sin + (y - from[1]!) * cos, b = -(x - to[0]!) * sin + (y - to[1]!) * cos;
        d = a * b <= 0 ? 0 : Math.min(Math.abs(a), Math.abs(b));
    }
    if (shape === 'RECTANGLE') {
        const band = radius * (1 - hardness);
        const core = (cx: number, cy: number) => Math.hypot(Math.max(Math.abs((x - cx) * cos + (y - cy) * sin) - radius * hardness, 0), Math.max(Math.abs(-(x - cx) * sin + (y - cy) * cos) - radius * aspect * hardness, 0));
        d = Math.min(core(from[0]!, from[1]!), core(to[0]!, to[1]!), core((from[0]! + to[0]!) / 2, (from[1]! + to[1]!) / 2));
        return d > band ? 0 : brushFalloff(falloff, 1 - d / band, seed);
    }
    return d > radius
        ? 0
        : brushFalloff(falloff, 1 - Math.max(0, Math.min(1, (d / radius - hardness) / (1 - hardness))), seed);
}
