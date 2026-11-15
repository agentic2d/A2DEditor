import { bezierBasis, bakeBezierWarp, type BezierWarpState } from '../bezier-warp';
import { schema, stringSchema, exact, text, number } from './schema';
import type { EditCommand } from './types';
import type { EditorDocument } from '../../../model/src/document';
export type BezierWarpCommand = {
    type: 'native_cascade.bezier';
    id: string;
    cell: number;
    blendId?: string;
    state: BezierWarpState;
};
export const bezierWarpCommands = [
    {
        type: 'native_cascade.bezier',
        schema: schema({
            type: { const: 'native_cascade.bezier' },
            id: stringSchema,
            cell: { type: 'integer', minimum: 0 },
            blendId: stringSchema,
            state: { type: 'object' },
        }, ['type', 'id', 'cell', 'state']),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id', 'cell', 'state', 'blendId']);
            return {
                type: 'native_cascade.bezier',
                id: text(v.id),
                cell: number(v.cell),
                ...(v.blendId === undefined ? {} : { blendId: text(v.blendId) }),
                state: structuredClone(v.state) as BezierWarpState,
            };
        },
        apply(doc: EditorDocument, c: EditCommand): EditorDocument {
            if (c.type !== 'native_cascade.bezier')
                throw new RangeError('Wrong command');
            const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === c.id), s = c.state;
            if (!node ||
                node.type !== 'warp' ||
                !Number.isInteger(c.cell) ||
                !(c.blendId
                    ? node.blendShapes?.find((b) => b.id === c.blendId)?.forms[c.cell]
                    : node.grid.cells[c.cell]) ||
                ![s.rows, s.columns].every((n) => Number.isInteger(n) && n >= 1 && n <= 16) ||
                s.anchors.length !== (s.rows + 1) * (s.columns + 1) ||
                [...s.anchors, ...Object.values(s.handles)].some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v))))
                throw new RangeError('Invalid Bezier state');
            const controlPoints = bakeBezierWarp(s, node.rows!, node.columns!);
            if (controlPoints.some((v) => !Number.isFinite(v)))
                throw new RangeError('Invalid Bezier surface');
            const record = {
                id: c.id,
                cell: c.cell,
                ...(c.blendId ? { blendId: c.blendId } : {}),
                state: structuredClone(s),
                basis: bezierBasis(controlPoints),
            };
            return {
                ...doc,
                authoring: {
                    ...doc.authoring!,
                    bezierWarps: [
                        ...(doc.authoring!.bezierWarps ?? []).filter((r) => r.id !== c.id || r.cell !== c.cell || r.blendId !== c.blendId),
                        record,
                    ],
                    nativeCascade: {
                        ...doc.authoring!.nativeCascade!,
                        deformers: doc.authoring!.nativeCascade!.deformers.map((n) => n.id !== c.id
                            ? n
                            : {
                                ...n,
                                ...(c.blendId
                                    ? {
                                        blendShapes: n.blendShapes!.map((b) => b.id !== c.blendId
                                            ? b
                                            : {
                                                ...b,
                                                forms: b.forms.map((f, i) => i === c.cell ? { ...f!, controlPoints } : f),
                                            }),
                                    }
                                    : {}),
                                grid: {
                                    ...n.grid,
                                    cells: n.grid.cells.map((cell, i) => !c.blendId && i === c.cell
                                        ? { ...cell, form: { ...cell.form, controlPoints } }
                                        : cell),
                                },
                            }),
                    },
                },
            };
        },
    },
] as const;
