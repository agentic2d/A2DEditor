import { validateDocument, type EditableMesh, type EditorDocument, type TextureAsset } from '../../model/src/document';
import { meshAppearance } from '../../model/src/appearance';
import { effectiveMeshMask } from '../../model/src/masking';
import { layerAppearance } from '../../model/src/authoring';
import { validateMotionConstraints, type MotionConstraints } from '../../model/src/motion-constraints';
import { objectChannelOverrides } from '../../model/src/object-channel-overrides';
import { apply, type Affine } from '../../model/src/transform';
import { sampleCurve } from './motion';
import { boneMatrices, skinMatrix } from './skeleton';
import { resolveObjectBlendDeltas } from './object-blend';
import { evaluateAppearance } from './appearance';

export interface MotionConstraintViolation {
    code: 'hand-face' | 'above-shoulder';
    side: string;
    mesh: string;
    samples: number;
    /** Fraction of opaque palm pixels inside the face, or height in model pixels. */
    peak: number;
    firstSeconds: number;
    lastSeconds: number;
    peakSeconds: number;
}
export interface MotionConstraintReport {
    accepted: boolean;
    motion: string;
    poses: number;
    violations: MotionConstraintViolation[];
}

type Palm = MotionConstraints['palms'][number];
type Bounds = { minX: number; maxX: number; minY: number; maxY: number };
type Triangle = Bounds & {
    a: number; b: number; c: number;
    x: number; y: number;
    ux: number; uy: number; vx: number; vy: number;
};

function triangles(points: ArrayLike<number>, indices: Uint16Array): Triangle[] {
    const out: Triangle[] = [];
    for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i]! * 2, b = indices[i + 1]! * 2, c = indices[i + 2]! * 2;
        const x = points[a]!, y = points[a + 1]!;
        const dx = points[b]! - x, dy = points[b + 1]! - y;
        const ex = points[c]! - x, ey = points[c + 1]! - y;
        const det = dx * ey - dy * ex;
        if (Math.abs(det) < 1e-12) continue;
        out.push({
            a, b, c, x, y, ux: ey / det, uy: -ex / det, vx: -dy / det, vy: dx / det,
            minX: Math.min(x, points[b]!, points[c]!),
            maxX: Math.max(x, points[b]!, points[c]!),
            minY: Math.min(y, points[b + 1]!, points[c + 1]!),
            maxY: Math.max(y, points[b + 1]!, points[c + 1]!),
        });
    }
    return out;
}

function interpolate(p: ArrayLike<number>, tr: Triangle, u: number, v: number, axis = 0): number {
    return p[tr.a + axis]! * (1 - u - v) + p[tr.b + axis]! * u + p[tr.c + axis]! * v;
}

// Bind the shoulder in rest space once. Tracking the same point on the posed mesh
// also captures translations, scales and other animation baked into blend shapes.
function bindPalm(doc: EditorDocument, part: Palm, mesh: EditableMesh) {
    const root = doc.authoring?.bones.find(b => b.id === part.shoulder);
    const end = doc.authoring?.bones.find(b => b.id === part.end);
    if (!root || !end || end.parentId !== root.id)
        throw new Error('肩肘骨骼不匹配：' + part.mesh);
    const [x, y] = root.head, dx = end.tail[0] - x, dy = end.tail[1] - y;
    const length2 = dx * dx + dy * dy;
    if (!(length2 > 1e-12)) throw new Error('手臂长度异常：' + part.mesh);
    const rest = mesh.forms[0]!;
    const depth = new Float64Array(rest.length);
    for (let i = 0; i < rest.length; i += 2)
        depth[i] = ((rest[i]! - x) * dx + (rest[i + 1]! - y) * dy) / length2;
    let anchor: { tr: Triangle; u: number; v: number; gap: number } | undefined;
    for (const tr of triangles(rest, mesh.indices)) {
        const u = (x - tr.x) * tr.ux + (y - tr.y) * tr.uy;
        const v = (x - tr.x) * tr.vx + (y - tr.y) * tr.vy;
        const gap = Math.max(0, -u, -v, u + v - 1);
        if (!anchor || gap < anchor.gap) anchor = { tr, u, v, gap };
    }
    if (!anchor) throw new Error('无法定位肩部：' + part.mesh);
    return { part, depth, anchor };
}

