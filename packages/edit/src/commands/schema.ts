export const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export function exact(v: unknown, keys: string[]): asserts v is Record<string, unknown> {
    if (!object(v) || Object.keys(v).some((k) => !keys.includes(k)))
        throw new RangeError('Invalid object or unknown field');
}
export function number(v: unknown): number {
    if (typeof v !== 'number' || !Number.isFinite(v))
        throw new RangeError('Expected finite number');
    return v;
}
export function text(v: unknown): string {
    if (typeof v !== 'string' || !v.length)
        throw new RangeError('Expected nonempty string');
    return v;
}
export function revision(v: unknown): number {
    const n = number(v);
    if (!Number.isSafeInteger(n) || n < 0)
        throw new RangeError('Invalid revision');
    return n;
}
export const stringSchema = { type: 'string', minLength: 1 }, numberSchema = { type: 'number' }, revisionSchema = { type: 'integer', minimum: 0 };
export const schema = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });
export const nullableId = { anyOf: [stringSchema, { type: 'null' }] };
export const pointSchema = { type: 'array', items: numberSchema, minItems: 2, maxItems: 2 };
export const rgbSchema = {
    type: 'array',
    minItems: 3,
    maxItems: 3,
    items: { type: 'number', minimum: 0, maximum: 1 },
};
export const handleSchema = { type: 'array', minItems: 2, maxItems: 2, items: numberSchema };
export const copy = <T>(value: T): T => structuredClone(value);
