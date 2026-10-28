import type { SwingNativeShape } from '../../model/src/swing-native';
export type { SwingNativeShape } from '../../model/src/swing-native';
export function deformSwingNative(lattice: readonly number[], rows: number, columns: number, shape: SwingNativeShape, values: readonly number[], targets: readonly number[] = lattice, sx = 1, sy = 1): number[] {
    if (shape.version !== 1 ||
        lattice.length !== (rows + 1) * (columns + 1) * 2 ||
        values.length !== shape.segments ||
        targets.length % 2 ||
        sx <= 0 ||
        sy <= 0)
        throw new RangeError('Invalid native Swing geometry');
    if (values.every((v) => v === 0))
        return [...targets];
    const p = (r: number, c: number) => [
        lattice[(r * (columns + 1) + c) * 2]! * sx,
        lattice[(r * (columns + 1) + c) * 2 + 1]! * sy,
    ];
    const middle = (a: number[], b: number[]) => [(a[0]! + b[0]!) / 2, (a[1]! + b[1]!) / 2];
    const top = middle(p(0, 0), p(0, columns));
    const bottom = middle(p(rows, 0), p(rows, columns));
    const left = middle(p(0, 0), p(rows, 0));
    const right = middle(p(0, columns), p(rows, columns));
    const vertical = shape.fulcrum === 'TOP' || shape.fulcrum === 'BOTTOM';
    const [root, tip] = shape.fulcrum === 'TOP'
        ? [top, bottom]
        : shape.fulcrum === 'BOTTOM'
            ? [bottom, top]
            : shape.fulcrum === 'LEFT'
                ? [left, right]
                : [right, left];
    const dx = tip[0]! - root[0]!, dy = tip[1]! - root[1]!;
    const length = Math.max(1e-4, Math.hypot(dx, dy));
    const edgeX = vertical ? right[0]! - left[0]! : bottom[0]! - top[0]!;
    const edgeY = vertical ? right[1]! - left[1]! : bottom[1]! - top[1]!;
    const side = -dy * edgeX + dx * edgeY < 0 ? -1 : 1;
    const rotation = (shape.placement.tilt * Math.PI) / 180;
    const ex = (dx / length) * Math.cos(rotation) - ((side * dy) / length) * Math.sin(rotation);
    const ey = (dy / length) * Math.cos(rotation) + ((side * dx) / length) * Math.sin(rotation);
    const mx = shape.kind === 'LATERAL' ? right[0]! - left[0]! : bottom[0]! - top[0]!;
    const my = shape.kind === 'LATERAL' ? right[1]! - left[1]! : bottom[1]! - top[1]!;
    const direction = -ey * mx + ex * my < 0 ? -1 : 1;
    const nx = -ey * direction, ny = ex * direction;
    const width = Math.max(1e-4, vertical
        ? Math.hypot(right[0]! - left[0]!, right[1]! - left[1]!)
        : Math.hypot(bottom[0]! - top[0]!, bottom[1]! - top[1]!));
    const rx = root[0]! + dx * shape.placement.x - ((side * dy) / length) * width * shape.placement.y;
    const ry = root[1]! + dy * shape.placement.x + ((side * dx) / length) * width * shape.placement.y;
    const n = shape.segments, power = 1 + 3 * shape.softness;
    const weight = (s: number, k: number) => Math.max(0, Math.min(1, (s - k / n) * n)) ** power;
    const drive = (s: number) => values.reduce((sum, v, k) => sum + v * (shape.flip ? -1 : 1) * weight(s, k), 0) / n;
    const offset = (theta: number) => {
        let sum = 0;
        for (let j = 0; j < 128; j++) {
            let w = 0;
            for (let k = 0; k < n; k++)
                w += weight((j + 0.5) / 128, k) / n;
            sum += Math.sin(theta * w);
        }
        return sum / 128;
    };
    let low = 0, high = 0, best = 0, bestOffset = 0;
    if (shape.magnitude > 0)
        for (let theta = 0; theta <= 3.2; theta += 0.02) {
            const o = offset(theta);
            if (o >= shape.magnitude) {
                high = theta;
                break;
            }
            if (o > bestOffset) {
                bestOffset = o;
                best = theta;
            }
            low = theta;
        }
    if (high)
        for (let i = 0; i < 24; i++) {
            const mid = (low + high) / 2;
            if (offset(mid) < shape.magnitude)
                low = mid;
            else
                high = mid;
        }
    const theta = high ? (low + high) / 2 : best;
    const along: number[] = [], across: number[] = [];
    let maxS = 1;
    for (let i = 0; i < targets.length; i += 2) {
        const x = targets[i]! * sx - rx, y = targets[i + 1]! * sy - ry;
        along.push(x * ex + y * ey);
        across.push(x * nx + y * ny);
        maxS = Math.max(maxS, along.at(-1)! / length);
    }
    const ds = maxS / 256, cx = [0], cy = [0], angles: number[] = [];
    for (let j = 0; j <= 256; j++)
        angles.push(theta * drive(j * ds));
    for (let j = 1; j <= 256; j++) {
        const mid = theta * drive((j - 0.5) * ds);
        cx.push(cx[j - 1]! + ds * Math.cos(mid));
        cy.push(cy[j - 1]! + ds * Math.sin(mid));
    }
    const bends = shape.kind === 'LATERAL' ? vertical : !vertical;
    const stretchSign = ex * mx + ey * my < 0 ? -1 : 1;
    const out = [...targets];
    along.forEach((distance, i) => {
        const s = distance / length;
        if (s <= 0)
            return;
        let a: number, b: number;
        if (bends) {
            const f = Math.min(256, s / ds), j = Math.min(255, Math.floor(f)), t = f - j;
            const angle = (angles[j]! + (angles[j + 1]! - angles[j]!) * t) * (1 - shape.parallel);
            const d = drive(s), width = across[i]! * (1 + shape.zoom * Math.abs(d));
            a =
                (cx[j]! + (cx[j + 1]! - cx[j]!) * t) * length -
                    width * Math.sin(angle) -
                    shape.lift * length * d * d;
            b = (cy[j]! + (cy[j + 1]! - cy[j]!) * t) * length + width * Math.cos(angle);
        }
        else {
            const h = 1 / 256, start = Math.max(0, s - h);
            const strain = (stretchSign * shape.magnitude * (drive(s + h) - drive(start))) / (s + h - start);
            a = distance + stretchSign * shape.magnitude * drive(s) * length;
            b =
                (across[i]! / Math.sqrt(Math.max(0.2, 1 + strain))) * (1 + shape.zoom * Math.abs(drive(s)));
        }
        out[i * 2] = (rx + ex * a + nx * b) / sx;
        out[i * 2 + 1] = (ry + ey * a + ny * b) / sy;
    });
    return out;
}
