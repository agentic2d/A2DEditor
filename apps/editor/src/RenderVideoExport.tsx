import { useEffect, useId, useRef, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import { renderVideo, RenderVideoError } from '../../../packages/render-webgl/src/render-video';
import { maxFps, maxRenderFrames, renderSizes, renderTiming, type RenderFormat, } from '../../../packages/render-webgl/src/render-video-options';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
function describeFailure(error: unknown) {
    if (error instanceof RenderVideoError) {
        switch (error.code) {
            case 'too-large':
                return tr('Video size limit');
            case 'webp-unavailable':
                return tr('WebP unavailable');
            case 'unsupported':
                return tr('Video export unavailable');
            case 'encoding':
                return tr('Video encoding failed');
        }
    }
    return tr('Video rendering failed', {
        error: error instanceof Error ? error.message : String(error),
    });
}
function download(blob: Blob, name: string) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    try {
        link.click();
    }
    finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
}
export function RenderVideoExport({ workspace, motionId, }: {
    workspace: EditorKernel;
    motionId: string;
}) {
    const [source, setSource] = useState<EditorDocument>();
    const [status, setStatus] = useState('');
    useEffect(() => {
        if (!status)
            return;
        const timer = window.setTimeout(() => setStatus(''), 5000);
        return () => window.clearTimeout(timer);
    }, [status]);
    useEffect(() => workspace.subscribeChanges(({ kind }) => {
        if (kind === 'replace') {
            setSource(undefined);
            setStatus('');
        }
    }), [workspace]);
    return (<>
      <button type="button" className="render-video-button" onClick={() => {
            setStatus('');
            setSource(workspace.inspect().document);
        }}>
        {tr('Export rendered video')}
      </button>
      {status && <span role="status">{status}</span>}
      {source && (<RenderVideoDialog doc={source} initialId={motionId} close={(message) => {
                setSource(undefined);
                setStatus(message ?? '');
            }}/>)}
    </>);
}
function RenderVideoDialog({ doc, initialId, close, }: {
    doc: EditorDocument;
    initialId: string;
    close: (message?: string) => void;
}) {
    const form = useId();
    const motions = doc.authoring?.motions ?? [];
    const [motion, setMotion] = useState(() => motions.find((m) => m.id === initialId) ?? motions[0]);
    const [format, setFormat] = useState<RenderFormat>('webp');
    const [size, setSize] = useState(512);
    const [fps, setFps] = useState(() => String(Math.min(60, Math.round(motion?.fps ?? 30))));
    const [loop, setLoop] = useState(motion?.loop ?? true);
    const [completed, setCompleted] = useState<number>();
    const busy = completed !== undefined;
    const [error, setError] = useState('');
    const active = useRef<AbortController | null>(null);
    useEffect(() => () => active.current?.abort(), []);
    const cancel = () => {
        active.current?.abort();
        close();
    };
    const limit = maxFps(format);
    const rate = Number(fps);
    const valid = Number.isInteger(rate) && rate >= 1 && rate <= limit;
    const frames = motion && valid ? renderTiming(motion.duration, rate, format).count : 0;
    const disabled = busy || !frames || frames > maxRenderFrames;
    async function start() {
        if (!motion || disabled || active.current)
            return;
        const controller = new AbortController();
        active.current = controller;
        setError('');
        setCompleted(0);
        try {
            const blob = await renderVideo(doc, motion.id, { format, size, loop, fps: rate }, controller.signal, setCompleted);
            controller.signal.throwIfAborted();
            const basename = motion.name
                .replace(/[\\/:*?"<>|]/g, '_')
                .trim()
                .slice(0, 100) || 'motion';
            const filename = basename + '.' + format;
            download(blob, filename);
            close(tr('Video download started', { filename }));
        }
        catch (cause) {
            if (!controller.signal.aborted) {
                setError(describeFailure(cause));
                setCompleted(undefined);
            }
        }
        finally {
            active.current = null;
        }
    }
    return (<EditorDialog title={tr('Export rendered video')} cancelLabel={tr('Cancel')} onCancel={cancel} confirm={motion ? { label: tr('Start video export'), form, disabled } : undefined}>
      {!motion ? (<p>{tr('Create motion before export')}</p>) : (<form className="render-video-form" id={form} onSubmit={(e) => {
                e.preventDefault();
                void start();
            }}>
          <fieldset disabled={busy} onChange={() => setError('')}>
            <label>
              {tr('Video motion')}
              <select value={motion.id} onChange={(e) => {
                const next = motions.find((m) => m.id === e.target.value)!;
                setMotion(next);
                setLoop(next.loop);
                setFps(String(Math.min(limit, Math.round(next.fps ?? 30))));
            }}>
                {motions.map((m) => (<option key={m.id} value={m.id}>
                    {m.name === m.id ? m.name : m.name + ' (' + m.id + ')'}
                  </option>))}
              </select>
            </label>
            <label>
              {tr('Video format')}
              <select value={format} onChange={(e) => {
                const next = e.target.value as RenderFormat;
                setFormat(next);
                if (rate > maxFps(next))
                    setFps(String(maxFps(next)));
            }}>
                <option value="webp">{tr('Animated WebP')}</option>
                <option value="gif">GIF</option>
              </select>
            </label>
            <p className="render-alpha">{format === 'webp' ? tr('WebP alpha') : tr('GIF alpha')}</p>
            <div className="render-size-rate">
              <label>
                {tr('Video dimensions')}
                <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  {renderSizes.map((s) => (<option key={s} value={s}>
                      {s} × {s}
                    </option>))}
                </select>
              </label>
              <label>
                {tr('Video frame rate')}
                <input type="number" min="1" max={limit} step="1" required value={fps} onChange={(e) => setFps(e.target.value)}/>
              </label>
            </div>
            <label className="render-loop">
              <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)}/>
              {tr('Loop video')}
            </label>
          </fieldset>
          {!valid ? (<p role="alert">{tr('Video frame rate limits', { limit })}</p>) : frames > maxRenderFrames ? (<p role="alert">{tr('Video frame count limit', { limit: maxRenderFrames })}</p>) : busy ? (<div role="status">
              {tr('Video progress', { completed, total: frames })}
              <progress aria-label={tr('Video export progress')} max={frames} value={completed}/>
            </div>) : (<p className="render-summary">
              {tr('Video summary', { duration: motion.duration, frames })}
            </p>)}
          {error && <p role="alert">{error}</p>}
        </form>)}
    </EditorDialog>);
}
