import type { EditorKernel } from './kernel';
import type { NativeCascade } from '../../model/src/native-cascade';
export type NativeStructureRequest = {
    mode: 'create';
    id: string;
    kind: 'warp' | 'rotation';
    parentId: string | null;
    columns?: number;
    rows?: number;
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
        const controlPoints: number[] = [];
        if (request.kind === 'warp')
            for (let y = 0; y <= rows; y++)
                for (let x = 0; x <= columns; x++)
                    controlPoints.push(x / columns, y / rows);
        cascade.deformers = [
            ...cascade.deformers,
            {
                id: request.id,
                parentId: request.parentId,
                type: request.kind,
                ...(request.kind === 'warp' ? { columns, rows, bilinear: true } : {}),
                grid: {
                    axes: [],
                    cells: [
                        {
                            coordinate: [],
                            form: request.kind === 'warp'
                                ? { controlPoints }
                                : { origin: [0, 0], angleDegrees: 0, scale: 1, reflectX: false, reflectY: false },
                        },
                    ],
                },
            },
        ];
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
