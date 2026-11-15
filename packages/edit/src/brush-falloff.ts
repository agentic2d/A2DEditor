export function brushFalloff(profile: string, t: number, seed: number) {
    const x = Math.max(0, Math.min(1, t));
    switch (profile) {
        case 'SMOOTH':
            return x * x * (3 - 2 * x);
        case 'SPHERE':
            return Math.sqrt(x * (2 - x));
        case 'ROOT':
            return Math.sqrt(x);
        case 'INVERSE_SQUARE':
            return x * (2 - x);
        case 'SHARP':
            return x * x;
        case 'LINEAR':
            return x;
        case 'CONSTANT':
            return x > 0 ? 1 : 0;
        case 'RANDOM': {
            let h = Math.imul(seed, -0x61c88647);
            h ^= h >>> 16;
            h = Math.imul(h, 0x45d9f3b);
            h ^= h >>> 16;
            return (x * (h >>> 8)) / 16777216;
        }
        default:
            throw new RangeError('Unknown brush falloff');
    }
}
