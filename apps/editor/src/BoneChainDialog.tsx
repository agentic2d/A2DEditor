import { useId, useMemo, useState } from 'react';
import type { Bone } from '../../../packages/model/src/authoring';
import type { EditorDocument } from '../../../packages/model/src/document';
import { reservedSkeletonIds, type BoneChain } from '../../../packages/model/src/skeleton';
import type { boneChainOptions } from '../../../packages/edit/src/bone-chain-options';
import { EditorDialog } from './EditorDialog';
import { tr } from './i18n';
const limbs = new Map([
    ['left_arm', tr('Left upper arm')],
    ['left_elbow', tr('Left forearm')],
    ['left_wrist', tr('Left hand')],
    ['right_arm', tr('Right upper arm')],
    ['right_elbow', tr('Right forearm')],
    ['right_wrist', tr('Right hand')],
    ['left_leg', tr('Left thigh')],
    ['left_knee', tr('Left shin')],
    ['left_ankle', tr('Left foot')],
    ['right_leg', tr('Right thigh')],
    ['right_knee', tr('Right shin')],
    ['right_ankle', tr('Right foot')],
]);
function displayName(bone: Bone) {
    return (bone.role && bone.id.endsWith(bone.name) && limbs.get(bone.name)) || bone.name || bone.id;
}
function boneLabel(bone: Bone) {
    const name = displayName(bone);
    return name !== bone.id ? `${name} (${bone.id})` : bone.id;
}
export function ChainPath({ bones, ids }: {
    bones: readonly Bone[];
    ids: readonly string[];
}) {
    const names = new Map(bones.map((b) => [b.id, b]));
    return (<ol className="bone-chain-path" aria-label={tr('Chain path')}>
      {ids.map((id, i) => {
            const bone = names.get(id);
            return (<li key={id}>
            <span aria-hidden="true">{i + 1}</span>
            <b title={bone ? boneLabel(bone) : id}>{bone ? displayName(bone) : id}</b>
            <small>
              {i === 0 ? tr('First bone') : i === ids.length - 1 ? tr('Last bone') : ''}
            </small>
          </li>);
        })}
    </ol>);
}
function nextChainId(ids: Set<string>) {
    let n = 1;
    while (ids.has('chain-' + n))
        n++;
    return 'chain-' + n;
}
export function BoneChainDialog({ doc, options, original, selected, disabled, onCancel, onSave, }: {
    doc: EditorDocument;
    options: ReturnType<typeof boneChainOptions>;
    original?: BoneChain;
    selected: readonly string[];
    disabled: boolean;
    onCancel: () => void;
    onSave: (chain: BoneChain) => void;
}) {
    const formId = useId();
    const bones = doc.authoring?.bones ?? [];
    const reserved = useMemo(() => {
        const ids = reservedSkeletonIds(doc);
        for (const c of doc.authoring?.chains ?? [])
            ids.add(c.id);
        for (const pose of doc.authoring?.poses ?? [])
            ids.add(pose.id);
        return ids;
    }, [doc]);
    const starts = selected.length === 1 ? [...options].filter(([, tips]) => tips.has(selected[0]!)) : [];
    const first = original?.boneIds[0] ??
        selected.find((id) => options.has(id)) ??
        (starts.length === 1 ? starts[0]![0] : '');
    const [start, setStart] = useState(first);
    const ends = options.get(start);
    const [end, setEnd] = useState(original?.boneIds.at(-1) ?? [...selected].reverse().find((id) => ends?.has(id)) ?? '');
    const path = ends?.get(end);
    const [id, setId] = useState(() => original?.id ?? nextChainId(reserved));
    const [name, setName] = useState(original?.name ?? '');
    const [bend, setBend] = useState<1 | -1>(original?.bend ?? 1);
    const [error, setError] = useState('');
    const duplicate = !original && reserved.has(id.trim());
    const valid = !!path && !!id.trim() && !duplicate && !disabled;
    const fallback = path
        ? [start, end].map((id) => bones.find((b) => b.id === id)?.name || id).join(' → ')
        : tr('Chain name example');
    const choice = (bone: Bone) => (<option key={bone.id} value={bone.id}>
      {boneLabel(bone)}
    </option>);
    return (<EditorDialog title={tr(original ? 'Edit bone chain' : 'New bone chain')} cancelLabel={tr('Cancel')} onCancel={onCancel} confirm={{ label: tr('Save bone chain'), disabled: !valid, form: formId }}>
      <form id={formId} className="bone-chain-form" onChange={() => setError('')} onSubmit={(e) => {
            e.preventDefault();
            if (!valid || !path)
                return;
            try {
                onSave({
                    id: original?.id ?? id.trim(),
                    name: name.trim() || fallback || id.trim(),
                    boneIds: path,
                    bend,
                });
            }
            catch (e) {
                setError(e instanceof Error ? e.message : String(e));
            }
        }}>
        <p>{tr('Chain endpoint instructions')}</p>
        <div className="chain-fields">
          <label>
            {tr('Chain name')}
            <input aria-label={tr('Chain name')} placeholder={fallback} value={name} onChange={(e) => setName(e.target.value)}/>
          </label>
          <label>
            {tr('Chain ID')}
            <input aria-label={tr('Chain ID')} value={id} readOnly={!!original} maxLength={240} onChange={(e) => setId(e.target.value)}/>
          </label>
        </div>
        {duplicate && <p role="alert">{tr('Duplicate chain ID')}</p>}
        <div className="chain-fields">
          <label>
            {tr('Chain start')}
            <select aria-label={tr('Chain start')} value={start} onChange={(e) => {
            setStart(e.target.value);
            setEnd('');
        }}>
              <option value="">{tr('Choose start bone')}</option>
              {bones.filter((b) => options.has(b.id)).map(choice)}
            </select>
          </label>
          <label>
            {tr('Chain end')}
            <select aria-label={tr('Chain end')} disabled={!start} value={end} onChange={(e) => setEnd(e.target.value)}>
              <option value="">{tr('Choose end bone')}</option>
              {bones.filter((b) => ends?.has(b.id)).map(choice)}
            </select>
          </label>
        </div>
        <div className="chain-route" aria-live="polite">
          {path ? <ChainPath bones={bones} ids={path}/> : <p>{tr('Chain connection rules')}</p>}
        </div>
        <label>
          {tr('Chain bend')}
          <select aria-label={tr('Chain bend')} value={bend} onChange={(e) => setBend(Number(e.target.value) as 1 | -1)}>
            <option value="1">{tr('Positive')}</option>
            <option value="-1">{tr('Negative')}</option>
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
      </form>
    </EditorDialog>);
}
