export type AnatomyBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};
const f = Math.fround;
export class HeadCoordinateSpace {
    readonly cosine: number;
    readonly sine: number;
    constructor(readonly angleDegrees: number, readonly pivotX: number, readonly pivotY: number) {
        if (![angleDegrees, pivotX, pivotY].every(Number.isFinite))
            throw new RangeError('Head coordinate space requires finite anatomy');
        const radians = f(f(angleDegrees * f(Math.PI)) / 180);
        this.cosine = f(Math.cos(radians));
        this.sine = f(Math.sin(radians));
    }
    toAligned(x: number, y: number): [
        number,
        number
    ] {
        const dx = f(x - this.pivotX), dy = f(y - this.pivotY);
        return [
            f(f(this.pivotX + f(this.cosine * dx)) + f(this.sine * dy)),
            f(f(this.pivotY - f(this.sine * dx)) + f(this.cosine * dy)),
        ];
    }
    toCanvas(x: number, y: number): [
        number,
        number
    ] {
        const dx = f(x - this.pivotX), dy = f(y - this.pivotY);
        return [
            f(f(this.pivotX + f(this.cosine * dx)) - f(this.sine * dy)),
            f(f(this.pivotY + f(this.sine * dx)) + f(this.cosine * dy)),
        ];
    }
    boundsToAligned(b: AnatomyBounds): AnatomyBounds {
        const points = [
            [b.left, b.top],
            [b.right, b.top],
            [b.right, b.bottom],
            [b.left, b.bottom],
        ].map(([x, y]) => this.toAligned(x!, y!));
        return {
            left: Math.min(...points.map((p) => p[0])),
            top: Math.min(...points.map((p) => p[1])),
            right: Math.max(...points.map((p) => p[0])),
            bottom: Math.max(...points.map((p) => p[1])),
        };
    }
}
