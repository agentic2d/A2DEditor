import { InfoTip } from './InfoTip';
import { modelPreflight } from '../../../packages/edit/src/preflight';
import { qualityReport } from '../../../packages/edit/src/quality-report';
import { tr } from './i18n';
import { useEffect, useRef, useState } from 'react';
import { read as readThumbnail } from '../../../packages/formats/src/project-thumbnail';
import { FileOperationGeneration } from './file-operation-generation';
import type { Workspace } from '../../../packages/formats/src/workspace';
import { identifyA2D, RUNTIME_IMPORT_ERROR } from '../../../packages/formats/src/envelope';
import type { EditorDocument } from '../../../packages/model/src/document';
export function A2dFiles({ document, workspace, onImport, }: {
    document: EditorDocument;
    workspace: Workspace;
    onImport: (workspace: Workspace) => void;
}) {
    const quality = qualityReport(document);
    const [status, setStatus] = useState(tr('Local processing')), [preview, setPreview] = useState<string | null>(null), [busy, setBusy] = useState(false), [replace, setReplace] = useState(false);
    const task = useRef<Worker | null>(null), revision = useRef(document), current = useRef(document), url = useRef<string | null>(null), generation = useRef(new FileOperationGeneration());
    current.current = document;
    useEffect(() => () => {
        generation.current.cancel();
        task.current?.terminate();
        if (url.current)
            URL.revokeObjectURL(url.current);
    }, []);
    const cancel = () => {
        generation.current.cancel();
        task.current?.terminate();
        task.current = null;
        setBusy(false);
        setStatus(tr('Operation cancelled'));
    };
    const start = (request: {
        op: 'export';
        doc: EditorDocument;
    } | {
        op: 'save';
        workspace: Workspace;
    } | {
        op: 'import';
        bytes: Uint8Array;
    }) => {
        if (request.op !== 'import') {
            const report = modelPreflight(document, request.op === 'export' ? 'a2dr' : 'a2dw');
            if (!report.allowed) {
                setStatus(`预检失败：${report.unsupported.join('；') || '工程结构无效'}`);
                return;
            }
        }
        const ticket = generation.current.begin();
        task.current?.terminate();
        const worker = new Worker(new URL('./workers/a2d.worker.ts', import.meta.url), {
            type: 'module',
        });
        task.current = worker;
        revision.current = current.current;
        setBusy(true);
        setStatus(tr('Processing A2D'));
        worker.onerror = () => {
            if (!generation.current.accepts(ticket))
                return;
            worker.terminate();
            task.current = null;
            setBusy(false);
            setStatus(tr('Worker failed'));
        };
        worker.onmessage = (e: MessageEvent<{
            ok: boolean;
            value: Workspace | Uint8Array;
            error?: string;
        }>) => {
            if (task.current !== worker)
                return;
            worker.terminate();
            task.current = null;
            setBusy(false);
            if (!e.data.ok) {
                setStatus(tr('File operation failed', { error: e.data.error ?? '' }));
                return;
            }
            if (request.op === 'import') {
                if (current.current !== revision.current) {
                    setStatus(tr('Stale import result'));
                    return;
                }
                onImport(e.data.value as Workspace);
                setStatus(tr('Workspace imported'));
            }
            else {
                if (url.current)
                    URL.revokeObjectURL(url.current);
                const bytes = e.data.value as Uint8Array;
                url.current = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/zip' }));
                const link = globalThis.document.createElement('a');
                link.href = url.current;
                link.download = request.op === 'save' ? 'model.a2dw' : 'model.a2d';
                link.click();
                setStatus(tr('Download started'));
            }
        };
        worker.postMessage(request, request.op === 'import' ? [request.bytes.buffer] : []);
    };
    return (<div>
      <h3>{tr('Runtime package')}</h3>
      <label>
        导入 PSD
        <input aria-label="PSD 导入" type="file" accept=".psd" disabled={busy} onChange={async (e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (!file)
                return;
            if (file.size > 16 * 1024 * 1024) {
                setStatus(tr('File size exceeded'));
                return;
            }
            const token = generation.current.begin();
            const before = current.current;
            setBusy(true);
            setStatus(tr('Reading file'));
            try {
                const bytes = new Uint8Array(await file.arrayBuffer());
                if (!generation.current.accepts(token))
                    return;
                if (before !== current.current) {
                    setBusy(false);
                    setStatus(tr('Stale import'));
                    return;
                }
                start({ op: 'import', bytes });
            }
            catch (error) {
                if (generation.current.accepts(token)) {
                    setBusy(false);
                    setStatus(String(error));
                }
            }
        }}/>
      </label>
      <details>
        <summary>
          模型质量预检：{quality.summary.errors} 错误，{quality.summary.warnings} 警告
        </summary>
        <p>检查范围：结构、显式骨骼覆盖与已保存网格形态；不代表完整模型验收。</p>
        <ul>
          {quality.findings.map((finding, index) => (<li key={index}>
              {finding.severity} · {finding.code} · {finding.targets.join(', ')}：{finding.message}
            </li>))}
        </ul>
      </details>
      <InfoTip text={tr('Workspace format help')}/>
      <div className="file-actions">
        <button disabled={busy} onClick={() => start({ op: 'save', workspace })}>
          {tr('Save workspace')}
        </button>{' '}
        <button disabled={busy} onClick={() => start({ op: 'export', doc: document })}>
          {tr('Export runtime')}
        </button>{' '}
        <button disabled={!busy} onClick={cancel}>
          {tr('Cancel file operation')}
        </button>
      </div>
      <p>
        <label className="file-replace">
          <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)}/>
          {tr('Allow replacement')}
        </label>
      </p>
      <label>
        {tr('Import A2D')}
        <input aria-label={tr('Import A2D')} type="file" accept=".a2dw,.a2d" disabled={busy || !replace} onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file)
                return;
            if (file.size > 16 * 1024 * 1024) {
                setStatus(tr('File size exceeded'));
                return;
            }
            const token = generation.current.begin();
            task.current?.terminate();
            task.current = null;
            revision.current = current.current;
            setPreview(null);
            setBusy(true);
            setStatus(tr('Reading file'));
            const before = current.current;
            try {
                const bytes = new Uint8Array(await file.arrayBuffer());
                if (!generation.current.accepts(token))
                    return;
                if (before !== current.current) {
                    setBusy(false);
                    setStatus(tr('Stale import'));
                    return;
                }
                if (!(bytes[0] === 80 && bytes[1] === 75) && identifyA2D(bytes) === 'A2DR') {
                    setBusy(false);
                    setStatus(RUNTIME_IMPORT_ERROR);
                    return;
                }
                const thumbnail = await readThumbnail(bytes);
                if (!generation.current.accepts(token))
                    return;
                if (thumbnail) {
                    const data = await new Promise<string>((resolve) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result));
                        reader.onerror = () => resolve('');
                        reader.readAsDataURL(new Blob([new Uint8Array(thumbnail)], { type: 'image/png' }));
                    });
                    if (!generation.current.accepts(token))
                        return;
                    setPreview(data || null);
                }
                start({ op: 'import', bytes });
            }
            catch (error) {
                if (generation.current.accepts(token)) {
                    setBusy(false);
                    setStatus(String(error));
                }
            }
        }}/>
      </label>
      {preview && (<img src={preview} alt={tr('Archive thumbnail')} onError={() => setPreview((value) => (value === preview ? null : value))} width={128} height={128}/>)}
      <p role="status" aria-label={tr('File status')}>
        {status}
      </p>
    </div>);
}
