export class CanvasRenderWake {
    private scheduled = false;
    private pending = false;
    request(): boolean {
        this.pending = true;
        if (this.scheduled)
            return false;
        this.scheduled = true;
        return true;
    }
    begin(): void {
        this.pending = false;
    }
    finish(): boolean {
        this.scheduled = false;
        if (!this.pending)
            return false;
        this.scheduled = true;
        return true;
    }
}
export class CanvasRenderLoop {
    private readonly wake = new CanvasRenderWake();
    private frame: number | null = null;
    private disposed = false;
    constructor(private readonly draw: () => void) { }
    request(): void {
        if (!this.disposed && this.wake.request())
            this.post();
    }
    private post(): void {
        this.frame = requestAnimationFrame(() => {
            this.frame = null;
            if (this.disposed)
                return;
            this.wake.begin();
            try {
                this.draw();
            }
            finally {
                if (this.wake.finish() && !this.disposed)
                    this.post();
            }
        });
    }
    dispose(): void {
        this.disposed = true;
        if (this.frame !== null)
            cancelAnimationFrame(this.frame);
        this.frame = null;
    }
}
