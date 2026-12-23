import { openBoneDialog } from './BoneCreationDialog';
import { createPortal } from 'react-dom';
import { BoneChainPicker, currentBoneChain } from './BoneChainPicker';
import { showPropertyGroup } from './RememberedGroup';
import { useCanvasCancel, useCanvasPointerCapture } from './useCanvasCancelScope';
import { tr } from './i18n';
import { recordPoseGesture } from '../../../packages/edit/src/record-pose';
import type { EditCommand } from '../../../packages/edit/src/commands/types';
import { useEffect, useRef, useState } from 'react';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { useSession } from './useSession';
import { EditDraft } from '../../../packages/edit/src/draft';
import { screenToCanvas } from '../../../packages/edit/src/pick';
import { weightBrushCommand } from '../../../packages/edit/src/weight-brush';
import { posedSkeletonGeometry as skeletonGeometry } from '../../../packages/eval/src/skeleton-posed';
import { evaluateDocument } from '../../../packages/eval/src/document';
export function SkeletonCanvas({ settingsHost, workspace, doc, interaction, onDraft, previewParameters, }: {
    settingsHost: HTMLElement;
    workspace: EditorWorkspace;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    previewParameters?: Readonly<Record<string, number>>;
    onDraft: (doc: EditorDocument | null) => void;
}) {
    const { state, session } = interaction;
    const [bone, setBone] = useState(''), [radius, setRadius] = useState(0.2), [strength, setStrength] = useState(0.3), [brushMode, setBrushMode] = useState('add'), [replaceValue, setReplaceValue] = useState(1), [error, setError] = useState('');
    const chain = currentBoneChain(doc, interaction.chainId);
    const ik = state.tool === 'skeleton-ik';
    const active = useRef<{
        draft: EditDraft;
        base: EditorDocument;
        points: (readonly [
            number,
            number
        ])[];
        targetId?: string;
        recording: {
            motionId: string;
            time: number;
        } | null;
    } | null>(null);
    const cancel = () => {
        active.current?.draft.cancel();
        active.current = null;
        onDraft(null);
    };
    const capturePointer = useCanvasPointerCapture();
    useCanvasCancel(() => {
        if (!active.current)
            return false;
        cancel();
        return true;
    });
    useEffect(() => {
        cancel();
    }, [
        state.documentRevision,
        state.locked,
        state.tool,
        chain?.id,
        JSON.stringify(state.selection),
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
        JSON.stringify(session?.inspectAutoKey() ?? null),
    ]);
    useEffect(() => setError(''), [state.tool, chain?.id]);
    useEffect(() => () => {
        active.current?.draft.cancel();
    }, []);
    const geometry = skeletonGeometry(doc, previewParameters ?? state.parameters), mesh = doc.meshes.find((m) => state.selection.includes(m.id)), skin = doc.authoring?.skins?.find((s) => s.meshId === mesh?.id), evaluated = state.tool === 'skin-brush' && skin && bone && mesh
        ? evaluateDocument(doc, state.parameters).find((m) => m.id === mesh.id)
        : undefined;
    const xy = (p: readonly number[]) => [
        (p[0]! * state.view.zoom + state.view.pan[0] + 1) * 256,
        (1 - p[1]! * state.view.zoom - state.view.pan[1]) * 256,
    ];
    const enabled = state.tool === 'skin-brush' || ik || state.tool === 'skeleton-target';
    const tip = ik && chain ? geometry.find((g) => g.id === chain.boneIds.at(-1)) : undefined;
    const endpoint = tip && xy(tip.tail);
    if (!doc.authoring?.bones.length)
        return ik ? (<div className="chain-ik-bar">
        <span>{tr('Create bones first')}</span>
        <button onClick={() => openBoneDialog()}>{tr('Go to bone creation')}</button>
      </div>) : null;
    return (<>
      
      {state.tool === 'skin-brush' &&
            createPortal(<div className="weight-tool">
            <label className="tool-row">
              {tr('Weight brush bone')}
              <select aria-label={tr('Weight brush bone')} value={bone} onChange={(e) => setBone(e.target.value)}>
                <option value="">{tr('Choose a bone')}</option>
                {doc.authoring.bones.map((b) => (<option key={b.id} value={b.id}>
                    {b.name}
                  </option>))}
              </select>
            </label>
            <label>
              {tr('Radius')}
              <input aria-label={tr('Weight brush radius')} type="number" min={0.001} step="any" value={radius} onChange={(e) => setRadius(Number(e.target.value))}/>
            </label>
            <label>
              {tr('Strength')}
              <input aria-label={tr('Weight brush strength')} type="number" min={0} max={1} step="any" value={strength} onChange={(e) => setStrength(Number(e.target.value))}/>
            </label>
            <label className="tool-row">
              {tr('Weight brush mode')}
              <select aria-label={tr('Weight brush mode')} value={brushMode} onChange={(e) => setBrushMode(e.target.value)}>
                <option value="add">{tr('Add')}</option>
                <option value="subtract">{tr('Subtract')}</option>
                <option value="replace">{tr('Replace')}</option>
                <option value="smooth">{tr('Smooth')}</option>
              </select>
            </label>
            {brushMode === 'replace' && (<label>
                {tr('Replace value')}
                <input aria-label={tr('Weight brush replace value')} type="number" min={0} max={1} step="any" value={replaceValue} onChange={(e) => setReplaceValue(Number(e.target.value))}/>
              </label>)}
            {error && <p role="alert">{error}</p>}
          </div>, settingsHost)}
      {enabled && state.tool !== 'skin-brush' && (<div className={ik ? 'chain-ik-bar' : 'skeleton-canvas-bar'} style={endpoint && endpoint[1]! > 370 ? { top: 0, bottom: 'auto' } : undefined}>
          {ik && (<>
              {doc.authoring.chains?.length ? (<BoneChainPicker doc={doc} interaction={interaction} label={tr('IK bone chain')}/>) : null}
              <button onClick={() => showPropertyGroup('bone-chains')}>
                {tr('Manage bone chains')}
              </button>
              <span>
                {tr(chain
                    ? 'Chain drag tip'
                    : doc.authoring.chains?.length
                        ? 'Choose a chain'
                        : 'No IK chain')}
              </span>
            </>)}
          {state.tool === 'skeleton-target' && (<span>{tr('Drag a fixed IK target handle on the canvas')}</span>)}
          {error && <p role="alert">{error}</p>}
        </div>)}
      <svg aria-label={tr('Skeleton skinning canvas')} tabIndex={0} viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: enabled && !state.locked ? 'all' : 'none',
            touchAction: 'none',
        }} onPointerDown={(e) => {
            if (e.button !== 0 ||
                !enabled ||
                state.locked ||
                state.tool === 'skeleton-target' ||
                (ik && !chain))
                return;
            e.stopPropagation();
            cancel();
            active.current = {
                draft: new EditDraft(workspace),
                base: workspace.inspect().document,
                points: [],
                recording: session?.inspectAutoKey() ?? null,
            };
            capturePointer(e.currentTarget, e.pointerId);
            e.currentTarget.focus();
        }} onPointerMove={(e) => {
            const a = active.current;
            if (!a || !e.currentTarget.hasPointerCapture(e.pointerId))
                return;
            try {
                const p = screenToCanvas(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY), target: readonly [
                    number,
                    number
                ] = [
                    (p[0] - state.view.pan[0]) / state.view.zoom,
                    (p[1] - state.view.pan[1]) / state.view.zoom,
                ];
                a.points.push(target);
                if (a.targetId) {
                    const selected = a.base.authoring!.bones.find((b) => b.id === a.targetId)!;
                    const commands: EditCommand[] = [
                        {
                            type: 'bone.put',
                            bone: { ...selected, ikTarget: { x: target[0], y: target[1], enabled: true } },
                        },
                        { type: 'skeleton.targets.solve' },
                    ];
                    onDraft(a.draft.update(recordPoseGesture(a.base, commands, a.recording)));
                    setError('');
                    return;
                }
                onDraft(a.draft.update(recordPoseGesture(a.base, [
                    state.tool === 'skin-brush'
                        ? weightBrushCommand(a.base, mesh?.id ?? '', bone, a.points, radius, strength, brushMode === 'smooth'
                            ? 'smooth'
                            : brushMode === 'replace'
                                ? 'replace'
                                : brushMode === 'subtract', state.parameters, replaceValue)
                        : {
                            type: 'skeleton.ik',
                            chainId: chain!.id,
                            target,
                            iterations: 32,
                            tolerance: 0.001,
                        },
                ], state.tool === 'skin-brush' ? null : a.recording)));
                setError('');
            }
            catch (error) {
                cancel();
                setError(String(error));
            }
        }} onPointerUp={(e) => {
            const a = active.current;
            active.current = null;
            try {
                if (a?.points.length)
                    a.draft.commit();
                else
                    a?.draft.cancel();
            }
            catch (error) {
                setError(String(error));
            }
            onDraft(null);
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={cancel} onLostPointerCapture={cancel}>
        {Array.from(geometry, (g) => {
            const h = xy(g.head), t = xy(g.tail);
            return (<g key={g.id}>
              <line x1={h[0]} y1={h[1]} x2={t[0]} y2={t[1]} stroke={(ik ? chain?.boneIds.includes(g.id) : state.selection.includes(g.id))
                    ? '#ffdd44'
                    : '#55ccff'} strokeWidth={4}/>
              <circle cx={h[0]} cy={h[1]} r={5} fill="#55ccff"/>
            </g>);
        })}

        {endpoint && (<circle aria-label={tr('Chain tip handle')} cx={endpoint[0]} cy={endpoint[1]} r={7} stroke="#ffdd44" strokeWidth={3} fill="#342d17" style={{ cursor: state.locked ? 'default' : 'grab' }}/>)}
        {doc.authoring.bones
            .filter((b) => b.ikTarget?.enabled)
            .map((b) => {
            const p = xy([b.ikTarget!.x, b.ikTarget!.y]);
            return (<circle key={`target-${b.id}`} aria-label={tr('Fixed IK target handle {id}', { id: b.id })} cx={p[0]} cy={p[1]} r={7} fill="#ff66cc" style={{
                    pointerEvents: state.tool === 'skeleton-target' && !state.locked ? 'all' : 'none',
                }} onPointerDown={(e) => {
                    if (e.button !== 0 || state.locked || state.tool !== 'skeleton-target')
                        return;
                    e.stopPropagation();
                    cancel();
                    active.current = {
                        draft: new EditDraft(workspace),
                        base: workspace.inspect().document,
                        points: [],
                        recording: session?.inspectAutoKey() ?? null,
                        targetId: b.id,
                    };
                    capturePointer(e.currentTarget.ownerSVGElement!, e.pointerId);
                    e.currentTarget.ownerSVGElement!.focus();
                }}/>);
        })}
        {state.tool === 'skin-brush' && skin && bone && (<text aria-label={tr('Weight influence legend')} x={8} y={18} fill="white" fontSize={12}>
            {tr('Weight influence {bone}: blue 0 → red 1', { bone })}
          </text>)}
        {skin &&
            evaluated &&
            bone &&
            skin.vertices.map((row, i) => {
                const p = xy([evaluated.positions[i * 2]!, evaluated.positions[i * 2 + 1]!]), w = row.find((v) => v.boneId === bone)?.weight ?? 0;
                return (<circle key={i} aria-label={tr('Vertex {index} weight {weight} for bone {bone}', {
                        index: i,
                        weight: w,
                        bone,
                    })} cx={p[0]} cy={p[1]} r={5} fill={`rgb(${Math.round(w * 255)},50,${Math.round((1 - w) * 255)})`}/>);
            })}
      </svg>
    </>);
}
