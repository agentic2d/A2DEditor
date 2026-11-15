import type { EditorDocument } from '../../model/src/document';
import { validateExpression } from '../../model/src/expression';
import { mixMotions, type MotionLayer } from './motion';
export interface ExpressionLayer {
    expressionId: string;
    start: number;
    stop?: number;
}
const ease = (v: number) => 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, v)) * Math.PI);
export function sampleExpressionTimeline(doc: EditorDocument, time: number, layers: readonly ExpressionLayer[], base: Readonly<Record<string, number>> = {}): Record<string, number> {
    if (!Number.isFinite(time) || time < 0 || layers.length > 64)
        throw new RangeError('Invalid expression timeline');
    const values = Object.fromEntries(doc.parameters.map((p) => [p.id, base[p.id] ?? p.defaultValue]));
    if (Object.values(values).some((v) => !Number.isFinite(v)))
        throw new RangeError('Invalid expression base');
    for (const layer of [...layers].sort((a, b) => a.start - b.start)) {
        const expression = doc.authoring?.expressions?.find((e) => e.id === layer.expressionId);
        if (!expression)
            throw new RangeError('Missing expression');
        validateExpression(expression, doc);
        if (!Number.isFinite(layer.start) ||
            layer.start < 0 ||
            (layer.stop !== undefined && (!Number.isFinite(layer.stop) || layer.stop < layer.start)))
            throw new RangeError('Invalid expression interval');
        if (time < layer.start)
            continue;
        const incoming = (at: number) => expression.fadeIn > 0 ? ease((at - layer.start) / expression.fadeIn) : 1;
        const weight = layer.stop !== undefined && time >= layer.stop
            ? incoming(layer.stop) *
                (1 - (expression.fadeOut > 0 ? ease((time - layer.stop) / expression.fadeOut) : 1))
            : incoming(time);
        for (const entry of expression.parameters) {
            const previous = values[entry.parameterId]!;
            values[entry.parameterId] =
                entry.blend === 'Add'
                    ? previous + entry.value * weight
                    : entry.blend === 'Multiply'
                        ? previous * (1 + (entry.value - 1) * weight)
                        : previous * (1 - weight) + entry.value * weight;
        }
    }
    return Object.fromEntries(doc.parameters.map((p) => {
        const v = values[p.id]!;
        if (!Number.isFinite(v))
            throw new RangeError('Expression overflow');
        return [p.id, Math.max(p.min, Math.min(p.max, v))];
    }));
}
export function sampleAnimationComposite(doc: EditorDocument, time: number, expressions: readonly ExpressionLayer[], motions: readonly MotionLayer[] = []) {
    return sampleExpressionTimeline(doc, time, expressions, motions.length ? mixMotions(doc, motions) : {});
}
