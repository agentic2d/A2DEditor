export class DockNode {
    readonly id: string;
    readonly modules: string[];
    readonly selected: string;
    readonly horizontal: boolean;
    readonly first?: DockNode;
    readonly second?: DockNode;
    constructor(options: {
        id?: string;
        modules?: string[];
        selected?: string;
        horizontal?: boolean;
        first?: DockNode;
        second?: DockNode;
    } = {}) {
        this.id = options.id ?? crypto.randomUUID();
        this.modules = [...(options.modules ?? [])];
        this.selected = options.selected ?? this.modules[0] ?? '';
        this.horizontal = options.horizontal ?? true;
        this.first = options.first;
        this.second = options.second;
    }
    allModules(): string[] {
        return this.first && this.second
            ? [...this.first.allModules(), ...this.second.allModules()]
            : [...this.modules];
    }
    find(id: string): DockNode | undefined {
        return this.id === id ? this : (this.first?.find(id) ?? this.second?.find(id));
    }
    update(id: string, transform: (node: DockNode) => DockNode): DockNode {
        return this.id === id
            ? transform(this)
            : new DockNode({
                ...this,
                first: this.first?.update(id, transform),
                second: this.second?.update(id, transform),
            });
    }
    remove(module: string): DockNode | undefined {
        if (this.first && this.second) {
            const first = this.first.remove(module), second = this.second.remove(module);
            return !first ? second : !second ? first : new DockNode({ ...this, first, second });
        }
        const modules = this.modules.filter((item) => item !== module);
        return modules.length
            ? new DockNode({
                ...this,
                modules,
                selected: modules.includes(this.selected) ? this.selected : modules[0],
            })
            : undefined;
    }
}
export type DockSide = 'CENTER' | 'LEFT' | 'RIGHT' | 'TOP' | 'BOTTOM';
export function dockGroup(root: DockNode, group: string, target: string, side: DockSide, before?: string): DockNode {
    const source = root.find(group);
    if (!source || source.first || source.second || group === target)
        return root;
    let clean: DockNode | undefined = root;
    for (const module of source.modules)
        clean = clean?.remove(module);
    if (!clean?.find(target))
        return root;
    return clean.update(target, (node) => {
        if (side === 'CENTER') {
            const modules = [...node.modules];
            const index = before === undefined ? -1 : modules.indexOf(before);
            modules.splice(index < 0 ? modules.length : index, 0, ...source.modules);
            return new DockNode({ ...node, modules, selected: source.selected });
        }
        const leading = side === 'LEFT' || side === 'TOP';
        return new DockNode({
            horizontal: side === 'LEFT' || side === 'RIGHT',
            first: leading ? source : node,
            second: leading ? node : source,
        });
    });
}
