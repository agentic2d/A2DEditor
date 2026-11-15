import type { EditorDocument } from '../../model/src/document';
import { qualityReport } from './quality-report';
export function modelPreflight(document: EditorDocument, format: 'a2dw' | 'a2dr') {
    const quality = qualityReport(document);
    const unsupported: string[] = [];
    if (format === 'a2dr') {
        if (document.p1Effects || document.authoring?.parameterSprings?.length)
            unsupported.push('Dynamic parameter-spring physics requires an unsupported runtime representation.');
    }
    return {
        format,
        allowed: quality.valid && unsupported.length === 0,
        quality,
        unsupported,
        persistence: 'download_required',
        historyScope: format === 'a2dw' ? 'active-ancestry' : 'runtime-only',
        fidelity: format === 'a2dr'
            ? 'Exporter must additionally validate representability and report sampled interpolation; this preflight is not a lossless guarantee.'
            : 'Workspace document and active ancestor history.',
    };
}
