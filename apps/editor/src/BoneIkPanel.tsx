import { useId, useState } from 'react';
import type { Bone, BoneIkSettings } from '../../../packages/model/src/authoring';
import { EditorDialog } from './EditorDialog';
import type { InspectorContext } from './InspectorFields';
import { tr } from './i18n';
const defaults: BoneIkSettings = {
    chainLength: 3,
    iterations: 32,
    tolerance: 0.001,
    bendDirection: 0,
};
export function BoneIkPanel({ bone, context }: {
    bone: Bone;
    context: InspectorContext;
}) {
    const { locked, kernel, revision, run } = context;
    const [mode, setMode] = useState<'settings' | 'target' | 'release' | null>(null);
    const form = useId();
    const ik = bone.ik ?? defaults;
    const target = bone.ikTarget;
    const close = () => setMode(null);
    const save = (next: Bone) => run(() => {
        kernel.executeInput(revision, [{ type: 'bone.put', bone: next }]);
        close();
    });
    return (<div className="bone-ik-settings">
      <div>
        <span>
          {bone.ik
            ? tr('Bone IK summary', { length: ik.chainLength, count: ik.iterations })
            : tr('Use chain IK settings')}
        </span>
        <button disabled={locked} onClick={() => setMode('settings')} title={tr('Edit IK settings')} aria-label={tr('Edit IK settings')}>
          ✎ {tr('Edit')}
        </button>
      </div>
      <div>
        <span>{tr('Set fixed target')}</span>
        <button disabled={locked} onClick={() => setMode('target')} aria-label={tr(target ? 'Edit fixed target' : 'Set fixed target')}>
          {tr(target ? 'Edit' : 'Pin target')}
        </button>
        {target && (<button disabled={locked} onClick={() => setMode('release')} aria-label={tr('Remove fixed target')}>
            {tr('Release target')}
          </button>)}
      </div>
      {target && (<>
          <p>
            {tr(target.enabled ? 'Target enabled' : 'Target paused')} · X{' '}
            {Number(target.x.toFixed(4))} · Y {Number(target.y.toFixed(4))}
          </p>
          <button disabled={locked} onClick={() => run(() => kernel.executeInput(revision, [{ type: 'skeleton.targets.solve' }]))}>
            {tr('Solve fixed targets')}
          </button>
        </>)}
      {(mode === 'settings' || mode === 'target') && (<EditorDialog title={tr(mode === 'settings'
                ? 'Edit IK settings'
                : target
                    ? 'Edit fixed target'
                    : 'Set fixed target')} cancelLabel={tr('Cancel')} onCancel={close} confirm={{
                label: tr(mode === 'settings' ? 'Save IK settings' : 'Save fixed target'),
                form,
                disabled: locked,
            }}>
          <form id={form} className="bone-ik-form" onSubmit={(e) => {
                e.preventDefault();
                if (locked)
                    return;
                const values = new FormData(e.currentTarget);
                if (mode === 'settings')
                    save({
                        ...bone,
                        ik: {
                            chainLength: Number(values.get('chainLength')),
                            iterations: Number(values.get('iterations')),
                            tolerance: Number(values.get('tolerance')),
                            bendDirection: Number(values.get('bendDirection')) as BoneIkSettings['bendDirection'],
                        },
                    });
                else
                    save({
                        ...bone,
                        ikTarget: {
                            x: Number(values.get('x')),
                            y: Number(values.get('y')),
                            enabled: values.has('enabled'),
                        },
                    });
            }}>
            {mode === 'settings' ? (<>
                <p>{tr('IK settings help')}</p>
                <label>
                  {tr('IK chain length')}
                  <input name="chainLength" type="number" min={1} max={32} required defaultValue={ik.chainLength}/>
                </label>
                <label>
                  {tr('IK iterations')}
                  <input name="iterations" type="number" min={1} max={256} required defaultValue={ik.iterations}/>
                </label>
                <label>
                  {tr('IK tolerance')}
                  <input name="tolerance" type="number" min={1e-8} max={1} step="any" required defaultValue={ik.tolerance}/>
                </label>
                <label>
                  {tr('IK bend')}
                  <select name="bendDirection" defaultValue={ik.bendDirection}>
                    <option value="0">{tr('Use chain bend')}</option>
                    <option value="1">{tr('Positive')}</option>
                    <option value="-1">{tr('Negative')}</option>
                  </select>
                </label>
              </>) : (<>
                <p>{tr('Fixed target help')}</p>
                {(['x', 'y'] as const).map((axis, index) => (<label key={axis}>
                    {tr('Fixed target axis', { axis: axis.toUpperCase() })}
                    <input name={axis} type="number" step="any" required defaultValue={target?.[axis] ?? bone.tail[index]}/>
                  </label>))}
                <label>
                  {tr('Enable fixed target')}
                  <input name="enabled" type="checkbox" defaultChecked={target?.enabled ?? true}/>
                </label>
              </>)}
          </form>
        </EditorDialog>)}
      {mode === 'release' && (<EditorDialog title={tr('Remove fixed target')} cancelLabel={tr('Cancel')} onCancel={close} confirm={{
                label: tr('Release target'),
                disabled: locked,
                action: () => {
                    const next = { ...bone };
                    delete next.ikTarget;
                    save(next);
                },
            }}>
          <p>{tr('Confirm releasing target', { name: bone.name || bone.id })}</p>
        </EditorDialog>)}
    </div>);
}
