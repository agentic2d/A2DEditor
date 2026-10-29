import { EditMenu } from './EditMenu';
import { tr } from './i18n';
import { InfoTip } from './InfoTip';
import { DockWorkspace } from './DockWorkspace';
import { MeshEditor } from './MeshEditor';
import { SamplingTools } from './SamplingTools';
import { A2dFiles } from './A2dFiles';
import { ParameterControls } from './ParameterControls';
import { ExpressionControls } from './ExpressionControls';
import { MaterialFolder } from './MaterialFolder';
import { PersistentWorkspace } from './PersistentWorkspace';
import { useSession } from './useSession';
import { useEffect, useState } from 'react';
import { EditorWorkspace } from '../../../packages/edit/src/index';
import { renderPreview } from '../../../packages/render-webgl/src/preview';
import { McpConnection } from './McpConnection';
export function KernelHost() {
    return (<PersistentWorkspace slot="kernel">
      {(workspace) => <KernelHostContent workspace={workspace}/>}
    </PersistentWorkspace>);
}
function KernelHostContent({ workspace }: {
    workspace: EditorWorkspace;
}) {
    const interactionSession = useSession(workspace);
    const { session, state: interaction } = interactionSession;
    const [snapshot, setSnapshot] = useState(() => workspace.inspect());
    const [image, setImage] = useState(''), [error, setError] = useState('');
    useEffect(() => workspace.subscribe(() => setSnapshot(workspace.inspect())), [workspace]);
    useEffect(() => {
        const controller = new AbortController();
        try {
            const preview = renderPreview(snapshot, interaction.parameters, controller.signal);
            setImage(`data:${preview.mimeType};base64,${preview.data}`);
            setError('');
        }
        catch (error) {
            setImage('');
            setError(String(error));
        }
        return () => controller.abort();
    }, [snapshot, interaction.parameters]);
    const [connectionHost] = useState(() => document.createElement('div'));
    return (<main className="editor-shell">
      <DockWorkspace menu={<EditMenu workspace={workspace}/>} panels={{
            mcp: (<div ref={(element) => {
                    if (element)
                        element.append(connectionHost);
                }}/>),
            project: (<section id="editor-files" aria-label={tr('File operations')}>
              <h2>{tr('Import and export')}</h2>
              <InfoTip text={tr('Workspace help')}/>
              <A2dFiles document={snapshot.document} workspace={{ projectId: snapshot.projectId, history: workspace.linearHistory() }} onImport={(next) => {
                    workspace.replace(workspace.inspect().revision, next.projectId, next.history);
                    session?.update(session.inspect().revision, { parameters: {} });
                }}/>
              <details open>
                <summary>{tr('Material directory')}</summary>
                <MaterialFolder workspace={workspace}/>
              </details>
            </section>),
            preview: (<>
              <section id="editor-preview" aria-label={tr('Preview area')}>
                <McpConnection workspace={workspace} session={session ?? undefined} connectionHost={connectionHost}/>
                <section data-preview-page data-preview-revision={snapshot.revision} style={{ width: 512, padding: 0 }}>
                  <output aria-label={tr('Kernel revision')}>revision {snapshot.revision}</output>
                  {image ? (<img aria-label={tr('Kernel preview')} width={512} height={512} src={image}/>) : (<output role="status">{error}</output>)}
                </section>
              </section>
            </>),
            parameters: (<aside id="editor-inspector" aria-label={tr('Inspector region')}>
              <h2>{tr('Model inspector')}</h2>
              {snapshot.document.parameters.length === 0 && <p>{tr('No parameters')}</p>}
              <ParameterControls parameters={snapshot.document.parameters} values={interaction.parameters} disabled={interaction.locked || !session} onChange={(id, value) => session?.update(session.inspect().revision, {
                    parameters: { ...session.inspect().parameters, [id]: value },
                })}/>
            </aside>),
            expressions: <ExpressionControls kernel={workspace}/>,
            editor: (<section id="editor-mesh" aria-label={tr('Mesh editor')}>
              <MeshEditor workspace={workspace} interactionSession={interactionSession}/>
            </section>),
            tools: (<section id="editor-validation">
              <SamplingTools />
            </section>),
        }}/>
    </main>);
}
