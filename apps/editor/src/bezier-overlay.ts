import type { BezierWarpState, Point } from '../../../packages/edit/src/bezier-warp';
export function bezierOverlay(state: BezierWarpState, focused: number | undefined, project: (p: Point, uv: Point) => Point) {
    const { columns, rows } = state;
    const width = columns + 1;
    const anchors = state.anchors.map((p, index) => {
        const uv: Point = [(index % width) / columns, Math.floor(index / width) / rows];
        return { kind: 'bezier-anchor' as const, index, p, uv, screen: project(p, uv) };
    });
    const indices = new Map(Object.keys(state.handles).map((key, i) => [key, i]));
    const tangents: {
        kind: 'bezier-handle';
        index: number;
        handle: string;
        p: Point;
        uv: Point;
        screen: Point;
    }[] = [];
    const curves: string[] = [], stems: string[] = [];
    function tangent(i: number, direction: 'left' | 'right' | 'top' | 'bottom') {
        const { uv, screen: origin } = anchors[i]!;
        const handle = `${Math.floor(i / width)}:${i % width}:${direction}`;
        const p = state.handles[handle]!;
        const screen = project(p, uv);
        if (i === focused) {
            tangents.push({ kind: 'bezier-handle', index: indices.get(handle)!, handle, p, uv, screen });
            stems.push('M' + origin + 'L' + screen);
        }
        return screen;
    }
    function segment(i: number, j: number, vertical: boolean) {
        const a = tangent(i, vertical ? 'bottom' : 'right');
        const b = tangent(j, vertical ? 'top' : 'left');
        curves.push('M' + anchors[i]!.screen + 'C' + a + ' ' + b + ' ' + anchors[j]!.screen);
    }
    for (let r = 0; r <= rows; r++)
        for (let c = 0; c <= columns; c++) {
            const i = r * width + c;
            if (c < columns)
                segment(i, i + 1, false);
            if (r < rows)
                segment(i, i + width, true);
        }
    return { path: curves.join(''), stems: stems.join(''), anchors, tangents };
}
