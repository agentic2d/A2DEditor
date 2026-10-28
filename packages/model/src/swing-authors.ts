import type { EditorDocument } from './document';
import type { Swing } from './deformation';
export interface SwingAuthorRecord {
    id: string;
    name: string;
    targets: string[];
    motions: {
        config: NonNullable<Swing['swingAuthor']>;
        parameterIds: string[];
        generatedIds: string[];
    }[];
    journal: {
        added: string[];
        removed: string[];
    }[];
}
export function validateSwingAuthors(doc: EditorDocument): void {
    const records = doc.authoring?.swingAuthors;
    if (records === undefined)
        return;
    if (!Array.isArray(records))
        throw new RangeError('Invalid swing authors');
    const ids = new Set<string>();
    const exact = (value: object, keys: string[]) => {
        if (!value || Object.keys(value).sort().join() !== [...keys].sort().join())
            throw new RangeError('Invalid swing author fields');
    };
    const strings = (values: string[]) => {
        if (!Array.isArray(values) ||
            values.some((v) => typeof v !== 'string' || !v.trim()) ||
            new Set(values).size !== values.length)
            throw new RangeError('Invalid swing author IDs');
    };
    for (const record of records) {
        exact(record, ['id', 'name', 'targets', 'motions', 'journal']);
        if (typeof record.id !== 'string' ||
            !record.id.trim() ||
            ids.has(record.id) ||
            typeof record.name !== 'string')
            throw new RangeError('Invalid swing author identity');
        ids.add(record.id);
        strings(record.targets);
        if (!record.targets.length ||
            !Array.isArray(record.motions) ||
            !record.motions.length ||
            record.motions.length > 2)
            throw new RangeError('Invalid swing author motions');
        const kinds = new Set<string>();
        for (const motion of record.motions) {
            exact(motion, ['config', 'parameterIds', 'generatedIds']);
            strings(motion.parameterIds);
            strings(motion.generatedIds);
            if (!motion.generatedIds.length || kinds.has(motion.config.kind))
                throw new RangeError('Invalid swing author direction');
            kinds.add(motion.config.kind);
            for (const id of motion.generatedIds) {
                const swing = doc.authoring?.swings?.find((s) => s.id === id);
                if (!swing ||
                    swing.authorGroup !== record.id ||
                    JSON.stringify(swing.swingAuthor) !== JSON.stringify(motion.config) ||
                    JSON.stringify(swing.swingNative?.parameterIds) !== JSON.stringify(motion.parameterIds))
                    throw new RangeError('Stale swing author projection');
            }
        }
        if (!Array.isArray(record.journal))
            throw new RangeError('Invalid swing author journal');
        for (const entry of record.journal) {
            exact(entry, ['added', 'removed']);
            strings(entry.added);
            strings(entry.removed);
        }
    }
}
