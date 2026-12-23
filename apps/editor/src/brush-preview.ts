import type { EditorDocument } from '../../../packages/model/src/document';
import { previewWorldPullBrush, EmptyWorldBrushStep, } from '../../../packages/edit/src/world-pull-brush';
import { previewWorldWarpBrush } from '../../../packages/edit/src/world-warp-brush';
export interface BrushJob {
    request: Record<string, unknown> & {
        samples: number[][];
    };
    warp: boolean;
}
export type BrushResult = {
    document: EditorDocument;
    label: string;
} | {
    empty: true;
} | {
    error: string;
};
export function strokePreview(source: EditorDocument) {
    let current = source;
    let previous: number[] | undefined;
    return ({ request, warp }: BrushJob): BrushResult => {
        try {
            const end = request.samples.at(-1)!;
            const pull = request.brushAction === 'PULL';
            const result = warp
                ? previewWorldWarpBrush(source, request)
                : previewWorldPullBrush(pull ? source : current, pull || !previous ? request : { ...request, samples: [previous, end] });
            previous = end;
            current = result.document;
            return { document: current, label: result.commands.map((c) => c.type).join(',') };
        }
        catch (error) {
            return error instanceof EmptyWorldBrushStep ? { empty: true } : { error: String(error) };
        }
    };
}
