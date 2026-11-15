import { captureTasks, restoreTasks, validateTaskCheckpoints } from './task-checkpoints';
import { captureHistoryAnnotations, validateHistoryAnnotations, restoreHistoryAnnotations, } from './revision-tool';
import { captureNamedSnapshots, restoreNamedSnapshots, validateNamedSnapshots, } from './snapshot-tool';
import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { object, exact } from './commands/schema';
export function capturePresentation(kernel: EditorKernel, session: EditorSession) {
    const snapshot = kernel.inspect();
    const state = session.inspect();
    return {
        version: 1,
        tasks: captureTasks(kernel),
        historyAnnotations: captureHistoryAnnotations(kernel),
        namedSnapshots: captureNamedSnapshots(session),
        authoredPoses: session.authoredPoses(),
        projectId: snapshot.projectId,
        head: snapshot.head,
        parameters: state.parameters,
        parameterLocks: state.parameterLocks,
        selection: state.selection,
        view: state.view,
        time: state.time,
    };
}
export function restorePresentation(kernel: EditorKernel, session: EditorSession, value: unknown) {
    if (!object(value))
        throw new RangeError('Invalid presentation checkpoint');
    exact(value, [
        'version',
        'tasks',
        'projectId',
        'head',
        'parameters',
        'parameterLocks',
        'selection',
        'view',
        'time',
        'namedSnapshots',
        'historyAnnotations',
        'authoredPoses',
    ]);
    const snapshot = kernel.inspect();
    if (value.version !== 1 || value.projectId !== snapshot.projectId || value.head !== snapshot.head)
        throw new RangeError('Presentation checkpoint model identity changed');
    if (!object(value.parameters) ||
        Object.keys(value.parameters).length > 256 ||
        !Array.isArray(value.parameterLocks) ||
        value.parameterLocks.some((id) => typeof id !== 'string') ||
        !Array.isArray(value.selection) ||
        value.selection.length > 256 ||
        value.selection.some((id) => typeof id !== 'string') ||
        !object(value.view) ||
        !Array.isArray(value.view.pan) ||
        value.view.pan.length !== 2 ||
        typeof value.view.zoom !== 'number' ||
        !Number.isFinite(value.view.zoom) ||
        value.view.zoom <= 0 ||
        value.view.pan.some((v) => typeof v !== 'number' || !Number.isFinite(v)) ||
        typeof value.time !== 'number' ||
        !Number.isFinite(value.time) ||
        value.time < 0)
        throw new RangeError('Invalid presentation checkpoint');
    const tasks = validateTaskCheckpoints(value.tasks);
    const namedSnapshots = validateNamedSnapshots(value.namedSnapshots);
    const historyAnnotations = validateHistoryAnnotations(value.historyAnnotations);
    if (!object(value.authoredPoses) || Object.keys(value.authoredPoses).length > 256)
        throw new RangeError('Invalid authored poses checkpoint');
    const authoredPoses: Record<string, {
        values: Record<string, number>;
        locked: string[];
    }> = {};
    for (const [id, pose] of Object.entries(value.authoredPoses)) {
        if (!id.trim() || id.length > 120 || !object(pose))
            throw new RangeError('Invalid authored pose');
        exact(pose, ['values', 'locked']);
        if (!object(pose.values) ||
            Object.keys(pose.values).length > 256 ||
            Object.values(pose.values).some((v) => typeof v !== 'number' || !Number.isFinite(v)) ||
            !Array.isArray(pose.locked) ||
            pose.locked.length > 256 ||
            pose.locked.some((id) => typeof id !== 'string'))
            throw new RangeError('Invalid authored pose');
        authoredPoses[id] = structuredClone(pose) as {
            values: Record<string, number>;
            locked: string[];
        };
    }
    const parameters: Record<string, number> = {};
    for (const [id, number] of Object.entries(value.parameters)) {
        if (typeof number !== 'number' || !Number.isFinite(number))
            throw new RangeError('Invalid presentation parameter');
        const parameter = snapshot.document.parameters.find((parameter) => parameter.id === id);
        if (parameter)
            parameters[id] = Math.max(parameter.min, Math.min(parameter.max, number));
    }
    if (session.inspectAutoKey())
        throw new RangeError('Disable recording before presentation recovery');
    const result = session.update(session.inspect().revision, {
        parameters,
        parameterLocks: value.parameterLocks.filter((id) => snapshot.document.parameters.some((p) => p.id === id)),
        selection: [],
        view: { zoom: value.view.zoom, pan: value.view.pan as [
                number,
                number
            ] },
        time: value.time,
        tool: 'select',
        locked: false,
        topology: null,
        vertex: null,
    });
    restoreNamedSnapshots(session, namedSnapshots);
    restoreHistoryAnnotations(kernel, historyAnnotations);
    session.restoreAuthoredPoses(authoredPoses);
    restoreTasks(kernel, tasks);
    session.configureAutoKey(null);
    return result;
}
