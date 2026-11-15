export function selectHierarchyRows(visible: readonly string[], previous: readonly string[], id: string, anchor: string | null, shift: boolean, toggle: boolean): {
    selection: string[];
    anchor: string;
} {
    if (!visible.includes(id))
        throw new RangeError('Unknown visible hierarchy row');
    if (shift && anchor && visible.includes(anchor)) {
        const a = visible.indexOf(anchor), b = visible.indexOf(id), range = visible.slice(Math.min(a, b), Math.max(a, b) + 1);
        return { selection: toggle ? [...new Set([...previous, ...range])] : [...range], anchor };
    }
    return {
        selection: toggle
            ? previous.includes(id)
                ? previous.filter((v) => v !== id)
                : [...previous, id]
            : [id],
        anchor: id,
    };
}
