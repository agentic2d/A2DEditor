import type { EditorDocument } from '../../model/src/document';
import { exact, number, object, text } from './commands/schema';
import { regionTransform, regionWeight } from './region-geometry';
import { parseNativeFormCommand } from './native-form-tool';
export function previewNativeRotationSculpt(doc: EditorDocument, input: unknown) {
    exact(input, ['targetId', 'coordinate', 'handleLength', 'selection', 'operations']);
    const targetId = text(input.targetId), length = number(input.handleLength);
    if (length <= 0)
        throw new RangeError('Positive handleLength required');
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === targetId);
    if (!node || node.type !== 'rotation')
        throw new RangeError('Native rotation required');
    if (node.geometryOverrides)
        throw new RangeError('Clear pending rotation geometry');
    if (!Array.isArray(input.coordinate) || input.coordinate.length !== node.grid.axes.length)
        throw new RangeError('Exact coordinate required');
    const coordinate = input.coordinate.map((v, i) => {
        const index = number(v);
        if (!Number.isInteger(index) || index < 0 || index >= node.grid.axes[i]!.keys.length)
            throw new RangeError('Invalid coordinate');
        return index;
    });
    const cell = node.grid.cells.find((c) => c.coordinate.length === coordinate.length &&
        c.coordinate.every((v, i) => v === coordinate[i]));
    if (!cell)
        throw new RangeError('Missing rotation cell');
    const origin = cell.form.origin ?? [0, 0], angle = cell.form.angleDegrees ?? 0, scale = cell.form.scale ?? 1;
    if (scale <= 0)
        throw new RangeError('Positive authored rotation scale required');
    const radians = ((angle + (node.baseAngle ?? 0)) * Math.PI) / 180;
    const source = [
        origin[0]!,
        origin[1]!,
        origin[0]! + Math.cos(radians) * length * scale,
        origin[1]! + Math.sin(radians) * length * scale,
    ];
    const result = [...source];
    const weight = regionWeight(input.selection, 2);
    if (!Array.isArray(input.operations) || !input.operations.length || input.operations.length > 32)
        throw new RangeError('Operation sequence requires 1–32 operations');
    for (const op of input.operations) {
        if (!object(op))
            throw new RangeError('Expected rotation operation');
        const transform = regionTransform(op), before = [...result];
        for (let i = 0; i < 2; i++) {
            const [x, y] = transform(before[2 * i]!, before[2 * i + 1]!);
            const w = weight(i, i, i);
            result[2 * i] = before[2 * i]! + (x - before[2 * i]!) * w;
            result[2 * i + 1] = before[2 * i + 1]! + (y - before[2 * i + 1]!) * w;
        }
        if (!result.every(Number.isFinite))
            throw new RangeError('Nonfinite rotation sculpt');
    }
    const dx = result[2]! - result[0]!, dy = result[3]! - result[1]!;
    const handle = Math.hypot(dx, dy);
    const raw = (Math.atan2(dy, dx) * 180) / Math.PI - (node.baseAngle ?? 0);
    const angleDegrees = raw + 360 * Math.round((angle - raw) / 360);
    const affectedVertices: number[] = [];
    let maxDisplacement = 0;
    for (let i = 0; i < 2; i++) {
        const d = Math.hypot(result[2 * i]! - source[2 * i]!, result[2 * i + 1]! - source[2 * i + 1]!);
        if (d)
            affectedVertices.push(i);
        maxDisplacement = Math.max(maxDisplacement, d);
    }
    const canCommit = handle > 1e-8 && affectedVertices.length > 0;
    return {
        command: parseNativeFormCommand({
            type: 'native_cascade.form',
            targetId,
            coordinate,
            form: { origin: result.slice(0, 2), angleDegrees, scale: handle / length },
        }),
        report: {
            targetId,
            coordinate,
            coordinateSpace: 'native-parent-local-y-down',
            selectionSpace: 'rotation-handle-0-1',
            affectedVertices,
            maxDisplacement,
            handleLength: handle,
            canCommit,
        },
    };
}
