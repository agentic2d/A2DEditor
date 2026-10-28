import type { EditorSession } from './session';
import type { EditorKernel } from './kernel';
import { exact, schema, stringSchema } from './commands/schema';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const rigGenerateTool = {
    name: 'rig_generate',
    description: 'Generate custom TOGGLE/SWITCH opacity rigs, creating Kotlin adaptive contour meshes for unmeshed unscaled raster textures (bounded to 65536 vertices/65536 triangles). Preserves existing geometry; rejects preset, empty raster, unsupported bounds and existing appearance baselines atomically.',
    inputSchema: schema({ state: stringSchema, session_revision: { type: 'integer', minimum: 0 } }, [
        'state',
    ]),
};
export function executeRigGenerate(kernel: EditorKernel, args: unknown, session?: EditorSession) {
    exact(args, ['state', 'session_revision']);
    const before = kernel.inspect();
    if (args.state !== before.head)
        throw new StateConflict();
    if (session &&
        (args.session_revision !== session.inspect().revision ||
            session.inspect().documentRevision !== before.revision ||
            session.inspect().locked))
        throw new StateConflict();
    if (!session && args.session_revision !== undefined)
        throw new RangeError('No session attached');
    return kernel.execute(before.revision, [parseCommand({ type: 'rig.generate' })]);
}
export async function executeRigGenerateAsync(kernel: EditorKernel, args: unknown, session?: EditorSession, signal?: AbortSignal) {
    exact(args, ['state', 'session_revision']);
    const before = kernel.inspect();
    if (args.state !== before.head)
        throw new StateConflict();
    const checkSession = () => {
        if (session &&
            (args.session_revision !== session.inspect().revision ||
                session.inspect().documentRevision !== before.revision ||
                session.inspect().locked))
            throw new StateConflict();
        if (!session && args.session_revision !== undefined)
            throw new RangeError('No session attached');
    };
    checkSession();
    signal?.throwIfAborted();
    if (typeof Worker === 'undefined')
        return executeRigGenerate(kernel, args, session);
    const worker = new Worker(new URL('./workers/rig.worker.ts', import.meta.url), {
        type: 'module',
    });
    let abort: (() => void) | undefined;
    try {
        const document = await new Promise<import('../../model/src/document').EditorDocument>((resolve, reject) => {
            abort = () => reject(new Error('Rig generation cancelled'));
            signal?.addEventListener('abort', abort, { once: true });
            worker.onerror = (event) => reject(new Error(event.message));
            worker.onmessage = (event) => event.data.error
                ? reject(new RangeError(event.data.error))
                : resolve(event.data.document);
            worker.postMessage(before.document);
        });
        signal?.throwIfAborted();
        checkSession();
        return kernel.commitPrepared(before.revision, document, 'rig.generate');
    }
    finally {
        if (abort)
            signal?.removeEventListener('abort', abort);
        worker.onmessage = null;
        worker.onerror = null;
        worker.terminate();
    }
}
