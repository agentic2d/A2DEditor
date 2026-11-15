import type { EditorDocument } from '../../model/src/document';
import { exact, number, text } from './commands/schema';
import { prepareMeshBrushSculpt } from './mesh-brush-sculpt';
import { previewNativeRotationSculpt } from './native-rotation-sculpt';
export function previewNativeRotationBrush(doc: EditorDocument, input: unknown) {
    exact(input, [
        'targetId',
        'coordinate',
        'handleLength',
        'tip',
        'strength',
        'samples',
        'vertices',
        'brushAction',
        'connected',
    ]);
    if (input.brushAction !== undefined && input.brushAction !== 'PULL')
        throw new RangeError('Rotation brush supports PULL only');
    if (input.connected !== undefined && input.connected !== false)
        throw new RangeError('Rotation connected brush is not implemented');
    const targetId = text(input.targetId), length = number(input.handleLength);
    const base = previewNativeRotationSculpt(doc, {
        targetId,
        coordinate: input.coordinate,
        handleLength: length,
        selection: { indices: [0, 1] },
        operations: [{ type: 'translate', delta: [0, 0] }],
    });
    const node = doc.authoring!.nativeCascade!.deformers.find((n) => n.id === targetId)!;
    const form = base.command.form, origin = form.origin!, angle = ((form.angleDegrees! + (node.baseAngle ?? 0)) * Math.PI) / 180;
    const points = Float32Array.from([
        origin[0]!,
        origin[1]!,
        origin[0]! + Math.cos(angle) * length * form.scale!,
        origin[1]! + Math.sin(angle) * length * form.scale!,
    ]);
    const mesh = {
        id: 'rotation-brush-adapter',
        parentId: null,
        grid: { axes: [], cellCount: 1 },
        forms: [points],
        indices: new Uint16Array(),
    };
    const preview = prepareMeshBrushSculpt({ ...doc, meshes: [mesh], authoring: undefined }, {
        meshId: mesh.id,
        keys: {},
        tip: input.tip,
        strength: input.strength,
        samples: input.samples,
        ...(input.vertices === undefined ? {} : { vertices: input.vertices }),
    }, undefined, targetId);
    const moved = preview.command.mesh.forms[0]!;
    const exactPoints = [
        origin[0]!,
        origin[1]!,
        origin[0]! + Math.cos(angle) * length * form.scale!,
        origin[1]! + Math.sin(angle) * length * form.scale!,
    ];
    const destinations = exactPoints.map((value, i) => value + moved[i]! - points[i]!);
    const sourcePairs = [
        [exactPoints[0]!, exactPoints[1]!],
        [exactPoints[2]!, exactPoints[3]!],
    ];
    if (!preview.report.affectedVertices.length)
        return {
            ...base,
            report: {
                ...base.report,
                affectedVertices: [],
                maxDisplacement: 0,
                canCommit: false,
                brushAction: 'PULL',
                sampleCount: preview.report.sampleCount,
                connected: false,
            },
        };
    const recovered = previewNativeRotationSculpt(doc, {
        targetId,
        coordinate: input.coordinate,
        handleLength: length,
        selection: { indices: [0, 1] },
        operations: [
            {
                type: 'landmarks',
                from: [...sourcePairs],
                to: [
                    [destinations[0]!, destinations[1]!],
                    [destinations[2]!, destinations[3]!],
                ],
            },
        ],
    });
    return {
        ...recovered,
        report: {
            ...recovered.report,
            brushAction: 'PULL',
            sampleCount: preview.report.sampleCount,
            connected: false,
        },
    };
}
