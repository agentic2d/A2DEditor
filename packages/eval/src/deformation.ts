import { deformSwingNative } from './swing-native';
import { objectBlendGlueIntensity } from './object-blend';
import type { EditorDocument } from '../../model/src/document';
import type { EvaluatedMesh } from './document';
import { createGrid } from '../../model/src/grid';
import { samplePositions } from './grid';
import { warpInGrid, warpExtrap } from './compiled-warp';
export function applyDeformation(doc: EditorDocument, meshes: EvaluatedMesh[], values: Readonly<Record<string, number>>): void {
    const a = doc.authoring;
    const warps = a?.warps ?? [];
    for (const mesh of meshes) {
        const active = warps.filter((w) => w.meshIds.includes(mesh.id));
        let warp = active.find((w) => !active.some((other) => other.parentId === w.id));
        while (warp) {
            const points = samplePositions(createGrid(warp.axes), warp.forms.map((f: readonly number[]) => Float32Array.from(f)), values);
            if (!points)
                throw new RangeError('Missing warp form');
            const rest = Array.from(points);
            const swings = [...(a?.swings?.filter((s) => s.warpId === warp!.id) ?? [])];
            const bends = (s: (typeof swings)[number]) => s.swingNative
                ? (s.swingNative.shape.fulcrum === 'TOP' || s.swingNative.shape.fulcrum === 'BOTTOM') ===
                    (s.swingNative.shape.kind === 'LATERAL')
                    ? 1
                    : 0
                : 0;
            swings.sort((a, b) => bends(a) - bends(b));
            for (const swing of swings) {
                if (swing.swingNative) {
                    const native = swing.swingNative;
                    const input = native.parameterIds.map((id) => {
                        const p = doc.parameters.find((p) => p.id === id)!;
                        const v = values[id] ?? p.defaultValue;
                        return v >= p.defaultValue
                            ? (v - p.defaultValue) / (p.max - p.defaultValue || 1)
                            : (v - p.defaultValue) / (p.defaultValue - p.min || 1);
                    });
                    const result = deformSwingNative(rest, warp.rows, warp.cols, native.shape, input, Array.from(points), native.scale[0], native.scale[1]);
                    points.set(result);
                    continue;
                }
                const p = doc.parameters.find((p) => p.id === swing.parameterId)!;
                const v = values[p.id] ?? p.defaultValue;
                const n = v >= p.defaultValue
                    ? (v - p.defaultValue) / (p.max - p.defaultValue || 1)
                    : (v - p.defaultValue) / (p.defaultValue - p.min || 1);
                for (let i = 0; i < points.length; i += 2) {
                    const row = Math.floor(i / 2 / (warp.cols + 1)) / warp.rows;
                    points[i + (swing.axis === 'x' ? 0 : 1)] =
                        points[i + (swing.axis === 'x' ? 0 : 1)]! + n * swing.amplitude * row;
                }
            }
            const [x, y, width, height] = warp.bounds;
            for (let i = 0; i < mesh.positions.length; i += 2) {
                const u = (mesh.positions[i]! - x) / width, v = (mesh.positions[i + 1]! - y) / height;
                if (!warpInGrid(points, warp.cols, warp.rows, warp.bilinear, u, v, mesh.positions, i))
                    warpExtrap(points, warp.cols, warp.rows, u, v, mesh.positions, i);
            }
            warp = warps.find((w) => w.id === warp!.parentId);
        }
    }
    for (const glue of a?.glues ?? []) {
        const ma = meshes.find((m) => m.id === glue.meshA), mb = meshes.find((m) => m.id === glue.meshB);
        if (!ma || !mb)
            continue;
        const intensity = objectBlendGlueIntensity(doc, glue.id, values);
        for (const pair of glue.pairs) {
            for (let c = 0; c < 2; c++) {
                const ai = pair.a * 2 + c, bi = pair.b * 2 + c;
                const a = ma.positions[ai]!, b = mb.positions[bi]!;
                ma.positions[ai] = a + (b - a) * pair.weightA * intensity;
                mb.positions[bi] = b + (a - b) * pair.weightB * intensity;
            }
        }
    }
}
