import { evaluateDocument } from '../../../eval/src/document';
import { pathDisplacement } from '../path-displacement';
import { moveVerticesAcrossMeshes } from '../multi-vertex';
import { number } from './schema';
import type { EditCommand } from './types';
import { exact, schema, stringSchema, text, object } from './schema';
import { validateDocument } from '../../../model/src/document';
import { validateDeformPaths, type DeformPath } from '../../../model/src/deform-path';
import type { EditorDocument } from '../../../model/src/document';
const point = schema({
    a: { type: 'integer', minimum: 0 },
    b: { type: 'integer', minimum: 0 },
    c: { type: 'integer', minimum: 0 },
    wa: { type: 'number' },
    wb: { type: 'number' },
    wc: { type: 'number' },
    corner: { type: 'boolean' },
});
export const pathSchema = schema({
    id: stringSchema,
    drawableId: stringSchema,
    points: { type: 'array', minItems: 2, maxItems: 128, items: point },
    width: { type: 'number', minimum: 0 },
    hardness: { type: 'number', minimum: 0, maximum: 100 },
    closed: { type: 'boolean' },
    editLevel: { enum: [2, 3] },
});
export const pathCommands = [
    {
        type: 'path.deform',
        schema: schema({
            type: { const: 'path.deform' },
            id: stringSchema,
            parameters: { type: 'object', additionalProperties: { type: 'number' } },
            moved_points: {
                type: 'array',
                minItems: 2,
                maxItems: 128,
                items: schema({ x: { type: 'number' }, y: { type: 'number' } }),
            },
        }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id', 'parameters', 'moved_points']);
            const id = text(v.id);
            if (!object(v.parameters))
                throw new RangeError('Expected explicit key parameters');
            const parameters = Object.fromEntries(Object.entries(v.parameters).map(([k, x]) => [k, number(x)]));
            if (!Array.isArray(v.moved_points) ||
                v.moved_points.length < 2 ||
                v.moved_points.length > 128)
                throw new RangeError('Expected 2–128 moved points');
            const moved = v.moved_points.map((p) => {
                exact(p, ['x', 'y']);
                return { x: number(p.x), y: number(p.y) };
            });
            return { type: 'path.deform', id, parameters, moved_points: moved };
        },
        apply(document: EditorDocument, command: Extract<EditCommand, {
            type: 'path.deform';
        }>) {
            const path = document.deformPaths?.find((p) => p.id === command.id);
            if (!path)
                throw new RangeError('Unknown path');
            const mesh = document.meshes.find((m) => m.id === path.drawableId)!;
            if (Object.keys(command.parameters).some((k) => !document.parameters.some((p) => p.id === k)))
                throw new RangeError('Unknown key parameter');
            for (const [id, value] of Object.entries(command.parameters)) {
                const parameter = document.parameters.find((p) => p.id === id)!;
                if (value < parameter.min || value > parameter.max)
                    throw new RangeError('Key parameter outside range');
            }
            for (const axis of mesh.grid.axes) {
                if (!Object.hasOwn(command.parameters, axis.parameterId))
                    throw new RangeError('KEY_INCOMPLETE');
            }
            const evaluated = evaluateDocument(document, command.parameters).find((m) => m.id === mesh.id)!;
            const { positions } = pathDisplacement(Array.from(evaluated.positions), document.deformPaths!, path, command.moved_points);
            return moveVerticesAcrossMeshes(document, command.parameters, Array.from(mesh.forms[0]!)
                .map((_, i) => i)
                .filter((i) => i % 2 === 0)
                .map((i) => ({
                meshId: mesh.id,
                vertex: i / 2,
                target: [positions[i]!, positions[i + 1]!] as const,
            })), 'uncapped');
        },
    },
    {
        type: 'path.put',
        schema: schema({ type: { const: 'path.put' }, path: pathSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'path']);
            if (!object(v.path))
                throw new RangeError('Expected path');
            const path = v.path;
            exact(path, ['id', 'drawableId', 'points', 'width', 'hardness', 'closed', 'editLevel']);
            text(path.id);
            text(path.drawableId);
            if (!Array.isArray(path.points) || path.points.length > 128)
                throw new RangeError('Invalid path points');
            return { type: 'path.put', path: structuredClone(path) as unknown as DeformPath };
        },
        apply(document: EditorDocument, command: EditCommand) {
            if (command.type !== 'path.put')
                throw new RangeError('Invalid path command');
            const paths = [...(document.deformPaths ?? [])];
            const index = paths.findIndex((p) => p.id === command.path.id);
            if (index < 0)
                paths.push(structuredClone(command.path));
            else
                paths[index] = structuredClone(command.path);
            const next = { ...document, deformPaths: paths };
            validateDeformPaths(next);
            validateDocument(next);
            return next;
        },
    },
    {
        type: 'path.delete',
        schema: schema({ type: { const: 'path.delete' }, id: stringSchema }),
        parse(v: Record<string, unknown>): EditCommand {
            exact(v, ['type', 'id']);
            return { type: 'path.delete', id: text(v.id) };
        },
        apply(document: EditorDocument, command: EditCommand) {
            if (command.type !== 'path.delete')
                throw new RangeError('Invalid path command');
            if (!document.deformPaths?.some((p) => p.id === command.id))
                throw new RangeError('Unknown path');
            const next = {
                ...document,
                deformPaths: document.deformPaths.filter((p) => p.id !== command.id),
            };
            validateDocument(next);
            return next;
        },
    },
];
