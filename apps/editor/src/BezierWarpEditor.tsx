import { tr } from './i18n';
import { BezierCoordinateInput } from './BezierCoordinateInput';
import { BezierWarpCanvas } from './BezierWarpCanvas';
import { refitBezierForms } from '../../../packages/edit/src/bezier-warp';
import { useEffect, useState } from 'react';
import { initBezierWarp, initBezierControls, bezierBasis, moveBezierAnchor, moveBezierHandle, type BezierWarpState, type Point, } from '../../../packages/edit/src/bezier-warp';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
import type { EditorDocument } from '../../../packages/model/src/document';
export function BezierWarpEditor({ kernel, document: doc, id, cell, }: {
    kernel: EditorKernel;
    document: EditorDocument;
    id: string;
    cell: number;
}) {
    const [blendTarget, setBlendTarget] = useState('');
    const [draft, setDraft] = useState<BezierWarpState | null>(null), [revision, setRevision] = useState(0), [rows, setRows] = useState(2), [columns, setColumns] = useState(2), [error, setError] = useState('');
    useEffect(() => {
        setDraft(null);
        setBlendTarget('');
        setError('');
    }, [id, cell]);
    useEffect(() => {
        if (draft && kernel.inspect().revision !== revision) {
            setDraft(null);
            setError('文档已变化，已取消过期 Bézier 草稿，请重新检查。');
        }
    }, [doc]);
    const node = doc.authoring?.nativeCascade?.deformers.find((n) => n.id === id);
    const targetBlend = blendTarget
        ? node?.blendShapes?.find((b) => b.id === blendTarget.split(':')[0])
        : undefined;
    const targetCell = blendTarget ? Number(blendTarget.split(':')[1]) : cell;
    const targetForm = blendTarget ? targetBlend?.forms[targetCell] : node?.grid.cells[cell]?.form;
    const invalidTarget = !targetForm?.controlPoints || (!!targetBlend && targetCell === targetBlend.neutralIndex);
    useEffect(() => {
        if (blendTarget && invalidTarget) {
            setDraft(null);
            setBlendTarget('');
            setError('附加形目标已删除或不再有效，请重新选择。');
        }
    }, [blendTarget, invalidTarget]);
    if (!node)
        return <p role="status">变形目标已删除，请重新选择。</p>;
    const begin = (reset = false) => {
        try {
            if (!targetForm?.controlPoints)
                throw new RangeError('无有效编辑形态');
            setRevision(kernel.inspect().revision);
            setDraft(!reset
                ? structuredClone(doc.authoring?.bezierWarps?.find((r) => r.id === id &&
                    r.cell === targetCell &&
                    r.blendId === targetBlend?.id &&
                    r.basis === bezierBasis(targetForm?.controlPoints ?? []))?.state ??
                    initBezierControls(targetForm.controlPoints!, node.rows!, node.columns!, rows, columns))
                : initBezierWarp(targetForm.controlPoints!, node.rows!, node.columns!, rows, columns));
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
    };
    const field = (label: string, p: Point, change: (p: Point) => void) => (<span>
      {[0, 1].map((d) => (<BezierCoordinateInput key={d} label={`${label} ${d ? 'Y' : 'X'}`} value={p[d]!} onCommit={(value) => change(d ? [p[0], value] : [value, p[1]])}/>))}
    </span>);
    return (<fieldset aria-label={tr('Edit Bézier warp')}>
      <legend>Bézier 独立控制网格</legend>
      <select aria-label="Bézier 编辑表单" value={blendTarget} onChange={(e) => {
            setBlendTarget(e.target.value);
            setDraft(null);
        }}>
        <option value="">当前基础关键形</option>
        {node.blendShapes?.flatMap((b) => b.forms.map((f, i) => f && i !== b.neutralIndex ? (<option key={`${b.id}:${i}`} value={`${b.id}:${i}`}>
                {b.id} / {i}
              </option>) : null))}
      </select>
      {doc.authoring?.bezierWarps?.find((r) => r.id === id &&
            r.cell === targetCell &&
            r.blendId === targetBlend?.id &&
            r.basis === bezierBasis(targetForm?.controlPoints ?? [])) && (<BezierWarpCanvas kernel={kernel} id={id} cell={targetCell} blendId={targetBlend?.id} state={doc.authoring.bezierWarps.find((r) => r.id === id && r.cell === targetCell && r.blendId === targetBlend?.id)!.state} disabled={false}/>)}
      <button onClick={() => {
            try {
                const fitted = refitBezierForms(node, rows, columns);
                kernel.executeInput(kernel.inspect().revision, [
                    {
                        type: 'native_cascade.put',
                        cascade: {
                            ...doc.authoring!.nativeCascade!,
                            deformers: doc.authoring!.nativeCascade!.deformers.map((n) => n.id === id ? fitted.node : n),
                        },
                    },
                    ...fitted.states.map((state, cell) => ({
                        type: 'native_cascade.bezier',
                        id,
                        cell,
                        state,
                    })),
                ]);
                setDraft(null);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        }}>
        重新拟合全部关键形与附加形
      </button>
      <input aria-label="Bézier 行数" type="number" value={rows} onChange={(e) => setRows(Number(e.target.value))}/>
      <input aria-label="Bézier 列数" type="number" value={columns} onChange={(e) => setColumns(Number(e.target.value))}/>
      <button disabled={invalidTarget} onClick={() => begin()}>
        编辑 Bézier 控制网格
      </button>
      <button disabled={invalidTarget} onClick={() => begin(true)}>
        重新拟合 Bézier 控制网格
      </button>
      {draft && (<>
          {draft.anchors.map((p, i) => (<div key={i}>
              {field(`Bézier 锚点 ${i}`, p, (next) => setDraft(moveBezierAnchor(draft, i, next)))}
            </div>))}
          {Object.entries(draft.handles).map(([key, p]) => (<div key={key}>
              {field(`Bézier 手柄 ${key}`, p, (next) => setDraft(moveBezierHandle(draft, key, next)))}
            </div>))}
          <button onClick={() => {
                try {
                    kernel.executeInput(revision, [
                        {
                            type: 'native_cascade.bezier',
                            id,
                            cell: targetCell,
                            ...(targetBlend ? { blendId: targetBlend.id } : {}),
                            state: draft,
                        },
                    ]);
                    setDraft(null);
                    setError('');
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
            应用 Bézier 控制网格
          </button>
          <button onClick={() => setDraft(null)}>取消 Bézier 控制网格</button>
        </>)}
      {error && <p role="alert">{error}</p>}
    </fieldset>);
}
