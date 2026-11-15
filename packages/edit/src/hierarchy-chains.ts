export function hierarchyChains(rows: readonly {
    id: string;
    parentId: string | null;
    type: string;
}[]): string[][] {
    const result: string[][] = [], used = new Set<string>();
    for (const row of rows) {
        if (used.has(row.id) || (!row.type.includes('warp') && !row.type.includes('rotation')))
            continue;
        const chain = [row.id];
        used.add(row.id);
        let current = row;
        while (true) {
            const children = rows.filter((r) => r.parentId === current.id), deformers = children.filter((r) => r.type.includes('warp') || r.type.includes('rotation'));
            if (children.length !== 1 || deformers.length !== 1 || used.has(deformers[0]!.id))
                break;
            current = deformers[0]!;
            used.add(current.id);
            chain.push(current.id);
        }
        if (chain.length > 1)
            result.push(chain);
    }
    return result;
}
