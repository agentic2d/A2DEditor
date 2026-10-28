import type { EditCommand, PaintGesture } from './types';
import type { EditorDocument } from '../../../model/src/document';
import { exact, number, text, schema, stringSchema, numberSchema } from './schema';
const f = Math.fround;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const bounded = (value: unknown, low: number, high: number) => {
    const result = f(number(value));
    if (!Number.isFinite(result) || result < low || result > high)
        throw new RangeError('Gesture value out of range');
    return result;
};
export const MAX_GESTURE_PIXEL_VISITS = 16000000;
export const MAX_GESTURE_TEXTURE_PIXELS = 4194304;
function checkGestureWork(width: number, height: number, gestures: PaintGesture[]) {
    if (width * height > MAX_GESTURE_TEXTURE_PIXELS)
        throw new RangeError('Gesture texture pixel budget exceeded');
    let visits = width * height * gestures.length;
    for (const g of gestures) {
        for (let i = 0; i < Math.max(1, g.points.length - 1); i++) {
            const a = g.points[i]!;
            const b = g.points[Math.min(i + 1, g.points.length - 1)]!;
            const left = Math.max(0, Math.floor(f(f(Math.min(a[0], b[0]) - g.radius) - 1)));
            const right = Math.min(width - 1, Math.ceil(f(f(Math.max(a[0], b[0]) + g.radius) + 1)));
            const top = Math.max(0, Math.floor(f(f(Math.min(a[1], b[1]) - g.radius) - 1)));
            const bottom = Math.min(height - 1, Math.ceil(f(f(Math.max(a[1], b[1]) + g.radius) + 1)));
            visits += Math.max(0, right - left + 1) * Math.max(0, bottom - top + 1);
            if (visits > MAX_GESTURE_PIXEL_VISITS)
                throw new RangeError('Gesture pixel visit budget exceeded');
        }
    }
}
export function landGesture(rgba: Uint8Array, width: number, height: number, g: PaintGesture) {
    const coverage = new Uint8Array(width * height);
    const radius = g.radius;
    const core = f(radius * (g.mode === 'pencil' ? 1 : g.hardness));
    const segments = g.points.length === 1
        ? [[g.points[0]!, g.points[0]!]]
        : g.points.slice(1).map((p, i) => [g.points[i]!, p]);
    for (const [a, b] of segments) {
        const [ax, ay] = a!;
        const [bx, by] = b!;
        const dx = f(bx - ax), dy = f(by - ay);
        const length = f(f(dx * dx) + f(dy * dy));
        const left = Math.max(0, Math.floor(f(f(Math.min(ax, bx) - radius) - 1)));
        const right = Math.min(width - 1, Math.ceil(f(f(Math.max(ax, bx) + radius) + 1)));
        const top = Math.max(0, Math.floor(f(f(Math.min(ay, by) - radius) - 1)));
        const bottom = Math.min(height - 1, Math.ceil(f(f(Math.max(ay, by) + radius) + 1)));
        for (let y = top; y <= bottom; y++)
            for (let x = left; x <= right; x++) {
                const px = f(x + 0.5), py = f(y + 0.5);
                const t = length <= f(1e-6) ? 0 : clamp(f(f(f(f(px - ax) * dx) + f(f(py - ay) * dy)) / length));
                const ex = f(px - f(ax + f(t * dx))), ey = f(py - f(ay + f(t * dy)));
                const distanceSq = f(f(ex * ex) + f(ey * ey));
                if (distanceSq >= f(radius * radius))
                    continue;
                const distance = f(Math.sqrt(distanceSq));
                let alpha = 0;
                if (f(radius - core) > 0.5 && distanceSq <= f(core * core))
                    alpha = 1;
                else if (distance < radius) {
                    if (f(radius - core) <= 0.5)
                        alpha = g.mode === 'pencil' ? 1 : Math.min(1, f(f(radius + 0.5) - distance));
                    else {
                        const t = clamp(f(f(distance - core) / f(radius - core)));
                        alpha = f(1 - f(f(t * t) * f(3 - f(2 * t))));
                    }
                }
                const value = Math.trunc(f(f(alpha * 255) + 0.5));
                const at = y * width + x;
                coverage[at] = Math.max(coverage[at]!, value);
            }
    }
    const strength = f(clamp(g.opacity) * f(g.color[3] / 255));
    for (let i = 0; i < coverage.length; i++) {
        const source = f(f(coverage[i]! / 255) * strength);
        if (source <= 0)
            continue;
        const at = i * 4, da = f(rgba[at + 3]! / 255), inverse = f(1 - source);
        if (g.mode === 'eraser') {
            rgba[at + 3] = Math.trunc(f(f(f(da * inverse) * 255) + 0.5));
            continue;
        }
        const back = f(da * inverse), out = f(source + back);
        for (let c = 0; c < 3; c++)
            rgba[at + c] = Math.trunc(f(f(f(g.color[c]! * source) + f(rgba[at + c]! * back)) / out));
        rgba[at + 3] = Math.trunc(f(f(out * 255) + 0.5));
    }
}
export const gestureCommands = [
    {
        type: 'texture.gesture',
        schema: schema({
            type: { const: 'texture.gesture' },
            textureId: stringSchema,
            gestures: {
                type: 'array',
                minItems: 1,
                maxItems: 64,
                items: schema({
                    mode: { enum: ['brush', 'pencil', 'eraser'] },
                    points: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 512,
                        items: { type: 'array', items: numberSchema, minItems: 2, maxItems: 2 },
                    },
                    color: {
                        type: 'array',
                        items: { type: 'integer', minimum: 0, maximum: 255 },
                        minItems: 4,
                        maxItems: 4,
                    },
                    radius: { type: 'number', minimum: 0.5, maximum: 512 },
                    hardness: { type: 'number', minimum: 0, maximum: 1 },
                    opacity: { type: 'number', minimum: 0, maximum: 1 },
                }, ['mode', 'points']),
            },
        }),
        parse(value: Record<string, unknown>): EditCommand {
            exact(value, ['type', 'textureId', 'gestures']);
            if (!Array.isArray(value.gestures) || value.gestures.length < 1 || value.gestures.length > 64)
                throw new RangeError('Expected 1..64 gestures');
            const gestures = value.gestures.map((raw): PaintGesture => {
                if (!raw || typeof raw !== 'object' || Array.isArray(raw))
                    throw new TypeError('Expected gesture');
                const g = raw as Record<string, unknown>;
                exact(g, ['mode', 'points', 'color', 'radius', 'hardness', 'opacity']);
                if (g.mode !== 'brush' && g.mode !== 'pencil' && g.mode !== 'eraser')
                    throw new RangeError('Unknown gesture mode');
                if (!Array.isArray(g.points) || g.points.length < 1 || g.points.length > 512)
                    throw new RangeError('Expected 1..512 points');
                const points = g.points.map((p): [
                    number,
                    number
                ] => {
                    if (!Array.isArray(p) || p.length !== 2)
                        throw new RangeError('Expected point');
                    return [
                        bounded(p[0], -3.4028234663852886e38, 3.4028234663852886e38),
                        bounded(p[1], -3.4028234663852886e38, 3.4028234663852886e38),
                    ];
                });
                const color = g.color ?? [0, 0, 0, 255];
                if (!Array.isArray(color) ||
                    color.length !== 4 ||
                    color.some((c) => !Number.isInteger(c) || c < 0 || c > 255))
                    throw new RangeError('Expected RGBA bytes');
                return {
                    mode: g.mode,
                    points,
                    color: [...color] as PaintGesture['color'],
                    radius: bounded(g.radius ?? 8, 0.5, 512),
                    hardness: bounded(g.hardness ?? 1, 0, 1),
                    opacity: bounded(g.opacity ?? 1, 0, 1),
                };
            });
            return { type: 'texture.gesture', textureId: text(value.textureId), gestures };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.gesture')
                throw new RangeError('Command mismatch');
            const texture = (document.textures ?? []).find((t) => t.id === command.textureId);
            if (!texture)
                throw new RangeError(`Unknown texture: ${command.textureId}`);
            checkGestureWork(texture.width, texture.height, command.gestures);
            const rgba = texture.rgba.slice();
            for (const g of command.gestures)
                landGesture(rgba, texture.width, texture.height, g);
            for (let i = 0; i < rgba.length; i += 4)
                if (rgba[i + 3] === 0)
                    rgba.fill(0, i, i + 4);
            return {
                ...document,
                textures: (document.textures ?? []).map((t) => (t.id === texture.id ? { ...t, rgba } : t)),
            };
        },
    },
];
