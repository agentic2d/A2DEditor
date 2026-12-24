import { ObjectCreation, type Creation } from './ObjectCreation';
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
import { MotionConstraintsPanel } from './MotionConstraintsPanel';
import { ObjectPanels } from './ObjectPanels';
import { EditMenu } from './EditMenu';
import { tr } from './i18n';
import { DockWorkspace } from './DockWorkspace';
import { MeshEditor } from './MeshEditor';
import { A2dFiles, type FileCommands } from './A2dFiles';
import { ParameterControls } from './ParameterControls';
import { ExpressionControls } from './ExpressionControls';
import { MaterialFolder } from './MaterialFolder';
import { PersistentWorkspace } from './PersistentWorkspace';
import { useSession } from './useSession';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorWorkspace } from '../../../packages/edit/src/index';
import { ModelPreview } from './ModelPreview';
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
    const rigSourceZip = useRef<Uint8Array | undefined>(undefined);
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
    useEffect(() => workspace.subscribe(() => setSnapshot(workspace.inspect())), [workspace]);
    const history = useMemo(() => workspace.linearHistory(), [workspace, snapshot]);
    const [connectionHost] = useState(() => document.createElement('div'));
    const [propertiesHost] = useState(() => document.createElement('div'));
    const [historyHost] = useState(() => document.createElement('div'));
    const [toolHost] = useState(() => document.createElement('div'));
    const fileCommands = useRef<FileCommands>(null);
    const [creation, setCreation] = useState<(Creation & {
        revision: number;
    }) | null>(null);
    const openCreation = (request: Creation) => setCreation({ ...request, revision: snapshot.revision });
    useEffect(() => {
        const create = (event: Event) => setCreation({
            kind: 'bone',
            placement: (event as CustomEvent<Creation['placement']>).detail ?? undefined,
            revision: snapshot.revision,
        });
        window.addEventListener('editor-create-bone', create);
        return () => window.removeEventListener('editor-create-bone', create);
    }, [snapshot.revision]);
    const [fileBusy, setFileBusy] = useState(false);
    const [brushFinishing, setBrushFinishing] = useState(false);
    const [currentMotion, setCurrentMotion] = useState('');
    return (<main className="editor-shell">
      {creation?.revision === snapshot.revision && (<ObjectCreation request={creation} kernel={workspace} doc={snapshot.document} interaction={interactionSession} close={() => setCreation(null)}/>)}
      <DockWorkspace fileBusy={fileBusy || brushFinishing} onFileCommand={(command) => fileCommands.current?.run(command)} hasMotions={Boolean(snapshot.document.authoring?.motions?.length)} menu={<EditMenu workspace={workspace} snapshot={snapshot}/>}
        toolbar={<MotionConstraintsPanel kernel={workspace} document={snapshot.document} revision={snapshot.revision} currentMotion={currentMotion} disabled={fileBusy || brushFinishing || interaction.locked}/>}
        panels={{
            shortcuts: <ShortcutSettings />,
            mcp: (<div ref={(element) => {
                    if (element)
                        element.append(connectionHost);
                }}/>),
            hierarchy: (<ObjectPanels openCreation={openCreation} kernel={workspace} document={snapshot.document} interaction={interactionSession} propertiesHost={propertiesHost}/>),
            properties: <div ref={(node) => node?.append(propertiesHost)}/>,
            history: <div ref={(node) => node?.append(historyHost)}/>,
            currentTool: <div ref={(node) => node?.append(toolHost)}/>,
            project: (<section id="editor-files" aria-label={tr('File operations')}>
              <A2dFiles session={session} commands={fileCommands} onBusyChange={setFileBusy} onChooseFile={() => window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'project' }))} document={snapshot.document} workspace={{
                    projectId: snapshot.projectId,
                    history,
                    rigSourceZip: rigSourceZip.current,
                }} onImport={(next) => {
                    workspace.replace(workspace.inspect().revision, next.projectId, next.history);
                    rigSourceZip.current = next.rigSourceZip;
                    interactionSession.setChainId('');
                    session?.update(session.inspect().revision, {
                        parameters: {},
                        selection: [],
                        vertex: null,
                    });
                }}/>
              <SourceMeshSetup kernel={workspace} document={snapshot.document} revision={snapshot.revision}/>
              <details open>
                <summary>{tr('Material directory')}</summary>
                <MaterialFolder createMesh={(textureId) => openCreation({ kind: 'mesh', textureId })} key={snapshot.projectId} workspace={workspace} model={snapshot.document}/>
              </details>
            </section>),
            preview: (<section id="editor-preview" aria-label={tr('Preview area')}>
              <McpConnection workspace={workspace} motions={snapshot.document.authoring?.motions} session={session ?? undefined} connectionHost={connectionHost} onMotionChange={setCurrentMotion}>
                <ModelPreview snapshot={snapshot} parameters={interaction.parameters}/>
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
              <MeshEditor finishing={brushFinishing} setFinishing={setBrushFinishing} workspace={workspace} interactionSession={interactionSession} formPreview={keyformPreview} toolHost={toolHost} historyHost={historyHost} statusHost={statusHost} keyformTools={<MeshKeyforms kernel={workspace} document={snapshot.document} session={session} onPreview={setKeyformPreview}/>}/>
            </section>),
            animation: (<AnimationEditor kernel={workspace} document={snapshot.document} interaction={interactionSession} onMotionChange={setCurrentMotion}/>),
            expressions: (<ExpressionControls kernel={workspace} snapshot={snapshot} session={session}/>),
            tools: (<section id="editor-project-tools">
              <WorkflowGuide document={snapshot.document}/>
              <PresentationCheckpoint kernel={workspace} session={session}/>
              <TaskPanel kernel={workspace}/>
              <QualityScanPanel document={snapshot.document} session={session}/>
            </section>),
        }}/>
    </main>);
}
