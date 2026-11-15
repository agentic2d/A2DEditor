import { tr } from './i18n';
import type { useSession } from './useSession';
export function CanvasToolSelector({ interaction, }: {
    interaction: ReturnType<typeof useSession>;
}) {
    const { state, session } = interaction;
    return (<label>
      画布工具
      <select aria-label="统一画布工具" value={state.tool} onChange={(e) => session?.update(session.inspect().revision, {
            tool: e.target.value,
            vertex: null,
            topology: null,
        })}>
        <option value="brush-pull">{tr('Pull brush')}</option>
        <option value="brush-smooth">{tr('Smooth brush')}</option>
        <option value="brush-inflate">{tr('Inflate brush')}</option>
        <option value="select">网格选择/顶点</option>
        <option value="lasso-select">对象套索选择</option>
        <option value="native-edit">原生变形器控制点</option>
        <option value="topology-vertex">拓扑顶点</option>
        <option value="topology-edge">拓扑边</option>
        <option value="topology-face">拓扑面</option>
        <option value="bone-edit">骨骼 Edit</option>
        <option value="bone-new">新建骨骼</option>
        <option value="bone-extrude">挤出骨骼</option>
        <option value="bone-bind">批量绑定骨骼</option>
        <option value="bone-auto">骨骼 Auto</option>
        <option value="bone-fk">骨骼 FK</option>
        <option value="bone-ik">骨骼 IK 子工具</option>
        <option value="skin-brush">蒙皮权重笔刷</option>
        <option value="skeleton-ik">骨骼链 IK</option>
      </select>
    </label>);
}
