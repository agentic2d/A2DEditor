import { validateDocument, type EditorDocument } from '../../model/src/document';
export const LEGACY_GRAPH = 'web.legacy-document-v1';
export function encodeLegacyGraph(document: EditorDocument): unknown {
    validateDocument(document);
    return JSON.parse(JSON.stringify({ version: 1, document }, (_key, value: unknown) => {
        if (value instanceof Float32Array)
            return { $legacyArray: 'f32', values: Array.from(value) };
        if (value instanceof Uint16Array)
            return { $legacyArray: 'u16', values: Array.from(value) };
        if (value instanceof Uint8Array)
            return { $legacyArray: 'u8', values: Array.from(value) };
        return value;
    }));
}
export function decodeLegacyGraph(value: unknown): EditorDocument {
    let nodes = 0;
    let elements = 0;
    let bytes = 0;
    const walk = (v: unknown, depth: number): unknown => {
        if (++nodes > 2000000 || depth > 64)
            throw new RangeError('Legacy graph node budget');
        if (v === null || typeof v === 'boolean')
            return v;
        if (typeof v === 'number') {
            if (!Number.isFinite(v))
                throw new RangeError('Invalid legacy number');
            return v;
        }
        if (typeof v === 'string') {
            bytes += v.length * 2;
            if (bytes > 64 * 1024 * 1024)
                throw new RangeError('Legacy graph byte budget');
            return v;
        }
        if (typeof v !== 'object')
            throw new RangeError('Invalid legacy value');
        if (Array.isArray(v)) {
            elements += v.length;
            if (elements > 2000000)
                throw new RangeError('Legacy graph element budget');
            return v.map((item) => walk(item, depth + 1));
        }
        if (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null)
            throw new RangeError('Invalid legacy object');
        const result: Record<string, unknown> = Object.create(null);
        for (const key of Object.keys(v)) {
            if (['__proto__', 'constructor', 'prototype'].includes(key))
                throw new RangeError('Unsafe legacy key');
            const descriptor = Object.getOwnPropertyDescriptor(v, key)!;
            if (!('value' in descriptor))
                throw new RangeError('Invalid legacy accessor');
            result[key] = walk(descriptor.value, depth + 1);
        }
        if ('$legacyArray' in result) {
            if (Object.keys(result).length !== 2 || !Array.isArray(result.values))
                throw new RangeError('Invalid legacy array');
            const values = result.values as unknown[];
            const kind = result.$legacyArray;
            if (!['f32', 'u16', 'u8'].includes(kind as string))
                throw new RangeError('Invalid legacy array type');
            const limit = kind === 'u8' ? 255 : 65535;
            if (!values.every((n) => typeof n === 'number' &&
                Number.isFinite(n) &&
                (kind === 'f32'
                    ? Number.isFinite(Math.fround(n))
                    : Number.isInteger(n) && n >= 0 && n <= limit)))
                throw new RangeError('Invalid legacy array element');
            if (kind === 'f32')
                return Float32Array.from(values as number[]);
            if (kind === 'u16')
                return Uint16Array.from(values as number[]);
            return Uint8Array.from(values as number[]);
        }
        return result;
    };
    const graph = walk(value, 0) as {
        version: number;
        document: EditorDocument;
    };
    if (!graph || Object.keys(graph).length !== 2 || graph.version !== 1 || !graph.document)
        throw new RangeError('Unsupported legacy graph');
    validateDocument(graph.document);
    return graph.document;
}
export function validateRuntimeCapabilities(model: {
    requires?: unknown;
    extensions?: Record<string, unknown>;
}): void {
    const supported = new Set([LEGACY_GRAPH, 'web.kotlin-physics-v1', 'web.kotlin-swing-v1']);
    if (model.requires !== undefined &&
        (!Array.isArray(model.requires) ||
            model.requires.some((c) => typeof c !== 'string' || !supported.has(c))))
        throw new RangeError('Unsupported required runtime capability');
    const graph = model.extensions?.[LEGACY_GRAPH] as {
        document?: {
            rigPhysics?: unknown;
        };
    } | undefined;
    if (graph?.document?.rigPhysics !== undefined &&
        (!Array.isArray(model.requires) || !model.requires.includes('web.kotlin-physics-v1')))
        throw new RangeError('Missing required physics capability');
}
