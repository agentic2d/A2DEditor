import { importRuntimeArchive } from '../../../../packages/formats/src/runtime-archive';
import { decodeZip } from '../../../../packages/formats/src/zip';
import { unwrapA2D, wrapA2D } from '../../../../packages/formats/src/envelope';
import { exportA2d } from '../../../../packages/formats/src/a2d';
import { exportWorkspace, importWorkspace, newWorkspace, type Workspace, } from '../../../../packages/formats/src/workspace';
import type { EditorDocument } from '../../../../packages/model/src/document';
const scope = self as unknown as {
    postMessage: (message: unknown, transfer?: Transferable[]) => void;
    onmessage: ((e: MessageEvent) => void) | null;
};
scope.onmessage = async (e: MessageEvent<{
    op: 'export';
    doc: EditorDocument;
} | {
    op: 'save';
    workspace: Workspace;
} | {
    op: 'import';
    bytes: Uint8Array;
}>) => {
    try {
        const r = e.data;
        const value = r.op === 'export'
            ? await exportA2d(r.doc)
            : r.op === 'save'
                ? await exportWorkspace(r.workspace)
                : await importUiWorkspace(r.bytes);
        scope.postMessage({ ok: true, value }, value instanceof Uint8Array ? [value.buffer as ArrayBuffer] : []);
    }
    catch (error) {
        scope.postMessage({ ok: false, error: error instanceof Error ? error.message : String(error) });
    }
};
async function importUiWorkspace(bytes: Uint8Array): Promise<Workspace> {
    const envelope = unwrapA2D(bytes);
    const files = await decodeZip(envelope.zip);
    const raw = files.get('manifest.json');
    const manifest = raw ? JSON.parse(new TextDecoder().decode(raw)) : {};
    if (envelope.kind === 'A2DW' && manifest.workspaceSchemaVersion === 'python-rig-workspace-1') {
        const { encodeZip } = await import('../../../../packages/formats/src/zip');
        manifest.kind = 'runtime';
        manifest.editable = false;
        delete manifest.workspaceSchemaVersion;
        files.set('manifest.json', new TextEncoder().encode(JSON.stringify(manifest)));
        return newWorkspace(await importRuntimeArchive(wrapA2D(encodeZip(files), 'A2DR')));
    }
    return importWorkspace(bytes);
}
