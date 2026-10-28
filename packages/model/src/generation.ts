import { layerParts } from './layer-tags';
export interface LayerClassification {
    type: 'PRESET' | 'TOGGLE' | 'SWITCH';
    role: string;
    side: 'LEFT' | 'RIGHT' | 'NONE';
    parameter: string;
    switch_id: number;
}
export interface PendingGeneration {
    generated: boolean;
    layerIds: string[];
    referenceLayerIds: string[];
    pendingClassifications: Record<string, LayerClassification>;
    refreshLayerIds: string[];
    baseline?: {
        parameters: import('./document').Parameter[];
        appearance: import('./appearance').AppearanceForms[];
    };
}
export function validateClassification(value: LayerClassification): void {
    if (!value ||
        Object.keys(value).sort().join(',') !== 'parameter,role,side,switch_id,type' ||
        !['PRESET', 'TOGGLE', 'SWITCH'].includes(value.type) ||
        ![...layerParts, 'UNKNOWN'].includes(value.role) ||
        !['LEFT', 'RIGHT', 'NONE'].includes(value.side) ||
        typeof value.parameter !== 'string' ||
        !Number.isSafeInteger(value.switch_id) ||
        value.switch_id < 0)
        throw new RangeError('Invalid layer classification');
}
export function validatePendingGeneration(g: PendingGeneration, layers: readonly {
    id: string;
}[]): void {
    if (!g ||
        Object.keys(g)
            .filter((key) => key !== 'baseline')
            .sort()
            .join(',') !==
            'generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds' ||
        typeof g.generated !== 'boolean')
        throw new RangeError('Invalid generation state');
    const ids = new Set(layers.map((l) => l.id));
    for (const list of [g.layerIds, g.referenceLayerIds, g.refreshLayerIds]) {
        if (!Array.isArray(list) ||
            new Set(list).size !== list.length ||
            list.some((id) => !ids.has(id)))
            throw new RangeError('Invalid generation layer IDs');
    }
    if (!g.pendingClassifications ||
        typeof g.pendingClassifications !== 'object' ||
        Array.isArray(g.pendingClassifications))
        throw new RangeError('Invalid pending classifications');
    for (const [id, c] of Object.entries(g.pendingClassifications)) {
        if (!g.generated || !g.layerIds.includes(id) || g.referenceLayerIds.includes(id))
            throw new RangeError('Pending classification requires generated layer');
        validateClassification(c);
    }
    if (g.refreshLayerIds.some((id) => !g.generated || !g.layerIds.includes(id) || g.referenceLayerIds.includes(id)))
        throw new RangeError('Cannot refresh ungenerated layer');
}
