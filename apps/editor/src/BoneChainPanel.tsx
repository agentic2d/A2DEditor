import { openBoneDialog } from './BoneCreationDialog';
import { useMemo, useState } from 'react';
import type { SkeletonCommand } from '../../../packages/edit/src/skeleton';
import { BoneChainPicker, currentBoneChain } from './BoneChainPicker';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { BoneChain } from '../../../packages/model/src/skeleton';
import { boneChainOptions } from '../../../packages/edit/src/bone-chain-options';
import { selectCanvasTool } from './canvas-tools';
import { BoneChainDialog, ChainPath } from './BoneChainDialog';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
import type { useSession } from './useSession';
import './bone-chain.css';
type Interaction = ReturnType<typeof useSession>;
type Binding = Extract<SkeletonCommand, {
    type: 'skin.auto';
}>;
type Pending = {
    revision: number;
} & ({
    kind: 'create';
} | {
    kind: 'edit' | 'delete';
    chain: BoneChain;
} | {
    kind: 'rebind';
    command: Binding;
    rigid: boolean;
});
export function BoneChainPanel({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: Interaction;
}) {
    const { state, session, chainId, setChainId } = interaction;
    const { locked, selection, documentRevision: revision } = state;
    const bones = doc.authoring?.bones ?? [];
    const options = useMemo(() => boneChainOptions(bones), [bones]);
    const canCreate = options.size > 0;
    const current = currentBoneChain(doc, chainId);
    const [intent, setPending] = useState<Pending | null>(null);
    const pending = intent?.revision === revision ? intent : null;
    const [width, setWidth] = useState('0.2');
    const [error, setError] = useState('');
    const mesh = selection.length === 1 ? doc.meshes.find((m) => m.id === selection[0]) : undefined;
    const rigid = !!mesh && bones.some((b) => b.drawableIds.includes(mesh.id));
    const hasBinding = rigid || doc.authoring?.skins?.some((s) => s.meshId === mesh?.id);
    const clear = () => {
        setPending(null);
        setError('');
    };
    const validWidth = Number(width) > 0 && Number(width) <= 2;
    function apply(command: SkeletonCommand) {
        try {
            kernel.executeInput(pending?.revision ?? revision, [command]);
            clear();
        }
        catch (e) {
            setPending(null);
            setError(e instanceof Error ? e.message : String(e));
        }
    }
    const autoBind = () => {
        if (!mesh || !current || locked || !validWidth)
            return;
        const command: Binding = {
            type: 'skin.auto',
            meshId: mesh.id,
            chainId: current.id,
            blendWidth: Number(width),
        };
        if (hasBinding)
            setPending({ kind: 'rebind', command, revision, rigid });
        else
            apply(command);
    };
    const create = () => setPending({ kind: 'create', revision });
    return (<section className="bone-chains" aria-label={tr('Bone chains')}>
      {doc.authoring?.chains?.length ? (<div className="chain-toolbar">
          <BoneChainPicker doc={doc} interaction={interaction} label={tr('Select bone chain')}/>
          <button aria-label={tr('New bone chain')} title={tr('New bone chain')} disabled={locked || !canCreate} onClick={create}>
            ＋
          </button>
          <button aria-label={tr('Edit bone chain')} title={tr('Edit bone chain')} disabled={locked || !current} onClick={() => current && setPending({ kind: 'edit', revision, chain: current })}>
            ✎
          </button>
          <button aria-label={tr('Delete bone chain')} title={tr('Delete bone chain')} disabled={locked || !current} onClick={() => current && setPending({ kind: 'delete', revision, chain: current })}>
            🗑︎
          </button>
        </div>) : canCreate ? (<>
          <p>{tr('Create chain guidance')}</p>
          <button disabled={locked} className="chain-create" onClick={create}>
            ＋ {tr('New bone chain')}
          </button>
        </>) : (<>
          <p>{tr(bones.length < 2 ? 'Create bones first' : 'No connected bones')}</p>
          <button onClick={() => openBoneDialog()}>{tr('Go to bone creation')}</button>
        </>)}
      {!current && !!doc.authoring?.chains?.length && <p>{tr('Select chain guidance')}</p>}
      {current && (<>
          <ChainPath bones={bones} ids={current.boneIds}/>
          <div className="chain-tools">
            <button disabled={locked} title={tr('Select chain bones')} onClick={() => session?.update(session.inspect().revision, {
                selection: current.boneIds,
                vertex: null,
                topology: null,
            })}>
              ◎ {tr('Select chain bones')}
            </button>
            <button disabled={locked} onClick={() => {
                selectCanvasTool(interaction, 'skeleton-ik');
                window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'editor' }));
            }}>
              {tr('Use canvas IK')}
            </button>
          </div>
          {mesh ? (<div className="chain-binding">
              <p>{tr('Chain mesh target', { name: mesh.id })}</p>
              {mesh.parentId !== null ? (<p>{tr('Chain mesh parent hint')}</p>) : (<>
                  <label className="inspector-row">
                    <span>{tr('Blend width')}</span>
                    <input disabled={locked} aria-label={tr('Chain blend width')} type="number" min="0" max="2" step="0.01" value={width} onChange={(e) => setWidth(e.target.value)}/>
                  </label>
                  {!validWidth && <p role="alert">{tr('Chain width limit')}</p>}
                  <button disabled={locked || !validWidth} onClick={autoBind}>
                    {tr(hasBinding ? 'Rebind mesh' : 'Auto bind mesh')}
                  </button>
                </>)}
            </div>) : (<p>{tr('Chain select mesh hint')}</p>)}
        </>)}
      {error && <p role="alert">{error}</p>}
      {pending && (pending.kind === 'edit' || pending.kind === 'create') && (<BoneChainDialog doc={doc} options={options} original={pending.kind === 'edit' ? pending.chain : undefined} selected={selection} disabled={locked} onCancel={clear} onSave={(chain) => {
                kernel.executeInput(pending.revision, [{ type: 'chain.put', chain }]);
                setChainId(chain.id);
                clear();
            }}/>)}
      {pending?.kind === 'delete' && (<EditorDialog title={tr('Delete bone chain')} cancelLabel={tr('Cancel')} onCancel={clear} confirm={{
                label: tr('Delete'),
                disabled: locked,
                action: () => apply({ type: 'chain.remove', chainId: pending.chain.id }),
            }}>
          <p>{tr('Confirm chain deletion', { name: pending.chain.name || pending.chain.id })}</p>
        </EditorDialog>)}
      {pending?.kind === 'rebind' && (<EditorDialog title={tr('Rebind mesh')} cancelLabel={tr('Cancel')} onCancel={clear} confirm={{
                label: tr('Rebind mesh'),
                disabled: locked,
                action: () => apply(pending.command),
            }}>
          <p>
            {tr(pending.rigid ? 'Confirm replacing rigid binding' : 'Confirm replacing weights', {
                name: pending.command.meshId,
            })}
          </p>
        </EditorDialog>)}
    </section>);
}
