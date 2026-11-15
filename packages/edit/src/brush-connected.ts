export function connectedBrushDistances(points: Float32Array, triangles: Uint16Array | Uint32Array, start: readonly number[], radius: number, reaches: (x: number, y: number) => boolean, circle: boolean, from: readonly number[] = start, adjacency?: readonly (readonly number[])[], seedTriangles = true) {
    const count = points.length / 2, neighbors = Array.from({ length: count }, () => new Set<number>()), seeds = new Set<number>();
    const side = (a: number, b: number) => (points[2 * b]! - points[2 * a]!) * (start[1]! - points[2 * a + 1]!) -
        (points[2 * b + 1]! - points[2 * a + 1]!) * (start[0]! - points[2 * a]!);
    if (adjacency)
        adjacency.forEach((list, i) => list.forEach((n) => neighbors[i]!.add(n)));
    for (let f = 0; f < triangles.length; f += 3) {
        const a = triangles[f]!, b = triangles[f + 1]!, c = triangles[f + 2]!;
        for (const [u, v] of [
            [a, b],
            [b, c],
            [c, a],
        ]) {
            if (!adjacency) {
                neighbors[u!]!.add(v!);
                neighbors[v!]!.add(u!);
            }
        }
        const area = (points[2 * b]! - points[2 * a]!) * (points[2 * c + 1]! - points[2 * a + 1]!) -
            (points[2 * b + 1]! - points[2 * a + 1]!) * (points[2 * c]! - points[2 * a]!);
        if (!seedTriangles || Math.abs(area) <= 1e-12)
            continue;
        const d = [side(a, b), side(b, c), side(c, a)];
        if (!(d.some((v) => v < 0) && d.some((v) => v > 0)))
            for (const i of [a, b, c])
                seeds.add(i);
    }
    const direct = (i: number) => {
        const dx = start[0]! - from[0]!, dy = start[1]! - from[1]!, length2 = dx * dx + dy * dy;
        const t = length2 === 0
            ? 0
            : Math.max(0, Math.min(1, ((points[2 * i]! - from[0]!) * dx + (points[2 * i + 1]! - from[1]!) * dy) / length2));
        return Math.hypot(points[2 * i]! - from[0]! - t * dx, points[2 * i + 1]! - from[1]! - t * dy);
    };
    if (!seeds.size) {
        let best = Infinity, index = -1;
        for (let i = 0; i < count; i++) {
            const d = direct(i);
            if (d < best) {
                best = d;
                index = i;
            }
        }
        if (best <= radius)
            seeds.add(index);
    }
    const distance = new Float64Array(count).fill(Infinity);
    const heap: [
        number,
        number
    ][] = [];
    const push = (entry: [
        number,
        number
    ]) => {
        heap.push(entry);
        let i = heap.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (heap[p]![0] <= entry[0])
                break;
            heap[i] = heap[p]!;
            i = p;
        }
        heap[i] = entry;
    };
    const pop = () => {
        const first = heap[0]!, last = heap.pop()!;
        if (heap.length) {
            let i = 0;
            while (i * 2 + 1 < heap.length) {
                let child = i * 2 + 1;
                if (child + 1 < heap.length && heap[child + 1]![0] < heap[child]![0])
                    child++;
                if (heap[child]![0] >= last[0])
                    break;
                heap[i] = heap[child]!;
                i = child;
            }
            heap[i] = last;
        }
        return first;
    };
    const visit = (i: number, d: number) => {
        if (d < distance[i]! && (!circle ? reaches(points[2 * i]!, points[2 * i + 1]!) : d <= radius)) {
            distance[i] = d;
            push([d, i]);
        }
    };
    for (const i of seeds)
        visit(i, circle ? direct(i) : 0);
    while (heap.length) {
        const [d, i] = pop();
        if (d > distance[i]!)
            continue;
        for (const n of neighbors[i]!)
            visit(n, circle
                ? d + Math.hypot(points[2 * n]! - points[2 * i]!, points[2 * n + 1]! - points[2 * i + 1]!)
                : 0);
    }
    return distance;
}
