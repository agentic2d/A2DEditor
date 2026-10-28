import { COLOR_MODES, ALPHA_MODES, type PartComposite } from '../../../model/src/composite';
import { type EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { exact, number, text, schema, stringSchema, numberSchema, nullableId, rgbSchema, copy, } from './schema';
export const appearanceCommands = [
    {
        type: 'part.forms.remove',
        schema: schema({ type: { const: 'part.forms.remove' }, partId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'partId']);
            return { type: 'part.forms.remove', partId: text(v.partId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'part.forms.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.partForms?.some((p) => p.partId === command.partId))
                    throw new RangeError('Missing part animation');
                return {
                    ...document,
                    authoring: { ...a, partForms: a.partForms.filter((p) => p.partId !== command.partId) },
                };
            }
        },
    },
    {
        type: 'part.forms',
        schema: schema({
            type: { const: 'part.forms' },
            animation: schema({
                partId: stringSchema,
                axes: {
                    type: 'array',
                    maxItems: 4,
                    items: schema({
                        parameterId: stringSchema,
                        keys: { type: 'array', minItems: 1, maxItems: 32, items: numberSchema },
                    }),
                },
                forms: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 256,
                    items: schema({
                        opacity: { type: 'number', minimum: 0, maximum: 1 },
                        multiply: rgbSchema,
                        screen: rgbSchema,
                    }, ['opacity']),
                },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'animation']);
            exact(v.animation, ['partId', 'axes', 'forms']);
            const a = v.animation;
            if (!Array.isArray(a.axes) ||
                a.axes.length > 4 ||
                !Array.isArray(a.forms) ||
                a.forms.length > 256)
                throw new RangeError('Part form budget');
            return {
                type: 'part.forms',
                animation: {
                    partId: text(a.partId),
                    axes: a.axes.map((axis) => {
                        exact(axis, ['parameterId', 'keys']);
                        if (!Array.isArray(axis.keys) || axis.keys.length > 32)
                            throw new RangeError('Axis budget');
                        return { parameterId: text(axis.parameterId), keys: axis.keys.map(number) };
                    }),
                    forms: a.forms.map((f) => {
                        exact(f, ['opacity', 'multiply', 'screen']);
                        const rgb = (v: unknown): readonly [
                            number,
                            number,
                            number
                        ] => {
                            if (!Array.isArray(v) || v.length !== 3)
                                throw new RangeError('Expected RGB');
                            return [number(v[0]), number(v[1]), number(v[2])];
                        };
                        return {
                            opacity: number(f.opacity),
                            ...(f.multiply !== undefined ? { multiply: rgb(f.multiply) } : {}),
                            ...(f.screen !== undefined ? { screen: rgb(f.screen) } : {}),
                        };
                    }),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'part.forms')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a)
                    throw new RangeError('Missing parts');
                return {
                    ...document,
                    authoring: {
                        ...a,
                        partForms: [
                            ...(a.partForms?.filter((p) => p.partId !== command.animation.partId) ?? []),
                            copy(command.animation),
                        ],
                    },
                };
            }
        },
    },
    {
        type: 'mask.remove',
        schema: schema({ type: { const: 'mask.remove' }, meshId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId']);
            return { type: 'mask.remove', meshId: text(v.meshId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mask.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.masks?.some((m) => m.meshId === command.meshId))
                    throw new RangeError('Missing mask');
                return {
                    ...document,
                    authoring: { ...a, masks: a.masks.filter((m) => m.meshId !== command.meshId) },
                };
            }
        },
    },
    {
        type: 'mask.put',
        schema: schema({
            type: { const: 'mask.put' },
            mask: schema({
                meshId: stringSchema,
                maskedBy: { type: 'array', maxItems: 64, items: stringSchema },
                invert: { type: 'boolean' },
                culling: { type: 'boolean' },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'mask']);
            exact(v.mask, ['meshId', 'maskedBy', 'invert', 'culling']);
            const m = v.mask;
            if (!Array.isArray(m.maskedBy) ||
                m.maskedBy.length > 64 ||
                typeof m.invert !== 'boolean' ||
                typeof m.culling !== 'boolean')
                throw new RangeError('Invalid mask');
            return {
                type: 'mask.put',
                mask: {
                    meshId: text(m.meshId),
                    maskedBy: m.maskedBy.map(text),
                    invert: m.invert,
                    culling: m.culling,
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'mask.put')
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
                        masks: [
                            ...(a.masks?.filter((m) => m.meshId !== command.mask.meshId) ?? []),
                            copy(command.mask),
                        ],
                    },
                };
            }
        },
    },
    {
        type: 'appearance.forms.remove',
        schema: schema({ type: { const: 'appearance.forms.remove' }, meshId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId']);
            return { type: 'appearance.forms.remove', meshId: text(v.meshId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'appearance.forms.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.appearanceForms?.some((p) => p.meshId === command.meshId))
                    throw new RangeError('Missing appearance animation');
                return {
                    ...document,
                    authoring: {
                        ...a,
                        appearanceForms: a.appearanceForms.filter((p) => p.meshId !== command.meshId),
                    },
                };
            }
        },
    },
    {
        type: 'appearance.forms',
        schema: schema({
            type: { const: 'appearance.forms' },
            animation: schema({
                meshId: stringSchema,
                axes: {
                    type: 'array',
                    maxItems: 4,
                    items: schema({
                        parameterId: stringSchema,
                        keys: { type: 'array', minItems: 1, maxItems: 32, items: numberSchema },
                    }),
                },
                forms: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 256,
                    items: schema({
                        opacity: { type: 'number', minimum: 0, maximum: 1 },
                        drawOrder: { type: 'number', minimum: -1000000, maximum: 1000000 },
                        multiply: rgbSchema,
                        screen: rgbSchema,
                    }),
                },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'animation']);
            exact(v.animation, ['meshId', 'axes', 'forms']);
            const a = v.animation;
            if (!Array.isArray(a.axes) ||
                a.axes.length > 4 ||
                !Array.isArray(a.forms) ||
                a.forms.length > 256)
                throw new RangeError('Appearance form budget');
            const color = (v: unknown): readonly [
                number,
                number,
                number
            ] => {
                if (!Array.isArray(v) || v.length !== 3)
                    throw new RangeError('Expected RGB');
                return [number(v[0]), number(v[1]), number(v[2])];
            };
            return {
                type: 'appearance.forms',
                animation: {
                    meshId: text(a.meshId),
                    axes: a.axes.map((axis) => {
                        exact(axis, ['parameterId', 'keys']);
                        if (!Array.isArray(axis.keys) || axis.keys.length > 32)
                            throw new RangeError('Axis key budget');
                        return { parameterId: text(axis.parameterId), keys: axis.keys.map(number) };
                    }),
                    forms: a.forms.map((f) => {
                        exact(f, ['opacity', 'drawOrder', 'multiply', 'screen']);
                        return {
                            opacity: number(f.opacity),
                            drawOrder: number(f.drawOrder),
                            multiply: color(f.multiply),
                            screen: color(f.screen),
                        };
                    }),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'appearance.forms')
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
                        appearanceForms: [
                            ...(a.appearanceForms?.filter((p) => p.meshId !== command.animation.meshId) ?? []),
                            copy(command.animation),
                        ],
                    },
                };
            }
        },
    },
    {
        type: 'part.remove',
        schema: schema({ type: { const: 'part.remove' }, partId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'partId']);
            return { type: 'part.remove', partId: text(v.partId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'part.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.parts?.some((p) => p.id === command.partId))
                    throw new RangeError('Missing part');
                return {
                    ...document,
                    authoring: { ...a, parts: a.parts.filter((p) => p.id !== command.partId) },
                };
            }
        },
    },
    {
        type: 'appearance.remove',
        schema: schema({ type: { const: 'appearance.remove' }, meshId: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'meshId']);
            return { type: 'appearance.remove', meshId: text(v.meshId) };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'appearance.remove')
                throw new RangeError('Command type mismatch');
            {
                const a = document.authoring;
                if (!a?.appearances?.some((p) => p.meshId === command.meshId))
                    throw new RangeError('Missing appearance');
                return {
                    ...document,
                    authoring: {
                        ...a,
                        appearances: a.appearances.filter((p) => p.meshId !== command.meshId),
                    },
                };
            }
        },
    },
    {
        type: 'part.put',
        schema: schema({
            type: { const: 'part.put' },
            part: schema({
                id: stringSchema,
                name: stringSchema,
                parentId: nullableId,
                visible: { type: 'boolean' },
                opacity: { type: 'number', minimum: 0, maximum: 1 },
                offscreen: { type: 'boolean' },
                composite: schema({
                    color: { enum: COLOR_MODES },
                    alpha: { enum: ALPHA_MODES },
                    maskedBy: { type: 'array', items: stringSchema, maxItems: 64 },
                    invertMask: { type: 'boolean' },
                }, ['color', 'alpha']),
            }, ['id', 'name', 'parentId', 'visible', 'opacity']),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'part']);
            exact(v.part, ['id', 'name', 'parentId', 'visible', 'opacity', 'offscreen', 'composite']);
            if (v.part.offscreen !== undefined && typeof v.part.offscreen !== 'boolean')
                throw new RangeError('Invalid offscreen');
            const p = v.part;
            if (typeof p.visible !== 'boolean')
                throw new RangeError('Expected visibility');
            return {
                type: 'part.put',
                part: {
                    ...(p.offscreen === undefined ? {} : { offscreen: p.offscreen as boolean }),
                    ...(p.composite === undefined
                        ? {}
                        : { composite: structuredClone(p.composite) as PartComposite }),
                    id: text(p.id),
                    name: text(p.name),
                    parentId: p.parentId === null ? null : text(p.parentId),
                    visible: p.visible,
                    opacity: number(p.opacity),
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'part.put')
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
                        parts: [
                            ...(a.parts?.filter((p) => p.id !== command.part.id) ?? []),
                            copy(command.part),
                        ],
                    },
                };
            }
        },
    },
    {
        type: 'appearance.put',
        schema: schema({
            type: { const: 'appearance.put' },
            appearance: schema({
                meshId: stringSchema,
                partId: nullableId,
                visible: { type: 'boolean' },
                opacity: { type: 'number', minimum: 0, maximum: 1 },
                drawOrder: { type: 'number', minimum: -1000000, maximum: 1000000 },
                multiply: rgbSchema,
                screen: rgbSchema,
                blend: { enum: ['normal', 'additive', 'multiplicative'] },
            }),
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'appearance']);
            exact(v.appearance, [
                'meshId',
                'partId',
                'visible',
                'opacity',
                'drawOrder',
                'multiply',
                'screen',
                'blend',
            ]);
            const a = v.appearance;
            const color = (v: unknown): readonly [
                number,
                number,
                number
            ] => {
                if (!Array.isArray(v) || v.length !== 3)
                    throw new RangeError('Expected RGB');
                return [number(v[0]), number(v[1]), number(v[2])];
            };
            if (typeof a.visible !== 'boolean' ||
                !['normal', 'additive', 'multiplicative'].includes(String(a.blend)))
                throw new RangeError('Invalid appearance');
            return {
                type: 'appearance.put',
                appearance: {
                    meshId: text(a.meshId),
                    partId: a.partId === null ? null : text(a.partId),
                    visible: a.visible,
                    opacity: number(a.opacity),
                    drawOrder: number(a.drawOrder),
                    multiply: color(a.multiply),
                    screen: color(a.screen),
                    blend: a.blend as 'normal' | 'additive' | 'multiplicative',
                },
            };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'appearance.put')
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
                        appearances: [
                            ...(a.appearances?.filter((p) => p.meshId !== command.appearance.meshId) ?? []),
                            copy(command.appearance),
                        ],
                    },
                };
            }
        },
    },
];
