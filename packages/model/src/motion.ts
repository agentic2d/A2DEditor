import type { EditorDocument } from './document';
export interface MotionKey {
    time: number;
    value: number;
    interpolation: 'linear' | 'stepped' | 'inverse-stepped' | 'bezier';
    outHandle: readonly [
        number,
        number
    ];
    inHandle: readonly [
        number,
        number
    ];
}
export interface MotionClip {
    fps?: number;
    fadeIn?: number;
    fadeOut?: number;
    events?: readonly {
        time: number;
        value: string;
    }[];
    id: string;
    name: string;
    duration: number;
    loop: boolean;
    curves: readonly {
        fadeIn?: number;
        fadeOut?: number;
        parameterId: string;
        keys: readonly MotionKey[];
    }[];
}
export function validateMotions(doc: EditorDocument): void {
    const motions = doc.authoring?.motions ?? [];
    if (!Array.isArray(motions) || motions.length > 128)
        throw new RangeError('Motion budget');
    const ids = new Set<string>();
    let count = 0;
    const exact = (v: unknown, keys: string[]) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            Object.keys(v).sort().join('|') !== keys.sort().join('|'))
            throw new RangeError('Invalid motion fields');
    };
    for (const m of motions) {
        exact(m, [
            'id',
            'name',
            'duration',
            'loop',
            'curves',
            ...(m.fps !== undefined ? ['fps'] : []),
            ...(m.events !== undefined ? ['events'] : []),
            ...(m.fadeIn !== undefined ? ['fadeIn'] : []),
            ...(m.fadeOut !== undefined ? ['fadeOut'] : []),
        ]);
        if (m.fps !== undefined && (!Number.isFinite(m.fps) || m.fps < 1 || m.fps > 120))
            throw new RangeError('Invalid motion FPS');
        for (const fade of [m.fadeIn, m.fadeOut])
            if (fade !== undefined && (!Number.isFinite(fade) || fade < 0 || fade > 3600))
                throw new RangeError('Invalid fade');
        if (m.events !== undefined) {
            if (!Array.isArray(m.events) || m.events.length > 4096)
                throw new RangeError('Motion event budget');
            let previous = -1, bytes = 0;
            for (const e of m.events) {
                exact(e, ['time', 'value']);
                if (!Number.isFinite(e.time) ||
                    e.time < 0 ||
                    e.time > m.duration ||
                    e.time < previous ||
                    typeof e.value !== 'string')
                    throw new RangeError('Invalid motion event');
                previous = e.time;
                bytes += new TextEncoder().encode(e.value).length;
                if (bytes > 65536)
                    throw new RangeError('Motion event byte budget');
            }
        }
        if (typeof m.id !== 'string' ||
            !m.id ||
            m.id.length > 240 ||
            ids.has(m.id) ||
            typeof m.name !== 'string' ||
            !m.name ||
            !Number.isFinite(m.duration) ||
            m.duration <= 0 ||
            m.duration > 3600 ||
            typeof m.loop !== 'boolean' ||
            !Array.isArray(m.curves) ||
            m.curves.length > 256)
            throw new RangeError('Invalid motion');
        ids.add(m.id);
        const parameters = new Set<string>();
        for (const c of m.curves) {
            exact(c, [
                'parameterId',
                'keys',
                ...(c.fadeIn !== undefined ? ['fadeIn'] : []),
                ...(c.fadeOut !== undefined ? ['fadeOut'] : []),
            ]);
            for (const fade of [c.fadeIn, c.fadeOut])
                if (fade !== undefined && (!Number.isFinite(fade) || fade < -1 || fade > 3600))
                    throw new RangeError('Invalid curve fade');
            const p = doc.parameters.find((p) => p.id === c.parameterId);
            if (!p ||
                parameters.has(c.parameterId) ||
                !Array.isArray(c.keys) ||
                !c.keys.length ||
                c.keys.length > 4096)
                throw new RangeError('Invalid motion curve');
            parameters.add(c.parameterId);
            let last = -1;
            for (const k of c.keys) {
                exact(k, ['time', 'value', 'interpolation', 'outHandle', 'inHandle']);
                if (++count > 65536 ||
                    !Number.isFinite(k.time) ||
                    k.time < 0 ||
                    k.time > m.duration ||
                    k.time <= last ||
                    !Number.isFinite(k.value) ||
                    k.value < p.min ||
                    k.value > p.max ||
                    !['linear', 'stepped', 'inverse-stepped', 'bezier'].includes(k.interpolation))
                    throw new RangeError('Invalid motion key');
                last = k.time;
                for (const h of [k.outHandle, k.inHandle])
                    if (!Array.isArray(h) ||
                        h.length !== 2 ||
                        !h.every(Number.isFinite) ||
                        h[0] < 0 ||
                        h[0] > 1)
                        throw new RangeError('Invalid motion handle');
            }
        }
    }
}
