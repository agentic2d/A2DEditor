import { useState, type ReactNode } from 'react';
export function RememberedGroup({ id, title, defaultOpen = true, children, }: {
    id: string;
    title: string;
    defaultOpen?: boolean;
    children: ReactNode;
}) {
    const key = `editor.property-group.${id}`;
    const [open, setOpen] = useState(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored === null ? defaultOpen : stored === 'open';
        }
        catch {
            return defaultOpen;
        }
    });
    const [visited, setVisited] = useState(open);
    const change = (next: boolean) => {
        setOpen(next);
        if (next)
            setVisited(true);
        try {
            localStorage.setItem(key, next ? 'open' : 'closed');
        }
        catch {
        }
    };
    return (<details className="property-group" id={'property-group-' + id} open={open} onToggle={(e) => {
            if (e.currentTarget.open !== open)
                change(e.currentTarget.open);
        }}>
      <summary onClick={(e) => {
            e.preventDefault();
            change(!open);
        }}>
        {title}
      </summary>
      {visited && children}
    </details>);
}
export function showPropertyGroup(id: 'skeleton' | 'bone-chains') {
    window.dispatchEvent(new CustomEvent('editor-open-panel', { detail: 'properties' }));
    requestAnimationFrame(() => {
        const group = document.getElementById('property-group-' + id) as HTMLDetailsElement | null;
        if (!group)
            return;
        const summary = group.querySelector('summary');
        if (!group.open)
            summary?.click();
        requestAnimationFrame(() => {
            summary?.focus({ preventScroll: true });
            group.scrollIntoView({ block: 'start' });
        });
    });
}
