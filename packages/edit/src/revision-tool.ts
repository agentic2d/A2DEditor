import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { StateConflict } from './workspace';
const annotations = new WeakMap<EditorKernel, Map<string, {
    note: string;
    color: string;
}>>();
export function captureHistoryAnnotations(kernel: EditorKernel) {
    const live = new Set(kernel.history().map((node) => node.id));
    return Object.fromEntries([...(annotations.get(kernel) ?? [])].filter(([id]) => live.has(id)));
}
export function validateHistoryAnnotations(value: unknown): Record<string, {
    note: string;
    color: string;
}> {
    if (!object(value) || Object.keys(value).length > 4096)
        throw new RangeError('Invalid annotation checkpoint');
    for (const annotation of Object.values(value)) {
        if (!object(annotation))
            throw new RangeError('Invalid annotation checkpoint');
        exact(annotation, ['note', 'color']);
        if (typeof annotation.note !== 'string' ||
            annotation.note.length > 4096 ||
            typeof annotation.color !== 'string' ||
            annotation.color.length > 64)
            throw new RangeError('Invalid annotation checkpoint');
    }
    return structuredClone(value) as Record<string, {
        note: string;
        color: string;
    }>;
}
export function restoreHistoryAnnotations(kernel: EditorKernel, value: unknown) {
    const checked = validateHistoryAnnotations(value);
    const live = new Set(kernel.history().map((node) => node.id));
    annotations.set(kernel, new Map(Object.entries(checked).filter(([id]) => live.has(id))));
}
export const revisionTool = {
    name: 'revision',
    description: 'List, annotate, checkpoint or restore live retained history. Annotations are auxiliary retained-memory metadata and do not create rig history nodes. Mutations require inspect.state. Save returns a revision-guarded A2DW download; it does not write a desktop path. Branches and checkpoint labels are retained in memory only; A2DW saves linear ancestry, not all branches/labels.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ action: { const: 'list' } }),
                schema({
                    action: { const: 'checkpoint' },
                    state: stringSchema,
                    label: { type: 'string', minLength: 1, maxLength: 120 },
                }, ['action', 'state']),
                schema({ action: { const: 'restore' }, state: stringSchema, node: stringSchema }),
                schema({ action: { const: 'save' }, state: stringSchema }),
                schema({
                    action: { const: 'annotate' },
                    state: stringSchema,
                    node: stringSchema,
                    note: { type: 'string', maxLength: 4096 },
                    color: { type: 'string', maxLength: 64 },
                }, ['action', 'state', 'node']),
            ],
        },
    }),
};
export function executeRevisionTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected revision request');
    const request = args.request;
    const action = text(request.action);
    const keys = action === 'list'
        ? ['action']
        : action === 'checkpoint'
            ? ['action', 'state', 'label']
            : action === 'restore'
                ? ['action', 'state', 'node']
                : action === 'annotate'
                    ? ['action', 'state', 'node', 'note', 'color']
                    : action === 'save'
                        ? ['action', 'state']
                        : null;
    if (!keys)
        throw new RangeError('Unknown revision action');
    exact(request, keys);
    const snapshot = kernel.inspect();
    if (action !== 'list' && text(request.state) !== snapshot.head)
        throw new StateConflict();
    if (action === 'list')
        return {
            state: snapshot.head,
            revision: snapshot.revision,
            nodes: kernel
                .history()
                .map((node) => ({ ...node, ...(annotations.get(kernel)?.get(node.id) ?? {}) })),
            persistence: 'retained_memory; A2DW exports current linear ancestry without branch labels',
        };
    if (action === 'annotate') {
        const node = text(request.node);
        if (!kernel.history().some((item) => item.id === node))
            throw new RangeError('History node not found');
        const store = annotations.get(kernel) ?? new Map<string, {
            note: string;
            color: string;
        }>();
        const previous = store.get(node) ?? { note: '', color: '' };
        const field = (key: 'note' | 'color', max: number) => {
            const value = request[key] === undefined ? previous[key] : request[key];
            if (typeof value !== 'string' || value.length > max)
                throw new RangeError('Invalid annotation ' + key);
            return value;
        };
        const next = { note: field('note', 4096), color: field('color', 64) };
        const retained = new Set(kernel.history().map((item) => item.id));
        for (const key of store.keys())
            if (!retained.has(key))
                store.delete(key);
        store.set(node, next);
        annotations.set(kernel, store);
        return {
            state: snapshot.head,
            revision: snapshot.revision,
            node,
            ...next,
            persistence: 'retained_memory',
        };
    }
    if (action === 'checkpoint') {
        const next = kernel.checkpoint(snapshot.revision, request.label === undefined ? undefined : text(request.label));
        return { state: next.head, revision: next.revision, node: next.head, label: request.label };
    }
    if (action === 'restore') {
        const next = kernel.forMcp().restore(snapshot.revision, text(request.node));
        return { state: next.head, revision: next.revision, restored: next.head };
    }
    return {
        state: snapshot.head,
        revision: snapshot.revision,
        format: 'A2DW',
        uri: `/resources/workspace.a2dw?revision=${snapshot.revision}`,
        persistence: 'download_required',
    };
}
