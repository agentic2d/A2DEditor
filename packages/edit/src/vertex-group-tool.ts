import type { EditorKernel } from './kernel';
import { exact, text, schema, stringSchema, numberSchema } from './commands/schema';
import { vertexGroupKinds } from '../../model/src/vertex-group';
const vector = (length: number) => ({
    type: 'array',
    minItems: length,
    maxItems: length,
    items: numberSchema,
});
const fields = {
    state: stringSchema,
    target: stringSchema,
    name: stringSchema,
    kind: { enum: vertexGroupKinds },
    rule: { enum: ['fill', 'outline', 'gradient', 'region'] },
    value: numberSchema,
    from: vector(2),
    to: vector(2),
    start: numberSchema,
    end: numberSchema,
    rect: vector(4),
    mode: { enum: ['replace', 'max', 'min', 'add', 'subtract'] },
    delete: { type: 'boolean' },
};
export const vertexGroupTool = {
    name: 'vertex_group',
    description: 'Kotlin-style editor vertex weights. Rules fill/outline/gradient/region; gradient and region use default-pose canvas pixels. delete=true removes a group. state is workspace history head. Glue and simulation consumption are unsupported. No per-vertex arrays required.',
    inputSchema: schema(fields, ['state', 'target', 'name']),
};
export function executeVertexGroupTool(kernel: EditorKernel, args: unknown) {
    exact(args, Object.keys(fields));
    const state = text(args.state), target = text(args.target), name = text(args.name);
    if (!target.startsWith('mesh:') || target.length === 5)
        throw new RangeError('Vertex group target must be mesh:id');
    const meshId = target.slice(5), snapshot = kernel.inspect();
    if (state !== snapshot.head)
        throw new RangeError('Workspace history changed; inspect again before mutating');
    if (!snapshot.document.meshes.some((m) => m.id === meshId))
        throw new RangeError('Missing mesh');
    if (args.delete !== undefined && typeof args.delete !== 'boolean')
        throw new RangeError('Invalid delete flag');
    if (args.delete === true) {
        exact(args, ['state', 'target', 'name', 'delete']);
        return kernel.executeInput(snapshot.revision, [{ type: 'vertex_group.remove', meshId, name }]);
    }
    if (args.rule === 'glue')
        throw new RangeError('Glue vertex group rules are not implemented');
    if (args.rule === undefined)
        throw new RangeError('rule is required unless delete=true');
    const { state: _, target: __, delete: ___, ...rule } = args;
    void _;
    void __;
    void ___;
    return kernel.executeInput(snapshot.revision, [
        { type: 'vertex_group.rule', rule: { ...rule, meshId, space: 'default-pose-canvas' } },
    ]);
}
