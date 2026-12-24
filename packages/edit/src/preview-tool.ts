import { qualityJobs } from './quality-jobs';
import { captureTasks, putTask, deleteTask } from './task-checkpoints';
import { capturePresentation, restorePresentation } from './recovery-presentation';
import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, object, schema, stringSchema, numberSchema, revisionSchema, text, } from './commands/schema';
import { StateConflict } from './workspace';
export const previewTool = {
    name: 'preview',
    description: 'Set, reset, snapshot or transplant ephemeral live preview parameters, without changing defaults/history. Set merges specified values. Requires inspect.state and session_revision. Parameter locks are preview metadata; explicit values still apply to locked axes (Kotlin PreviewSessions). View/vertex interaction lock is separate.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    action: { const: 'quality_job_start' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    mode: { enum: ['axes', 'pairs'] },
                }),
                schema({
                    action: { enum: ['quality_job_read', 'quality_job_cancel'] },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    job_id: stringSchema,
                }),
                schema({
                    action: { const: 'tasks_list' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                }),
                schema({
                    action: { const: 'task_put' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    task: { type: 'object' },
                }),
                schema({
                    action: { const: 'task_delete' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    task_id: stringSchema,
                }),
                schema({
                    action: { const: 'checkpoint_capture' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                }),
                schema({
                    action: { const: 'checkpoint_restore' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    checkpoint: { type: 'object' },
                }),
                schema({
                    action: { const: 'set' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    parameters: { type: 'object', additionalProperties: numberSchema, maxProperties: 256 },
                    locks: {
                        type: 'object',
                        additionalProperties: { type: 'boolean' },
                        maxProperties: 256,
                    },
                }, ['action', 'state', 'session_revision']),
                schema({
                    action: { enum: ['snapshot', 'transplant'] },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    pose: { type: 'object' },
                }, ['action', 'state', 'session_revision', 'pose']),
                schema({
                    action: { enum: ['save_pose', 'load_pose', 'list_poses'] },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    workspace_id: stringSchema,
                }, ['action', 'state', 'session_revision']),
                schema({
                    action: { const: 'lock' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                    locks: { type: 'object', additionalProperties: { type: 'boolean' }, maxProperties: 256 },
                }),
                schema({
                    action: { const: 'reset' },
                    state: stringSchema,
                    session_revision: revisionSchema,
                }),
            ],
        },
    }),
};
export function executePreviewTool(kernel: EditorKernel, session: EditorSession | undefined, args: unknown): Record<string, unknown> {
    if (!session)
        throw new RangeError('Live preview session unavailable');
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected preview request');
    const request = args.request;
    const action = text(request.action);
    if (![
        'quality_job_start',
        'quality_job_read',
        'quality_job_cancel',
        'tasks_list',
        'task_put',
        'task_delete',
        'checkpoint_capture',
        'checkpoint_restore',
        'set',
        'lock',
        'reset',
        'snapshot',
        'transplant',
        'save_pose',
        'load_pose',
        'list_poses',
    ].includes(action))
        throw new RangeError('Unsupported preview action');
    exact(request, action === 'quality_job_start'
        ? ['action', 'state', 'session_revision', 'mode']
        : ['quality_job_read', 'quality_job_cancel'].includes(action)
            ? ['action', 'state', 'session_revision', 'job_id']
            : action === 'task_put'
                ? ['action', 'state', 'session_revision', 'task']
                : action === 'task_delete'
                    ? ['action', 'state', 'session_revision', 'task_id']
                    : action === 'checkpoint_restore'
                        ? ['action', 'state', 'session_revision', 'checkpoint']
                        : ['save_pose', 'load_pose', 'list_poses'].includes(action)
                            ? ['action', 'state', 'session_revision', 'workspace_id']
                            : action === 'snapshot' || action === 'transplant'
                                ? ['action', 'state', 'session_revision', 'pose']
                                : action === 'set'
                                    ? ['action', 'state', 'session_revision', 'parameters', 'locks']
                                    : action === 'lock'
                                        ? ['action', 'state', 'session_revision', 'locks']
                                        : ['action', 'state', 'session_revision']);
    const snapshot = kernel.inspect();
    const current = session.inspect();
    if (text(request.state) !== snapshot.head || request.session_revision !== current.revision)
        throw new StateConflict();
    if (action === 'quality_job_start') {
        if (request.mode !== 'axes' && request.mode !== 'pairs')
            throw new RangeError('Invalid scan mode');
        return { job: qualityJobs(kernel).start(request.mode), state: snapshot.head };
    }
    if (action === 'quality_job_read' || action === 'quality_job_cancel')
        return {
            job: action === 'quality_job_read'
                ? qualityJobs(kernel).read(text(request.job_id))
                : qualityJobs(kernel).cancel(text(request.job_id)),
            state: snapshot.head,
        };
    if (action === 'tasks_list')
        return {
            state: snapshot.head,
            session_revision: current.revision,
            tasks: captureTasks(kernel),
            execution: 'metadata_only',
        };
    if (action === 'task_put' || action === 'task_delete') {
        if (action === 'task_put')
            putTask(kernel, request.task);
        else
            deleteTask(kernel, text(request.task_id));
        const next = session.update(current.revision, {});
        return {
            state: snapshot.head,
            session_revision: next.revision,
            tasks: captureTasks(kernel),
            execution: 'metadata_only',
        };
    }
    if (action === 'checkpoint_capture')
        return {
            state: snapshot.head,
            session_revision: current.revision,
            checkpoint: capturePresentation(kernel, session),
            persistence: 'client_must_store',
        };
    if (action === 'checkpoint_restore') {
        const restored = restorePresentation(kernel, session, request.checkpoint);
        return { state: snapshot.head, session_revision: restored.revision, restored: true };
    }
    if (['save_pose', 'load_pose', 'list_poses'].includes(action)) {
        const poses = session.authoredPoses();
        if (action === 'list_poses')
            return { state: snapshot.head, session_revision: current.revision, poses };
        const id = text(request.workspace_id);
        if (!id.trim() || id.length > 120)
            throw new RangeError('Invalid workspace pose id');
        if (action === 'save_pose') {
            const values = Object.fromEntries(snapshot.document.parameters.map((p) => [p.id, current.parameters[p.id] ?? p.defaultValue]));
            const next = session.saveAuthoredPose(current.revision, id, {
                values,
                locked: [...current.parameterLocks],
            });
            return {
                state: snapshot.head,
                session_revision: next.revision,
                workspace_id: id,
                saved: true,
            };
        }
        const pose = poses[id];
        if (!pose)
            throw new RangeError('Unknown workspace pose');
        return executePreviewTool(kernel, session, {
            request: {
                action: 'transplant',
                state: snapshot.head,
                session_revision: current.revision,
                pose,
            },
        });
    }
    if (action === 'snapshot' || action === 'transplant') {
        exact(request.pose, ['values', 'locked']);
        const pose = request.pose;
        if (!object(pose.values) ||
            !Array.isArray(pose.locked) ||
            pose.locked.some((id) => typeof id !== 'string') ||
            Object.values(pose.values).some((v) => typeof v !== 'number' || !Number.isFinite(v)))
            throw new RangeError('Invalid preview pose');
        const poseValues = pose.values;
        const poseLocks = pose.locked;
        const parameters = Object.fromEntries(snapshot.document.parameters.map((p) => {
            const value = poseValues[p.id];
            return [
                p.id,
                typeof value === 'number' ? Math.max(p.min, Math.min(p.max, value)) : p.defaultValue,
            ];
        }));
        const locks = snapshot.document.parameters
            .filter((p) => poseLocks.includes(p.id))
            .map((p) => p.id);
        const next = session.update(current.revision, { parameters, parameterLocks: locks }, 'mcp');
        return {
            state: snapshot.head,
            session_revision: next.revision,
            parameters,
            locks,
            snapshot: true,
            transplanted: action === 'transplant',
        };
    }
    const values = action === 'set' && request.parameters !== undefined ? request.parameters : {};
    const locks = request.locks === undefined ? {} : request.locks;
    if (!object(values) ||
        Object.keys(values).length > 256 ||
        !object(locks) ||
        Object.keys(locks).length > 256 ||
        (action === 'lock' && request.locks === undefined))
        throw new RangeError('Expected bounded preview maps');
    if (action === 'lock' && !Object.keys(locks).length)
        throw new RangeError('Provide locks');
    const locked = new Set(action === 'reset' ? [] : current.parameterLocks);
    for (const [id, value] of Object.entries(locks)) {
        if (!snapshot.document.parameters.some((p) => p.id === id) || typeof value !== 'boolean')
            throw new RangeError('Invalid preview lock');
        if (value)
            locked.add(id);
        else
            locked.delete(id);
    }
    const parameters: Record<string, number> = action === 'reset' ? {} : { ...current.parameters };
    for (const [id, value] of Object.entries(values)) {
        const p = snapshot.document.parameters.find((p) => p.id === id);
        if (!p ||
            typeof value !== 'number' ||
            !Number.isFinite(value) ||
            value < p.min ||
            value > p.max)
            throw new RangeError('Invalid preview value');
        parameters[id] = value;
    }
    const next = session.update(current.revision, { parameters, parameterLocks: [...locked].sort() }, 'mcp');
    return {
        state: snapshot.head,
        revision: snapshot.revision,
        session_revision: next.revision,
        parameters: Object.fromEntries(snapshot.document.parameters.map((parameter) => [
            parameter.id,
            next.parameters[parameter.id] ?? parameter.defaultValue,
        ])),
        locks: next.parameterLocks,
        persistence: 'ephemeral',
    };
}
