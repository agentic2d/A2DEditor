import { importPsd } from '../../../../packages/formats/src/psd';
import { newWorkspace } from '../../../../packages/formats/src/workspace';
import { exportRuntimeArchive, type RuntimeExportReport, } from '../../../../packages/formats/src/runtime-archive';
import { exportWorkspace, importWorkspace, type Workspace, } from '../../../../packages/formats/src/workspace';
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
        let report: RuntimeExportReport | undefined;
        const value = r.op === 'export'
            ? await exportRuntimeArchive(r.doc, {
                onReport: (result) => {
                    report = result;
                },
            })
            : r.op === 'save'
                ? await exportWorkspace(r.workspace)
                : await importUiWorkspace(r.bytes);
        scope.postMessage({ ok: true, value, report }, value instanceof Uint8Array ? [value.buffer as ArrayBuffer] : []);
    }
    catch (error) {
        scope.postMessage({ ok: false, error: error instanceof Error ? error.message : String(error) });
    }
};
async function importUiWorkspace(bytes: Uint8Array): Promise<Workspace> {
    if (bytes[0] === 56 && bytes[1] === 66 && bytes[2] === 80 && bytes[3] === 83)
        return newWorkspace(importPsd(bytes));
    return importWorkspace(bytes);
}
