import { paintViewAssets, type ViewAssetOptions } from './view-assets';
import { AnnotationLabels } from './annotation-labels';
import { evaluateDeformPath } from '../../eval/src/deform-path';
import { paintViewGrid } from './view-grid';
import { buildRotationWorld } from '../../eval/src/deformer-cascade';
import { documentCascadeRig } from '../../eval/src/document-cascade';
import { evaluateNativeRigNodes, evaluateNativeRigWorlds, } from '../../eval/src/native-rig-geometry';
import { drawDocument } from './document';
import type { WorkspaceSnapshot } from '../../edit/src/workspace';
import { evaluateDocument } from '../../eval/src/document';
import { MeshRenderer } from './mesh';
export interface PreviewImage {
    revision: number;
    head: string;
    projectId: string;
    parameters: Record<string, number>;
    mimeType: 'image/png';
    data: string;
    width: number;
    height: number;
}
export type PreviewFrame = {
    mode: 'canvas_rect';
    left: number;
    top: number;
    width: number;
    height: number;
} | {
    mode: 'focus_layers';
    layer_ids: string[];
    object_scale?: number;
    aspect_ratio?: number;
};
export function renderPreview(snapshot: WorkspaceSnapshot, parameters: Readonly<Record<string, number>>, signal: AbortSignal, options?: ViewAssetOptions & {
    evaluatedPositions?: Readonly<Record<string, readonly number[]>>;
    includeLayerIds?: readonly string[];
    annotateLayerIds?: readonly string[];
    annotateDeformerIds?: readonly string[];
    pointIndices?: boolean;
    annotatePathIds?: readonly string[];
    pathWidth?: boolean;
    pathHardness?: boolean;
    pathRadius?: boolean;
    grid?: number;
    frame?: PreviewFrame;
    targetLongEdge?: number;
    maxBytes?: number;
}): PreviewImage {
    signal.throwIfAborted();
    const doc = snapshot.document;
    if (!doc.meshes.length || doc.p1Effects)
        throw new RangeError('Preview requires meshes without P1 effects');
    const pose: Record<string, number> = {};
    for (const [id, value] of Object.entries(parameters)) {
        const p = doc.parameters.find((p) => p.id === id);
        if (!p || !Number.isFinite(value) || value < p.min || value > p.max)
            throw new RangeError('Invalid preview pose');
    }
    for (const p of doc.parameters)
        pose[p.id] = parameters[p.id] ?? p.defaultValue;
    const meshes = evaluateDocument(doc, pose);
    for (const mesh of meshes) {
        const replacement = options?.evaluatedPositions?.[mesh.id];
        if (replacement) {
            if (replacement.length !== mesh.positions.length ||
                replacement.some((v) => !Number.isFinite(v)))
                throw new RangeError('Invalid preview geometry');
            mesh.positions = Float32Array.from(replacement);
        }
    }
    if (!meshes.length)
        throw new RangeError('No visible mesh');
    const include = options?.includeLayerIds;
    if (include &&
        (include.length > 4096 ||
            new Set(include).size !== include.length ||
            include.some((id) => !doc.meshes.some((m) => m.id === id))))
        throw new RangeError('Invalid includeLayerIds');
    const canvas = document.createElement('canvas');
    let frame = options?.frame;
    if (frame?.mode === 'focus_layers') {
        const ids = frame.layer_ids;
        const scale = frame.object_scale ?? 0.65;
        const aspect = frame.aspect_ratio ?? 1;
        if (!Array.isArray(ids) ||
            !ids.length ||
            ids.length > 4096 ||
            new Set(ids).size !== ids.length ||
            ids.some((id) => typeof id !== 'string' || !id.trim()) ||
            !Number.isFinite(scale) ||
            scale < 0.05 ||
            scale > 4 ||
            !Number.isFinite(aspect) ||
            aspect < 0.1 ||
            aspect > 10)
            throw new RangeError('Invalid focus_layers frame');
        let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
        for (const id of ids) {
            signal.throwIfAborted();
            const mesh = meshes.find((mesh) => mesh.id === id);
            if (!mesh || !mesh.positions.length)
                throw new RangeError('Focus layers have no evaluated geometry');
            for (let i = 0; i < mesh.positions.length; i += 2) {
                left = Math.min(left, mesh.positions[i]!);
                right = Math.max(right, mesh.positions[i]!);
                top = Math.min(top, mesh.positions[i + 1]!);
                bottom = Math.max(bottom, mesh.positions[i + 1]!);
            }
        }
        let width = Math.max(1, right - left), height = Math.max(1, bottom - top);
        if (width / height < aspect)
            width = height * aspect;
        else
            height = width / aspect;
        width /= scale;
        height /= scale;
        frame = {
            mode: 'canvas_rect',
            left: (left + right - width) / 2,
            top: (top + bottom - height) / 2,
            width,
            height,
        };
    }
    if (frame &&
        (frame.mode !== 'canvas_rect' ||
            ![
                frame.left,
                frame.top,
                frame.width,
                frame.height,
                frame.left + frame.width,
                frame.top + frame.height,
            ].every(Number.isFinite) ||
            frame.width <= 0 ||
            frame.height <= 0))
        throw new RangeError('Invalid canvas_rect frame');
    const aspect = frame ? frame.width / frame.height : 1;
    const edge = options?.targetLongEdge ?? 512;
    canvas.width = aspect >= 1 ? edge : Math.max(1, Math.round(edge * aspect));
    canvas.height = aspect >= 1 ? Math.max(1, Math.round(edge / aspect)) : edge;
    const renderer = new MeshRenderer(canvas);
    try {
        drawDocument(renderer, doc, pose, undefined, include, frame, options?.evaluatedPositions);
        signal.throwIfAborted();
        let output = canvas;
        const labelCanvas = document.createElement('canvas');
        labelCanvas.width = canvas.width;
        labelCanvas.height = canvas.height;
        const labelContext = labelCanvas.getContext('2d');
        if (!labelContext)
            throw new Error('2D canvas unavailable');
        const labels = new AnnotationLabels(labelContext, canvas.width, canvas.height);
        if (options?.reference?.mode === 'under') {
            const under = document.createElement('canvas');
            under.width = canvas.width;
            under.height = canvas.height;
            const context = under.getContext('2d');
            if (!context)
                throw new Error('2D canvas unavailable');
            paintViewAssets(context, doc, frame, options, labels, 'under', pose);
            context.drawImage(output, 0, 0);
            output = under;
        }
        if (options?.annotateDeformerIds?.length) {
            const overlay = document.createElement('canvas');
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            const context = overlay.getContext('2d')!;
            context.drawImage(output, 0, 0);
            const rig = documentCascadeRig(doc, pose);
            if (!rig ||
                options.annotateDeformerIds.length > 16 ||
                new Set(options.annotateDeformerIds).size !== options.annotateDeformerIds.length)
                throw new RangeError('Invalid warp annotations');
            let count = 0;
            for (const id of options.annotateDeformerIds) {
                const node = rig.deformers.find((n) => n.id === id);
                if (!node)
                    throw new RangeError('Unknown annotation deformer');
                count += node.type === 'rotation' ? 2 : (node.rows! + 1) * (node.columns! + 1);
            }
            if (count > 16384)
                throw new RangeError('Warp annotation point budget exceeded');
            const { worlds } = evaluateNativeRigWorlds(rig, pose);
            context.strokeStyle = '#00aaff';
            context.fillStyle = '#00aaff';
            context.lineWidth = 1.5;
            context.font = '11px monospace';
            for (const id of options.annotateDeformerIds) {
                signal.throwIfAborted();
                const node = rig.deformers.find((n) => n.id === id)!;
                if (node.type === 'rotation') {
                    const evaluated = worlds.get(id)!;
                    if (evaluated.type !== 'rotation')
                        throw new RangeError('Invalid rotation world');
                    const source = rig.deformers.find((n) => n.id === id)!;
                    const { nodes } = evaluateNativeRigNodes(rig, pose);
                    const local = nodes.find((n) => n.id === id)!;
                    if (local.type !== 'rotation')
                        throw new RangeError('Invalid rotation node');
                    const t = local.transform;
                    const rigid = buildRotationWorld({
                        id,
                        parentId: null,
                        type: 'rotation',
                        transform: {
                            ox: t.ox,
                            oy: t.oy,
                            angleDegrees: 0,
                            flipX: false,
                            flipY: false,
                            scale: 1,
                        },
                    }, source.parentId ? worlds.get(source.parentId) : undefined);
                    const angle = (t.angleDegrees * Math.PI) / 180;
                    const points = [
                        [0, 0],
                        [Math.sin(angle) * 100 * t.scale, -Math.cos(angle) * 100 * t.scale],
                    ].map(([x, y]) => {
                        const p = rigid.apply(x!, y!);
                        return [
                            frame
                                ? ((p[0] - frame.left) / frame.width) * canvas.width
                                : ((p[0] + 1) / 2) * canvas.width,
                            frame
                                ? ((-p[1] - frame.top) / frame.height) * canvas.height
                                : ((1 + p[1]) / 2) * canvas.height,
                        ];
                    });
                    context.beginPath();
                    context.moveTo(points[0]![0]!, points[0]![1]!);
                    context.lineTo(points[1]![0]!, points[1]![1]!);
                    context.stroke();
                    points.forEach((p, i) => {
                        context.beginPath();
                        context.arc(p[0]!, p[1]!, i === 0 ? 4 : 3, 0, Math.PI * 2);
                        context.stroke();
                        if (options.pointIndices)
                            context.fillText(String(i), p[0]! + 4, p[1]! - 3);
                    });
                    labels.draw(id, points[0]![0]! + 5, points[0]![1]! - 5, '#00d6e8');
                    continue;
                }
                const cols = node.columns!, rows = node.rows!, world = worlds.get(id)!;
                const pixel = (i: number) => {
                    const [x, y] = world.apply((i % (cols + 1)) / cols, Math.floor(i / (cols + 1)) / rows);
                    if (!Number.isFinite(x) || !Number.isFinite(y))
                        throw new RangeError('Invalid warp annotation geometry');
                    return [
                        frame ? ((x - frame.left) / frame.width) * canvas.width : ((x + 1) / 2) * canvas.width,
                        frame
                            ? ((-y - frame.top) / frame.height) * canvas.height
                            : ((1 + y) / 2) * canvas.height,
                    ] as const;
                };
                for (let i = 0; i < (cols + 1) * (rows + 1); i++) {
                    signal.throwIfAborted();
                    const [x, y] = pixel(i);
                    for (const next of [
                        i % (cols + 1) < cols ? i + 1 : -1,
                        Math.floor(i / (cols + 1)) < rows ? i + cols + 1 : -1,
                    ]) {
                        if (next < 0)
                            continue;
                        const [nx, ny] = pixel(next);
                        context.beginPath();
                        context.moveTo(x, y);
                        context.lineTo(nx, ny);
                        context.stroke();
                    }
                    context.fillRect(x - 2, y - 2, 4, 4);
                    if (options.pointIndices)
                        context.fillText(String(i), x + 4, y - 4);
                    if (i === 0)
                        labels.draw(id, x + 4, y + 14, '#00d6e8');
                }
            }
            output = overlay;
        }
        if (options?.annotateLayerIds?.length) {
            const overlay = document.createElement('canvas');
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            const context = overlay.getContext('2d')!;
            context.drawImage(output, 0, 0);
            for (const [index, id] of options.annotateLayerIds.entries()) {
                signal.throwIfAborted();
                if (!doc.meshes.some((m) => m.id === id))
                    throw new RangeError('Unknown annotation layer');
                const positions = meshes.find((m) => m.id === id)?.positions;
                if (!positions?.length || (include && !include.includes(id)))
                    continue;
                let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
                for (let i = 0; i < positions.length; i += 2) {
                    const x = frame
                        ? ((positions[i]! - frame.left) / frame.width) * canvas.width
                        : ((positions[i]! + 1) / 2) * canvas.width;
                    const y = frame
                        ? ((positions[i + 1]! - frame.top) / frame.height) * canvas.height
                        : ((1 - positions[i + 1]!) / 2) * canvas.height;
                    left = Math.min(left, x);
                    right = Math.max(right, x);
                    top = Math.min(top, y);
                    bottom = Math.max(bottom, y);
                }
                context.strokeStyle = ['#00ffff', '#ffcc00', '#ff66ff'][index % 3]!;
                context.lineWidth = 2.4;
                context.strokeRect(left, top, right - left, bottom - top);
                const size = Math.max(14, canvas.width / 72);
                context.font = `${size}px sans-serif`;
                const x = Math.max(0, Math.min(canvas.width - 1, left));
                const baseline = Math.max(size, Math.min(canvas.height - 1, top - 5));
                context.fillStyle = 'rgba(0,0,0,0.8)';
                context.fillRect(x, baseline - size, Math.min(context.measureText(id).width + 10, canvas.width - x), size + 4);
                context.fillStyle = context.strokeStyle;
                labels.draw(id, x + 5, baseline, '#ffdf5d');
            }
            output = overlay;
        }
        if (options?.grid !== undefined) {
            signal.throwIfAborted();
            const overlay = document.createElement('canvas');
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            const context = overlay.getContext('2d');
            if (!context)
                throw new Error('2D canvas unavailable');
            context.drawImage(output, 0, 0);
            paintViewGrid(context, canvas.width, canvas.height, frame ?? { left: -1, top: -1, width: 2, height: 2 }, options.grid, signal);
            output = overlay;
        }
        if (options?.annotatePathIds?.length) {
            const overlay = document.createElement('canvas');
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            const context = overlay.getContext('2d');
            if (!context)
                throw new Error('2D canvas unavailable');
            context.drawImage(output, 0, 0);
            const f = frame ?? { left: -1, top: -1, width: 2, height: 2 };
            const project = (p: number[]) => [
                ((p[0]! - f.left) / f.width) * canvas.width,
                ((p[1]! - f.top) / f.height) * canvas.height,
            ];
            for (const path of doc.deformPaths ?? []) {
                signal.throwIfAborted();
                const ids = options.annotatePathIds;
                if (!ids.includes('*') &&
                    !ids.includes(path.id) &&
                    !ids.includes(`L${path.editLevel}`) &&
                    !ids.includes(`level:${path.editLevel}`))
                    continue;
                const mesh = meshes.find((m) => m.id === path.drawableId);
                if (!mesh)
                    throw new RangeError('Path drawable has no evaluated geometry');
                const geometry = evaluateDeformPath(path, mesh.positions);
                const curve = geometry.curve.map(project);
                context.strokeStyle = '#00d6e8';
                context.lineWidth = 2;
                const stroke = () => {
                    context.beginPath();
                    curve.forEach((p, i) => i ? context.lineTo(p[0]!, p[1]!) : context.moveTo(p[0]!, p[1]!));
                    context.stroke();
                };
                if (options.pathWidth) {
                    context.save();
                    context.globalAlpha = 0.15;
                    context.lineWidth = (path.width * 2 * canvas.width) / f.width;
                    stroke();
                    context.restore();
                }
                if (options.pathHardness) {
                    context.save();
                    context.globalAlpha = 0.25;
                    context.lineWidth = (((path.width * path.hardness) / 50) * canvas.width) / f.width;
                    stroke();
                    context.restore();
                }
                stroke();
                geometry.points.map(project).forEach((p, i) => {
                    context.beginPath();
                    if (path.points[i]!.corner) {
                        context.moveTo(p[0]!, p[1]! - 5);
                        context.lineTo(p[0]! + 5, p[1]!);
                        context.lineTo(p[0]!, p[1]! + 5);
                        context.lineTo(p[0]! - 5, p[1]!);
                        context.closePath();
                    }
                    else
                        context.arc(p[0]!, p[1]!, 4, 0, Math.PI * 2);
                    context.stroke();
                    if (options.pointIndices)
                        context.fillText(String(i), p[0]! + 6, p[1]! - 6);
                });
                const p = project(geometry.points[0]!);
                context.fillStyle = '#00d6e8';
                context.font = '12px sans-serif';
                labels.draw(path.id, p[0]! + 8, p[1]! - 8, '#00d6e8');
                if (options.pathRadius && path.width > 0) {
                    context.beginPath();
                    context.ellipse(p[0]!, p[1]!, (path.width * canvas.width) / f.width, (path.width * canvas.height) / f.height, 0, 0, Math.PI * 2);
                    context.stroke();
                }
            }
            output = overlay;
        }
        {
            const overlay = document.createElement('canvas');
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            const context = overlay.getContext('2d');
            if (!context)
                throw new Error('2D canvas unavailable');
            context.drawImage(output, 0, 0);
            if (options)
                paintViewAssets(context, doc, frame, options, labels, 'over', pose);
            context.drawImage(labelCanvas, 0, 0);
            output = overlay;
        }
        let url = output.toDataURL('image/png');
        const size = () => atob(url.slice(url.indexOf(',') + 1)).length;
        const budget = options?.maxBytes ?? 16777216;
        while (size() > budget && Math.max(output.width, output.height) > 64) {
            signal.throwIfAborted();
            const ratio = Math.min(0.9, Math.max(0.25, Math.sqrt(budget / size()))) * 0.94;
            const next = document.createElement('canvas');
            next.width = Math.max(1, Math.round(output.width * ratio));
            next.height = Math.max(1, Math.round(output.height * ratio));
            const context = next.getContext('2d');
            if (!context)
                throw new Error('PNG resize unavailable');
            context.drawImage(output, 0, 0, next.width, next.height);
            output = next;
            url = output.toDataURL('image/png');
        }
        signal.throwIfAborted();
        if (size() > budget)
            throw new RangeError('PNG cannot satisfy max_bytes without dropping below 64 px');
        if (!url.startsWith('data:image/png;base64,'))
            throw new Error('PNG encoding failed');
        return {
            revision: snapshot.revision,
            head: snapshot.head,
            projectId: snapshot.projectId,
            parameters: pose,
            mimeType: 'image/png',
            data: url.slice(url.indexOf(',') + 1),
            width: output.width,
            height: output.height,
        };
    }
    finally {
        renderer.dispose();
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.width = canvas.height = 1;
    }
}
