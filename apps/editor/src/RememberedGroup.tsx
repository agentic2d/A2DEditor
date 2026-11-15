import { useState, type ReactNode } from 'react';
export function RememberedGroup({ id, title, children, }: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    const key = `editor.property-group.${id}`;
    const [open, setOpen] = useState(() => {
        try {
            return localStorage.getItem(key) !== 'closed';
        }
        catch {
            return true;
        }
    });
    return (<details className="property-group" open={open} onToggle={(e) => {
            const actual = e.currentTarget.open;
            if (actual !== open) {
                setOpen(actual);
                try {
                    localStorage.setItem(key, actual ? 'open' : 'closed');
                }
                catch {
                }
            }
        }}>
      <summary onClick={(e) => {
            e.preventDefault();
            const next = !(e.currentTarget.parentElement as HTMLDetailsElement).open;
            setOpen(next);
            try {
                localStorage.setItem(key, next ? 'open' : 'closed');
            }
            catch {
            }
        }}>
        {title}
      </summary>
      {children}
    </details>);
}
