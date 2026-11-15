export function hierarchyRows<T extends {
    id: string;
    parentId: string | null;
}>(rows: readonly T[]): (T & {
    depth: number;
})[] {
    const ids = new Set(rows.map((row) => row.id));
    const children = new Map<string | null, T[]>();
    for (const row of rows) {
        const parent = row.parentId !== row.id && ids.has(row.parentId ?? '') ? row.parentId : null;
        const siblings = children.get(parent) ?? [];
        siblings.push(row);
        children.set(parent, siblings);
    }
    const result: (T & {
        depth: number;
    })[] = [];
    const visited = new Set<string>();
    const visit = (row: T, depth: number) => {
        if (visited.has(row.id))
            return;
        visited.add(row.id);
        result.push({ ...row, depth });
        for (const child of children.get(row.id) ?? [])
            visit(child, depth + 1);
    };
    for (const row of children.get(null) ?? [])
        visit(row, 0);
    for (const row of rows)
        if (!visited.has(row.id))
            visit(row, 0);
    return result;
}
