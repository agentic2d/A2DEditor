import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { tr } from './i18n';
const limbs = new Map([
    ['left arm', tr('Left arm chain')],
    ['right arm', tr('Right arm chain')],
    ['left leg', tr('Left leg chain')],
    ['right leg', tr('Right leg chain')],
]);
export function currentBoneChain(doc: EditorDocument, id: string) {
    const chains = doc.authoring?.chains ?? [];
    return chains.find((c) => c.id === id) ?? (chains.length === 1 ? chains[0] : undefined);
}
export function BoneChainPicker({ doc, interaction, label, }: {
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    label: string;
}) {
    const chains = doc.authoring?.chains ?? [];
    const current = currentBoneChain(doc, interaction.chainId);
    const labels = chains.map((c) => c.name && c.id.endsWith(c.name.replace(' ', '_') + '_chain')
        ? (limbs.get(c.name) ?? c.name)
        : c.name || c.id);
    const names = new Set<string>();
    const duplicates = new Set<string>();
    for (const label of labels) {
        if (names.has(label))
            duplicates.add(label);
        names.add(label);
    }
    return (<select disabled={!chains.length} aria-label={label} value={current?.id ?? ''} onChange={(e) => interaction.setChainId(e.target.value)}>
      {!current && (<option value="" disabled>
          {tr('Choose a chain')}
        </option>)}
      {chains.map((c, i) => (<option key={c.id} value={c.id} title={c.id}>
          {duplicates.has(labels[i]!) ? `${labels[i]} (${c.id})` : labels[i]}
        </option>))}
    </select>);
}
