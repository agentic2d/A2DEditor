import { useMemo, useState } from 'react';
import './editing-panels.css';
import { tr } from './i18n';
import type { EditorDocument } from '../../../packages/model/src/document';
export function parameterKeyMarks(doc: EditorDocument) {
    const marks = new Map<string, Map<number, boolean>>();
    const add = (axis: {
        parameterId: string;
        keys: Iterable<number>;
    }, blend = false) => {
        let values = marks.get(axis.parameterId);
        if (!values)
            marks.set(axis.parameterId, (values = new Map()));
        for (const key of axis.keys)
            values.set(key, blend || values.get(key) === true);
    };
    const grid = (value: {
        axes: readonly {
            parameterId: string;
            keys: Iterable<number>;
        }[];
    }) => value.axes.forEach((axis) => add(axis));
    doc.meshes.forEach((mesh) => grid(mesh.grid));
    const a = doc.authoring;
    a?.warps?.forEach(grid);
    a?.appearanceForms?.forEach(grid);
    a?.partForms?.forEach(grid);
    a?.nativeCascade?.deformers.forEach((node) => {
        grid(node.grid);
        Object.values(node.channelGrids ?? {}).forEach(grid);
        node.blendShapes?.forEach((shape) => add(shape, true));
    });
    a?.objectBlendShapes?.forEach((shape) => add(shape.binding, true));
    return marks;
}
export function ParameterControls({ document, values, disabled, onChange, }: {
    document: EditorDocument;
    values: Readonly<Record<string, number>>;
    disabled: boolean;
    onChange: (id: string, value: number) => void;
}) {
    const [query, setQuery] = useState('');
    const marks = useMemo(() => parameterKeyMarks(document), [document]);
    const needle = query.trim().toLowerCase();
    return (<fieldset className="pose-parameter-controls" disabled={disabled}>
      <input type="search" aria-label={tr('Search parameters')} placeholder={tr('Search parameters')} value={query} onChange={(e) => setQuery(e.target.value)}/>
      {document.parameters
            .filter((parameter) => `${parameter.id} ${parameter.name ?? ''}`.toLowerCase().includes(needle))
            .map((parameter) => {
            const value = values[parameter.id] ?? parameter.defaultValue;
            const id = `pose-parameter-${parameter.id}`;
            return (<div key={parameter.id} className="pose-parameter-row">
              <label htmlFor={id}>{parameter.name ?? parameter.id}</label>
              <div className="pose-parameter-slider">
                <input id={id} aria-describedby={marks.has(parameter.id) ? `${id}-marks` : undefined} type="range" style={{ cursor: disabled ? undefined : 'pointer' }} min={parameter.min} max={parameter.max} step="any" value={value} onChange={(event) => {
                    const next = Number(event.target.value);
                    if (Number.isFinite(next))
                        onChange(parameter.id, Math.max(parameter.min, Math.min(parameter.max, next)));
                }}/>
                {marks.has(parameter.id) && (<div id={`${id}-marks`} className="pose-parameter-marks" aria-label={`关键点：${[...marks.get(parameter.id)!.keys()].sort((a, b) => a - b).join('、')}`}>
                    {[...marks.get(parameter.id)!]
                        .filter(([key]) => key >= parameter.min && key <= parameter.max)
                        .map(([key, blend]) => (<span key={key} className="pose-parameter-mark" data-blend={blend} data-current={Math.abs(key - value) < 1e-6} style={{
                            left: `${parameter.max === parameter.min ? 0 : ((key - parameter.min) / (parameter.max - parameter.min)) * 100}%`,
                        }}/>))}
                  </div>)}
              </div>
              <output htmlFor={id} title={String(value)}>
                {Number(value.toFixed(3))}
              </output>
              <button type="button" aria-label={`${tr('Reset')}${parameter.name ?? parameter.id}`} title={`${tr('Reset')}${parameter.name ?? parameter.id}`} disabled={value === parameter.defaultValue} onClick={() => onChange(parameter.id, parameter.defaultValue)}>
                ↺
              </button>
            </div>);
        })}
    </fieldset>);
}
