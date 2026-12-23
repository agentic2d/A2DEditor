export class CanvasPointerOwner {
    private capture: {
        element: Element;
        id: number;
    } | undefined;
    get active() {
        return !!this.capture?.element.hasPointerCapture(this.capture.id);
    }
    take(element: Element, id: number) {
        element.setPointerCapture(id);
        this.capture = { element, id };
    }
    blocks(target: EventTarget, id: number, starting = false) {
        const owner = this.capture;
        if (!owner?.element.hasPointerCapture(owner.id))
            return false;
        return starting || owner.id !== id || owner.element !== target;
    }
    release() {
        const owner = this.capture;
        this.capture = undefined;
        if (owner?.element.hasPointerCapture(owner.id))
            owner.element.releasePointerCapture(owner.id);
    }
}
