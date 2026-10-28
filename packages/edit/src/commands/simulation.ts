import type { EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { exact, text, number, schema, stringSchema, revisionSchema } from './schema';
export const springSchema = schema({
    id: stringSchema,
    input: stringSchema,
    output: stringSchema,
    stiffness: { type: 'number', minimum: 0.01, maximum: 400 },
    damping: { type: 'number', minimum: 0, maximum: 40 },
    gain: { type: 'number', minimum: -4, maximum: 4 },
});
const authoring = (document: EditorDocument) => document.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
export const simulationCommands = [
    {
        type: 'spring.put',
        schema: schema({ type: { const: 'spring.put' }, spring: springSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'spring']);
            exact(v.spring, ['id', 'input', 'output', 'stiffness', 'damping', 'gain']);
            const s = v.spring;
            return {
                type: 'spring.put',
                spring: {
                    id: text(s.id),
                    input: text(s.input),
                    output: text(s.output),
                    stiffness: number(s.stiffness),
                    damping: number(s.damping),
                    gain: number(s.gain),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'spring.put')
                throw new RangeError('Command mismatch');
            const a = authoring(document);
            return {
                ...document,
                authoring: {
                    ...a,
                    parameterSprings: [
                        ...(a.parameterSprings ?? []).filter((s) => s.id !== command.spring.id),
                        { ...command.spring },
                    ],
                },
            };
        },
    },
    {
        type: 'spring.remove',
        schema: schema({ type: { const: 'spring.remove' }, id: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id']);
            return { type: 'spring.remove', id: text(v.id) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'spring.remove')
                throw new RangeError('Command mismatch');
            const a = authoring(document);
            if (!a.parameterSprings?.some((s) => s.id === command.id))
                throw new RangeError('Unknown spring');
            return {
                ...document,
                authoring: {
                    ...a,
                    parameterSprings: a.parameterSprings.filter((s) => s.id !== command.id),
                },
            };
        },
    },
    {
        type: 'canvas.settings',
        schema: schema({
            type: { const: 'canvas.settings' },
            width: revisionSchema,
            height: revisionSchema,
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'width', 'height']);
            const width = number(v.width), height = number(v.height);
            if (!Number.isInteger(width) ||
                !Number.isInteger(height) ||
                width < 1 ||
                height < 1 ||
                width > 16384 ||
                height > 16384 ||
                width * height > 64 * 1024 * 1024)
                throw new RangeError('Canvas size budget');
            return { type: 'canvas.settings', width, height };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'canvas.settings')
                throw new RangeError('Command mismatch');
            return {
                ...document,
                authoring: {
                    ...authoring(document),
                    canvas: { width: command.width, height: command.height },
                },
            };
        },
    },
];
