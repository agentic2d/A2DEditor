import { tr } from './i18n';
import type { useSession } from './useSession';
import { canvasToolGroups, canvasToolSelectorId, selectCanvasTool } from './canvas-tools';
export function CanvasToolSelector({ interaction, }: {
    interaction: ReturnType<typeof useSession>;
}) {
    const { state } = interaction;
    return (<label className="canvas-tool-selector">
      <span>{tr('Canvas tools')}</span>
      <select id={canvasToolSelectorId} aria-label={tr('Unified canvas tool')} value={state.tool} onChange={(e) => selectCanvasTool(interaction, e.target.value)}>
        {canvasToolGroups.map((group) => (<optgroup key={group.label} label={tr(group.label)}>
            {group.tools.map((tool) => (<option key={tool.value} value={tool.value}>
                {tr(tool.label)}
              </option>))}
          </optgroup>))}
      </select>
    </label>);
}
