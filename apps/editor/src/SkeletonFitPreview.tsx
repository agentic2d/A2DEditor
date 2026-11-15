import { useEffect, useRef, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { useSession } from './useSession';
import { previewSkeletonFit } from '../../../packages/edit/src/skeleton-fit-preview';
export function SkeletonFitPreview({ kernel, interaction, prefix, }: {
    kernel: EditorKernel;
    interaction: ReturnType<typeof useSession>;
    prefix: string;
}) {
    const [preview, setPreview] = useState<ReturnType<typeof previewSkeletonFit> | null>(null), [error, setError] = useState(''), [candidate, setCandidate] = useState(''), [reviewMesh, setReviewMesh] = useState('');
    const active = useRef(preview);
    const cancel = () => {
        active.current?.draft.cancel();
        active.current = null;
        setPreview(null);
        setCandidate('');
        setReviewMesh('');
    };
    useEffect(() => {
        cancel();
    }, [
        interaction.state.documentRevision,
        JSON.stringify(interaction.state.selection),
        interaction.state.locked,
        prefix,
    ]);
    useEffect(() => () => {
        active.current?.draft.cancel();
    }, []);
    useEffect(() => {
        const escape = (e: KeyboardEvent) => {
            if (e.key === 'Escape')
                cancel();
        };
        window.addEventListener('keydown', escape);
        return () => window.removeEventListener('keydown', escape);
    }, []);
    const bones = preview?.document.authoring?.bones ?? [], points = bones.flatMap((b) => [b.head, b.tail]), xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const left = Math.min(0, ...xs), bottom = Math.min(0, ...ys), width = Math.max(0, ...xs) - left || 1, height = Math.max(0, ...ys) - bottom || 1;
    return (<section aria-label="自动骨架拟合预览">
      <button disabled={!!preview || interaction.state.locked} onClick={() => {
            try {
                const next = previewSkeletonFit(kernel, prefix);
                active.current = next;
                setPreview(next);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        从分类肢体网格拟合骨架
      </button>
      {preview && (<>
          <p role="status">
            候选骨骼：{preview.summary.boneCount}；绑定对象：{preview.summary.boundMeshCount}
            ；尚未写入历史。
          </p>
          <ul>
            {preview.summary.warnings.map((w) => (<li key={w}>{w}</li>))}
          </ul>
          <ul aria-label="候选绑定对象">
            {bones
                .filter((b) => b.drawableIds.length)
                .map((b) => (<li key={b.id}>
                  {b.name}: {b.drawableIds.join(', ')}
                </li>))}
          </ul>
          <label>
            候选骨骼
            <select aria-label="审核候选骨骼" value={candidate} onChange={(e) => setCandidate(e.target.value)}>
              <option value="">请选择候选关节</option>
              {bones.map((b) => (<option key={b.id} value={b.id}>
                  {b.name}
                </option>))}
            </select>
          </label>
          <ul aria-label="未绑定素材">
            {preview.document.meshes
                .filter((m) => !bones.some((b) => b.drawableIds.includes(m.id)))
                .map((m) => (<li key={m.id}>
                  <button type="button" onClick={() => {
                    setReviewMesh(m.id);
                    setCandidate('');
                }}>
                    未绑定：{m.id}
                  </button>
                </li>))}
          </ul>
          {reviewMesh && (<p role="note">
              审核素材：{reviewMesh}；分类：
              {preview.document.authoring?.layers.find((l) => l.meshId === reviewMesh)
                    ?.classificationOverride?.role ?? '未分类'}
              。候选骨骼没有引用该对象；可能为非绑定角色、跨侧素材或缺少分类，请检查。
            </p>)}
          {candidate && (<p role="note">
              {candidate}：{JSON.stringify(bones.find((b) => b.id === candidate)?.head)} →{' '}
              {JSON.stringify(bones.find((b) => b.id === candidate)?.tail)}
            </p>)}
          <svg aria-label="候选骨架画布" viewBox={`${left - width * 0.1} ${-bottom - height * 1.1} ${width * 1.2} ${height * 1.2}`} style={{ width: '100%', maxHeight: 320, background: '#222' }}>
            {preview.document.meshes.map((m) => (<g key={m.id}>
                {Array.from({ length: m.indices.length / 3 }, (_, i) => (<polygon key={i} points={Array.from(m.indices.slice(i * 3, i * 3 + 3), (v) => `${m.forms[0]![v * 2]},${-m.forms[0]![v * 2 + 1]!}`).join(' ')} fill={reviewMesh === m.id ? '#ffdd4477' : '#8883'} stroke={reviewMesh === m.id ? '#ffdd44' : '#888'} strokeWidth={width * 0.001}/>))}
              </g>))}
            {bones.map((b) => (<g key={b.id} role="button" tabIndex={0} aria-label={`审核骨骼 ${b.id}`} onClick={() => setCandidate(b.id)} onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ')
                        setCandidate(b.id);
                }}>
                <title>
                  {b.name}: {b.drawableIds.join(', ') || '未绑定'}
                </title>
                <line x1={b.head[0]} y1={-b.head[1]} x2={b.tail[0]} y2={-b.tail[1]} stroke={candidate === b.id ? '#ffdd44' : '#55ddff'} strokeWidth={width * 0.008}/>
              </g>))}
          </svg>
          <button disabled={interaction.state.locked} onClick={() => {
                try {
                    const p = active.current;
                    if (!p)
                        throw new Error('预览已失效');
                    const first = p.document.authoring!.bones[0]?.id;
                    p.draft.commit();
                    active.current = null;
                    setPreview(null);
                    if (first)
                        interaction.session?.update(interaction.session.inspect().revision, {
                            selection: [first],
                            vertex: null,
                            topology: null,
                        });
                    setError('');
                }
                catch (e) {
                    cancel();
                    setError(String(e));
                }
            }}>
            确认拟合骨架
          </button>
          <button onClick={cancel}>取消拟合预览</button>
        </>)}
      {error && <p role="alert">{error}</p>}
    </section>);
}
