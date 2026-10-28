export interface StanceLeg {
    hipX: number;
    hipY: number;
    kneeX: number;
    kneeY: number;
    ankleX: number;
    ankleY: number;
    floorY: number;
}
export interface StancePose {
    shift: number;
    tilt: number;
    drop: number;
    rise: number;
    kneeIn: number;
    lift: number;
}
type Point = [
    number,
    number
];
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
};
const mix = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
];
const lengths = (l: StanceLeg) => {
    const thigh = Math.max(1, Math.hypot(l.kneeX - l.hipX, l.kneeY - l.hipY));
    const shin = Math.max(1, Math.hypot(l.ankleX - l.kneeX, l.ankleY - l.kneeY));
    return { thigh, shin, reach: thigh + shin };
};
export function stanceKnee(leg: StanceLeg, centerX: number, hx: number, hy: number, ax: number, ay: number, kneeIn: number): Point {
    const { thigh, shin, reach } = lengths(leg);
    const rx = leg.ankleX - leg.hipX, ry = leg.ankleY - leg.hipY;
    const rest = ((leg.kneeX - leg.hipX) * -ry + (leg.kneeY - leg.hipY) * rx) /
        Math.max(1e-6, Math.hypot(rx, ry));
    const dx = ax - hx, dy = ay - hy, length = Math.max(1e-6, Math.hypot(dx, dy));
    const stretch = Math.max(1, length / (reach - 1e-6)), l1 = thigh * stretch, l2 = shin * stretch;
    const ux = dx / length, uy = dy / length, px = -uy, py = ux;
    const d = clamp(length, Math.abs(l1 - l2) + 1e-6, l1 + l2 - 1e-6);
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), bend = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const inward = Math.sign((centerX - leg.hipX) * px) || 1, s = Math.sin((kneeIn * Math.PI) / 180) * inward;
    const lateral = bend <= Math.abs(rest)
        ? Math.sign(rest) * bend
        : rest + (-rest * s + Math.sqrt((rest * s) ** 2 - (rest * rest - bend * bend))) * s;
    return [hx + ux * along + px * lateral, hy + uy * along + py * lateral];
}
function bone(a: Point, b: Point, c: Point, d: Point, x: number, y: number): Point {
    const vx = b[0] - a[0], vy = b[1] - a[1], length = Math.max(1e-6, Math.hypot(vx, vy));
    const tx = d[0] - c[0], ty = d[1] - c[1], target = Math.max(1e-6, Math.hypot(tx, ty));
    const along = ((x - a[0]) * vx + (y - a[1]) * vy) / (length * length), across = ((x - a[0]) * -vy + (y - a[1]) * vx) / length;
    return [c[0] + along * tx - (across * ty) / target, c[1] + along * ty + (across * tx) / target];
}
export function solveStanceLegs(legs: readonly StanceLeg[], fallback: {
    centerX: number;
    waistY: number;
    length: number;
}, pose: StancePose) {
    const average = (f: (l: StanceLeg) => number, otherwise: number) => legs.length ? legs.reduce((s, l) => s + f(l), 0) / legs.length : otherwise;
    const hx = average((l) => l.hipX, fallback.centerX), hy = average((l) => l.hipY, fallback.waistY + fallback.length * 0.22);
    const length = average((l) => lengths(l).reach, fallback.length * 1.7), lift = pose.lift * length;
    const angle = (pose.tilt * Math.PI) / 180, cos = Math.cos(angle), sin = Math.sin(angle);
    const rigid = (extra: number) => (x: number, y: number): Point => [
        hx + (x - hx) * cos - (y - hy) * sin + pose.shift * length,
        hy + (x - hx) * sin + (y - hy) * cos + (pose.drop - pose.rise - pose.lift) * length + extra,
    ];
    const reaches = (extra: number) => legs.every((l) => {
        const h = rigid(extra)(l.hipX, l.hipY), m = lengths(l);
        return (Math.hypot(l.ankleX - h[0], l.ankleY - lift - h[1]) <=
            clamp(Math.hypot(l.ankleX - l.hipX, l.ankleY - l.hipY) / m.reach, 0.5, 1) * m.reach +
                pose.rise * length +
                1e-6);
    });
    let extra = 0;
    if (!reaches(0)) {
        let low = 0, high = length * 0.25;
        for (let i = 0; i < 40; i++) {
            const mid = (low + high) / 2;
            if (reaches(mid))
                high = mid;
            else
                low = mid;
        }
        extra = high;
    }
    const pelvis = rigid(extra);
    const placed = legs.map((l) => {
        const h = pelvis(l.hipX, l.hipY), a: Point = [l.ankleX, l.ankleY - lift];
        return { h, a, k: stanceKnee(l, hx, ...h, ...a, pose.kneeIn) };
    });
    const attachment = legs.length ? Math.max(...legs.map((l) => l.hipY)) : hy;
    const lineX = (l: StanceLeg, y: number) => y <= l.hipY
        ? l.hipX
        : y < l.kneeY
            ? l.hipX + (l.kneeX - l.hipX) * clamp((y - l.hipY) / Math.max(1, l.kneeY - l.hipY), 0, 1)
            : y < l.ankleY
                ? l.kneeX +
                    (l.ankleX - l.kneeX) * clamp((y - l.kneeY) / Math.max(1, l.ankleY - l.kneeY), 0, 1)
                : l.ankleX;
    const onLeg = (index: number, x: number, y: number): Point => {
        const l = legs[index]!, p = placed[index]!;
        const points: Point[] = [
            [l.hipX, l.hipY],
            [l.kneeX, l.kneeY],
            [l.ankleX, l.ankleY],
            [l.ankleX, Math.max(l.floorY, l.ankleY + 1)],
        ];
        let best = Infinity, at = 0, start = 0;
        for (let i = 0; i < 3; i++) {
            const a = points[i]!, b = points[i + 1]!, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.max(1e-6, Math.hypot(dx, dy));
            let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len);
            if (i > 0)
                t = Math.max(0, t);
            if (i < 2)
                t = Math.min(1, t);
            const distance = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
            if (distance < best - 1e-9) {
                best = distance;
                at = start + t * len;
            }
            start += len;
        }
        const m = lengths(l), pastHip = smooth((at + length * 0.05) / (2 * length * 0.05)), pastKnee = smooth((at - m.thigh + length * 0.07) / (2 * length * 0.07)), pastAnkle = smooth((at - m.reach + length * 0.025) / (2 * length * 0.025));
        const samples: [
            number,
            Point
        ][] = [
            [1 - pastHip, pelvis(x, y)],
            [pastHip - pastKnee, bone([l.hipX, l.hipY], [l.kneeX, l.kneeY], p.h, p.k, x, y)],
            [pastKnee - pastAnkle, bone([l.kneeX, l.kneeY], [l.ankleX, l.ankleY], p.k, p.a, x, y)],
            [pastAnkle, [x, y - lift]],
        ];
        const out: Point = [0, 0];
        for (const [w, p] of samples) {
            if (w > 0) {
                out[0] += w * p[0];
                out[1] += w * p[1];
            }
        }
        return out;
    };
    const legPoint = (x: number, y: number): Point => {
        if (!legs.length)
            return [x, y];
        const hip = pelvis(x, y), blend = smooth((y - attachment) / (0.05 * length));
        if (blend <= 0)
            return hip;
        let point: Point;
        if (legs.length === 1)
            point = onLeg(0, x, y);
        else {
            const leftIndex = legs[0]!.hipX <= legs[1]!.hipX ? 0 : 1;
            const rightIndex = 1 - leftIndex;
            const xl = lineX(legs[leftIndex]!, y), xr = lineX(legs[rightIndex]!, y);
            const half = Math.max(1, Math.abs(xr - xl) / 2);
            const t = smooth(((x - (xl + xr) / 2) / (half * 0.6) + 1) / 2);
            const left = { i: leftIndex }, right = { i: rightIndex };
            point = mix(onLeg(left.i, x, y), onLeg(right.i, x, y), t);
        }
        return blend >= 1 ? point : mix(hip, point, blend);
    };
    return { pelvis, legPoint };
}
