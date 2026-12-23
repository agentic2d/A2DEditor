import { effectiveMeshMask } from '../../model/src/masking';
import { documentRenderPlan } from '../../eval/src/render-plan';
import type { RenderPlanNode } from '../../eval/src/compiled-render-order';
import type { EditorDocument } from '../../model/src/document';
import { layerAppearance } from '../../model/src/authoring';
import { evaluatePartAppearance } from '../../eval/src/appearance';
import { evaluateAppearance } from '../../eval/src/appearance';
import { evaluateDocument, type EvaluatedMesh } from '../../eval/src/document';
import { MeshRenderer } from './mesh';
export function drawDocument(renderer: MeshRenderer, doc: EditorDocument, pose: Readonly<Record<string, number>>, view?: {
    zoom: number;
    pan: readonly [
        number,
        number
    ];
}, includeLayerIds?: readonly string[], frame?: {
    left: number;
    top: number;
    width: number;
    height: number;
}, evaluatedPositions?: Readonly<Record<string, readonly number[]>>, viewportScale?: readonly [
    number,
    number
]): void {
    const meshes = evaluateDocument(doc, pose)
        .map((mesh) => {
        const replacement = evaluatedPositions?.[mesh.id];
        return replacement ? { ...mesh, positions: Float32Array.from(replacement) } : mesh;
    })
        .map((m) => view
        ? {
            ...m,
            positions: Float32Array.from(m.positions, (v, i) => v * view.zoom + view.pan[i % 2]!),
        }
        : m), byId = new Map(meshes.map((m) => {
        if (frame)
            m = {
                ...m,
                positions: Float32Array.from(m.positions, (v, i) => i % 2 === 0
                    ? (2 * (v - frame.left)) / frame.width - 1
                    : 1 - (2 * (v - frame.top)) / frame.height),
            };
        if (viewportScale)
            m = {
                ...m,
                positions: Float32Array.from(m.positions, (v, i) => v * viewportScale[i % 2]!),
            };
        return [m.id, m];
    }));
    let atlas: string | undefined;
    const texture = (mesh: EvaluatedMesh) => {
        const source = doc.meshes.find((m) => m.id === mesh.id)!;
        if (source.textureId && atlas === source.textureId) {
            renderer.setTextureCoordinates(source.uvs!);
        }
        else if (source.textureId) {
            const t = doc.textures!.find((t) => t.id === source.textureId)!;
            renderer.setTexture(t.width, t.height, t.rgba, source.uvs!);
        }
        else
            renderer.clearTexture();
        atlas = source.textureId;
    };
    try {
        const parts = doc.authoring?.parts ?? [];
        const maskBounds = (ids: readonly string[]): readonly [
            number,
            number,
            number,
            number
        ] => {
            let x = Infinity, y = Infinity, right = -Infinity, top = -Infinity;
            for (const id of ids) {
                const p = byId.get(id)?.positions;
                if (!p)
                    continue;
                for (let i = 0; i < p.length; i += 2) {
                    x = Math.min(x, p[i]!);
                    y = Math.min(y, p[i + 1]!);
                    right = Math.max(right, p[i]!);
                    top = Math.max(top, p[i + 1]!);
                }
            }
            return [x, y, right - x, top - y];
        };
        let maskDraws = 0;
        const prepareMask = (meshId: string): void => {
            renderer.disableMaskSampling();
            const mask = effectiveMeshMask(doc, meshId);
            if (!mask?.maskedBy.length) {
                return;
            }
            renderer.beginMask(maskBounds([meshId]));
            for (const id of mask.maskedBy) {
                prepareMask(id);
                if (++maskDraws > 4096)
                    throw new RangeError('Mask draw budget');
                const source = byId.get(id)!;
                texture(source);
                renderer.draw(source.positions, source.indices, false, 1, undefined, effectiveMeshMask(doc, id).culling);
            }
            renderer.endMask(mask.invert);
        };
        const renderMesh = (mesh: EvaluatedMesh, stop?: string) => {
            const mask = effectiveMeshMask(doc, mesh.id);
            renderer.clearMask();
            prepareMask(mesh.id);
            texture(mesh);
            const layer = layerAppearance(doc, mesh.id), look = evaluateAppearance(doc, mesh.id, pose, stop);
            renderer.draw(mesh.positions, mesh.indices, false, layer.visible && look.visible ? layer.opacity * look.opacity : 0, look, mask?.culling ?? false);
        };
        const render = (nodes: readonly RenderPlanNode[], stop?: string) => {
            for (const node of nodes) {
                if (node.kind === 'drawable') {
                    const mesh = byId.get(node.id);
                    if (mesh && (!includeLayerIds || includeLayerIds.includes(mesh.id)))
                        renderMesh(mesh, stop);
                    continue;
                }
                const id = node.id;
                renderer.clearMask();
                renderer.beginLayer();
                render(node.children, id);
                renderer.clearMask();
                const composite = parts.find((p) => p.id === id)!.composite;
                if (composite?.maskedBy?.length) {
                    const descendants: string[] = [];
                    const collect = (nodes: readonly RenderPlanNode[]) => {
                        for (const n of nodes)
                            if (n.kind === 'drawable')
                                descendants.push(n.id);
                            else
                                collect(n.children);
                    };
                    collect(node.children);
                    renderer.beginMask(maskBounds(descendants));
                    for (const sourceId of composite.maskedBy) {
                        prepareMask(sourceId);
                        if (++maskDraws > 4096)
                            throw new RangeError('Mask draw budget');
                        const source = byId.get(sourceId)!;
                        texture(source);
                        renderer.draw(source.positions, source.indices, false, 1, undefined, effectiveMeshMask(doc, sourceId).culling);
                    }
                    renderer.endMask(composite.invertMask ?? false);
                }
                const group = evaluatePartAppearance(doc, id, pose, stop);
                renderer.endLayer(group.visible ? group.opacity : 0, group.multiply, group.screen, composite);
                renderer.clearMask();
            }
        };
        renderer.clear();
        render(documentRenderPlan(doc, pose));
    }
    finally {
        renderer.clearMask();
    }
}
