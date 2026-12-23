import { useState } from 'react';
import type { PlacementRotation } from '../../../packages/edit/src/deformer-placement';
import { tr, type MessageKey } from './i18n';
function NumberField({ label, value, min, onChange, }: {
    label: MessageKey;
    value: number;
    min?: number;
    onChange: (value: number) => void;
}) {
    const [draft, setDraft] = useState<string>();
    return (<label>
      {tr(label)}
      <input type="number" step="any" min={min} value={draft ?? Number(value.toFixed(6))} onChange={(e) => {
            setDraft(e.target.value);
            const n = e.target.valueAsNumber;
            if (Number.isFinite(Math.fround(n)) && e.target.validity.valid)
                onChange(n);
        }} onBlur={() => setDraft(undefined)} onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing)
                e.currentTarget.blur();
        }}/>
    </label>);
}
export function RotationPlacementSettings({ value, onChange, }: {
    value: PlacementRotation;
    onChange: (value: PlacementRotation) => void;
}) {
    const [x, y] = value.origin;
    return (<div className="placement-rotation-fields">
      <NumberField label="Rotation center X" value={x} onChange={(n) => onChange({ ...value, origin: [n, y] })}/>
      <NumberField label="Rotation center Y" value={y} onChange={(n) => onChange({ ...value, origin: [x, n] })}/>
      <NumberField label="Rotation initial direction" value={value.direction} onChange={(n) => onChange({ ...value, direction: n })}/>
      <NumberField label="Rotation handle length" min={0.0001} value={value.handleLength} onChange={(n) => onChange({ ...value, handleLength: n })}/>
    </div>);
}
