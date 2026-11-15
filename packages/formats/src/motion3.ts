import type { MotionClip, MotionKey } from '../../model/src/motion';
const modes = ['linear', 'bezier', 'stepped', 'inverse-stepped'] as const;
function obj(v: unknown, allowed: string[], required = allowed): Record<string, unknown> {
    if (!v ||
        typeof v !== 'object' ||
        Array.isArray(v) ||
        required.some((k) => !(k in v)) ||
        Object.keys(v).some((k) => !allowed.includes(k)))
        throw new RangeError('Unsupported motion3 fields');
    return v as Record<string, unknown>;
}
function num(v: unknown): number {
    if (typeof v !== 'number' || !Number.isFinite(v))
        throw new RangeError('Invalid motion3 number');
    return v;
}
function fade(v: unknown): number {
    const value = num(v);
    if (value < 0 || value > 3600)
        throw new RangeError('Invalid motion fade');
    return value;
}
export function importMotion3(input: unknown, id: string, name: string): MotionClip {
    const root = obj(input, ['Version', 'Meta', 'Curves', 'UserData', 'FadeInTime', 'FadeOutTime'], ['Version', 'Meta', 'Curves']);
    if (root.Version !== 3)
        throw new RangeError('Motion3 version must be 3');
    const meta = obj(root.Meta, [
        'Duration',
        'Fps',
        'Loop',
        'AreBeziersRestricted',
        'CurveCount',
        'TotalSegmentCount',
        'TotalPointCount',
        'UserDataCount',
        'TotalUserDataSize',
    ], ['Duration', 'Fps', 'Loop', 'CurveCount', 'TotalSegmentCount', 'TotalPointCount']);
    if (typeof meta.Loop !== 'boolean' ||
        num(meta.Fps) < 1 ||
        num(meta.Fps) > 120 ||
        (meta.AreBeziersRestricted !== undefined && typeof meta.AreBeziersRestricted !== 'boolean'))
        throw new RangeError('Invalid motion3 metadata');
    const rawEvents = root.UserData ?? [];
    if (!Array.isArray(rawEvents) || rawEvents.length > 4096)
        throw new RangeError('Event budget');
    let eventBytes = 0, lastTime = -1;
    const events = rawEvents.map((raw) => {
        const e = obj(raw, ['Time', 'Value']), time = num(e.Time);
        if (time < 0 || time > num(meta.Duration) || time < lastTime || typeof e.Value !== 'string')
            throw new RangeError('Invalid motion event');
        lastTime = time;
        eventBytes += new TextEncoder().encode(e.Value).length;
        if (eventBytes > 65536)
            throw new RangeError('Event byte budget');
        return { time, value: e.Value };
    });
    if ((meta.UserDataCount !== undefined && meta.UserDataCount !== events.length) ||
        (meta.TotalUserDataSize !== undefined && meta.TotalUserDataSize !== eventBytes))
        throw new RangeError('Event inventory mismatch');
    if (!Array.isArray(root.Curves) ||
        root.Curves.length > 256 ||
        meta.CurveCount !== root.Curves.length)
        throw new RangeError('Motion curve count');
    let segments = 0, points = 0;
    const curves = root.Curves.map((raw) => {
        const c = obj(raw, ['Target', 'Id', 'Segments', 'FadeInTime', 'FadeOutTime'], ['Target', 'Id', 'Segments']);
        if (c.Target !== 'Parameter' ||
            typeof c.Id !== 'string' ||
            !c.Id ||
            !Array.isArray(c.Segments) ||
            c.Segments.length < 2 ||
            c.Segments.length > 28674)
            throw new RangeError('Unsupported motion3 curve');
        const data = c.Segments.map(num);
        let at = 2;
        const key = (time: number, value: number): MotionKey => ({
            time,
            value,
            interpolation: 'linear',
            outHandle: [1 / 3, 0],
            inHandle: [1 / 3, 0],
        });
        const keys = [key(data[0]!, data[1]!)];
        points++;
        while (at < data.length) {
            const mode = data[at++]!;
            if (!Number.isInteger(mode) || mode < 0 || mode > 3)
                throw new RangeError('Unknown segment');
            const count = mode === 1 ? 6 : 2;
            if (at + count > data.length)
                throw new RangeError('Truncated motion segment');
            const previous = keys.at(-1)!, time = data[at + count - 2]!, value = data[at + count - 1]!, span = time - previous.time;
            if (span <= 0)
                throw new RangeError('Motion times must increase');
            previous.interpolation = modes[mode]!;
            const next = key(time, value);
            if (mode === 1) {
                const x1 = (data[at]! - previous.time) / span, x2 = (time - data[at + 2]!) / span;
                if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1)
                    throw new RangeError('Bezier handles outside segment');
                previous.outHandle = [x1, data[at + 1]! - previous.value];
                next.inHandle = [x2, data[at + 3]! - value];
            }
            keys.push(next);
            segments++;
            points += mode === 1 ? 3 : 1;
            at += count;
            if (keys.length > 4096 || points > 196608)
                throw new RangeError('Motion point budget');
        }
        const curveFade = (v: unknown) => {
            const f = num(v);
            if (f < -1 || f > 3600)
                throw new RangeError('Invalid curve fade');
            return f;
        };
        return {
            parameterId: c.Id,
            keys,
            ...(c.FadeInTime !== undefined ? { fadeIn: curveFade(c.FadeInTime) } : {}),
            ...(c.FadeOutTime !== undefined ? { fadeOut: curveFade(c.FadeOutTime) } : {}),
        };
    });
    if (meta.TotalSegmentCount !== segments || meta.TotalPointCount !== points)
        throw new RangeError('Motion segment inventory mismatch');
    return {
        id,
        name,
        duration: num(meta.Duration),
        fps: num(meta.Fps),
        loop: meta.Loop,
        curves,
        ...(root.FadeInTime !== undefined ? { fadeIn: fade(root.FadeInTime) } : {}),
        ...(root.FadeOutTime !== undefined ? { fadeOut: fade(root.FadeOutTime) } : {}),
        ...(events.length ? { events } : {}),
    };
}
export function exportMotion3(motion: MotionClip): unknown {
    let segmentCount = 0, pointCount = 0;
    const curves = motion.curves.map((curve) => {
        const first = curve.keys[0]!;
        const segments: number[] = [first.time, first.value];
        pointCount++;
        for (let i = 0; i < curve.keys.length - 1; i++) {
            const a = curve.keys[i]!, b = curve.keys[i + 1]!, span = b.time - a.time, type = modes.indexOf(a.interpolation);
            segments.push(type);
            if (type === 1)
                segments.push(a.time + a.outHandle[0] * span, a.value + a.outHandle[1], b.time - b.inHandle[0] * span, b.value + b.inHandle[1]);
            segments.push(b.time, b.value);
            segmentCount++;
            pointCount += type === 1 ? 3 : 1;
        }
        return {
            Target: 'Parameter',
            Id: curve.parameterId,
            Segments: segments,
            ...(curve.fadeIn !== undefined ? { FadeInTime: curve.fadeIn } : {}),
            ...(curve.fadeOut !== undefined ? { FadeOutTime: curve.fadeOut } : {}),
        };
    });
    return {
        Version: 3,
        ...(motion.fadeIn !== undefined ? { FadeInTime: motion.fadeIn } : {}),
        ...(motion.fadeOut !== undefined ? { FadeOutTime: motion.fadeOut } : {}),
        Meta: {
            Duration: motion.duration,
            Fps: motion.fps ?? 30,
            Loop: motion.loop,
            AreBeziersRestricted: false,
            CurveCount: curves.length,
            TotalSegmentCount: segmentCount,
            TotalPointCount: pointCount,
            UserDataCount: motion.events?.length ?? 0,
            TotalUserDataSize: (motion.events ?? []).reduce((sum, e) => sum + new TextEncoder().encode(e.value).length, 0),
        },
        Curves: curves,
        UserData: (motion.events ?? []).map((e) => ({ Time: e.time, Value: e.value })),
    };
}
