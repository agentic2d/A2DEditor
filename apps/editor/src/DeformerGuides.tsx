import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { deformerGuides } from '../../../packages/edit/src/deformer-guides';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { tr } from './i18n';
import './deformer-guides.css';
export function DeformerGuides({ doc, pose, interaction, settingsHost, busy, focusCanvas, }: {
    doc: EditorDocument;
    pose: Readonly<Record<string, number>>;
    interaction: ReturnType<typeof useSession>;
    settingsHost: HTMLElement;
    busy: boolean;
    focusCanvas: () => void;
}) {
    const [showAll, setShowAll] = useState(false);
    const { session, state } = interaction;
    const { view, selection } = state;
    const guides = useMemo(() => deformerGuides(doc, pose, selection, showAll), [doc, JSON.stringify(pose), JSON.stringify(selection), showAll]);
    const enabled = session && !state.locked && !busy;
    const pick = (id: string) => {
        if (!session || !enabled)
            return;
        session.update(session.inspect().revision, { selection: [id], vertex: null, topology: null });
        focusCanvas();
    };
    const project = ([x, y]: readonly [
        number,
        number
    ]) => [(1 + view.pan[0] + x * view.zoom) * 256, (1 - view.pan[1] - y * view.zoom) * 256] as const;
    const path = (points: readonly (readonly [
        number,
        number
    ])[]) => 'M' + points.map(project).join('L');
    if (!doc.authoring?.nativeCascade?.deformers.length)
        return null;
    return (<>
      {createPortal(<label className="tool-row">
          {tr('Guide scope')}
          <select aria-label={tr('Deformer guides')} value={showAll ? 'all' : 'chain'} onChange={(e) => setShowAll(e.target.value === 'all')}>
            <option value="chain">{tr('Active hierarchy guides')}</option>
            <option value="all">{tr('Show all deformer guides')}</option>
          </select>
        </label>, settingsHost)}
      <svg className="deformer-guides" aria-label={tr('Deformer guides')} viewBox="0 0 512 512">
        {guides.map(({ id, kind, outline, lattice }) => {
            const selected = selection.includes(id);
            const name = tr(kind === 'warp' ? 'Pick warp guide' : 'Pick rotation guide', { id });
            const line = path(outline);
            const pivot = project(outline[0]!);
            return (<g key={id} data-guide-id={id} data-kind={kind} role="button" tabIndex={enabled ? 0 : -1} aria-pressed={selected} aria-label={name} aria-disabled={!enabled} onPointerDown={(e) => {
                    if (e.button !== 0 || !enabled)
                        return;
                    e.preventDefault();
                    e.stopPropagation();
                    pick(id);
                }} onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ')
                        return;
                    e.preventDefault();
                    e.stopPropagation();
                    pick(id);
                }}>
              <title>{name}</title>
              {lattice.length > 0 && (<path className="guide-lattice" d={lattice.map(path).join('')} opacity=".38"/>)}
              <path className="guide-outline" d={line}/>
              {kind === 'rotation' && <circle cx={pivot[0]} cy={pivot[1]} r="5"/>}
              <path className="guide-hit" d={line} strokeWidth={16}/>
              {kind === 'rotation' && (<path className="guide-hit" d={'M' + pivot + 'h0'} strokeWidth={22}/>)}
            </g>);
        })}
      </svg>
    </>);
}
