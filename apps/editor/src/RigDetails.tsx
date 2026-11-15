import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
import type { useSession } from './useSession';
export function RigDetails({ kernel, document: doc, interaction, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    interaction: ReturnType<typeof useSession>;
}) {
    const { state } = interaction;
    const id = state.selection.length === 1 ? state.selection[0] : undefined;
    const native = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    const physics = doc.rigPhysics?.groups.find((n) => n.id === id);
    const [draft, setDraft] = useState<{
        revision: number;
        id: string;
        text: string;
    } | null>(null);
    const [error, setError] = useState('');
    if (!native && !physics)
        return null;
    const value = native ? native.grid : physics;
    const current = draft?.id === id ? draft : null;
    return (<section aria-label="高级类型属性">
      <h3>{native ? '原生关键形网格' : '物理输入、输出与粒子链'}</h3>
      <p>
        {native
            ? '坐标为 Cubism Y-down；按参数格点保存完整 form。更改不会降级为 legacy。'
            : '输入输出引用真实参数 ID；粒子与归一化配置由内核校验。'}
      </p>
      <textarea aria-label="类型属性 JSON" rows={12} disabled={state.locked} value={current?.text ?? JSON.stringify(value, null, 2)} onChange={(e) => setDraft({
            revision: current?.revision ?? kernel.inspect().revision,
            id: id!,
            text: e.target.value,
        })}/>
      <button disabled={!current || state.locked} onClick={() => {
            try {
                if (current!.revision !== kernel.inspect().revision)
                    throw new Error('文档已更改，请取消后重新编辑');
                const parsed: unknown = JSON.parse(current!.text);
                if (native)
                    kernel.executeInput(current!.revision, [
                        {
                            type: 'native_cascade.put',
                            cascade: {
                                ...doc.authoring!.nativeCascade!,
                                deformers: doc.authoring!.nativeCascade!.deformers.map((n) => n.id === id ? { ...n, grid: parsed } : n),
                            },
                        },
                    ]);
                else {
                    if (!parsed || typeof parsed !== 'object' || (parsed as {
                        id?: unknown;
                    }).id !== id)
                        throw new Error('不能更改对象 ID');
                    kernel.executeInput(current!.revision, [
                        {
                            type: 'rig_physics.put',
                            physics: {
                                ...doc.rigPhysics!,
                                groups: doc.rigPhysics!.groups.map((n) => (n.id === id ? parsed : n)),
                            },
                        },
                    ]);
                }
                setDraft(null);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        应用类型属性
      </button>
      <button disabled={!current} onClick={() => {
            setDraft(null);
            setError('');
        }}>
        取消类型属性
      </button>
      {error && <p role="alert">{error}</p>}
    </section>);
}
