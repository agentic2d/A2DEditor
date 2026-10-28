import type { EditorDocument } from '../../model/src/document';
export function validateLabImport(doc: EditorDocument): void {
    const mesh = doc.meshes[0];
    if (doc.meshes.length !== 1 ||
        !mesh ||
        mesh.id !== 'quad' ||
        doc.parameters.length !== 3 ||
        doc.parameters.some((p) => !['x', 'y', 'angle'].includes(p.id) || p.min !== -1 || p.max !== 1 || p.defaultValue !== 0) ||
        mesh.grid.axes.length !== 2 ||
        mesh.grid.axes.some((a, i) => a.parameterId !== ['x', 'y'][i] || Array.from(a.keys).join(',') !== '-1,0,1'))
        throw new RangeError('当前编辑面板仅支持 quad / x,y,angle 模型；包已解析但未替换当前模型');
}
