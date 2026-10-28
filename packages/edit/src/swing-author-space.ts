import type { EditorDocument } from '../../model/src/document';
import type { Warp } from '../../model/src/deformation';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from '../../eval/src/grid';
import { warpExtrap, warpInGrid } from '../../eval/src/compiled-warp';
import type { SwingNativeShape } from '../../model/src/swing-native';
const f = Math.fround;
export function resolveSwingSpace(doc: EditorDocument, warp: Warp) {
    const values = Object.fromEntries(doc.parameters.map((p) => [p.id, p.defaultValue]));
    const restOf = (w: Warp) => samplePositions(createGrid(w.axes), w.forms.map((v) => new Float32Array(v)), values) ?? new Float32Array(w.forms[0]!);
    const rest = restOf(warp);
    const world = (x: number, y: number): [
        number,
        number
    ] => {
        let id = warp.parentId;
        const seen = new Set<string>();
        while (id !== null) {
            if (seen.has(id) || seen.size >= 32)
                throw new RangeError('Swing parent hierarchy budget');
            seen.add(id);
            const parent = doc.authoring?.warps?.find((w) => w.id === id);
            if (!parent)
                throw new RangeError('Missing swing parent');
            const [bx, by, width, height] = parent.bounds;
            const u = (x - bx) / width, v = (y - by) / height;
            const points = restOf(parent);
            const out = new Float32Array(2);
            if (!warpInGrid(points, parent.cols, parent.rows, parent.bilinear, u, v, out, 0))
                warpExtrap(points, parent.cols, parent.rows, u, v, out, 0);
            x = out[0]!;
            y = out[1]!;
            id = parent.parentId;
        }
        return [f(x), f(y)];
    };
    const xs = rest.filter((_, i) => i % 2 === 0), ys = rest.filter((_, i) => i % 2 === 1);
    const cx = f(f(Math.min(...xs) + Math.max(...xs)) / 2);
    const cy = f(f(Math.min(...ys) + Math.max(...ys)) / 2);
    const extent = Math.max(f(Math.max(...xs) - Math.min(...xs)), f(Math.max(...ys) - Math.min(...ys)));
    const eps = f(Math.max(1, f(extent * f(0.01))));
    const o = world(cx, cy), px = world(f(cx + eps), cy), py = world(cx, f(cy + eps));
    const length = (p: [
        number,
        number
    ]) => Math.max(f(1e-6), f(Math.hypot(f(p[0] - o[0]), f(p[1] - o[1])) / eps));
    const scale: [
        number,
        number
    ] = warp.parentId === null ? [1, 1] : [length(px), length(py)];
    const at = (r: number, c: number) => (r * (warp.cols + 1) + c) * 2;
    const mid = (a: number, b: number) => world(f(f(rest[a]! + rest[b]!) * 0.5), f(f(rest[a + 1]! + rest[b + 1]!) * 0.5));
    const candidates: [
        SwingNativeShape['fulcrum'],
        [
            number,
            number
        ]
    ][] = [
        ['TOP', mid(at(0, 0), at(0, warp.cols))],
        ['BOTTOM', mid(at(warp.rows, 0), at(warp.rows, warp.cols))],
        ['LEFT', mid(at(0, 0), at(warp.rows, 0))],
        ['RIGHT', mid(at(0, warp.cols), at(warp.rows, warp.cols))],
    ];
    candidates.sort((a, b) => a[1][1] - b[1][1] || Math.abs(f(a[1][0] - o[0])) - Math.abs(f(b[1][0] - o[0])));
    return {
        rest,
        scale,
        fulcrum: candidates[0]![0],
        height: f(Math.hypot(candidates.find((c) => c[0] === 'BOTTOM')![1][0] -
            candidates.find((c) => c[0] === 'TOP')![1][0], candidates.find((c) => c[0] === 'BOTTOM')![1][1] -
            candidates.find((c) => c[0] === 'TOP')![1][1])),
        width: f(Math.hypot(candidates.find((c) => c[0] === 'RIGHT')![1][0] -
            candidates.find((c) => c[0] === 'LEFT')![1][0], candidates.find((c) => c[0] === 'RIGHT')![1][1] -
            candidates.find((c) => c[0] === 'LEFT')![1][1])),
    };
}
export function resolveAuthoredSwings(doc: EditorDocument): EditorDocument {
    const swings = doc.authoring?.swings;
    if (!doc.authoring || !swings?.some((s) => s.swingAuthor))
        return doc;
    return {
        ...doc,
        authoring: {
            ...doc.authoring,
            swingAuthors: doc.authoring.swingAuthors?.map((record) => ({
                ...record,
                motions: record.motions.map((motion) => {
                    const projection = swings.find((s) => motion.generatedIds.includes(s.id));
                    return projection?.swingAuthor ? { ...motion, config: projection.swingAuthor } : motion;
                }),
            })),
            swings: swings.map((s) => {
                if (!s.swingAuthor)
                    return s;
                const warp = doc.authoring?.warps?.find((w) => w.id === s.warpId);
                if (!warp)
                    throw new RangeError('Missing authored swing warp');
                const space = resolveSwingSpace(doc, warp);
                const shape = {
                    ...s.swingAuthor,
                    fulcrum: s.swingAuthor.fulcrum === 'AUTO' ? space.fulcrum : s.swingAuthor.fulcrum,
                };
                const parameterIds = s.swingNative?.parameterIds ?? [s.parameterId];
                if (parameterIds.length !== shape.segments)
                    throw new RangeError('Swing segment parameter count');
                return { ...s, swingNative: { shape, parameterIds, scale: space.scale } };
            }),
        },
    };
}
