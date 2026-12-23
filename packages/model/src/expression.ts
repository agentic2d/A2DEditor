import type { EditorDocument } from './document';
export interface Expression {
    id: string;
    name: string;
    fadeIn: number;
    fadeOut: number;
    parameters: readonly {
        parameterId: string;
        value: number;
        blend: 'Add' | 'Multiply' | 'Overwrite';
    }[];
}
export function captureExpression(doc: EditorDocument, id: string, name: string, overrides: Readonly<Record<string, number>> = {}): Expression {
    return {
        id,
        name,
        fadeIn: 1,
        fadeOut: 1,
        parameters: doc.parameters.map((p) => ({
            parameterId: p.id,
            value: overrides[p.id] ?? p.defaultValue,
            blend: 'Overwrite',
        })),
    };
}
export function validateExpression(e: Expression, doc: EditorDocument): void {
    const exact = (v: object, keys: string[]) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            Object.keys(v).some((k) => !keys.includes(k)))
            throw new RangeError('Invalid expression fields');
    };
    exact(e, ['id', 'name', 'fadeIn', 'fadeOut', 'parameters']);
    if (typeof e.id !== 'string' ||
        !e.id.length ||
        e.id.length > 256 ||
        typeof e.name !== 'string' ||
        !e.name.length ||
        e.name.length > 256 ||
        ![e.fadeIn, e.fadeOut].every((v) => Number.isFinite(v) && v >= 0) ||
        !Array.isArray(e.parameters) ||
        e.parameters.length > 256)
        throw new RangeError('Invalid expression');
    const ids = new Set<string>();
    for (const p of e.parameters) {
        exact(p, ['parameterId', 'value', 'blend']);
        if (ids.has(p.parameterId) ||
            !doc.parameters.some((v) => v.id === p.parameterId) ||
            !Number.isFinite(p.value) ||
            !['Add', 'Multiply', 'Overwrite'].includes(p.blend))
            throw new RangeError('Invalid expression parameter');
        ids.add(p.parameterId);
    }
}
export function validateExpressions(doc: EditorDocument): void {
    const list = doc.authoring?.expressions ?? [];
    if (!Array.isArray(list) || list.length > 128)
        throw new RangeError('Expression budget');
    const ids = new Set<string>();
    for (const e of list) {
        validateExpression(e, doc);
        if (ids.has(e.id))
            throw new RangeError('Duplicate expression');
        ids.add(e.id);
    }
}
export function expressionValues(doc: EditorDocument, e: Expression, base: Readonly<Record<string, number>> = {}, weight = 1): Record<string, number> {
    validateExpression(e, doc);
    if (!Number.isFinite(weight) || weight < 0 || weight > 1)
        throw new RangeError('Invalid expression weight');
    return Object.fromEntries(doc.parameters.map((p) => {
        const v = base[p.id] ?? p.defaultValue;
        if (!Number.isFinite(v))
            throw new RangeError('Invalid base value');
        const entry = e.parameters.find((x) => x.parameterId === p.id);
        const target = !entry
            ? v
            : entry.blend === 'Add'
                ? v + entry.value
                : entry.blend === 'Multiply'
                    ? v * entry.value
                    : entry.value;
        const result = v * (1 - weight) + target * weight;
        if (!Number.isFinite(result))
            throw new RangeError('Expression overflow');
        return [p.id, Math.max(p.min, Math.min(p.max, result))];
    }));
}
