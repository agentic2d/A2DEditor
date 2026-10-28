import type { EditorDocument } from '../../model/src/document';
import type { MotionKey } from '../../model/src/motion';
const cubic = (a: number, b: number, c: number, d: number, t: number) => {
    const s = 1 - t;
    return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
};
export function sampleCurve(keys: readonly MotionKey[], time: number): number {
    if (time <= keys[0]!.time)
        return keys[0]!.value;
    if (time >= keys.at(-1)!.time)
        return keys.at(-1)!.value;
    let i = 0;
    while (keys[i + 1]!.time <= time)
        i++;
    const a = keys[i]!, b = keys[i + 1]!, span = b.time - a.time;
    if (time === a.time)
        return a.value;
    if (a.interpolation === 'stepped')
        return a.value;
    if (a.interpolation === 'inverse-stepped')
        return b.value;
    const fraction = (time - a.time) / span;
    if (a.interpolation === 'linear')
        return a.value + (b.value - a.value) * fraction;
    let lo = 0, hi = 1;
    for (let n = 0; n < 40; n++) {
        const mid = (lo + hi) / 2;
        if (cubic(0, a.outHandle[0], 1 - b.inHandle[0], 1, mid) < fraction)
            lo = mid;
        else
            hi = mid;
    }
    return cubic(a.value, a.value + a.outHandle[1], b.value + b.inHandle[1], b.value, (lo + hi) / 2);
}
export function sampleMotion(doc: EditorDocument, id: string, time: number): Record<string, number> {
    if (!Number.isFinite(time))
        throw new RangeError('Invalid motion time');
    const motion = doc.authoring?.motions?.find((m) => m.id === id);
    if (!motion)
        throw new RangeError('Missing motion');
    const t = motion.loop
        ? ((time % motion.duration) + motion.duration) % motion.duration
        : Math.max(0, Math.min(motion.duration, time));
    const values = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    for (const curve of motion.curves) {
        const p = doc.parameters.find((p) => p.id === curve.parameterId)!;
        values[p.id] = Math.max(p.min, Math.min(p.max, sampleCurve(curve.keys, t)));
    }
    return values;
}
export function motionEvents(doc: EditorDocument, id: string, from: number, to: number): {
    time: number;
    value: string;
}[] {
    const clip = doc.authoring?.motions?.find((m) => m.id === id);
    if (!clip)
        throw new RangeError('Missing motion');
    if (!Number.isFinite(from) || !Number.isFinite(to) || from < 0 || to < from || to > 86400)
        throw new RangeError('Invalid event interval');
    const result: {
        time: number;
        value: string;
    }[] = [];
    if (!clip.events?.length)
        return result;
    const first = clip.loop ? Math.floor(from / clip.duration) : 0, last = clip.loop ? Math.floor(to / clip.duration) : 0;
    if (last - first > 4096)
        throw new RangeError('Event loop budget');
    for (let cycle = first; cycle <= last; cycle++)
        for (const e of clip.events) {
            const time = cycle * clip.duration + e.time;
            if (time > from && time <= to) {
                if (result.length >= 4096)
                    throw new RangeError('Event output budget');
                result.push({ time, value: e.value });
            }
        }
    return result.sort((a, b) => a.time - b.time);
}
export interface MotionLayer {
    motionId: string;
    time: number;
    weight: number;
    mode: 'override' | 'additive';
}
export function mixMotions(doc: EditorDocument, layers: readonly MotionLayer[]): Record<string, number> {
    if (!layers.length || layers.length > 16)
        throw new RangeError('Motion layer budget');
    const values = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const ease = (t: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;
    for (const layer of layers) {
        if (!Number.isFinite(layer.time) ||
            layer.time < 0 ||
            !Number.isFinite(layer.weight) ||
            layer.weight < 0 ||
            layer.weight > 1 ||
            !['override', 'additive'].includes(layer.mode))
            throw new RangeError('Invalid motion layer');
        const motion = doc.authoring?.motions?.find((m) => m.id === layer.motionId);
        if (!motion)
            throw new RangeError('Missing motion');
        const sampled = sampleMotion(doc, layer.motionId, layer.time);
        for (const c of motion.curves) {
            const fadeIn = c.fadeIn !== undefined && c.fadeIn >= 0 ? c.fadeIn : motion.fadeIn, fadeOut = c.fadeOut !== undefined && c.fadeOut >= 0 ? c.fadeOut : motion.fadeOut;
            const incoming = fadeIn ? ease(layer.time / fadeIn) : 1, outgoing = !motion.loop && fadeOut ? ease((motion.duration - layer.time) / fadeOut) : 1, weight = layer.weight * incoming * outgoing;
            const p = doc.parameters.find((p) => p.id === c.parameterId)!;
            const next = layer.mode === 'override'
                ? values[p.id]! + (sampled[p.id]! - values[p.id]!) * weight
                : values[p.id]! + (sampled[p.id]! - p.defaultValue) * weight;
            values[p.id] = Math.max(p.min, Math.min(p.max, next));
        }
    }
    return values;
}
