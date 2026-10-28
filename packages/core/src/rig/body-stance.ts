export interface StanceTorso {
    centerX: number;
    shoulderY: number;
    waistY: number;
    length: number;
    halfWidth: number;
}
const smooth = (x: number) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
};
export function torsoPoint(x: number, y: number, bodyX: number, bodyY: number, torso: StanceTorso): [
    number,
    number
] {
    const turn = bodyX / 10, pitch = bodyY / 10;
    const cx = torso.centerX, waist = torso.waistY, length = torso.length;
    let px = x, py = y;
    const above = waist - y;
    if (turn !== 0) {
        const yaw = ((12 * turn * Math.PI) / 180) * smooth((above + length * 0.5) / (length * 0.5));
        if (yaw !== 0) {
            const radius = torso.halfWidth * 1.1;
            const neck = smooth((torso.shoulderY + length * 0.05 - y) / (length * 0.2));
            const depth = radius * (0.7 + (0.15 - 0.7) * neck);
            const u = (x - cx) / radius, camera = 3 * length;
            const cameraY = torso.shoulderY - length * 0.5;
            const seen = (z0: number, z1: number) => (camera - z0) / (camera - z1);
            if (Math.abs(u) < 1) {
                const c = Math.sqrt(1 - u * u);
                const tx = radius * u * Math.cos(yaw) + depth * c * Math.sin(yaw);
                const tz = -radius * u * Math.sin(yaw) + depth * c * Math.cos(yaw);
                const scale = seen(depth * c, tz);
                px = cx + tx * scale;
                py = cameraY + (y - cameraY) * scale;
            }
            else {
                const side = Math.sign(u), scale = seen(0, -side * radius * Math.sin(yaw));
                px = cx + (side * radius * Math.cos(yaw) + x - cx - side * radius) * scale;
                py = cameraY + (y - cameraY) * scale;
            }
        }
    }
    const band = length * 0.35;
    const lever = above <= -band ? 0 : above >= band ? above : ((above + band) * (above + band)) / (4 * band);
    const reach = smooth(above / length);
    const stretch = pitch < 0 ? -0.015 * -pitch : 0.015 * pitch;
    const widen = pitch < 0 ? 0.02 * -pitch : -0.015 * pitch;
    py -= stretch * lever;
    px += (px - cx) * widen * reach;
    return [px, py];
}
export function shapedPoint(x: number, y: number, lean: number, size: number, torso: StanceTorso, neckY: number, hipY: number, ankleY?: number): [
    number,
    number,
    number
] {
    const length = torso.length, waist = torso.waistY, cx = torso.centerX;
    const proportion = Math.max(-1, Math.min(1, size / 10));
    const ramp = (t: number) => (t <= 0 ? 0 : t >= 1 ? t - 0.5 : t * t * t * (1 - t * 0.5));
    const shorten = (v: number) => ankleY === undefined || v >= ankleY ? v : ankleY - (ankleY - v) * (1 - 0.1 * proportion);
    const h = waist - y, neck = waist - neckY;
    const head = 1 + 0.15 * proportion, chest = 1 + 0.08 * proportion, body = 1 - 0.06 * proportion;
    const drawn = (body - 1) * 2 * length * 0.35 * ramp((h + length * 0.35) / (2 * length * 0.35)) +
        (head - body) * length * 0.1 * ramp((h - neck) / (length * 0.1));
    const width = 1 + (chest - 1) * smooth(h / length) + (head - chest) * smooth((h - neck) / (length * 0.1));
    x = cx + (x - cx) * width;
    y = (y >= waist ? shorten(y) : y + shorten(waist) - waist) - drawn;
    if (lean === 0)
        return [x, y, width];
    const pitch = lean / 10;
    const bowed = (px: number, py: number): [
        number,
        number,
        number
    ] => {
        const radius = torso.halfWidth * 1.1, u = (px - cx) / radius;
        const n = smooth((torso.shoulderY + length * 0.05 - py) / (length * 0.2));
        const z0 = Math.abs(u) >= 1 ? 0 : radius * (0.7 + (0.15 - 0.7) * n) * Math.sqrt(1 - u * u);
        const bend = (pitch * (pitch > 0 ? 28 : 12) * Math.PI) / 180;
        const pivot = Math.max(waist, hipY), height = pivot - py;
        const angle = (v: number) => bend * (0.3 + 0.7 * smooth((v - (pivot - waist) + length * 0.6) / (2 * length * 0.6)));
        const step = height / 24;
        let up = 0, near = 0;
        for (let i = 0; i < 24; i++) {
            const a = angle((i + 0.5) * step);
            up += Math.cos(a) * step;
            near += Math.sin(a) * step;
        }
        const axis = radius * 0.7 * 0.5, a = angle(height);
        const wy = pivot - (up - (z0 - axis) * Math.sin(a)), wz = axis + near + (z0 - axis) * Math.cos(a);
        const camera = 9 * length, cameraY = torso.shoulderY - length * 0.5;
        const k = (camera - z0) / (camera - wz);
        return [cx + (px - cx) * k, cameraY + (wy - cameraY) * k, k];
    };
    const up = smooth((neckY - y) / (length * 0.1));
    const b = bowed(x, y);
    if (up === 0)
        return [b[0], b[1], width * b[2]];
    const n = bowed(cx, neckY), rigid: [
        number,
        number
    ] = [n[0] + (x - cx) * n[2], n[1] - (neckY - y) * n[2]];
    return [
        b[0] + (rigid[0] - b[0]) * up,
        b[1] + (rigid[1] - b[1]) * up,
        width * (b[2] + (n[2] - b[2]) * up),
    ];
}
export function armPoint(x: number, y: number, shoulderX: number, lean: number, size: number, bodyX: number, torso: StanceTorso, neckY: number, hipY: number, ankleY: number | undefined, transport: (x: number, y: number) => readonly number[]): [
    number,
    number
] {
    const shoulder = shapedPoint(shoulderX, torso.shoulderY, lean, size, torso, neckY, hipY, ankleY);
    const k = shoulder[2] * (1 - 0.06 * Math.max(-1, Math.min(1, size / 10)));
    const dx = (x - shoulderX) * k, dy = (y - torso.shoulderY) * k;
    const anchor = bodyX === 0 ? shoulder : transport(shoulder[0], shoulder[1]);
    const swing = (((4 * bodyX) / 10) * Math.PI) / 180;
    return [
        anchor[0]! + dx * Math.cos(swing) - dy * Math.sin(swing),
        anchor[1]! + dx * Math.sin(swing) + dy * Math.cos(swing),
    ];
}
export function leanPoint(...args: Parameters<typeof shapedPoint>): [
    number,
    number
] {
    const p = shapedPoint(...args);
    return [p[0], p[1]];
}
