import type { EditorDocument } from '../../../packages/model/src/document';
import { tr } from './i18n';
export function ParentPicker({ doc, value, onChange, part = false, creation = false, insertion, }: {
    doc: EditorDocument;
    value: string;
    onChange: (id: string) => void;
    part?: boolean;
    creation?: boolean;
    insertion?: {
        id: string;
        above: boolean;
        setAbove: (above: boolean) => void;
    };
}) {
    const options = part ? doc.authoring?.parts : doc.authoring?.nativeCascade?.deformers;
    let above = 'insert-parent';
    while (insertion && options?.some((node) => node.id === above))
        above += '-';
    return (<label>
      {tr(insertion ? 'Deformer insertion' : part ? 'Parent part' : 'Parent deformer')}
      <select aria-label={creation ? tr('Creation parent') : undefined} value={insertion?.above ? above : value} onChange={(e) => {
            const insert = !!insertion && e.target.value === above;
            insertion?.setAbove(insert);
            if (!insert)
                onChange(e.target.value);
        }}>
        {insertion && (<>
            <option value={above}>{tr('Insert above deformer', { id: insertion.id })}</option>
            <option value={insertion.id}>
              {tr('Insert below deformer', { id: insertion.id })}
            </option>
          </>)}
        <option value="">{tr('No object parent')}</option>
        {options
            ?.filter((n) => n.id !== insertion?.id)
            .map((n) => (<option key={n.id} value={n.id}>
              {'name' in n ? n.name : n.id}
            </option>))}
      </select>
    </label>);
}
