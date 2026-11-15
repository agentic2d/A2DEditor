import { useEffect, useState } from 'react';
export function BezierCoordinateInput({ label, value, onCommit, }: {
    label: string;
    value: number;
    onCommit: (value: number) => void;
}) {
    const [text, setText] = useState(String(value));
    useEffect(() => setText(String(value)), [value]);
    const cancel = () => setText(String(value));
    const commit = () => {
        const n = Number(text);
        if (!text.trim() || !Number.isFinite(n)) {
            cancel();
            return;
        }
        onCommit(n);
    };
    return (<input aria-label={label} type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                cancel();
            }
            else if (e.key === 'Enter') {
                e.preventDefault();
                commit();
            }
        }}/>);
}
