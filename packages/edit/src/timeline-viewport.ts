export interface TimelineViewport {
    startTime: number;
    pxPerSecond: number;
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const timelineX = (view: TimelineViewport, time: number) => (time - view.startTime) * view.pxPerSecond;
export const timelineTime = (view: TimelineViewport, x: number) => view.startTime + x / view.pxPerSecond;
export function zoomTimeline(view: TimelineViewport, factor: number, anchorX: number): TimelineViewport {
    const anchor = timelineTime(view, anchorX), scale = clamp(view.pxPerSecond * factor, 8, 4000);
    return { startTime: Math.max(-0.5, anchor - anchorX / scale), pxPerSecond: scale };
}
export function panTimeline(view: TimelineViewport, dx: number): TimelineViewport {
    return { ...view, startTime: Math.max(-0.5, view.startTime + dx / view.pxPerSecond) };
}
export function fitTimeline(duration: number, width: number, margin = 16): TimelineViewport {
    const scale = clamp(Math.max(40, width - margin * 2) / Math.max(0.1, duration), 8, 4000);
    return { startTime: -margin / scale, pxPerSecond: scale };
}
