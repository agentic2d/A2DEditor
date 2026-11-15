import { validateDocument, type EditorDocument } from '../../model/src/document';
import { inspectTriangles } from '../../eval/src/geometry-safety';
export interface QualityFinding {
    code: string;
    severity: 'info' | 'warning' | 'error';
    category: 'quality' | 'validity' | 'coverage';
    message: string;
    targets: string[];
    domain: string;
    target: string;
    evidence: Record<string, unknown>;
}
export function qualityReport(document: EditorDocument) {
    const findings: QualityFinding[] = [];
    const add = (code: string, category: QualityFinding['category'], message: string, target: string, severity: QualityFinding['severity'] = 'warning') => findings.push({
        code,
        severity,
        category,
        message,
        targets: [target],
        domain: code.split('.')[0]!,
        target,
        evidence: { message },
    });
    try {
        validateDocument(document);
    }
    catch (error) {
        add('document.invalid', 'validity', String(error), 'project', 'error');
        return summarize(findings, false);
    }
    const bones = document.authoring?.bones ?? [];
    for (const mesh of document.meshes) {
        const target = `mesh:${mesh.id}`;
        const skin = document.authoring?.skins?.find((skin) => skin.meshId === mesh.id);
        const rigid = bones.some((bone) => bone.drawableIds.includes(mesh.id));
        if (bones.length && !skin && !rigid)
            add('skeleton.unbound_mesh', 'coverage', 'Mesh has neither skin weights nor a rigid bone attachment.', target);
        if (skin?.vertices.some((weights) => !weights.some((weight) => weight.weight > 0)))
            add('skeleton.unweighted_vertices', 'coverage', 'Skin contains vertices without positive influence.', target);
        for (let slot = 0; slot < mesh.forms.length; slot++) {
            const status = inspectTriangles(mesh.forms[0]!, mesh.forms[slot]!, mesh.indices);
            if (status &&
                (status.degenerateTriangles.length ||
                    status.collapsedTriangles.length ||
                    status.flippedTriangles.length))
                add('geometry.authored_form', 'quality', `Form ${slot}: ${status.flippedTriangles.length} flipped, ${status.collapsedTriangles.length} collapsed, ${status.degenerateTriangles.length} degenerate triangles.`, target);
        }
    }
    return summarize(findings, true);
}
function summarize(findings: QualityFinding[], valid: boolean) {
    return {
        version: 1,
        domain: 'model_quality',
        fence: 'observation',
        decision: !valid
            ? 'reject_invalid_document'
            : findings.length
                ? 'accept_with_diagnostics'
                : 'accept',
        can_proceed: valid,
        complete: false,
        checks: ['structural_validity', 'explicit_bone_coverage', 'authored_mesh_triangles'],
        findings,
        summary: {
            total: findings.length,
            errors: findings.filter((f) => f.severity === 'error').length,
            warnings: findings.filter((f) => f.severity === 'warning').length,
            info: findings.filter((f) => f.severity === 'info').length,
        },
        valid,
        scope: 'Structural validity, explicit bone coverage and authored mesh triangles only; no sampled pose, semantic skeleton spec or aesthetic verdict.',
    };
}
