import type { WarpSizeStrategy } from '../../../packages/edit/src/deformer-placement';
import { tr } from './i18n';
export type WarpSizeChoice = WarpSizeStrategy | 'manual';
export function WarpSizeSelect({ value, onChange, disabled, placement, }: {
    value: WarpSizeChoice;
    onChange: (next: WarpSizeChoice) => void;
    disabled?: boolean;
    placement?: boolean;
}) {
    return (<label>
      {tr('Warp sizing')}
      <select aria-label={tr('Warp sizing')} disabled={disabled} value={value} onChange={(e) => onChange(e.target.value as WarpSizeChoice)}>
        <option value="selection_bounds">{tr('Fit warp to selection')}</option>
        <option value="keyform_envelope">{tr('Include mesh keyforms')}</option>
        <option value="center_align">{tr('Align warp to selection center')}</option>
        {(!placement || value === 'manual') && (<option value="manual" disabled={placement}>
            {tr(placement ? 'Custom placement' : 'Do not fit warp')}
          </option>)}
      </select>
    </label>);
}
