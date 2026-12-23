import { withoutBone } from '../../../packages/edit/src/without-bone';
import { BoneIkPanel } from './BoneIkPanel';
import { BoneChainPanel } from './BoneChainPanel';
import { useMemo, useState, type Ref } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import { objectProperties } from '../../../packages/edit/src/object-properties';
import { editNativeStructure } from '../../../packages/edit/src/native-structure';
import { evaluateDocument } from '../../../packages/eval/src/document';
import { EditorDialog } from './EditorDialog';
import { deformerLabels, tr } from './i18n';
import { commonFields, InspectorField, type Field, type InspectorContext } from './InspectorFields';
import { InspectorRelations, MaskSources } from './InspectorRelations';
import { RememberedGroup } from './RememberedGroup';
import { NativeFormFields } from './NativeFormFields';
import { RigDetails } from './RigDetails';
import { SkeletonPanel } from './SkeletonPanel';
import { SkeletonUtilities } from './SkeletonUtilities';
import type { useSession } from './useSession';
import './object-inspector.css';
const types: Record<string, string> = {
    mesh: tr('Mesh'),
    part: tr('Part'),
    source: tr('Source layer'),
    bone: tr('Bone'),
    physics: tr('Physics'),
    ...deformerLabels,
};
type Props = {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    inspector: Ref<HTMLElement>;
};
function SelectionProperties(props: Props) {
    const { kernel, document: doc, interaction, inspector } = props;
    const { state } = interaction;
    const ids = state.selection;
    const records = ids.map((id) => objectProperties(doc, id));
    const selected = records.length === 1 ? records[0] : undefined;
    const id = selected ? ids[0] : undefined;
    const native = String(selected?.type).startsWith('native-');
    const mesh = selected?.type === 'mesh';
    const bone = selected?.type === 'bone' && doc.authoring?.bones.find((b) => b.id === id);
    const [error, setError] = useState('');
    const [deletion, setDeletion] = useState<{
        selection: readonly string[];
        revision: number;
    } | null>(null);
    const run = (action: () => void) => {
        try {
            action();
            setError('');
        }
        catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };
    const context: InspectorContext = {
        kernel,
        records,
        ids,
        revision: state.documentRevision,
        locked: state.locked,
        setError,
        run,
    };
    const canDelete = native || !!bone || records.every((r) => ['mesh', 'rotation', 'part'].includes(String(r.type)));
    const general = commonFields(context, [
        'name',
        'enabled',
        'visible',
        'opacity',
        'drawOrder',
        'skinMode',
    ]);
    const appearance = commonFields(context, ['blend', 'multiply', 'screen', 'culling', 'invert']);
    const transform = commonFields(context, [
        'ox',
        'oy',
        'angleDegrees',
        'scale',
        'flipX',
        'flipY',
        'baseAngle',
        'bilinear',
        'left',
        'top',
        'right',
        'bottom',
        'headX',
        'headY',
        'tailX',
        'tailY',
        'direction',
        'minAngle',
        'maxAngle',
    ]);
    const info = commonFields(context, [
        'textureId',
        'vertices',
        'parameterId',
        'drawableCount',
        'cols',
        'rows',
        'meshCount',
        'formCount',
        'inputs',
        'outputs',
        'segments',
        'fps',
    ]);
    const fields = (list: Field[]) => list.map((field) => (<InspectorField key={state.documentRevision + ':' + field} field={field} context={context}/>));
    const vertex = mesh && state.vertex?.meshId === id ? state.vertex : null;
    const pose = vertex ? JSON.stringify(state.parameters) : null;
    const positions = useMemo(() => pose
        ? evaluateDocument(doc, state.parameters).find((m) => m.id === id)?.positions
        : undefined, [doc, id, pose]);
    const topology = mesh && state.topology?.meshId === id ? state.topology : null;
    const tools = { kernel, document: doc, interaction };
    return (<section ref={inspector} tabIndex={-1} className="object-inspector" aria-label={tr('Object properties')}>
      {!records.length ? (<div className="inspector-empty">
          <strong>{tr('No object selected')}</strong>
          <p>{tr('Pick an object')}</p>
        </div>) : (<>
          <div className="object-inspector-context">
            <strong>
              {selected ? id : tr('Multiple selected objects', { count: records.length })}
            </strong>
            {selected && (<span className="object-type-badge">
                {types[String(selected.type)] ?? tr('Object')}
              </span>)}
          </div>
          {selected?.editing && selected.type !== 'physics' && <p>{tr('Read-only source')}</p>}
          {vertex && (<div className="inspector-row">
              <span>{tr('Selected vertex', { index: vertex.index })}</span>
              {positions && (<span aria-label={tr('Vertex position')}>
                  X {positions[vertex.index * 2]?.toFixed(3)} · Y{' '}
                  {positions[vertex.index * 2 + 1]?.toFixed(3)}
                </span>)}
            </div>)}
          {!!topology?.elements.length && (<p>{tr('Selected mesh elements', { count: topology.elements.length })}</p>)}
          {error && <p role="alert">{error}</p>}
          {id && <InspectorRelations doc={doc} context={context} id={id}/>}
          {fields(general)}
          {records.length > 1 && !general.length && !appearance.length && !transform.length && (<p>{tr('No common fields')}</p>)}
          {!!appearance.length && (<RememberedGroup id="appearance" title={tr('Appearance')}>
              {fields(appearance.filter((f) => f !== 'invert'))}
              {mesh && id && doc.meshes.length > 1 && (<MaskSources doc={doc} context={context} id={id}/>)}
              {fields(appearance.filter((f) => f === 'invert'))}
            </RememberedGroup>)}
          {!!transform.length && (<RememberedGroup id="transforms" title={tr('Transform')}>
              {fields(transform)}
            </RememberedGroup>)}
          {bone && (<RememberedGroup id="bone-ik" title={tr('Bone IK settings')} defaultOpen={false}>
              <BoneIkPanel key={state.documentRevision} bone={bone} context={context}/>
            </RememberedGroup>)}
          {native && (<RememberedGroup id="forms" title={tr('Keyform properties')}>
              <NativeFormFields key={id} {...tools}/>
            </RememberedGroup>)}
          {!!info.length && (<RememberedGroup id="info" title={tr('Object information')} defaultOpen={false}>
              {fields(info)}
            </RememberedGroup>)}
          {(native || selected?.type === 'physics') && (<RememberedGroup id="data" title={tr('Advanced data')} defaultOpen={false}>
              <RigDetails key={id} {...tools}/>
            </RememberedGroup>)}
          {canDelete && (<button className="inspector-delete" disabled={state.locked} onClick={() => setDeletion({ selection: ids, revision: state.documentRevision })}>
              {native ? tr('Delete native deformer') : tr('Delete selected objects')}
            </button>)}
          {deletion && (<EditorDialog title={tr('Delete selected objects?')} cancelLabel={tr('Cancel')} onCancel={() => setDeletion(null)} confirm={{
                    label: tr('Delete'),
                    disabled: state.locked,
                    action: () => {
                        setDeletion(null);
                        run(() => {
                            if (native)
                                editNativeStructure(kernel, deletion.revision, {
                                    mode: 'remove',
                                    id: deletion.selection[0]!,
                                });
                            else if (bone)
                                kernel.commitPrepared(deletion.revision, withoutBone(doc, bone.id), 'Delete bone');
                            else
                                kernel.executeInput(deletion.revision, records.map((r) => r.type === 'part'
                                    ? { type: 'part.remove', partId: r.id }
                                    : { type: 'node.remove', nodeId: r.id }));
                        });
                    },
                }}>
              <p>{tr('Delete {count} selected objects?', { count: deletion.selection.length })}</p>
              <p>{deletion.selection.join('、')}</p>
              {bone && (<p className="warning">
                  {tr(bone.parentId ? 'Delete child bone effects' : 'Delete root bone effects')}{' '}
                  {tr('Delete bone references')}
                </p>)}
            </EditorDialog>)}
        </>)}
    </section>);
}
export function ObjectInspector(props: Props) {
    const { document: doc, kernel, interaction } = props;
    const ids = interaction.state.selection;
    const selectionKey = JSON.stringify(ids);
    const mesh = ids.length === 1 && doc.meshes.some((m) => m.id === ids[0]);
    const bone = ids.length === 1 && doc.authoring?.bones.some((b) => b.id === ids[0]);
    const hasBones = !!doc.authoring?.bones.length;
    const showSkeleton = interaction.state.tool === 'skeleton-ik' ||
        !ids.length ||
        doc.authoring?.nativeCascade?.deformers.some((n) => ids.includes(n.id)) ||
        doc.meshes.some((m) => ids.includes(m.id)) ||
        doc.authoring?.bones.some((b) => ids.includes(b.id));
    const tools = { kernel, document: doc, interaction };
    return (<div className="object-panels inspector-panel">
      <SelectionProperties key={selectionKey} {...props}/>
      {showSkeleton && (<RememberedGroup id="bone-chains" title={tr('Bone chains')} defaultOpen={false}>
          <BoneChainPanel {...tools}/>
        </RememberedGroup>)}
      {showSkeleton && (<RememberedGroup id="skeleton" title={tr('Skeleton binding and weights')} defaultOpen={false}>
          <SkeletonPanel key={selectionKey} {...tools}/>
        </RememberedGroup>)}
      {(mesh || bone || !ids.length) &&
            (hasBones ||
                !!doc.authoring?.poses?.length ||
                (mesh &&
                    !!doc.authoring &&
                    doc.meshes.some((m) => m.id === ids[0] && m.forms.length === 1 && !m.grid.axes.length))) && (<RememberedGroup id="poses" title={tr('Pose and weight advanced tools')} defaultOpen={false}>
            <SkeletonUtilities {...tools}/>
          </RememberedGroup>)}
    </div>);
}
