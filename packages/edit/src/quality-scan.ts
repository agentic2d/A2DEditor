import type { EditorDocument } from '../../model/src/document';
import { evaluateDocument } from '../../eval/src/document';
import { inspectTriangles } from '../../eval/src/geometry-safety';
import { qualityReport, type QualityFinding } from './quality-report';
function* qualitySteps(doc: EditorDocument, mode: 'axes' | 'pairs' = 'axes') {
    if (mode !== 'axes' && mode !== 'pairs')
        throw new RangeError('Invalid quality sampling mode');
    yield 0;
    const report = qualityReport(doc);
    if (!report.valid)
        return { ...report, sampling: { evaluated: 0, truncated: false } };
    const budget = mode === 'pairs' ? 129 : 33;
    let requested = 1;
    const poses: Record<string, number>[] = [{}];
    for (const p of doc.parameters)
        for (const value of [p.min, p.max]) {
            if (value !== p.defaultValue) {
                requested++;
                if (poses.length < budget)
                    poses.push({ [p.id]: value });
            }
        }
    if (mode === 'pairs')
        for (let i = 0; i < doc.parameters.length; i++)
            for (let j = i + 1; j < doc.parameters.length; j++) {
                const a = doc.parameters[i]!, b = doc.parameters[j]!;
                for (const x of [...new Set([a.min, a.max])])
                    for (const y of [...new Set([b.min, b.max])]) {
                        if (x === a.defaultValue || y === b.defaultValue)
                            continue;
                        requested++;
                        if (poses.length < budget)
                            poses.push({ [a.id]: x, [b.id]: y });
                    }
            }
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
