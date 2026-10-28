export interface AutoBone {
    parent: number;
    headX: number;
    headY: number;
    tailX: number;
    tailY: number;
    blend: number;
}
export interface JointWeight {
    from: number;
    to: number;
    weight: number;
}
const direction = (b: AutoBone) => {
    const length = Math.max(1e-9, Math.hypot(b.tailX - b.headX, b.tailY - b.headY));
    return [(b.tailX - b.headX) / length, (b.tailY - b.headY) / length] as const;
};
export function computeJointWeights(positions: Float32Array, bones: readonly AutoBone[], triangles: Uint16Array = new Uint16Array()): JointWeight[] {
    if (!bones.length)
        return [];
    const normal = (child: number) => {
        const c = bones[child]!, p = bones[c.parent], d = direction(c);
        if (!p)
            return d;
        const pd = direction(p), x = pd[0] + d[0], y = pd[1] + d[1], length = Math.hypot(x, y);
        return length < 1e-6 ? d : ([x / length, y / length] as const);
    };
    const signed = (x: number, y: number, child: number) => {
        const c = bones[child]!, n = normal(child);
        return (x - c.headX) * n[0] + (y - c.headY) * n[1];
    };
    const children = bones.map((_, i) => bones.map((b, j) => (b.parent === i ? j : -1)).filter((j) => j >= 0));
    const rigid = (x: number, y: number) => {
        let best = 0, distance = Infinity;
        for (let i = 0; i < bones.length; i++) {
            const b = bones[i]!, dx = b.tailX - b.headX, dy = b.tailY - b.headY, l = dx * dx + dy * dy, t = l > 1e-12 ? Math.min(1, Math.max(0, ((x - b.headX) * dx + (y - b.headY) * dy) / l)) : 0, d = Math.hypot(x - b.headX - t * dx, y - b.headY - t * dy);
            if (d < distance) {
                best = i;
                distance = d;
            }
        }
        return best;
    };
    const result: JointWeight[] = [];
    for (let i = 0; i < positions.length; i += 2) {
        const x = positions[i]!, y = positions[i + 1]!, owner = rigid(x, y);
        let best: JointWeight | undefined, distance = Infinity;
        const consider = (parent: number, child: number) => {
            const half = bones[child]!.blend;
            if (half <= 0)
                return;
            const s = signed(x, y, child);
            if (!(child === owner ? s < half : s > -half) || Math.abs(s) >= distance)
                return;
            distance = Math.abs(s);
            const t = Math.min(1, Math.max(0, (s + half) / (2 * half))), weight = Math.fround(t * t * (3 - 2 * t));
            best =
                weight <= 0
                    ? { from: parent, to: parent, weight: 0 }
                    : weight >= 1
                        ? { from: child, to: child, weight: 0 }
                        : { from: parent, to: child, weight };
        };
        const parent = bones[owner]!.parent;
        if (parent >= 0)
            consider(parent, owner);
        for (const child of children[owner]!)
            consider(owner, child);
        result.push(best ?? { from: owner, to: owner, weight: 0 });
    }
    if (!triangles.length)
        return result;
    const edges = Array.from({ length: result.length }, () => new Map<number, number>());
    const edge = (a: number, b: number) => {
        if (a === b)
            return;
        const length = Math.hypot(Math.fround(positions[a * 2]! - positions[b * 2]!), Math.fround(positions[a * 2 + 1]! - positions[b * 2 + 1]!));
        edges[a]!.set(b, Math.min(edges[a]!.get(b) ?? Infinity, length));
        edges[b]!.set(a, Math.min(edges[b]!.get(a) ?? Infinity, length));
    };
    for (let i = 0; i < triangles.length; i += 3) {
        const a = triangles[i]!, b = triangles[i + 1]!, c = triangles[i + 2]!;
        edge(a, b);
        edge(b, c);
        edge(c, a);
    }
    const distances = (seeds: number[]) => {
        const d = new Float64Array(result.length).fill(Infinity), heap: [
            number,
            number
        ][] = [];
        const push = (item: [
            number,
            number
        ]) => {
            let i = heap.length;
            heap.push(item);
            while (i > 0) {
                const p = (i - 1) >> 1;
                if (heap[p]![0] <= item[0])
                    break;
                heap[i] = heap[p]!;
                i = p;
            }
            heap[i] = item;
        };
        const pop = () => {
            const item = heap[0]!, last = heap.pop()!;
            if (heap.length) {
                let i = 0;
                while (i * 2 + 1 < heap.length) {
                    let c = i * 2 + 1;
                    if (c + 1 < heap.length && heap[c + 1]![0] < heap[c]![0])
                        c++;
                    if (heap[c]![0] >= last[0])
                        break;
                    heap[i] = heap[c]!;
                    i = c;
                }
                heap[i] = last;
            }
            return item;
        };
        for (const i of seeds) {
            d[i] = 0;
            push([0, i]);
        }
        while (heap.length) {
            const [distance, i] = pop();
            if (distance > d[i]!)
                continue;
            for (const [next, length] of edges[i]!) {
                const value = distance + length;
                if (value < d[next]!) {
                    d[next] = value;
                    push([value, next]);
                }
            }
        }
        return d;
    };
    const initial = result.slice(), isRigid = (w: JointWeight) => w.from === w.to || w.weight <= 0, smooth = (v: number) => {
        const t = Math.max(0, Math.min(1, v));
        return t * t * (3 - 2 * t);
    };
    for (let child = 0; child < bones.length; child++) {
        const bone = bones[child]!, parent = bone.parent, half = bone.blend;
        if (parent < 0 || half <= 0)
            continue;
        const n = normal(child), axial = initial.map((_, i) => signed(positions[i * 2]!, positions[i * 2 + 1]!, child));
        const parents = initial.flatMap((w, i) => w.from === parent && isRigid(w) && axial[i]! <= -half ? [i] : []), children = initial.flatMap((w, i) => w.from === child && isRigid(w) && axial[i]! >= half ? [i] : []);
        if (!parents.length || !children.length)
            continue;
        const dp = distances(parents), dc = distances(children);
        for (let i = 0; i < initial.length; i++) {
            const w = initial[i]!, s = axial[i]!;
            if (![parent, child].includes(w.from) ||
                ![parent, child].includes(w.to) ||
                Math.abs(s) >= half ||
                !Number.isFinite(dp[i]! + dc[i]!) ||
                dp[i]! + dc[i]! <= 1e-9)
                continue;
            const dx = positions[i * 2]! - bone.headX, dy = positions[i * 2 + 1]! - bone.headY, lateral = Math.abs(-dx * n[1] + dy * n[0]), original = w.from === child ? 1 : isRigid(w) ? 0 : w.weight, geometric = dp[i]! / (dp[i]! + dc[i]!), weight = Math.fround(Math.max(0, Math.min(1, original +
                (geometric - original) *
                    smooth(lateral / half) *
                    Math.max(0, Math.min(1, 1 - (s / half) ** 2)))));
            result[i] =
                weight <= 0
                    ? { from: parent, to: parent, weight: 0 }
                    : weight >= 1
                        ? { from: child, to: child, weight: 0 }
                        : { from: parent, to: child, weight };
        }
    }
    return result;
}
