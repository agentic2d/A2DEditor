import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import { prepareBoneBinding, type BoneBindingEdit } from '../../../packages/edit/src/bone-binding';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
export function useBoneBinding(kernel: EditorKernel, revision: number, locked: boolean) {
    type Pending = ReturnType<typeof prepareBoneBinding> & {
        revision: number;
        remove: boolean;
    };
    const [intent, setPending] = useState<Pending | null>(null);
    const pending = intent?.revision === revision ? intent : null;
    const [error, setError] = useState('');
    function commit(change: Pending) {
        setPending(null);
        if (locked)
            return;
        try {
            kernel.commitPrepared(change.revision, change.document, change.remove ? 'Unbind meshes' : 'Bind meshes to bone');
        }
        catch (e) {
            setError(String(e));
        }
    }
    function apply(request: BoneBindingEdit) {
        if (locked)
            return;
        setError('');
        try {
            const snapshot = kernel.inspect();
            if (snapshot.revision !== revision)
                throw new Error('Stale bone selection');
            const result = prepareBoneBinding(snapshot.document, request);
            if (result.document === snapshot.document)
                return;
            const change = { ...result, revision, remove: request.boneId === null };
            if (change.affected.length)
                setPending(change);
            else
                commit(change);
        }
        catch (e) {
            setError(String(e));
        }
    }
    const dialog = (<>
      {error && <p role="alert">{error}</p>}
      {pending && (<EditorDialog title={tr(pending.remove ? 'Remove bone bindings' : 'Replace bone bindings')} cancelLabel={tr('Cancel')} onCancel={() => setPending(null)} confirm={{
                disabled: locked,
                label: tr(pending.remove ? 'Batch unbind' : 'Bind to selected bone'),
                action: () => commit(pending),
            }}>
          <p>
            {tr(pending.remove ? 'Remove bone bindings warning' : 'Replace bone bindings warning')}
          </p>
          <ul>
            {pending.affected.map((id) => (<li key={id}>{id}</li>))}
          </ul>
        </EditorDialog>)}
    </>);
    return { apply, dialog };
}
