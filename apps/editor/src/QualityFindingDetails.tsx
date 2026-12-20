import type { QualityFinding } from '../../../packages/edit/src/quality-report';
import type { EditorSession } from '../../../packages/edit/src/session';
import type { EditorDocument } from '../../../packages/model/src/document';
import { tr, type MessageKey } from './i18n';
const remedies: Record<string, MessageKey> = {
    'skeleton.unbound_mesh': 'Attach the mesh to a bone or assign skin weights.',
    'skeleton.unweighted_vertices': 'Locate unweighted vertices and normalize their bone weights.',
    'geometry.authored_form': 'Inspect triangles in the affected authored form and correct its vertices.',
    'geometry.pose_triangles': 'Inspect mesh triangles in this pose and correct the contributing keyforms.',
    'geometry.pose_missing': 'Check the mesh bindings and deformers in this pose.',
};
export function QualityFindingDetails({ finding, document, session, }: {
    finding: QualityFinding;
    document: EditorDocument;
    session: EditorSession | null;
}) {
    const id = finding.target.startsWith('mesh:') ? finding.target.slice('mesh:'.length) : undefined;
    const mesh = document.meshes.find((m) => m.id === id);
    const layers = mesh ? document.authoring?.layers.filter((l) => l.meshId === mesh.id) : undefined;
    const remedy = remedies[finding.code];
    const pose = finding.evidence.pose as Record<string, number> | undefined;
    return (<>
      <span>
        {finding.severity} · {finding.code} · {finding.target}：{finding.message}
      </span>
      {!!layers?.length && (<div>
          {tr('Finding source layers', {
                layers: layers.map((l) => `${l.name} (${l.id})`).join('、'),
            })}
        </div>)}
      {pose && (<div>
          {tr('Finding pose values', {
                pose: Object.entries(pose)
                    .map(([id, value]) => `${id}=${value}`)
                    .join('、') || tr('Default finding pose'),
            })}
        </div>)}
      {remedy && <div>{tr(remedy)}</div>}
      {mesh && session && (<button type="button" onClick={() => {
                session.update(session.inspect().revision, {
                    selection: [mesh.id],
                    vertex: null,
                    topology: null,
                });
                window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'properties' }));
            }}>
          {tr('Select finding mesh', { id: mesh.id })}
        </button>)}
    </>);
}
