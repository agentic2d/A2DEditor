import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
import { exact, number, text, schema, stringSchema, numberSchema } from './schema';
export const paintCommands = [
    {
        type: 'texture.paint',
        schema: schema({
            type: { const: 'texture.paint' },
            textureId: stringSchema,
            strokes: {
                type: 'array',
                minItems: 1,
                maxItems: 64,
                items: schema({
                    x: numberSchema,
                    y: numberSchema,
                    radius: { type: 'number', exclusiveMinimum: 0, maximum: 4096 },
                    color: {
                        type: 'array',
                        items: { type: 'integer', minimum: 0, maximum: 255 },
                        minItems: 4,
                        maxItems: 4,
                    },
                    tolerance: { type: 'integer', minimum: 0, maximum: 255 },
                    opacity: { type: 'number', minimum: 0, maximum: 1 },
                    mode: { enum: ['replace', 'over', 'erase', 'clear', 'bucket'] },
                }, ['x', 'y', 'radius', 'color', 'mode']),
            },
        }),
        parse(value: Record<string, unknown>): EditCommand {
            exact(value, ['type', 'textureId', 'strokes']);
            if (!Array.isArray(value.strokes) || value.strokes.length < 1 || value.strokes.length > 64)
                throw new RangeError('Expected 1..64 paint strokes');
            return {
                type: 'texture.paint',
                textureId: text(value.textureId),
                strokes: value.strokes.map((stroke) => {
                    exact(stroke, ['x', 'y', 'radius', 'color', 'mode', 'tolerance', 'opacity']);
                    const x = number(stroke.x), y = number(stroke.y), radius = number(stroke.radius);
                    if (radius <= 0 ||
                        radius > 4096 ||
                        Math.abs(x) > 16384 ||
                        Math.abs(y) > 16384 ||
                        !Array.isArray(stroke.color) ||
                        stroke.color.length !== 4 ||
                        stroke.color.some((v) => typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 255) ||
                        !['replace', 'over', 'erase', 'clear', 'bucket'].includes(String(stroke.mode)))
                        throw new RangeError('Invalid paint stroke');
                    const mode = stroke.mode;
                    const tolerance = stroke.tolerance === undefined ? 0 : number(stroke.tolerance);
                    const opacity = stroke.opacity === undefined ? 1 : number(stroke.opacity);
                    if (!Number.isInteger(tolerance) ||
                        tolerance < 0 ||
                        tolerance > 255 ||
                        opacity < 0 ||
                        opacity > 1)
                        throw new RangeError('Invalid bucket tolerance or opacity');
                    if (mode !== 'bucket' && (stroke.tolerance !== undefined || stroke.opacity !== undefined))
                        throw new RangeError('Tolerance and opacity are bucket-only');
                    return {
                        ...(mode === 'bucket' ? { tolerance, opacity } : {}),
                        x,
                        y,
                        radius,
                        color: stroke.color as [
                            number,
                            number,
                            number,
                            number
                        ],
                        mode: stroke.mode as 'replace' | 'over' | 'erase' | 'clear' | 'bucket',
                    };
                }),
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.paint')
                throw new RangeError('Command mismatch');
            const texture = document.textures?.find((item) => item.id === command.textureId);
            if (!texture)
                throw new RangeError('Unknown texture');
            const work = command.strokes.reduce((sum, stroke) => {
                if (stroke.mode === 'clear' || stroke.mode === 'bucket')
                    return sum + texture.width * texture.height;
                const width = Math.max(0, Math.min(texture.width, Math.ceil(stroke.x + stroke.radius)) -
                    Math.max(0, Math.floor(stroke.x - stroke.radius)));
                const height = Math.max(0, Math.min(texture.height, Math.ceil(stroke.y + stroke.radius)) -
                    Math.max(0, Math.floor(stroke.y - stroke.radius)));
                return sum + width * height;
            }, 0);
            if (work > 16 * 1024 * 1024)
                throw new RangeError('Paint work budget exceeded');
            const rgba = texture.rgba.slice();
            for (const stroke of command.strokes) {
                if (stroke.mode === 'clear') {
                    rgba.fill(0);
                    continue;
                }
                if (stroke.mode === 'bucket') {
                    const sx = Math.trunc(Math.fround(stroke.x));
                    const sy = Math.trunc(Math.fround(stroke.y));
                    if (sx < 0 || sy < 0 || sx >= texture.width || sy >= texture.height)
                        continue;
                    const seed = sy * texture.width + sx;
                    const target = rgba.slice(seed * 4, seed * 4 + 4);
                    const fill = [...stroke.color];
                    fill[3] = Math.trunc(Math.fround(fill[3]! * Math.fround(stroke.opacity ?? 1)));
                    if (target.every((v, i) => v === fill[i]))
                        continue;
                    const visited = new Uint8Array(texture.width * texture.height);
                    const queue = new Uint32Array(visited.length);
                    let head = 0, tail = 0;
                    const enqueue = (index: number) => {
                        if (!visited[index]) {
                            visited[index] = 1;
                            queue[tail++] = index;
                        }
                    };
                    enqueue(seed);
                    while (head < tail) {
                        const index = queue[head++]!;
                        if (!target.every((v, c) => Math.abs(rgba[index * 4 + c]! - v) <= (stroke.tolerance ?? 0)))
                            continue;
                        rgba.set(fill, index * 4);
                        const x = index % texture.width;
                        if (x > 0)
                            enqueue(index - 1);
                        if (x + 1 < texture.width)
                            enqueue(index + 1);
                        if (index >= texture.width)
                            enqueue(index - texture.width);
                        if (index + texture.width < visited.length)
                            enqueue(index + texture.width);
                    }
                    continue;
                }
                const [r, g, b, alpha] = stroke.color;
                for (let y = Math.max(0, Math.floor(stroke.y - stroke.radius)); y < Math.min(texture.height, Math.ceil(stroke.y + stroke.radius)); y++) {
                    for (let x = Math.max(0, Math.floor(stroke.x - stroke.radius)); x < Math.min(texture.width, Math.ceil(stroke.x + stroke.radius)); x++) {
                        if ((x + 0.5 - stroke.x) ** 2 + (y + 0.5 - stroke.y) ** 2 > stroke.radius ** 2)
                            continue;
                        const at = (y * texture.width + x) * 4;
                        if (stroke.mode === 'replace')
                            rgba.set(stroke.color, at);
                        else if (stroke.mode === 'erase')
                            rgba[at + 3] = Math.round(rgba[at + 3]! * (1 - alpha / 255));
                        else {
                            const src = alpha / 255, dst = rgba[at + 3]! / 255, out = src + dst * (1 - src);
                            if (out > 0) {
                                for (const [channel, color] of [r, g, b].entries())
                                    rgba[at + channel] = Math.round((color * src + rgba[at + channel]! * dst * (1 - src)) / out);
                                rgba[at + 3] = Math.round(out * 255);
                            }
                        }
                    }
                }
            }
            return {
                ...document,
                textures: document.textures!.map((item) => item.id === texture.id ? { ...texture, rgba } : item),
            };
        },
    },
];
