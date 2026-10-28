import { tr } from './i18n';
import { CanvasRenderLoop } from '../../../packages/render-webgl/src/canvas-render-wake';
import { CanvasPointer } from './canvas-pointer';
import { type useSession } from './useSession';
import { drawDocument } from '../../../packages/render-webgl/src/document';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type EditorDocument } from '../../../packages/model/src/document';
import { evaluateDocument } from '../../../packages/eval/src/document';
import { MeshRenderer } from '../../../packages/render-webgl/src/mesh';
import { EditorWorkspace, EditDraft } from '../../../packages/edit/src/index';
import { pickVertex, screenToCanvas } from '../../../packages/edit/src/pick';
export function MeshEditor({ workspace, interactionSession, }: {
    workspace: EditorWorkspace;
    interactionSession: ReturnType<typeof useSession>;
}) {
    const [snapshot, setSnapshot] = useState(() => workspace.inspect());
    useEffect(() => workspace.subscribe(() => setSnapshot(workspace.inspect())), [workspace]);
    const history = useMemo(() => workspace.linearHistory(), [workspace, snapshot]);
    const { session, state: interaction } = interactionSession;
    const [draft, setDraft] = useState<EditorDocument | null>(null), [status, setStatus] = useState(tr('Initializing'));
    const angle = interaction.parameters.angle ?? 0, key = interaction.parameters.x ?? 0, selected = interaction.vertex?.index ?? null;
    const setSelected = (index: number | null) => session?.update(session.inspect().revision, {
        vertex: index === null ? null : { meshId: 'quad', index },
    });
    const setParameter = (id: string, value: number) => {
        if (session)
            session.update(session.inspect().revision, {
                parameters: { ...session.inspect().parameters, [id]: value },
            });
    };
    const pointer = useRef(new CanvasPointer());
    const poseKey = JSON.stringify(interaction.parameters), viewKey = JSON.stringify(interaction.view);
    useEffect(() => {
        drag.current?.transaction.cancel();
        drag.current = null;
        pointer.current.cancel();
        setDraft(null);
    }, [snapshot.revision, interaction.locked, poseKey, viewKey]);
    const canvas = useRef<HTMLCanvasElement>(null), renderer = useRef<MeshRenderer | null>(null);
    const drag = useRef<{
        transaction: EditDraft;
        vertex: number;
        target: readonly [
            number,
            number
        ] | null;
        next: EditorDocument | null;
    } | null>(null);
    const doc = draft ?? history.present, parameters = interaction.parameters, meshes = evaluateDocument(doc, parameters).map((m) => ({
        ...m,
        positions: Float32Array.from(m.positions, (v, i) => v * interaction.view.zoom + interaction.view.pan[i % 2]!),
    })), mesh = meshes.find((m) => m.id === 'quad');
    const latestDraw = useRef({ doc, parameters, view: interaction.view });
    latestDraw.current = { doc, parameters, view: interaction.view };
    const renderLoop = useRef<CanvasRenderLoop | null>(null);
    const [generation, setGeneration] = useState(0);
    useEffect(() => {
        const element = canvas.current!;
        const loop = new CanvasRenderLoop(() => {
            const active = renderer.current;
            if (!active)
                return;
            const latest = latestDraw.current;
            try {
                active.setMask(latest.doc.p1Effects?.maskRect ?? null);
                drawDocument(active, latest.doc, latest.parameters, latest.view);
                setStatus('editable mesh ready');
            }
            catch (e) {
                setStatus(String(e));
            }
        });
        renderLoop.current = loop;
        const observer = new ResizeObserver(() => loop.request());
        observer.observe(element);
        const create = () => {
            renderer.current = new MeshRenderer(element);
            setGeneration((v) => v + 1);
        };
        const lost = (e: Event) => {
            e.preventDefault();
            drag.current?.transaction.cancel();
            drag.current = null;
            setDraft(null);
            renderer.current?.dispose();
            renderer.current = null;
            setStatus('context lost');
        };
        const restored = () => {
            try {
                create();
            }
            catch (e) {
                setStatus(String(e));
            }
        };
        try {
            create();
        }
        catch (e) {
            setStatus(String(e));
        }
        element.addEventListener('webglcontextlost', lost);
        element.addEventListener('webglcontextrestored', restored);
        return () => {
            observer.disconnect();
            loop.dispose();
            renderLoop.current = null;
            drag.current?.transaction.cancel();
            renderer.current?.dispose();
            renderer.current = null;
            element.removeEventListener('webglcontextlost', lost);
            element.removeEventListener('webglcontextrestored', restored);
        };
    }, []);
    useEffect(() => {
        renderLoop.current?.request();
    }, [doc, parameters, interaction.view, generation]);
    const cancel = () => {
        drag.current?.transaction.cancel();
        drag.current = null;
        pointer.current.cancel();
        setDraft(null);
    };
    return (<section>
      <h2>{tr('Mesh history')}</h2>
      <p>{tr('Mesh editing help')}</p>
      <p>
        <label htmlFor="editor-angle">{tr('Edit rotation')}</label>
        <input disabled={draft !== null} id="editor-angle" type="range" min="-1" max="1" step="0.01" value={angle} onChange={(e) => {
            cancel();
            setParameter('angle', Number(e.target.value));
        }}/>
      </p>
      <p>
        <label htmlFor="editor-key">{tr('Edit keyform')}</label>
        <select id="editor-key" disabled={draft !== null} value={key} onChange={(e) => {
            cancel();
            setParameter('x', Number(e.target.value));
        }}>
          <option value={-1}>X=-1</option>
          <option value={0}>X=0</option>
          <option value={1}>X=1</option>
        </select>
      </p>
      <div style={{ position: 'relative', width: '100%', maxWidth: 512 }}>
        <canvas ref={canvas} data-revision={snapshot.revision} width={512} height={512} aria-label={tr('Editable mesh canvas')} style={{ touchAction: 'none' }} tabIndex={0} onPointerDown={(e) => {
            if (e.button !== 0 || !mesh || interaction.locked || !session)
                return;
            if (pointer.current.owns(e.pointerId))
                return;
            const rect = e.currentTarget.getBoundingClientRect(), vertex = pickVertex(mesh.positions, rect, e.clientX, e.clientY);
            setSelected(vertex);
            if (vertex === null || !pointer.current.begin(e.pointerId, e.button))
                return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
                transaction: new EditDraft(workspace),
                vertex,
                target: null,
                next: null,
            };
        }} onPointerMove={(e) => {
            if (!pointer.current.owns(e.pointerId))
                return;
            const d = drag.current;
            if (!d)
                return;
            try {
                const point = screenToCanvas(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY), target: readonly [
                    number,
                    number
                ] = [
                    (point[0] - interaction.view.pan[0]) / interaction.view.zoom,
                    (point[1] - interaction.view.pan[1]) / interaction.view.zoom,
                ];
                d.target = target;
                d.next = d.transaction.update([
                    { type: 'vertex.move', meshId: 'quad', vertex: d.vertex, parameters, target },
                ]);
                setDraft(d.next);
            }
            catch (error) {
                cancel();
                setStatus(String(error));
            }
        }} onPointerUp={(e) => {
            if (!pointer.current.owns(e.pointerId))
                return;
            const d = drag.current;
            pointer.current.cancel();
            drag.current = null;
            try {
                if (d?.next && d.target)
                    d.transaction.commit();
            }
            catch (error) {
                setStatus(String(error));
            }
            setDraft(null);
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={(e) => {
            if (pointer.current.owns(e.pointerId))
                cancel();
        }} onLostPointerCapture={(e) => {
            if (pointer.current.owns(e.pointerId))
                cancel();
        }} onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }}/>
        <svg aria-hidden="true" viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
        }}>
          {Array.from({ length: (mesh?.positions.length ?? 0) / 2 }, (_, i) => (<circle key={i} cx={(mesh!.positions[i * 2]! + 1) * 256} cy={(1 - mesh!.positions[i * 2 + 1]!) * 256} r={i === selected ? 6 : 4} fill={i === selected ? '#ffcc66' : 'white'}/>))}
        </svg>
      </div>
      <p role="status" aria-label={tr('Edit status')}>
        {status}
      </p>
      <label>
        {tr('View zoom')}
        <input aria-label={tr('View zoom')} type="range" min="0.25" max="4" step="0.25" value={interaction.view.zoom} onChange={(e) => session?.update(session.inspect().revision, {
            view: { ...interaction.view, zoom: Number(e.target.value) },
        })}/>
      </label>
      <label>
        <input type="checkbox" aria-label={tr('Lock dragging')} checked={interaction.locked} onChange={(e) => session?.update(session.inspect().revision, { locked: e.target.checked })}/>
        {tr('Lock dragging')}
      </label>
      <p data-testid="selection">
        {selected === null ? tr('Nothing selected') : tr('Selected vertex', { index: selected })}
      </p>
      <button disabled={!snapshot.canUndo || draft !== null} onClick={() => {
            cancel();
            workspace.undo(snapshot.revision);
        }}>
        {tr('Undo mesh operation')}
      </button>{' '}
      <button disabled={!snapshot.redoBranches.length || draft !== null} onClick={() => {
            cancel();
            workspace.redo(snapshot.revision, snapshot.redoBranches.at(-1));
        }}>
        {tr('Redo mesh operation')}
      </button>
      <pre data-testid="editor-vertices">{JSON.stringify(Array.from(mesh?.positions ?? []))}</pre>
      <output data-testid="history-count">{history.past.length}</output>
      <p>{tr('History save help')}</p>
    </section>);
}
