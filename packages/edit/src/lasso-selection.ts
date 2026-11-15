export function insidePolygon(point: readonly number[], polygon: readonly (readonly number[])[]): boolean {
    if (polygon.length < 3)
        return false;
    let inside = false, j = polygon.length - 1;
    for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i]!, b = polygon[j]!;
        if (a[1]! > point[1]! !== b[1]! > point[1]! &&
            point[0]! < ((b[0]! - a[0]!) * (point[1]! - a[1]!)) / (b[1]! - a[1]!) + a[0]!)
            inside = !inside;
        j = i;
    }
    return inside;
}
export function mergeLassoSelection(current: readonly string[], found: readonly string[], additive: boolean, subtractive: boolean): string[] {
    if (subtractive)
        return current.filter((id) => !found.includes(id));
    return [...new Set(additive ? [...current, ...found] : found)];
}
