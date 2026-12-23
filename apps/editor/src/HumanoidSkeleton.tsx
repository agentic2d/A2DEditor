import { useState } from 'react';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditCommand } from '../../../packages/edit/src/commands/types';
import { humanoidTemplate } from '../../../packages/edit/src/skeleton-template';
import { optionalSkeletonCommands } from '../../../packages/edit/src/skeleton-optional';
import type { useSession } from './useSession';
import { SkeletonFitPreview } from './SkeletonFitPreview';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
const roles = { tail: tr('Tail'), wing: tr('Wings') };
type Role = keyof typeof roles;
function unusedPrefix(prefixes: string[]) {
    if (!prefixes.includes('human.'))
        return 'human.';
    let n = 2;
    while (prefixes.includes('human' + n + '.'))
        n++;
    return 'human' + n + '.';
}
export function HumanoidSkeleton({ kernel, interaction, doc, }: {
    kernel: EditorKernel;
    interaction: ReturnType<typeof useSession>;
    doc: EditorDocument;
}) {
    const bones = doc.authoring?.bones ?? [];
    const ids = new Set(bones.map((b) => b.id));
    const prefixes = [
        ...new Set(bones.flatMap((b) => {
            const prefix = b.id.replace(/(?:upper|lower)_body$/, '');
            return prefix === b.id ? [] : [prefix];
        })),
    ];
    const { documentRevision: revision, locked } = interaction.state;
    const [choice, setChoice] = useState<string | null>(null);
    const [prefix, setPrefix] = useState(() => unusedPrefix(prefixes));
    const [extras, setExtras] = useState({ tail: false, wing: false });
    const [error, setError] = useState('');
    const [removal, setRemoval] = useState<{
        revision: number;
        commands: EditCommand[];
        role: Role;
    } | null>(null);
    const active = choice === '' ? undefined : (prefixes.find((p) => 'id:' + p === choice) ?? prefixes[0]);
    const creating = active === undefined;
    function run(commands: EditCommand[]) {
        if (commands.length)
            kernel.executeInput(revision, commands);
        setError('');
    }
    function create() {
        const commands = humanoidTemplate(prefix.trim(), extras.tail, extras.wing);
        if (commands.some((c) => (c.type === 'bone.put' && ids.has(c.bone.id)) ||
            (c.type === 'parameter.put' && doc.parameters.some((p) => p.id === c.parameter.id)) ||
            (c.type === 'chain.put' &&
                doc.authoring?.chains?.some((chain) => chain.id === c.chain.id)))) {
            setError(tr('Template prefix conflict'));
            return;
        }
        try {
            run(commands);
            setChoice('id:' + prefix.trim());
        }
        catch (e) {
            setError(String(e));
        }
    }
    function toggle(role: Role, enabled: boolean) {
        if (active === undefined) {
            setExtras({ ...extras, [role]: enabled });
            return;
        }
        try {
            const commands = optionalSkeletonCommands(doc, active, role, enabled);
            if (enabled)
                run(commands);
            else
                setRemoval({ revision, commands, role });
        }
        catch (e) {
            setError(e instanceof Error && e.message.startsWith('Optional chain is referenced')
                ? tr('Attachment in use')
                : String(e));
        }
    }
    return (<fieldset className="humanoid-skeleton" disabled={locked}>
      {prefixes.length > 0 && (<label className="inspector-row">
          <span>{tr('Humanoid target')}</span>
          <select value={creating ? '' : 'id:' + active} onChange={(e) => {
                setChoice(e.target.value);
                if (!e.target.value)
                    setPrefix(unusedPrefix(prefixes));
                setError('');
            }}>
            {prefixes.map((p) => (<option key={p} value={'id:' + p}>
                {p || tr('No template prefix')}
              </option>))}
            <option value="">{tr('Another humanoid')}</option>
          </select>
        </label>)}
      {creating && (<label className="inspector-row">
          <span>{tr('Template prefix')}</span>
          <input aria-label={tr('Humanoid prefix')} value={prefix} onChange={(e) => {
                setPrefix(e.target.value);
                setError('');
            }}/>
        </label>)}
      <div className="skeleton-extras">
        {(['tail', 'wing'] as const).map((role) => {
            const members = role === 'tail'
                ? ['tail_1', 'tail_2']
                : ['left_wing_1', 'left_wing_2', 'right_wing_1', 'right_wing_2'];
            const present = !creating && members.some((id) => ids.has(active + id));
            return (<label key={role}>
              <input type="checkbox" checked={creating ? extras[role] : present} disabled={!creating &&
                    !present &&
                    !ids.has(active + (role === 'tail' ? 'lower_body' : 'upper_body'))} onChange={(e) => toggle(role, e.target.checked)}/>
              {roles[role]}
            </label>);
        })}
      </div>
      {creating ? (<>
          <button onClick={create}>{tr('Create humanoid template')}</button>
          <SkeletonFitPreview kernel={kernel} interaction={interaction} prefix={prefix.trim()}/>
        </>) : (<p>{tr('Attachment guidance')}</p>)}
      {error && <p role="alert">{error}</p>}
      {removal?.revision === revision && (<EditorDialog title={tr('Remove attachment')} cancelLabel={tr('Cancel')} onCancel={() => setRemoval(null)} confirm={{
                label: tr('Remove attachment'),
                disabled: locked,
                action: () => {
                    setRemoval(null);
                    try {
                        run(removal.commands);
                    }
                    catch (e) {
                        setError(String(e));
                    }
                },
            }}>
          <p>
            {tr('Confirm attachment removal', {
                name: active || tr('No template prefix'),
                role: roles[removal.role],
                count: removal.commands.length,
            })}
          </p>
        </EditorDialog>)}
    </fieldset>);
}