function target(doc: EditorDocument, id: string) {
    const mesh = doc.meshes.find(m => m.id === id);
    const texture = doc.textures?.find(t => t.id === mesh?.textureId);
    const appearance = meshAppearance(doc, id);
    const skin = doc.authoring?.skins?.find(s => s.meshId === id);
    const rigid = doc.authoring?.bones.some(b => b.drawableIds.includes(id));
    if (!mesh?.uvs || !mesh.indices.length || mesh.parentId || mesh.forms.length !== 1)
        throw new Error('缺少网格或网格不兼容：' + id);
    if (!texture || texture.rgba.length !== texture.width * texture.height * 4)
        throw new Error('缺少有效的 RGBA 贴图：' + id);
    if ((!skin && !rigid) || skin?.vertices.some(v => !v.length))
        throw new Error('缺少有效的骨骼绑定：' + id);
    const mask = effectiveMeshMask(doc, id);
    if (mask.maskedBy.length || mask.culling)
        throw new Error('暂不支持使用裁剪蒙版或背面剔除的网格：' + id);
    let parentId = appearance.partId;
    while (parentId) {
        const parent = doc.authoring?.parts?.find(p => p.id === parentId);
        if (!parent || parent.composite?.maskedBy?.length)
            throw new Error('无法确定父级部件的有效轮廓：' + id);
        parentId = parent.parentId;
    }
    const layer = layerAppearance(doc, id);
    const key = { kind: 'mesh', id } as const;
    const overrides = objectChannelOverrides(doc, key);
    const dynamicAppearance = !!appearance.partId || doc.authoring?.appearanceForms?.some(a => a.meshId === id);
    return { mesh, key, texture, uv: mesh.uvs, appearance, layer, overrides, dynamicAppearance };
}
type Target = ReturnType<typeof target>;

function pose(doc: EditorDocument, g: Target, values: Record<string, number>, matrices: Map<string, Affine>, rules: MotionConstraints) {
    const delta = resolveObjectBlendDeltas(doc, g.key, values);
    const appearance = g.dynamicAppearance ? evaluateAppearance(doc, g.mesh.id, values) : g.appearance;
    const visible = g.dynamicAppearance ? appearance.visible : (g.overrides?.visible ?? appearance.visible);
    const alpha = g.layer.opacity * (g.dynamicAppearance ? appearance.opacity :
        Math.min(1, Math.max(0, (g.overrides?.opacity ?? appearance.opacity) + (delta.opacity ?? 0))));
    if (!Number.isFinite(alpha)) throw new Error('网格透明度异常：' + g.mesh.id);
    if (!g.layer.visible || !visible || alpha < rules.alphaCutoff) return;
    const rest = g.overrides?.positions ?? g.mesh.forms[0]!;
    const points = new Float64Array(rest.length);
    const scale = rules.pixelsPerUnit * rules.supersample;
    for (let i = 0; i < rest.length; i += 2) {
        const matrix = skinMatrix(doc, g.mesh.id, i / 2, matrices, values);
        const [x, y] = apply(matrix, rest[i]! + (delta.positions?.[i] ?? 0),
            rest[i + 1]! + (delta.positions?.[i + 1] ?? 0));
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.max(Math.abs(x), Math.abs(y)) > 20)
            throw new Error('网格坐标超出校验范围：' + g.mesh.id);
        points[i] = x * scale;
        points[i + 1] = y * scale;
    }
    const tris = triangles(points, g.mesh.indices);
    if (!tris.length) throw new Error('网格已退化，无法检查：' + g.mesh.id);
    return { points, tris, uv: g.uv, texture: g.texture, alpha };
}
type Posed = NonNullable<ReturnType<typeof pose>>;

