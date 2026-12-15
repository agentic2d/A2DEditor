import { tr } from './i18n';
import { useEffect, useState, type ReactNode } from 'react';
import { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { IndexedDbJournalStore, loadJournal, saveJournal, } from '../../../packages/edit/src/history-storage';
import { createEditorDocument } from '../../../packages/model/src/document';
export function PersistentWorkspace({ slot, children, }: {
    slot: string;
    children: (workspace: EditorWorkspace, statusHost: HTMLDivElement | null) => ReactNode;
}) {
    const [workspace, setWorkspace] = useState<EditorWorkspace>();
    const [status, setStatus] = useState('loading');
    const [statusHost, setStatusHost] = useState<HTMLDivElement | null>(null);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let disposed = false;
        let release: (() => void) | undefined;
        let unsubscribe: (() => void) | undefined;
        let pending = false;
        const store = new IndexedDbJournalStore();
        const run = async () => {
            if (!navigator.locks)
                throw new Error('Cross-tab writer locks unavailable');
            const controller = new AbortController();
            const timeout = attempt > 0 ? setTimeout(() => controller.abort(), 5000) : undefined;
            await navigator.locks.request(`a2deditor:${slot}`, attempt > 0 ? { signal: controller.signal } : { ifAvailable: true }, async (lock) => {
                if (timeout !== undefined)
                    clearTimeout(timeout);
                if (!lock) {
                    if (!disposed)
                        setStatus('conflict: workspace is open in another tab');
                    return;
                }
                const lease = new Promise<void>((resolve) => (release = resolve));
                if (disposed)
                    release?.();
                const restored = await loadJournal(store, slot);
                if (disposed)
                    return;
                const current = restored ?? new EditorWorkspace(slot, createEditorDocument());
                let queue = Promise.resolve();
                const save = () => {
                    pending = true;
                    setStatus('pending');
                    const captured = EditorWorkspace.restoreJournal(slot, current.journal().nodes, current.journal().head);
                    queue = queue
                        .catch(() => { })
                        .then(async () => {
                        await saveJournal(store, captured);
                        if (current.inspect().revision === capturedRevision) {
                            pending = false;
                            if (!disposed)
                                setStatus('saved');
                        }
                    })
                        .catch((error: unknown) => {
                        if (!disposed)
                            setStatus(`error: ${String(error)} (edits retained in memory; edit or retry save)`);
                    });
                    const capturedRevision = current.inspect().revision;
                };
                unsubscribe = current.subscribe(save);
                const retry = () => save();
                window.addEventListener(`save-${slot}`, retry);
                const beforeUnload = (event: BeforeUnloadEvent) => {
                    if (pending) {
                        event.preventDefault();
                        event.returnValue = '';
                    }
                };
                window.addEventListener('beforeunload', beforeUnload);
                setWorkspace(current);
                save();
                await lease;
                unsubscribe();
                window.removeEventListener(`save-${slot}`, retry);
                window.removeEventListener('beforeunload', beforeUnload);
                await queue;
            });
        };
        void run().catch((error: unknown) => {
            if (!disposed)
                setStatus(`error: ${String(error)}`);
        });
        return () => {
            disposed = true;
            unsubscribe?.();
            release?.();
        };
    }, [slot, attempt]);
    return (<>
      <footer className="workspace-statusbar">
        <output aria-label={tr('Autosave status')} title={tr('Autosave help')}>
          {status === 'saved'
            ? tr('Saved locally')
            : status === 'pending'
                ? tr('Saving locally')
                : status === 'loading'
                    ? tr('Loading workspace')
                    : status}
        </output>
        {workspace && status.startsWith('error:') && (<button onClick={() => window.dispatchEvent(new Event(`save-${slot}`))}>
            {tr('Retry save')}
          </button>)}
        {!workspace && status !== 'loading' && (<button onClick={() => setAttempt((value) => value + 1)}>{tr('Retry recovery')}</button>)}
        <div className="canvas-status" ref={setStatusHost}/>
      </footer>
      {workspace && children(workspace, statusHost)}
    </>);
}
