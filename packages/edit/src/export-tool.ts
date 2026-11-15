import { modelPreflight } from './preflight';
import { qualityReport } from './quality-report';
import type { EditorKernel } from './kernel';
import { exact, object, schema, stringSchema, text } from './commands/schema';
import { StateConflict } from './workspace';
export const exportTool = {
    name: 'export',
    description: 'Prepare a revision-guarded browser download: workspace A2DW (active ancestry), PNG preview, or motion3 JSON. Returns URI; client must GET it. Model archive writes support only A2DW/A2DR; downloads only, without desktop paths. A2DR uses standard 1.1-rig manifest/model/textures with native non-reflected rotation chains where representable; complex skin/warp/glue/reflection cases remain sampled with exact keys and approximate interpolation; single-level offscreen Part, motions and presets included; nested offscreen currently unsupported; dynamic parameter-spring physics currently unsupported. Preview uses explicit parameters or saved defaults, not session pose.',
    inputSchema: schema({
        request: {
            oneOf: [
                schema({
                    format: { enum: ['workspace', 'a2dw', 'a2dr', 'png'] },
                    state: stringSchema,
                    require_lossless: { type: 'boolean' },
                }, ['format', 'state']),
                schema({ format: { const: 'motion3' }, state: stringSchema, motion_id: stringSchema }),
            ],
        },
    }),
};
export function executeExportTool(kernel: EditorKernel, args: unknown, previewAvailable: boolean) {
    exact(args, ['request']);
    if (!object(args.request))
        throw new RangeError('Expected export request');
    const request = args.request, format = text(request.format), snapshot = kernel.inspect();
    if (text(request.state) !== snapshot.head)
        throw new StateConflict();
    exact(request, format === 'motion3'
        ? ['format', 'state', 'motion_id']
        : ['format', 'state', 'require_lossless']);
    if (request.require_lossless !== undefined &&
        (format !== 'a2dr' || typeof request.require_lossless !== 'boolean'))
        throw new RangeError('require_lossless is an A2DR boolean option');
    let path: string, mimeType: string;
    if (format === 'workspace' || format === 'a2dw') {
        path = '/resources/workspace.a2dw';
        mimeType = 'application/octet-stream';
    }
    else if (format === 'a2dr') {
        path = '/resources/runtime.a2dr';
        mimeType = 'application/octet-stream';
    }
    else if (format === 'png') {
        if (!previewAvailable)
            throw new RangeError('Preview unavailable');
        path = '/resources/preview.png';
        mimeType = 'image/png';
    }
    else if (format === 'motion3') {
        const id = text(request.motion_id);
        if (!snapshot.document.authoring?.motions?.some((motion) => motion.id === id))
            throw new RangeError('Unknown motion');
        path = `/resources/motion.motion3.json`;
        mimeType = 'application/json';
    }
    else
        throw new RangeError('Unsupported export format');
    return {
        quality: qualityReport(snapshot.document),
        ...(['workspace', 'a2dw', 'a2dr'].includes(format)
            ? { preflight: modelPreflight(snapshot.document, format === 'a2dr' ? 'a2dr' : 'a2dw') }
            : {}),
        state: snapshot.head,
        revision: snapshot.revision,
        format,
        mimeType,
        uri: `${path}?revision=${snapshot.revision}${format === 'motion3' ? `&motionId=${encodeURIComponent(text(request.motion_id))}` : ''}${request.require_lossless === true ? '&requireLossless=true' : ''}`,
        persistence: 'download_required',
        ...(format === 'workspace' ? { historyScope: 'active-ancestry' } : {}),
    };
}
