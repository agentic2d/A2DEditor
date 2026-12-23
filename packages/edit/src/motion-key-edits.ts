import { withMotionDuration } from './motion-duration';
import type { MotionClip, MotionKey } from '../../model/src/motion';
const EPSILON = 1e-4;
export interface MotionKeyRef {
    parameterId: string;
    time: number;
}
export type MotionKeyEdit = {
    action: 'duration';
    duration: number;
} | {
    action: 'pose';
    values: Record<string, number>;
    initialValues?: Record<string, number>;
    time: number;
} | {
    action: 'autoKey';
    values: Record<string, number>;
    initialValues?: Record<string, number>;
    time: number;
} | {
    action: 'scale';
    selection: MotionKeyRef[];
    anchorTime: number;
    anchorValue: number;
    timeScale: number;
    valueScale: number;
} | {
    action: 'paste';
    keys: {
        parameterId: string;
        key: MotionKey;
    }[];
    at: number;
    valueOffset: number;
} | {
    action: 'simplify';
    parameterIds: string[];
    tolerance: number;
} | {
    action: 'set';
    parameterId: string;
    key: MotionKey;
} | {
    action: 'move';
    selection: MotionKeyRef[];
    deltaTime: number;
    deltaValue: number;
    snap: number;
} | {
    action: 'delete';
    selection: MotionKeyRef[];
} | {
    action: 'interpolation';
    selection: MotionKeyRef[];
    interpolation: MotionKey['interpolation'];
};
function normalized(keys: readonly MotionKey[]): MotionKey[] {
    const result: MotionKey[] = [];
    for (const key of [...keys].sort((a, b) => a.time - b.time)) {
        if (result.length && Math.abs(result.at(-1)!.time - key.time) < EPSILON)
            result[result.length - 1] = key;
        else
            result.push(key);
    }
    return result;
}
export function editMotionKeys(clip: MotionClip, edit: MotionKeyEdit): MotionClip {
    if (edit.action === 'duration')
        return withMotionDuration(clip, edit.duration);
    if (edit.action === 'pose' || edit.action === 'autoKey') {
        let result = clip;
        const at = Math.max(0, Math.min(clip.duration, edit.time));
        for (const [parameterId, value] of Object.entries(edit.values)) {
            if (!Number.isFinite(value))
                continue;
            const curve = result.curves.find((c) => c.parameterId === parameterId);
            if (edit.action === 'autoKey' &&
                at > EPSILON &&
                !curve?.keys.some((k) => k.time <= EPSILON)) {
                result = editMotionKeys(result, {
                    action: 'set',
                    parameterId,
                    key: basicKey(0, edit.initialValues?.[parameterId] ?? 0),
                });
            }
            const previous = curve?.keys.find((k) => Math.abs(k.time - at) < EPSILON);
            result = editMotionKeys(result, {
                action: 'set',
                parameterId,
                key: previous
                    ? { ...previous, value }
                    : basicKey(edit.action === 'autoKey' && !curve && at <= EPSILON ? 0 : at, value),
            });
        }
        return result;
    }
    if (edit.action === 'paste') {
        if (!edit.keys.length)
            return clip;
        return edit.keys.reduce((next, { parameterId, key }) => editMotionKeys(next, {
            action: 'set',
            parameterId,
            key: {
                ...key,
                time: Math.max(0, Math.min(clip.duration, edit.at + key.time)),
                value: key.value + edit.valueOffset,
            },
        }), clip);
    }
    if (edit.action === 'simplify') {
        return {
            ...clip,
            curves: clip.curves.map((c) => {
                if (!edit.parameterIds.includes(c.parameterId) || c.keys.length <= 2)
                    return c;
                const kept: MotionKey[] = [];
                for (let i = 0; i < c.keys.length; i++) {
                    const k = c.keys[i]!, next = c.keys[i + 1], previous = kept.at(-1);
                    if (next &&
                        previous &&
                        k.interpolation === 'linear' &&
                        previous.interpolation === 'linear') {
                        const predicted = previous.value +
                            ((next.value - previous.value) * (k.time - previous.time)) /
                                Math.max(EPSILON, next.time - previous.time);
                        if (Math.abs(k.value - predicted) <= edit.tolerance)
                            continue;
                    }
                    kept.push(k);
                }
                return { ...c, keys: kept };
            }),
        };
    }
    if (edit.action === 'set') {
        if (edit.key.time < 0 || edit.key.time > clip.duration)
            throw new RangeError('Key outside motion duration');
        const curve = clip.curves.find((c) => c.parameterId === edit.parameterId);
        const next = {
            ...(curve ?? { parameterId: edit.parameterId }),
            keys: normalized([...(curve?.keys ?? []), structuredClone(edit.key)]),
        };
        return {
            ...clip,
            curves: curve ? clip.curves.map((c) => (c === curve ? next : c)) : [...clip.curves, next],
        };
    }
    const selected = (parameterId: string, key: MotionKey) => edit.selection.some((ref) => ref.parameterId === parameterId && Math.abs(ref.time - key.time) < EPSILON);
    if (!edit.selection.length ||
        edit.selection.some((ref) => !clip.curves.some((c) => c.parameterId === ref.parameterId &&
            c.keys.some((k) => Math.abs(k.time - ref.time) < EPSILON))))
        throw new RangeError('Motion key selection not found');
    if (edit.action === 'scale') {
        return {
            ...clip,
            curves: clip.curves.map((c) => ({
                ...c,
                keys: normalized(c.keys.map((k) => selected(c.parameterId, k)
                    ? {
                        ...k,
                        time: Math.max(0, Math.min(clip.duration, edit.anchorTime +
                            (k.time - edit.anchorTime) * Math.max(0.001, edit.timeScale))),
                        value: edit.anchorValue +
                            (k.value - edit.anchorValue) * Math.max(0.001, edit.valueScale),
                    }
                    : k)),
            })),
        };
    }
    const picked = clip.curves.flatMap((c) => c.keys.filter((k) => selected(c.parameterId, k)));
    const shift = edit.action === 'move'
        ? Math.max(-Math.min(...picked.map((k) => k.time)), Math.min(clip.duration - Math.max(...picked.map((k) => k.time)), edit.deltaTime))
        : 0;
    return {
        ...clip,
        curves: clip.curves
            .map((curve) => {
            const moving = curve.keys.filter((k) => selected(curve.parameterId, k));
            if (!moving.length)
                return curve;
            if (edit.action === 'delete')
                return { ...curve, keys: curve.keys.filter((k) => !selected(curve.parameterId, k)) };
            if (edit.action === 'interpolation')
                return {
                    ...curve,
                    keys: curve.keys.map((k) => selected(curve.parameterId, k) ? { ...k, interpolation: edit.interpolation } : k),
                };
            const moved = moving.map((key) => {
                let time = Math.max(0, Math.min(clip.duration, key.time + shift));
                if (edit.snap > 0)
                    time = Math.max(0, Math.min(clip.duration, Math.floor(time / edit.snap + 0.5) * edit.snap));
                return { ...key, time, value: key.value + edit.deltaValue };
            });
            return {
                ...curve,
                keys: normalized([
                    ...curve.keys.filter((k) => !selected(curve.parameterId, k)),
                    ...moved,
                ]),
            };
        })
            .filter((curve) => curve.keys.length),
    };
}
export function copyMotionKeys(clip: MotionClip, selection: readonly MotionKeyRef[]): {
    parameterId: string;
    key: MotionKey;
}[] {
    const picked = clip.curves.flatMap((curve) => curve.keys
        .filter((key) => selection.some((ref) => ref.parameterId === curve.parameterId && Math.abs(ref.time - key.time) < EPSILON))
        .map((key) => ({ parameterId: curve.parameterId, key })));
    if (!picked.length)
        return [];
    const start = Math.min(...picked.map((item) => item.key.time));
    return picked.map((item) => ({
        parameterId: item.parameterId,
        key: { ...structuredClone(item.key), time: item.key.time - start },
    }));
}
export function pasteMotionKeys(clip: MotionClip, keys: readonly {
    parameterId: string;
    key: MotionKey;
}[], at: number): MotionClip {
    if (!Number.isFinite(at) || keys.some((item) => !Number.isFinite(item.key.time)))
        throw new RangeError('Invalid paste time');
    return keys.reduce((next, item) => editMotionKeys(next, {
        action: 'set',
        parameterId: item.parameterId,
        key: {
            ...structuredClone(item.key),
            time: Math.max(0, Math.min(clip.duration, at + item.key.time)),
        },
    }), clip);
}
function basicKey(time: number, value: number): MotionKey {
    return { time, value, interpolation: 'linear', outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] };
}
export function motionKeyTimes(refs: readonly MotionKeyRef[]) {
    const result = new Map<string, Set<number>>();
    for (const { parameterId, time } of refs) {
        let times = result.get(parameterId);
        if (!times)
            result.set(parameterId, (times = new Set()));
        times.add(time);
    }
    return result;
}
export function curveKeyDrag(clip: MotionClip, refs: MotionKeyRef[], parameters: readonly {
    id: string;
    min: number;
    max: number;
}[]) {
    const ranges = new Map(parameters.map((p) => [p.id, p]));
    const times = motionKeyTimes(refs);
    let first = clip.duration, last = 0;
    for (const { time } of refs) {
        first = Math.min(first, time);
        last = Math.max(last, time);
    }
    const tracks = clip.curves.map((curve) => {
        const set = times.get(curve.parameterId);
        if (!set)
            return null;
        const moving = curve.keys.filter((k) => set.has(k.time));
        if (moving.length !== set.size)
            throw new RangeError('Motion key selection not found');
        return {
            moving,
            stationary: curve.keys.filter((k) => !set.has(k.time)),
            range: ranges.get(curve.parameterId)!,
        };
    });
    if (tracks.filter(Boolean).length !== times.size)
        throw new RangeError('Motion curve not found');
    return (dt: number, dv: number) => {
        const shift = Math.max(-first, Math.min(clip.duration - last, dt));
        const selection: MotionKeyRef[] = [];
        let changed = false;
        const curves = clip.curves.map((curve, i) => {
            const track = tracks[i];
            if (!track)
                return curve;
            const { min, max } = track.range;
            const moved = track.moving.map((key) => {
                const time = Math.max(0, Math.min(clip.duration, key.time + shift));
                const value = Math.max(min, Math.min(max, key.value + dv * (max - min)));
                if (time !== key.time || value !== key.value)
                    changed = true;
                selection.push({ parameterId: curve.parameterId, time });
                return { ...key, time, value };
            });
            return { ...curve, keys: normalized([...track.stationary, ...moved]) };
        });
        return { clip: changed ? { ...clip, curves } : clip, selection };
    };
}
