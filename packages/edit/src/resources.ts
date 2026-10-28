import type { PreviewFrame } from '../../render-webgl/src/preview';
import { exportRuntimeArchive } from '../../formats/src/runtime-archive';
import { exportMotion3 } from '../../formats/src/motion3';
import { exportWorkspace } from '../../formats/src/workspace';
import type { PreviewImage } from '../../render-webgl/src/preview';
import type { WorkspaceSnapshot } from './workspace';
import type { EditorKernel } from './kernel';
export type PreviewProvider = (snapshot: WorkspaceSnapshot, parameters: Readonly<Record<string, number>>, signal: AbortSignal, options?: {
    evaluatedPositions?: Readonly<Record<string, readonly number[]>>;
    includeLayerIds?: readonly string[];
    annotateLayerIds?: readonly string[];
    annotateDeformerIds?: readonly string[];
    pointIndices?: boolean;
    grid?: number;
    frame?: PreviewFrame;
    targetLongEdge?: number;
    maxBytes?: number;
}) => PreviewImage | Promise<PreviewImage>;
export const RESOURCE_PATHS = {
    snapshot: '/resources/snapshot.json',
    preview: '/resources/preview.png',
    workspace: '/resources/workspace.a2dw',
    runtime: '/resources/runtime.a2dr',
    motion: '/resources/motion.motion3.json',
} as const;
function json(value: unknown, status = 200): Response {
    return new Response(JSON.stringify(value, (_key, v: unknown) => ArrayBuffer.isView(v) ? Array.from(v as unknown as ArrayLike<number>) : v), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
export function createResourceHandler(workspace: EditorKernel, preview?: PreviewProvider) {
    let exporting = false;
    return async (request: Request): Promise<Response> => {
        const url = new URL(request.url), kind = Object.entries(RESOURCE_PATHS).find(([, path]) => path === url.pathname)?.[0];
        if (!kind)
            return new Response('Not found', { status: 404 });
        if (request.method !== 'GET')
            return new Response('Method not allowed', { status: 405, headers: { allow: 'GET' } });
        const allowed = kind === 'preview'
            ? ['revision', 'parameters']
            : kind === 'runtime'
                ? ['revision', 'requireLossless']
                : kind === 'motion'
                    ? ['revision', 'motionId']
                    : ['revision'];
        if ([...url.searchParams.keys()].some((k) => !allowed.includes(k) || url.searchParams.getAll(k).length !== 1))
            return json({ error: 'INVALID_QUERY' }, 400);
        if (kind === 'runtime' &&
            url.searchParams.has('requireLossless') &&
            !['true', 'false'].includes(url.searchParams.get('requireLossless')!))
            return json({ error: 'INVALID_QUERY' }, 400);
        const raw = url.searchParams.get('revision');
        if (raw === null || !/^(0|[1-9]\d*)$/.test(raw) || !Number.isSafeInteger(Number(raw)))
            return json({ error: 'REVISION_REQUIRED' }, 400);
        if (request.signal.aborted)
            return new Response(null, { status: 499 });
        const snapshot = workspace.inspect();
        if (snapshot.revision !== Number(raw))
            return json({ error: 'STATE_CONFLICT', revision: snapshot.revision }, 409);
        const headers = {
            'cache-control': 'no-store',
            'x-workspace-revision': String(snapshot.revision),
            'x-workspace-head': snapshot.head,
            'x-workspace-project': snapshot.projectId,
        };
        try {
            if (kind === 'motion') {
                const motion = snapshot.document.authoring?.motions?.find((m) => m.id === url.searchParams.get('motionId'));
                if (!motion)
                    return json({ error: 'MOTION_NOT_FOUND' }, 404);
                return json(exportMotion3(motion));
            }
            if (kind === 'snapshot') {
                const response = json(snapshot);
                for (const [key, value] of Object.entries(headers))
                    response.headers.set(key, value);
                return response;
            }
            if (kind === 'preview') {
                if (!preview)
                    return json({ error: 'PREVIEW_UNAVAILABLE' }, 501);
                let parameters: unknown = {};
                try {
                    parameters = JSON.parse(url.searchParams.get('parameters') ?? '{}');
                }
                catch {
                    return json({ error: 'INVALID_POSE' }, 400);
                }
                if (!parameters ||
                    typeof parameters !== 'object' ||
                    Array.isArray(parameters) ||
                    Object.values(parameters).some((v) => typeof v !== 'number' || !Number.isFinite(v)))
                    return json({ error: 'INVALID_POSE' }, 400);
                const image = await preview(snapshot, parameters as Record<string, number>, request.signal);
                const binary = atob(image.data), bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
                return new Response(bytes, {
                    headers: {
                        ...headers,
                        'content-type': 'image/png',
                        'content-length': String(bytes.length),
                        'x-preview-parameters': JSON.stringify(image.parameters),
                    },
                });
            }
            if (exporting)
                return json({ error: 'EXPORT_BUSY' }, 429);
            const history = workspace.linearHistory();
            exporting = true;
            try {
                const bytes = kind === 'runtime'
                    ? await exportRuntimeArchive(snapshot.document, {
                        requireLossless: url.searchParams.get('requireLossless') === 'true',
                    })
                    : await exportWorkspace({
                        projectId: snapshot.projectId,
                        history,
                        journal: workspace.journal(),
                    });
                request.signal.throwIfAborted();
                return new Response(new Blob([bytes as Uint8Array<ArrayBuffer>]), {
                    headers: {
                        ...headers,
                        'content-type': 'application/octet-stream',
                        'content-length': String(bytes.length),
                        'content-disposition': `attachment; filename="${snapshot.projectId}-r${snapshot.revision}.${kind === 'runtime' ? 'a2dr' : 'a2dw'}"`,
                        'x-history-scope': kind === 'runtime' ? 'current-runtime' : 'active-ancestry',
                    },
                });
            }
            finally {
                exporting = false;
            }
        }
        catch (error) {
            if (request.signal.aborted)
                return new Response(null, { status: 499 });
            return json({
                error: 'RESOURCE_FAILED',
                message: error instanceof Error ? error.message : 'Resource failed',
            }, 422);
        }
    };
}
