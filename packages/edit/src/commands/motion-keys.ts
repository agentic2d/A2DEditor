import { editMotionKeys, type MotionKeyEdit, type MotionKeyRef } from '../motion-key-edits';
import { exact, object, text, number, schema, stringSchema, numberSchema } from './schema';
import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
import type { MotionKey } from '../../../model/src/motion';
const interpolation = { enum: ['linear', 'stepped', 'inverse-stepped', 'bezier'] };
const handle = { type: 'array', items: numberSchema, minItems: 2, maxItems: 2 };
const selection = {
    type: 'array',
    minItems: 1,
    maxItems: 4096,
    items: schema({ parameterId: stringSchema, time: numberSchema }),
};
export const motionKeyCommands = [
    {
        type: 'motion.keys',
        schema: schema({
            type: { const: 'motion.keys' },
            motionId: stringSchema,
            edit: {
                oneOf: [
                    schema({ action: { const: 'duration' }, duration: numberSchema }),
                    ...['pose', 'autoKey'].map((action) => schema({
                        action: { const: action },
                        values: { type: 'object', additionalProperties: numberSchema },
                        initialValues: { type: 'object', additionalProperties: numberSchema },
                        time: numberSchema,
                    }, ['action', 'values', 'time'])),
                    schema({
                        action: { const: 'scale' },
                        selection,
                        anchorTime: numberSchema,
                        anchorValue: numberSchema,
                        timeScale: numberSchema,
                        valueScale: numberSchema,
                    }),
                    schema({
                        action: { const: 'paste' },
                        keys: {
                            type: 'array',
                            maxItems: 4096,
                            items: schema({
                                parameterId: stringSchema,
                                key: schema({
                                    time: numberSchema,
                                    value: numberSchema,
                                    interpolation,
                                    outHandle: handle,
                                    inHandle: handle,
                                }),
                            }),
                        },
                        at: numberSchema,
                        valueOffset: numberSchema,
                    }, ['action', 'keys', 'at']),
                    schema({
                        action: { const: 'simplify' },
                        parameterIds: { type: 'array', items: stringSchema },
                        tolerance: { type: 'number', minimum: 0 },
                    }),
                    schema({
                        action: { const: 'set' },
                        parameterId: stringSchema,
                        key: schema({
                            time: numberSchema,
                            value: numberSchema,
                            interpolation,
                            outHandle: handle,
                            inHandle: handle,
                        }),
                    }),
                    schema({
                        action: { const: 'move' },
                        selection,
                        deltaTime: numberSchema,
                        deltaValue: numberSchema,
                        snap: { type: 'number', minimum: 0 },
                    }),
                    schema({ action: { const: 'delete' }, selection }),
                    schema({ action: { const: 'interpolation' }, selection, interpolation }),
                ],
            },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'motionId', 'edit']);
            if (!object(v.edit))
                throw new RangeError('Expected motion key edit');
            const e = v.edit;
            const mode = text(e.action);
            const interp = (value: unknown) => {
                if (!interpolation.enum.includes(value as string))
                    throw new RangeError('Invalid motion interpolation');
                return value as MotionKey['interpolation'];
            };
            let edit: MotionKeyEdit;
            if (mode === 'duration') {
                exact(e, ['action', 'duration']);
                edit = { action: mode, duration: number(e.duration) };
            }
            else if (mode === 'pose' || mode === 'autoKey') {
                exact(e, ['action', 'values', 'initialValues', 'time']);
                const values = (input: unknown): Record<string, number> => {
                    if (!object(input))
                        throw new RangeError('Expected parameter values');
                    return Object.fromEntries(Object.entries(input).map(([id, value]) => [text(id), number(value)]));
                };
                edit = {
                    action: mode,
                    values: values(e.values),
                    ...(e.initialValues === undefined ? {} : { initialValues: values(e.initialValues) }),
                    time: number(e.time),
                };
            }
            else if (mode === 'simplify') {
                exact(e, ['action', 'parameterIds', 'tolerance']);
                if (!Array.isArray(e.parameterIds))
                    throw new RangeError('Expected tracks');
                const tolerance = number(e.tolerance);
                if (tolerance < 0)
                    throw new RangeError('Negative tolerance');
                edit = { action: mode, parameterIds: e.parameterIds.map(text), tolerance };
            }
            else if (mode === 'paste') {
                exact(e, ['action', 'keys', 'at', 'valueOffset']);
                if (!Array.isArray(e.keys) || e.keys.length > 4096)
                    throw new RangeError('Invalid clipboard');
                edit = {
                    action: mode,
                    at: number(e.at),
                    valueOffset: e.valueOffset === undefined ? 0 : number(e.valueOffset),
                    keys: e.keys.map((item) => {
                        exact(item, ['parameterId', 'key']);
                        const parsed = motionKeyCommands[0]!.parse({
                            type: 'motion.keys',
                            motionId: v.motionId,
                            edit: { action: 'set', parameterId: item.parameterId, key: item.key },
                        });
                        if (parsed.type !== 'motion.keys' || parsed.edit.action !== 'set')
                            throw new RangeError('Invalid pasted key');
                        return { parameterId: parsed.edit.parameterId, key: parsed.edit.key };
                    }),
                };
            }
            else if (mode === 'set') {
                exact(e, ['action', 'parameterId', 'key']);
                if (!object(e.key))
                    throw new RangeError('Expected key');
                exact(e.key, ['time', 'value', 'interpolation', 'outHandle', 'inHandle']);
                const pair = (value: unknown): [
                    number,
                    number
                ] => {
                    if (!Array.isArray(value) || value.length !== 2)
                        throw new RangeError('Expected key handle');
                    return [number(value[0]), number(value[1])];
                };
                edit = {
                    action: 'set',
                    parameterId: text(e.parameterId),
                    key: {
                        time: number(e.key.time),
                        value: number(e.key.value),
                        interpolation: interp(e.key.interpolation),
                        outHandle: pair(e.key.outHandle),
                        inHandle: pair(e.key.inHandle),
                    },
                };
            }
            else {
                if (!['move', 'delete', 'interpolation', 'scale'].includes(mode))
                    throw new RangeError('Unknown motion key action');
                exact(e, [
                    'action',
                    'selection',
                    ...(mode === 'move'
                        ? ['deltaTime', 'deltaValue', 'snap']
                        : mode === 'scale'
                            ? ['anchorTime', 'anchorValue', 'timeScale', 'valueScale']
                            : mode === 'interpolation'
                                ? ['interpolation']
                                : []),
                ]);
                if (!Array.isArray(e.selection) || !e.selection.length || e.selection.length > 4096)
                    throw new RangeError('Invalid key selection');
                const refs: MotionKeyRef[] = e.selection.map((r) => {
                    exact(r, ['parameterId', 'time']);
                    return { parameterId: text(r.parameterId), time: number(r.time) };
                });
                if (mode === 'move') {
                    const snap = number(e.snap);
                    if (snap < 0)
                        throw new RangeError('Invalid key snap');
                    edit = {
                        action: 'move',
                        selection: refs,
                        deltaTime: number(e.deltaTime),
                        deltaValue: number(e.deltaValue),
                        snap,
                    };
                }
                else if (mode === 'scale')
                    edit = {
                        action: mode,
                        selection: refs,
                        anchorTime: number(e.anchorTime),
                        anchorValue: number(e.anchorValue),
                        timeScale: number(e.timeScale),
                        valueScale: number(e.valueScale),
                    };
                else if (mode === 'delete')
                    edit = { action: 'delete', selection: refs };
                else
                    edit = {
                        action: 'interpolation',
                        selection: refs,
                        interpolation: interp(e.interpolation),
                    };
            }
            return { type: 'motion.keys', motionId: text(v.motionId), edit };
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'motion.keys')
                throw new RangeError('Command type mismatch');
            const clip = document.authoring?.motions?.find((m) => m.id === command.motionId);
            if (!clip)
                throw new RangeError('Motion not found');
            const ids = command.edit.action === 'duration'
                ? []
                : command.edit.action === 'set'
                    ? [command.edit.parameterId]
                    : command.edit.action === 'pose' || command.edit.action === 'autoKey'
                        ? Object.keys(command.edit.values)
                        : command.edit.action === 'paste'
                            ? command.edit.keys.map((k) => k.parameterId)
                            : command.edit.action === 'simplify'
                                ? command.edit.parameterIds
                                : command.edit.selection.map((r) => r.parameterId);
            if (ids.some((id) => !document.parameters.some((p) => p.id === id)))
                throw new RangeError('Unknown motion parameter');
            let edited = editMotionKeys(clip, command.edit);
            if (command.edit.action === 'move')
                edited = {
                    ...edited,
                    curves: edited.curves.map((curve) => {
                        const parameter = document.parameters.find((p) => p.id === curve.parameterId)!;
                        return {
                            ...curve,
                            keys: curve.keys.map((key) => ({
                                ...key,
                                value: Math.max(parameter.min, Math.min(parameter.max, key.value)),
                            })),
                        };
                    }),
                };
            return {
                ...document,
                authoring: {
                    ...document.authoring!,
                    motions: document.authoring!.motions!.map((m) => (m === clip ? edited : m)),
                },
            };
        },
    },
];
