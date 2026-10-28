import type { CascadeBlendShape } from './cascade-blend';
type ActiveKey = {
    index: number;
    weight: number;
};
type Limits = NonNullable<CascadeBlendShape['limits']>;
export function compiledActiveBlendKeys(binding: CascadeBlendShape, value: number, limitMultiplier: number): ActiveKey[] {
    if (limitMultiplier <= 0.0) {
        return [];
    }
    var keys = binding.keys;
    if (keys.length < 2) {
        return [];
    }
    var lowerKeyIndex = 0;
    while (((lowerKeyIndex + 1) | 0) < keys.length && keys[(lowerKeyIndex + 1) | 0]! <= value) {
        lowerKeyIndex = (lowerKeyIndex + 1) | 0;
    }
    var span = ((lowerKeyIndex + 1) | 0) < keys.length
        ? keys[(lowerKeyIndex + 1) | 0]! - keys[lowerKeyIndex]!
        : 0.0;
    var fraction = value <= keys[0]!
        ? 0.0
        : ((lowerKeyIndex + 1) | 0) >= keys.length
            ? 0.0
            : span > 0.0
                ? (value - keys[lowerKeyIndex]!) / span
                : 0.0;
    var active: ActiveKey[] = [];
    var lowerWeight = (1.0 - fraction) * limitMultiplier;
    if (!(lowerKeyIndex === binding.neutralIndex) && lowerWeight > 0.0) {
        active.push({ index: lowerKeyIndex, weight: lowerWeight });
    }
    var upperWeight = fraction * limitMultiplier;
    if (fraction > 0.0 &&
        !(((lowerKeyIndex + 1) | 0) === binding.neutralIndex) &&
        upperWeight > 0.0) {
        active.push({ index: (lowerKeyIndex + 1) | 0, weight: upperWeight });
    }
    return active;
}
export function compiledLimitMultiplier(limits: Limits, paramValue: (parameterId: string) => number): number {
    var multiplier = 1.0;
    $l$loop: for (const limit of limits) {
        var points = limit.points;
        if (points.length === 0) {
            continue $l$loop;
        }
        var value = paramValue(limit.parameterId);
        var tmp;
        if (value <= points[0]!.value) {
            tmp = points[0]!.weight;
        }
        else if (value >= points[points.length - 1]!.value) {
            tmp = points[points.length - 1]!.weight;
        }
        else {
            var lowerPointIndex = 0;
            while (((lowerPointIndex + 1) | 0) < points.length &&
                points[(lowerPointIndex + 1) | 0]!.value <= value) {
                lowerPointIndex = (lowerPointIndex + 1) | 0;
            }
            var lower = points[lowerPointIndex]!;
            var upper = points[(lowerPointIndex + 1) | 0]!;
            var span = upper.value - lower.value;
            var tmp_0;
            if (span > 0.0) {
                var fraction = (value - lower.value) / span;
                tmp_0 = lower.weight + fraction * (upper.weight - lower.weight);
            }
            else {
                tmp_0 = lower.weight;
            }
            tmp = tmp_0;
        }
        var capped = tmp;
        if (capped < multiplier) {
            multiplier = capped;
        }
    }
    return multiplier;
}
