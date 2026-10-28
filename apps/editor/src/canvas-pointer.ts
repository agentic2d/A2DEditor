export class CanvasPointer {
    private active: number | null = null;
    begin(pointerId: number, button: number): boolean {
        if (button !== 0 || this.active !== null)
            return false;
        this.active = pointerId;
        return true;
    }
    owns(pointerId: number): boolean {
        return this.active === pointerId;
    }
    cancel(): void {
        this.active = null;
    }
}
