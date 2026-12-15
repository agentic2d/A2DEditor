import { useRef, useState, type PointerEvent } from 'react';
import { useCanvasCancel, useCanvasPointerCapture, useCanvasPointerOwner, } from './useCanvasCancelScope';
import { tr } from './i18n';
type Point = readonly [
    number,
    number
];
export type AnchorView = {
    zoom: number;
    pan: Point;
};
export function MeshAnchorHandle({ point, view, onPlace, }: {
    point: Point;
    view: AnchorView;
    onPlace: (point: Point) => void;
}) {
    const drag = useRef<{
        id: number;
        start: Point;
        offset: Point;
    } | null>(null);
    const [draft, setDraft] = useState<Point | null>(null);
    const owner = useCanvasPointerOwner();
    const capture = useCanvasPointerCapture();
    const cancel = () => {
        if (!drag.current)
            return false;
        drag.current = null;
        setDraft(null);
        return true;
    };
    useCanvasCancel(cancel);
    const modelPoint = (event: PointerEvent<SVGCircleElement>): Point | undefined => {
        const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM();
        if (!matrix)
            return;
        const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        return [(x / 256 - 1 - view.pan[0]) / view.zoom, (1 - y / 256 - view.pan[1]) / view.zoom];
    };
    const clamp = (value: number) => Math.max(-10000, Math.min(10000, value));
    const destination = (pointer: Point, offset: Point): Point => [
        clamp(pointer[0] + offset[0]),
        clamp(pointer[1] + offset[1]),
    ];
    const [x, y] = draft ?? point;
    return (<circle data-testid="mesh-transform-anchor" aria-label={tr('Canvas transform anchor')} cx={(x * view.zoom + view.pan[0] + 1) * 256} cy={(1 - y * view.zoom - view.pan[1]) * 256} r={8} fill="#292929" stroke="#ffcc66" strokeWidth={2} style={{ pointerEvents: 'all', cursor: 'grab', touchAction: 'none' }} onPointerDown={(event) => {
            if (event.button !== 0 ||
                drag.current ||
                owner?.blocks(event.currentTarget, event.pointerId, true))
                return;
            const start = modelPoint(event);
            if (!start)
                return;
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget
                .closest('.mesh-edit-viewport')
                ?.querySelector('canvas')
                ?.focus({ preventScroll: true });
            capture(event.currentTarget, event.pointerId);
            drag.current = { id: event.pointerId, start, offset: [x - start[0], y - start[1]] };
        }} onPointerMove={(event) => {
            const active = drag.current;
            if (active?.id !== event.pointerId)
                return;
            const pointer = modelPoint(event);
            if (pointer)
                setDraft(destination(pointer, active.offset));
        }} onPointerUp={(event) => {
            const active = drag.current;
            if (active?.id !== event.pointerId)
                return;
            const pointer = modelPoint(event);
            cancel();
            if (pointer && (pointer[0] !== active.start[0] || pointer[1] !== active.start[1]))
                onPlace(destination(pointer, active.offset));
        }} onPointerCancel={(event) => {
            if (drag.current?.id === event.pointerId)
                cancel();
        }} onLostPointerCapture={(event) => {
            if (drag.current?.id === event.pointerId)
                cancel();
        }}/>);
}
