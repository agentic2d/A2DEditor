import type { EditorDocument } from '../../model/src/document';
export function inspectMorphDiscovery(d: EditorDocument, target: string, offset: number, limit: number) {
    const [kind, ...rest] = target.split(':');
    const id = rest.join(':');
    if (!['mesh', 'part', 'glue', 'native'].includes(kind!))
        return {};
    const a = d.authoring;
    const native = a?.nativeCascade?.deformers.find((n) => kind === 'native' && n.id === id);
    const bindings = native
        ? (native.blendShapes ?? []).map(({ id, ...binding }) => ({ id, binding }))
        : (a?.objectBlendShapes ?? [])
            .filter((s) => s.target.kind === kind && s.target.id === id)
            .map((s) => ({ id: s.id, binding: s.binding }));
    const glues = (a?.glues ?? []).filter((g) => (kind === 'glue' && g.id === id) || (kind === 'mesh' && [g.meshA, g.meshB].includes(id)));
    const nestedLimit = Math.min(limit, 8);
    const page = <T>(items: readonly T[]) => ({
        total: items.length,
        offset,
        nextOffset: offset + nestedLimit < items.length ? offset + nestedLimit : null,
        items: items.slice(offset, offset + nestedLimit),
    });
    return {
        morphDiscovery: {
            contract: 'object-morph-v1',
            target: { kind, id },
            bindings: page(bindings.map(({ id, binding: b }) => ({
                bindingId: id,
                parameterId: b.parameterId,
                definition: d.parameters.find((p) => p.id === b.parameterId) ?? null,
                neutralIndex: b.neutralIndex,
                keyCount: b.keys.length,
                keys: page(b.keys.map((value, index) => ({
                    index,
                    value,
                    neutral: index === b.neutralIndex,
                    channels: Object.keys(b.forms[index] ?? {}),
                    nullForm: b.forms[index] === null,
                }))),
                limits: page((b.limits ?? []).map((l) => ({
                    parameterId: l.parameterId,
                    definition: d.parameters.find((p) => p.id === l.parameterId) ?? null,
                    points: page(l.points),
                }))),
            }))),
            operations: {
                tool: 'deform',
                mode: 'morph',
                actions: ['put', 'patch_key', 'set_limits', 'remove'],
                guards: ['current state required', 'binding target must exist', 'validation before commit'],
                coordinates: native ? 'cubism-y-down' : 'mesh-local positions; scalar/color channels',
                semantics: {
                    put: 'replace whole binding; creates if absent',
                    patch_key: 'replace whole form at zero-based discovered index; null clears form',
                    set_limits: 'replace all limit curves',
                    remove: 'remove binding only',
                },
                restrictions: native
                    ? 'native form channels depend on node type; neutral form is null'
                    : 'mesh: positions/opacity/drawOrder/multiply/screen; part: opacity/drawOrder/multiply/screen; glue: intensity; neutral form is null',
            },
            supportedOperations: [
                {
                    tool: 'deform',
                    mode: native ? 'native_channels' : 'object_channels',
                    guard: 'current state; strict target channel validation',
                    semantics: native
                        ? 'replace selected node pending channels; channels=null clears'
                        : 'entries replaces ALL workspace object overrides; entries=null clears ALL; preserve other entries explicitly',
                    coordinates: 'positions are absolute mesh-local; native channels have no geometry',
                    restrictions: native
                        ? 'opacity/multiply/screen'
                        : 'mesh: positions/visible/culling/invertMask/opacity/drawOrder/multiply/screen; part: visible/opacity/drawOrder/multiply/screen; glue: intensity',
                },
            ],
            pendingOverrides: native
                ? {
                    geometry: native.geometryOverrides
                        ? {
                            fields: Object.keys(native.geometryOverrides),
                            source: 'discovery.pendingGeometry',
                        }
                        : null,
                    channels: native.channelOverrides ?? null,
                }
                : (() => {
                    const channels = a?.objectChannelOverrides?.find((o) => o.target.kind === kind && o.target.id === id)?.channels;
                    if (!channels)
                        return null;
                    const { positions, ...scalars } = channels;
                    return {
                        ...scalars,
                        ...(positions
                            ? { positions: { count: positions.length, values: page(positions) } }
                            : {}),
                    };
                })(),
        },
        glueReferences: {
            ...page(glues.map((g) => ({
                id: g.id,
                target: `glue:${g.id}`,
                meshA: `mesh:${g.meshA}`,
                meshB: `mesh:${g.meshB}`,
                intensity: g.intensity,
                pendingOverrides: a?.objectChannelOverrides?.find((o) => o.target.kind === 'glue' && o.target.id === g.id)
                    ?.channels ?? null,
                pairs: page(g.pairs),
                morphBindings: page((a?.objectBlendShapes ?? [])
                    .filter((s) => s.target.kind === 'glue' && s.target.id === g.id)
                    .map((s) => s.id)),
            }))),
            safety: 'Default topology edits reject lost glue pairs. Explicit seamPolicy=drop-pairs can drop pairs; emptyGluePolicy=remove rejects referenced glue, cascade removes empty glue plus its object morphs and pending overrides. No implicit reference repair.',
        },
    };
}