function textureAlpha(tex: TextureAsset, u: number, v: number) {
    const { width, height, rgba } = tex;
    const x = Math.max(0, Math.min(width - 1, u * width - 0.5));
    const y = Math.max(0, Math.min(height - 1, v * height - 0.5));
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const a = 4 * (iy * width + ix) + 3;
    const b = iy + 1 < height ? a + width * 4 : a;
    const col = ix + 1 < width ? 4 : 0;
    return (rgba[a]! * (1 - fx) + rgba[a + col]! * fx) * (1 - fy)
        + (rgba[b]! * (1 - fx) + rgba[b + col]! * fx) * fy;
}

// A dense scratch mask local to each hand avoids per-pixel Set allocations. Face
// coverage is evaluated before compositing, so drawing behind the face is no escape.
function inspect(hand: Posed, face: Posed | undefined, palm: ReturnType<typeof bindPalm>,
    rules: MotionConstraints, scratch: { mask: Uint8Array; budget: number }) {
    const { depth, anchor, part } = palm;
    const shoulderY = interpolate(hand.points, anchor.tr, anchor.u, anchor.v, 1);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const tr of hand.tris) {
        minX = Math.min(minX, tr.minX); maxX = Math.max(maxX, tr.maxX);
        minY = Math.min(minY, tr.minY); maxY = Math.max(maxY, tr.maxY);
    }
    minX = Math.ceil(minX); minY = Math.ceil(minY);
    maxX = Math.floor(maxX); maxY = Math.floor(maxY);
    const width = maxX - minX + 1, area = width * (maxY - minY + 1);
    if (area > 4_194_304) throw new Error('手部像素范围过大，请降低采样精度');
    if (area > scratch.mask.length) scratch.mask = new Uint8Array(area);
    const mask = scratch.mask;
    mask.fill(0, 0, area);
    let total = 0, hits = 0, top = -Infinity;
    function raster(m: Posed, isHand: boolean) {
        const cutoff = rules.alphaCutoff * 255;
        for (const tr of m.tris) {
            if (isHand && Math.max(depth[tr.a]!, depth[tr.b]!, depth[tr.c]!) < rules.palmStartsAt) continue;
            const x0 = Math.max(minX, Math.ceil(tr.minX)), x1 = Math.min(maxX, Math.floor(tr.maxX));
            const y0 = Math.max(minY, Math.ceil(tr.minY)), y1 = Math.min(isHand ? maxY : top, Math.floor(tr.maxY));
            if (x0 > x1 || y0 > y1) continue;
            scratch.budget -= (x1 - x0 + 1) * (y1 - y0 + 1);
            if (scratch.budget < 0) throw new Error('动作校验计算量过大，请分段检查或降低采样精度');
            for (let y = y0; y <= y1; y++) {
                let i = (y - minY) * width + x0 - minX;
                for (let x = x0; x <= x1; x++, i++) {
                    if (isHand ? mask[i] : !mask[i]) continue;
                    const u = (x - tr.x) * tr.ux + (y - tr.y) * tr.uy;
                    const v = (x - tr.x) * tr.vx + (y - tr.y) * tr.vy;
                    if (u < 0 || v < 0 || u + v > 1) continue;
                    if (isHand && interpolate(depth, tr, u, v) < rules.palmStartsAt) continue;
                    if (textureAlpha(m.texture, interpolate(m.uv, tr, u, v), interpolate(m.uv, tr, u, v, 1)) * m.alpha < cutoff) continue;
                    if (isHand) {
                        mask[i] = 1;
                        total++;
                        top = Math.max(top, y);
                    } else {
                        mask[i] = 0;
                        hits++;
                    }
                }
            }
        }
    }
    raster(hand, true);
    if (!total) throw new Error('无法解析手掌轮廓：' + part.mesh);
    if (face) raster(face, false);
    return { overlap: hits / total, height: (top - shoulderY) / rules.supersample };
}

const round = (n: number) => Number(n.toFixed(4));

