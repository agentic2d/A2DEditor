import { applyCommand } from './commands/registry';
import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
export function recordPoseCommand(doc: EditorDocument, motionId: string, time: number, values: Readonly<Record<string, number>>, initialValues: Readonly<Record<string, number>>, parameterIds?: readonly string[]): EditCommand {
    const motion = doc.authoring?.motions?.find((m) => m.id === motionId);
    if (!motion || !Number.isFinite(time) || time < 0 || time > motion.duration)
        throw new RangeError('Invalid pose recording target');
    const ids = parameterIds ?? Object.keys(values), recorded: Record<string, number> = {}, initial: Record<string, number> = {};
    if (!ids.length || new Set(ids).size !== ids.length)
        throw new RangeError('Select parameters to record');
    for (const id of ids) {
        const p = doc.parameters.find((p) => p.id === id), v = values[id];
        if (!p || typeof v !== 'number' || !Number.isFinite(v) || v < p.min || v > p.max)
            throw new RangeError('Invalid recorded pose parameter');
        const before = initialValues[id] ?? p.defaultValue;
        if (!Number.isFinite(before) || before < p.min || before > p.max)
            throw new RangeError('Invalid initial pose parameter');
        recorded[id] = v;
        initial[id] = before;
    }
    return {
        type: 'motion.keys',
        motionId,
        edit: { action: 'autoKey', values: recorded, initialValues: initial, time },
    };
}
export function recordPoseGesture(base: EditorDocument, commands: readonly EditCommand[], context: {
    motionId: string;
    time: number;
} | null): EditCommand[] {
    if (!context)
        return [...commands];
    const posed = commands.reduce((doc, command) => applyCommand(doc, command), base);
    const initial = Object.fromEntries(base.parameters.map((p) => [p.id, p.defaultValue]));
    const values = Object.fromEntries(posed.parameters
        .filter((p) => p.defaultValue !== initial[p.id])
        .map((p) => [p.id, p.defaultValue]));
    const retained = commands.filter((c) => c.type !== 'pose.values' && c.type !== 'skeleton.ik' && c.type !== 'skeleton.targets.solve');
    return Object.keys(values).length
        ? [...retained, recordPoseCommand(base, context.motionId, context.time, values, initial)]
        : retained;
}
