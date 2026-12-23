import { useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import { moveBoneJoints } from '../../../packages/edit/src/bone-joints';
import type { useSession } from './useSession';
import { TransformFields } from './CanvasPreciseTransform';
import { tr } from './i18n';
export function CanvasBoneTransform({ doc, workspace, interaction: { state, session }, revision, disabled, }: {
    doc: EditorDocument;
    workspace: EditorWorkspace;
    interaction: ReturnType<typeof useSession>;
    revision: number;
    disabled: boolean;
}) {
    const [descendants, setDescendants] = useState(false);
    const bones = doc.authoring?.bones ?? [];
    const ids = new Set(state.selection);
    if (!ids.size ||
        !['select', 'bone-edit'].includes(state.tool) ||
        bones.filter((b) => ids.has(b.id)).length !== ids.size)
        return null;
    if (descendants)
        for (const id of ids)
            for (const b of bones)
                if (b.parentId === id)
                    ids.add(b.id);
    const group = bones.filter((b) => ids.has(b.id));
    const targets = group.flatMap((b) => (['head', 'tail'] as const).map((end) => ({ id: b.id, end, target: b[end] })));
    const hasChildren = bones.some((b) => b.parentId && state.selection.includes(b.parentId) && !state.selection.includes(b.id));
    return (<>
      {hasChildren && (<label>
          <input type="checkbox" disabled={disabled || state.locked} checked={descendants} onChange={(e) => setDescendants(e.target.checked)}/>
          {tr('Transform bone descendants')}
        </label>)}
      <TransformFields key={JSON.stringify([state.selection, descendants])} targets={targets} disabled={disabled || state.locked} onApply={(moved) => {
            if (!session || session.inspect().revision !== state.revision || session.inspectAutoKey())
                throw new Error('Stale bone transform');
            const next = moveBoneJoints(doc, moved.map(({ id, end, target }) => ({ id, end, point: target })));
            workspace.commitPrepared(revision, next, 'Transform bones');
        }}/>
    </>);
}
