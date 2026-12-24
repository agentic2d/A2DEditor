import { MotionConstraintError } from './motion-guard';
import { skeletonWorkflowTool, executeSkeletonWorkflow } from './skeleton-workflow-tool';
import { snapshotTool, executeSnapshotTool } from './snapshot-tool';
import { expressionTool, executeExpressionTool } from './expression-tool';
import { playbackTool } from './playback-tool';
import { rigGenerateTool, executeRigGenerateAsync } from './rig-generate-tool';
import { layerClassifyTool, executeLayerClassify } from './layer-classify-tool';
import { layerTagTool, executeLayerTag } from './layer-tag-tool';
import { pathTool, executePathTool } from './path-tool';
import { buildVersion } from '../../core/src/build-version';
import { operationDocs } from './operation-docs';
import { deformationTool, executeDeformationTool } from './deformation-tools';
import { physicsTool, simulationTool, settingsTool, executePhysicsTool, executeSimulationTool, executeSettingsTool, } from './simulation-tools';
import { materialTool, executeMaterialTool } from './material-tool';
import { assetTool, executeAssetTool } from './asset-tool';
import { paintTool, executePaintTool } from './paint-tool';
import { skeletonTool, executeSkeletonTool } from './skeleton-tool';
import { layerTool, layerMeshTool, executeLayerTool } from './layer-tools';
import { viewTool, executeViewTool } from './view-tool';
import { exportTool, executeExportTool } from './export-tool';
import { rigTool, executeRigTool } from './rig-tool';
import { formTool, executeFormTool } from './form-tool';
import { deformTool, executeDeformTool } from './deform-tool';
import { appearanceTool, executeAppearanceTool } from './appearance-tool';
import { structureTool, executeStructureTool } from './structure-tool';
import { previewTool, executePreviewTool } from './preview-tool';
import { revisionTool, executeRevisionTool } from './revision-tool';
import { vertexGroupTool, executeVertexGroupTool } from './vertex-group-tool';
import { parameterTool, executeParameterTool } from './parameter-tool';
import type { EditorSession } from './session';
import { inspectWorkspace } from './inspect';
import { sampleMotion, motionEvents, mixMotions } from '../../eval/src/motion';
import type { PageImage } from '../../render-webgl/src/page-capture';
import { createImportHandler, IMPORT_PATHS } from './import-http';
import { importWorkspace } from '../../formats/src/workspace';
import { createResourceHandler, RESOURCE_PATHS, type PreviewProvider } from './resources';
import { StateConflict } from './workspace';
import type { EditorKernel } from './kernel';
import { commandSchema } from './commands/registry';
import { schema, stringSchema, revisionSchema, numberSchema } from './commands/schema';
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
function exact(v: unknown, keys: string[]): asserts v is Record<string, unknown> {
    if (!object(v) || Object.keys(v).some((k) => !keys.includes(k)))
        throw new RangeError('Invalid object or unknown field');
}
function number(v: unknown): number {
    if (typeof v !== 'number' || !Number.isFinite(v))
        throw new RangeError('Expected finite number');
    return v;
}
function text(v: unknown): string {
    if (typeof v !== 'string' || !v.length)
        throw new RangeError('Expected nonempty string');
    return v;
}
function revision(v: unknown): number {
    const n = number(v);
    if (!Number.isSafeInteger(n) || n < 0)
        throw new RangeError('Invalid revision');
    return n;
}
export const MCP_TOOLS = [
    {
        name: 'inspect',
        description: 'Project and settings scopes include motionConstraints (null if unconfigured). Bounded Kotlin-style discovery: project, objects, layers, parameters, vertex_groups, history; query and offset/limit pagination. target accepts mesh:id, native:id, rotation:id, part:id. Mesh/native detail adds bounded direct-authoring discovery and form addresses. No point or weight arrays. state is history head; use returned numeric revision for workspace.execute. Other Kotlin scopes are not ported.',
        inputSchema: schema({
            scope: {
                enum: [
                    'project',
                    'quality',
                    'quality_scan',
                    'quality_pairs',
                    'workflow',
                    'objects',
                    'layers',
                    'parameters',
                    'vertex_groups',
                    'history',
                    'preview',
                    'warps',
                    'glues',
                    'swings',
                    'model_presets',
                    'settings',
                    'physics',
                    'bones',
                    'chains',
                    'skins',
                    'poses',
                ],
            },
            query: { type: 'string', maxLength: 512 },
            target: { type: 'string', maxLength: 512 },
            offset: { type: 'integer', minimum: 0 },
            limit: { type: 'integer', minimum: 1, maximum: 64 },
        }, []),
    },
    {
        name: 'workspace.restore',
        description: 'Atomically restore bounded base64 A2DW with revision checking.',
        inputSchema: schema({
            revision: revisionSchema,
            base64: { type: 'string', minLength: 1, maxLength: 900000 },
        }),
    },
    {
        name: 'workspace.inspect',
        description: 'Read the live browser workspace and current revision. Typed arrays are JSON arrays.',
        inputSchema: schema({}),
    },
    {
        name: 'workspace.execute',
        description: 'Atomically execute 1–100 commands. Supply revision from inspect. Read inspect.motionConstraints before editing motions. Enabled rules are enforced on the final batch. On MOTION_CONSTRAINT, adjust the indicated keys and retry the full batch.',
        inputSchema: schema({
            revision: revisionSchema,
            commands: { type: 'array', minItems: 1, maxItems: 100, items: commandSchema },
        }),
    },
    {
        name: 'workspace.undo',
        description: 'Undo one transaction, requiring the current revision.',
        inputSchema: schema({ revision: revisionSchema }),
    },
    {
        name: 'workspace.redo',
        description: 'Redo a child branch. Branch is mandatory if history has diverged.',
        inputSchema: schema({ revision: revisionSchema, branch: stringSchema }, ['revision']),
    },
];
function serialize(value: unknown): string {
    return JSON.stringify(value, (_k, v: unknown) => ArrayBuffer.isView(v) ? Array.from(v as unknown as ArrayLike<number>) : v);
}
function json(value: unknown, status = 200): Response {
    return new Response(serialize(value), {
        status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
}
class RpcError extends Error {
    constructor(readonly code: number, message: string) {
        super(message);
    }
}
export function createMcpHandler(editor: EditorKernel, preview?: PreviewProvider, pageCapture?: (signal: AbortSignal, revision: number) => Promise<PageImage>, session?: EditorSession, playback?: (args: Record<string, unknown>) => Promise<unknown>) {
    const workspace = editor.forMcp();
    const resourceTool = {
        name: 'workspace.resources',
        description: 'Get revision-bound HTTP download paths relative to the Relay forward prefix. Send the same Authorization. A2DW saves active ancestry only, not all branches.',
        inputSchema: schema({ revision: revisionSchema }),
    };
    const baseTools = [
        ...MCP_TOOLS,
        ...(['warp', 'glue', 'swing', 'model_preset'] as const).map(deformationTool),
        physicsTool,
        simulationTool,
        settingsTool,
        assetTool,
        materialTool,
        paintTool,
        skeletonTool,
        skeletonWorkflowTool,
        layerTool,
        layerTagTool,
        rigGenerateTool,
        layerClassifyTool,
        layerMeshTool,
        exportTool,
        viewTool,
        rigTool,
        formTool,
        deformTool,
        appearanceTool,
        structureTool,
        previewTool,
        snapshotTool,
        revisionTool,
        parameterTool,
        vertexGroupTool,
        pathTool,
        expressionTool,
        playbackTool,
        resourceTool,
        ...(session
            ? [
                {
                    name: 'workspace.session',
                    description: 'Read or patch ephemeral shared UI session; patch requires sessionRevision. Lock protects pointer gestures only, not authorization or document commands. No history/save effect.',
                    inputSchema: schema({
                        sessionRevision: revisionSchema,
                        patch: schema({
                            parameters: { type: 'object', additionalProperties: numberSchema },
                            selection: { type: 'array', items: stringSchema },
                            time: { type: 'number', minimum: 0 },
                            tool: stringSchema,
                            locked: { type: 'boolean' },
                        }, []),
                    }, []),
                },
            ]
            : []),
    ];
    const tools = preview
        ? [
            ...baseTools,
            {
                name: 'workspace.preview',
                description: 'Render a committed revision as PNG. P1 multi-mesh without effects; returns pose and revision, never an uncommitted UI draft.',
                inputSchema: schema({
                    revision: revisionSchema,
                    parameters: { type: 'object', additionalProperties: numberSchema },
                    motionId: stringSchema,
                    time: numberSchema,
                    fromTime: numberSchema,
                    layers: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 16,
                        items: schema({
                            motionId: stringSchema,
                            time: { type: 'number', minimum: 0 },
                            weight: { type: 'number', minimum: 0, maximum: 1 },
                            mode: { enum: ['override', 'additive'] },
                        }),
                    },
                }, ['revision']),
            },
        ]
        : baseTools;
    const importHandler = createImportHandler(workspace);
    const resources = createResourceHandler(workspace, preview);
    if (pageCapture)
        tools.push({
            name: 'workspace.capture',
            description: 'Capture the browser preview page as PNG, excluding connection credentials.',
            inputSchema: schema({ revision: revisionSchema }),
        });
    let capturing = false;
    return async (request: Request): Promise<Response> => {
        if (IMPORT_PATHS.some((path) => path === new URL(request.url).pathname))
            return importHandler(request);
        if (new URL(request.url).pathname !== '/mcp')
            return resources(request);
        if (request.method !== 'POST')
            return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
        if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
            return new Response('Expected application/json', { status: 415 });
        let id: unknown = null;
        try {
            const reader = request.body?.getReader();
            const chunks: Uint8Array[] = [];
            let size = 0;
            if (reader)
                try {
                    while (true) {
                        request.signal.throwIfAborted();
                        const { done, value } = await reader.read();
                        if (done)
                            break;
                        size += value.length;
                        if (size > 1024 * 1024) {
                            await reader.cancel();
                            return new Response('Request too large', { status: 413 });
                        }
                        chunks.push(value);
                    }
                }
                finally {
                    reader.releaseLock();
                }
            const bytes = new Uint8Array(size);
            let offset = 0;
            for (const chunk of chunks) {
                bytes.set(chunk, offset);
                offset += chunk.length;
            }
            let rpc: unknown;
            try {
                rpc = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            }
            catch {
                throw new RpcError(-32700, 'Parse error');
            }
            if (!object(rpc) ||
                rpc.jsonrpc !== '2.0' ||
                typeof rpc.method !== 'string' ||
                (rpc.id !== undefined &&
                    typeof rpc.id !== 'string' &&
                    !(typeof rpc.id === 'number' && Number.isSafeInteger(rpc.id))))
                throw new RpcError(-32600, 'Invalid Request');
            id = rpc.id ?? null;
            if (rpc.id === undefined)
                return new Response(null, { status: 202 });
            request.signal.throwIfAborted();
            let result: unknown;
            switch (rpc.method) {
                case 'initialize': {
                    if (!object(rpc.params) || typeof rpc.params.protocolVersion !== 'string')
                        throw new RpcError(-32602, 'Invalid initialize params');
                    const supported = ['2025-03-26', '2025-06-18'];
                    result = {
                        protocolVersion: supported.includes(rpc.params.protocolVersion)
                            ? rpc.params.protocolVersion
                            : '2025-03-26',
                        capabilities: { tools: {}, resources: {} },
                        serverInfo: { name: 'browser-editor', version: buildVersion() },
                        instructions: 'P1 editor subset. Inspect revision before mutations. State lives in this browser tab.',
                    };
                    break;
                }
                case 'ping':
                    result = {};
                    break;
                case 'tools/list':
                    result = { tools };
                    break;
                case 'resources/list':
                    result = {
                        resources: [
                            {
                                uri: 'workspace://current/operation-docs',
                                name: 'Operation documentation',
                                mimeType: 'application/json',
                            },
                            {
                                uri: 'workspace://current/snapshot',
                                name: 'Live workspace snapshot',
                                mimeType: 'application/json',
                            },
                        ],
                    };
                    break;
                case 'resources/read': {
                    if (!object(rpc.params) ||
                        !['workspace://current/snapshot', 'workspace://current/operation-docs'].includes(String(rpc.params.uri)))
                        throw new RpcError(-32602, 'Unknown resource');
                    result = {
                        contents: [
                            {
                                uri: rpc.params.uri,
                                mimeType: 'application/json',
                                text: serialize(rpc.params.uri === 'workspace://current/operation-docs'
                                    ? operationDocs(tools)
                                    : workspace.inspect()),
                            },
                        ],
                    };
                    break;
                }
                case 'tools/call': {
                    if (!object(rpc.params) || typeof rpc.params.name !== 'string')
                        throw new RpcError(-32602, 'Invalid tool call');
                    const name = rpc.params.name;
                    if (!tools.some((t) => t.name === name))
                        throw new RpcError(-32602, 'Unknown tool');
                    try {
                        const args = rpc.params.arguments ?? {};
                        let snapshot;
                        switch (rpc.params.name) {
                            case 'workspace.capture': {
                                exact(args, ['revision']);
                                const expected = revision(args.revision);
                                if (workspace.inspect().revision !== expected)
                                    throw new StateConflict();
                                if (capturing)
                                    throw new RangeError('Page capture busy');
                                capturing = true;
                                try {
                                    const image = await pageCapture!(request.signal, expected);
                                    if (workspace.inspect().revision !== expected)
                                        throw new StateConflict();
                                    const { data, ...metadata } = image;
                                    result = {
                                        content: [
                                            { type: 'text', text: serialize({ ...metadata, revision: expected }) },
                                            { type: 'image', mimeType: image.mimeType, data },
                                        ],
                                        isError: false,
                                    };
                                }
                                finally {
                                    capturing = false;
                                }
                                break;
                            }
                            case 'workspace.resources': {
                                exact(args, ['revision']);
                                const expected = revision(args.revision), state = workspace.inspect();
                                if (expected !== state.revision)
                                    throw new StateConflict();
                                snapshot = {
                                    revision: state.revision,
                                    head: state.head,
                                    historyScope: 'active-ancestry',
                                    imports: IMPORT_PATHS.map((path) => ({
                                        method: 'POST',
                                        path: `${path}?revision=${state.revision}`,
                                        contentType: 'application/octet-stream',
                                        maxBytes: 33554432,
                                    })),
                                    resources: Object.entries(RESOURCE_PATHS)
                                        .filter(([kind]) => kind !== 'preview' || preview)
                                        .flatMap(([kind, path]) => kind === 'motion'
                                        ? (state.document.authoring?.motions ?? []).map((m) => ({
                                            kind,
                                            motionId: m.id,
                                            path: `${path}?revision=${state.revision}&motionId=${encodeURIComponent(m.id)}`,
                                        }))
                                        : [{ kind, path: `${path}?revision=${state.revision}` }]),
                                };
                                break;
                            }
                            case 'workspace.preview': {
                                exact(args, ['revision', 'parameters', 'motionId', 'time', 'fromTime', 'layers']);
                                if (args.layers !== undefined &&
                                    (args.parameters !== undefined ||
                                        args.motionId !== undefined ||
                                        args.time !== undefined ||
                                        args.fromTime !== undefined))
                                    throw new RangeError('Choose motion layers or single pose');
                                if (args.fromTime !== undefined && args.motionId === undefined)
                                    throw new RangeError('Event interval requires motion');
                                if ((args.motionId === undefined) !== (args.time === undefined))
                                    throw new RangeError('Motion ID and time must be supplied together');
                                const expected = revision(args.revision), state = workspace.inspect();
                                if (expected !== state.revision)
                                    throw new StateConflict();
                                if (args.motionId !== undefined && args.parameters !== undefined)
                                    throw new RangeError('Choose motion sampling or explicit parameters');
                                const sampled = args.motionId === undefined
                                    ? {}
                                    : sampleMotion(state.document, text(args.motionId), number(args.time));
                                let mixed;
                                if (args.layers !== undefined) {
                                    if (!Array.isArray(args.layers) || args.layers.length > 16)
                                        throw new RangeError('Layer budget');
                                    mixed = mixMotions(state.document, args.layers.map((l) => {
                                        exact(l, ['motionId', 'time', 'weight', 'mode']);
                                        if (l.mode !== 'override' && l.mode !== 'additive')
                                            throw new RangeError('Invalid mix mode');
                                        return {
                                            motionId: text(l.motionId),
                                            time: number(l.time),
                                            weight: number(l.weight),
                                            mode: l.mode,
                                        };
                                    }));
                                }
                                const pose = mixed ?? args.parameters ?? sampled;
                                if (!object(pose))
                                    throw new RangeError('Invalid preview pose');
                                const parameters: Record<string, number> = {};
                                for (const [key, value] of Object.entries(pose))
                                    Object.defineProperty(parameters, key, {
                                        value: number(value),
                                        enumerable: true,
                                    });
                                const image = await preview!(state, parameters, request.signal);
                                const { data, ...metadata } = image;
                                result = {
                                    content: [
                                        {
                                            type: 'text',
                                            text: serialize({
                                                ...metadata,
                                                ...(args.fromTime !== undefined
                                                    ? {
                                                        events: motionEvents(state.document, text(args.motionId), number(args.fromTime), number(args.time)),
                                                    }
                                                    : {}),
                                            }),
                                        },
                                        { type: 'image', mimeType: image.mimeType, data },
                                    ],
                                    isError: false,
                                };
                                break;
                            }
                            case 'workspace.restore': {
                                exact(args, ['revision', 'base64']);
                                const expected = revision(args.revision), encoded = text(args.base64);
                                if (expected !== workspace.inspect().revision)
                                    throw new StateConflict();
                                if (encoded.length > 900000 ||
                                    encoded.length % 4 !== 0 ||
                                    !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded))
                                    throw new RangeError('Invalid or oversized base64');
                                const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
                                const restored = await importWorkspace(bytes);
                                if (request.signal.aborted)
                                    throw new Error('Cancelled');
                                snapshot = workspace.replace(expected, restored.projectId, restored.history, restored.journal);
                                break;
                            }
                            case 'workspace.session': {
                                if (!session)
                                    throw new RangeError('No session attached');
                                exact(args, ['sessionRevision', 'patch']);
                                if (args.patch === undefined) {
                                    if (args.sessionRevision !== undefined)
                                        throw new RangeError('sessionRevision requires patch');
                                    snapshot = session.inspect();
                                }
                                else {
                                    exact(args.patch, ['parameters', 'selection', 'time', 'tool', 'locked']);
                                    snapshot = session.update(revision(args.sessionRevision), args.patch, 'mcp');
                                }
                                break;
                            }
                            case 'expression':
                                snapshot = executeExpressionTool(workspace, args);
                                break;
                            case 'playback':
                                if (!playback)
                                    throw new Error('Frontend SDK playback unavailable');
                                snapshot = await playback(args as Record<string, unknown>);
                                break;
                            case 'path': {
                                const before = workspace.inspect();
                                const interaction = session?.inspect();
                                snapshot = executePathTool(workspace, args, session, request.signal);
                                const requestArgs = args as {
                                    request: {
                                        format?: string;
                                    };
                                };
                                if (requestArgs.request.format === 'png') {
                                    request.signal.throwIfAborted();
                                    if (!preview || !interaction)
                                        throw new Error('PNG preview provider and Session required');
                                    const geometry = snapshot as {
                                        positions: number[];
                                        path_id: string;
                                    };
                                    const image = await preview(before, interaction.parameters, request.signal, {
                                        evaluatedPositions: {
                                            [before.document.deformPaths!.find((p) => p.id === geometry.path_id)!
                                                .drawableId]: geometry.positions,
                                        },
                                    });
                                    request.signal.throwIfAborted();
                                    if (workspace.inspect().head !== before.head ||
                                        session?.inspect().revision !== interaction.revision)
                                        throw new Error('Preview state changed');
                                    result = {
                                        content: [
                                            { type: 'text', text: JSON.stringify(snapshot) },
                                            { type: 'image', mimeType: image.mimeType, data: image.data },
                                        ],
                                        isError: false,
                                    };
                                }
                                break;
                            }
                            case 'vertex_group':
                                snapshot = executeVertexGroupTool(workspace, args);
                                break;
                            case 'warp':
                            case 'glue':
                            case 'swing':
                            case 'model_preset':
                                snapshot = executeDeformationTool(workspace, session, args, name);
                                break;
                            case 'physics':
                                snapshot = executePhysicsTool(workspace, args);
                                break;
                            case 'simulation':
                                snapshot = executeSimulationTool(workspace, session, args);
                                break;
                            case 'settings':
                                snapshot = executeSettingsTool(workspace, args);
                                break;
                            case 'material':
                                snapshot = executeMaterialTool(workspace, args, session);
                                break;
                            case 'asset':
                                snapshot = await executeAssetTool(workspace, args, request.signal);
                                break;
                            case 'paint':
                                snapshot = executePaintTool(workspace, args);
                                break;
                            case 'skeleton_workflow':
                                snapshot = executeSkeletonWorkflow(workspace, args);
                                break;
                            case 'skeleton':
                                snapshot = executeSkeletonTool(workspace, args);
                                break;
                            case 'rig_generate':
                                snapshot = await executeRigGenerateAsync(workspace, args, session, request.signal);
                                break;
                            case 'layer_classify':
                                snapshot = executeLayerClassify(workspace, args, session);
                                break;
                            case 'layer_tag':
                                snapshot = executeLayerTag(workspace, args, session);
                                break;
                            case 'layer':
                            case 'layer_mesh':
                                snapshot = executeLayerTool(workspace, args, name === 'layer_mesh');
                                break;
                            case 'view':
                                result = await executeViewTool(workspace, args, preview, request.signal);
                                break;
                            case 'export':
                                snapshot = executeExportTool(workspace, args, !!preview);
                                break;
                            case 'rig':
                                snapshot = executeRigTool(workspace, args);
                                break;
                            case 'form':
                                snapshot = executeFormTool(workspace, args);
                                break;
                            case 'deform':
                                snapshot = executeDeformTool(workspace, args);
                                break;
                            case 'appearance':
                                snapshot = executeAppearanceTool(workspace, args);
                                break;
                            case 'structure':
                                snapshot = executeStructureTool(workspace, args);
                                break;
                            case 'snapshot':
                                snapshot = executeSnapshotTool(workspace, session, args);
                                break;
                            case 'preview':
                                snapshot = executePreviewTool(workspace, session, args);
                                break;
                            case 'revision':
                                snapshot = executeRevisionTool(editor, args);
                                break;
                            case 'parameter':
                                snapshot = executeParameterTool(workspace, args);
                                break;
                            case 'inspect':
                                snapshot = inspectWorkspace(workspace.inspect(), args, session?.inspect(), workspace.history());
                                break;
                            case 'workspace.inspect':
                                exact(args, []);
                                snapshot = workspace.inspect();
                                break;
                            case 'workspace.execute': {
                                exact(args, ['revision', 'commands']);
                                const rev = revision(args.revision);
                                if (!Array.isArray(args.commands) ||
                                    !args.commands.length ||
                                    args.commands.length > 100)
                                    throw new RangeError('Expected 1–100 commands');
                                if (args.commands.some((c) => c &&
                                    typeof c === 'object' &&
                                    (c as {
                                        type?: string;
                                    }).type === 'mesh.object.merge'))
                                    throw new RangeError('Mesh object merge is paused pending Kotlin counterpart');
                                snapshot = workspace.executeInput(rev, args.commands);
                                break;
                            }
                            case 'workspace.undo':
                                exact(args, ['revision']);
                                snapshot = workspace.undo(revision(args.revision));
                                break;
                            case 'workspace.redo':
                                exact(args, ['revision', 'branch']);
                                snapshot = workspace.redo(revision(args.revision), args.branch === undefined ? undefined : text(args.branch));
                                break;
                        }
                        if (name !== 'workspace.preview' &&
                            name !== 'workspace.capture' &&
                            name !== 'view' &&
                            !(name === 'path' &&
                                (args as {
                                    request?: {
                                        format?: string;
                                    };
                                }).request?.format === 'png'))
                            result = { content: [{ type: 'text', text: serialize(snapshot) }], isError: false };
                    }
                    catch (error) {
                        result = {
                            content: [
                                {
                                    type: 'text',
                                    text: serialize({
                                        code: error instanceof StateConflict ? 'STATE_CONFLICT' :
                                            error instanceof MotionConstraintError ? 'MOTION_CONSTRAINT' : 'INVALID_COMMAND',
                                        ...(error instanceof MotionConstraintError ? { report: error.report } : {}),
                                        message: error instanceof Error ? error.message : 'Tool failed',
                                    }),
                                },
                            ],
                            isError: true,
                        };
                    }
                    break;
                }
                default:
                    throw new RpcError(-32601, 'Method not found');
            }
            return json({ jsonrpc: '2.0', id, result });
        }
        catch (error) {
            if (request.signal.aborted)
                return new Response(null, { status: 499 });
            return json({
                jsonrpc: '2.0',
                id,
                error: {
                    code: error instanceof RpcError ? error.code : -32603,
                    message: error instanceof RpcError ? error.message : 'Internal error',
                },
            });
        }
    };
}
