export type Point = readonly [
    number,
    number
];
export interface BezierWarpState {
    rows: number;
    columns: number;
    anchors: Point[];
    handles: Record<string, Point>;
    residual?: readonly number[];
}
export function initBezierWarp(points: readonly number[], rows: number, columns: number, patchRows: number, patchColumns: number): BezierWarpState {
    if (![patchRows, patchColumns].every((v) => Number.isInteger(v) && v >= 1 && v <= 16))
        throw new RangeError('Bezier divisions must be 1..16');
    const sample = (u: number, v: number): Point => {
        const x = u * columns, y = v * rows, c = Math.min(columns - 1, Math.floor(x)), r = Math.min(rows - 1, Math.floor(y)), s = x - c, t = y - r;
        const p = (r: number, c: number): Point => [
            points[(r * (columns + 1) + c) * 2]!,
            points[(r * (columns + 1) + c) * 2 + 1]!,
        ];
        const a = p(r, c), b = p(r, c + 1), d = p(r + 1, c), e = p(r + 1, c + 1);
        return [0, 1].map((i) => a[i]! * (1 - s) * (1 - t) + b[i]! * s * (1 - t) + d[i]! * (1 - s) * t + e[i]! * s * t) as unknown as Point;
    };
    const anchors: Point[] = [], handles: Record<string, Point> = {};
    for (let r = 0; r <= patchRows; r++)
        for (let c = 0; c <= patchColumns; c++) {
            const u = c / patchColumns, v = r / patchRows;
            anchors.push(sample(u, v));
            for (const [dir, du, dv] of [
                ['left', -1 / 3 / patchColumns, 0],
                ['right', 1 / 3 / patchColumns, 0],
                ['top', 0, -1 / 3 / patchRows],
                ['bottom', 0, 1 / 3 / patchRows],
            ] as const) {
                const neighbor = sample(Math.max(0, Math.min(1, u + du * 3)), Math.max(0, Math.min(1, v + dv * 3)));
                const anchor = anchors[anchors.length - 1]!;
                handles[`${r}:${c}:${dir}`] = [
                    anchor[0] + (neighbor[0] - anchor[0]) / 3,
                    anchor[1] + (neighbor[1] - anchor[1]) / 3,
                ];
            }
        }
    return { rows: patchRows, columns: patchColumns, anchors, handles };
}
export function moveBezierAnchor(state: BezierWarpState, index: number, point: Point): BezierWarpState {
    const old = state.anchors[index];
    if (!old || point.some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid anchor');
    const r = Math.floor(index / (state.columns + 1)), c = index % (state.columns + 1), handles = { ...state.handles };
    for (const dir of ['left', 'right', 'top', 'bottom']) {
        const key = `${r}:${c}:${dir}`, h = handles[key]!;
        handles[key] = [h[0] + point[0] - old[0], h[1] + point[1] - old[1]];
    }
    return { ...state, anchors: state.anchors.map((p, i) => (i === index ? point : p)), handles };
}
export function moveBezierHandle(state: BezierWarpState, key: string, point: Point, smooth = true): BezierWarpState {
    const [rs, cs, direction] = key.split(':'), r = Number(rs), c = Number(cs);
    if (!state.handles[key] || point.some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid Bezier handle');
    const anchor = state.anchors[r * (state.columns + 1) + c];
    if (!anchor)
        throw new RangeError('Missing Bezier anchor');
    const opposite = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' }[direction!];
    const handles = { ...state.handles, [key]: point };
    const oppositeKey = `${r}:${c}:${opposite}`, other = state.handles[oppositeKey];
    if (smooth && other) {
        const dx = point[0] - anchor[0], dy = point[1] - anchor[1], length = Math.hypot(dx, dy);
        const otherLength = Math.hypot(other[0] - anchor[0], other[1] - anchor[1]);
        if (length > 0.0001)
            handles[oppositeKey] = [
                anchor[0] - (dx / length) * otherLength,
                anchor[1] - (dy / length) * otherLength,
            ];
    }
    return { ...state, handles };
}
export function bakeBezierWarp(state: BezierWarpState, rows: number, columns: number): number[] {
    const output: number[] = [], bern = (u: number) => [(1 - u) ** 3, 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u * u, u ** 3];
    const a = (r: number, c: number) => state.anchors[r * (state.columns + 1) + c]!, h = (r: number, c: number, d: string) => state.handles[`${r}:${c}:${d}`]!;
    for (let row = 0; row <= rows; row++)
        for (let col = 0; col <= columns; col++) {
            const u = (col / columns) * state.columns, v = (row / rows) * state.rows, c = Math.min(state.columns - 1, Math.floor(u)), r = Math.min(state.rows - 1, Math.floor(v));
            const p: Point[][] = [
                [a(r, c), h(r, c, 'right'), h(r, c + 1, 'left'), a(r, c + 1)],
                [h(r, c, 'bottom'), [0, 0], [0, 0], h(r, c + 1, 'bottom')],
                [h(r + 1, c, 'top'), [0, 0], [0, 0], h(r + 1, c + 1, 'top')],
                [a(r + 1, c), h(r + 1, c, 'right'), h(r + 1, c + 1, 'left'), a(r + 1, c + 1)],
            ];
            for (const [i, j, bi, bj, ci, cj, di, dj] of [
                [1, 1, 0, 1, 1, 0, 0, 0],
                [1, 2, 0, 2, 1, 3, 0, 3],
                [2, 1, 3, 1, 2, 0, 3, 0],
                [2, 2, 3, 2, 2, 3, 3, 3],
            ])
                p[i!]![j!] = [0, 1].map((k) => p[bi!]![bj!]![k]! + p[ci!]![cj!]![k]! - p[di!]![dj!]![k]!) as unknown as Point;
            const bs = bern(u - c), bt = bern(v - r);
            for (let k = 0; k < 2; k++) {
                let value = 0;
                for (let i = 0; i < 4; i++)
                    for (let j = 0; j < 4; j++)
                        value += bt[i]! * bs[j]! * p[i]![j]![k]!;
                output.push(value);
            }
        }
    if (state.residual) {
        if (state.residual.length !== output.length)
            throw new RangeError('Stale Bezier residual');
        return output.map((v, i) => v + state.residual![i]!);
    }
    return output;
}
export function refitBezierForms(node: import('../../model/src/native-cascade').NativeCascade['deformers'][number], rows: number, columns: number) {
    if (node.type !== 'warp')
        throw new RangeError('Expected warp');
    const fit = (form: import('../../model/src/native-cascade').CascadeForm) => {
        if (!form.controlPoints)
            return { form, state: null };
        const state = initBezierControls(form.controlPoints, node.rows!, node.columns!, rows, columns);
        return {
            state,
            form: { ...form, controlPoints: bakeBezierWarp(state, node.rows!, node.columns!) },
        };
    };
    const cells = node.grid.cells.map((c) => ({ ...c, ...fit(c.form) }));
    return {
        node: {
            ...node,
            grid: { ...node.grid, cells: cells.map((c) => ({ coordinate: c.coordinate, form: c.form })) },
            ...(node.blendShapes
                ? {
                    blendShapes: node.blendShapes.map((b) => ({
                        ...b,
                        forms: b.forms.map((f) => (f ? fit(f).form : null)),
                    })),
                }
                : {}),
        },
        states: cells.map((c) => c.state!),
    };
}
export function initBezierControls(points: readonly number[], rows: number, columns: number, patchRows: number, patchColumns: number): BezierWarpState {
    const state = initBezierWarp(points, rows, columns, patchRows, patchColumns), sampled = bakeBezierWarp(state, rows, columns);
    return { ...state, residual: points.map((v, i) => v - sampled[i]!) };
}
export function bezierBasis(points: readonly number[]): string {
    return JSON.stringify(points);
}
export function bezierControlUV(state: BezierWarpState, control: string | number): Point {
    if (typeof control === 'number')
        return [
            (control % (state.columns + 1)) / state.columns,
            Math.floor(control / (state.columns + 1)) / state.rows,
        ];
    const [row, column] = control.split(':').map(Number);
    return [column! / state.columns, row! / state.rows];
}
export function transformBezierControls(state: BezierWarpState, rows: number, columns: number, points: readonly number[], transform: (p: Point, uv: Point) => Point): BezierWarpState {
    const next: BezierWarpState = {
        rows: state.rows,
        columns: state.columns,
        anchors: state.anchors.map((p, i) => transform(p, bezierControlUV(state, i))),
        handles: Object.fromEntries(Object.entries(state.handles).map(([key, p]) => [
            key,
            transform(p, bezierControlUV(state, key)),
        ])),
    };
    const sampled = bakeBezierWarp(next, rows, columns);
    if (sampled.length !== points.length)
        throw new RangeError('Stale Bezier lattice');
    return { ...next, residual: points.map((v, i) => v - sampled[i]!) };
}
export function pruneOrphanBezierControls(doc: import('../../model/src/document').EditorDocument) {
    const a = doc.authoring;
    if (!a?.bezierWarps?.length)
        return doc;
    const nodes = new Map(a.nativeCascade?.deformers.map((n) => [n.id, n]));
    const bezierWarps = a.bezierWarps.filter((r) => {
        const node = nodes.get(r.id);
        return (node?.type === 'warp' &&
            (r.blendId
                ? node.blendShapes?.find((b) => b.id === r.blendId)?.forms[r.cell]
                : node.grid.cells[r.cell]));
    });
    return bezierWarps.length === a.bezierWarps.length
        ? doc
        : { ...doc, authoring: { ...a, bezierWarps } };
}
