import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, schema, stringSchema, revisionSchema, text, object } from './commands/schema';
import { StateConflict } from './workspace';
type Pose = {
    id: string;
    name: string;
    values: Record<string, number>;
};
const stores = new WeakMap<EditorSession, Map<string, Pose>>();
export function captureNamedSnapshots(session: EditorSession) {
    return [...(stores.get(session)?.values() ?? [])].map((pose) => structuredClone(pose));
}
export function restoreNamedSnapshots(session: EditorSession, value: unknown) {
    const poses = validateNamedSnapshots(value);
    stores.set(session, new Map(poses.map((pose) => [pose.id, pose])));
}
export function validateNamedSnapshots(value: unknown): Pose[] {
    if (!Array.isArray(value) || value.length > 256)
        throw new RangeError('Invalid snapshot checkpoint');
    const ids = new Set<string>();
    return value.map((pose) => {
        if (!object(pose))
            throw new RangeError('Invalid snapshot checkpoint');
        exact(pose, ['id', 'name', 'values']);
        if (typeof pose.id !== 'string' ||
            !pose.id.trim() ||
            pose.id.length > 120 ||
            ids.has(pose.id) ||
            typeof pose.name !== 'string' ||
            pose.name.length > 512 ||
            !object(pose.values) ||
            Object.keys(pose.values).length > 256 ||
            Object.values(pose.values).some((v) => typeof v !== 'number' || !Number.isFinite(v)))
            throw new RangeError('Invalid snapshot checkpoint');
        ids.add(pose.id);
        return structuredClone(pose) as Pose;
    });
}
export const snapshotTool = {
    name: 'snapshot',
    description: 'Named parameter poses scoped to this live session. Save/list/read/rename/update/delete/apply; paginated list; no-op updates preserve revision without rig history changes. Not saved in A2DW; explicit preview checkpoints can capture and restore these named poses. Apply normalizes removed parameters, clamps values and respects parameter locks.',
    inputSchema: schema({
        request: schema({
            action: { enum: ['list', 'read', 'save', 'rename', 'update', 'delete', 'apply'] },
            state: stringSchema,
            session_revision: revisionSchema,
            id: stringSchema,
            name: { type: 'string', maxLength: 512 },
            offset: { type: 'integer', minimum: 0 },
            limit: { type: 'integer', minimum: 1, maximum: 64 },
            values: { type: 'object', additionalProperties: { type: 'number' }, maxProperties: 256 },
        }, ['action', 'state', 'session_revision']),
    }),
};
export function executeSnapshotTool(kernel: EditorKernel, session: EditorSession | undefined, args: unknown) {
    exact(args, ['request']);
    if (!session)
        throw new RangeError('No session attached');
    if (!object(args.request))
        throw new RangeError('Expected request');
    const r = args.request;
    const action = r.action;
    if (!['list', 'read', 'save', 'rename', 'update', 'delete', 'apply'].includes(String(action)))
        throw new RangeError('Unknown snapshot action');
    exact(r, [
        'action',
        'state',
        'session_revision',
        ...(action === 'list' ? ['offset', 'limit'] : ['id']),
        ...(['save', 'rename', 'update'].includes(String(action)) ? ['name'] : []),
        ...(['save', 'update'].includes(String(action)) ? ['values'] : []),
    ]);
    const snapshot = kernel.inspect(), current = session.inspect();
    if (r.state !== snapshot.head ||
        r.session_revision !== current.revision ||
        current.documentRevision !== snapshot.revision ||
        current.locked)
        throw new StateConflict();
    const store = stores.get(session) ?? new Map<string, Pose>();
    const id = action === 'save' && r.id === undefined
        ? crypto.randomUUID()
        : action === 'list'
            ? ''
            : text(r.id);
    const pose = store.get(id);
    if (!['save', 'list'].includes(String(action)) && !pose)
        throw new RangeError('Snapshot not found');
    const offset = r.offset ?? 0, limit = r.limit ?? 24;
    if (!Number.isSafeInteger(offset) ||
        (offset as number) < 0 ||
        !Number.isSafeInteger(limit) ||
        (limit as number) < 1 ||
        (limit as number) > 64)
        throw new RangeError('Invalid snapshot pagination');
    const name = (value: unknown) => {
        if (typeof value !== 'string' || value.length > 512)
            throw new RangeError('Invalid snapshot name');
        return value;
    };
    let selected: Pose | undefined;
    if (action === 'save' || action === 'update') {
        if (action === 'save' && store.has(id))
            throw new RangeError('Snapshot already exists');
        if (action === 'save' && store.size >= 256)
            throw new RangeError('Snapshot limit reached');
        const values = action === 'update'
            ? { ...pose!.values }
            : Object.fromEntries(snapshot.document.parameters.map((p) => [
                p.id,
                current.parameters[p.id] ?? p.defaultValue,
            ]));
        if (r.values !== undefined) {
            if (!object(r.values) || Object.keys(r.values).length > 256)
                throw new RangeError('Invalid pose values');
            for (const [key, value] of Object.entries(r.values)) {
                const p = snapshot.document.parameters.find((p) => p.id === key);
                if (!p || typeof value !== 'number' || !Number.isFinite(value))
                    throw new RangeError('Invalid pose parameter');
                values[key] = Math.max(p.min, Math.min(p.max, value));
            }
        }
        if (action === 'update' && r.name === undefined && r.values === undefined)
            throw new RangeError('Provide name or values');
        selected = { id, name: r.name === undefined ? (pose?.name ?? '') : name(r.name), values };
        if (action === 'update' && r.values !== undefined)
            selected.values = Object.fromEntries(Object.entries(values).filter(([key]) => Object.hasOwn(r.values as object, key)));
    }
    else if (action === 'rename')
        selected = { ...pose!, name: name(r.name) };
    else if (action === 'read' || action === 'apply')
        selected = structuredClone(pose!);
    let revision = current.revision;
    const changed = action === 'apply' ||
        action === 'delete' ||
        (selected !== undefined && JSON.stringify(selected) !== JSON.stringify(pose));
    if (!['list', 'read'].includes(String(action)) && changed) {
        const parameters = { ...current.parameters };
        if (action === 'apply')
            for (const p of snapshot.document.parameters) {
                if (!current.parameterLocks.includes(p.id))
                    parameters[p.id] = Math.max(p.min, Math.min(p.max, pose!.values[p.id] ?? p.defaultValue));
            }
        revision = session.update(current.revision, { parameters }, 'mcp').revision;
        if (action === 'delete')
            store.delete(id);
        else if (action !== 'apply')
            store.set(id, selected!);
        stores.set(session, store);
    }
    return {
        state: snapshot.head,
        revision: snapshot.revision,
        session_revision: revision,
        persistence: 'ephemeral',
        ...(selected ? { pose: structuredClone(selected) } : {}),
        poses: [...store.values()]
            .slice(offset as number, (offset as number) + (limit as number))
            .map((p) => structuredClone(p)),
        items: [...store.values()]
            .slice(offset as number, (offset as number) + (limit as number))
            .map(({ id, name }) => ({ id, name })),
        total: store.size,
        ...((offset as number) + (limit as number) < store.size
            ? { next: (offset as number) + (limit as number) }
            : {}),
    };
}
