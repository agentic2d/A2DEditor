import { normalizeLayerTags, validateLayerTags } from '../../../model/src/layer-tags';
import type { EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { exact, schema, stringSchema, text } from './schema';
export interface LayerTagCommand {
    type: 'layer.tag';
    layer_ids: string[];
    set?: string[];
    add?: string[];
    remove?: string[];
}
const words = { type: 'array', items: stringSchema };
export const layerTagCommands = [
    {
        type: 'layer.tag',
        schema: schema({
            type: { const: 'layer.tag' },
            layer_ids: {
                type: 'array',
                items: stringSchema,
                minItems: 1,
                maxItems: 128,
                uniqueItems: true,
            },
            set: words,
            add: words,
            remove: words,
        }, ['type', 'layer_ids']),
        parse(v: Record<string, unknown>): LayerTagCommand {
            exact(v, ['type', 'layer_ids', 'set', 'add', 'remove']);
            if (!Array.isArray(v.layer_ids) || v.layer_ids.length < 1 || v.layer_ids.length > 128)
                throw new RangeError('Give 1..128 layer_ids');
            const layer_ids = v.layer_ids.map(text);
            if (new Set(layer_ids).size !== layer_ids.length)
                throw new RangeError('layer_ids repeats a layer');
            const result: LayerTagCommand = { type: 'layer.tag', layer_ids };
            for (const key of ['set', 'add', 'remove'] as const)
                if (v[key] !== undefined)
                    result[key] = normalizeLayerTags(v[key]);
            if (result.set === undefined && !result.add?.length && !result.remove?.length)
                throw new RangeError('Give set, add or remove');
            if (result.set !== undefined && (result.add?.length || result.remove?.length))
                throw new RangeError('Use set or add/remove, not both');
            return result;
        },
        apply(document: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'layer.tag')
                throw new RangeError('Invalid layer tag');
            const next = structuredClone(document);
            for (const id of command.layer_ids) {
                const layer = next.authoring?.layers.find((l) => l.id === id);
                if (!layer)
                    throw new RangeError('Layer not found: ' + id);
                layer.tags = normalizeLayerTags(command.set ?? [
                    ...(layer.tags ?? []).filter((t) => !command.remove?.includes(t)),
                    ...(command.add ?? []),
                ]);
                validateLayerTags(layer.tags);
            }
            return next;
        },
    },
];
