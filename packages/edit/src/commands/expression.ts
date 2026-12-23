import type { EditorDocument } from '../../../model/src/document';
import { expressionValues, validateExpression, type Expression, } from '../../../model/src/expression';
import type { EditCommand } from './types';
import { exact, schema, stringSchema, numberSchema, text, number } from './schema';
export type ExpressionCommand = {
    type: 'expression.put';
    expression: Expression;
} | {
    type: 'expression.remove';
    id: string;
} | {
    type: 'expression.apply';
    id: string;
    weight: number;
};
export const expressionSchema = schema({
    id: stringSchema,
    name: stringSchema,
    fadeIn: { type: 'number', minimum: 0 },
    fadeOut: { type: 'number', minimum: 0 },
    parameters: {
        type: 'array',
        maxItems: 256,
        items: schema({
            parameterId: stringSchema,
            value: numberSchema,
            blend: { enum: ['Add', 'Multiply', 'Overwrite'] },
        }),
    },
});
export const expressionCommands = ['put', 'remove', 'apply'].map((mode) => ({
    type: `expression.${mode}`,
    schema: schema({
        type: { const: `expression.${mode}` },
        ...(mode === 'put'
            ? { expression: expressionSchema }
            : {
                id: stringSchema,
                ...(mode === 'apply' ? { weight: { type: 'number', minimum: 0, maximum: 1 } } : {}),
            }),
    }),
    parse(v: Record<string, unknown>): EditCommand {
        exact(v, mode === 'put'
            ? ['type', 'expression']
            : mode === 'apply'
                ? ['type', 'id', 'weight']
                : ['type', 'id']);
        if (mode === 'put')
            return { type: 'expression.put', expression: structuredClone(v.expression) as Expression };
        if (mode === 'apply')
            return { type: 'expression.apply', id: text(v.id), weight: number(v.weight) };
        return { type: 'expression.remove', id: text(v.id) };
    },
    apply(doc: EditorDocument, c: EditCommand): EditorDocument {
        if (c.type !== 'expression.put' &&
            c.type !== 'expression.remove' &&
            c.type !== 'expression.apply')
            throw new RangeError('Command mismatch');
        const a = doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] };
        const list = a.expressions ?? [];
        if (c.type === 'expression.put') {
            validateExpression(c.expression, doc);
            const expressions = [...list];
            const index = expressions.findIndex((e) => e.id === c.expression.id);
            expressions[index === -1 ? expressions.length : index] = structuredClone(c.expression);
            return {
                ...doc,
                authoring: { ...a, expressions },
            };
        }
        const e = list.find((e) => e.id === c.id);
        if (!e)
            throw new RangeError('Missing expression');
        if (c.type === 'expression.remove')
            return { ...doc, authoring: { ...a, expressions: list.filter((e) => e.id !== c.id) } };
        const values = expressionValues(doc, e, {}, c.weight);
        return {
            ...doc,
            parameters: doc.parameters.map((p) => ({ ...p, defaultValue: values[p.id]! })),
        };
    },
}));
