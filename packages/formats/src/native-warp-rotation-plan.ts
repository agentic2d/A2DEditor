import type { EditorDocument } from '../../model/src/document';
import type { Warp } from '../../model/src/deformation';
import { certifyRotationWarpPatch } from './native-warp-rotation-patch';
import { lowerSimilarityWarps } from './native-warp-similarity';
export function nativeWarpRotationPatchPlan(doc: EditorDocument, warp: Warp | undefined = doc.authoring?.warps?.[0]) {
    if (!warp || !doc.authoring?.warps?.includes(warp))
        return null;
    const meshes = doc.meshes.filter((m) => warp.meshIds.includes(m.id));
    if (meshes.length === 0 ||
        meshes.length !== new Set(warp.meshIds).size ||
        !validGrid(warp.axes, warp.forms.length, doc) ||
        doc.authoring?.swings?.some((s) => s.warpId === warp.id) ||
        doc.authoring?.warps?.some((w) => w.id !== warp.id && w.meshIds.some((id) => warp.meshIds.includes(id))))
        return null;
    const disks: {
        center: readonly [
            number,
            number
        ];
        radius: number;
    }[] = [];
    for (const mesh of meshes) {
        const rotation = doc.rotations.find((r) => r.id === mesh.parentId);
        if (doc.authoring?.skins?.some((s) => s.meshId === mesh.id) ||
            !rotation ||
            rotation.parentId !== null ||
            !Number.isFinite(rotation.degreesPerUnit) ||
            (rotation.angleParameterId !== null &&
                !doc.parameters.some((p) => p.id === rotation.angleParameterId)) ||
            !validGrid(mesh.grid.axes.map((a) => ({ parameterId: a.parameterId, keys: Array.from(a.keys) })), mesh.forms.length, doc))
            return null;
        const angleParameter = doc.parameters.find((p) => p.id === rotation.angleParameterId);
        if (angleParameter &&
            (![angleParameter.min, angleParameter.max].every(Number.isFinite) ||
                ![angleParameter.min, angleParameter.max].every((v) => Number.isFinite(Math.fround(rotation.transform.angleDegrees + rotation.degreesPerUnit * v)))))
            return null;
        let localRadius = 0;
        for (const form of mesh.forms) {
            if (form.length !== mesh.forms[0]!.length || !form.every(Number.isFinite))
                return null;
            for (let i = 0; i < form.length; i += 2)
                localRadius = Math.max(localRadius, Math.hypot(form[i]!, form[i + 1]!));
        }
        const forms = [rotation.transform];
        let scale = 0;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const form of [rotation.transform, ...forms]) {
            if (form.flipX ||
                form.flipY ||
                form.scale <= 0 ||
                ![form.angleDegrees, form.scale, form.ox, form.oy].every((v) => Number.isFinite(Math.fround(v))))
                return null;
        }
        for (const form of forms) {
            scale = Math.max(scale, form.scale);
            minX = Math.min(minX, form.ox);
            maxX = Math.max(maxX, form.ox);
            minY = Math.min(minY, form.oy);
            maxY = Math.max(maxY, form.oy);
        }
        const center = [(minX + maxX) / 2, (minY + maxY) / 2] as const;
        const radius = localRadius * scale + Math.hypot(maxX - minX, maxY - minY) / 2;
        const slack = 1e-5 * Math.max(1, radius, Math.abs(center[0]), Math.abs(center[1]));
        disks.push({ center, radius: radius + slack });
    }
    const center = disks[0]!.center;
    const radius = Math.max(...disks.map((d) => d.radius + Math.hypot(d.center[0] - center[0], d.center[1] - center[1])));
    const certificate = certifyRotationWarpPatch(warp, center, radius);
    if (!certificate)
        return null;
    const replacementWarp: Warp = {
        ...warp,
        cols: 1,
        rows: 1,
        forms: certificate.forms.map(({ origin: [tx, ty], scale, angleDegrees }) => {
            const angle = (angleDegrees * Math.PI) / 180;
            const a = scale * Math.cos(angle), b = scale * Math.sin(angle);
            const [x, y, width, height] = warp.bounds;
            return [
                [x, y],
                [x + width, y],
                [x, y + height],
                [x + width, y + height],
            ].flatMap(([px, py]) => [a * px! - b * py! + tx, b * px! + a * py! + ty]);
        }),
    };
    const document: EditorDocument = {
        ...doc,
        authoring: {
            ...doc.authoring!,
            warps: doc.authoring!.warps!.map((w) => (w.id === warp.id ? replacementWarp : w)),
        },
    };
    const plan = lowerSimilarityWarps(document);
    if (!plan?.some((entry) => entry.warp.id === warp.id))
        return null;
    return { replacementWarp, document, plan, certificate, inputBounds: { center, radius } };
}
function validGrid(axes: readonly {
    parameterId: string;
    keys: readonly number[];
}[], count: number, doc: EditorDocument) {
    const ids = new Set<string>();
    let size = 1;
    for (const axis of axes) {
        if (ids.has(axis.parameterId) ||
            !doc.parameters.some((p) => p.id === axis.parameterId) ||
            axis.keys.length === 0 ||
            axis.keys.some((v, i) => !Number.isFinite(v) || (i > 0 && v <= axis.keys[i - 1]!)))
            return false;
        ids.add(axis.parameterId);
        size *= axis.keys.length;
    }
    return count === size;
}
