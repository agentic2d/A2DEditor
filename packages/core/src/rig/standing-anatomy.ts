import type { AnatomyPart } from './anatomy';
import type { StanceLeg } from './stance-leg';
export function extractStandingLegs(parts: readonly AnatomyPart[], torso: {
    centerX: number;
    waistY: number;
    length: number;
}): StanceLeg[] {
    const legs = parts.filter((p) => p.role === 'LEGWEAR' || p.role === 'FOOTWEAR');
    if (!legs.length)
        return [];
    const union = (ps: readonly AnatomyPart[]) => ({
        left: Math.min(...ps.map((p) => p.bounds.left)),
        right: Math.max(...ps.map((p) => p.bounds.right)),
        top: Math.min(...ps.map((p) => p.bounds.top)),
        bottom: Math.max(...ps.map((p) => p.bounds.bottom)),
    });
    const all = union(legs);
    const lower = parts.filter((p) => p.role === 'BOTTOMWEAR');
    const body = union(parts.filter((p) => ['TOPWEAR', 'BOTTOMWEAR'].includes(p.role)));
    const hipY = (lower.length
        ? union(lower).top + (union(lower).bottom - union(lower).top) * 0.2
        : body.top + (body.bottom - body.top) * 0.62) +
        torso.length * 0.12;
    if (all.bottom < torso.waistY + torso.length || all.bottom - 1 <= hipY + 10)
        throw new RangeError('Standing rig requires leg anatomy extending below the hips');
    const shoes = legs.filter((p) => p.role === 'FOOTWEAR');
    const shoe = shoes.length ? union(shoes) : undefined;
    const ankleY = Math.max(hipY + 10, Math.min(all.bottom - 1, shoe ? shoe.top + (shoe.bottom - shoe.top) * 0.3 : all.bottom - (all.bottom - hipY) * 0.08));
    const sides = ['LEFT', 'RIGHT'] as const;
    const sided = sides.map((s) => legs.filter((p) => p.side === s));
    return sides.map((_, i) => {
        const b = sided.every((s) => s.length) ? union(sided[i]!) : undefined;
        const x = b
            ? (b.left + b.right) / 2
            : all.left + (all.right - all.left) * (i === 0 ? 0.75 : 0.25);
        const hipX = x + (torso.centerX - x) * 0.1;
        return {
            hipX,
            hipY,
            kneeX: (hipX + x) / 2,
            kneeY: (hipY + ankleY) / 2,
            ankleX: x,
            ankleY,
            floorY: all.bottom,
        };
    });
}
