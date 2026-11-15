import type { EditorKernel } from './kernel';
import { exact, object } from './commands/schema';
export interface TaskCheckpoint {
    id: string;
    objective: string;
    plan: string[];
    status: 'PLANNING' | 'INSPECTING' | 'EXECUTING' | 'VALIDATING' | 'COMMITTING' | 'WAITING_FOR_USER' | 'PAUSED' | 'DONE' | 'FAILED' | 'CANCELLED';
    currentStep: number | null;
    progress: number;
    inputHistoryHeadNodeId: string;
}
const tasks = new WeakMap<EditorKernel, TaskCheckpoint[]>();
const listeners = new WeakMap<EditorKernel, Set<() => void>>();
export function subscribeTasks(kernel: EditorKernel, listener: () => void) {
    const set = listeners.get(kernel) ?? new Set<() => void>();
    listeners.set(kernel, set);
    set.add(listener);
    return () => {
        set.delete(listener);
    };
}
function publish(kernel: EditorKernel) {
    for (const listener of listeners.get(kernel) ?? [])
        listener();
}
const statuses = [
    'PLANNING',
    'INSPECTING',
    'EXECUTING',
    'VALIDATING',
    'COMMITTING',
    'WAITING_FOR_USER',
    'PAUSED',
    'DONE',
    'FAILED',
    'CANCELLED',
];
export function validateTaskCheckpoints(value: unknown): TaskCheckpoint[] {
    if (!Array.isArray(value) || value.length > 128)
        throw new RangeError('Invalid task checkpoint');
    const ids = new Set<string>();
    for (const task of value) {
        if (!object(task))
            throw new RangeError('Invalid task checkpoint');
        exact(task, [
            'id',
            'objective',
            'plan',
            'status',
            'currentStep',
            'progress',
            'inputHistoryHeadNodeId',
        ]);
        if (typeof task.id !== 'string' ||
            !task.id.trim() ||
            task.id.length > 120 ||
            ids.has(task.id) ||
            typeof task.objective !== 'string' ||
            task.objective.length > 4096 ||
            !Array.isArray(task.plan) ||
            task.plan.length > 128 ||
            task.plan.some((step) => typeof step !== 'string' || step.length > 4096) ||
            typeof task.status !== 'string' ||
            !statuses.includes(task.status) ||
            typeof task.progress !== 'number' ||
            !Number.isFinite(task.progress) ||
            task.progress < 0 ||
            task.progress > 1 ||
            (task.currentStep !== null &&
                (typeof task.currentStep !== 'number' ||
                    !Number.isInteger(task.currentStep) ||
                    task.currentStep < 0 ||
                    task.currentStep >= task.plan.length)) ||
            typeof task.inputHistoryHeadNodeId !== 'string' ||
            task.inputHistoryHeadNodeId.length > 256)
            throw new RangeError('Invalid task checkpoint');
        ids.add(task.id);
    }
    return structuredClone(value) as TaskCheckpoint[];
}
export function captureTasks(kernel: EditorKernel) {
    return structuredClone(tasks.get(kernel) ?? []);
}
export function restoreTasks(kernel: EditorKernel, value: unknown) {
    const checked = validateTaskCheckpoints(value);
    tasks.set(kernel, checked.map((task) => ['DONE', 'FAILED', 'CANCELLED', 'WAITING_FOR_USER', 'PLANNING'].includes(task.status)
        ? task
        : { ...task, status: 'PAUSED' }));
    publish(kernel);
}
export function putTask(kernel: EditorKernel, value: unknown) {
    const [task] = validateTaskCheckpoints([value]);
    const current = captureTasks(kernel);
    const next = current.filter((entry) => entry.id !== task!.id);
    if (next.length >= 128)
        throw new RangeError('Task budget');
    tasks.set(kernel, [...next, task!]);
    publish(kernel);
    return structuredClone(task!);
}
export function deleteTask(kernel: EditorKernel, id: string) {
    const current = captureTasks(kernel);
    if (!current.some((task) => task.id === id))
        throw new RangeError('Unknown task');
    tasks.set(kernel, current.filter((task) => task.id !== id));
    publish(kernel);
}
