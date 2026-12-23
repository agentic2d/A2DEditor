export type Rect = [
    number,
    number,
    number,
    number
];
type Size = [
    number,
    number
];
export type Heuristic = 'SHORT_SIDE' | 'BOTTOM_LEFT';
function contains([x, y, w, h]: Rect, [a, b, c, d]: Rect) {
    return a >= x && b >= y && a + c <= x + w && b + d <= y + h;
}
export class Page {
    private free: Rect[];
    bottom = 0;
    constructor(private side: number) {
        this.free = [[0, 0, side, side]];
    }
    find(width: number, height: number, heuristic: Heuristic) {
        let best: Size | null = null, first = Infinity, second = Infinity;
        for (const [x, y, w, h] of this.free) {
            if (w < width || h < height)
                continue;
            const dx = w - width, dy = h - height;
            const a = heuristic === 'SHORT_SIDE' ? Math.min(dx, dy) : y + height;
            const b = heuristic === 'SHORT_SIDE' ? Math.max(dx, dy) : x;
            if (a < first ||
                (a === first &&
                    (b < second || (b === second && best && (y < best[1] || (y === best[1] && x < best[0])))))) {
                best = [x, y];
                first = a;
                second = b;
            }
        }
        return best;
    }
    occupy(x: number, y: number, width: number, height: number) {
        const left = Math.max(x, 0), top = Math.max(y, 0), right = Math.min(x + width, this.side), down = Math.min(y + height, this.side);
        if (right <= left || down <= top)
            return;
        this.bottom = Math.max(this.bottom, down);
        const next: Rect[] = [], added: Rect[] = [];
        for (const f of this.free) {
            const [a, b, w, h] = f;
            if (left >= a + w || right <= a || top >= b + h || down <= b) {
                next.push(f);
                continue;
            }
            if (left > a)
                added.push([a, b, left - a, h]);
            if (right < a + w)
                added.push([right, b, a + w - right, h]);
            if (top > b)
                added.push([a, b, w, top - b]);
            if (down < b + h)
                added.push([a, down, w, b + h - down]);
        }
        const survivors = added.filter((r, i) => !next.some((s) => contains(s, r)) &&
            !added.some((s, j) => i !== j && contains(s, r) && (!contains(r, s) || j < i)));
        this.free = [...next.filter((r) => !survivors.some((s) => contains(s, r))), ...survivors];
    }
}
export function pack(sizes: readonly Size[], pageSize: number, maxPages: number, obstacles: ReadonlyMap<number, Rect[]>, heuristic: Heuristic) {
    const pages: Page[] = [], spots: [
        number,
        number,
        number
    ][] = [];
    const fixedPages = Math.max(-1, ...obstacles.keys()) + 1;
    for (const [w, h] of sizes) {
        if (w > pageSize || h > pageSize)
            return null;
        for (let i = 0;; i++) {
            if (i >= maxPages)
                return null;
            const fresh = i >= pages.length && i >= fixedPages;
            if (!pages[i]) {
                const page = new Page(pageSize);
                for (const rect of obstacles.get(i) ?? [])
                    page.occupy(...rect);
                pages.push(page);
            }
            const page = pages[i]!;
            const at = page.find(w, h, heuristic);
            if (at) {
                page.occupy(...at, w, h);
                spots.push([i, ...at]);
                break;
            }
            if (fresh)
                return null;
        }
    }
    const pageCount = Math.max(1, fixedPages, pages.length);
    return { spots, pageCount, lastBottom: pages[pageCount - 1]?.bottom ?? 0 };
}
