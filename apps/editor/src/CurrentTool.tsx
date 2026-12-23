import { openBoneDialog } from './BoneCreationDialog';
import { useState, type ReactNode } from 'react';
import { canvasToolGroups, canvasVariants } from './canvas-tools';
import { tr, type MessageKey } from './i18n';
import type { useSession } from './useSession';
import type { SelectionAction } from '../../../packages/edit/src/tool-selection';
import type { EditorDocument } from '../../../packages/model/src/document';
import './current-tool.css';
const toolNames = new Map(canvasToolGroups.flatMap((group) => group.tools.map((t) => [t.value, t.label] as const)));
const instructions: Partial<Record<string, MessageKey>> = {
    select: 'Canvas guide select',
    'lasso-select': 'Canvas guide lasso-select',
    'native-edit': 'Canvas guide native-edit',
    'create-warp': 'Canvas guide create-warp',
    'create-rotation': 'Canvas guide create-rotation',
    'brush-pull': 'Canvas guide brush-pull',
    'brush-smooth': 'Canvas guide brush-smooth',
    'brush-inflate': 'Canvas guide brush-inflate',
    'bone-new': 'Canvas guide bone-new',
    'bone-extrude': 'Canvas guide bone-extrude',
    'bone-bind': 'Canvas guide bone-bind',
    'bone-edit': 'Canvas guide bone-edit',
    'bone-auto': 'Canvas guide bone-auto',
    'bone-fk': 'Canvas guide bone-fk',
    'bone-ik': 'Canvas guide bone-ik',
    'skin-brush': 'Canvas guide skin-brush',
    'skeleton-ik': 'Canvas guide skeleton-ik',
    'skeleton-target': 'Canvas guide skeleton-target',
};
export function CurrentTool({ interaction, doc, onSelect, preview, busy, }: {
    interaction: ReturnType<typeof useSession>;
    doc: EditorDocument;
    onSelect: (action: SelectionAction) => void;
    preview: boolean;
    busy: boolean;
}) {
    const { state } = interaction;
    const { tool, selection } = state;
    const name = toolNames.get(tool);
    const elements = tool.startsWith('topology-');
    const brush = tool.startsWith('brush-');
    const selected = selection[0];
    const mesh = doc.meshes.some((m) => selection.includes(m.id));
    const native = selection.length === 1
        ? doc.authoring?.nativeCascade?.deformers.find((n) => n.id === selected)?.type
        : undefined;
    const variants = canvasVariants(tool);
    const needsBones = tool === 'skin-brush' ||
        tool.startsWith('skeleton-') ||
        (tool.startsWith('bone-') && tool !== 'bone-new');
    const missingBones = needsBones && !doc.authoring?.bones.length;
    const hint = missingBones
        ? tr('Create bones first in properties')
        : native === 'rotation' && (tool === 'select' || tool === 'native-edit')
            ? tr('Rotation handle gestures')
            : brush && native === 'rotation'
                ? tr('Use handles for a rotation')
                : brush &&
                    native !== 'warp' &&
                    (!mesh || selection.some((id) => !doc.meshes.some((m) => m.id === id)))
                    ? tr('Select meshes or a warp')
                    : instructions[tool]
                        ? tr(instructions[tool]!)
                        : undefined;
    return (<header className="current-tool-header">
      <div>
        <strong>{preview ? tr('Canvas preview') : name ? tr(name) : tool}</strong>
        <span title={selection.join('、')}>
          {selection.length > 1
            ? tr('Selected objects summary', { count: selection.length })
            : selected}
        </span>
      </div>
      {preview ? (<p>{tr('Exit preview to edit')}</p>) : (<>
          {hint && !(missingBones && tool === 'skeleton-ik') && <p>{hint}</p>}
          {native === 'warp' && tool === 'native-edit' && <p>{tr('Warp handle gestures')}</p>}
          {variants.length > 0 && (<p className="tool-keys">
              {tr('Canvas variant keys')}{' '}
              {variants.map((id, i) => (<span key={id}>
                  <kbd>{i + 1}</kbd>
                  {brush
                        ? tr(id === 'CIRCLE'
                            ? 'Circle tip'
                            : id === 'LINE'
                                ? 'Line tip'
                                : 'Rectangle tip')
                        : tr(toolNames.get(id)!)}
                </span>))}
            </p>)}
          {missingBones && tool !== 'skeleton-ik' && (<button onClick={() => openBoneDialog()}>{tr('Go to bone creation')}</button>)}
          {(tool === 'select' || tool === 'lasso-select' || elements) && (<label className="tool-row">
              {elements ? tr('Element selection') : tr('Mesh selection actions')}
              <select value="" aria-label={tr('Selection actions')} disabled={state.locked || busy || (elements && !mesh)} onChange={(e) => onSelect(e.target.value as SelectionAction)}>
                <option disabled value="">
                  {tr('Choose selection action')}
                </option>
                <option value="all">{tr('Select all in scope')}</option>
                <option value="invert">{tr('Invert scoped selection')}</option>
                {elements && (<option disabled={!state.topology?.elements.length} value="linked">
                    {tr('Select linked elements')}
                  </option>)}
                <option value="none">{tr('Deselect all')}</option>
              </select>
            </label>)}
        </>)}
    </header>);
}
export function KeyformSection({ children }: {
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    return (<details id="editor-keyforms" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{tr('Keyforms and local brushes')}</summary>
      {open && children}
    </details>);
}
