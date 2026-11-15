import type { EditorDocument } from '../../model/src/document';
import { exact, object, text, number } from './commands/schema';
import { regionTransform, regionWeight } from './region-geometry';
import { parseNativeFormCommand } from './native-form-tool';
export function previewNativeRegionSculpt(doc: EditorDocument, input: unknown) {
    exact(input, ['targetId', 'coordinate', 'selection', 'operations']);
    const targetId = text(input.targetId);
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === targetId);
    if (!node || node.type !== 'warp')
        throw new RangeError('Native warp required');
    if (node.geometryOverrides?.controlPoints !== undefined)
        throw new RangeError('Clear pending warp geometry before sculpting');
    const coordinate = input.coordinate;
    if (!Array.isArray(coordinate) || coordinate.length !== node.grid.axes.length)
        throw new RangeError('Exact native coordinate required');
    const indices = coordinate.map((v, i) => {
        const index = number(v);
        if (!Number.isInteger(index) || index < 0 || index >= node.grid.axes[i]!.keys.length)
            throw new RangeError('Invalid native coordinate');
        return index;
    });
    const cell = node.grid.cells.find((c) => c.coordinate.every((v, i) => v === indices[i]));
    if (!cell?.form.controlPoints)
        throw new RangeError('Missing native warp control points');
    const rows = node.rows!, columns = node.columns!;
    const source = cell.form.controlPoints;
    if (!Number.isInteger(rows) ||
        !Number.isInteger(columns) ||
        rows < 1 ||
        columns < 1 ||
        source.length !== (rows + 1) * (columns + 1) * 2 ||
        source.length > 131072)
        throw new RangeError('Invalid warp lattice');
    const operations = input.operations;
    if (!Array.isArray(operations) || !operations.length || operations.length > 32)
        throw new RangeError('Operation sequence requires 1–32 operations');
    const weight = regionWeight(input.selection, source.length / 2);
    const result = [...source];
    for (const operation of operations) {
        if (!object(operation))
            throw new RangeError('Expected warp operation');
        const before = [...result];
        if (operation.type === 'smooth') {
            exact(operation, ['type', 'strength']);
            const strength = operation.strength === undefined ? 0.25 : number(operation.strength);
            if (strength < 0 || strength > 1)
                throw new RangeError('Smooth strength must be in 0..1');
            for (let r = 1; r < rows; r++)
                for (let c = 1; c < columns; c++) {
                    const i = r * (columns + 1) + c;
                    const w = weight(c / columns, r / rows, i) * strength;
                    const neighbors = [i - 1, i + 1, i - columns - 1, i + columns + 1];
                    for (let channel = 0; channel < 2; channel++) {
                        const mean = neighbors.reduce((sum, n) => sum + before[2 * n + channel]!, 0) / 4;
                        result[2 * i + channel] =
                            before[2 * i + channel]! + (mean - before[2 * i + channel]!) * w;
                    }
                }
        }
        else {
            const transform = regionTransform(operation);
            for (let i = 0; i < source.length / 2; i++) {
                const u = (i % (columns + 1)) / columns, v = Math.floor(i / (columns + 1)) / rows;
                const w = weight(u, v, i);
                const [x, y] = transform(before[2 * i]!, before[2 * i + 1]!);
                result[2 * i] = before[2 * i]! + (x - before[2 * i]!) * w;
                result[2 * i + 1] = before[2 * i + 1]! + (y - before[2 * i + 1]!) * w;
            }
        }
        if (!result.every(Number.isFinite))
            throw new RangeError('Nonfinite warp sculpt');
    }
    const affectedVertices: number[] = [];
    let maxDisplacement = 0;
    for (let i = 0; i < source.length / 2; i++) {
        const d = Math.hypot(result[2 * i]! - source[2 * i]!, result[2 * i + 1]! - source[2 * i + 1]!);
        if (d)
            affectedVertices.push(i);
        maxDisplacement = Math.max(maxDisplacement, d);
    }
    const hazards: number[] = [];
    const area = (p: readonly number[], a: number, b: number, c: number) => (p[2 * b]! - p[2 * a]!) * (p[2 * c + 1]! - p[2 * a + 1]!) -
        (p[2 * b + 1]! - p[2 * a + 1]!) * (p[2 * c]! - p[2 * a]!);
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns; c++) {
            const a = r * (columns + 1) + c, b = a + 1, d = a + columns + 1, e = d + 1;
            if ([
                [a, b, e],
                [a, e, d],
            ].some(([i, j, k]) => Math.abs(area(result, i!, j!, k!)) <= 1e-12 ||
                area(source, i!, j!, k!) * area(result, i!, j!, k!) < 0))
                hazards.push(r * columns + c);
        }
    return {
        command: parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId,
            coordinate: indices,
            form: { controlPoints: result },
        }),
        report: {
            targetId,
            coordinate: indices,
            coordinateSpace: 'native-parent-local-y-down',
            selectionSpace: 'normalized-lattice',
            affectedVertices,
            maxDisplacement,
            hazardCells: hazards,
            canCommit: affectedVertices.length > 0 && !hazards.length,
        },
    };
}
