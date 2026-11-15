export function traceLimb(positions: Float32Array, indices: Uint16Array, root: readonly [
    number,
    number
], fractions: readonly number[]): (readonly [
    number,
    number
])[] {
    const count = positions.length / 2;
    if (!count)
        throw new RangeError('Empty limb');
    const adj = Array.from({ length: count }, () => new Set<number>());
    for (let i = 0; i < indices.length; i += 3)
        for (let k = 0; k < 3; k++) {
            const a = indices[i + k]!, b = indices[i + ((k + 1) % 3)]!;
            adj[a]!.add(b);
            adj[b]!.add(a);
        }
    const d = (a: number, b: number) => Math.hypot(positions[a * 2]! - positions[b * 2]!, positions[a * 2 + 1]! - positions[b * 2 + 1]!);
    for (let i = 0; i < count; i++)
        if (!adj[i]!.size) {
            const near = Array.from({ length: count }, (_, j) => j)
                .filter((j) => j !== i)
                .sort((a, b) => d(i, a) - d(i, b))
                .slice(0, 4);
            for (const j of near) {
                adj[i]!.add(j);
                adj[j]!.add(i);
            }
        }
    const seed = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.hypot(positions[a * 2]! - root[0], positions[a * 2 + 1]! - root[1]) -
        Math.hypot(positions[b * 2]! - root[0], positions[b * 2 + 1]! - root[1]))[0]!;
    const dist = Array<number>(count).fill(Infinity), pred = Array<number>(count).fill(-1), visited = new Set<number>();
    dist[seed] = 0;
    for (let n = 0; n < count; n++) {
        let u = -1;
        for (let i = 0; i < count; i++)
            if (!visited.has(i) && (u < 0 || dist[i]! < dist[u]!))
                u = i;
        if (u < 0 || !Number.isFinite(dist[u]))
            break;
        visited.add(u);
        for (const v of adj[u]!)
            if (dist[u]! + d(u, v) < dist[v]!) {
                dist[v] = dist[u]! + d(u, v);
                pred[v] = u;
            }
    }
    let tip = seed;
    for (const i of visited)
        if (dist[i]! > dist[tip]!)
            tip = i;
    const path: number[] = [];
    for (let i = tip; i >= 0; i = pred[i]!)
        path.push(i);
    path.reverse();
    const length = dist[tip]!;
    return fractions.map((f) => {
        const target = Math.max(0, Math.min(1, f)) * length;
        let k = 1;
        while (k < path.length && dist[path[k]!]! < target)
            k++;
        const a = path[Math.max(0, k - 1)]!, b = path[Math.min(k, path.length - 1)]!, t = dist[b] === dist[a] ? 0 : (target - dist[a]!) / (dist[b]! - dist[a]!);
        return [
            positions[a * 2]! + (positions[b * 2]! - positions[a * 2]!) * t,
            positions[a * 2 + 1]! + (positions[b * 2 + 1]! - positions[a * 2 + 1]!) * t,
        ] as const;
    });
}
