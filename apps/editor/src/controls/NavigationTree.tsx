import { useRef, useState, type HTMLAttributes } from 'react';
import './navigation-tree.css';
export interface NavigationNode {
    id: string;
    label: string;
    children?: NavigationNode[];
}
export function NavigationTree({ label, nodes, selected, expanded, onExpand, onSelect, rowProps, }: {
    label: string;
    nodes: NavigationNode[];
    selected: string;
    expanded: (id: string) => boolean;
    onExpand: (id: string, open: boolean) => void;
    onSelect: (id: string) => void;
    rowProps?: (id: string) => Pick<HTMLAttributes<HTMLDivElement>, 'onDragOver' | 'onDrop'> & {
        'data-drop-target'?: boolean;
    };
}) {
    const refs = useRef(new Map<string, HTMLDivElement>());
    const [focused, setFocused] = useState<string>();
    const rows: NavigationNode[] = [];
    const collect = (entries: NavigationNode[]) => {
        for (const node of entries) {
            rows.push(node);
            if (expanded(node.id) && node.children)
                collect(node.children);
        }
    };
    collect(nodes);
    const visible = (id?: string) => rows.some((node) => node.id === id);
    const tabStop = visible(focused) ? focused : visible(selected) ? selected : rows[0]?.id;
    const indices = new Map(rows.map((node, index) => [node.id, index]));
    const focus = (id?: string) => {
        if (id !== undefined)
            refs.current.get(id)?.focus();
    };
    function render(entries: NavigationNode[], parent?: string) {
        return entries.map((node) => {
            const branch = Boolean(node.children?.length);
            const open = branch && expanded(node.id);
            return (<div key={node.id} role="treeitem" aria-label={node.label} aria-selected={selected === node.id} aria-expanded={branch ? open : undefined} tabIndex={tabStop === node.id ? 0 : -1} ref={(element) => {
                    if (element)
                        refs.current.set(node.id, element);
                    else
                        refs.current.delete(node.id);
                }} onFocus={(event) => {
                    if (event.target === event.currentTarget)
                        setFocused(node.id);
                }} onKeyDown={(event) => {
                    if (event.target !== event.currentTarget)
                        return;
                    const index = indices.get(node.id)!;
                    switch (event.key) {
                        case 'ArrowDown':
                            focus(rows[index + 1]?.id);
                            break;
                        case 'ArrowUp':
                            focus(rows[index - 1]?.id);
                            break;
                        case 'Home':
                            focus(rows[0]?.id);
                            break;
                        case 'End':
                            focus(rows.at(-1)?.id);
                            break;
                        case 'ArrowRight':
                            if (branch && !open)
                                onExpand(node.id, true);
                            else if (open)
                                focus(node.children?.[0]?.id);
                            break;
                        case 'ArrowLeft':
                            if (open)
                                onExpand(node.id, false);
                            else
                                focus(parent);
                            break;
                        case 'Enter':
                        case ' ':
                            onSelect(node.id);
                            break;
                        default:
                            return;
                    }
                    event.preventDefault();
                }}>
          <div className="navigation-tree-row" {...rowProps?.(node.id)} onClick={() => {
                    focus(node.id);
                    onSelect(node.id);
                }}>
            <span className="navigation-tree-chevron" aria-hidden="true" onClick={branch
                    ? (event) => {
                        event.stopPropagation();
                        focus(node.id);
                        onExpand(node.id, !open);
                    }
                    : undefined}>
              {branch ? (open ? '▾' : '▸') : ''}
            </span>
            {node.label}
          </div>
          {open && node.children && <div role="group">{render(node.children, node.id)}</div>}
        </div>);
        });
    }
    return (<div className="navigation-tree" role="tree" aria-label={label}>
      {render(nodes)}
    </div>);
}
