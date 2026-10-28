import type { EditorDocument } from '../../model/src/document';
export function inspectDiscovery(d: EditorDocument, target: string, offset: number, limit: number) {
    const mesh = d.meshes.find((m) => target === `mesh:${m.id}`);
    const native = d.authoring?.nativeCascade?.deformers.find((n) => target === `native:${n.id}`);
    if (!mesh && !native)
        return {};
    const axes = mesh?.grid.axes ?? native!.grid.axes;
    const count = mesh?.forms.length ?? native!.grid.cells.length;
    const cells = Array.from({ length: Math.min(limit, Math.max(0, count - offset)) }, (_, i) => {
        const index = offset + i;
        let remainder = index;
        const coordinate = native?.grid.cells[index]?.coordinate ??
            axes.map((axis) => {
                const key = remainder % axis.keys.length;
                remainder = Math.floor(remainder / axis.keys.length);
                return key;
            });
        return {
            index,
            coordinate,
            parameters: Object.fromEntries(axes.map((axis, j) => [axis.parameterId, axis.keys[coordinate[j]!]!])),
            ...(native ? { channels: Object.keys(native.grid.cells[index]!.form) } : {}),
        };
    });
    return {
        discovery: {
            contract: 'direct-authoring-v1',
            references: {
                id: mesh?.id ?? native!.id,
                parent: (mesh ? mesh.parentId : native!.parentId) ?? null,
                parameters: axes.map((axis) => ({
                    id: axis.parameterId,
                    definition: d.parameters.find((p) => p.id === axis.parameterId) ?? null,
                })),
            },
            ...(native
                ? {
                    pendingGeometry: {
                        scope: 'selected-node-all-forms',
                        semantics: 'replace-not-merge',
                        value: native.geometryOverrides ?? null,
                        fields: native.type === 'rotation'
                            ? ['origin', 'angleDegrees', 'scale']
                            : ['controlPoints'],
                        lengths: native.type === 'rotation'
                            ? { origin: 2 }
                            : { controlPoints: native.grid.cells[0]?.form.controlPoints?.length ?? 0 },
                        operation: {
                            tool: 'deform',
                            mode: 'native_geometry',
                            guard: 'state',
                            target: `native:${native.id}`,
                            valueField: 'geometry',
                            clearValue: null,
                        },
                    },
                }
                : {}),
            geometry: {
                coordinateSpace: mesh ? 'mesh-local' : 'cubism-y-down',
                layer: 'stored-form-before-parent-and-runtime-overrides',
                addressing: mesh ? 'flat-form-index' : 'axis-key-indices-not-parameter-values',
                forms: { total: count, offset, items: cells },
            },
            operations: mesh
                ? [
                    {
                        tool: 'workspace.execute',
                        guard: 'revision',
                        command: 'mesh.form',
                        idField: 'meshId',
                        formField: 'form',
                        valuesField: 'positions',
                        valueCount: mesh.forms[0]!.length,
                    },
                ]
                : [
                    {
                        tool: 'deform',
                        guard: 'state',
                        mode: 'native_form',
                        targetField: 'target',
                        coordinateField: 'coordinate',
                        valuesField: 'form',
                        schema: 'deform.inputSchema.oneOf native_form',
                    },
                ],
            boundaries: [
                'Operations listed here are direct geometry entry points, not an exhaustive tool inventory.',
                'Use current inspect state for mutation; schemas remain authoritative for strict inputs.',
                'Preview parameters and inherited transforms are not stored form coordinates.',
                ...(mesh
                    ? ['Mesh form edits do not bake or clear pending runtime overrides.']
                    : [
                        'Native nodes are not mesh vertex targets; patch an existing cell or use native_grid to change axes.',
                    ]),
            ],
        },
    };
}
