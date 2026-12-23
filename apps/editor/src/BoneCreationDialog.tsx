import { useId, useState } from 'react';
import { availableId, objectIds } from '../../../packages/edit/src/image-mesh';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { CreationProps } from './ObjectCreation';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
export type BonePlacement = {
    parentId: string | null;
    tail: readonly [
        number,
        number
    ];
};
export function openBoneDialog(placement?: BonePlacement) {
    window.dispatchEvent(new CustomEvent('editor-create-bone', { detail: placement }));
}
export function suggestedBoneId(doc: EditorDocument) {
    const ids = objectIds(doc);
    for (const id of ids)
        if (id.endsWith('.angle'))
            ids.add(id.slice(0, -6));
    return availableId(ids, 'Bone');
}
export function boneCommands(doc: EditorDocument, id: string, parentId: string | null, driver: string, tail?: BonePlacement['tail']) {
    const parent = doc.authoring?.bones.find((b) => b.id === parentId);
    const head = parent?.tail ?? (tail ? [tail[0], tail[1] - 0.25] : [0, 0]);
    const parameter = doc.parameters.find((p) => p.id === driver);
    const limit = parameter ? 90 : 180;
    const parameterId = driver || id + '.angle';
    return [
        ...(driver
            ? []
            : [
                {
                    type: 'parameter.put',
                    parameter: { id: parameterId, min: -180, max: 180, defaultValue: 0 },
                },
            ]),
        {
            type: 'bone.put',
            bone: {
                id,
                name: id,
                parentId,
                head,
                tail: tail ?? [head[0]! + 0.25, head[1]],
                direction: 1,
                minAngle: Math.min(-limit, parameter?.min ?? 0),
                maxAngle: Math.max(limit, parameter?.max ?? 0),
                parameterId,
                drawableIds: [],
            },
        },
    ];
}
export function BoneCreationDialog({ doc, request, kernel, interaction, close }: CreationProps) {
    const form = useId();
    const { state, session } = interaction;
    const bones = doc.authoring?.bones ?? [];
    const anchor = request.anchor ?? (state.selection.length === 1 ? state.selection[0] : undefined);
    const [name, setName] = useState(() => suggestedBoneId(doc));
    const [parent, setParent] = useState(() => request.placement
        ? (request.placement.parentId ?? '')
        : (bones.find((b) => b.id === anchor)?.id ?? ''));
    const [driver, setDriver] = useState('');
    const [error, setError] = useState('');
    const id = name.trim();
    const ids = objectIds(doc);
    const conflict = ids.has(id) || (!driver && ids.has(id + '.angle'));
    const disabled = state.locked || !id || conflict;
    return (<EditorDialog title={tr('New bone')} onCancel={close} cancelLabel={tr('Cancel')} confirm={{ form, label: tr('Create bone'), disabled }}>
      <form id={form} onChange={() => setError('')} onSubmit={(event) => {
            event.preventDefault();
            if (disabled)
                return;
            try {
                kernel.executeInput(state.documentRevision, boneCommands(doc, id, parent || null, driver, request.placement?.tail));
                session?.update(session.inspect().revision, {
                    selection: [id],
                    vertex: null,
                    topology: null,
                });
                close();
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        <label>
          {tr('Bone ID')}
          <input required value={name} aria-invalid={conflict} onFocus={(e) => e.target.select()} onChange={(e) => setName(e.target.value)}/>
        </label>
        <label>
          {tr('Parent bone')}
          <select aria-label={tr('Parent bone')} value={parent} onChange={(e) => setParent(e.target.value)}>
            <option value="">{tr('Root bone option')}</option>
            {bones.map((b) => (<option key={b.id} value={b.id}>
                {b.name && b.name !== b.id ? b.name + ' (' + b.id + ')' : b.id}
              </option>))}
          </select>
        </label>
        <label>
          {tr('Bone driver parameter')}
          <select aria-label={tr('Bone driver parameter')} value={driver} onChange={(e) => setDriver(e.target.value)}>
            <option value="">
              {tr('Create angle parameter')}
              {id ? ' (' + id + '.angle)' : ''}
            </option>
            {doc.parameters.map((p) => (<option key={p.id} value={p.id}>
                {p.name ?? p.id}
              </option>))}
          </select>
        </label>
        {conflict ? (<p role="alert">{tr('Enter a unique bone ID')}</p>) : (error && <p role="alert">{error}</p>)}
      </form>
    </EditorDialog>);
}
