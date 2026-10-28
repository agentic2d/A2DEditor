const f = Math.fround;
export class HairRoll {
    constructor(readonly pivotX: number, readonly pivotY: number, readonly chinY: number, readonly hold: number) {
        this.pivotX = f(pivotX);
        this.pivotY = f(pivotY);
        this.chinY = f(chinY);
        this.hold = f(hold);
    }
    turnBack(x: number, y: number, bottom: number, angleZ: number): [
        number,
        number
    ] {
        x = f(x);
        y = f(y);
        bottom = f(bottom);
        angleZ = f(angleZ);
        const reach = Math.max(Math.min(f(bottom - this.chinY), f(Math.max(f(this.chinY - this.pivotY), 1) * 6)), 1);
        const t = Math.max(0, Math.min(f(f(y - this.chinY) / reach), 1));
        const weight = f(f(f(t * t) * f(3 - f(2 * t))) * this.hold);
        if (weight <= 0 || angleZ === 0)
            return [0, 0];
        const radians = (f(-angleZ * weight) / 180) * Math.PI;
        const c = f(Math.cos(radians));
        const s = f(Math.sin(radians));
        const rx = f(x - this.pivotX);
        const ry = f(y - this.pivotY);
        return [
            f(f(f(this.pivotX + f(rx * c)) - f(ry * s)) - x),
            f(f(f(this.pivotY + f(rx * s)) + f(ry * c)) - y),
        ];
    }
}
export const RigBuilder = { HairRoll } as const;
