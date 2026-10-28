import { HeadCoordinateSpace, type AnatomyBounds } from './head-coordinate-space';
export interface AnatomyPart {
    role: string;
    side?: string;
    bounds: AnatomyBounds;
    opaquePixels?: number;
    centroidX?: number;
    centroidY?: number;
}
const center = (b: AnatomyBounds): [
    number,
    number
] => [
    (b.left + b.right) / 2,
    (b.top + b.bottom) / 2,
];
export function unionBounds(parts: readonly AnatomyPart[]): AnatomyBounds {
    if (!parts.length)
        throw new RangeError('Missing anatomical bounds');
    const bounds = {
        left: Math.min(...parts.map((p) => p.bounds.left)),
        top: Math.min(...parts.map((p) => p.bounds.top)),
        right: Math.max(...parts.map((p) => p.bounds.right)),
        bottom: Math.max(...parts.map((p) => p.bounds.bottom)),
    };
    if (!Object.values(bounds).every(Number.isFinite) ||
        bounds.right <= bounds.left ||
        bounds.bottom <= bounds.top)
        throw new RangeError('Degenerate anatomical bounds');
    return bounds;
}
export function extractHeadSpace(parts: readonly AnatomyPart[]): HeadCoordinateSpace {
    const faces = parts.filter((p) => p.role === 'FACE');
    const face = unionBounds(faces);
    const pivot = center(face);
    const f = Math.fround;
    const visible = parts.filter((p) => (p.opaquePixels ?? 1) > 0);
    const weightedCenter = (items: AnatomyPart[]): [
        number,
        number
    ] => {
        const total = Math.max(1, f(items.reduce((sum, p) => sum + (p.opaquePixels ?? 1), 0)));
        return [0, 1].map((axis) => f(f(items.reduce((sum, p) => {
            const value = axis === 0
                ? (p.centroidX ?? center(p.bounds)[0])
                : (p.centroidY ?? center(p.bounds)[1]);
            return sum + f(value * (p.opaquePixels ?? 1));
        }, 0)) / total)) as [
            number,
            number
        ];
    };
    const width = f(face.right - face.left);
    const candidates: {
        degrees: number;
        weight: number;
    }[] = [];
    for (const [role, baseWeight] of [
        ['EYEWHITE', 6],
        ['IRIDES', 5],
        ['EYELASH', 4],
        ['EYEBROW', 3],
        ['CLOSED_EYE', 2],
        ['EAR', 1],
    ] as const) {
        const tagged = visible.filter((p) => p.role === role);
        if (tagged.length < 2)
            continue;
        const sided = tagged.filter((p) => p.side && p.side !== 'NONE');
        const left = sided.filter((p) => p.side === 'LEFT');
        const right = sided.filter((p) => p.side === 'RIGHT');
        let pair: [
            number,
            number
        ][];
        if (left.length && right.length)
            pair = [weightedCenter(left), weightedCenter(right)];
        else if (!sided.length) {
            const sorted = tagged
                .map((p) => [p.centroidX ?? center(p.bounds)[0], p.centroidY ?? center(p.bounds)[1]] as [
                number,
                number
            ])
                .sort((a, b) => a[0] - b[0]);
            pair = [sorted[0]!, sorted.at(-1)!];
        }
        else
            continue;
        pair.sort((a, b) => a[0] - b[0]);
        const dx = f(pair[1]![0] - pair[0]![0]);
        if (dx < f(width * f(0.08)))
            continue;
        const degrees = f((Math.atan2(f(pair[1]![1] - pair[0]![1]), dx) * 180) / Math.PI);
        if (Math.abs(degrees) > 45)
            continue;
        candidates.push({
            degrees,
            weight: f(baseWeight * Math.max(0.2, Math.min(1, f(dx / Math.max(width, 1))))),
        });
    }
    if (!candidates.length) {
        const upper = visible.filter((p) => ['EYEWHITE', 'IRIDES', 'EYELASH', 'CLOSED_EYE', 'EYEBROW'].includes(p.role));
        const lower = visible.filter((p) => ['MOUTH', 'TEETH', 'TONGUE', 'NOSE'].includes(p.role));
        if (upper.length && lower.length) {
            const u = weightedCenter(upper), l = weightedCenter(lower);
            const dy = f(l[1] - u[1]);
            if (dy >= f(f(face.bottom - face.top) * f(0.08))) {
                const degrees = f((Math.atan2(-f(l[0] - u[0]), dy) * 180) / Math.PI);
                if (Math.abs(degrees) <= 45)
                    candidates.push({ degrees, weight: 1 });
            }
        }
    }
    let angle = 0;
    if (candidates.length) {
        candidates.sort((a, b) => a.degrees - b.degrees);
        const halfway = f(f(candidates.reduce((sum, p) => sum + p.weight, 0)) * 0.5);
        let accumulated = 0;
        const median = candidates.find((p) => {
            accumulated = f(accumulated + p.weight);
            return accumulated >= halfway;
        })!.degrees;
        const inliers = candidates.filter((p) => Math.abs(f(p.degrees - median)) <= 12);
        angle = f(f(inliers.reduce((sum, p) => sum + f(p.degrees * p.weight), 0)) /
            Math.max(f(1e-4), f(inliers.reduce((sum, p) => sum + p.weight, 0))));
        if (Math.abs(angle) < 0.25)
            angle = 0;
        angle = Math.max(-45, Math.min(45, angle));
    }
    return new HeadCoordinateSpace(Math.max(-45, Math.min(45, angle)), ...pivot);
}
export function extractTorso(parts: readonly AnatomyPart[]): AnatomyBounds {
    const torso = parts.filter((p) => p.role === 'TOPWEAR');
    if (!torso.length)
        throw new RangeError('Body rig requires semantic TOPWEAR torso anatomy');
    return unionBounds(torso);
}
