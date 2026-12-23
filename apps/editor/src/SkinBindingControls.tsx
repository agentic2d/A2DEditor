import { useState } from 'react';
import type { Bone } from '../../../packages/model/src/authoring';
import type { SkinBinding } from '../../../packages/model/src/skeleton';
import type { EditorDocument } from '../../../packages/model/src/document';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
export function SkinBindingControls({ mesh, bones, skin, locked, run, }: {
    mesh: EditorDocument['meshes'][number];
    bones: readonly Bone[];
    skin?: SkinBinding;
    locked: boolean;
    run: (commands: unknown[]) => void;
}) {
    const [initial, setInitial] = useState('');
    const [mode, setMode] = useState<'linear' | 'joint-angle'>('linear');
    const [confirm, setConfirm] = useState<'replace' | 'remove' | null>(null);
    const id = bones.length === 1 ? bones[0]!.id : initial;
    const picker = (<label className="inspector-row">
      <span>{tr('Initial bone')}</span>
      <select value={id} onChange={(e) => setInitial(e.target.value)}>
        <option value="" disabled>
          {tr('Choose a bone')}
        </option>
        {bones.map((b) => (<option key={b.id} value={b.id}>
            {b.name && b.name !== b.id ? `${b.name} (${b.id})` : b.id}
          </option>))}
      </select>
    </label>);
    function initialize() {
        if (!id || locked)
            return;
        run([
            {
                type: 'skin.put',
                skin: {
                    meshId: mesh.id,
                    mode: skin?.mode ?? mode,
                    vertices: Array.from({ length: mesh.forms[0]!.length / 2 }, () => [
                        { boneId: id, weight: 1 },
                    ]),
                },
            },
        ]);
    }
    if (!skin) {
        if (bones.some((b) => b.drawableIds.includes(mesh.id)))
            return <p>{tr('Rigid binding guidance')}</p>;
        return (<>
        {picker}
        <label className="inspector-row">
          <span>{tr('Inspector skinMode')}</span>
          <select value={mode} onChange={(e) => setMode(e.target.value === 'linear' ? 'linear' : 'joint-angle')}>
            <option value="linear">{tr('Linear')}</option>
            <option value="joint-angle">{tr('Joint angle')}</option>
          </select>
        </label>
        <button disabled={!id} onClick={initialize}>
          {tr('Initialize whole-mesh single-bone weights')}
        </button>
      </>);
    }
    const remove = confirm === 'remove';
    return (<div className="chain-tools">
      <button onClick={() => setConfirm('replace')}>{tr('Reset skin weights')}</button>
      <button onClick={() => setConfirm('remove')}>{tr('Remove skin')}</button>
      {confirm && (<EditorDialog title={tr(remove ? 'Remove skin' : 'Reset skin weights')} cancelLabel={tr('Cancel')} onCancel={() => setConfirm(null)} confirm={{
                label: tr(remove ? 'Remove skin' : 'Reset skin weights'),
                disabled: locked || (!remove && !id),
                action: () => {
                    setConfirm(null);
                    if (remove)
                        run([{ type: 'skin.remove', meshId: mesh.id }]);
                    else
                        initialize();
                },
            }}>
          <p>
            {tr(remove ? 'Confirm removing weights' : 'Confirm replacing weights', {
                name: mesh.id,
            })}
          </p>
          {!remove && picker}
        </EditorDialog>)}
    </div>);
}
