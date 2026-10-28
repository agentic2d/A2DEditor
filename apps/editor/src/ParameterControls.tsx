import { tr } from './i18n';
import type { Parameter } from '../../../packages/model/src/document';
export function ParameterControls({ parameters, values, disabled, onChange, }: {
    parameters: readonly Parameter[];
    values: Readonly<Record<string, number>>;
    disabled: boolean;
    onChange: (id: string, value: number) => void;
}) {
    return (<fieldset disabled={disabled}>
      <legend>{tr('Parameters')}</legend>
      {parameters.map((parameter) => {
            const value = values[parameter.id] ?? parameter.defaultValue;
            const id = `pose-parameter-${parameter.id}`;
            return (<p key={parameter.id}>
            <label htmlFor={id}>{parameter.name ?? parameter.id}</label>
            <input id={id} type="range" style={{ cursor: disabled ? undefined : 'pointer' }} min={parameter.min} max={parameter.max} step="any" value={value} onChange={(event) => {
                    const next = Number(event.target.value);
                    if (Number.isFinite(next))
                        onChange(parameter.id, Math.max(parameter.min, Math.min(parameter.max, next)));
                }}/>
            <output htmlFor={id}>{value}</output>
            <button type="button" disabled={value === parameter.defaultValue} onClick={() => onChange(parameter.id, parameter.defaultValue)}>
              {tr('Reset')}
              {parameter.name ?? parameter.id}
            </button>
          </p>);
        })}
    </fieldset>);
}
