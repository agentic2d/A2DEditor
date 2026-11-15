export interface CanvasBrushSamples {
    samples: number[][];
    modifiers: boolean[];
    preserve: boolean[];
}
export function popCanvasBrushSample(history: CanvasBrushSamples): void {
    history.samples.pop();
    history.modifiers.pop();
    history.preserve.pop();
}
export function collapseCanvasBrushRelease(history: CanvasBrushSamples, mode: string): void {
    const preserve = history.preserve.at(-1)!;
    popCanvasBrushSample(history);
    const last = history.preserve.length - 1;
    history.preserve[last] = mode === 'PULL' ? preserve : history.preserve[last]! || preserve;
}
export function resetCanvasBrushSamples(history: CanvasBrushSamples, point: number[], smooth: boolean, preserve: boolean): void {
    history.samples = [point];
    history.modifiers = [smooth];
    history.preserve = [preserve];
}
