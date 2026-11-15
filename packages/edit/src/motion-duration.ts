import type { MotionClip, MotionKey } from '../../model/src/motion';
export function withMotionDuration(clip: MotionClip, duration: number): MotionClip {
    if (!Number.isFinite(duration) || duration <= 0 || duration > 3600)
        throw new RangeError('Invalid duration');
    if (duration >= clip.duration)
        return { ...clip, duration };
    const trim = (keys: readonly MotionKey[]): readonly MotionKey[] => {
        if (keys.every((k) => k.time <= duration))
            return keys;
        if (keys.some((k) => Math.abs(k.time - duration) < 1e-4))
            return keys.filter((k) => k.time <= duration).map((k) => ({ ...k }));
        const index = keys.findIndex((k) => k.time > duration);
        if (index <= 0)
            return keys.length ? [{ ...keys[0]!, time: duration }] : [];
        const left = keys[index - 1]!, right = keys[index]!, span = right.time - left.time;
        const fraction = (duration - left.time) / span;
        let start = { ...left }, end = { ...right, time: duration, interpolation: left.interpolation };
        if (left.interpolation !== 'bezier') {
            end.value =
                left.interpolation === 'stepped'
                    ? left.value
                    : left.interpolation === 'inverse-stepped'
                        ? right.value
                        : left.value + (right.value - left.value) * fraction;
        }
        else {
            const a = [left.time, left.value], b = [left.time + left.outHandle[0] * span, left.value + left.outHandle[1]], c = [right.time - right.inHandle[0] * span, right.value + right.inHandle[1]], d = [right.time, right.value];
            const cubic = (u: number) => (1 - u) ** 3 * a[0]! +
                3 * (1 - u) ** 2 * u * b[0]! +
                3 * (1 - u) * u * u * c[0]! +
                u ** 3 * d[0]!;
            let lo = 0, hi = 1;
            for (let i = 0; i < 28; i++) {
                const mid = (lo + hi) / 2;
                if (cubic(mid) < duration)
                    lo = mid;
                else
                    hi = mid;
            }
            const u = (lo + hi) / 2;
            const lerp = (p: number[], q: number[]) => p.map((v, i) => v + (q[i]! - v) * u);
            const q1 = lerp(a, b), r1 = lerp(b, c), r2 = lerp(c, d), q2 = lerp(q1, r1), r3 = lerp(r1, r2), cut = lerp(q2, r3);
            const retained = Math.max(1e-4, duration - left.time);
            start = {
                ...left,
                outHandle: [Math.max(0, Math.min(1, (q1[0]! - left.time) / retained)), q1[1]! - left.value],
            };
            end = {
                ...end,
                value: cut[1]!,
                inHandle: [Math.max(0, Math.min(1, (duration - q2[0]!) / retained)), q2[1]! - cut[1]!],
                outHandle: [1 / 3, 0],
            };
        }
        return [...keys.slice(0, index - 1), start, end];
    };
    return {
        ...clip,
        duration,
        events: clip.events?.filter((e) => e.time <= duration),
        curves: clip.curves.map((c) => ({ ...c, keys: trim(c.keys) })),
    };
}
