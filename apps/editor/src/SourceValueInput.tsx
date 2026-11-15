import { sourceFieldError } from './source-field-validation';
import { useState } from 'react';
export function SourceValueInput({ label, value, array, onCommit, field, vertexCount, }: {
    label: string;
    value: number | number[];
    array: boolean;
    onCommit: (v: number | number[]) => void;
    field?: string;
    vertexCount?: number;
}) {
    const [text, setText] = useState(Array.isArray(value) ? value.join(',') : String(value)), [error, setError] = useState('');
    const commit = () => {
        const chunks = array ? text.split(',') : [text];
        if (chunks.some((v) => !v.trim() || !Number.isFinite(Number(v)))) {
            setError('请输入有限数值；列表使用逗号分隔，不能留空。');
            return;
        }
        const next = array ? chunks.map(Number) : Number(text);
        const problem = sourceFieldError(field ?? '', next, vertexCount);
        if (problem) {
            setError(problem);
            return;
        }
        setError('');
        onCommit(next);
    };
    return (<>
      <input aria-label={label} aria-invalid={!!error} value={text} onChange={(e) => {
            setText(e.target.value);
            setError('');
        }} onBlur={commit} onKeyDown={(e) => {
            if (e.key === 'Enter')
                e.currentTarget.blur();
            if (e.key === 'Escape') {
                setText(Array.isArray(value) ? value.join(',') : String(value));
                setError('');
            }
        }}/>
      {error && (<span role="alert">
          {label}：{error}
        </span>)}
    </>);
}
