import { qualityReport } from './quality-report';
import { identifyA2D } from '../../formats/src/envelope';
import { importWorkspace, loadPlayable, newWorkspace } from '../../formats/src/workspace';
import { importPsd } from '../../formats/src/psd';
import { StateConflict } from './workspace';
import type { EditorKernel } from './kernel';
export const IMPORT_PATHS = ['/imports/psd', '/imports/a2dw'] as const;
export function createImportHandler(workspace: EditorKernel) {
    let busy = false;
    return async (request: Request): Promise<Response> => {
        const url = new URL(request.url);
        if (!IMPORT_PATHS.some((p) => p === url.pathname))
            return new Response('Not found', { status: 404 });
        const reply = (value: unknown, status: number) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
        if (request.method !== 'POST')
            return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
        if (busy)
            return reply({ error: 'Import busy' }, 429);
        busy = true;
        const onAbort = () => {
            void reader?.cancel().catch(() => { });
        };
        request.signal.addEventListener('abort', onAbort, { once: true });
        let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
        try {
            const raw = url.searchParams.get('revision');
            if (raw === null ||
                !/^(0|[1-9]\d*)$/.test(raw) ||
                [...url.searchParams.keys()].some((k) => k !== 'revision') ||
                url.searchParams.getAll('revision').length !== 1 ||
                !Number.isSafeInteger(Number(raw)))
                throw new RangeError('Revision required');
            const revision = Number(raw);
            if (workspace.inspect().revision !== revision)
                throw new StateConflict();
            if (request.headers.get('content-type')?.split(';')[0] !== 'application/octet-stream')
                return reply({ error: 'Expected application/octet-stream' }, 415);
            const declaredLength = request.headers.get('content-length');
            if (declaredLength !== null &&
                /^\d+$/.test(declaredLength) &&
                Number(declaredLength) > 32 * 1024 * 1024)
                return reply({ error: 'Import byte budget' }, 413);
            const chunks: Uint8Array[] = [];
            let size = 0;
            reader = request.body?.getReader();
            if (!reader)
                throw new RangeError('Missing body');
            while (true) {
                request.signal.throwIfAborted();
                const { value, done } = await reader.read();
                if (done)
                    break;
                size += value.byteLength;
                if (size > 32 * 1024 * 1024) {
                    await reader.cancel();
                    return reply({ error: 'Import byte budget' }, 413);
                }
                chunks.push(value);
            }
            const bytes = new Uint8Array(size);
            let offset = 0;
            for (const c of chunks) {
                bytes.set(c, offset);
                offset += c.length;
            }
            request.signal.throwIfAborted();
            const imported = url.pathname.endsWith('/psd')
                ? {
                    projectId: crypto.randomUUID(),
                    history: { past: [], present: importPsd(bytes), future: [] },
                }
                : identifyA2D(bytes) === 'A2DR'
                    ? newWorkspace(await loadPlayable(bytes))
                    : await importWorkspace(bytes);
            request.signal.throwIfAborted();
            const snapshot = workspace.replace(revision, imported.projectId, imported.history, imported.journal);
            return reply({
                revision: snapshot.revision,
                head: snapshot.head,
                projectId: snapshot.projectId,
                layers: snapshot.document.authoring?.layers.length ?? 0,
                meshes: snapshot.document.meshes.length,
                quality: qualityReport(snapshot.document),
            }, 200);
        }
        catch (error) {
            return reply({ error: error instanceof Error ? error.message : String(error) }, error instanceof StateConflict ? 409 : request.signal.aborted ? 499 : 422);
        }
        finally {
            request.signal.removeEventListener('abort', onAbort);
            busy = false;
            reader?.releaseLock();
        }
    };
}
