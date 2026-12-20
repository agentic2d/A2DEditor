import type { EditorDocument } from '../../model/src/document';
import { evaluateDocument } from '../../eval/src/document';
import { inspectTriangles } from '../../eval/src/geometry-safety';
import { qualityReport, type QualityFinding } from './quality-report';
function geometryDrivers(doc: EditorDocument): Map<string, Set<string>> {
    const drivers = new Map<string, Set<string>>();
    const add = (id: string, meshId: string) => {
        let ids = drivers.get(id);
        if (!ids)
            drivers.set(id, (ids = new Set()));
        ids.add(meshId);
    };
    const a = doc.authoring;
    for (const mesh of doc.meshes) {
        for (const axis of mesh.grid.axes)
            add(axis.parameterId, mesh.id);
        for (let id = mesh.parentId; id;) {
            const parent = doc.rotations.find((r) => r.id === id);
            if (!parent)
                break;
            if (parent.angleParameterId !== null)
                add(parent.angleParameterId, mesh.id);
            id = parent.parentId;
        }
        for (const warp of a?.warps ?? []) {
            if (!warp.meshIds.includes(mesh.id))
                continue;
            for (const axis of warp.axes)
                add(axis.parameterId, mesh.id);
            for (const swing of a?.swings ?? [])
                if (swing.warpId === warp.id)
                    for (const p of swing.swingNative?.parameterIds ?? [swing.parameterId])
                        add(p, mesh.id);
        }
        const influencingBones = new Set<string>();
        const skin = a?.skins?.find((binding) => binding.meshId === mesh.id);
        for (const row of skin?.vertices ?? [])
            for (const influence of row)
                if (influence.weight > 0)
                    influencingBones.add(influence.boneId);
        for (const bone of a?.bones ?? []) {
            if (!bone.drawableIds.includes(mesh.id) && !influencingBones.has(bone.id))
                continue;
            for (let parent: typeof bone | undefined = bone; parent; parent = a?.bones.find((b) => b.id === parent?.parentId))
                add(parent.parameterId, mesh.id);
        }
        const native = a?.nativeCascade;
        for (let id = native?.bindings.find((b) => b.meshId === mesh.id)?.parentId; id;) {
            const node = native?.deformers.find((n) => n.id === id);
            if (!node)
                break;
            for (const axis of node.grid.axes)
                add(axis.parameterId, mesh.id);
            id = node.parentId;
        }
        for (const blend of a?.objectBlendShapes ?? [])
            if (blend.target.kind === 'mesh' &&
                blend.target.id === mesh.id &&
                blend.binding.forms.some((f) => f?.positions))
                add(blend.binding.parameterId, mesh.id);
    }
    return drivers;
}
function* qualitySteps(doc: EditorDocument, mode: 'axes' | 'pairs' = 'axes') {
    if (mode !== 'axes' && mode !== 'pairs')
        throw new RangeError('Invalid quality sampling mode');
    yield 0;
    const report = qualityReport(doc);
    if (!report.valid)
        return { ...report, sampling: { evaluated: 0, truncated: false } };
    const budget = mode === 'pairs' ? 129 : 33;
    const drivers = geometryDrivers(doc);
    const parameters = doc.parameters.map((p) => ({
        p,
        values: [...new Set([p.min, p.max])].filter((v) => v !== p.defaultValue),
    }));
    const poses: Record<string, number>[] = [{}];
    const bound = parameters.filter(({ p }) => drivers.has(p.id));
    const other = parameters.filter(({ p }) => !drivers.has(p.id));
    const push = (pose: Record<string, number>) => {
        if (poses.length < budget)
            poses.push(pose);
    };
    const axes = (items: typeof parameters) => {
        for (let i = 0; i < 2; i++)
            for (const { p, values } of items) {
                const value = values[i];
                if (value !== undefined)
                    push({ [p.id]: value });
            }
    };
    axes(bound);
    let requested = 1 + parameters.reduce((n, p) => n + p.values.length, 0);
    if (mode === 'pairs') {
        const shared: [
            (typeof parameters)[number],
            (typeof parameters)[number]
        ][] = [];
        const remaining: typeof shared = [];
        for (const [i, a] of parameters.entries())
            for (let j = i + 1; j < parameters.length; j++) {
                const b = parameters[j]!;
                requested += a.values.length * b.values.length;
                if (!a.values.length || !b.values.length)
                    continue;
                const together = [...(drivers.get(a.p.id) ?? [])].some((id) => drivers.get(b.p.id)?.has(id));
                (together ? shared : remaining).push([a, b]);
            }
        const pairSamples = (pairs: typeof shared) => {
            for (let i = 0; i < 4 && poses.length < budget; i++)
                for (const [a, b] of pairs) {
                    const x = a.values[i >> 1], y = b.values[i % 2];
                    if (x !== undefined && y !== undefined)
                        push({ [a.p.id]: x, [b.p.id]: y });
                }
        };
        pairSamples(shared);
        axes(other);
        pairSamples(remaining);
    }
    else
        axes(other);
    const findings: QualityFinding[] = [...report.findings];
    const reference = new Map(evaluateDocument(doc, {}).map((mesh) => [mesh.id, mesh]));
    for (const [index, pose] of poses.entries()) {
        yield index / poses.length;
        try {
            const meshes = new Map(evaluateDocument(doc, pose).map((mesh) => [mesh.id, mesh]));
            for (const mesh of doc.meshes) {
                const actual = meshes.get(mesh.id), base = reference.get(mesh.id);
                const status = actual && base
                    ? inspectTriangles(base.positions, actual.positions, actual.indices)
                    : null;
                const missing = !actual;
                if (missing ||
                    (status &&
                        (status.flippedTriangles.length ||
                            status.collapsedTriangles.length ||
                            status.degenerateTriangles.length)))
                    findings.push({
                        code: missing ? 'geometry.pose_missing' : 'geometry.pose_triangles',
                        severity: 'warning',
                        category: 'quality',
                        domain: 'geometry',
                        target: `mesh:${mesh.id}`,
                        targets: [`mesh:${mesh.id}`],
                        message: `Sample ${index} has missing or degraded geometry.`,
                        evidence: { pose, missing, triangles: status },
                    });
            }
        }
        catch (error) {
            findings.push({
                code: 'geometry.pose_evaluation_failed',
                severity: 'warning',
                category: 'coverage',
                domain: 'geometry',
                target: 'project',
                targets: ['project'],
                message: String(error),
                evidence: { pose },
            });
        }
    }
    return {
        ...report,
        findings,
        decision: findings.length ? 'accept_with_diagnostics' : 'accept',
        summary: {
            total: findings.length,
            errors: findings.filter((f) => f.severity === 'error').length,
            warnings: findings.filter((f) => f.severity === 'warning').length,
            info: findings.filter((f) => f.severity === 'info').length,
        },
        checks: [
            ...report.checks,
            'bounded_parameter_extrema',
            ...(mode === 'pairs' ? ['bounded_parameter_pairs'] : []),
        ],
        sampling: {
            evaluated: poses.length,
            truncated: requested > budget,
            requested,
            mode,
        },
    };
}
export function scanQuality(doc: EditorDocument, mode: 'axes' | 'pairs' = 'axes') {
    const iterator = qualitySteps(doc, mode);
    let step = iterator.next();
    while (!step.done)
        step = iterator.next();
    return step.value;
}
export async function scanQualityAsync(doc: EditorDocument, mode: 'axes' | 'pairs', context: {
    signal: AbortSignal;
    progress: (value: number, message: string) => void;
}) {
    const iterator = qualitySteps(doc, mode);
    let step = iterator.next();
    while (!step.done) {
        context.signal.throwIfAborted();
        context.progress(step.value, 'Scanning parameter poses');
        await new Promise((resolve) => setTimeout(resolve, 0));
        context.signal.throwIfAborted();
        step = iterator.next();
    }
    return step.value;
}
