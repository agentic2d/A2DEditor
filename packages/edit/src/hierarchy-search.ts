export function hierarchySearch(rows: readonly {
    id: string;
    name?: string;
    parentId: string | null;
}[], query: string): Set<string> | null {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle)
        return null;
    const visible = new Set<string>(), matched = rows.filter((r) => `${r.name ?? ''} ${r.id}`.toLocaleLowerCase().includes(needle));
    for (const match of matched) {
        visible.add(match.id);
        let parent = match.parentId;
        const seen = new Set<string>();
        while (parent && !seen.has(parent)) {
            seen.add(parent);
            visible.add(parent);
            parent = rows.find((r) => r.id === parent)?.parentId ?? null;
        }
        const visit = (id: string) => {
            for (const child of rows.filter((r) => r.parentId === id)) {
                if (visible.has(child.id))
                    continue;
                visible.add(child.id);
                visit(child.id);
            }
        };
        visit(match.id);
    }
    return visible;
}
