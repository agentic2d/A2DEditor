import { buildRotationWorld, type DeformerWorld } from '../../eval/src/deformer-cascade';
type Point = readonly [
    number,
    number
];
type Projection = (x: number, y: number) => Point;
export function rotationGuideFrame(origin: Point, parent?: DeformerWorld, projectWorld: Projection = (x, y) => [x, y]) {
    const frame = buildRotationWorld({
        type: 'rotation',
        id: 'guide',
        parentId: null,
        transform: {
            ox: origin[0],
            oy: origin[1],
            scale: 1,
            angleDegrees: 0,
            flipX: false,
            flipY: false,
        },
    }, parent);
    function project(u: number, v: number) {
        const [x, y] = frame.apply(u, v);
        return projectWorld(x, -y);
    }
    const pivot = project(0, 0);
    const x = project(0, -1);
    const y = project(1, 0);
    const xx = x[0] - pivot[0], xy = x[1] - pivot[1], yx = y[0] - pivot[0], yy = y[1] - pivot[1];
    const determinant = xx * yy - xy * yx;
    function toScreen(point: Point): Point {
        const dx = point[0] - origin[0], dy = point[1] - origin[1];
        return [pivot[0] + xx * dx + yx * dy, pivot[1] + xy * dx + yy * dy];
    }
    function toLocal(point: Point): Point {
        if (Math.abs(determinant) <= 1e-8)
            return origin;
        const dx = point[0] - pivot[0], dy = point[1] - pivot[1];
        return [
            origin[0] + (dx * yy - dy * yx) / determinant,
            origin[1] + (dy * xx - dx * xy) / determinant,
        ];
    }
    return { pivot, toScreen, toLocal };
}
export const defaultHandleLength = 0.25;
export type RotationDragMode = 'rotate' | 'snap' | 'scale';
export function snappedHeading(origin: Point, tip: Point) {
    const f = Math.fround;
    const dx = f(f(tip[0]) - f(origin[0]));
    const dy = f(f(tip[1]) - f(origin[1]));
    const step = f(f(Math.PI) / 12);
    const units = f(f(Math.atan2(dy, dx)) / step);
    const lower = Math.floor(units);
    const nearest = units - lower === 0.5 ? lower + Math.abs(lower % 2) : Math.round(units);
    return nearest * 15;
}
export function rotationHandlePatch(origin: Point, tip: Point, base: number, current: number, handleLength: number, mode: RotationDragMode) {
    if (mode === 'scale') {
        const length = Math.hypot(tip[0] - origin[0], tip[1] - origin[1]);
        return { scale: Math.max(1e-4, length) / handleLength };
    }
    return { angleDegrees: rotationAngle(origin, tip, base, current, mode === 'snap') };
}
export function rotationTip(origin: Point, degrees: number, length: number): Point {
    const angle = (degrees * Math.PI) / 180;
    return [origin[0] + Math.cos(angle) * length, origin[1] + Math.sin(angle) * length];
}
export function rotationAngle(origin: Point, tip: Point, base: number, current: number, snap = false) {
    const dx = tip[0] - origin[0], dy = tip[1] - origin[1];
    if (Math.hypot(dx, dy) < 1e-8)
        throw new RangeError('Collapsed rotation axis');
    const raw = (snap ? snappedHeading(origin, tip) : (Math.atan2(dy, dx) * 180) / Math.PI) - base;
    return raw + 360 * Math.round((current - raw) / 360);
}
