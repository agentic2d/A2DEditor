import type { EditorDocument } from '../../../model/src/document';
import type { EditCommand } from './types';
import { schema, stringSchema, exact, text } from './schema';
export type HierarchyOrderCommand = {
    type: 'hierarchy.order';
    id: string;
    targetId: string;
    domain: 'parts' | 'bones' | 'native' | 'meshes';
    position: 'before' | 'after';
};
export const hierarchyOrderCommands = [
    {
        type: 'hierarchy.order',
        schema: schema({
            type: { const: 'hierarchy.order' },
            id: stringSchema,
            targetId: stringSchema,
            domain: { enum: ['parts', 'bones', 'native', 'meshes'] },
            position: { enum: ['before', 'after'] },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id', 'targetId', 'domain', 'position']);
            if (!['parts', 'bones', 'native', 'meshes'].includes(String(v.domain)) ||
                !['before', 'after'].includes(String(v.position)))
                throw new RangeError('Invalid ordering');
            return {
                type: 'hierarchy.order',
                id: text(v.id),
                targetId: text(v.targetId),
                domain: v.domain,
                position: v.position,
            } as HierarchyOrderCommand;
        },
        apply(doc: EditorDocument, command: EditCommand): EditorDocument {
            if (command.type !== 'hierarchy.order')
                throw new RangeError('Command mismatch');
            const reorder = <T extends {
                id: string;
                parentId?: string | null;
            }>(items: readonly T[]): T[] => {
                const source = items.find((n) => n.id === command.id), target = items.find((n) => n.id === command.targetId);
                if (!source || !target || source.id === target.id)
                    throw new RangeError('Invalid sibling target');
                if (source.parentId !== target.parentId)
                    throw new RangeError('Ordering requires siblings; reparent first');
                const next = items.filter((n) => n.id !== source.id), index = next.findIndex((n) => n.id === target.id);
                next.splice(index + (command.position === 'after' ? 1 : 0), 0, source);
                return next;
            };
            if (command.domain === 'meshes') {
                const a = doc.authoring?.appearances ?? [];
                if (a.find((n) => n.meshId === command.id)?.partId !==
                    a.find((n) => n.meshId === command.targetId)?.partId)
                    throw new RangeError('Different ownership');
                const meshes = reorder(doc.meshes);
                return { ...doc, meshes };
            }
            if (!doc.authoring)
                throw new RangeError('Missing authoring');
            if (command.domain === 'native') {
                const cascade = doc.authoring.nativeCascade;
                if (!cascade)
                    throw new RangeError('Missing native cascade');
                return {
                    ...doc,
                    authoring: {
                        ...doc.authoring,
                        nativeCascade: { ...cascade, deformers: reorder(cascade.deformers) },
                    },
                };
            }
            return {
                ...doc,
                authoring: {
                    ...doc.authoring,
                    [command.domain]: command.domain === 'parts'
                        ? reorder(doc.authoring.parts ?? [])
                        : reorder(doc.authoring.bones),
                },
            };
        },
    },
] as const;
