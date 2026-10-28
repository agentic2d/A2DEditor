import type { EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import { lowerMixedSkin } from './native-mixed-skin';
import { lowerLinearSkin } from './native-linear-skin';
import { lowerJointAngleSkin } from './native-joint-angle-skin';
export function lowerNativeSkinWarp(doc: EditorDocument): EditorDocument | null {
    try {
        validateDocument(doc);
    }
    catch {
        return null;
    }
    const a = doc.authoring;
    if (!a?.skins?.length || a.warps?.length !== 1)
        return null;
    const w = a.warps[0]!;
    if (w.parentId !== null ||
        w.axes.length ||
        w.forms.length !== 1 ||
        a.swings?.length ||
        w.meshIds.length !== doc.meshes.length ||
        new Set(w.meshIds).size !== doc.meshes.length ||
        doc.meshes.some((m) => !w.meshIds.includes(m.id)))
        return null;
    const [x, y, width, height] = w.bounds;
    const f = w.forms[0]!;
    const re = (f[2 * w.cols]! - f[0]!) / width;
    const im = (f[2 * w.cols + 1]! - f[1]!) / width;
    const scale = Math.hypot(re, im);
    if (!Number.isFinite(scale) || scale <= 1e-8)
        return null;
    const tx = f[0]! - re * x + im * y;
    const ty = f[1]! - im * x - re * y;
    const point = (px: number, py: number): readonly [
        number,
        number
    ] => [
        re * px - im * py + tx,
        im * px + re * py + ty,
    ];
    const close = (u: number, v: number) => Number.isFinite(u) && Math.abs(u - v) <= 1e-10 * Math.max(1, Math.abs(u), Math.abs(v));
    for (let row = 0; row <= w.rows; row++) {
        for (let col = 0; col <= w.cols; col++) {
            const p = point(x + (width * col) / w.cols, y + (height * row) / w.rows);
            const i = 2 * (row * (w.cols + 1) + col);
            if (!close(f[i]!, p[0]) || !close(f[i + 1]!, p[1]))
                return null;
        }
    }
    const rotations: EditorDocument['rotations'][number][] = [];
    const parents = new Map<string, string | null>();
    const used = new Set([
        ...doc.rotations.map((r) => r.id),
        ...doc.meshes.map((m) => m.id),
        ...a.bones.map((b) => b.id),
    ]);
    let serial = 0;
    const fresh = () => {
        let id: string;
        do {
            id = `__skinwarp_${serial++}`;
        } while (used.has(id));
        used.add(id);
        return id;
    };
    const angle = (Math.atan2(im, re) * 180) / Math.PI;
    for (const mesh of doc.meshes) {
        if (mesh.parentId === null) {
            parents.set(mesh.id, null);
            continue;
        }
        const outer = fresh();
        rotations.push({
            id: outer,
            parentId: null,
            angleParameterId: null,
            degreesPerUnit: 0,
            transform: { angleDegrees: angle, scale, flipX: false, flipY: false, ox: tx, oy: ty },
        });
        let parentId = outer;
        const chain: EditorDocument['rotations'][number][] = [];
        let node = doc.rotations.find((r) => r.id === mesh.parentId);
        while (node) {
            chain.push(node);
            node = doc.rotations.find((r) => r.id === node!.parentId);
        }
        for (const node of chain.reverse()) {
            const id = fresh();
            rotations.push({ ...node, id, parentId });
            parentId = id;
        }
        const inner = fresh();
        rotations.push({
            id: inner,
            parentId,
            angleParameterId: null,
            degreesPerUnit: 0,
            transform: {
                angleDegrees: -angle,
                scale: 1 / scale,
                flipX: false,
                flipY: false,
                ox: -(re * tx + im * ty) / (scale * scale),
                oy: (im * tx - re * ty) / (scale * scale),
            },
        });
        parents.set(mesh.id, inner);
    }
    const candidate: EditorDocument = {
        ...doc,
        rotations,
        meshes: doc.meshes.map((m) => ({
            ...m,
            parentId: parents.get(m.id) ?? null,
            forms: m.forms.map((form) => form.map((_, i) => {
                const j = i - (i % 2);
                return point(form[j]!, form[j + 1]!)[i % 2]!;
            })),
        })),
        authoring: {
            ...a,
            warps: [],
            bones: a.bones.map((b) => ({ ...b, head: point(...b.head), tail: point(...b.tail) })),
        },
    };
    const lowered = lowerMixedSkin(candidate) ?? lowerLinearSkin(candidate) ?? lowerJointAngleSkin(candidate);
    if (!lowered)
        return null;
    try {
        validateDocument(lowered);
        return lowered;
    }
    catch {
        return null;
    }
}
