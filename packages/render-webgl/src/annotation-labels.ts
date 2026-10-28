export class AnnotationLabels {
    private readonly occupied: {
        x: number;
        y: number;
        w: number;
        h: number;
    }[] = [];
    constructor(private readonly context: CanvasRenderingContext2D, private readonly width: number, private readonly height: number) { }
    draw(text: string, x: number, y: number, color: string): void {
        const g = this.context;
        g.font = '12px sans-serif';
        const w = Math.min(this.width, g.measureText(text).width + 8), h = 18;
        for (const dy of [0, -20, 20, -40, 40, -60, 60, -80, 80]) {
            const rect = {
                x: Math.max(0, Math.min(this.width - w, x)),
                y: Math.max(0, Math.min(this.height - h, y + dy - h)),
                w,
                h,
            };
            if (this.occupied.some((r) => rect.x < r.x + r.w &&
                rect.x + rect.w > r.x &&
                rect.y < r.y + r.h &&
                rect.y + rect.h > r.y))
                continue;
            this.occupied.push(rect);
            g.fillStyle = 'rgba(12,12,18,0.8)';
            g.fillRect(rect.x, rect.y, w, h);
            g.fillStyle = color;
            g.fillText(text, rect.x + 4, rect.y + 13, Math.max(1, w - 8));
            return;
        }
    }
}
