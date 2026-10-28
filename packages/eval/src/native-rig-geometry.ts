import { drawablePositionsAt, warpControlPointsAt, rotationFormAt } from './pose-sampling';
import { createGrid } from '../../model/src/grid';
import { buildDeformerCascade, type CascadeNode } from './deformer-cascade';
export interface RigGrid<T> {
    axes: readonly {
        parameterId: string;
        keys: readonly number[];
    }[];
    cells: readonly {
        coordinate: readonly number[];
        form: T;
    }[];
}
export type GeometryForm = {
    multiplyColor?: readonly number[];
    screenColor?: readonly number[];
    opacity?: number;
    origin?: readonly number[];
    angleDegrees?: number;
    scale?: number;
    reflectX?: boolean;
    reflectY?: boolean;
    controlPoints?: readonly number[];
    vertexOffsets?: readonly number[];
};
export interface NativeGeometryRig {
    parameters: readonly {
        id: string;
        minimum: number;
        maximum: number;
        default: number;
    }[];
    deformers: readonly {
        id: string;
        parentId: string | null;
        type: 'warp' | 'rotation';
        baseAngle?: number;
        rows?: number;
        columns?: number;
        bilinear?: boolean;
        grid: RigGrid<GeometryForm>;
    }[];
    drawables: readonly {
        id: string;
        parentId: string | null;
        positions: readonly number[];
        grid: RigGrid<GeometryForm>;
    }[];
}
export function rigForms<T>(input: RigGrid<T>): T[] {
    const grid = createGrid(input.axes), result: T[] = Array(grid.cellCount);
    for (const cell of input.cells) {
        if (cell.coordinate.length !== grid.axes.length)
            throw new RangeError('Rig coordinate dimension');
        let linear = 0;
        for (let i = 0; i < cell.coordinate.length; i++) {
            const index = cell.coordinate[i]!;
            if (!Number.isInteger(index) || index < 0 || index >= grid.axes[i]!.keys.length)
                throw new RangeError('Rig coordinate');
            linear += index * grid.axes.slice(0, i).reduce((n, a) => n * a.keys.length, 1);
        }
        if (result[linear] !== undefined)
            throw new RangeError('Duplicate rig cell');
        result[linear] = cell.form;
    }
    for (let i = 0; i < result.length; i++)
        if (result[i] === undefined)
            throw new RangeError('Incomplete rig grid');
    return result;
}
export function evaluateNativeRigNodes(rig: NativeGeometryRig, input: Readonly<Record<string, number>> = {}) {
    const values: Record<string, number> = {};
    for (const p of rig.parameters) {
        const value = input[p.id] ?? p.default;
        if (!Number.isFinite(value))
            throw new RangeError('Invalid rig parameter');
        values[p.id] = Math.fround(Math.max(p.minimum, Math.min(p.maximum, value)));
    }
    const nodes: CascadeNode[] = rig.deformers.map((node) => {
        const cells = rigForms(node.grid), grid = createGrid(node.grid.axes);
        const poseGrid = <T>(adapt: (form: GeometryForm) => T) => ({
            axes: grid.axes,
            cells: node.grid.cells.map((cell) => ({
                coordinate: cell.coordinate,
                form: adapt(cell.form),
            })),
        });
        const value = (id: string) => values[id] ?? 0;
        if (node.type === 'warp') {
            const cp = warpControlPointsAt(poseGrid((form) => ({
                controlPoints: Float32Array.from(form.controlPoints ?? []),
            })), value);
            if (!cp)
                throw new RangeError('Missing warp form');
            return {
                id: node.id,
                parentId: node.parentId,
                type: 'warp',
                cols: node.columns!,
                rows: node.rows!,
                bilinear: node.bilinear ?? false,
                controlPoints: cp,
            };
        }
        const form = rotationFormAt(poseGrid((form) => ({
            originX: form.origin?.[0] ?? 0,
            originY: form.origin?.[1] ?? 0,
            angle: form.angleDegrees ?? 0,
            scale: form.scale ?? 1,
        })), value);
        if (!form)
            throw new RangeError('Missing rotation form');
        let floor = 0;
        for (let i = 0; i < grid.axes.length; i++) {
            const a = grid.axes[i]!;
            const value = values[a.parameterId]!;
            let j = 0;
            while (j + 1 < a.keys.length && a.keys[j + 1]! <= value)
                j++;
            floor += j * grid.axes.slice(0, i).reduce((n, a) => n * a.keys.length, 1);
        }
        return {
            id: node.id,
            parentId: node.parentId,
            type: 'rotation',
            transform: {
                ox: form.originX,
                oy: form.originY,
                angleDegrees: Math.fround((node.baseAngle ?? 0) + form.angle),
                scale: form.scale,
                flipX: cells[floor]!.reflectX ?? false,
                flipY: cells[floor]!.reflectY ?? false,
            },
        };
    });
    return { nodes, values };
}
export function evaluateNativeRigWorlds(rig: NativeGeometryRig, input: Readonly<Record<string, number>> = {}) {
    const { nodes, values } = evaluateNativeRigNodes(rig, input);
    return { worlds: buildDeformerCascade(nodes), values };
}
export function evaluateNativeRigGeometry(rig: NativeGeometryRig, input: Readonly<Record<string, number>> = {}) {
    const { worlds, values } = evaluateNativeRigWorlds(rig, input);
    return rig.drawables.map((mesh) => {
        rigForms(mesh.grid);
        const local = drawablePositionsAt({
            mesh: { positions: new Float32Array(mesh.positions) },
            geometryGrid: {
                axes: createGrid(mesh.grid.axes).axes,
                cells: mesh.grid.cells.map((cell) => ({
                    coordinate: cell.coordinate,
                    form: {
                        positionDeltas: new Float32Array(cell.form.vertexOffsets ?? mesh.positions.map(() => 0)),
                    },
                })),
            },
        }, (id) => values[id] ?? 0);
        if (!local || local.length !== mesh.positions.length)
            throw new RangeError('Invalid mesh form');
        const positions = new Float32Array(local.length);
        const world = mesh.parentId === null ? undefined : worlds.get(mesh.parentId);
        if (mesh.parentId !== null && !world)
            throw new RangeError('Missing mesh parent');
        for (let i = 0; i < positions.length; i += 2) {
            const x = local[i]!, y = local[i + 1]!;
            const p = world?.apply(x, y) ?? [x, y];
            positions[i] = p[0]!;
            positions[i + 1] = -p[1]!;
        }
        return { id: mesh.id, positions };
    });
}
