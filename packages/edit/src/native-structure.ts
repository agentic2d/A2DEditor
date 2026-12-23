import { prepareSelectionDeformer, type DeformerSelection } from './selection-deformer';
import { applyCommand } from './commands/registry';
import { initBezierControls } from './bezier-warp';
import { boxPoint, deformerBounds, type PlacementBounds } from './deformer-placement';
import { insertDeformer } from './insert-deformer';
import type { EditorKernel } from './kernel';
import type { NativeCascade } from '../../model/src/native-cascade';
export type NativeStructureRequest = {
    mode: 'create';
    id: string;
    kind: 'warp' | 'rotation';
    parentId: string | null;
    partId?: string;
    above?: {
        id: string;
        pose: Readonly<Record<string, number>>;
    };
    columns?: number;
    rows?: number;
    bounds?: PlacementBounds;
    bezier?: {
        rows: number;
        columns: number;
    };
    pivot?: readonly [
        number,
        number
    ];
    direction?: number;
    handleLength?: number;
    selection?: DeformerSelection;
} | {
    mode: 'parent';
    id: string;
    parentId: string | null;
} | {
    mode: 'bind';
    meshId: string;
    parentId: string | null;
    detach?: boolean;
} | {
    mode: 'remove';
    id: string;
};
export type DeformerCreation = Extract<NativeStructureRequest, {
    mode: 'create';
}>;
export function editNativeStructure(kernel: EditorKernel, revision: number, request: NativeStructureRequest) {
    const before = kernel.inspect();
    if (before.revision !== revision)
        throw new RangeError('Document changed');
    const doc = before.document;
    const cascade: NativeCascade = structuredClone(doc.authoring?.nativeCascade ?? {
        coordinateSpace: 'cubism-y-down',
        deformers: [],
        bindings: [],
    });
    if (request.mode === 'create') {
        const all = [
            ...doc.meshes,
            ...doc.rotations,
            ...(doc.authoring?.parts ?? []),
            ...(doc.authoring?.layers ?? []),
            ...(doc.authoring?.bones ?? []),
            ...cascade.deformers,
        ];
        if (!request.id.trim() || all.some((n) => n.id === request.id))
            throw new RangeError('Object ID must be unique');
        const columns = request.columns ?? 1, rows = request.rows ?? 1;
        if (request.kind === 'warp' &&
            (!Number.isInteger(columns) ||
                !Number.isInteger(rows) ||
                columns < 1 ||
                rows < 1 ||
                columns > 64 ||
                rows > 64))
            throw new RangeError('Warp dimensions must be integers in [1,64]');
        if (request.above && request.selection)
            throw new RangeError('Invalid deformer insertion');
        const wrapped = request.above
            ? deformerBounds(doc, request.above.id, request.above.pose)
            : undefined;
        const { pivot = wrapped ? boxPoint(wrapped, 'body') : [0, 0], direction = 0, handleLength, } = request;
        if (request.kind === 'rotation' &&
            (pivot.length !== 2 ||
                ![...pivot, direction].every((n) => Number.isFinite(n) && Number.isFinite(Math.fround(n))) ||
                (handleLength !== undefined &&
                    (!Number.isFinite(Math.fround(handleLength)) || handleLength < 1e-4))))
            throw new RangeError('Invalid rotation placement');
        const controlPoints: number[] = [];
        if (request.kind === 'warp') {
            const { x, y, width, height } = request.bounds ??
                wrapped ?? { x: 0, y: 0, width: 1, height: 1 };
            if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0)
                throw new RangeError('Invalid warp placement');
            for (let r = 0; r <= rows; r++)
                for (let c = 0; c <= columns; c++)
                    controlPoints.push(x + (width * c) / columns, y + (height * r) / rows);
        }
        cascade.deformers = [
            ...cascade.deformers,
            {
                id: request.id,
                parentId: request.parentId,
                ...(request.partId ? { partId: request.partId } : {}),
                type: request.kind,
                ...(request.kind === 'warp'
                    ? { columns, rows, bilinear: true }
                    : { baseAngle: direction, ...(handleLength === undefined ? {} : { handleLength }) }),
                grid: {
                    axes: [],
                    cells: [
                        {
                            coordinate: [],
                            form: request.kind === 'warp'
                                ? { controlPoints }
                                : {
                                    origin: [...pivot],
                                    angleDegrees: 0,
                                    scale: 1,
                                    reflectX: false,
                                    reflectY: false,
                                },
                        },
                    ],
                },
            },
        ];
        if (request.selection || request.bezier || request.above) {
            let next = request.above
                ? insertDeformer(doc, cascade, request.above)
                : request.selection
                    ? prepareSelectionDeformer(doc, cascade, request.selection)
                    : {
                        ...doc,
                        authoring: {
                            ...(doc.authoring ?? {
                                canvas: { width: 512, height: 512 },
                                layers: [],
                                bones: [],
                            }),
                            nativeCascade: cascade,
                        },
                    };
            if (request.bezier) {
                const points = cascade.deformers.at(-1)!.grid.cells[0]!.form.controlPoints;
                if (!points)
                    throw new RangeError('Invalid warp placement');
                const state = initBezierControls(points, rows, columns, request.bezier.rows, request.bezier.columns);
                next = applyCommand(next, {
                    type: 'native_cascade.bezier',
                    id: request.id,
                    cell: 0,
                    state,
                });
            }
            return kernel.commitPrepared(revision, next, `Create ${request.kind} deformer`);
        }
    }
    else if (request.mode === 'parent') {
        if (!cascade.deformers.some((n) => n.id === request.id))
            throw new RangeError('Missing native deformer');
        cascade.deformers = cascade.deformers.map((n) => n.id === request.id ? { ...n, parentId: request.parentId } : n);
    }
    else if (request.mode === 'bind') {
        if (!doc.meshes.some((n) => n.id === request.meshId))
            throw new RangeError('Missing mesh');
        cascade.bindings = cascade.bindings.filter((b) => b.meshId !== request.meshId);
        if (!request.detach)
            cascade.bindings = [
                ...cascade.bindings,
                { meshId: request.meshId, parentId: request.parentId },
            ];
    }
    else {
        if (!cascade.deformers.some((n) => n.id === request.id))
            throw new RangeError('Missing native deformer');
        if (cascade.deformers.some((n) => n.parentId === request.id) ||
            cascade.bindings.some((b) => b.parentId === request.id))
            throw new RangeError('Deformer is referenced: detach children and mesh bindings first');
        cascade.deformers = cascade.deformers.filter((n) => n.id !== request.id);
    }
    return kernel.executeInput(revision, [
        ...(!doc.authoring ? [{ type: 'canvas.settings', width: 512, height: 512 }] : []),
        { type: 'native_cascade.put', cascade },
    ]);
}
