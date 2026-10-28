import type { EditorDocument } from '../../model/src/document';
import { validateRigPhysics, type PhysicsOutput } from '../../model/src/rig-physics';
const f = Math.fround;
const direction = (ax: number, ay: number, bx: number, by: number) => {
    let r = f(f(Math.atan2(by, bx)) - f(Math.atan2(ay, ax)));
    while (r < -Math.PI)
        r = f(r + f(Math.PI * 2));
    while (r > Math.PI)
        r = f(r - f(Math.PI * 2));
    return r;
};
export class RigPhysicsEngine {
    private remaining = 0;
    private initialized = false;
    private input: Record<string, number> = {};
    private cache: Record<string, number> = {};
    private readonly strands;
    private readonly ranges;
    private readonly touched;
    constructor(private readonly doc: EditorDocument) {
        validateRigPhysics(doc);
        this.doc = structuredClone(doc);
        if (this.doc.rigPhysics) {
            const round = (v: unknown): unknown => typeof v === 'number'
                ? f(v)
                : Array.isArray(v)
                    ? v.map(round)
                    : v && typeof v === 'object'
                        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)]))
                        : v;
            this.doc.rigPhysics = round(this.doc.rigPhysics) as typeof this.doc.rigPhysics;
        }
        doc = this.doc;
        this.ranges = new Map(doc.parameters.map((p) => [p.id, p]));
        this.strands = (doc.rigPhysics?.groups ?? []).map((g) => ({
            g,
            x: new Float32Array(g.segments.length + 1),
            y: new Float32Array(g.segments.length + 1),
            vx: new Float32Array(g.segments.length + 1),
            vy: new Float32Array(g.segments.length + 1),
            gx: new Float32Array(g.segments.length + 1),
            gy: new Float32Array(g.segments.length + 1),
            current: new Float32Array(g.outputs.length),
            previous: new Float32Array(g.outputs.length),
        }));
        this.touched = [
            ...new Set(this.strands.flatMap((s) => [...s.g.inputs, ...s.g.outputs].map((l) => l.parameter))),
        ];
        this.reset();
    }
    reset(): void {
        this.remaining = 0;
        this.initialized = false;
        this.input = {};
        this.cache = {};
        for (const s of this.strands) {
            s.x.fill(0);
            s.vx.fill(0);
            s.vy.fill(0);
            s.gx.fill(0);
            s.gy.fill(1);
            s.current.fill(0);
            s.previous.fill(0);
            s.y[0] = 0;
            for (let i = 1; i < s.y.length; i++)
                s.y[i] = f(s.y[i - 1]! + s.g.segments[i - 1]!.length);
        }
    }
    private write(values: Record<string, number>, o: PhysicsOutput, raw: number): void {
        const p = this.ranges.get(o.parameter)!;
        const scaled = f(raw * (o.type === 'angle' ? o.scale : 0));
        const value = Math.max(p.min, Math.min(p.max, scaled));
        const weight = f(o.weight / 100);
        values[o.parameter] =
            weight >= 1
                ? value
                : f(f((values[o.parameter] ?? p.defaultValue) * f(1 - weight)) + f(value * weight));
    }
    private normalize(value: number, id: string, min: number, max: number, def: number, reflect: boolean): number {
        const p = this.ranges.get(id)!;
        const v = Math.max(p.min, Math.min(p.max, value));
        const mid = f(p.min + f(f(p.max - p.min) / 2));
        const delta = f(v - mid);
        let result = def;
        if (delta > 0 && p.max !== mid)
            result = f(f(delta * f(f(max - def) / f(p.max - mid))) + def);
        if (delta < 0 && p.min !== mid)
            result = f(f(delta * f(f(min - def) / f(p.min - mid))) + def);
        return reflect ? result : -result;
    }
    private step(s: (typeof this.strands)[number], dt: number): void {
        const n = s.g.normalization;
        let tx = 0, ty = 0, angle = 0;
        for (const l of s.g.inputs) {
            const v = this.cache[l.parameter] ?? this.ranges.get(l.parameter)!.defaultValue;
            const weight = f(l.weight / 100);
            if (l.type === 'x')
                tx = f(tx +
                    f(this.normalize(v, l.parameter, n.positionMin, n.positionMax, n.positionDefault, l.reflect) * weight));
            else
                angle = f(angle +
                    f(this.normalize(v, l.parameter, n.angleMin, n.angleMax, n.angleDefault, l.reflect) *
                        weight));
        }
        const radians = f(f(-angle * f(Math.PI)) / 180);
        tx = f(f(tx * f(Math.cos(radians))) - f(ty * f(Math.sin(radians))));
        ty = f(f(tx * f(Math.sin(radians))) + f(ty * f(Math.cos(radians))));
        s.x[0] = tx;
        s.y[0] = ty;
        const a = f(f(angle * f(Math.PI)) / 180);
        let gx = f(Math.sin(a)), gy = f(Math.cos(a));
        const length = f(Math.sqrt(f(f(gx * gx) + f(gy * gy))));
        gx = f(gx / length);
        gy = f(gy / length);
        for (let i = 1; i < s.x.length; i++) {
            const segment = s.g.segments[i - 1]!;
            const oldX = s.x[i]!, oldY = s.y[i]!;
            const delay = f(f(segment.delay * dt) * 30);
            let dx = f(oldX - s.x[i - 1]!), dy = f(oldY - s.y[i - 1]!);
            const r = f(direction(s.gx[i]!, s.gy[i]!, gx, gy) / 5);
            dx = f(f(f(Math.cos(r)) * dx) - f(dy * f(Math.sin(r))));
            dy = f(f(f(Math.sin(r)) * dx) + f(dy * f(Math.cos(r))));
            let px = f(f(f(s.x[i - 1]! + dx) + f(s.vx[i]! * delay)) +
                f(f(f(gx * segment.acceleration) * delay) * delay));
            let py = f(f(f(s.y[i - 1]! + dy) + f(s.vy[i]! * delay)) +
                f(f(f(gy * segment.acceleration) * delay) * delay));
            let nx = f(px - s.x[i - 1]!), ny = f(py - s.y[i - 1]!);
            const len = f(Math.sqrt(f(f(nx * nx) + f(ny * ny))));
            if (len > 0) {
                nx = f(nx / len);
                ny = f(ny / len);
            }
            else {
                nx = 0;
                ny = 1;
            }
            px = f(s.x[i - 1]! + f(nx * segment.length));
            py = f(s.y[i - 1]! + f(ny * segment.length));
            if (Math.abs(px) < f(0.001 * n.positionMax))
                px = 0;
            s.x[i] = px;
            s.y[i] = py;
            if (delay !== 0) {
                s.vx[i] = f(f(f(px - oldX) / delay) * segment.mobility);
                s.vy[i] = f(f(f(py - oldY) / delay) * segment.mobility);
            }
            s.gx[i] = gx;
            s.gy[i] = gy;
        }
    }
    evaluate(parameters: Record<string, number>, delta: number, signal?: AbortSignal): void {
        if (!Number.isFinite(delta) || delta < 0 || delta > 5)
            throw new RangeError('Physics frame budget');
        if (signal?.aborted)
            throw new DOMException('Cancelled', 'AbortError');
        if (delta === 0)
            return;
        if (!this.initialized) {
            for (const id of this.touched)
                this.input[id] = this.cache[id] = f(parameters[id] ?? this.ranges.get(id)!.defaultValue);
            this.initialized = true;
        }
        this.remaining = f(this.remaining + f(delta));
        if (this.remaining > 5)
            this.remaining = 0;
        const fps = this.doc.rigPhysics?.fps;
        const dt = fps == null ? f(delta) : f(1 / fps);
        let steps = 0;
        while (this.remaining >= dt) {
            if (++steps > 1200)
                throw new RangeError('Physics step budget');
            if (signal?.aborted)
                throw new DOMException('Cancelled', 'AbortError');
            const weight = f(dt / this.remaining);
            for (const id of this.touched)
                this.cache[id] = this.input[id] = f(f(this.input[id]! * f(1 - weight)) +
                    f(f(parameters[id] ?? this.ranges.get(id)!.defaultValue) * weight));
            for (const s of this.strands) {
                s.previous.set(s.current);
                this.step(s, dt);
                s.g.outputs.forEach((o, k) => {
                    const i = o.vertex;
                    let value = o.type === 'x'
                        ? f(s.x[i]! - s.x[i - 1]!)
                        : direction(i >= 2 ? f(s.x[i - 1]! - s.x[i - 2]!) : 0, i >= 2 ? f(s.y[i - 1]! - s.y[i - 2]!) : 1, f(s.x[i]! - s.x[i - 1]!), f(s.y[i]! - s.y[i - 1]!));
                    if (o.reflect)
                        value = -value;
                    s.current[k] = value;
                    this.write(this.cache, o, value);
                });
            }
            this.remaining = f(this.remaining - dt);
        }
        const alpha = f(this.remaining / dt);
        for (const s of this.strands)
            s.g.outputs.forEach((o, k) => this.write(parameters, o, f(f(s.previous[k]! * f(1 - alpha)) + f(s.current[k]! * alpha))));
    }
}
