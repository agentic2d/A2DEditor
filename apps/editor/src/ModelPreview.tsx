import { useContext, useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { EditorKernel, EditorSession } from '../../../packages/edit/src/index';
import type { PreviewProvider } from '../../../packages/edit/src/resources';
import type { WorkspaceSnapshot } from '../../../packages/edit/src/workspace';
import { createSdkPreview, renderSdkPreview } from '../../../packages/render-webgl/src/sdk-preview';
import { renderPreview, type PreviewImage } from '../../../packages/render-webgl/src/preview';
import { capturePreviewPage } from '../../../packages/render-webgl/src/page-capture';
import { CanvasRenderLoop } from '../../../packages/render-webgl/src/canvas-render-wake';
import { DockPanelVisible } from './DockWorkspace';
import { tr } from './i18n';
type Pose = Readonly<Record<string, number>>;
type Frame = {
    src: string;
    revision: number;
};
const toFrame = (preview: PreviewImage): Frame => ({
    src: 'data:' + preview.mimeType + ';base64,' + preview.data,
    revision: preview.revision,
});
export const renderModelPreview: PreviewProvider = (snapshot, parameters, signal, options) => snapshot.document.authoring?.nativeCascade?.runtimeCanvas
    ? renderSdkPreview(snapshot, parameters, signal, options)
    : renderPreview(snapshot, parameters, signal, options);
export function usePreviewCapture(workspace: EditorKernel, session?: EditorSession) {
    const visible = useContext(DockPanelVisible);
    const shown = useRef(visible);
    shown.current = visible;
    const host = useRef<HTMLDivElement>(null);
    const [frame, setFrame] = useState<Frame>();
    const capture = async (signal: AbortSignal, revision: number) => {
        if (shown.current)
            return capturePreviewPage(signal, revision);
        const image = await renderModelPreview(workspace.inspect(), session?.inspect().parameters ?? {}, signal, {
            targetLongEdge: 512,
        });
        signal.throwIfAborted();
        try {
            flushSync(() => setFrame(toFrame(image)));
            if (!host.current)
                throw new Error('Preview page unavailable');
            return await capturePreviewPage(signal, revision, host.current);
        }
        finally {
            setFrame(undefined);
        }
    };
    const portal = frame &&
        createPortal(<div ref={host} aria-hidden="true" style={{ position: 'fixed', left: -1024, top: 0, width: 512 }}>
        <PreviewPage image={frame} revision={frame.revision}/>
      </div>, document.querySelector('main.editor-shell') ?? document.body);
    return { capture, portal };
}
export function ModelPreview({ snapshot, parameters, }: {
    snapshot: WorkspaceSnapshot;
    parameters: Pose;
}) {
    const visible = useContext(DockPanelVisible);
    const [image, setImage] = useState<Frame>();
    const [error, setError] = useState('');
    const latest = useRef(parameters);
    const renderLoop = useRef<CanvasRenderLoop | null>(null);
    useEffect(() => {
        latest.current = parameters;
        renderLoop.current?.request();
    }, [parameters]);
    useEffect(() => {
        if (!visible)
            return;
        const controller = new AbortController();
        const { signal } = controller;
        const native = !!snapshot.document.authoring?.nativeCascade?.runtimeCanvas;
        let renderer: Awaited<ReturnType<typeof createSdkPreview>> | undefined;
        let previous: string | undefined;
        const fail = (e: unknown) => {
            if (signal.aborted)
                return;
            setImage(undefined);
            setError(String(e));
        };
        const loop = new CanvasRenderLoop(() => {
            if (signal.aborted || (native && !renderer))
                return;
            const pose = latest.current;
            const key = JSON.stringify(pose);
            if (key === previous)
                return;
            try {
                const preview = renderer
                    ? renderer.draw(pose)
                    : renderPreview(snapshot, pose, signal, { targetLongEdge: 512 });
                previous = key;
                setImage(toFrame(preview));
                setError('');
            }
            catch (e) {
                previous = undefined;
                fail(e);
            }
        });
        renderLoop.current = loop;
        if (native) {
            void createSdkPreview(snapshot, signal, 512).then((next) => {
                if (signal.aborted) {
                    next.dispose();
                    return;
                }
                renderer = next;
                loop.request();
            }, fail);
        }
        else
            loop.request();
        return () => {
            renderLoop.current = null;
            loop.dispose();
            controller.abort();
            renderer?.dispose();
        };
    }, [snapshot, visible]);
    return <PreviewPage image={image} revision={snapshot.revision} error={error}/>;
}
function PreviewPage({ image, revision, error, }: {
    image?: Frame;
    revision: number;
    error?: string;
}) {
    return (<section data-preview-page data-preview-revision={image?.revision} className="preview-still">
      <output aria-label={tr('Kernel revision')}>revision {revision}</output>
      {image?.revision === revision ? (<img aria-label={tr('Kernel preview')} width={512} height={512} src={image.src}/>) : (<output role="status">{error}</output>)}
    </section>);
}
