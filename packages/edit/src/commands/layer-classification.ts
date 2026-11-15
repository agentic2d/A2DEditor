import { resolveLayerTags, layerParts } from '../../../model/src/layer-tags';
import { validateClassification, type LayerClassification } from '../../../model/src/generation';
import type { EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { exact, schema, text } from './schema';
export interface LayerClassifyCommand {
    type: 'layer.classify';
    layer_id: string;
    classification: Partial<LayerClassification>;
}
export const classificationFields = {
    type: { enum: ['PRESET', 'TOGGLE', 'SWITCH', 'preset', 'toggle', 'switch'] },
    role: {
        enum: [...layerParts, 'UNKNOWN', ...layerParts.map((role) => role.toLowerCase()), 'unknown'],
    },
    side: { enum: ['NONE', 'LEFT', 'RIGHT', 'none', 'left', 'right'] },
    parameter: { type: 'string' },
    switch_id: { type: 'integer', minimum: 0 },
};
export function effectiveClassification(d: EditorDocument, id: string): LayerClassification {
    const a = d.authoring;
    const l = a?.layers.find((l) => l.id === id);
    if (!l)
        throw new RangeError(`Layer not found: ${id}`);
    const tags = resolveLayerTags(l.tags ?? []);
    return (a?.generation?.pendingClassifications[id] ??
        l.classificationOverride ?? {
        type: 'PRESET',
        role: tags.tag ?? 'UNKNOWN',
        side: tags.side as LayerClassification['side'],
        parameter: '',
        switch_id: 0,
    });
}
export const layerClassifyCommands = [
    {
        type: 'layer.classify',
        schema: schema({
            type: { const: 'layer.classify' },
            layer_id: { type: 'string', minLength: 1 },
            classification: schema(classificationFields, []),
        }),
        parse(v: Record<string, unknown>): LayerClassifyCommand {
            exact(v, ['type', 'layer_id', 'classification']);
            exact(v.classification, Object.keys(classificationFields));
            if (!Object.keys(v.classification).length)
                throw new RangeError('Provide a classification field');
            const c = { ...v.classification } as Partial<LayerClassification>;
            for (const key of ['type', 'role', 'side'] as const) {
                const value = c[key];
                if (value !== undefined) {
                    if (typeof value !== 'string')
                        throw new RangeError('Classification enum must be text');
                    Object.assign(c, { [key]: value.toUpperCase() });
                }
            }
            validateClassification({
                type: 'PRESET',
                role: 'UNKNOWN',
                side: 'NONE',
                parameter: '',
                switch_id: 0,
                ...c,
            });
            return { type: 'layer.classify', layer_id: text(v.layer_id), classification: { ...c } };
        },
        apply(d: EditorDocument, command: EditCommand): EditorDocument {
            const c = command as LayerClassifyCommand;
            d = structuredClone(d);
            const current = effectiveClassification(d, c.layer_id);
            const next = { ...current, ...c.classification };
            validateClassification(next);
            const a = d.authoring!;
            const l = a.layers.find((l) => l.id === c.layer_id)!;
            const g = a.generation;
            if (g?.generated && g.layerIds.includes(l.id) && !g.referenceLayerIds.includes(l.id)) {
                const frozen = l.classificationOverride ?? {
                    ...effectiveClassification({ ...d, authoring: { ...a, generation: { ...g, pendingClassifications: {} } } }, l.id),
                };
                if (JSON.stringify(frozen) === JSON.stringify(next))
                    delete g.pendingClassifications[l.id];
                else
                    g.pendingClassifications[l.id] = next;
            }
            else
                l.classificationOverride = next;
            return d;
        },
    },
];
