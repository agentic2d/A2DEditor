import { MeshKeyforms } from './MeshKeyforms';
import { ParameterAuthoring } from './ParameterAuthoring';
import { QualityScanPanel } from './QualityScanPanel';
import { TaskPanel } from './TaskPanel';
import { PresentationCheckpoint } from './PresentationCheckpoint';
import { WorkflowGuide } from './WorkflowGuide';
import { SourceMeshSetup } from './SourceMeshSetup';
import { ShortcutSettings, useShortcuts } from './ShortcutSettings';
import { resolveShortcut, shortcutBinding } from '../../../packages/edit/src/shortcut-registry';
import { AnimationEditor } from './AnimationEditor';
import { ObjectPanels } from './ObjectPanels';
import { EditMenu } from './EditMenu';
import { tr } from './i18n';
import { DockWorkspace } from './DockWorkspace';
import { MeshEditor } from './MeshEditor';
import { SamplingTools } from './SamplingTools';
import { A2dFiles, type FileCommands } from './A2dFiles';
import { ParameterControls } from './ParameterControls';
import { ExpressionControls } from './ExpressionControls';
import { MaterialFolder } from './MaterialFolder';
import { PersistentWorkspace } from './PersistentWorkspace';
import { useSession } from './useSession';
import { useEffect, useRef, useState } from 'react';
import { EditorWorkspace } from '../../../packages/edit/src/index';
import { renderSdkPreview } from '../../../packages/render-webgl/src/sdk-preview';
import { renderPreview } from '../../../packages/render-webgl/src/preview';
import { McpConnection } from './McpConnection';
export function KernelHost() {
    return (<PersistentWorkspace slot="kernel">
      {(workspace, statusHost) => (<KernelHostContent workspace={workspace} statusHost={statusHost}/>)}
    </PersistentWorkspace>);
}
function KernelHostContent({ workspace, statusHost, }: {
    workspace: EditorWorkspace;
    statusHost: HTMLElement | null;
}) {
    const pythonSourceZip = useRef<Uint8Array | undefined>(undefined);
    const { map: shortcuts } = useShortcuts();
    useEffect(() => {
        const listener = (event: KeyboardEvent) => {
            if (event.defaultPrevented ||
                document.querySelector('dialog[open], [role="dialog"]') ||
                (event.target as HTMLElement).matches('input,textarea,select,[contenteditable="true"]'))
                return;
            const binding = shortcutBinding(event);
            const action = binding && resolveShortcut(shortcuts, 'APP', binding);
            if (action === 'settings') {
                event.preventDefault();
                window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'shortcuts' }));
                return;
            }
            if (action === 'undo' || action === 'redo') {
                event.preventDefault();
                const state = workspace.inspect();
                try {
                    if (action === 'undo')
                        workspace.undo(state.revision);
                    else
                        workspace.redo(state.revision);
                }
                catch {
                }
            }
        };
        window.addEventListener('keydown', listener);
        return () => window.removeEventListener('keydown', listener);
    }, [workspace, shortcuts]);
    const interactionSession = useSession(workspace);
    const { session, state: interaction } = interactionSession;
    const [keyformPreview, setKeyformPreview] = useState<import('../../../packages/model/src/document').EditorDocument | null>(null);
    const [snapshot, setSnapshot] = useState(() => workspace.inspect());
    const [image, setImage] = useState<{
        src: string;
        revision: number;
    }>(), [error, setError] = useState('');
    useEffect(() => workspace.subscribe(() => setSnapshot(workspace.inspect())), [workspace]);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewHost, setPreviewHost] = useState<HTMLElement | null>(null);
    useEffect(() => {
        if (!previewHost)
            return;
        const observer = new IntersectionObserver(([entry]) => setPreviewVisible(!!entry?.isIntersecting));
        observer.observe(previewHost);
        return () => observer.disconnect();
    }, [previewHost]);
    useEffect(() => {
        if (!previewVisible)
            return;
        const controller = new AbortController();
        const { signal } = controller;
        const native = !!snapshot.document.authoring?.nativeCascade?.runtimeCanvas;
        const render = async () => {
            try {
                const provider = native ? renderSdkPreview : renderPreview;
                const preview = await provider(snapshot, interaction.parameters, signal, {
                    targetLongEdge: 512,
                });
                if (signal.aborted)
                    return;
                setImage({
                    src: `data:${preview.mimeType};base64,${preview.data}`,
                    revision: preview.revision,
                });
                setError('');
            }
            catch (error) {
                if (signal.aborted)
                    return;
                setImage(undefined);
                setError(String(error));
            }
        };
        const timer = window.setTimeout(render, native ? 80 : 0);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [snapshot, interaction.parameters, previewVisible]);
    const [connectionHost] = useState(() => document.createElement('div'));
    const [propertiesHost] = useState(() => document.createElement('div'));
    const [historyHost] = useState(() => document.createElement('div'));
    const [toolHost] = useState(() => document.createElement('div'));
    const fileCommands = useRef<FileCommands>(null);
    const [fileBusy, setFileBusy] = useState(false);
    return (<main className="editor-shell">
      <DockWorkspace fileBusy={fileBusy} onFileCommand={(command) => fileCommands.current?.run(command)} hasMotions={Boolean(snapshot.document.authoring?.motions?.length)} menu={<EditMenu workspace={workspace}/>} panels={{
            shortcuts: <ShortcutSettings />,
            mcp: (<div ref={(element) => {
                    if (element)
                        element.append(connectionHost);
                }}/>),
            hierarchy: (<ObjectPanels kernel={workspace} document={snapshot.document} interaction={interactionSession} propertiesHost={propertiesHost}/>),
            properties: <div ref={(node) => node?.append(propertiesHost)}/>,
            history: <div ref={(node) => node?.append(historyHost)}/>,
            currentTool: <div ref={(node) => node?.append(toolHost)}/>,
            project: (<section id="editor-files" aria-label={tr('File operations')}>
              <A2dFiles session={session} commands={fileCommands} onBusyChange={setFileBusy} onChooseFile={() => window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'project' }))} document={snapshot.document} workspace={{
                    projectId: snapshot.projectId,
                    history: workspace.linearHistory(),
                    pythonSourceZip: pythonSourceZip.current,
                }} onImport={(next) => {
                    workspace.replace(workspace.inspect().revision, next.projectId, next.history);
                    pythonSourceZip.current = next.pythonSourceZip;
                    session?.update(session.inspect().revision, {
                        parameters: {},
                        selection: [],
                        vertex: null,
                    });
                }}/>
              <SourceMeshSetup kernel={workspace} document={snapshot.document} revision={snapshot.revision}/>
              <details open>
                <summary>{tr('Material directory')}</summary>
                <MaterialFolder key={snapshot.projectId} workspace={workspace} model={snapshot.document}/>
              </details>
            </section>),
            preview: (<section ref={setPreviewHost} id="editor-preview" aria-label={tr('Preview area')}>
              <McpConnection workspace={workspace} session={session ?? undefined} connectionHost={connectionHost}>
                <section data-preview-page data-preview-revision={image?.revision} className="preview-still">
                  <output aria-label={tr('Kernel revision')}>revision {snapshot.revision}</output>
                  {image ? (<img aria-label={tr('Kernel preview')} width={512} height={512} src={image.src}/>) : (<output role="status">{error}</output>)}
                </section>
              </McpConnection>
            </section>),
            parameters: (<aside id="editor-inspector" aria-label={tr('Parameters')}>
              {snapshot.document.parameters.length === 0 && <p>{tr('No parameters')}</p>}
              <ParameterControls document={snapshot.document} values={interaction.parameters} disabled={interaction.locked || !session} onChange={(id, value) => session?.update(session.inspect().revision, {
                    parameters: { ...session.inspect().parameters, [id]: value },
                })}/>
              <ParameterAuthoring kernel={workspace}/>
            </aside>),
            editor: (<section id="editor-mesh" aria-label={tr('Mesh editor')}>
              <MeshEditor workspace={workspace} interactionSession={interactionSession} formPreview={keyformPreview} toolHost={toolHost} historyHost={historyHost} statusHost={statusHost} keyformTools={<MeshKeyforms kernel={workspace} document={snapshot.document} session={session} onPreview={setKeyformPreview}/>}/>
            </section>),
            animation: (<AnimationEditor kernel={workspace} document={snapshot.document} interaction={interactionSession}/>),
            expressions: <ExpressionControls kernel={workspace} interaction={interactionSession}/>,
            tools: (<section id="editor-validation">
              <SamplingTools />
              <WorkflowGuide document={snapshot.document}/>
              <PresentationCheckpoint kernel={workspace} session={session}/>
              <TaskPanel kernel={workspace}/>
              <QualityScanPanel document={snapshot.document} session={session}/>
            </section>),
        }}/>
    </main>);
}
