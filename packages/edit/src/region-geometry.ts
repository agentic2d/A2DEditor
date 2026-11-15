import { exact, number, object } from './commands/schema';
export function vector(value: unknown, size: number): number[] {
    if (!Array.isArray(value) || value.length !== size)
        throw new RangeError('Invalid geometry vector');
    return value.map(number);
}
export function regionWeight(selection: unknown, count: number) {
    if (!object(selection))
        throw new RangeError('Expected region selection');
    exact(selection, ['indices', 'rect', 'center', 'line', 'radius', 'feather', 'hardness']);
    const ids = selection.indices;
    let indices: Set<number> | undefined;
    if (ids !== undefined) {
        if (!Array.isArray(ids) || !ids.length || ids.length > count)
            throw new RangeError('Invalid indices');
        indices = new Set(ids.map((v) => {
            const i = number(v);
            if (!Number.isInteger(i) || i < 0 || i >= count)
                throw new RangeError('Invalid vertex index');
            return i;
        }));
        if (indices.size !== ids.length)
            throw new RangeError('Duplicate vertex index');
    }
    const rect = selection.rect === undefined ? undefined : vector(selection.rect, 4);
    if (rect && (rect[2]! <= 0 || rect[3]! <= 0))
        throw new RangeError('Positive rectangle dimensions required');
    const center = selection.center === undefined ? undefined : vector(selection.center, 2);
    const line = selection.line === undefined ? undefined : vector(selection.line, 4);
    if (center && line)
        throw new RangeError('Choose point or line falloff');
    if (selection.radius !== undefined && !center && !line)
        throw new RangeError('Radius requires point or line');
    if (line && line[0] === line[2] && line[1] === line[3])
        throw new RangeError('Nonzero line required');
    const radius = center || line ? number(selection.radius) : 1;
    if (radius <= 0)
        throw new RangeError('Positive radius required');
    const feather = selection.feather === undefined ? 0 : number(selection.feather);
    const hardness = selection.hardness === undefined ? 0 : number(selection.hardness);
    if (feather < 0 || hardness < 0 || hardness > 0.95)
        throw new RangeError('Invalid feather/hardness');
    if (!indices && !rect && !center && !line)
        throw new RangeError('Explicit region required');
    return (u: number, v: number, index: number) => {
        if (indices && !indices.has(index))
            return 0;
        let w = 1;
        if (rect) {
            const [x, y, width, height] = rect as [
                number,
                number,
                number,
                number
            ];
            const edge = Math.min(u - x, x + width - u, v - y, y + height - v);
            if (edge < 0)
                return 0;
            if (feather > 0) {
                const fade = Math.max(0, Math.min(1, edge / feather));
                w *= fade * fade * (3 - 2 * fade);
            }
        }
        let distance = 0;
        if (center)
            distance = Math.hypot(u - center[0]!, v - center[1]!);
        if (line) {
            const [x, y, x1, y1] = line as [
                number,
                number,
                number,
                number
            ];
            const dx = x1 - x, dy = y1 - y;
            const t = Math.max(0, Math.min(1, ((u - x) * dx + (v - y) * dy) / Math.max(1e-12, dx * dx + dy * dy)));
            distance = Math.hypot(u - x - t * dx, v - y - t * dy);
        }
        if (center || line) {
            const t = 1 - Math.max(0, Math.min(1, (distance / radius - hardness) / (1 - hardness)));
            w *= t * t * (3 - 2 * t);
        }
        return w;
    };
}
export function regionTransform(operation: unknown) {
    if (!object(operation))
        throw new RangeError('Expected sculpt operation');
    const type = operation.type;
    const fields: Record<string, string[]> = {
        translate: ['delta'],
        rotate: ['pivot', 'degrees'],
        scale: ['pivot', 'factors'],
        bend: ['axis', 'amount', 'bounds'],
        curve: ['axis', 'controls', 'bounds'],
        landmarks: ['from', 'to'],
        sway: ['root', 'tip', 'degrees', 'softness', 'root_pin'],
        arc: ['root', 'tip', 'degrees', 'root_pin'],
    };
    if (typeof type !== 'string' || !fields[type])
        throw new RangeError('Unknown sculpt operation');
    exact(operation, ['type', ...fields[type]!]);
    const pivot = type === 'rotate' || type === 'scale' ? vector(operation.pivot, 2) : [0, 0];
    const delta = type === 'translate' ? vector(operation.delta, 2) : [0, 0];
    const factors = type === 'scale' ? vector(operation.factors, 2) : [1, 1];
    if (factors.some((v) => v <= 0))
        throw new RangeError('Positive scale required');
    const radians = ['rotate', 'sway', 'arc'].includes(type)
        ? (number(operation.degrees) * Math.PI) / 180
        : 0;
    const bounds = type === 'bend' || type === 'curve' ? vector(operation.bounds, 4) : [0, 0, 1, 1];
    if (bounds[2]! <= 0 || bounds[3]! <= 0)
        throw new RangeError('Positive bounds required');
    const axis = operation.axis ?? 'x';
    if (axis !== 'x' && axis !== 'y')
        throw new RangeError('Invalid axis');
    const amount = type === 'bend' ? number(operation.amount) : 0;
    const controls = type === 'curve' ? vector(operation.controls, 4) : [0, 0, 0, 0];
    const points = (value: unknown) => {
        if (!Array.isArray(value) || !value.length || value.length > 64)
            throw new RangeError('Landmark budget');
        return value.map((p) => vector(p, 2));
    };
    const from = type === 'landmarks' ? points(operation.from) : [], to = type === 'landmarks' ? points(operation.to) : [];
    if (new Set(from.map((p) => p.join(','))).size !== from.length)
        throw new RangeError('Source landmarks must be distinct');
    if (from.length !== to.length)
        throw new RangeError('Landmark count mismatch');
    const root = type === 'sway' || type === 'arc' ? vector(operation.root, 2) : [0, 0];
    const tip = type === 'sway' || type === 'arc' ? vector(operation.tip, 2) : [0, 1];
    const pin = operation.root_pin === undefined ? 0 : number(operation.root_pin);
    const softness = operation.softness === undefined ? 1 : number(operation.softness);
    const length = Math.hypot(tip[0]! - root[0]!, tip[1]! - root[1]!);
    if ((type === 'sway' || type === 'arc') &&
        (length <= 1e-6 || pin < 0 || pin > 0.95 || softness < 0 || softness > 8))
        throw new RangeError('Invalid sway/arc root, tip, pin or softness');
    return (x: number, y: number, domainX = x, domainY = y): [
        number,
        number
    ] => {
        if (type === 'translate')
            return [x + delta[0]!, y + delta[1]!];
        if (type === 'rotate')
            return [
                pivot[0]! + (x - pivot[0]!) * Math.cos(radians) - (y - pivot[1]!) * Math.sin(radians),
                pivot[1]! + (x - pivot[0]!) * Math.sin(radians) + (y - pivot[1]!) * Math.cos(radians),
            ];
        if (type === 'scale')
            return [pivot[0]! + (x - pivot[0]!) * factors[0]!, pivot[1]! + (y - pivot[1]!) * factors[1]!];
        if (type === 'sway' || type === 'arc') {
            const ex = (tip[0]! - root[0]!) / length, ey = (tip[1]! - root[1]!) / length;
            const dx = x - root[0]!, dy = y - root[1]!;
            const along = dx * ex + dy * ey, across = -dx * ey + dy * ex;
            if (type === 'sway') {
                const t = Math.max(0, Math.min(1, (along / length - pin) / (1 - pin)));
                const a = radians * (t === 0 ? 0 : t ** softness);
                return [
                    root[0]! + dx * Math.cos(a) - dy * Math.sin(a),
                    root[1]! + dx * Math.sin(a) + dy * Math.cos(a),
                ];
            }
            const fixed = length * pin;
            if (along <= fixed || Math.abs(radians) <= 1e-6)
                return [x, y];
            const radius = (length - fixed) / radians, theta = (along - fixed) / radius;
            const cx = radius * Math.sin(theta), cy = radius * (1 - Math.cos(theta));
            return [
                root[0]! +
                    ex * (fixed + cx - across * Math.sin(theta)) -
                    ey * (cy + across * Math.cos(theta)),
                root[1]! +
                    ey * (fixed + cx - across * Math.sin(theta)) +
                    ex * (cy + across * Math.cos(theta)),
            ];
        }
        if (type === 'landmarks') {
            let sx = 0, sy = 0, sw = 0;
            for (let i = 0; i < from.length; i++) {
                const distance = (x - from[i]![0]!) ** 2 + (y - from[i]![1]!) ** 2;
                if (distance < 1e-14)
                    return [x + to[i]![0]! - from[i]![0]!, y + to[i]![1]! - from[i]![1]!];
                const weight = 1 / distance;
                sx += (to[i]![0]! - from[i]![0]!) * weight;
                sy += (to[i]![1]! - from[i]![1]!) * weight;
                sw += weight;
            }
            return [x + sx / sw, y + sy / sw];
        }
        const t = Math.max(0, Math.min(1, axis === 'x' ? (domainY - bounds[1]!) / bounds[3]! : (domainX - bounds[0]!) / bounds[2]!));
        const offset = type === 'bend'
            ? amount * 4 * t * (1 - t)
            : (1 - t) ** 3 * controls[0]! +
                3 * (1 - t) ** 2 * t * controls[1]! +
                3 * (1 - t) * t * t * controls[2]! +
                t ** 3 * controls[3]!;
        return axis === 'x' ? [x + offset * bounds[2]!, y] : [x, y + offset * bounds[3]!];
    };
}
