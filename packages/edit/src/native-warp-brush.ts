import type { EditorDocument } from '../../model/src/document';
import { exact, number, text } from './commands/schema';
import { prepareMeshBrushSculpt } from './mesh-brush-sculpt';
import { parseNativeFormCommand } from './native-form-tool';
export function previewNativeWarpBrush(doc: EditorDocument, input: unknown, step?: (command: ReturnType<typeof parseNativeFormCommand>, index: number) => void) {
    exact(input, [
        'targetId',
        'coordinate',
        'tip',
        'strength',
        'samples',
        'connected',
        'brushAction',
        'shrink',
        'vertices',
        'smooth',
        'sampleSmooth',
    ]);
    const targetId = text(input.targetId), node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === targetId);
    if (!node || node.type !== 'warp')
        throw new RangeError('Native warp required');
    if (node.geometryOverrides?.controlPoints !== undefined)
        throw new RangeError('Clear pending warp geometry');
    if (!Array.isArray(input.coordinate) || input.coordinate.length !== node.grid.axes.length)
        throw new RangeError('Exact native coordinate required');
    const coordinate = input.coordinate.map((v, i) => {
        const n = number(v);
        if (!Number.isInteger(n) || n < 0 || n >= node.grid.axes[i]!.keys.length)
            throw new RangeError('Invalid coordinate');
        return n;
    });
    const cell = node.grid.cells.find((c) => c.coordinate.length === coordinate.length &&
        c.coordinate.every((v, i) => v === coordinate[i]));
    const rows = node.rows!, columns = node.columns!, points = cell?.form.controlPoints;
    if (!points ||
        !Number.isInteger(rows) ||
        !Number.isInteger(columns) ||
        rows < 1 ||
        columns < 1 ||
        rows > 64 ||
        columns > 64 ||
        points.length !== (rows + 1) * (columns + 1) * 2)
        throw new RangeError('Invalid warp lattice');
    const triangles: number[] = [];
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns; c++) {
            const a = r * (columns + 1) + c, b = a + 1, d = a + columns + 1, e = d + 1;
            triangles.push(a, b, e, a, e, d);
        }
    const mesh = {
        id: 'brush-adapter',
        parentId: null,
        grid: { axes: [], cellCount: 1 },
        forms: [Float32Array.from(points)],
        indices: Uint16Array.from(triangles),
    };
    const virtual: EditorDocument = { ...doc, meshes: [mesh], authoring: undefined };
    const preview = prepareMeshBrushSculpt(virtual, {
        meshId: mesh.id,
        keys: {},
        tip: input.tip,
        strength: input.strength,
        ...(input.sampleSmooth !== undefined ? { sampleSmooth: input.sampleSmooth } : {}),
        ...(input.smooth !== undefined ? { smooth: input.smooth } : {}),
        samples: input.samples,
        ...(input.vertices === undefined ? {} : { vertices: input.vertices }),
        ...(input.connected === undefined ? {} : { connected: input.connected }),
        ...(input.brushAction === undefined ? {} : { brushAction: input.brushAction }),
        ...(input.shrink === undefined ? {} : { shrink: input.shrink }),
    }, { rows, columns }, targetId, step ? (positions, index) => step(command(positions), index) : undefined);
    function command(positions: Float32Array) {
        return parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId,
            coordinate,
            form: { controlPoints: Array.from(positions) },
        });
    }
    return {
        command: parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId,
            coordinate,
            form: { controlPoints: Array.from(preview.command.mesh.forms[0]!) },
        }),
        report: {
            ...preview.report,
            targetId,
            coordinate,
            coordinateSpace: 'native-parent-local-y-down',
        },
    };
}
