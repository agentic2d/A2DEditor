import { tr } from './i18n';
import type { useSession } from './useSession';
export function CanvasToolSelector({ interaction, }: {
    interaction: ReturnType<typeof useSession>;
}) {
    const { state, session } = interaction;
    return (<label className="canvas-tool-selector">
      <span>{tr('Canvas tools')}</span>
      <select id="editor-canvas-tool" aria-label={tr('Unified canvas tool')} value={state.tool} onChange={(e) => {
            const tool = e.target.value;
            if (!session)
                return;
            session.update(session.inspect().revision, { tool, vertex: null, topology: null });
            if (tool.startsWith('brush-') || tool.startsWith('bone-'))
                window.dispatchEvent(new Event('editor-reveal-current-tool'));
        }}>
        <optgroup label={tr('Selection and deformers')}>
          <option value="select">{tr('Mesh selection / vertices')}</option>
          <option value="lasso-select">{tr('Object lasso selection')}</option>
          <option value="native-edit">{tr('Native deformer control points')}</option>
        </optgroup>
        <optgroup label={tr('Mesh topology tools')}>
          <option value="topology-vertex">{tr('Topology vertices')}</option>
          <option value="topology-edge">{tr('Topology edges')}</option>
          <option value="topology-face">{tr('Topology faces')}</option>
        </optgroup>
        <optgroup label={tr('Deformation brushes')}>
          <option value="brush-pull">{tr('Pull brush')}</option>
          <option value="brush-smooth">{tr('Smooth brush')}</option>
          <option value="brush-inflate">{tr('Inflate brush')}</option>
        </optgroup>
        <optgroup label={tr('Skeleton and skinning')}>
          <option value="bone-edit">{tr('Bone edit')}</option>
          <option value="bone-new">{tr('New bone')}</option>
          <option value="bone-extrude">{tr('Extrude bone')}</option>
          <option value="bone-bind">{tr('Batch bind bones')}</option>
          <option value="bone-auto">{tr('Bone auto')}</option>
          <option value="bone-fk">{tr('Bone FK')}</option>
          <option value="bone-ik">{tr('Bone IK subtool')}</option>
          <option value="skin-brush">{tr('Skin weight brush')}</option>
          <option value="skeleton-ik">{tr('Bone chain IK')}</option>
        </optgroup>
      </select>
    </label>);
}
