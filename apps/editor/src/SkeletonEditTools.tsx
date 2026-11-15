import { recordPoseGesture } from '../../../packages/edit/src/record-pose';
import { skeletonFkValue } from '../../../packages/edit/src/skeleton-fk';
import { EditDraft } from '../../../packages/edit/src/draft';
import { parseCommand } from '../../../packages/edit/src/commands/registry';
import { useEffect, useRef, useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
import { screenToCanvas } from '../../../packages/edit/src/pick';
import { posedSkeletonGeometry as skeletonGeometry } from '../../../packages/eval/src/skeleton-posed';
export function SkeletonEditTools({ workspace, doc, interaction, onDraft, previewParameters, }: {
    workspace: EditorWorkspace;
    doc: EditorDocument;
    interaction: ReturnType<typeof useSession>;
    previewParameters?: Readonly<Record<string, number>>;
    onDraft: (d: EditorDocument | null) => void;
}) {
    const { state, session } = interaction;
    const mode = state.tool.startsWith('bone-') ? state.tool.slice(5) : 'off';
    const setMode = (value: string) => session?.update(session.inspect().revision, {
        tool: value === 'off' ? 'select' : `bone-${value}`,
    });
    const [id, setId] = useState(''), [bindings, setBindings] = useState<string[]>([]), [error, setError] = useState('');
    const gesture = useRef<{
        draft: EditDraft;
        base: EditorDocument;
        selected?: string;
        moved: boolean;
        recording: {
            motionId: string;
            time: number;
        } | null;
    } | null>(null);
    const cancel = () => {
        gesture.current?.draft.cancel();
        gesture.current = null;
        onDraft(null);
    };
    useEffect(() => {
        cancel();
    }, [
        state.documentRevision,
        state.locked,
        mode,
        JSON.stringify(state.selection),
        JSON.stringify(state.parameters),
        JSON.stringify(state.view),
        JSON.stringify(session?.inspectAutoKey() ?? null),
    ]);
    useEffect(() => () => {
        gesture.current?.draft.cancel();
    }, []);
    const bones = doc.authoring?.bones ?? [], bone = bones.find((b) => state.selection.includes(b.id));
    const run = (commands: unknown[], selected?: string) => {
        try {
            if (gesture.current) {
                let parsed = commands.map(parseCommand);
                const recording = gesture.current.recording;
                if (recording &&
                    parsed.every((c) => c.type === 'pose.values' || c.type === 'skeleton.ik')) {
                    parsed = recordPoseGesture(gesture.current.base, parsed, recording);
                    if (!parsed.length)
                        return;
                }
                onDraft(gesture.current.draft.update(parsed));
                gesture.current.selected = selected;
                gesture.current.moved = true;
                setError('');
                return;
            }
            workspace.executeInput(state.documentRevision, commands);
            if (selected)
                session?.update(session.inspect().revision, { selection: [selected], vertex: null });
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    return (<>
      <div style={{
            position: 'absolute',
            right: 0,
            top: 0,
            background: '#222e',
            color: 'white',
            maxWidth: '60%',
        }}>
        <select aria-label="骨骼编辑子工具" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="off">关闭骨骼子工具</option>
          <option value="edit">Edit：选择骨骼</option>
          <option value="new">Edit：新建</option>
          <option value="extrude">Edit：挤出</option>
          <option value="bind">Edit：批量绑定</option>
          <option value="auto">Pose：Auto</option>
          <option value="fk">Pose：FK</option>
          <option value="ik">Pose：IK</option>
        </select>
        {['new', 'extrude'].includes(mode) && (<input aria-label="画布新骨骼 ID" value={id} onChange={(e) => setId(e.target.value)} placeholder="新骨骼 ID"/>)}
        {mode === 'bind' && (<>
            <select aria-label="批量绑定网格" multiple value={bindings} onChange={(e) => setBindings([...e.target.selectedOptions].map((o) => o.value))}>
              {doc.meshes.map((m) => (<option key={m.id} value={m.id}>
                  {m.id}
                </option>))}
            </select>
            <button disabled={!bone || !bindings.length || state.locked} onClick={() => run(bones.map((b) => ({
                type: 'bone.put',
                bone: {
                    ...b,
                    drawableIds: b.id === bone!.id
                        ? [...new Set([...b.drawableIds, ...bindings])]
                        : b.drawableIds.filter((id) => !bindings.includes(id)),
                },
            })))}>
              批量绑定到选中骨骼
            </button>
            <button disabled={!bindings.length || state.locked} onClick={() => run(bones.map((b) => ({
                type: 'bone.put',
                bone: {
                    ...b,
                    drawableIds: b.drawableIds.filter((id) => !bindings.includes(id)),
                },
            })))}>
              批量解绑
            </button>
          </>)}
        {error && <p role="alert">{error}</p>}
      </div>
      <svg aria-label="骨骼 Edit Pose 工具" tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'Escape')
                cancel();
        }} onPointerUp={(e) => {
            const g = gesture.current;
            gesture.current = null;
            try {
                if (g?.moved) {
                    g.draft.commit();
                    if (g.selected) {
                        session?.update(session.inspect().revision, {
                            selection: [g.selected],
                            vertex: null,
                        });
                        setId('');
                    }
                }
                else
                    g?.draft.cancel();
                setError('');
            }
            catch (error) {
                setError(String(error));
            }
            onDraft(null);
            if (e.currentTarget.hasPointerCapture(e.pointerId))
                e.currentTarget.releasePointerCapture(e.pointerId);
        }} onPointerCancel={cancel} onLostPointerCapture={cancel} viewBox="0 0 512 512" style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: mode !== 'off' && mode !== 'bind' && !state.locked ? 'all' : 'none',
            touchAction: 'none',
        }} onPointerDown={(e) => {
            if (e.button !== 0 || state.locked)
                return;
            cancel();
            gesture.current = {
                draft: new EditDraft(workspace),
                base: workspace.inspect().document,
                moved: false,
                recording: session?.inspectAutoKey() ?? null,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.focus();
        }} onPointerMove={(e) => {
            if (!gesture.current || !e.currentTarget.hasPointerCapture(e.pointerId) || state.locked)
                return;
            const p = screenToCanvas(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY), target: readonly [
                number,
                number
            ] = [
                (p[0] - state.view.pan[0]) / state.view.zoom,
                (p[1] - state.view.pan[1]) / state.view.zoom,
            ];
            const doc = gesture.current.base;
            try {
                if (mode === 'new' || mode === 'extrude') {
                    if (!id.trim() ||
                        [...(doc.authoring?.bones ?? []), ...doc.meshes, ...doc.parameters].some((n) => n.id === id) ||
                        doc.parameters.some((p) => p.id === `${id}.angle`))
                        throw new Error('请输入唯一骨骼 ID');
                    if (mode === 'extrude' && !bone)
                        throw new Error('挤出需要先选中父骨骼');
                    const head = mode === 'extrude' ? bone!.tail : [target[0], target[1] - 0.25];
                    const parameterId = `${id}.angle`;
                    run([
                        {
                            type: 'parameter.put',
                            parameter: { id: parameterId, min: -180, max: 180, defaultValue: 0 },
                        },
                        {
                            type: 'bone.put',
                            bone: {
                                id,
                                name: id,
                                parentId: mode === 'extrude' ? bone!.id : null,
                                head,
                                tail: target,
                                direction: 1,
                                minAngle: -180,
                                maxAngle: 180,
                                parameterId,
                                drawableIds: [],
                            },
                        },
                    ], id);
                    return;
                }
                const geometry = skeletonGeometry(doc, previewParameters ?? state.parameters);
                const nearest = [...geometry].sort((a, b) => Math.hypot(a.tail[0] - target[0], a.tail[1] - target[1]) -
                    Math.hypot(b.tail[0] - target[0], b.tail[1] - target[1]))[0];
                if (mode === 'edit') {
                    if (nearest)
                        session?.update(session.inspect().revision, {
                            selection: [nearest.id],
                            vertex: null,
                        });
                    return;
                }
                const selected = bone ?? bones.find((b) => b.id === nearest?.id);
                if (!selected)
                    throw new Error('请先选择骨骼');
                const chain = doc.authoring?.chains?.find((c) => c.boneIds.at(-1) === selected.id);
                if (mode === 'ik' || (mode === 'auto' && chain)) {
                    if (!chain)
                        throw new Error('所选骨骼不是链末端');
                    run([
                        {
                            type: 'skeleton.ik',
                            chainId: chain.id,
                            target,
                            iterations: 32,
                            tolerance: 0.001,
                        },
                    ]);
                }
                else {
                    run([
                        {
                            type: 'pose.values',
                            values: {
                                [selected.id]: skeletonFkValue(doc, selected.id, target, state.parameters),
                            },
                        },
                    ]);
                }
            }
            catch (error) {
                cancel();
                setError(String(error));
            }
        }}/>
    </>);
}
