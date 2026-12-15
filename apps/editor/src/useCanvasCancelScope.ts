import { CanvasPointerOwner } from './canvas-pointer-owner';
import { createContext, useContext, useEffect, useRef } from 'react';
type CancelGesture = () => boolean;
const CanvasCancelScope = createContext<ReturnType<typeof useCanvasCancelScope> | null>(null);
export const CanvasCancelProvider = CanvasCancelScope.Provider;
export function useCanvasCancel(cancel: CancelGesture) {
    const scope = useContext(CanvasCancelScope);
    useEffect(() => {
        if (!scope)
            return;
        scope.cancellers.add(cancel);
        return () => {
            scope.cancellers.delete(cancel);
        };
    }, [scope, cancel]);
}
export function useCanvasCancelScope() {
    return useRef({ cancellers: new Set<CancelGesture>(), pointer: new CanvasPointerOwner() })
        .current;
}
export function useCanvasPointerCapture() {
    const scope = useContext(CanvasCancelScope);
    return (element: Element, id: number) => {
        if (scope)
            scope.pointer.take(element, id);
        else
            element.setPointerCapture(id);
    };
}
export function useCanvasPointerOwner() {
    return useContext(CanvasCancelScope)?.pointer;
}
