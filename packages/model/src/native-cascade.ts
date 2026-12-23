import type { ChannelValue } from './channel-value';
import type { CascadeBlendShape } from './cascade-blend';
import type { CascadeChannelOverride, CascadeGeometryOverride } from './cascade-overrides';
import type { EditorDocument } from './document';
export interface CascadeForm {
    origin?: readonly number[];
    angleDegrees?: number;
    scale?: number;
    reflectX?: boolean;
    reflectY?: boolean;
    controlPoints?: readonly number[];
    opacity?: number;
    multiplyColor?: readonly number[];
    screenColor?: readonly number[];
}
export interface NativeCascade {
    coordinateSpace: 'cubism-y-down';
    runtimeCanvas?: {
        width: number;
        height: number;
        originX: number;
        originY: number;
        pixelsPerUnit: number;
        yAxis?: string;
    };
    ownershipOnlyParts?: boolean;
    renderGroups?: readonly (readonly {
        type: string;
        id: string;
    }[])[];
    deformers: readonly {
        id: string;
        parentId: string | null;
        type: 'warp' | 'rotation';
        partId?: string | null;
        enabled?: boolean;
        visible?: boolean;
        channelGrids?: Readonly<Record<string, {
            axes: readonly {
                parameterId: string;
                keys: readonly number[];
            }[];
            cells: readonly {
                coordinate: readonly number[];
                form: ChannelValue;
            }[];
        }>>;
        channelOverrides?: CascadeChannelOverride;
        geometryOverrides?: CascadeGeometryOverride;
        blendShapes?: readonly CascadeBlendShape[];
        baseAngle?: number;
        handleLength?: number;
        rows?: number;
        columns?: number;
        bilinear?: boolean;
        grid: {
            axes: readonly {
                parameterId: string;
                keys: readonly number[];
            }[];
            cells: readonly {
                coordinate: readonly number[];
                form: CascadeForm;
            }[];
        };
    }[];
    bindings: readonly {
        meshId: string;
        parentId: string | null;
        skinPose?: Readonly<Record<string, number>>;
    }[];
}
export function validateNativeCascade(doc: EditorDocument): void {
    const rig = doc.authoring?.nativeCascade;
    if (!rig)
        return;
    const exact = (v: unknown, required: string[], optional: string[] = []) => {
        if (!v ||
            typeof v !== 'object' ||
            Array.isArray(v) ||
            required.some((k) => !(k in v)) ||
            Object.keys(v).some((k) => ![...required, ...optional].includes(k)))
            throw new RangeError(`Invalid native cascade fields: expected ${required.join(',')}; got ${Object.keys(v ?? {}).join(',')}`);
    };
    exact(rig, ['coordinateSpace', 'deformers', 'bindings'], ['runtimeCanvas', 'ownershipOnlyParts', 'renderGroups']);
    if (rig.coordinateSpace !== 'cubism-y-down' ||
        !Array.isArray(rig.deformers) ||
        rig.deformers.length > 256 ||
        !Array.isArray(rig.bindings) ||
        rig.bindings.length > 256)
        throw new RangeError('Native cascade budget/space');
    const ids = new Set<string>();
    let budget = 0;
    for (const n of rig.deformers) {
        exact(n, ['id', 'parentId', 'type', 'grid'], [
            'partId',
            'enabled',
            'visible',
            'baseAngle',
            'handleLength',
            'rows',
            'columns',
            'bilinear',
            'channelOverrides',
            'channelGrids',
            'geometryOverrides',
            'blendShapes',
        ]);
        if (typeof n.id !== 'string' ||
            !n.id ||
            n.id.length > 128 ||
            ids.has(n.id) ||
            !['warp', 'rotation'].includes(n.type))
            throw new RangeError('Native cascade node');
        if (n.partId != null && !doc.authoring?.parts?.some((p) => p.id === n.partId))
            throw new RangeError('Unknown native deformer Part');
        for (const key of ['enabled', 'visible'] as const)
            if (n[key] !== undefined && typeof n[key] !== 'boolean')
                throw new RangeError('Invalid native deformer flag');
        ids.add(n.id);
        if (n.parentId !== null && typeof n.parentId !== 'string')
            throw new RangeError('Native parent ID');
        if (n.baseAngle !== undefined && !Number.isFinite(n.baseAngle))
            throw new RangeError('Native base angle');
        if (n.handleLength !== undefined &&
            (n.type !== 'rotation' ||
                typeof n.handleLength !== 'number' ||
                !Number.isFinite(Math.fround(n.handleLength)) ||
                n.handleLength < 1e-4))
            throw new RangeError('Invalid rotation placement');
        if (n.type === 'warp' &&
            (!Number.isInteger(n.rows) ||
                !Number.isInteger(n.columns) ||
                n.rows! < 1 ||
                n.columns! < 1 ||
                n.rows! > 64 ||
                n.columns! > 64 ||
                typeof n.bilinear !== 'boolean'))
            throw new RangeError('Native warp dimensions');
        if ('geometryOverrides' in n) {
            const o = n.geometryOverrides;
            exact(o, [], n.type === 'rotation' ? ['origin', 'angleDegrees', 'scale'] : ['controlPoints']);
            const numeric = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && Number.isFinite(Math.fround(v));
            const vector = (v: unknown, length: number) => {
                if (!Array.isArray(v) || v.length !== length || Object.keys(v).length !== length)
                    return false;
                for (let i = 0; i < length; i++)
                    if (!Object.prototype.hasOwnProperty.call(v, i) || !numeric(v[i]))
                        return false;
                return true;
            };
            if (!o ||
                ('origin' in o && !vector(o.origin, 2)) ||
                ('angleDegrees' in o && !numeric(o.angleDegrees)) ||
                ('scale' in o && (!numeric(o.scale) || o.scale < 0)) ||
                ('controlPoints' in o && !vector(o.controlPoints, 2 * (n.rows! + 1) * (n.columns! + 1))))
                throw new RangeError('Invalid native geometry override');
        }
        if (n.channelOverrides) {
            exact(n.channelOverrides, [], ['opacity', 'multiplyColor', 'screenColor', 'reflectX', 'reflectY']);
            const o = n.channelOverrides;
            if (o.opacity !== undefined &&
                (!Number.isFinite(o.opacity) || o.opacity < 0 || o.opacity > 1))
                throw new RangeError('Native override opacity');
            for (const k of ['multiplyColor', 'screenColor'] as const)
                if (o[k] !== undefined &&
                    (!Array.isArray(o[k]) ||
                        o[k]!.length !== 4 ||
                        o[k]!.some((v: number) => !Number.isFinite(v) || v < 0 || v > 1)))
                    throw new RangeError('Native override color');
            for (const k of ['reflectX', 'reflectY'] as const)
                if (o[k] !== undefined && (n.type !== 'rotation' || typeof o[k] !== 'boolean'))
                    throw new RangeError('Native override flag');
        }
        if (n.channelGrids !== undefined) {
            exact(n.channelGrids, [], ['opacity', 'multiplyColor', 'screenColor', 'reflectX', 'reflectY']);
            for (const [channel, grid] of Object.entries(n.channelGrids as NonNullable<NativeCascade['deformers'][number]['channelGrids']>)) {
                exact(grid, ['axes', 'cells']);
                if (!Array.isArray(grid.axes) || grid.axes.length > 8 || !Array.isArray(grid.cells))
                    throw new RangeError('Native channel grid');
                let count = 1;
                const params = new Set<string>();
                for (const axis of grid.axes) {
                    exact(axis, ['parameterId', 'keys']);
                    const p = doc.parameters.find((p) => p.id === axis.parameterId);
                    if (!p ||
                        params.has(axis.parameterId) ||
                        !Array.isArray(axis.keys) ||
                        !axis.keys.length ||
                        axis.keys.some((k: number, i: number) => typeof k !== 'number' ||
                            !Number.isFinite(Math.fround(k)) ||
                            k < p.min ||
                            k > p.max ||
                            Math.fround(k) < p.min ||
                            Math.fround(k) > p.max ||
                            (i > 0 && Math.fround(k) <= Math.fround(axis.keys[i - 1]!))))
                        throw new RangeError('Native channel axis');
                    params.add(axis.parameterId);
                    count *= axis.keys.length;
                    if (!Number.isSafeInteger(count) || count > 65536)
                        throw new RangeError('Native channel grid budget');
                }
                budget += count;
                if (budget > 262144 || grid.cells.length > count)
                    throw new RangeError('Native channel global budget');
                const coords = new Set<string>();
                const renderValue = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
                for (const cell of grid.cells) {
                    exact(cell, ['coordinate', 'form']);
                    if (!Array.isArray(cell.coordinate) ||
                        cell.coordinate.length !== grid.axes.length ||
                        cell.coordinate.some((v: number, i: number) => !Number.isInteger(v) || v < 0 || v >= grid.axes[i]!.keys.length) ||
                        coords.has(cell.coordinate.join(',')))
                        throw new RangeError('Native channel coordinate');
                    coords.add(cell.coordinate.join(','));
                    if (channel === 'reflectX' || channel === 'reflectY') {
                        exact(cell.form, ['kind', 'flag']);
                        if (cell.form.kind !== 'Flag' || typeof cell.form.flag !== 'boolean')
                            throw new RangeError('Native channel flag');
                    }
                    else if (channel === 'opacity') {
                        exact(cell.form, ['kind', 'value']);
                        if (cell.form.kind !== 'Scalar' || !renderValue(cell.form.value))
                            throw new RangeError('Native channel scalar');
                    }
                    else {
                        exact(cell.form, ['kind', 'color']);
                        if (cell.form.kind !== 'Color')
                            throw new RangeError('Native channel color kind');
                        exact(cell.form.color, ['red', 'green', 'blue']);
                        if (!Object.values(cell.form.color).every(renderValue))
                            throw new RangeError('Native channel color');
                    }
                }
            }
        }
        exact(n.grid, ['axes', 'cells']);
        if (!Array.isArray(n.grid.axes) || !Array.isArray(n.grid.cells) || n.grid.axes.length > 8)
            throw new RangeError('Native grid');
        let count = 1;
        const params = new Set<string>();
        for (const a of n.grid.axes) {
            exact(a, ['parameterId', 'keys']);
            const p = doc.parameters.find((p) => p.id === a.parameterId);
            if (!p ||
                params.has(a.parameterId) ||
                !Array.isArray(a.keys) ||
                !a.keys.length ||
                a.keys.some((k: number, i: number) => !Number.isFinite(k) || k < p.min || k > p.max || (i > 0 && k <= a.keys[i - 1]!)))
                throw new RangeError('Native axis');
            params.add(a.parameterId);
            count *= a.keys.length;
        }
        if (!Number.isSafeInteger(count) || count > 65536 || count !== n.grid.cells.length)
            throw new RangeError('Native grid budget/completeness');
        const coords = new Set<string>();
        for (const c of n.grid.cells) {
            exact(c, ['coordinate', 'form']);
            if (!Array.isArray(c.coordinate) ||
                c.coordinate.length !== n.grid.axes.length ||
                c.coordinate.some((k: number, i: number) => !Number.isInteger(k) || k < 0 || k >= n.grid.axes[i]!.keys.length) ||
                coords.has(c.coordinate.join(',')))
                throw new RangeError('Native coordinate');
            coords.add(c.coordinate.join(','));
            exact(c.form, [], [
                'origin',
                'angleDegrees',
                'scale',
                'reflectX',
                'reflectY',
                'controlPoints',
                'opacity',
                'multiplyColor',
                'screenColor',
            ]);
            const f = c.form;
            for (const key of ['angleDegrees', 'scale', 'opacity'] as const)
                if (f[key] !== undefined &&
                    (!Number.isFinite(f[key]) || (key === 'opacity' && (f[key]! < 0 || f[key]! > 1))))
                    throw new RangeError('Native scalar');
            for (const key of ['reflectX', 'reflectY'] as const)
                if (f[key] !== undefined && typeof f[key] !== 'boolean')
                    throw new RangeError('Native flag');
            for (const [key, len] of [
                ['origin', 2],
                ['multiplyColor', 4],
                ['screenColor', 4],
                ['controlPoints', n.type === 'warp' ? 2 * (n.rows! + 1) * (n.columns! + 1) : 0],
            ] as const) {
                const value = f[key];
                if (value !== undefined &&
                    (!Array.isArray(value) || value.length !== len || value.some((v) => !Number.isFinite(v))))
                    throw new RangeError('Native vector');
                if ((key === 'multiplyColor' || key === 'screenColor') &&
                    value?.some((v: number) => v < 0 || v > 1))
                    throw new RangeError('Native color range');
                budget += value?.length ?? 0;
            }
            if (n.type === 'warp' && !f.controlPoints)
                throw new RangeError('Missing native control points');
            if (budget > 2000000)
                throw new RangeError('Native geometry budget');
        }
    }
    for (const node of rig.deformers) {
        if (node.blendShapes === undefined)
            continue;
        if (!Array.isArray(node.blendShapes) || node.blendShapes.length > 64)
            throw new RangeError('Native blendshape budget');
        const seen = new Set<string>();
        for (const b of node.blendShapes) {
            exact(b, ['id', 'parameterId', 'keys', 'neutralIndex', 'forms'], ['limits']);
            const p = doc.parameters.find((p) => p.id === b.parameterId);
            if (!p ||
                typeof b.id !== 'string' ||
                !b.id ||
                seen.has(b.id) ||
                !Array.isArray(b.keys) ||
                !Array.isArray(b.forms) ||
                b.keys.length > 64 ||
                b.keys.length !== b.forms.length ||
                !Number.isInteger(b.neutralIndex) ||
                b.neutralIndex < 0 ||
                b.neutralIndex >= b.keys.length ||
                b.keys[b.neutralIndex] !== 0 ||
                b.keys.some((v: number, i: number) => !Number.isFinite(v) || (i > 0 && v <= b.keys[i - 1]!)))
                throw new RangeError('Invalid native blendshape');
            seen.add(b.id);
            if (b.forms[b.neutralIndex] !== null)
                throw new RangeError('Native neutral blend form must be null');
            for (const form of b.forms) {
                if (form === null)
                    continue;
                const testNode = {
                    ...node,
                    blendShapes: undefined,
                    grid: { axes: [], cells: [{ coordinate: [], form }] },
                };
                delete testNode.blendShapes;
                validateNativeCascade({
                    ...doc,
                    authoring: {
                        ...doc.authoring!,
                        nativeCascade: { ...rig, deformers: [{ ...testNode, parentId: null }], bindings: [] },
                    },
                });
            }
            if (b.limits !== undefined) {
                if (!Array.isArray(b.limits) || b.limits.length > 16)
                    throw new RangeError('Native blend limits');
                for (const l of b.limits) {
                    exact(l, ['parameterId', 'points']);
                    if (!doc.parameters.some((p) => p.id === l.parameterId) ||
                        !Array.isArray(l.points) ||
                        !l.points.length ||
                        l.points.length > 64)
                        throw new RangeError('Native blend limit');
                    for (let i = 0; i < l.points.length; i++) {
                        const v = l.points[i]!;
                        exact(v, ['value', 'weight']);
                        if (!Number.isFinite(v.value) ||
                            !Number.isFinite(v.weight) ||
                            v.weight < 0 ||
                            v.weight > 1 ||
                            (i > 0 && v.value <= l.points[i - 1]!.value))
                            throw new RangeError('Native blend limit point');
                    }
                }
            }
        }
    }
    const visiting = new Set<string>(), done = new Set<string>();
    const visit = (id: string) => {
        if (done.has(id))
            return;
        const n = rig.deformers.find((n) => n.id === id);
        if (!n)
            throw new RangeError('Missing native parent');
        if (visiting.has(id))
            throw new RangeError('Native cascade cycle');
        visiting.add(id);
        if (n.parentId !== null)
            visit(n.parentId);
        visiting.delete(id);
        done.add(id);
    };
    for (const n of rig.deformers)
        visit(n.id);
    const meshes = new Set<string>();
    for (const b of rig.bindings) {
        exact(b, ['meshId', 'parentId'], ['skinPose']);
        if (b.skinPose !== undefined) {
            if (!b.skinPose ||
                typeof b.skinPose !== 'object' ||
                Array.isArray(b.skinPose) ||
                Object.entries(b.skinPose).some(([id, value]) => {
                    const p = doc.parameters.find((p) => p.id === id);
                    return (!p ||
                        typeof value !== 'number' ||
                        !Number.isFinite(value) ||
                        value < p.min ||
                        value > p.max);
                }))
                throw new RangeError('Invalid skin bind pose');
        }
        const m = doc.meshes.find((m) => m.id === b.meshId);
        if (!m || meshes.has(b.meshId) || (b.parentId !== null && !ids.has(b.parentId)))
            throw new RangeError('Native binding');
        meshes.add(b.meshId);
        if (m.parentId !== null || doc.authoring?.warps?.some((w) => w.meshIds.includes(m.id)))
            throw new RangeError('Ambiguous native/legacy geometry binding');
    }
}
