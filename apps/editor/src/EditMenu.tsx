import { useEffect, useRef } from 'react';
import type { EditorWorkspace, WorkspaceSnapshot } from '../../../packages/edit/src/workspace';
import { tr } from './i18n';
export function EditMenu({ workspace, snapshot, }: {
    workspace: EditorWorkspace;
    snapshot: WorkspaceSnapshot;
}) {
    const menu = useRef<HTMLDetailsElement>(null);
    const perform = (redo: boolean) => {
        const state = workspace.inspect();
        if (redo ? state.redoBranches.length === 1 : state.canUndo) {
            if (redo)
                workspace.redo(state.revision);
            else
                workspace.undo(state.revision);
        }
        if (menu.current)
            menu.current.open = false;
    };
    useEffect(() => {
        const keydown = (event: KeyboardEvent) => {
            if (event.defaultPrevented ||
                event.isComposing ||
                document.querySelector('dialog[open]') ||
                event.altKey ||
                !(event.ctrlKey || event.metaKey))
                return;
            const target = event.target;
            if (target instanceof HTMLElement &&
                target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
                return;
            const key = event.key.toLowerCase();
            if (key !== 'z' && !(key === 'y' && event.ctrlKey && !event.metaKey))
                return;
            event.preventDefault();
            perform(key === 'y' || event.shiftKey);
        };
        window.addEventListener('keydown', keydown);
        return () => window.removeEventListener('keydown', keydown);
    }, [workspace]);
    return (<details ref={menu} className="edit-menu">
      <summary>{tr('Edit menu')}</summary>
      <div role="group" aria-label={tr('Edit menu')}>
        <button disabled={!snapshot.canUndo} onClick={() => perform(false)} aria-label={tr('Undo')} aria-keyshortcuts="Control+Z Meta+Z">
          {tr('Undo')} <kbd>Ctrl/Cmd+Z</kbd>
        </button>
        <button disabled={snapshot.redoBranches.length !== 1} onClick={() => perform(true)} aria-label={tr('Redo')} aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y">
          {tr('Redo')} <kbd>Ctrl/Cmd+Shift+Z</kbd>
        </button>
        <button onClick={() => {
            window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'history' }));
            if (menu.current)
                menu.current.open = false;
        }}>
          {tr('Workspace history')}
        </button>
      </div>
    </details>);
}