export function evaluateMotionConstraints(document: EditorDocument, motionId: string, rules: MotionConstraints): MotionConstraintReport {
    validateMotionConstraints(rules, document);
    if (!rules.enabled) return { accepted: true, motion: motionId, poses: 0, violations: [] };
    try {
        validateDocument(document);
    } catch {
        throw new Error('工程的网格、骨骼或动画数据无效，无法检查动作约束。');
    }
    const a = document.authoring;
    const motion = a?.motions?.find(m => m.id === motionId);
    if (!a || !motion || !Number.isFinite(motion.duration) || motion.duration <= 0)
        throw new Error('找不到有效动作：' + motionId);
    if (a.skeletonEnabled === false || a.nativeCascade || a.warps?.length || a.glues?.length ||
        a.swings?.length || a.hairPhysics?.length || a.parameterSprings?.length ||
        document.rigPhysics || document.p1Effects || document.deformPaths?.length)
        throw new Error('该模型使用了校验器暂不支持的变形器或物理模拟');
    const face = rules.checkFace ? target(document, rules.face) : undefined;
    const hands = rules.palms.map(part => {
        const g = target(document, part.mesh);
        return { g, palm: bindPalm(document, part, g.mesh) };
    });
    const stats = new Map<string, MotionConstraintViolation>();
    function fail(code: MotionConstraintViolation['code'], part: Palm, time: number, value: number) {
        const key = code + ':' + part.mesh;
        const v = stats.get(key) ?? { code, mesh: part.mesh, side: part.side, samples: 0,
            firstSeconds: round(time), lastSeconds: 0, peak: -Infinity, peakSeconds: 0 };
        v.samples++;
        v.lastSeconds = round(time);
        if (value > v.peak) {
            v.peak = value;
            v.peakSeconds = round(time);
        }
        stats.set(key, v);
    }

    // Include authored keys and the actual end pose, even for looping clips.
    const hz = Math.max(rules.minSamplesPerSecond, (motion.fps ?? 30) * 2);
    const times = new Set([0, motion.duration]);
    if (!Number.isFinite(hz) || hz * motion.duration > 100_000)
        throw new Error('动作采样点过多，请分段检查');
    for (let i = 0; i < hz * motion.duration; i++) times.add(i / hz);
    const params = new Map(document.parameters.map(p => [p.id, p]));
    const values = Object.fromEntries(document.parameters.map(p => [p.id, Math.fround(p.defaultValue)]));
    const curves = motion.curves.map(curve => {
        const p = params.get(curve.parameterId);
        if (!p || !curve.keys.length) throw new Error('动作曲线缺少参数或关键帧：' + curve.parameterId);
        for (const key of curve.keys) times.add(key.time);
        return { curve, p };
    });
    const scratch = { mask: new Uint8Array(0), budget: 1_000_000_000 };
    for (const time of [...times].sort((a, b) => a - b)) {
        for (const { p, curve } of curves) {
            const value = sampleCurve(curve.keys, time);
            if (!Number.isFinite(value)) throw new Error('动作曲线采样异常：' + p.id);
            values[p.id] = Math.fround(Math.max(p.min, Math.min(p.max, value)));
        }
        const matrices = boneMatrices(document, values);
        const head = face && pose(document, face, values, matrices, rules);
        if (face && !head) throw new Error('检查时缺少有效脸部轮廓');
        for (const { g, palm } of hands) {
            const hand = pose(document, g, values, matrices, rules);
            if (!hand) continue; // Hidden alternate hand drawings are intentionally skipped.
            const { overlap, height } = inspect(hand, head, palm, rules, scratch);
            if (overlap > 0) fail('hand-face', palm.part, time, overlap);
            if (rules.checkShoulderHeight && height > 0) fail('above-shoulder', palm.part, time, height);
        }
    }
    const violations = [...stats.values()].map(v => ({ ...v,
        peak: v.code === 'hand-face' ? Number(v.peak.toFixed(6)) : round(v.peak) }));
    return { accepted: violations.length === 0, motion: motionId, poses: times.size, violations };
}
