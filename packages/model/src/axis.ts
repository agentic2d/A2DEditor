export function createAxis(values: readonly number[]): Float32Array {
    const keys = Float32Array.from(values);
    for (let i = 0; i < keys.length; i++) {
        if (!Number.isFinite(keys[i]) || (i > 0 && keys[i]! <= keys[i - 1]!))
            throw new RangeError('Axis keys must be finite and strictly increasing after Float32 conversion');
    }
    return keys;
}
