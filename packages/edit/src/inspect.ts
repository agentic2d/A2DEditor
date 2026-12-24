import { getMotionConstraints } from '../../model/src/motion-constraints';
import { scanQuality } from './quality-scan';
import { workflowStatus } from './workflow-status';
import { qualityReport } from './quality-report';
import { effectiveClassification } from './commands/layer-classification';
import { resolveLayerTags } from '../../model/src/layer-tags';
import { inspectMorphDiscovery } from './inspect-morph-discovery';
import { inspectDiscovery } from './inspect-discovery';
import type { SessionSnapshot } from './session';
import type { WorkspaceSnapshot, WorkspaceHistoryNode } from './workspace';
export function inspectWorkspace(snapshot: WorkspaceSnapshot, input: unknown, session?: SessionSnapshot, history: readonly WorkspaceHistoryNode[] = []): Record<string, unknown> {
    if (!input ||
        typeof input !== 'object' ||
        Array.isArray(input) ||
        Object.keys(input).some((k) => !['scope', 'query', 'target', 'offset', 'limit'].includes(k)))
        throw new RangeError('Invalid inspect fields');
    const args = input as Record<string, unknown>;
    for (const k of ['scope', 'query', 'target'])
        if (args[k] !== undefined && (typeof args[k] !== 'string' || (args[k] as string).length > 512))
            throw new RangeError('Invalid inspect string');
    const offset = args.offset ?? 0, limit = args.limit ?? 24;
    if (typeof offset !== 'number' ||
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        typeof limit !== 'number' ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 64)
        throw new RangeError('Invalid inspect page');
    const { document: d, revision, head: state } = snapshot, a = d.authoring;
    if (session && session.documentRevision !== revision)
        throw new RangeError('Inspect session document revision mismatch');
    const result: Record<string, unknown> = {
        state,
        revision,
        ...(session ? { sessionRevision: session.revision } : {}),
    };
    const axes = (list: readonly {
        parameterId: string;
        keys: ArrayLike<number>;
    }[]) => Object.fromEntries(list.map((axis) => [axis.parameterId, Array.from(axis.keys)]));
    const objects: Record<string, unknown>[] = [
        ...d.meshes.map((m) => {
            const look = a?.appearances?.find((v) => v.meshId === m.id);
            return {
                target: `mesh:${m.id}`,
                name: m.id,
                parent: m.parentId,
                part: look?.partId ?? null,
                visible: look?.visible ?? true,
                forms: m.forms.length,
                axes: axes(m.grid.axes),
                channels: [
                    { channel: 'opacity', value: look?.opacity ?? 1 },
                    { channel: 'drawOrder', value: look?.drawOrder ?? 0 },
                    { channel: 'multiply', value: look?.multiply ?? [1, 1, 1] },
                    { channel: 'screen', value: look?.screen ?? [0, 0, 0] },
                ].map((c) => ({
                    ...c,
                    ...(a?.appearanceForms?.find((f) => f.meshId === m.id)
                        ? { axes: axes(a.appearanceForms.find((f) => f.meshId === m.id)!.axes) }
                        : {}),
                })),
                vertexCount: m.forms[0]!.length / 2,
                triangleCount: m.indices.length / 3,
            };
        }),
        ...(a?.nativeCascade?.deformers.map((n) => ({
            target: `native:${n.id}`,
            name: n.id,
            parent: n.parentId,
            type: n.type,
            coordinateSpace: 'cubism-y-down',
            axes: axes(n.grid.axes),
            forms: n.grid.cells.length,
            channels: ['geometry', 'opacity', 'multiply', 'screen'],
        })) ?? []),
        ...d.rotations.map((r) => ({
            target: `rotation:${r.id}`,
            name: r.id,
            parent: r.parentId,
            visible: true,
            axes: {},
            channels: [
                {
                    channel: 'angle',
                    value: r.transform.angleDegrees,
                    parameter: r.angleParameterId,
                    degreesPerUnit: r.degreesPerUnit,
                },
                { channel: 'scale', value: r.transform.scale },
                { channel: 'flipX', value: r.transform.flipX },
                { channel: 'flipY', value: r.transform.flipY },
                { channel: 'originX', value: r.transform.ox },
                { channel: 'originY', value: r.transform.oy },
            ],
        })),
        ...(a?.parts?.map((p) => ({
            target: `part:${p.id}`,
            name: p.name,
            parent: p.parentId,
            visible: p.visible,
            axes: {},
            channels: [
                { channel: 'opacity', value: p.opacity },
                { channel: 'multiply', value: [1, 1, 1] },
                { channel: 'screen', value: [0, 0, 0] },
            ].map((c) => ({
                ...c,
                ...(a?.partForms?.find((f) => f.partId === p.id)
                    ? { axes: axes(a.partForms.find((f) => f.partId === p.id)!.axes) }
                    : {}),
            })),
        })) ?? []),
    ];
    if (args.target !== undefined && args.scope !== 'glues') {
        if (typeof args.target !== 'string' || !args.target.includes(':'))
            throw new RangeError('Expected kind:id target');
        const found = objects.find((o) => o.target === args.target);
        if (!found)
            throw new RangeError('Unknown or unsupported object target');
        const inherited: Record<string, unknown>[] = [];
        let parent = found.parent;
        const seen = new Set<string>();
        while (typeof parent === 'string') {
            if (seen.has(parent))
                throw new RangeError('Inspect parent cycle');
            seen.add(parent);
            const ancestor = objects.find((o) => o.target ===
                `${String(found.target).startsWith('native:') ? 'native' : String(found.target).startsWith('part:') ? 'part' : 'rotation'}:${parent}`);
            if (!ancestor)
                throw new RangeError('Missing inspect parent');
            const rotation = d.rotations.find((r) => `rotation:${r.id}` === ancestor.target);
            const part = a?.partForms?.find((f) => `part:${f.partId}` === ancestor.target);
            inherited.push({
                target: ancestor.target,
                name: ancestor.name,
                parameters: rotation
                    ? rotation.angleParameterId === null
                        ? []
                        : [rotation.angleParameterId]
                    : (part?.axes.map((axis) => axis.parameterId) ?? []),
            });
            parent = ancestor.parent;
        }
        return {
            ...result,
            ...found,
            inherited,
            ...inspectDiscovery(d, args.target as string, offset, limit),
            ...inspectMorphDiscovery(d, args.target as string, offset, limit),
        };
    }
    const scope = args.scope ?? 'project';
    if (scope === 'workflow')
        return { ...result, workflow: workflowStatus(d) };
    if (scope === 'quality_pairs')
        return { ...result, quality: scanQuality(d, 'pairs') };
    if (scope === 'quality_scan')
        return { ...result, quality: scanQuality(d) };
    if (scope === 'quality')
        return { ...result, quality: qualityReport(d) };
    if (scope === 'project')
        return {
            ...result,
            motionConstraints: getMotionConstraints(d) ?? null,
            project: {
                projectId: snapshot.projectId,
                drawables: d.meshes.length,
                rotationDeformers: d.rotations.length,
                parts: a?.parts?.length ?? 0,
                parameters: d.parameters.length,
                layers: a?.layers.length ?? 0,
                vertexGroups: a?.vertexGroups?.length ?? 0,
                motions: a?.motions?.length ?? 0,
            },
            history: { canUndo: snapshot.canUndo, redoBranches: snapshot.redoBranches },
            coordinateSystem: 'mesh rest-form local units',
        };
    if (scope === 'settings')
        return {
            ...result,
            motionConstraints: getMotionConstraints(d) ?? null,
            canvas: a?.canvas ?? { width: 512, height: 512 },
            contract: 'canvas-metadata-only',
        };
    if (scope === 'preview') {
        if (!session)
            throw new RangeError('Live preview session unavailable');
        return {
            ...result,
            session_revision: session.revision,
            parameters: Object.fromEntries(d.parameters.map((parameter) => [
                parameter.id,
                session.parameters[parameter.id] ?? parameter.defaultValue,
            ])),
            time: session.time,
            persistence: 'ephemeral',
            parameterLocksSupported: true,
            locks: session.parameterLocks,
        };
    }
    let items: Record<string, unknown>[];
    switch (scope) {
        case 'warps':
            items = (a?.warps ?? []).map(({ forms, ...warp }) => ({ ...warp, formCount: forms.length }));
            break;
        case 'glues':
            if (args.target) {
                if (!a?.glues?.some((g) => `glue:${g.id}` === args.target))
                    throw new RangeError('Unknown glue');
                return {
                    ...result,
                    scope,
                    ...inspectMorphDiscovery(d, args.target as string, offset, limit),
                };
            }
            items = (a?.glues ?? []).map(({ pairs, ...glue }) => ({ ...glue, pairCount: pairs.length }));
            break;
        case 'swings':
            items = (a?.swings ?? []).map((s) => ({ ...s }));
            break;
        case 'model_presets':
            items = (a?.modelPresets ?? []).map((p) => ({ ...p }));
            break;
        case 'physics':
            items = (a?.parameterSprings ?? []).map((spring) => ({
                ...spring,
                contract: 'parameter-spring-v1',
            }));
            break;
        case 'bones':
            items = (a?.bones ?? []).map((bone) => ({ ...bone, target: `bone:${bone.id}` }));
            break;
        case 'chains':
            items = (a?.chains ?? []).map((chain) => ({ ...chain, target: `chain:${chain.id}` }));
            break;
        case 'skins':
            items = (a?.skins ?? []).map((skin) => ({
                meshId: skin.meshId,
                mode: skin.mode,
                bones: [
                    ...new Set(skin.vertices.flatMap((vertex) => vertex.map((weight) => weight.boneId))),
                ],
                vertexCount: skin.vertices.length,
            }));
            break;
        case 'poses':
            items = (a?.poses ?? []).map((pose) => ({ ...pose, target: `pose:${pose.id}` }));
            break;
        case 'history':
            items = history.map((node) => ({ ...node, name: node.label ?? node.id }));
            break;
        case 'objects':
            items = objects.map(({ target, name, parent, visible }) => ({
                target,
                name,
                parent,
                visible,
            }));
            break;
        case 'layers':
            items =
                a?.layers.map((l) => ({
                    id: l.id,
                    name: l.name,
                    parent: l.parentId,
                    kind: l.kind,
                    visible: l.visible,
                    opacity: l.opacity,
                    meshId: l.meshId ?? null,
                    tags: l.tags ?? [],
                    classification: resolveLayerTags(l.tags ?? []),
                    classificationOverride: l.classificationOverride ?? null,
                    effectiveClassification: effectiveClassification(d, l.id),
                    pendingClassification: a?.generation?.pendingClassifications[l.id] ?? null,
                })) ?? [];
            break;
        case 'parameters':
            items = d.parameters.map((p) => ({
                id: p.id,
                name: p.name ?? p.id,
                min: p.min,
                max: p.max,
                default: p.defaultValue,
                value: session?.parameters[p.id] ?? p.defaultValue,
                kind: p.kind ?? 'normal',
                repeat: p.repeat ?? false,
            }));
            break;
        case 'vertex_groups':
            items =
                a?.vertexGroups?.map((g) => ({
                    target: `mesh:${g.meshId}`,
                    name: g.name,
                    kind: g.kind,
                    vertices: g.weights.length,
                    nonzero: g.weights.filter((w) => w > 0).length,
                    min: g.weights.reduce((v, w) => Math.min(v, w), Infinity),
                    max: g.weights.reduce((v, w) => Math.max(v, w), -Infinity),
                })) ?? [];
            break;
        default:
            throw new RangeError(`Unsupported inspect scope: ${String(scope)}`);
    }
    if (typeof args.query === 'string') {
        const query = args.query.toLowerCase();
        items = items.filter((item) => [item.id, item.target, item.name, item.meshId].some((value) => typeof value === 'string' && value.toLowerCase().includes(query)));
    }
    return {
        ...result,
        items: items.slice(offset, offset + limit),
        ...(offset + limit < items.length ? { next: offset + limit } : {}),
    };
}
