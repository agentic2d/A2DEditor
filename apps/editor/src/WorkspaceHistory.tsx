import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { WorkspaceSnapshot } from '../../../packages/edit/src/workspace';
import { tr } from './i18n';
export function WorkspaceHistory({ workspace, snapshot, disabled, onRestore, }: {
    workspace: EditorKernel;
    snapshot: WorkspaceSnapshot;
    disabled: boolean;
    onRestore: () => void;
}) {
    const [error, setError] = useState('');
    const nodes = workspace.history();
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const pending = nodes
        .filter((node) => node.parentId === null)
        .reverse()
        .map((node) => ({ node, depth: 0 }));
    const rows = [];
    while (pending.length) {
        const { node, depth } = pending.pop()!;
        rows.push({ node, depth });
        for (const id of [...node.children].reverse()) {
            const child = byId.get(id);
            if (child)
                pending.push({ node: child, depth: depth + 1 });
        }
    }
    return (<>
      <ul aria-label={tr('Workspace history')}>
        {rows.map(({ node, depth }) => (<li key={node.id} style={{ paddingInlineStart: `${Math.min(depth, 8)}em` }}>
            <button type="button" aria-current={node.current ? 'step' : undefined} disabled={disabled || node.current} onClick={() => {
                try {
                    onRestore();
                    workspace.restore(snapshot.revision, node.id);
                    setError('');
                }
                catch (cause) {
                    setError(tr('History restore failed', { error: String(cause) }));
                }
            }}>
              {node.label ||
                (node.parentId === null
                    ? tr('Initial history state')
                    : tr('History state', { id: node.id }))}
            </button>
          </li>))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </>);
}
