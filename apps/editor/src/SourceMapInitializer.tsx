import type { EditableMesh } from '../../../packages/model/src/document';
export function SourceMapInitializer({ mesh, onInitialize, }: {
    mesh: EditableMesh;
    onInitialize: (sources: string, indices: string) => void;
}) {
    return (<section aria-label="来源映射初始化">
      <p>
        从当前网格建立一对一来源记录，随后可编辑高级映射。初始化只修改输入草稿；预览、确认后才写入历史。
      </p>
      <button type="button" onClick={() => onInitialize(JSON.stringify(Array.from({ length: mesh.forms[0]!.length / 2 }, (_, index) => ({
            kind: 'FromOld',
            index,
        }))), JSON.stringify(Array.from(mesh.indices)))}>
        从当前网格初始化来源映射
      </button>
    </section>);
}
