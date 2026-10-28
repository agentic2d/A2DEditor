import { pathDisplacement } from './path-displacement';
import { evaluateDocument } from '../../eval/src/document';
import { projectPathPoints } from './path-projection';
import type { EditorSession } from './session';
import { StateConflict } from './workspace';
import type { EditorKernel } from './kernel';
import { exact, number, object, schema, stringSchema, text } from './commands/schema';
import { parseCommand } from './commands/registry';
import { pathSchema } from './commands/paths';
export const pathTool = {
    name: 'path',
    description: 'Create or fully replace triangle-bound Deform Paths; delete by id. Kotlin path_put/path_delete subset, with explicit barycentric handles in document coordinates. project_put binds CSS screen points on the current evaluated pose and view; requires session and explicit viewport. displacement_preview returns numeric evaluated document-space geometry without mutation; PNG via format: png. deform commits explicit exact-key targets through the shared joint inverse, limited to 256 selected mesh vertices, with at most 16 per glue-connected block; unsupported spaces reject atomically. Atomic shared Kernel history; state required.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    mode: { const: 'deform' },
                    state: stringSchema,
                    session_revision: { type: 'integer', minimum: 0 },
                    id: stringSchema,
                    parameters: { type: 'object', additionalProperties: { type: 'number' } },
                    moved_points: {
                        type: 'array',
                        minItems: 2,
                        maxItems: 128,
                        items: schema({ x: { type: 'number' }, y: { type: 'number' } }),
                    },
                }),
                schema({
                    mode: { const: 'displacement_preview' },
                    state: stringSchema,
                    session_revision: { type: 'integer', minimum: 0 },
                    id: stringSchema,
                    width: { type: 'number', minimum: 0 },
                    hardness: { type: 'number', minimum: 0, maximum: 100 },
                    format: { enum: ['numeric', 'png'] },
                    moved_points: {
                        type: 'array',
                        minItems: 2,
                        maxItems: 128,
                        items: schema({ x: { type: 'number' }, y: { type: 'number' } }),
                    },
                }, ['mode', 'state', 'session_revision', 'id', 'moved_points']),
                schema({
                    mode: { const: 'project_put' },
                    state: stringSchema,
                    session_revision: { type: 'integer', minimum: 0 },
                    path: schema({
                        ...pathSchema.properties,
                        points: {
                            type: 'array',
                            minItems: 2,
                            maxItems: 128,
                            items: schema({
                                x: { type: 'number' },
                                y: { type: 'number' },
                                corner: { type: 'boolean' },
                            }),
                        },
                    }),
                    viewport: schema({
                        left: { type: 'number' },
                        top: { type: 'number' },
                        width: { type: 'number', exclusiveMinimum: 0 },
                        height: { type: 'number', exclusiveMinimum: 0 },
                    }),
                }),
                schema({
                    mode: { const: 'put' },
                    state: stringSchema,
                    session_revision: { type: 'integer', minimum: 0 },
                    path: pathSchema,
                }),
                schema({
                    mode: { const: 'delete' },
                    state: stringSchema,
                    session_revision: { type: 'integer', minimum: 0 },
                    id: stringSchema,
                }),
            ],
        },
    }),
};
export function executePathTool(kernel: EditorKernel, args: unknown, session?: EditorSession, signal?: AbortSignal) {
    signal?.throwIfAborted();
    exact(args, ['request']);
    const request = structuredClone(args.request);
    if (!object(request))
        throw new RangeError('Expected request');
    if (request.mode !== 'deform' &&
        request.mode !== 'put' &&
        request.mode !== 'delete' &&
        request.mode !== 'project_put' &&
        request.mode !== 'displacement_preview')
        throw new RangeError('Unknown path mode');
    exact(request, request.mode === 'deform'
        ? ['mode', 'state', 'session_revision', 'id', 'parameters', 'moved_points']
        : request.mode === 'displacement_preview'
            ? ['mode', 'state', 'session_revision', 'id', 'moved_points', 'width', 'hardness', 'format']
            : request.mode === 'project_put'
                ? ['mode', 'state', 'path', 'session_revision', 'viewport']
                : request.mode === 'put'
                    ? ['mode', 'state', 'path', 'session_revision']
                    : ['mode', 'state', 'id', 'session_revision']);
    const before = kernel.inspect();
    if (session &&
        (request.session_revision !== session.inspect().revision ||
            session.inspect().documentRevision !== before.revision ||
            session.inspect().locked))
        throw new StateConflict();
    if (!session && request.session_revision !== undefined)
        throw new RangeError('No session attached');
    if (text(request.state) !== before.head)
        throw new StateConflict();
    if (request.mode === 'displacement_preview') {
        if (!session)
            throw new RangeError('Preview requires session');
        let path = before.document.deformPaths?.find((p) => p.id === text(request.id));
        if (!path)
            throw new RangeError('Unknown path');
        if (request.format !== undefined && !['numeric', 'png'].includes(String(request.format)))
            throw new TypeError('Invalid preview format');
        const width = request.width === undefined ? path.width : number(request.width);
        const hardness = request.hardness === undefined ? path.hardness : number(request.hardness);
        if (width < 0 || hardness < 0 || hardness > 100)
            throw new RangeError('Invalid path override');
        path = { ...path, width, hardness };
        if (!Array.isArray(request.moved_points) || request.moved_points.length !== path.points.length)
            throw new RangeError('Moved point count must match path');
        const moved = request.moved_points.map((p) => {
            exact(p, ['x', 'y']);
            return { x: number(p.x), y: number(p.y) };
        });
        const mesh = evaluateDocument(before.document, session.inspect().parameters).find((m) => m.id === path.drawableId);
        if (!mesh)
            throw new RangeError('Unknown path mesh');
        return {
            state: before.head,
            session_revision: session.inspect().revision,
            path_id: path.id,
            ...pathDisplacement(Array.from(mesh.positions), (before.document.deformPaths ?? []).map((p) => (p.id === path!.id ? path! : p)), path, moved, signal),
        };
    }
    if (request.mode === 'project_put') {
        if (!session || !object(request.path))
            throw new RangeError('Projection requires session and path');
        request.path = {
            ...request.path,
            points: projectPathPoints(before.document, text(request.path.drawableId), request.path.points, request.viewport, session.inspect()),
        };
    }
    const command = parseCommand(request.mode === 'deform'
        ? {
            type: 'path.deform',
            id: request.id,
            parameters: request.parameters,
            moved_points: request.moved_points,
        }
        : request.mode !== 'delete'
            ? { type: 'path.put', path: request.path }
            : { type: 'path.delete', id: request.id });
    if (text(request.state) !== before.head)
        throw new StateConflict();
    return kernel.execute(before.revision, [command]);
}
