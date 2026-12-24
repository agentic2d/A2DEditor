import type { EditorKernel } from './kernel';
import type { EditorSession } from './session';
import { exact, object, schema, stringSchema, numberSchema, revisionSchema, text, number, } from './commands/schema';
import { parseCommand } from './commands/registry';
import { springSchema } from './commands/simulation';
import { sampleParameterSprings } from '../../physics/src/parameter-spring';
import { StateConflict } from './workspace';
export const physicsTool = {
    name: 'physics',
    description: 'Web parameter-spring subset: list/put/delete persistent bounded oscillator settings. Not Cubism particle physics, swing generation or physics3 export. Inputs cannot be another spring output. Runtime evaluated explicitly by simulation.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'list' } }),
                schema({ mode: { const: 'put' }, state: stringSchema, spring: springSchema }),
                schema({ mode: { const: 'delete' }, state: stringSchema, id: stringSchema }),
            ],
        },
    }),
};
export function executePhysicsTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected physics request');
    const r = args.request, s = kernel.inspect(), mode = text(r.mode);
    if (mode === 'list') {
        exact(r, ['mode']);
        return {
            state: s.head,
            revision: s.revision,
            springs: s.document.authoring?.parameterSprings ?? [],
            contract: 'parameter-spring-v1',
        };
    }
    exact(r, mode === 'put' ? ['mode', 'state', 'spring'] : ['mode', 'state', 'id']);
    if (text(r.state) !== s.head)
        throw new StateConflict();
    if (!['put', 'delete'].includes(mode))
        throw new RangeError('Unsupported physics mode');
    const next = kernel.execute(s.revision, [
        parseCommand(mode === 'put'
            ? { type: 'spring.put', spring: r.spring }
            : { type: 'spring.remove', id: r.id }),
    ]);
    return { state: next.head, revision: next.revision };
}
export const simulationTool = {
    name: 'simulation',
    description: 'Deterministic parameter-spring-v1 sample/apply from saved defaults at t=0 with constant explicit inputs, fixed 120Hz steps, 0..30 seconds. apply updates ephemeral preview only and requires session_revision. Not time-varying input/particle or source geometry simulation.',
    inputSchema: schema({
        request: {
            oneOf: ['sample', 'apply'].map((mode) => schema({
                mode: { const: mode },
                state: stringSchema,
                time: { type: 'number', minimum: 0, maximum: 30 },
                inputs: { type: 'object', additionalProperties: numberSchema, maxProperties: 256 },
                ...(mode === 'apply' ? { session_revision: revisionSchema } : {}),
            })),
        },
    }),
};
export function executeSimulationTool(kernel: EditorKernel, session: EditorSession | undefined, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected simulation request');
    const r = args.request, s = kernel.inspect(), mode = text(r.mode);
    if (!['sample', 'apply'].includes(mode))
        throw new RangeError('Unsupported simulation mode');
    exact(r, mode === 'sample'
        ? ['mode', 'state', 'time', 'inputs']
        : ['mode', 'state', 'time', 'inputs', 'session_revision']);
    if (text(r.state) !== s.head)
        throw new StateConflict();
    if (!object(r.inputs))
        throw new RangeError('Expected inputs');
    const inputs: Record<string, number> = {};
    for (const [id, value] of Object.entries(r.inputs))
        Object.defineProperty(inputs, id, { value: number(value), enumerable: true });
    const time = number(r.time), parameters = sampleParameterSprings(s.document, time, inputs);
    if (mode === 'apply') {
        if (!session)
            throw new RangeError('Preview session unavailable');
        if (r.session_revision !== session.inspect().revision)
            throw new StateConflict();
        const next = session.update(session.inspect().revision, { parameters, time }, 'mcp');
        return {
            state: s.head,
            revision: s.revision,
            session_revision: next.revision,
            parameters,
            time,
            contract: 'parameter-spring-v1',
        };
    }
    return { state: s.head, revision: s.revision, parameters, time, contract: 'parameter-spring-v1' };
}
export const settingsTool = {
    name: 'settings',
    description: 'Web canvas metadata get/update only. Size change does not rescale mesh, UV or source bounds. Persisted A2DW/undo. Not Kotlin generator/atlas/mesh pipeline settings.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({ mode: { const: 'get' } }),
                schema({
                    mode: { const: 'update' },
                    state: stringSchema,
                    width: { type: 'integer', minimum: 1, maximum: 16384 },
                    height: { type: 'integer', minimum: 1, maximum: 16384 },
                }),
            ],
        },
    }),
};
export function executeSettingsTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected settings request');
    const r = args.request, s = kernel.inspect(), mode = text(r.mode);
    if (mode === 'get') {
        exact(r, ['mode']);
        return {
            state: s.head,
            revision: s.revision,
            canvas: s.document.authoring?.canvas ?? { width: 512, height: 512 },
        };
    }
    if (mode !== 'update')
        throw new RangeError('Unsupported settings mode');
    exact(r, ['mode', 'state', 'width', 'height']);
    if (text(r.state) !== s.head)
        throw new StateConflict();
    const next = kernel.execute(s.revision, [
        parseCommand({ type: 'canvas.settings', width: r.width, height: r.height }),
    ]);
    return { state: next.head, revision: next.revision, canvas: next.document.authoring!.canvas };
}
