import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
import { exact, number, text, schema, stringSchema } from './schema';
export const textureAdjustmentCommands = [
    {
        type: 'texture.adjust',
        schema: schema({
            type: { const: 'texture.adjust' },
            textureId: stringSchema,
            flip: { enum: ['horizontal', 'vertical'] },
            hue: { type: 'number', minimum: -180, maximum: 180 },
            saturation: { type: 'number', minimum: -100, maximum: 100 },
            lightness: { type: 'number', minimum: -100, maximum: 100 },
            contrast: { type: 'number', minimum: -100, maximum: 100 },
        }, ['type', 'textureId']),
        parse(value: Record<string, unknown>): EditCommand {
            exact(value, ['type', 'textureId', 'flip', 'hue', 'saturation', 'lightness', 'contrast']);
            const offset = (key: string, limit: number) => {
                const result = value[key] === undefined ? 0 : Math.fround(number(value[key]));
                if (!Number.isFinite(result) || Math.abs(result) > limit)
                    throw new RangeError(`Invalid ${key}`);
                return result;
            };
            const flip = value.flip;
            if (flip !== undefined && flip !== 'horizontal' && flip !== 'vertical')
                throw new RangeError('Invalid flip');
            const hue = offset('hue', 180), saturation = offset('saturation', 100), lightness = offset('lightness', 100), contrast = offset('contrast', 100);
            if (!flip && !hue && !saturation && !lightness && !contrast)
                throw new RangeError('Give flip or colour adjustment');
            return {
                type: 'texture.adjust',
                textureId: text(value.textureId),
                ...(flip ? { flip } : {}),
                hue,
                saturation,
                lightness,
                contrast,
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'texture.adjust')
                throw new Error('Command mismatch');
            const texture = document.textures?.find((t) => t.id === command.textureId);
            if (!texture)
                throw new RangeError('Texture not found');
            const rgba = new Uint8Array(texture.rgba.length);
            for (let y = 0; y < texture.height; y++)
                for (let x = 0; x < texture.width; x++) {
                    const from = ((command.flip === 'vertical' ? texture.height - 1 - y : y) * texture.width +
                        (command.flip === 'horizontal' ? texture.width - 1 - x : x)) *
                        4;
                    rgba.set(texture.rgba.subarray(from, from + 4), (y * texture.width + x) * 4);
                }
            adjustPixels(rgba, command);
            return {
                ...document,
                textures: document.textures!.map((t) => (t.id === texture.id ? { ...t, rgba } : t)),
            };
        },
    },
];
function adjustPixels(data: Uint8Array, command: Extract<EditCommand, {
    type: 'texture.adjust';
}>) {
    const f = Math.fround;
    const add = (a: number, b: number) => f(a + b);
    const sub = (a: number, b: number) => f(a - b);
    const mul = (a: number, b: number) => f(a * b);
    const div = (a: number, b: number) => f(a / b);
    const wrap = (v: number) => f(add(f(v % 1), 1) % 1);
    const hue = div(f(command.hue ?? 0), 360);
    const saturation = div(f(command.saturation ?? 0), 100);
    const lightness = div(f(command.lightness ?? 0), 100);
    const contrast = f(command.contrast ?? 0);
    const factor = contrast >= 0 ? add(1, div(mul(3, contrast), 100)) : add(1, div(contrast, 100));
    const channel = (p: number, q: number, value: number) => {
        const t = wrap(value);
        if (t < div(1, 6))
            return add(p, mul(mul(sub(q, p), 6), t));
        if (t < 0.5)
            return q;
        if (t < div(2, 3))
            return add(p, mul(mul(sub(q, p), sub(div(2, 3), t)), 6));
        return p;
    };
    for (let offset = 0; offset < data.length; offset += 4) {
        if (data[offset + 3] === 0)
            continue;
        let r = div(data[offset]!, 255), g = div(data[offset + 1]!, 255), b = div(data[offset + 2]!, 255);
        if (hue || saturation || lightness) {
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            let l = div(add(max, min), 2), h = 0, s = 0;
            if (max !== min) {
                const d = sub(max, min);
                s = l > 0.5 ? div(d, sub(sub(2, max), min)) : div(d, add(max, min));
                h = div(max === r
                    ? add(div(sub(g, b), d), g < b ? 6 : 0)
                    : max === g
                        ? add(div(sub(b, r), d), 2)
                        : add(div(sub(r, g), d), 4), 6);
            }
            h = wrap(add(h, hue));
            s = clamp(mul(s, add(1, saturation)));
            l = lightness >= 0 ? add(l, mul(sub(1, l), lightness)) : mul(l, add(1, lightness));
            const q = l < 0.5 ? mul(l, add(1, s)) : sub(add(l, s), mul(l, s));
            const p = sub(mul(2, l), q);
            r = channel(p, q, add(h, div(1, 3)));
            g = channel(p, q, h);
            b = channel(p, q, sub(h, div(1, 3)));
        }
        if (contrast !== 0) {
            r = add(mul(sub(r, 0.5), factor), 0.5);
            g = add(mul(sub(g, 0.5), factor), 0.5);
            b = add(mul(sub(b, 0.5), factor), 0.5);
        }
        data[offset] = Math.trunc(add(mul(clamp(r), 255), 0.5));
        data[offset + 1] = Math.trunc(add(mul(clamp(g), 255), 0.5));
        data[offset + 2] = Math.trunc(add(mul(clamp(b), 255), 0.5));
    }
}
const clamp = (value: number) => Math.min(1, Math.max(0, value));
