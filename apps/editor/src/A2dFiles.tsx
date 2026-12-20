import type { RuntimeExportReport } from '../../../packages/formats/src/runtime-archive';
import { QualityFindingDetails } from './QualityFindingDetails';
import type { EditorSession } from '../../../packages/edit/src/session';
import { InfoTip } from './InfoTip';
import { modelPreflight } from '../../../packages/edit/src/preflight';
import { qualityReport } from '../../../packages/edit/src/quality-report';
import { tr } from './i18n';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { read as readThumbnail } from '../../../packages/formats/src/project-thumbnail';
import { FileOperationGeneration } from './file-operation-generation';
import type { Workspace } from '../../../packages/formats/src/workspace';
import { identifyA2D, RUNTIME_IMPORT_ERROR } from '../../../packages/formats/src/envelope';
import type { EditorDocument } from '../../../packages/model/src/document';
export type FileCommand = 'open' | 'save' | 'export';
export type FileCommands = {
    run: (command: FileCommand) => void;
};
export function A2dFiles({ commands, onBusyChange, onChooseFile, document, workspace, onImport, session, }: {
    commands: Ref<FileCommands>;
    onBusyChange: (busy: boolean) => void;
    onChooseFile: () => void;
    document: EditorDocument;
    workspace: Workspace;
    onImport: (workspace: Workspace) => void;
    session: EditorSession | null;
}) {
    const quality = qualityReport(document);
    const [status, setStatus] = useState(tr('Local processing')), [preview, setPreview] = useState<string | null>(null), [busy, setBusy] = useState(false), [filename, setFilename] = useState(''), [pending, setPending] = useState<{
        workspace: Workspace;
        document: EditorDocument;
    } | null>(null);
    const [error, setError] = useState('');
    const [exportReport, setExportReport] = useState<{
        document: EditorDocument;
        report: RuntimeExportReport;
    }>();
    const archiveInput = useRef<HTMLInputElement>(null);
    const task = useRef<Worker | null>(null), revision = useRef(document), current = useRef(document), url = useRef<string | null>(null), generation = useRef(new FileOperationGeneration());
    current.current = document;
    useEffect(() => onBusyChange(busy), [busy, onBusyChange]);
    const reportError = (message: string) => {
        setStatus('');
        setError(message);
    };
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
        setPending(null);
        setPreview(null);
        setFilename('');
        setError('');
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
        setError('');
        setExportReport(undefined);
        if (request.op !== 'import') {
            const report = modelPreflight(document, request.op === 'export' ? 'a2dr' : 'a2dw');
            if (!report.allowed) {
                reportError(tr('Export preflight failed', {
                    error: report.unsupported.join('；') || tr('Invalid project structure'),
                }));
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
            reportError(tr('Worker failed'));
        };
        worker.onmessage = (e: MessageEvent<{
            ok: boolean;
            value: Workspace | Uint8Array;
            error?: string;
            report?: RuntimeExportReport;
        }>) => {
            if (task.current !== worker || !generation.current.accepts(ticket))
                return;
            worker.terminate();
            task.current = null;
            setBusy(false);
            if (!e.data.ok) {
                reportError(tr('File operation failed', { error: e.data.error ?? '' }));
                return;
            }
            if (request.op === 'import') {
                if (current.current !== revision.current) {
                    reportError(tr('Stale import result'));
                    return;
                }
                setPending({ workspace: e.data.value as Workspace, document: revision.current });
                setStatus(tr('Import preflight passed'));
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
                if (request.op === 'export' && e.data.report)
                    setExportReport({ document: request.doc, report: e.data.report });
                setStatus(tr('Download started'));
            }
        };
        worker.postMessage(request, request.op === 'import' ? [request.bytes.buffer] : []);
    };
    const checkImport = async (file: File, archive: boolean) => {
        onChooseFile();
        setError('');
        setFilename(file.name);
        setPending(null);
        setPreview(null);
        if (file.size > 16 * 1024 * 1024) {
            reportError(tr('File size exceeded'));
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
            if (archive && !(bytes[0] === 80 && bytes[1] === 75) && identifyA2D(bytes) === 'A2DR') {
                setBusy(false);
                reportError(RUNTIME_IMPORT_ERROR);
                return;
            }
            if (archive) {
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
            }
            if (before !== current.current) {
                setBusy(false);
                reportError(tr('Stale import'));
                return;
            }
            start({ op: 'import', bytes });
        }
        catch (error) {
            if (generation.current.accepts(token)) {
                setBusy(false);
                reportError(tr('File operation failed', { error: String(error) }));
            }
        }
    };
    const run = (command: FileCommand) => {
        if (busy)
            return;
        if (command === 'open')
            archiveInput.current?.click();
        else if (command === 'save')
            start({ op: 'save', workspace });
        else
            start({ op: 'export', doc: document });
    };
    useImperativeHandle(commands, () => ({ run }));
    return (<div className="project-file-controls">
      <h3>{tr('Runtime package')}</h3>
      <details>
        <summary>
          模型质量预检：{quality.summary.errors} 错误，{quality.summary.warnings} 警告
        </summary>
        <p>检查范围：结构、显式骨骼覆盖与已保存网格形态；不代表完整模型验收。</p>
        <ul>
          {quality.findings.map((finding, index) => (<li key={index}>
              <QualityFindingDetails finding={finding} document={document} session={session}/>
            </li>))}
        </ul>
      </details>
      {exportReport?.document === document && (<section aria-label={tr('Runtime export report')}>
          <h4>{tr('Runtime export report')}</h4>
          <p>
            {tr({
                sampled: 'Runtime sampled interpolation',
                legacy: 'Runtime requires extension support',
                native: 'Runtime native geometry',
                unreported: 'Runtime fidelity not reported',
            }[exportReport.report.mode] as import('./i18n').MessageKey)}
          </p>
          {!!exportReport.report.requiredCapabilities.length && (<p>
              {tr('Runtime required capabilities', {
                    capabilities: exportReport.report.requiredCapabilities.join(', '),
                })}
            </p>)}
          {!!exportReport.report.reasons.length && (<ul>
              {exportReport.report.reasons.map((reason) => (<li key={reason}>{reason}</li>))}
            </ul>)}
        </section>)}
      <InfoTip text={tr('Workspace format help')}/>
      <div className="file-actions">
        <button disabled={busy} onClick={() => run('save')}>
          {tr('Save workspace')}
        </button>{' '}
        <button disabled={busy} onClick={() => run('export')}>
          {tr('Export runtime')}
        </button>{' '}
        {busy && <button onClick={cancel}>{tr('Cancel file operation')}</button>}
      </div>
      <div className="file-pickers">
        {([
            ['PSD file import', '.psd'],
            ['Import A2D', '.a2dw,.a2d'],
        ] as const).map(([label, accept]) => (<label className="file-picker" key={label}>
            <span>{tr(label)}</span>
            <input ref={accept === '.psd' ? undefined : archiveInput} type="file" aria-label={tr(label)} accept={accept} disabled={busy} onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file)
                    void checkImport(file, accept !== '.psd');
            }}/>
          </label>))}
      </div>
      {filename && <p className="file-selection">{tr('Selected import file', { filename })}</p>}
      {pending && (<fieldset className="file-confirmation" disabled={busy}>
          <legend>{tr('Confirm workspace replacement')}</legend>
          <p>{tr('Workspace replacement warning')}</p>
          {(() => {
                const incoming = pending.workspace.history.present;
                const inspection = qualityReport(incoming);
                return (<>
                <p>
                  {tr('Incoming workspace counts', {
                        layers: incoming.authoring?.layers.length ?? 0,
                        meshes: incoming.meshes.length,
                        findings: inspection.summary.total,
                    })}
                </p>
                {!!inspection.findings.length && (<ul>
                    {inspection.findings.map((finding, index) => (<li key={index}>
                        <QualityFindingDetails finding={finding} document={incoming} session={null}/>
                      </li>))}
                  </ul>)}
              </>);
            })()}

          <button onClick={() => {
                setPending(null);
                if (pending.document !== current.current) {
                    reportError(tr('Stale import'));
                    return;
                }
                try {
                    onImport(pending.workspace);
                    setStatus(tr('Workspace imported'));
                }
                catch (error) {
                    reportError(tr('File operation failed', { error: String(error) }));
                }
            }}>
            {tr('Replace current workspace')}
          </button>
          <button onClick={cancel}>{tr('Discard file selection')}</button>
        </fieldset>)}
      {preview && (<img src={preview} alt={tr('Archive thumbnail')} onError={() => setPreview((value) => (value === preview ? null : value))} width={128} height={128}/>)}
      {error ? (<p role="alert" aria-label={tr('File status')}>
          {error}
        </p>) : (<p role="status" aria-label={tr('File status')}>
          {status}
        </p>)}
    </div>);
}
