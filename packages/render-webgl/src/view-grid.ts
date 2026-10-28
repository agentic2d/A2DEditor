export function gridStep(requested: number, scale: number): number {
    if (![requested, scale].every((v) => Number.isFinite(v) && v > 0))
        throw new RangeError('Invalid grid step/scale');
    for (let decade = 1; Number.isFinite(decade); decade *= 10) {
        for (const factor of [1, 2, 5]) {
            const step = requested * decade * factor;
            if (Number.isFinite(step) && step * scale >= 14)
                return step;
        }
    }
    throw new RangeError('Grid step exceeds numeric range');
}
export function paintViewGrid(context: CanvasRenderingContext2D, width: number, height: number, bounds: {
    left: number;
    top: number;
    width: number;
    height: number;
}, requested: number, signal: AbortSignal): void {
    const scale = width / bounds.width;
    const step = gridStep(requested, scale);
    context.save();
    try {
        context.font = '10px sans-serif';
        const number = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
        let every = 5;
        while (every * step * scale < context.measureText(number(bounds.left + bounds.width)).width + 8)
            every *= 2;
        const label = (text: string, x: number, y: number) => {
            context.fillStyle = 'rgba(0,0,0,0.667)';
            context.fillRect(x - 2, y - 11, context.measureText(text).width + 4, 14);
            context.fillStyle = 'white';
            context.fillText(text, x, y);
        };
        for (const vertical of [true, false]) {
            const from = vertical ? bounds.left : bounds.top;
            const to = from + (vertical ? bounds.width : bounds.height);
            const first = Math.ceil(from / step), last = Math.floor(to / step);
            if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last) || last - first > 1024)
                throw new RangeError('Grid coordinate budget exceeded');
            for (let i = first; i <= last; i++) {
                signal.throwIfAborted();
                const at = Math.round((i * step - from) * scale);
                for (const light of [false, true]) {
                    context.fillStyle = light
                        ? `rgba(255,255,255,${i % 5 === 0 ? 140 / 255 : 70 / 255})`
                        : `rgba(0,0,0,${i % 5 === 0 ? 110 / 255 : 55 / 255})`;
                    const p = at + Number(light);
                    if (vertical)
                        context.fillRect(p, 0, 1, height);
                    else
                        context.fillRect(0, p, width, 1);
                }
                if (i % every === 0)
                    label(number(i * step), vertical ? at + 3 : 3, vertical ? 12 : at - 3);
            }
        }
    }
    finally {
        context.restore();
    }
}
