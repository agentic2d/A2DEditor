import { useId } from 'react';
import { tr } from './i18n';
import { editableProperty, setObjectProperty, type PropertyValue, } from '../../../packages/edit/src/object-properties';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
const labels = {
    name: tr('Inspector name'),
    opacity: tr('Inspector opacity'),
    visible: tr('Inspector visible'),
    enabled: tr('Inspector enabled'),
    drawOrder: tr('Inspector drawOrder'),
    blend: tr('Inspector blend'),
    culling: tr('Inspector culling'),
    invert: tr('Inspector invert'),
    multiply: tr('Inspector multiply'),
    screen: tr('Inspector screen'),
    skinMode: tr('Inspector skinMode'),
    textureId: tr('Inspector textureId'),
    vertices: tr('Inspector vertices'),
    parameterId: tr('Inspector parameterId'),
    direction: tr('Inspector direction'),
    minAngle: tr('Inspector minAngle'),
    maxAngle: tr('Inspector maxAngle'),
    headX: tr('Inspector headX'),
    headY: tr('Inspector headY'),
    tailX: tr('Inspector tailX'),
    tailY: tr('Inspector tailY'),
    drawableCount: tr('Inspector drawableCount'),
    angleDegrees: tr('Inspector angleDegrees'),
    scale: tr('Inspector scale'),
    flipX: tr('Inspector flipX'),
    flipY: tr('Inspector flipY'),
    ox: tr('Inspector ox'),
    oy: tr('Inspector oy'),
    bilinear: tr('Inspector bilinear'),
    baseAngle: tr('Inspector baseAngle'),
    rows: tr('Inspector rows'),
    cols: tr('Inspector cols'),
    formCount: tr('Inspector formCount'),
    left: tr('Inspector left'),
    top: tr('Inspector top'),
    right: tr('Inspector right'),
    bottom: tr('Inspector bottom'),
    meshCount: tr('Inspector meshCount'),
    inputs: tr('Inspector inputs'),
    outputs: tr('Inspector outputs'),
    segments: tr('Inspector segments'),
    fps: tr('Inspector fps'),
};
export type Field = keyof typeof labels;
const choices: Partial<Record<Field, Record<string, string>>> = {
    blend: { normal: tr('Normal'), multiplicative: tr('Multiplicative'), additive: tr('Additive') },
    skinMode: { linear: tr('Linear'), 'joint-angle': tr('Joint angle') },
    direction: { 1: tr('Positive'), '-1': tr('Negative') },
};
export type InspectorContext = {
    records: Record<string, PropertyValue>[];
    ids: readonly string[];
    kernel: EditorKernel;
    revision: number;
    locked: boolean;
    setError: (error: string) => void;
    run: (action: () => void) => void;
};
export function commonFields(context: InspectorContext, fields: Field[]) {
    const { records } = context;
    return fields.filter((key) => records.length &&
        records.every((r) => key in r && (records.length === 1 || (!r.editing && editableProperty(r.type, key)))));
}
export function InspectorField({ field, context }: {
    field: Field;
    context: InspectorContext;
}) {
    const { records, ids, kernel, revision, locked, setError, run } = context;
    const id = useId();
    const original = records[0]![field];
    const mixed = records.some((r) => r[field] !== original);
    const value = mixed ? '' : String(original);
    const label = labels[field];
    const options = choices[field];
    const editable = records.every((r) => !r.editing && editableProperty(r.type, field));
    const isNumber = typeof original === 'number';
    const reset = field === 'multiply' ? '#ffffff' : field === 'screen' ? '#000000' : null;
    function commit(next: PropertyValue) {
        if (locked || (!mixed && next === original))
            return;
        run(() => {
            if (revision !== kernel.inspect().revision)
                throw new Error(tr('No selection changes'));
            if (typeof next === 'number') {
                if (field === 'opacity' && !(next >= 0 && next <= 1))
                    throw new Error(tr('Invalid opacity'));
                if (field === 'scale' && next <= 0)
                    throw new Error(tr('Invalid scale'));
            }
            setObjectProperty(kernel, ids, field, next);
        });
    }
    const input = (<input id={id} disabled={locked} type={isNumber ? 'number' : 'text'} step={isNumber ? (field === 'opacity' ? 0.01 : field === 'drawOrder' ? 1 : 'any') : undefined} min={field === 'opacity' ? 0 : undefined} max={field === 'opacity' ? 1 : undefined} defaultValue={value} placeholder={mixed ? tr('Mixed') : undefined} onFocus={() => setError('')} onKeyDown={(e) => {
            if (e.key === 'Escape') {
                e.currentTarget.value = value;
                e.currentTarget.blur();
            }
            else if (e.key === 'Enter')
                e.currentTarget.blur();
        }} onBlur={(e) => {
            const raw = e.currentTarget.value;
            if (raw === value)
                return;
            if (!raw.trim()) {
                if (!mixed)
                    setError(tr('Enter a valid value'));
                e.currentTarget.value = value;
                return;
            }
            commit(isNumber ? Number(raw) : raw);
            e.currentTarget.value = value;
        }}/>);
    const control = typeof original === 'boolean' ? (<input type="checkbox" id={id} disabled={locked || !editable} checked={!mixed && original} ref={(node) => {
            if (node)
                node.indeterminate = mixed;
        }} onChange={(e) => commit(e.target.checked)}/>) : !editable ? (<span id={id}>
        {original === null ? tr('No object parent') : (options?.[value] ?? value)}
      </span>) : options ? (<select id={id} disabled={locked} value={value} onChange={(e) => commit(isNumber ? Number(e.target.value) : e.target.value)}>
        {mixed && (<option value="" disabled>
            {tr('Mixed')}
          </option>)}
        {Object.entries(options).map(([v, text]) => (<option key={v} value={v}>
            {text}
          </option>))}
      </select>) : reset ? (<div className="inspector-color">
        <input aria-label={tr('Pick {field}', { field: label })} type="color" disabled={locked} value={mixed ? reset : value} onChange={(e) => commit(e.target.value)}/>
        {input}
        <button type="button" disabled={locked || value === reset} title={tr('Reset {field}', { field: label })} aria-label={tr('Reset {field}', { field: label })} onClick={() => commit(reset)}>
          ↺
        </button>
      </div>) : (input);
    return (<div className="inspector-row">
      {editable || typeof original === 'boolean' ? (<label htmlFor={id}>{label}</label>) : (<span>{label}</span>)}
      {control}
    </div>);
}
