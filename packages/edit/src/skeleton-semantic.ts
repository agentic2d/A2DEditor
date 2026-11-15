import { skeletonLayerStatistics } from './skeleton-layer-statistics';
import { skeletonCalibration } from './skeleton-calibration';
import { skeletonRuntime } from '../generated/skeleton-medial.js';
import type { EditorDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
export { traceLimb } from './skeleton-trace-legacy';
interface RuntimeBone {
    id: string;
    parentId: string | null;
    role: string;
    side: 'LEFT' | 'RIGHT' | 'NONE';
    head: [
        number,
        number
    ];
    tail: [
        number,
        number
    ];
    drawableIds: string[];
    min: number;
    max: number;
    direction: number;
}
export function semanticSkeleton(doc: EditorDocument, prefix: string): EditCommand[] {
    const canvas = doc.authoring?.canvas ?? { width: 512, height: 512 }, scale = Math.max(canvas.width, canvas.height) / 2;
    const parts = skeletonLayerStatistics(doc);
    if (!parts.some((p) => p.type === 'PRESET'))
        throw new RangeError('需要已分类的 PRESET 素材');
    const calibration = doc.authoring?.skeletonCalibration ?? skeletonCalibration(parts);
    const w = canvas.width, h = canvas.height;
    const runtime = JSON.parse(skeletonRuntime(JSON.stringify({
        parts,
        ...calibration,
    }))) as RuntimeBone[];
    const commands: EditCommand[] = [];
    for (const b of runtime) {
        const id = prefix + b.id, parameterId = id + '.angle';
        commands.push({
            type: 'parameter.put',
            parameter: { id: parameterId, min: b.min, max: b.max, defaultValue: 0 },
        }, {
            type: 'bone.put',
            bone: {
                id,
                name: b.role + ' ' + b.side,
                parentId: b.parentId ? prefix + b.parentId : null,
                role: b.role,
                side: b.side,
                head: [(b.head[0] - w / 2) / scale, (h / 2 - b.head[1]) / scale],
                tail: [(b.tail[0] - w / 2) / scale, (h / 2 - b.tail[1]) / scale],
                direction: b.direction === -1 ? -1 : 1,
                minAngle: b.min,
                maxAngle: b.max,
                parameterId,
                drawableIds: b.drawableIds,
            },
        });
    }
    return commands;
}
