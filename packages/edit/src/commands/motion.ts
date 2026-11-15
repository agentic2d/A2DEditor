import { importMotion3 } from '../../../formats/src/motion3';
import { sampleMotion } from '../../../eval/src/motion';
import { type EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { exact, number, text, schema, stringSchema, numberSchema, handleSchema, copy, } from './schema';
export const motionCommands = [
    {
        type: 'motion.import',
        schema: schema({
            type: { const: 'motion.import' },
            motionId: stringSchema,
            name: stringSchema,
            data: { type: 'object' },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'motionId', 'name', 'data']);
            return { type: 'motion.put', motion: importMotion3(v.data, text(v.motionId), text(v.name)) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'motion.put')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring ?? {
                    canvas: { width: 512, height: 512 },
                    layers: [],
                    bones: [],
                };
                return {
                    ...document,
                    authoring: {
                        ...a,
                        motions: [
                            ...(a.motions?.filter((m) => m.id !== command.motion.id) ?? []),
                            copy(command.motion),
                        ],
                    },
                };
            }
        },
    },
    {
        type: 'motion.remove',
        schema: schema({ type: { const: 'motion.remove' }, motionId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'motionId']);
            return { type: 'motion.remove', motionId: text(v.motionId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'motion.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.motions?.some((m) => m.id === command.motionId))
                    throw new RangeError('Missing motion');
                return {
                    ...document,
                    authoring: { ...a, motions: a.motions.filter((m) => m.id !== command.motionId) },
                };
            }
        },
    },
    {
        type: 'motion.apply',
        schema: schema({ type: { const: 'motion.apply' }, motionId: stringSchema, time: numberSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'motionId', 'time']);
            return { type: 'motion.apply', motionId: text(v.motionId), time: number(v.time) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'motion.apply')
                throw new RangeError('Command type mismatch');
            {
                const values = sampleMotion(document, command.motionId, command.time);
                return {
                    ...document,
                    parameters: document.parameters.map((p) => ({ ...p, defaultValue: values[p.id]! })),
                };
            }
        },
    },
    {
        type: 'motion.put',
        schema: schema({
            type: { const: 'motion.put' },
            motion: schema({
                fadeIn: { type: 'number', minimum: 0, maximum: 3600 },
                fadeOut: { type: 'number', minimum: 0, maximum: 3600 },
                events: {
                    type: 'array',
                    maxItems: 4096,
                    items: schema({ time: { type: 'number', minimum: 0 }, value: { type: 'string' } }),
                },
                id: stringSchema,
                name: stringSchema,
                fps: { type: 'number', minimum: 1, maximum: 120 },
                duration: { type: 'number', exclusiveMinimum: 0, maximum: 3600 },
                loop: { type: 'boolean' },
                curves: {
                    type: 'array',
                    maxItems: 256,
                    items: schema({
                        fadeIn: { type: 'number', minimum: -1, maximum: 3600 },
                        fadeOut: { type: 'number', minimum: -1, maximum: 3600 },
                        parameterId: stringSchema,
                        keys: {
                            type: 'array',
                            minItems: 1,
                            maxItems: 4096,
                            items: schema({
                                time: { type: 'number', minimum: 0 },
                                value: numberSchema,
                                interpolation: { enum: ['linear', 'stepped', 'inverse-stepped', 'bezier'] },
                                outHandle: handleSchema,
                                inHandle: handleSchema,
                            }),
                        },
                    }, ['parameterId', 'keys']),
                },
            }, ['id', 'name', 'duration', 'loop', 'curves']),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'motion']);
            exact(v.motion, [
                'id',
                'name',
                'duration',
                'loop',
                'curves',
                'events',
                'fadeIn',
                'fadeOut',
                'fps',
            ]);
            const m = v.motion;
            if (typeof m.loop !== 'boolean' || !Array.isArray(m.curves) || m.curves.length > 256)
                throw new RangeError('Invalid motion');
            const handle = (h: unknown): readonly [
                number,
                number
            ] => {
                if (!Array.isArray(h) || h.length !== 2)
                    throw new RangeError('Expected handle');
                return [number(h[0]), number(h[1])];
            };
            let events;
            if (m.events !== undefined) {
                if (!Array.isArray(m.events) || m.events.length > 4096)
                    throw new RangeError('Event budget');
                events = m.events.map((e) => {
                    exact(e, ['time', 'value']);
                    if (typeof e.value !== 'string')
                        throw new RangeError('Invalid event value');
                    return { time: number(e.time), value: e.value };
                });
            }
            return {
                type: 'motion.put',
                motion: {
                    ...(m.fps !== undefined ? { fps: number(m.fps) } : {}),
                    ...(m.fadeIn !== undefined ? { fadeIn: number(m.fadeIn) } : {}),
                    ...(m.fadeOut !== undefined ? { fadeOut: number(m.fadeOut) } : {}),
                    ...(events ? { events } : {}),
                    id: text(m.id),
                    name: text(m.name),
                    duration: number(m.duration),
                    loop: m.loop,
                    curves: m.curves.map((c) => {
                        exact(c, ['parameterId', 'keys', 'fadeIn', 'fadeOut']);
                        if (!Array.isArray(c.keys) || c.keys.length > 4096)
                            throw new RangeError('Key budget');
                        return {
                            ...(c.fadeIn !== undefined ? { fadeIn: number(c.fadeIn) } : {}),
                            ...(c.fadeOut !== undefined ? { fadeOut: number(c.fadeOut) } : {}),
                            parameterId: text(c.parameterId),
                            keys: c.keys.map((k) => {
                                exact(k, ['time', 'value', 'interpolation', 'outHandle', 'inHandle']);
                                if (!['linear', 'stepped', 'inverse-stepped', 'bezier'].includes(String(k.interpolation)))
                                    throw new RangeError('Unknown interpolation');
                                return {
                                    time: number(k.time),
                                    value: number(k.value),
                                    interpolation: k.interpolation as 'linear' | 'stepped' | 'inverse-stepped' | 'bezier',
                                    outHandle: handle(k.outHandle),
                                    inHandle: handle(k.inHandle),
                                };
                            }),
                        };
                    }),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'motion.put')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring ?? {
                    canvas: { width: 512, height: 512 },
                    layers: [],
                    bones: [],
                };
                return {
                    ...document,
                    authoring: {
                        ...a,
                        motions: [
                            ...(a.motions?.filter((m) => m.id !== command.motion.id) ?? []),
                            copy(command.motion),
                        ],
                    },
                };
            }
        },
    },
];
