import { useEffect, useRef, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { prepareSourceMeshes, SourceMeshOptions, } from '../../../packages/edit/src/source-mesh-batch';
import type { EditorDocument } from '../../../packages/model/src/document';
import { tr } from './i18n';
type Preview = ReturnType<typeof prepareSourceMeshes>;
export function SourceMeshSetup({ kernel, document: doc, revision, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    revision: number;
}) {
    const [mode, setMode] = useState<'adaptive' | 'rectangle'>('adaptive');
    const [spacing, setSpacing] = useState('12');
    const [edgeMode, setEdgeMode] = useState<SourceMeshOptions['edgeMode']>(0);
    const [running, setRunning] = useState(false);
    const [result, setResult] = useState<{
        revision: number;
        preview: Preview;
    }>();
    const [error, setError] = useState('');
    const [selected, setSelected] = useState('');
    const worker = useRef<Worker | null>(null);
    const eligible = (doc.authoring?.layers ?? []).filter((l) => l.kind === 'raster' && l.textureId);
    const unbound = eligible.filter((l) => !l.meshId).length;
    const validSpacing = spacing.trim() &&
        Number.isInteger(Number(spacing)) &&
        Number(spacing) >= 4 &&
        Number(spacing) <= 64;
    const current = result?.revision === revision ? result : undefined;
    const preview = current?.preview;
    const successful = preview?.results.filter((r) => r.meshId) ?? [];
    const mesh = preview?.document.meshes.find((m) => m.id === selected);
    function cancel() {
        worker.current?.terminate();
        worker.current = null;
        setRunning(false);
        setResult(undefined);
        setError('');
    }
    useEffect(() => {
        return () => {
            worker.current?.terminate();
            worker.current = null;
        };
    }, []);
    function start() {
        cancel();
        try {
            const active = new Worker(new URL('./workers/source-mesh.worker.ts', import.meta.url), {
                type: 'module',
            });
            worker.current = active;
            setRunning(true);
            const finish = () => {
                if (worker.current !== active)
                    return false;
                active.terminate();
                worker.current = null;
                setRunning(false);
                return true;
            };
            active.onmessage = ({ data }: MessageEvent<{
                preview: Preview;
            } | {
                error: string;
            }>) => {
                if (!finish())
                    return;
                if (kernel.inspect().revision !== revision) {
                    setError(tr('PSD mesh preview is stale'));
                }
                else if ('error' in data) {
                    setError(data.error);
                }
                else {
                    setResult({ revision, preview: data.preview });
                    setSelected(data.preview.results.find((r) => r.meshId)?.meshId ?? '');
                }
            };
            active.onerror = (event) => {
                if (finish())
                    setError(event.message);
            };
            active.postMessage([doc, { spacing: Number(spacing), edgeMode, mode }]);
        }
        catch (e) {
            cancel();
            setError(String(e));
        }
    }
    if (!eligible.length)
        return null;
    const forms = mesh?.uvs;
    return (<fieldset>
      <legend>{tr('Build meshes from PSD layers')}</legend>
      <p>{tr('PSD layers awaiting meshes', { count: unbound })}</p>
      <p>{tr('PSD mesh generation only changes unbound layers')}</p>
      <label>
        {tr('PSD mesh generation method')}
        <select value={mode} onChange={(e) => {
            cancel();
            setMode(e.target.value === 'rectangle' ? 'rectangle' : 'adaptive');
        }}>
          <option value="adaptive">{tr('Adaptive contour mesh')}</option>
          <option value="rectangle">{tr('Rectangular base mesh')}</option>
        </select>
      </label>
      <label>
        {tr('PSD mesh spacing')}
        <input type="number" disabled={mode === 'rectangle'} min={4} max={64} step={1} value={spacing} onChange={(e) => {
            cancel();
            setSpacing(e.target.value);
        }}/>
      </label>
      <label>
        {tr('PSD mesh contour rows')}
        <select disabled={mode === 'rectangle'} value={edgeMode} onChange={(e) => {
            cancel();
            setEdgeMode(Number(e.target.value) as SourceMeshOptions['edgeMode']);
        }}>
          <option value={0}>1</option>
          <option value={1}>2</option>
          <option value={2}>3</option>
        </select>
      </label>
      <button disabled={!unbound || (mode === 'adaptive' && !validSpacing) || running} onClick={start}>
        {tr(mode === 'adaptive' ? 'Preview adaptive PSD meshes' : 'Preview rectangular PSD meshes')}
      </button>
      {(running || result) && <button onClick={cancel}>{tr('Cancel PSD mesh preview')}</button>}
      {running && <p role="status">{tr('Preparing PSD mesh preview')}</p>}
      {result && !preview && <p role="status">{tr('PSD mesh preview is stale')}</p>}
      {preview && (<>
          <p role="status">{tr('PSD mesh preview count', { count: successful.length })}</p>
          <ul>
            {preview.results.map((row) => {
                const candidate = preview.document.meshes.find((m) => m.id === row.meshId);
                return (<li key={row.layerId}>
                  {row.name} ({row.layerId})：
                  {candidate
                        ? tr('PSD mesh preview counts', {
                            vertices: candidate.forms[0]!.length / 2,
                            triangles: candidate.indices.length / 3,
                        })
                        : row.issue === 'bound'
                            ? tr('PSD mesh already bound')
                            : row.issue === 'budget'
                                ? tr('PSD mesh budget exceeded')
                                : tr('PSD mesh layer failed', { error: row.detail ?? '' })}
                </li>);
            })}
          </ul>
          {forms && mesh && (<>
              <label>
                {tr('PSD mesh preview layer')}
                <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {successful.map((row) => (<option key={row.layerId} value={row.meshId}>
                      {row.name}
                    </option>))}
                </select>
              </label>
              <svg role="img" aria-label={tr(mode === 'adaptive' ? 'PSD mesh wireframe' : 'Rectangular mesh wireframe')} viewBox="0 0 1 1" width="220" height="160">
                <path fill="none" stroke="currentColor" strokeWidth="0.002" d={Array.from({ length: mesh.indices.length / 3 }, (_, i) => {
                    const [a, b, c] = mesh.indices.subarray(i * 3, i * 3 + 3);
                    const pt = (v: number) => `${forms[v * 2]},${forms[v * 2 + 1]}`;
                    return `M${pt(a!)}L${pt(b!)}L${pt(c!)}Z`;
                }).join('')}/>
              </svg>
            </>)}
          <button disabled={!successful.length} onClick={() => {
                try {
                    kernel.commitPrepared(current.revision, preview.document, 'artmesh.generate');
                    cancel();
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
            {tr('Apply PSD mesh preview')}
          </button>
        </>)}
      {error && <p role="alert">{tr('PSD mesh creation failed', { error })}</p>}
    </fieldset>);
}
