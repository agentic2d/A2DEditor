import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { fitModel, frameSelection, resetView } from '../../../packages/edit/src/frame-view';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { resolveShortcut, shortcutBinding, type ShortcutMap, } from '../../../packages/edit/src/shortcut-registry';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EvaluatedMesh } from '../../../packages/eval/src/document';
import type { useSession } from './useSession';
export type FrameTarget = 'selection' | 'model' | 'reset';
export function useCanvasFraming(workspace: EditorWorkspace, canvas: RefObject<HTMLCanvasElement | null>, doc: EditorDocument, meshes: readonly EvaluatedMesh[], interaction: ReturnType<typeof useSession>, shortcuts: ShortcutMap, busy: () => boolean, report: (text: string) => void) {
    const { session, state } = interaction;
    const pending = useRef<'open' | 'replace' | null>('open');
    useLayoutEffect(() => workspace.subscribeChanges((change) => {
        if (change.kind === 'replace')
            pending.current = 'replace';
    }), [workspace]);
    useLayoutEffect(() => {
        if (!pending.current || !session)
            return;
        const replacing = pending.current === 'replace';
        pending.current = null;
        const current = session.inspect();
        if (!replacing && current.revision !== 0)
            return;
        const view = doc.authoring?.nativeCascade?.runtimeCanvas ? fitModel(meshes) : resetView;
        if (view.zoom !== current.view.zoom || view.pan.some((p, i) => p !== current.view.pan[i]))
            session.update(current.revision, { view });
    }, [session, doc, meshes]);
    const frame = (target: FrameTarget) => {
        if (!session || !canvas.current || busy())
            return;
        try {
            const current = session.inspect();
            const view = target === 'reset'
                ? resetView
                : target === 'model'
                    ? fitModel(meshes)
                    : frameSelection(doc, meshes, current, canvas.current.getBoundingClientRect());
            session.update(current.revision, { view });
            canvas.current.focus({ preventScroll: true });
        }
        catch (error) {
            report(String(error));
        }
    };
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.defaultPrevented ||
                event.repeat ||
                event.isComposing ||
                !(event.target instanceof Element) ||
                !event.target.closest('.mesh-edit-viewport,.object-tree-select') ||
                event.target.closest('input,textarea,select,[contenteditable=true]'))
                return;
            const binding = shortcutBinding(event);
            if (!binding || resolveShortcut(shortcuts, 'CANVAS', binding) !== 'canvas.frameView')
                return;
            event.preventDefault();
            frame('selection');
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [canvas, session, shortcuts, doc, meshes, state, busy, report]);
    return frame;
}
