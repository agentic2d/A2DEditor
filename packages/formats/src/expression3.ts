import type { EditorDocument } from '../../model/src/document';
import { validateExpression, type Expression } from '../../model/src/expression';
export function importExpression3(json: string, id: string, name: string, doc: EditorDocument): Expression {
    if (json.length > 256000)
        throw new RangeError('Expression JSON budget');
    const r = JSON.parse(json);
    if (!r ||
        !['a2deditor Expression', 'A2D Expression'].includes(r.Type) ||
        !Array.isArray(r.Parameters) ||
        r.Parameters.length > 256 ||
        Object.keys(r).some((k) => !['Type', 'FadeInTime', 'FadeOutTime', 'Parameters'].includes(k)))
        throw new RangeError('Invalid exp3');
    const e: Expression = {
        id,
        name,
        fadeIn: r.FadeInTime ?? 1,
        fadeOut: r.FadeOutTime ?? 1,
        parameters: r.Parameters.map((p: Record<string, unknown>) => {
            if (!p ||
                typeof p !== 'object' ||
                Object.keys(p).some((k) => !['Id', 'Value', 'Blend'].includes(k)))
                throw new RangeError('Invalid exp3 parameter');
            return { parameterId: p.Id, value: p.Value, blend: p.Blend ?? 'Add' };
        }),
    };
    validateExpression(e, doc);
    return e;
}
export function exportExpression3(e: Expression, doc: EditorDocument): string {
    validateExpression(e, doc);
    return JSON.stringify({
        Type: 'a2deditor Expression',
        FadeInTime: e.fadeIn,
        FadeOutTime: e.fadeOut,
        Parameters: e.parameters.map((p) => ({ Id: p.parameterId, Value: p.value, Blend: p.blend })),
    }, null, 2);
}
