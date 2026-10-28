export function headContainerPoint(u: number, v: number, angleX: number, angleY: number): [
    number,
    number
] {
    const f = Math.fround;
    const yaw = f(angleX / 30), pitch = f(angleY / 30);
    const arch = f(Math.max(0, f(1 - f(f(f(u - 0.5) * 2) ** 2))));
    const side = f(f(u - 0.5) * 2);
    return [
        f(u + f(f(f(yaw * 0.9) * arch) * 0.01)),
        f(f(v - f(f(f(f(pitch * 0.4) * arch) * f(1 - v)) * 0.01)) +
            f(f(f(f(yaw * pitch) * side) * 0.8) * 0.01)),
    ];
}
export function bodySecondaryPoint(u: number, v: number, bodyZ: number, breath: number, frame: readonly [
    number,
    number,
    number,
    number
], torso: readonly [
    number,
    number,
    number,
    number
]): [
    number,
    number
] {
    const f = Math.fround;
    const [left, top, width, height] = frame;
    const [tx, ty, tw, th] = torso;
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    const x = f(left + f(u * width)), y = f(top + f(v * height));
    const center = f(tx + f(tw * 0.5)), hip = f(ty + f(th * 0.92));
    const unit = clamp(f(f(hip - y) / Math.max(f(th * 0.75), 1)));
    const reach = f(f(unit * unit) * f(3 - f(2 * unit)));
    const radians = f(f(f(f(bodyZ / 10) * 3) * f(Math.PI)) / 180);
    const c = f(Math.cos(radians)), s = f(Math.sin(radians));
    const rx = f(x - center), ry = f(y - hip);
    let px = f(x + f(f(f(f(rx * c) - f(ry * s)) - rx) * reach));
    let py = f(y + f(f(f(f(rx * s) + f(ry * c)) - ry) * reach));
    const chest = f(ty + f(th * 0.28));
    const w = clamp(f(1 - f(Math.abs(f(y - chest)) / Math.max(f(th * 0.65), 1))));
    px = f(px + f(f(f(f(rx * breath) * w) * 2.5) / 100));
    py = f(py - f(f(f(f(breath * w) * th) * 3) / 100));
    return [f(f(px - left) / Math.max(width, 1)), f(f(py - top) / Math.max(height, 1))];
}
