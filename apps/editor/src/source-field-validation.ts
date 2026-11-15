export function sourceFieldError(key: string, value: number | number[], vertexCount?: number): string | null {
    const values = Array.isArray(value) ? value : [value];
    if (!values.length || values.some((v) => !Number.isFinite(v)))
        return '请输入有限数值。';
    if (['index', 'indices', 'a', 'b', 'c', 'face'].includes(key) &&
        values.some((v) => !Number.isInteger(v) || v < 0 || (vertexCount !== undefined && v >= vertexCount)))
        return '顶点编号必须为范围内的非负整数。';
    if (['t', 'wa', 'wb', 'wc', 'weights'].includes(key) && values.some((v) => v < 0 || v > 1))
        return '比例／权重必须在 0 到 1 之间。';
    return null;
}
