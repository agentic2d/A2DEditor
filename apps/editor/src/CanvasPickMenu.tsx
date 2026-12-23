import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { PickCandidate } from '../../../packages/edit/src/canvas-pick';
import { deformerGuides } from '../../../packages/edit/src/deformer-guides';
import type { EvaluatedMesh } from '../../../packages/eval/src/document';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { SessionSnapshot } from '../../../packages/edit/src/session';
import { tr } from './i18n';
import { trianglePath } from './canvas-mesh-path';
import './canvas-pick-menu.css';
export interface PickMenuState {
    x: number;
    y: number;
    candidates: PickCandidate[];
}
export function CanvasPickMenu({ menu, overlay, doc, meshes, state, onSelect, onDismiss, }: {
    menu: PickMenuState;
    overlay: HTMLElement;
    doc: EditorDocument;
    meshes: readonly EvaluatedMesh[];
    state: SessionSnapshot;
    onSelect: (id: string) => void;
    onDismiss: (restoreFocus: boolean) => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const dismiss = useRef(onDismiss);
    dismiss.current = onDismiss;
    useLayoutEffect(() => {
        const element = ref.current!;
        const bounds = element.getBoundingClientRect();
        const align = (start: number, size: number, limit: number) => Math.max(8, Math.min(start + 6, limit - size - 8));
        element.style.left = align(menu.x, bounds.width, window.innerWidth) + 'px';
        element.style.top = align(menu.y, bounds.height, window.innerHeight) + 'px';
        element.querySelector('button')?.focus({ preventScroll: true });
        const close = () => dismiss.current(false);
        const outside = (event: Event) => {
            if (event.target instanceof Node && !element.contains(event.target))
                close();
        };
        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('focusin', outside, true);
        window.addEventListener('resize', close);
        window.addEventListener('blur', close);
        return () => {
            document.removeEventListener('pointerdown', outside, true);
            document.removeEventListener('focusin', outside, true);
            window.removeEventListener('resize', close);
            window.removeEventListener('blur', close);
        };
    }, [menu]);
    const guides = useMemo(() => menu.candidates.some((c) => c.kind !== 'mesh')
        ? deformerGuides(doc, state.parameters, [], true)
        : [], [doc, menu, JSON.stringify(state.parameters)]);
    const candidate = menu.candidates[active] ?? menu.candidates[0]!;
    const preview = useMemo(() => {
        const mesh = meshes.find((m) => m.id === candidate.id);
        if (candidate.kind === 'mesh' && mesh)
            return trianglePath(mesh);
        const guide = guides.find((g) => g.id === candidate.id);
        if (!guide)
            return '';
        const { pan, zoom } = state.view;
        return ('M' +
            guide.outline
                .map(([x, y]) => [(1 + pan[0] + x * zoom) * 256, (1 - pan[1] - y * zoom) * 256])
                .join('L'));
    }, [candidate, meshes, guides, JSON.stringify(state.view)]);
    return (<>
      {createPortal(<svg className="canvas-pick-preview" viewBox="0 0 512 512" aria-hidden="true">
          <path data-preview-id={candidate.id} d={preview} vectorEffect="non-scaling-stroke" strokeWidth={candidate.kind === 'mesh' ? 1 : 3} fill={candidate.kind === 'mesh' ? '#ffda5540' : 'none'}/>
        </svg>, overlay)}
      {createPortal(<div ref={ref} className="canvas-pick-menu" role="menu" aria-label={tr('Pick overlapping objects')} onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    e.stopPropagation();
                    e.preventDefault();
                    onDismiss(true);
                    return;
                }
                if (e.key === 'Tab') {
                    onDismiss(true);
                    return;
                }
                const count = menu.candidates.length;
                const next = ({
                    ArrowDown: (active + 1) % count,
                    ArrowUp: (active + count - 1) % count,
                    Home: 0,
                    End: count - 1,
                } as Record<string, number>)[e.key];
                if (next === undefined)
                    return;
                e.stopPropagation();
                e.preventDefault();
                e.currentTarget.querySelectorAll('button')[next]?.focus();
            }}>
          {menu.candidates.map(({ id, kind, depth }, index) => {
                const label = tr(kind === 'mesh'
                    ? 'Mesh'
                    : kind === 'warp'
                        ? 'Warp guide type'
                        : 'Rotation guide type');
                return (<button type="button" key={id} role="menuitem" data-kind={kind} tabIndex={active === index ? 0 : -1} title={id} style={{ paddingInlineStart: 8 + Math.min(4, depth) * 10 }} onFocus={() => setActive(index)} onPointerMove={(e) => {
                        if (e.pointerType === 'mouse' && document.activeElement !== e.currentTarget)
                            e.currentTarget.focus({ preventScroll: true });
                    }} onClick={() => onSelect(id)}>
                <span>{label}</span>
                <strong>{id}</strong>
              </button>);
            })}
        </div>, document.body)}
    </>);
}
