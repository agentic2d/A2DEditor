import { EditorDialog } from './EditorDialog';
import { KeyformBrush } from './KeyformBrush';
import { EditDraft } from '../../../packages/edit/src/draft';
import { useEffect, useRef, useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorSession } from '../../../packages/edit/src/session';
import { tr } from './i18n';
import type { EditorDocument } from '../../../packages/model/src/document';
import { addMeshKeyAxis, previewMeshAxisResample } from '../../../packages/edit/src/mesh-key-axis';
export function MeshKeyforms({ kernel, document: doc, session, onPreview, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    session: EditorSession | null;
    onPreview?: (document: EditorDocument | null) => void;
}) {
    const draftRevision = useRef<number | null>(null);
    const mesh = doc.meshes.find((m) => session?.inspect().selection.includes(m.id));
    const [parameter, setParameter] = useState(''), [slot, setSlot] = useState(0), [dx, setDx] = useState(0), [error, setError] = useState('');
    const [nativeCell, setNativeCell] = useState(0);
    const [axisKeys, setAxisKeys] = useState('');
    const [pending, setPending] = useState<{
        preview: ReturnType<typeof previewMeshAxisResample>;
        revision: number;
        meshId: string;
    } | null>(null);
    useEffect(() => {
        setPending(null);
    }, [doc, mesh?.id, slot, parameter]);
    useEffect(() => {
        draftRevision.current = null;
        onPreview?.(null);
        setSlot(0);
        setDx(0);
        setError('');
    }, [mesh?.id]);
    useEffect(() => {
        if (draftRevision.current !== null && draftRevision.current !== kernel.inspect().revision) {
            draftRevision.current = null;
            setDx(0);
            setError('模型已变化，已取消关键形草稿');
        }
        if (mesh && slot >= mesh.forms.length)
            setSlot(0);
    }, [doc]);
    useEffect(() => {
        if (!mesh ||
            dx === 0 ||
            !Number.isFinite(dx) ||
            draftRevision.current !== kernel.inspect().revision) {
            onPreview?.(null);
            return;
        }
        try {
            const draft = new EditDraft(kernel);
            onPreview?.(draft.update([
                {
                    type: 'mesh.form',
                    meshId: mesh.id,
                    form: slot,
                    positions: Array.from(mesh.forms[slot]!, (v, i) => v + (i % 2 === 0 ? dx : 0)),
                },
            ]));
            draft.cancel();
        }
        catch (e) {
            onPreview?.(null);
            setError(String(e));
        }
        return () => onPreview?.(null);
    }, [dx, slot, mesh, doc, onPreview]);
    const native = doc.authoring?.nativeCascade?.deformers.find((n) => (n.type === 'warp' || n.type === 'rotation') && session?.inspect().selection.includes(n.id));
    if (native && session && native.grid.cells.length) {
        const cell = Math.min(nativeCell, native.grid.cells.length - 1);
        return (<fieldset aria-label={tr('Native Warp brush')}>
        <legend>{tr('Native Warp brush')}</legend>
        <label>
          {tr('Native brush cell')}
          <select aria-label={tr('Native brush cell')} value={cell} onChange={(e) => setNativeCell(Number(e.target.value))}>
            {native.grid.cells.map((c, i) => (<option key={i} value={i}>
                {c.coordinate.join(',') || '0'}
              </option>))}
          </select>
        </label>
        <KeyformBrush document={doc} meshId={native.id} slot={0} kernel={kernel} onPreview={onPreview} nativeTarget={{ id: native.id, coordinate: native.grid.cells[cell]!.coordinate }}/>
      </fieldset>);
    }
    if (!mesh)
        return null;
    const apply = () => {
        try {
            if (draftRevision.current === null || draftRevision.current !== kernel.inspect().revision)
                throw new Error('关键形草稿已过期');
            kernel.execute(draftRevision.current, [
                {
                    type: 'mesh.form',
                    meshId: mesh.id,
                    form: slot,
                    positions: Array.from(mesh.forms[slot]!, (v, i) => v + (i % 2 === 0 ? dx : 0)),
                },
            ]);
            draftRevision.current = null;
            setDx(0);
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    return (<fieldset aria-label={tr('Mesh keyform editing')} onKeyDown={(e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                draftRevision.current = null;
                setDx(0);
                setError('');
            }
        }}>
      <legend>{mesh.id} 基础关键形</legend>
      <p>
        参数轴：
        {mesh.grid.axes
            .map((axis) => `${axis.parameterId} [${[...axis.keys].join(', ')}]`)
            .join(' × ') || '未绑定'}{' '}
        · {mesh.forms.length} 个槽位
      </p>
      <select aria-label={tr('Keyform driver parameter')} value={parameter} onChange={(e) => setParameter(e.target.value)}>
        <option value="">选择参数</option>
        {doc.parameters
            .filter((p) => p.kind !== 'blend_shape')
            .map((p) => (<option key={p.id} value={p.id}>
              {p.id}
            </option>))}
      </select>
      <button disabled={!parameter ||
            mesh.grid.axes.some((axis) => axis.parameterId === parameter) ||
            mesh.grid.axes.length >= 4} onClick={() => {
            try {
                kernel.execute(kernel.inspect().revision, [addMeshKeyAxis(doc, mesh.id, parameter)]);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        {tr('Create parameter key slots')}
      </button>
      <label>
        轴关键值（逗号分隔）
        <input aria-label="网格轴关键值" value={axisKeys} onChange={(e) => {
            setAxisKeys(e.target.value);
            setPending(null);
        }}/>
      </label>
      <button disabled={!mesh.grid.axes.some((axis) => axis.parameterId === parameter)} onClick={() => {
            try {
                if (!axisKeys.trim())
                    throw new Error('请输入关键值');
                const keys = axisKeys.split(',').map((value) => {
                    if (!value.trim())
                        throw new Error('空关键值');
                    return Number(value);
                });
                setPending({
                    preview: previewMeshAxisResample(doc, mesh.id, parameter, keys),
                    revision: kernel.inspect().revision,
                    meshId: mesh.id,
                });
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        {tr('Preview axis resampling')}
      </button>
      {pending && (<EditorDialog title={tr('Axis resampling preview')} cancelLabel={tr('Cancel axis resampling')} onCancel={() => setPending(null)} confirm={{
                label: tr('Confirm axis resampling'),
                action: () => {
                    try {
                        if (kernel.inspect().revision !== pending.revision || mesh.id !== pending.meshId)
                            throw new Error(tr('Document changed; preview again before confirming.'));
                        kernel.execute(pending.revision, [pending.preview.command]);
                        setPending(null);
                        setError('');
                    }
                    catch (e) {
                        setPending(null);
                        setError(String(e));
                    }
                },
            }}>
          <p>
            {mesh.id} · {parameter} → {axisKeys}
          </p>
          <p className="warning">
            {tr('Resampling can lose authored detail. This measures local vertex positions only; it does not measure rendered quality.')}
          </p>
          <p>
            {tr('Maximum vertex displacement')}: {pending.preview.maxDisplacement.toPrecision(6)}
          </p>
          <p>
            {tr('Removed keys')}: {pending.preview.removedKeys.join(', ') || tr('None')}
          </p>
          <p>
            {tr('Keyform slots')}: {pending.preview.oldSlots} → {pending.preview.newSlots}
          </p>
          <p>
            {tr('Checked poses')}: {pending.preview.checkedPoses}
          </p>
        </EditorDialog>)}
      <KeyformBrush document={doc} meshId={mesh.id} slot={slot} kernel={kernel} onPreview={onPreview}/>
      <select aria-label={tr('Edit keyform slot')} value={slot} onChange={(e) => {
            draftRevision.current = null;
            setSlot(Number(e.target.value));
            setDx(0);
        }}>
        {mesh.forms.map((_, i) => (<option key={i} value={i}>
            {i}
          </option>))}
      </select>
      <button onClick={() => {
            const values: Record<string, number> = {};
            let index = slot;
            for (const axis of mesh.grid.axes) {
                values[axis.parameterId] = axis.keys[index % axis.keys.length]!;
                index = Math.floor(index / axis.keys.length);
            }
            if (session?.inspectAutoKey()) {
                setError('请先关闭录制');
                return;
            }
            session?.updatePreviewParameters({ ...session.inspect().parameters, ...values }, session.inspect().time);
        }}>
        {tr('Locate keyform pose')}
      </button>
      <input aria-label={tr('Keyform horizontal offset draft')} type="number" step="any" value={dx} onChange={(e) => {
            draftRevision.current ??= kernel.inspect().revision;
            setDx(Number(e.target.value));
        }}/>
      <button disabled={!Number.isFinite(dx) || dx === 0} onClick={apply}>
        {tr('Apply keyform offset')}
      </button>
      <button onClick={() => {
            draftRevision.current = null;
            setDx(0);
        }}>
        {tr('Cancel keyform offset')}
      </button>
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
