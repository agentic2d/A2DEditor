import { gestureCommands } from './commands/gesture';
import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { paintCommands } from './commands/paint';
import { parseCommand } from './commands/registry';
import { StateConflict } from './workspace';
export const paintTool = {
    name: 'paint',
    description: 'Web hard-circle RGBA texture painting in texture pixels (top-left, pixel centers). Up to 64 strokes, replace/source-over/erase, four-connected bucket fill and whole-texture clear (stroke geometry ignored); bucket uses Float-rounded/truncated x/y, per-channel RGBA tolerance (default 0), Float opacity (default 1), replacement color, and ignores radius; shared textures affect every mesh using them. Atomic and undoable. Alternatively supply gestures for upstream Float brush/pencil/eraser with hardness, opacity and polyline points in texture pixels. Not canvas-to-layer mapping, pressure, paint sessions or auto-tracing.',
    inputSchema: schema({
        request: schema({
            state: stringSchema,
            texture_id: stringSchema,
            strokes: paintCommands[0]!.schema.properties.strokes,
            gestures: gestureCommands[0]!.schema.properties.gestures,
        }, ['state', 'texture_id']),
    }),
};
export function executePaintTool(kernel: EditorKernel, args: unknown) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected paint request');
    const request = args.request, snapshot = kernel.inspect();
    exact(request, ['state', 'texture_id', 'strokes', 'gestures']);
    if ('strokes' in request === 'gestures' in request)
        throw new RangeError('Give strokes or gestures, not both');
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    const next = kernel.execute(snapshot.revision, [
        parseCommand('gestures' in request
            ? { type: 'texture.gesture', textureId: request.texture_id, gestures: request.gestures }
            : {
                type: 'texture.paint',
                textureId: request.texture_id,
                strokes: request.strokes,
            }),
    ]);
    return { state: next.head, revision: next.revision, changed: true };
}
