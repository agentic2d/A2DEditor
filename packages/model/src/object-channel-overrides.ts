import type { EditorDocument } from './document';
import type { ObjectBlendTarget } from './object-blend';
import type { RGB } from './appearance';
export interface ObjectChannelOverrides {
    target: ObjectBlendTarget;
    channels: {
        positions?: number[];
        visible?: boolean;
        culling?: boolean;
        invertMask?: boolean;
        opacity?: number;
        drawOrder?: number;
        multiply?: RGB;
        screen?: RGB;
        intensity?: number;
    };
}
export function objectChannelOverrides(doc: EditorDocument, target: ObjectBlendTarget) {
    return doc.authoring?.objectChannelOverrides?.find((v) => v.target.kind === target.kind && v.target.id === target.id)?.channels;
}
export function validateObjectChannelOverrides(doc: EditorDocument): void {
    const entries = doc.authoring?.objectChannelOverrides;
    if (entries === undefined)
        return;
    if (!Array.isArray(entries) || entries.length > 768)
        throw new RangeError('Override budget');
    const exact = (v: object, keys: readonly string[]) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            Object.keys(v).some((k) => !keys.includes(k)))
            throw new RangeError('Invalid override fields');
    };
    const seen = new Set<string>();
    for (const entry of entries) {
        exact(entry, ['target', 'channels']);
        exact(entry.target, ['kind', 'id']);
        const { kind, id } = entry.target;
        const targets = kind === 'mesh'
            ? doc.meshes
            : kind === 'part'
                ? doc.authoring?.parts
                : kind === 'glue'
                    ? doc.authoring?.glues
                    : undefined;
        if (typeof id !== 'string' || !targets?.some((v) => v.id === id))
            throw new RangeError('Missing override target');
        const key = `${kind}:${id}`;
        if (seen.has(key))
            throw new RangeError('Duplicate override target');
        seen.add(key);
        exact(entry.channels, kind === 'glue'
            ? ['intensity']
            : kind === 'mesh'
                ? [
                    'positions',
                    'visible',
                    'opacity',
                    'drawOrder',
                    'multiply',
                    'screen',
                    'culling',
                    'invertMask',
                ]
                : ['visible', 'opacity', 'drawOrder', 'multiply', 'screen']);
        for (const [name, value] of Object.entries(entry.channels)) {
            if (name === 'positions') {
                const size = doc.meshes.find((m) => m.id === id)?.forms[0]?.length ?? 0;
                if (kind !== 'mesh' ||
                    !Array.isArray(value) ||
                    value.length !== size ||
                    size < 6 ||
                    size > 131072 ||
                    size % 2 ||
                    Array.from(value).some((v) => typeof v !== 'number' || !Number.isFinite(Math.fround(v))))
                    throw new RangeError('Invalid override positions');
            }
            else if (name === 'visible' || name === 'culling' || name === 'invertMask') {
                if (typeof value !== 'boolean')
                    throw new RangeError('Invalid override visibility');
            }
            else if (name === 'multiply' || name === 'screen') {
                if (!Array.isArray(value) ||
                    value.length !== 3 ||
                    value.some((v) => !Number.isFinite(v) || v < 0 || v > 1))
                    throw new RangeError('Invalid override color');
            }
            else if (typeof value !== 'number' ||
                !Number.isFinite(value) ||
                (name !== 'drawOrder' && (value < 0 || value > 1)))
                throw new RangeError('Invalid override scalar');
        }
    }
}
