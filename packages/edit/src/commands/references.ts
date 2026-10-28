import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
import { exact, schema, stringSchema, text, number, object } from './schema';
export const referenceCommands = [
    {
        type: 'reference.edit',
        schema: schema({
            type: { const: 'reference.edit' },
            action: { enum: ['create', 'update', 'delete', 'order', 'fit'] },
            id: stringSchema,
            index: { type: 'integer', minimum: 0 },
            textureId: stringSchema,
            rect: schema({
                left: { type: 'number' },
                top: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
            }),
            rotation: { type: 'number' },
            flipX: { type: 'boolean' },
            flipY: { type: 'boolean' },
            pins: {
                type: 'array',
                maxItems: 256,
                items: { type: 'object', minProperties: 1, additionalProperties: { type: 'number' } },
            },
            opacity: { type: 'number', minimum: 0, maximum: 1 },
        }, ['type', 'action', 'id']),
        parse(v: Record<string, unknown>): EditCommand {
            const action = text(v.action);
            if (!['create', 'update', 'delete', 'order', 'fit'].includes(action))
                throw new RangeError('Invalid reference action');
            exact(v, [
                'type',
                'action',
                'id',
                ...(action === 'order'
                    ? ['index']
                    : action === 'fit'
                        ? ['rect']
                        : action === 'delete'
                            ? []
                            : ['textureId', 'rect', 'rotation', 'opacity', 'flipX', 'flipY', 'pins']),
            ]);
            const id = text(v.id);
            if (id.length > 256)
                throw new RangeError('Reference id budget');
            const result: Extract<EditCommand, {
                type: 'reference.edit';
            }> = {
                type: 'reference.edit',
                action: action as Extract<EditCommand, {
                    type: 'reference.edit';
                }>['action'],
                id,
            };
            if (action === 'order') {
                result.index = number(v.index);
                if (!Number.isInteger(result.index) || result.index < 0)
                    throw new RangeError('Invalid order index');
            }
            for (const key of ['flipX', 'flipY'] as const) {
                if (v[key] !== undefined) {
                    if (typeof v[key] !== 'boolean')
                        throw new RangeError('Expected boolean');
                    result[key] = v[key];
                }
            }
            if (v.pins !== undefined) {
                if (!Array.isArray(v.pins) || v.pins.length > 256)
                    throw new RangeError('Pin budget');
                result.pins = v.pins.map((p) => {
                    if (!object(p) || !Object.keys(p).length)
                        throw new RangeError('Expected parameter pose');
                    return Object.fromEntries(Object.entries(p).map(([id, value]) => [id, number(value)]));
                });
            }
            if (v.textureId !== undefined)
                result.textureId = text(v.textureId);
            if (v.rect !== undefined) {
                if (!object(v.rect))
                    throw new RangeError('Expected rectangle');
                exact(v.rect, ['left', 'top', 'width', 'height']);
                result.rect = {
                    left: number(v.rect.left),
                    top: number(v.rect.top),
                    width: number(v.rect.width),
                    height: number(v.rect.height),
                };
                if (Object.values(result.rect).some((n) => Math.abs(n) > 1e6) ||
                    result.rect.width <= 0 ||
                    result.rect.height <= 0)
                    throw new RangeError('Invalid reference rectangle');
            }
            if (v.rotation !== undefined) {
                result.rotation = number(v.rotation);
                if (Math.abs(result.rotation) > 360000)
                    throw new RangeError('Rotation budget');
            }
            if (v.opacity !== undefined) {
                result.opacity = number(v.opacity);
                if (result.opacity < 0 || result.opacity > 1)
                    throw new RangeError('Opacity range');
            }
            if (action === 'create' && (!result.textureId || !result.rect))
                throw new RangeError('Creation requires textureId and rect (Web has no source canvas)');
            if (action === 'update' && Object.keys(result).length === 3)
                throw new RangeError('Empty reference update');
            return result;
        },
        apply(doc: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'reference.edit')
                throw new RangeError('Wrong command');
            const refs = [...(doc.viewAssets?.references ?? [])];
            const index = refs.findIndex((r) => r.id === command.id);
            if (command.action === 'create' ? index !== -1 : index === -1)
                throw new RangeError('Reference id missing or already exists');
            if (command.action === 'delete')
                refs.splice(index, 1);
            else if (command.action === 'order') {
                if (command.index! >= refs.length)
                    throw new RangeError('Reference order index');
                refs.splice(command.index!, 0, refs.splice(index, 1)[0]!);
            }
            else {
                const previous = refs[index];
                const textureId = command.textureId ?? previous?.textureId;
                if (!doc.textures?.some((t) => t.id === textureId))
                    throw new RangeError('Unknown registered texture');
                let rect = command.rect ?? previous?.rect;
                if (command.action === 'fit') {
                    const texture = doc.textures!.find((t) => t.id === textureId)!;
                    const target = command.rect ?? { left: -1, top: -1, width: 2, height: 2 };
                    const scale = Math.min(target.width / texture.width, target.height / texture.height);
                    const width = texture.width * scale, height = texture.height * scale;
                    rect = {
                        left: target.left + (target.width - width) / 2,
                        top: target.top + (target.height - height) / 2,
                        width,
                        height,
                    };
                }
                const next = {
                    ...previous,
                    ...(command.flipX !== undefined ? { flipX: command.flipX } : {}),
                    ...(command.flipY !== undefined ? { flipY: command.flipY } : {}),
                    ...(command.pins !== undefined ? { pins: command.pins } : {}),
                    id: command.id,
                    textureId: textureId!,
                    rect: rect!,
                    rotation: command.action === 'fit' ? 0 : (command.rotation ?? previous?.rotation ?? 0),
                    opacity: command.opacity ?? previous?.opacity ?? 0.5,
                };
                if (command.action === 'create')
                    refs.push(next);
                else
                    refs[index] = next;
            }
            return {
                ...doc,
                viewAssets: { references: refs, materials: doc.viewAssets?.materials ?? [] },
            };
        },
    },
];
