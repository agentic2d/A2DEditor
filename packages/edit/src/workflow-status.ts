import type { EditorDocument } from '../../model/src/document';
import { qualityReport } from './quality-report';
export function workflowStatus(doc: EditorDocument) {
    const layers = doc.authoring?.layers ?? [];
    const raster = layers.filter((layer) => layer.kind === 'raster' && layer.textureId);
    const stages = [
        {
            id: 'source',
            label: '导入素材',
            ready: raster.length > 0,
            detail: `${raster.length} 个有纹理的源图层`,
            route: '#project',
        },
        {
            id: 'mesh',
            label: '建立网格',
            ready: raster.length > 0 && raster.every((layer) => !!layer.meshId),
            detail: `${raster.filter((layer) => !layer.meshId).length} 个图层待建网格`,
            route: '#editor',
        },
        {
            id: 'binding',
            label: '绑定与形变',
            ready: doc.meshes.length > 0 &&
                doc.meshes.every((mesh) => doc.authoring?.skins?.some((skin) => skin.meshId === mesh.id) ||
                    doc.authoring?.bones.some((bone) => bone.drawableIds.includes(mesh.id)) ||
                    doc.authoring?.nativeCascade?.bindings.some((binding) => binding.meshId === mesh.id)),
            detail: '只检查显式绑定存在，不保证形变质量',
            route: '#editor',
        },
        {
            id: 'animation',
            label: '动画',
            ready: !!doc.authoring?.motions?.some((motion) => motion.curves.some((curve) => curve.keys.length > 0)),
            detail: '检查已保存参数轨道',
            route: '#parameters',
        },
        {
            id: 'expression',
            label: '表情',
            ready: !!doc.authoring?.expressions?.length,
            detail: '检查已保存表情',
            route: '#parameters',
        },
    ];
    const quality = qualityReport(doc);
    return {
        stages,
        next: stages.find((stage) => !stage.ready)?.id ?? 'export',
        quality,
        disclaimer: '存在性检查不是制作完成证明；导出后仍需重载和播放验收。',
    };
}
